# Assignment 2: Interview Coach

End-to-end Interview Coach built for AIP444 under `assignments/assignment-02/`.

## Setup & Environment Variables

1. Install dependencies and compile TypeScript:
   npm install
   npm run build

Copy .env.example to .env and set your keys:

OPENROUTER_API_KEY: Required for all LLM calls via OpenRouter.

TAVILY_API_KEY: Required for Phase 3 Part A company web research.

Optional model overrides (MODEL_EXTRACTION, MODEL_AGGREGATION, MODEL_PROFILE, MODEL_PROBE_MAP, MODEL_RESEARCH, MODEL_INTERVIEWER, MODEL_GRADER, MODEL_REPORT).

Optional pricing estimate overrides (PRICE_INPUT_PER_1M, PRICE_OUTPUT_PER_1M).

Operations
Phase 1 — Market Analysis: npm run analyze-market
Extracts new/changed PDFs in input/postings/ (skipping unchanged files by SHA-256 hash + .manifest.json), aggregates into data/analysis/market-analysis.json, and writes reports/market-analysis.md.

Phase 2 — Profile & Probe Map: npm run build-profile
Extracts input/resume.pdf into data/profile/resume.json, compares against market-analysis.json, and writes data/analysis/probe-map.json and reports/probe-map.md.

Phase 3 Part A — Target & Research: npm run target -- input/targets/<target>.pdf
Extracts target posting JSON (data/targets/<slug>.json) and runs the Tavily-backed research agent into data/targets/<slug>.research.json.

Phase 3 Parts B & C — Interview, Grading & HTML Report: npm run interview -- --target <slug>
Conducts a multi-stage tool-driven mock interview with real-time transcript.jsonl logging, grades via a separate LLM with code-verified verbatim quotes (scorecard.json), and renders reports/interviews/<session-id>.html.

Configured Limits & Guardrails
Retries: MAX_RETRIES (default 2) with exponential backoff.

Research Limits: RESEARCH_MAX_SEARCHES (default 6), RESEARCH_MAX_TURNS (default 10). Gracefully sets status: "partial" or "unavailable" if search fails or is sparse.

Interview Limits: INTERVIEW_MAX_MAIN_QUESTIONS_PER_STAGE (default 3), INTERVIEW_MAX_TOTAL_MAIN_QUESTIONS (default 8), INTERVIEW_MAX_FOLLOWUPS_PER_QUESTION (default 2), INTERVIEW_MAX_MODEL_TURNS (default 28).

Debug / Verbose Mode: Pass --debug (or --verbose) or set DEBUG_MODE=true. Optionally set --debug-log <path> or DEBUG_LOG_FILE. Secrets are automatically redacted.

#### `eval/extraction-spot-check.md`
```markdown
# Phase 1 Extraction Spot-Check Report

## 1. Postings Inspected

1. **Posting A**: `<posting-slug-1>` (`<original-filename-1>.pdf`)
2. **Posting B**: `<posting-slug-2>` (`<original-filename-2>.pdf`)

## 2. Schema Field Comparison Table

| Schema Field | Posting A Status | Posting A Notes | Posting B Status | Posting B Notes |
| --- | --- | --- | --- | --- |
| `jobTitle` | Correct / Missing / Incorrect | _Note_ | Correct / Missing / Incorrect | _Note_ |
| `company` | Correct / Missing / Incorrect | _Note_ | Correct / Missing / Incorrect | _Note_ |
| `location` | Correct / Missing / Incorrect | _Note_ | Correct / Missing / Incorrect | _Note_ |
| `remoteStatus` | Correct / Missing / Incorrect | _Note_ | Correct / Missing / Incorrect | _Note_ |
| `requiredSkills` | Correct / Missing / Incorrect | _Note_ | Correct / Missing / Incorrect | _Note_ |
| `preferredSkills` | Correct / Missing / Incorrect | _Note_ | Correct / Missing / Incorrect | _Note_ |
| `experienceLevel` | Correct / Missing / Incorrect | _Note_ | Correct / Missing / Incorrect | _Note_ |
| `educationRequirements` | Correct / Missing / Incorrect | _Note_ | Correct / Missing / Incorrect | _Note_ |
| `salaryRange` | Correct / Missing / Incorrect | _Note_ | Correct / Missing / Incorrect | _Note_ |
| `keyResponsibilities` | Correct / Missing / Incorrect | _Note_ | Correct / Missing / Incorrect | _Note_ |
| `interviewSignals` | Correct / Missing / Incorrect | _Note_ | Correct / Missing / Incorrect | _Note_ |

## 3. Refinement & Re-Check Result

- **Change Made**: _Document one concrete change made based on the spot check (or why none was needed)._
- **Re-Check Result**: _Document the re-check result after re-running extraction._

