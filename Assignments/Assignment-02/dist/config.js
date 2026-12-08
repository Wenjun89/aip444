"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.loadConfig = loadConfig;
const node_path_1 = __importDefault(require("node:path"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
function parseIntEnv(name, fallback) {
    const raw = process.env[name];
    if (!raw)
        return fallback;
    const parsed = Number.parseInt(raw, 10);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
}
function parseFloatEnv(name, fallback) {
    const raw = process.env[name];
    if (!raw)
        return fallback;
    const parsed = Number.parseFloat(raw);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
}
function loadConfig(overrides) {
    const rootDir = process.cwd();
    const envDebug = process.env.DEBUG_MODE === "true" || process.env.DEBUG_MODE === "1";
    const debugEnabled = overrides?.debug !== undefined ? overrides.debug : envDebug;
    const debugLogFile = overrides?.debugLogFile !== undefined
        ? overrides.debugLogFile || null
        : process.env.DEBUG_LOG_FILE?.trim() || null;
    return {
        rootDir,
        openRouterApiKey: process.env.OPENROUTER_API_KEY?.trim() || "",
        openRouterBaseUrl: process.env.OPENROUTER_BASE_URL?.trim() || "https://openrouter.ai/api/v1",
        openRouterAppName: process.env.OPENROUTER_APP_NAME?.trim() || "AIP444-Interview-Coach",
        openRouterAppUrl: process.env.OPENROUTER_APP_URL?.trim() || "https://localhost",
        tavilyApiKey: process.env.TAVILY_API_KEY?.trim() || "",
        models: {
            extraction: process.env.MODEL_EXTRACTION?.trim() || "openai/gpt-4o-mini",
            aggregation: process.env.MODEL_AGGREGATION?.trim() || "openai/gpt-4o-mini",
            profile: process.env.MODEL_PROFILE?.trim() || "openai/gpt-4o-mini",
            probeMap: process.env.MODEL_PROBE_MAP?.trim() || "openai/gpt-4o",
            research: process.env.MODEL_RESEARCH?.trim() || "openai/gpt-4o-mini",
            interviewer: process.env.MODEL_INTERVIEWER?.trim() || "openai/gpt-4o",
            grader: process.env.MODEL_GRADER?.trim() || "openai/gpt-4o",
            report: process.env.MODEL_REPORT?.trim() || "openai/gpt-4o-mini",
        },
        pricing: {
            inputPer1M: parseFloatEnv("PRICE_INPUT_PER_1M", 0.15),
            outputPer1M: parseFloatEnv("PRICE_OUTPUT_PER_1M", 0.6),
        },
        reliability: {
            maxRetries: parseIntEnv("MAX_RETRIES", 2),
            retryBaseDelayMs: parseIntEnv("RETRY_BASE_DELAY_MS", 800),
        },
        researchLimits: {
            maxSearches: Math.max(1, parseIntEnv("RESEARCH_MAX_SEARCHES", 6)),
            maxTurns: Math.max(2, parseIntEnv("RESEARCH_MAX_TURNS", 10)),
        },
        interviewLimits: {
            maxMainQuestionsPerStage: Math.max(1, parseIntEnv("INTERVIEW_MAX_MAIN_QUESTIONS_PER_STAGE", 3)),
            maxTotalMainQuestions: Math.max(3, parseIntEnv("INTERVIEW_MAX_TOTAL_MAIN_QUESTIONS", 8)),
            maxFollowupsPerQuestion: Math.max(0, parseIntEnv("INTERVIEW_MAX_FOLLOWUPS_PER_QUESTION", 2)),
            maxModelTurns: Math.max(4, parseIntEnv("INTERVIEW_MAX_MODEL_TURNS", 28)),
        },
        debug: {
            enabled: debugEnabled,
            logFile: debugLogFile,
        },
        paths: {
            inputPostings: node_path_1.default.join(rootDir, "input", "postings"),
            inputResume: node_path_1.default.join(rootDir, "input", "resume.pdf"),
            inputTargets: node_path_1.default.join(rootDir, "input", "targets"),
            dataPostings: node_path_1.default.join(rootDir, "data", "postings"),
            dataProfileResume: node_path_1.default.join(rootDir, "data", "profile", "resume.json"),
            dataMarketAnalysis: node_path_1.default.join(rootDir, "data", "analysis", "market-analysis.json"),
            dataProbeMap: node_path_1.default.join(rootDir, "data", "analysis", "probe-map.json"),
            dataTargets: node_path_1.default.join(rootDir, "data", "targets"),
            dataInterviews: node_path_1.default.join(rootDir, "data", "interviews"),
            dataCostsLog: node_path_1.default.join(rootDir, "data", "costs.jsonl"),
            phase1Manifest: node_path_1.default.join(rootDir, "data", "postings", ".manifest.json"),
            reportsMarketAnalysis: node_path_1.default.join(rootDir, "reports", "market-analysis.md"),
            reportsProbeMap: node_path_1.default.join(rootDir, "reports", "probe-map.md"),
            reportsInterviews: node_path_1.default.join(rootDir, "reports", "interviews"),
            evalSpotCheck: node_path_1.default.join(rootDir, "eval", "extraction-spot-check.md"),
            docsReflection: node_path_1.default.join(rootDir, "docs", "reflection.md"),
        },
    };
}
