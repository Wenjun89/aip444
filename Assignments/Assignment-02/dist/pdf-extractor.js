"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.extractTextFromPdf = extractTextFromPdf;
const node_fs_1 = __importDefault(require("node:fs"));
const pdf_parse_1 = __importDefault(require("pdf-parse"));
const file_utils_js_1 = require("./file-utils.js");
async function extractTextFromPdf(filePath, maxChars = 40000) {
    if (!node_fs_1.default.existsSync(filePath)) {
        throw new Error(`PDF file not found: ${filePath}`);
    }
    let fileBuffer;
    try {
        fileBuffer = node_fs_1.default.readFileSync(filePath);
    }
    catch (err) {
        throw new Error(`Failed reading PDF file "${filePath}": ${err.message}`);
    }
    if (fileBuffer.length === 0) {
        throw new Error(`PDF file "${filePath}" is empty (0 bytes).`);
    }
    try {
        const parsed = await (0, pdf_parse_1.default)(fileBuffer);
        const rawText = (parsed.text || "").trim();
        if (!rawText) {
            throw new Error(`PDF "${filePath}" yielded no extractable text (it may be a scanned image PDF).`);
        }
        return {
            filePath,
            fileBuffer,
            rawText,
            sanitizedText: (0, file_utils_js_1.sanitizeUntrustedText)(rawText, maxChars),
            numPages: parsed.numpages || 1,
        };
    }
    catch (err) {
        const msg = err.message;
        if (msg.includes("yielded no extractable text") || msg.includes("is empty")) {
            throw err;
        }
        throw new Error(`PDF parsing error for "${filePath}": ${msg}`);
    }
}
