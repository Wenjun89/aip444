import fs from "node:fs";
import path from "node:path";

export type DebugCategory =
  | "EXTRACTION_CACHE"
  | "MODEL_COST_PARSE"
  | "RESEARCH_BUDGET"
  | "INTERVIEW_CONTROL"
  | "GRADING_QUOTE";

const SECRET_PATTERNS: RegExp[] = [
  /sk-or-v1-[A-Za-z0-9_-]{8,}/g,
  /sk-[A-Za-z0-9_-]{16,}/g,
  /tvly-[A-Za-z0-9_-]{8,}/g,
  /(api[_-]?key|secret|token|password)\s*[:=]\s*['"]?[A-Za-z0-9_.-]{8,}['"]?/gi,
];

export function redactSecrets(input: string): string {
  let out = input;
  for (const pat of SECRET_PATTERNS) {
    out = out.replace(pat, "[REDACTED]");
  }
  return out;
}

export class DebugLogger {
  private enabled: boolean;
  private logFilePath: string | null;

  constructor(enabled: boolean, logFilePath: string | null) {
    this.enabled = enabled;
    this.logFilePath = logFilePath;
    if (this.enabled && this.logFilePath) {
      fs.mkdirSync(path.dirname(this.logFilePath), { recursive: true });
    }
  }

  public log(category: DebugCategory, message: string, meta?: Record<string, unknown>): void {
    if (!this.enabled) return;
    const ts = new Date().toISOString();
    const safeMsg = redactSecrets(message);
    const metaStr = meta ? ` ${redactSecrets(JSON.stringify(meta))}` : "";
    const line = `[DEBUG][${ts}][${category}] ${safeMsg}${metaStr}\n`;

    if (this.logFilePath) {
      fs.appendFileSync(this.logFilePath, line, "utf8");
    } else {
      process.stderr.write(line);
    }
  }

  public info(message: string): void {
    process.stdout.write(`${redactSecrets(message)}\n`);
  }

  public warn(message: string): void {
    process.stderr.write(`WARN: ${redactSecrets(message)}\n`);
  }

  public error(message: string): void {
    process.stderr.write(`ERROR: ${redactSecrets(message)}\n`);
  }
}