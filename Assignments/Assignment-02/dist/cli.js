"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const config_js_1 = require("./config.js");
const logger_js_1 = require("./logger.js");
const openrouter_client_js_1 = require("./openrouter-client.js");
const phase1_market_js_1 = require("./phase1-market.js");
const phase2_profile_js_1 = require("./phase2-profile.js");
const phase3_grader_report_js_1 = require("./phase3-grader-report.js");
const phase3_interview_js_1 = require("./phase3-interview.js");
const phase3_research_js_1 = require("./phase3-research.js");
function parseFlags(args) {
    const positional = [];
    const flags = {};
    for (let i = 0; i < args.length; i++) {
        const token = args[i];
        if (token === "--debug" || token === "--verbose") {
            flags.debug = true;
        }
        else if (token.startsWith("--debug-log=")) {
            flags.debugLog = token.slice("--debug-log=".length);
        }
        else if (token === "--debug-log" && i + 1 < args.length) {
            flags.debugLog = args[++i];
        }
        else if (token.startsWith("--target=")) {
            flags.target = token.slice("--target=".length);
        }
        else if (token === "--target" && i + 1 < args.length) {
            flags.target = args[++i];
        }
        else if (token.startsWith("--session=")) {
            flags.session = token.slice("--session=".length);
        }
        else if (token === "--session" && i + 1 < args.length) {
            flags.session = args[++i];
        }
        else if (token.startsWith("--resume=")) {
            flags.resume = token.slice("--resume=".length);
        }
        else if (token === "--resume" && i + 1 < args.length) {
            flags.resume = args[++i];
        }
        else if (token.startsWith("--")) {
            flags[token.slice(2)] = true;
        }
        else {
            positional.push(token);
        }
    }
    return { positional, flags };
}
function printUsage() {
    process.stdout.write(`Usage:
  npm run analyze-market [-- --debug] [-- --debug-log <path>]
  npm run build-profile [-- --resume <path/to/resume.pdf>] [-- --debug]
  npm run target -- <path/to/target-posting.pdf> [-- --debug]
  npm run interview -- --target <slug> [-- --debug]
  node dist/cli.js grade --session <session-id> --target <slug> [-- --debug]

Or invoke directly:
  node dist/cli.js <command> [options]
`);
}
async function main() {
    const { positional, flags } = parseFlags(process.argv.slice(2));
    const command = positional[0];
    if (!command || command === "help" || command === "--help" || command === "-h") {
        printUsage();
        return;
    }
    const config = (0, config_js_1.loadConfig)({
        debug: flags.debug === true ? true : undefined,
        debugLogFile: typeof flags.debugLog === "string" ? flags.debugLog : undefined,
    });
    const logger = new logger_js_1.DebugLogger(config.debug.enabled, config.debug.logFile);
    const llm = new openrouter_client_js_1.OpenRouterClient(config, logger);
    if (command === "analyze-market") {
        await (0, phase1_market_js_1.runAnalyzeMarket)(config, llm, logger);
    }
    else if (command === "build-profile") {
        const resumeArg = typeof flags.resume === "string" ? flags.resume : positional[1];
        await (0, phase2_profile_js_1.runBuildProfile)(config, llm, logger, resumeArg);
    }
    else if (command === "target") {
        const targetPdf = positional[1];
        if (!targetPdf) {
            throw new Error("Missing target job posting PDF path. Example: npm run target -- input/targets/role.pdf");
        }
        await (0, phase3_research_js_1.runTargetSetupAndResearch)({
            targetPdfPath: targetPdf,
            config,
            llm,
            logger,
        });
    }
    else if (command === "interview") {
        const targetSlug = typeof flags.target === "string" ? flags.target : positional[1] || "";
        if (!targetSlug) {
            throw new Error("Missing --target <slug>. Example: npm run interview -- --target backend-dev");
        }
        const interviewRes = await (0, phase3_interview_js_1.runMockInterview)({
            targetSlug,
            config,
            llm,
            logger,
        });
        await (0, phase3_grader_report_js_1.runGradeAndReport)({
            sessionId: interviewRes.sessionId,
            targetSlug,
            config,
            llm,
            logger,
        });
    }
    else if (command === "grade") {
        const sessionId = typeof flags.session === "string" ? flags.session : "";
        const targetSlug = typeof flags.target === "string" ? flags.target : "";
        if (!sessionId || !targetSlug) {
            throw new Error("Both --session <session-id> and --target <slug> are required for grade.");
        }
        await (0, phase3_grader_report_js_1.runGradeAndReport)({
            sessionId,
            targetSlug,
            config,
            llm,
            logger,
        });
    }
    else {
        throw new Error(`Unknown command "${command}". Run with --help for usage.`);
    }
}
main().catch((err) => {
    process.stderr.write(`Fatal error: ${err.message}\n`);
    process.exit(1);
});
