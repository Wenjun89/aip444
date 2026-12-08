"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DebugLogger = void 0;
exports.redactSecrets = redactSecrets;
const node_fs_1 = __importDefault(require("node:fs"));
const node_path_1 = __importDefault(require("node:path"));
const SECRET_PATTERNS = [
    /sk-or-v1-[A-Za-z0-9_-]{8,}/g,
    /sk-[A-Za-z0-9_-]{16,}/g,
    /tvly-[A-Za-z0-9_-]{8,}/g,
    /(api[_-]?key|secret|token|password)\s*[:=]\s*['"]?[A-Za-z0-9_.-]{8,}['"]?/gi,
];
function redactSecrets(input) {
    let out = input;
    for (const pat of SECRET_PATTERNS) {
        out = out.replace(pat, "[REDACTED]");
    }
    return out;
}
class DebugLogger {
    enabled;
    logFilePath;
    constructor(enabled, logFilePath) {
        this.enabled = enabled;
        this.logFilePath = logFilePath;
        if (this.enabled && this.logFilePath) {
            node_fs_1.default.mkdirSync(node_path_1.default.dirname(this.logFilePath), { recursive: true });
        }
    }
    log(category, message, meta) {
        if (!this.enabled)
            return;
        const ts = new Date().toISOString();
        const safeMsg = redactSecrets(message);
        const metaStr = meta ? ` ${redactSecrets(JSON.stringify(meta))}` : "";
        const line = `[DEBUG][${ts}][${category}] ${safeMsg}${metaStr}\n`;
        if (this.logFilePath) {
            node_fs_1.default.appendFileSync(this.logFilePath, line, "utf8");
        }
        else {
            process.stderr.write(line);
        }
    }
    info(message) {
        process.stdout.write(`${redactSecrets(message)}\n`);
    }
    warn(message) {
        process.stderr.write(`WARN: ${redactSecrets(message)}\n`);
    }
    error(message) {
        process.stderr.write(`ERROR: ${redactSecrets(message)}\n`);
    }
}
exports.DebugLogger = DebugLogger;
