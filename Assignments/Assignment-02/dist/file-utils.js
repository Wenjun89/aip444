"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ensureDir = ensureDir;
exports.computeBufferSha256 = computeBufferSha256;
exports.slugifyFilename = slugifyFilename;
exports.readJsonFile = readJsonFile;
exports.writeJsonFile = writeJsonFile;
exports.writeTextFile = writeTextFile;
exports.appendJsonlLine = appendJsonlLine;
exports.listPdfFiles = listPdfFiles;
exports.sanitizeUntrustedText = sanitizeUntrustedText;
const node_crypto_1 = __importDefault(require("node:crypto"));
const node_fs_1 = __importDefault(require("node:fs"));
const node_path_1 = __importDefault(require("node:path"));
function ensureDir(dirPath) {
    node_fs_1.default.mkdirSync(dirPath, { recursive: true });
}
function computeBufferSha256(buf) {
    return node_crypto_1.default.createHash("sha256").update(buf).digest("hex");
}
function slugifyFilename(fileNameOrTitle) {
    const base = node_path_1.default.basename(fileNameOrTitle, node_path_1.default.extname(fileNameOrTitle));
    const slug = base
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 60);
    return slug || `item-${node_crypto_1.default.randomBytes(3).toString("hex")}`;
}
function readJsonFile(filePath) {
    if (!node_fs_1.default.existsSync(filePath))
        return null;
    const raw = node_fs_1.default.readFileSync(filePath, "utf8");
    return JSON.parse(raw);
}
function writeJsonFile(filePath, data) {
    ensureDir(node_path_1.default.dirname(filePath));
    node_fs_1.default.writeFileSync(filePath, `${JSON.stringify(data, null, 2)}\n`, "utf8");
}
function writeTextFile(filePath, content) {
    ensureDir(node_path_1.default.dirname(filePath));
    node_fs_1.default.writeFileSync(filePath, content, "utf8");
}
function appendJsonlLine(filePath, obj) {
    ensureDir(node_path_1.default.dirname(filePath));
    node_fs_1.default.appendFileSync(filePath, `${JSON.stringify(obj)}\n`, "utf8");
}
function listPdfFiles(dirPath) {
    if (!node_fs_1.default.existsSync(dirPath))
        return [];
    return node_fs_1.default
        .readdirSync(dirPath, { withFileTypes: true })
        .filter((d) => d.isFile() && d.name.toLowerCase().endsWith(".pdf"))
        .map((d) => node_path_1.default.join(dirPath, d.name))
        .sort((a, b) => a.localeCompare(b));
}
function sanitizeUntrustedText(rawText, maxChars = 40000) {
    const cleaned = rawText.replace(/\u0000/g, "").trim();
    if (cleaned.length <= maxChars)
        return cleaned;
    return `${cleaned.slice(0, maxChars)}\n[TRUNCATED FOR SAFETY/CONTEXT LIMITS]`;
}
