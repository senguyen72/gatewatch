# Gatewatch

Night-shift documentation and runtime guard for WeMakeDevs.

## Agents

- **Tirion** – Main build tool; scaffolds, checkpoint-manages, and generates morning reports.
- **Omega runtime** – Provides chat completions and agent orchestration via `@future-agi/omega-core`.
- **pull-the-plug** – Safety net that aborts cycles on persistent failures.
- **morning report** – Generated markdown summary at end of each run.

## Run Steps

1. `npm install` – Install dependencies (ignoring optional scripts).
2. `npm test` – Run the test suite.
3. `node src/main.js` – Start the gatewatch loop.
4. `node src/main.js --once` – Run a single cycle.
5. `node src/main.js --hours 6 --interval-min 25` – Run for 6 hours with 25-min intervals.

## Tirion Main Build Tool

Tirion is the deterministic orchestrator that:
- Checkpoints before each step
- Triages the smallest open issue by effort
- Fixes docs drift in README.md
- Verifies gate verdicts
- Logs timestamped JSONL to `runs/`
- Sleeps between cycles
- Generates `morning-report.md` on exit

## Omega Runtime

Provides model fallback chain:
- `z-ai/glm-5.3:free`
- `nvidia/nemotron-3.5-lightning:free`
- `gemma-4-31b-it:free`

Exponential backoff on 429. Offline deterministic verdict if no API key.

## pull-the-plug

Aborts the cycle if three consecutive verifiers return `fail`. Resets on `pass`.

## Env Vars

See `.env.example` for required variables:
- `OPENROUTER_API_KEY` – OpenRouter API key for LLM calls
- `SONAR_TOKEN` – SonarQube authentication token
- `SONAR_PROJECT_KEY` – SonarQube project key
- `GATEWATCH_INTERVAL_MIN` – Minutes between cycles (default: 25)
- `GATEWATCH_HOURS` – Maximum hours to run (default: 6)

## Models

Used via OpenRouter:
- `z-ai/glm-5.3:free`
- `nvidia/nemotron-3.5-lightning:free`

## SonarQube

Project key: `senguyen72_gatewatch`
Sources: `src/`
Tests: `test/`

## License

MIT Se Nguyen 2026