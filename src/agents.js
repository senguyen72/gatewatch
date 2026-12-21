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

export function backoffMs(attempt) {
  return 1000 * 2 ** attempt;
}

export async function runAgent(systemPrompt, userPrompt) {
  // Deterministic offline fallback until the Omega transport is wired in
  // during the build session; prompts are measured, never logged.
  return {
    success: true,
    model: nextModel(),
    verdict: gateVerdict(true),
    promptChars: systemPrompt.length + userPrompt.length,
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
