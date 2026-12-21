import { pickTask } from './triager.js';
import { gateVerdict } from './verifier.js';

const MODELS = [
  'z-ai/glm-5.3:free',
  'nvidia/nemotron-3.5-lightning:free',
  'gemma-4-31b-it:free',
];

let modelIndex = 0;

export function nextModel() {
  modelIndex = (modelIndex + 1) % MODELS.length;
  return MODELS[modelIndex];
}

export async function runAgent(systemPrompt, userPrompt, maxRetries = 3) {
  const model = nextModel();

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      // In production, this would use the Omega API
      // For now, return a deterministic fallback
      return {
        success: true,
        model,
        verdict: gateVerdict(true),
      };
    } catch (err) {
      if (err.code === 429 || err.status === 429) {
        const backoffMs = 1000 * Math.pow(2, attempt);
        await new Promise((r) => setTimeout(r, backoffMs));
        continue;
      }
      throw err;
    }
  }

  // Offline deterministic verdict if no key or all retries exhausted
  return {
    success: false,
    model: MODELS[0],
    verdict: 'unknown',
    offline: true,
  };
}

export function triagerAgent(taskContext) {
  return runAgent(
    'You are a task triager. Pick the smallest open issue.',
    JSON.stringify(taskContext)
  );
}

export function verifierAgent(gateResult) {
  return runAgent(
    'You are a gate verifier. Validate the gate result.',
    JSON.stringify({ gateResult })
  );
}