"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OpenRouterClient = void 0;
const openai_1 = __importDefault(require("openai"));
const zod_to_json_schema_1 = require("zod-to-json-schema");
const file_utils_js_1 = require("./file-utils.js");
function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}
class OpenRouterClient {
    client;
    config;
    logger;
    sessionCostUsd = 0;
    constructor(config, logger) {
        this.config = config;
        this.logger = logger;
        if (!config.openRouterApiKey) {
            throw new Error("Missing OPENROUTER_API_KEY in environment. Copy .env.example to .env and set your key.");
        }
        this.client = new openai_1.default({
            apiKey: config.openRouterApiKey,
            baseURL: config.openRouterBaseUrl,
            defaultHeaders: {
                "HTTP-Referer": config.openRouterAppUrl,
                "X-Title": config.openRouterAppName,
            },
        });
    }
    getSessionCostUsd() {
        return Number(this.sessionCostUsd.toFixed(6));
    }
    estimateCost(promptTokens, completionTokens) {
        const inputCost = (promptTokens / 1_000_000) * this.config.pricing.inputPer1M;
        const outputCost = (completionTokens / 1_000_000) * this.config.pricing.outputPer1M;
        return Number((inputCost + outputCost).toFixed(6));
    }
    recordCost(component, model, promptTokens, completionTokens, context) {
        const totalTokens = promptTokens + completionTokens;
        const estimatedCostUsd = this.estimateCost(promptTokens, completionTokens);
        this.sessionCostUsd += estimatedCostUsd;
        const event = {
            timestamp: new Date().toISOString(),
            component,
            model,
            promptTokens,
            completionTokens,
            totalTokens,
            estimatedCostUsd,
            isEstimated: true,
            sessionId: context?.sessionId,
            targetSlug: context?.targetSlug,
        };
        (0, file_utils_js_1.appendJsonlLine)(this.config.paths.dataCostsLog, event);
        this.logger.log("MODEL_COST_PARSE", "OpenRouter usage recorded", {
            component,
            model,
            promptTokens,
            completionTokens,
            totalTokens,
            estimatedCostUsd,
            isEstimated: true,
            sessionCostUsd: this.getSessionCostUsd(),
        });
        return estimatedCostUsd;
    }
    async withRetry(operationName, fn) {
        const maxRetries = this.config.reliability.maxRetries;
        let lastError;
        for (let attempt = 0; attempt <= maxRetries; attempt++) {
            try {
                return await fn();
            }
            catch (err) {
                lastError = err;
                const msg = err?.message || String(err);
                this.logger.log("MODEL_COST_PARSE", `Retryable failure in ${operationName}`, {
                    attempt,
                    maxRetries,
                    error: msg,
                });
                if (attempt < maxRetries) {
                    const delay = this.config.reliability.retryBaseDelayMs * Math.pow(2, attempt);
                    await sleep(delay);
                }
            }
        }
        throw new Error(`Operation "${operationName}" failed after ${maxRetries + 1} attempt(s): ${lastError?.message || String(lastError)}`);
    }
    async structuredCall(params) {
        const rawJsonSchema = (0, zod_to_json_schema_1.zodToJsonSchema)(params.schema, {
            name: params.schemaName,
            $refStrategy: "none",
        });
        const responseSchema = rawJsonSchema.definitions?.[params.schemaName] ||
            rawJsonSchema;
        return this.withRetry(`structuredCall:${params.component}`, async () => {
            const completion = await this.client.chat.completions.create({
                model: params.model,
                temperature: params.temperature ?? 0.2,
                messages: [
                    { role: "system", content: params.systemPrompt },
                    { role: "user", content: params.userPrompt },
                ],
                response_format: {
                    type: "json_schema",
                    json_schema: {
                        name: params.schemaName,
                        strict: true,
                        schema: responseSchema,
                    },
                },
            });
            const promptTokens = completion.usage?.prompt_tokens ?? 0;
            const completionTokens = completion.usage?.completion_tokens ?? 0;
            const estimatedCostUsd = this.recordCost(params.component, params.model, promptTokens, completionTokens, params.context);
            const content = completion.choices[0]?.message?.content;
            if (!content) {
                throw new Error(`Model "${params.model}" returned empty structured output content.`);
            }
            let parsedJson;
            try {
                parsedJson = JSON.parse(content);
            }
            catch (err) {
                this.logger.log("EXTRACTION_CACHE", "Structured JSON parse failed", {
                    component: params.component,
                    error: err.message,
                });
                throw new Error(`Invalid JSON returned by model: ${err.message}`);
            }
            const validated = params.schema.safeParse(parsedJson);
            if (!validated.success) {
                this.logger.log("EXTRACTION_CACHE", "Zod schema validation failed", {
                    component: params.component,
                    issues: validated.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`),
                });
                throw new Error(`Schema validation failed for ${params.schemaName}: ${validated.error.issues
                    .map((i) => `${i.path.join(".")}: ${i.message}`)
                    .join("; ")}`);
            }
            this.logger.log("MODEL_COST_PARSE", "Structured output validated", {
                component: params.component,
                schemaName: params.schemaName,
                valid: true,
            });
            return {
                data: validated.data,
                model: params.model,
                promptTokens,
                completionTokens,
                totalTokens: promptTokens + completionTokens,
                estimatedCostUsd,
            };
        });
    }
    async toolTurn(params) {
        return this.withRetry(`toolTurn:${params.component}`, async () => {
            const completion = await this.client.chat.completions.create({
                model: params.model,
                temperature: params.temperature ?? 0.3,
                messages: params.messages,
                tools: params.tools,
                tool_choice: params.toolChoice,
            });
            const promptTokens = completion.usage?.prompt_tokens ?? 0;
            const completionTokens = completion.usage?.completion_tokens ?? 0;
            const estimatedCostUsd = this.recordCost(params.component, params.model, promptTokens, completionTokens, params.context);
            const msg = completion.choices[0]?.message;
            if (!msg) {
                throw new Error(`Model "${params.model}" returned no assistant message.`);
            }
            return {
                assistantMessage: {
                    content: msg.content ?? null,
                    tool_calls: msg.tool_calls,
                },
                model: params.model,
                promptTokens,
                completionTokens,
                totalTokens: promptTokens + completionTokens,
                estimatedCostUsd,
            };
        });
    }
}
exports.OpenRouterClient = OpenRouterClient;
