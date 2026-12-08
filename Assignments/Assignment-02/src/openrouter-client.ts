import OpenAI from "openai";
import { z } from "zod";
import { zodToJsonSchema } from "zod-to-json-schema";
import { AppConfig } from "./config.js";
import { appendJsonlLine } from "./file-utils.js";
import { DebugLogger } from "./logger.js";
import { CostEvent } from "./types.js";

export interface ChatMessageParam {
  role: "system" | "user" | "assistant" | "tool";
  content: string;
  tool_call_id?: string;
  name?: string;
  tool_calls?: Array<{
    id: string;
    type: "function";
    function: {
      name: string;
      arguments: string;
    };
  }>;
}

export interface ToolDefinitionParam {
  type: "function";
  function: {
    name: string;
    description: string;
    parameters: Record<string, unknown>;
  };
}

export interface StructuredCallResult<T> {
  data: T;
  model: string;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  estimatedCostUsd: number;
}

export interface ToolLoopCallResult {
  assistantMessage: {
    content: string | null;
    tool_calls?: Array<{
      id: string;
      type: "function";
      function: {
        name: string;
        arguments: string;
      };
    }>;
  };
  model: string;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  estimatedCostUsd: number;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export class OpenRouterClient {
  private client: OpenAI;
  private config: AppConfig;
  private logger: DebugLogger;
  private sessionCostUsd = 0;

  constructor(config: AppConfig, logger: DebugLogger) {
    this.config = config;
    this.logger = logger;
    if (!config.openRouterApiKey) {
      throw new Error(
        "Missing OPENROUTER_API_KEY in environment. Copy .env.example to .env and set your key."
      );
    }
    this.client = new OpenAI({
      apiKey: config.openRouterApiKey,
      baseURL: config.openRouterBaseUrl,
      defaultHeaders: {
        "HTTP-Referer": config.openRouterAppUrl,
        "X-Title": config.openRouterAppName,
      },
    });
  }

  public getSessionCostUsd(): number {
    return Number(this.sessionCostUsd.toFixed(6));
  }

  private estimateCost(promptTokens: number, completionTokens: number): number {
    const inputCost = (promptTokens / 1_000_000) * this.config.pricing.inputPer1M;
    const outputCost = (completionTokens / 1_000_000) * this.config.pricing.outputPer1M;
    return Number((inputCost + outputCost).toFixed(6));
  }

  private recordCost(
    component: string,
    model: string,
    promptTokens: number,
    completionTokens: number,
    context?: { sessionId?: string; targetSlug?: string }
  ): number {
    const totalTokens = promptTokens + completionTokens;
    const estimatedCostUsd = this.estimateCost(promptTokens, completionTokens);
    this.sessionCostUsd += estimatedCostUsd;

    const event: CostEvent = {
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

    appendJsonlLine(this.config.paths.dataCostsLog, event);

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

  private async withRetry<T>(operationName: string, fn: () => Promise<T>): Promise<T> {
    const maxRetries = this.config.reliability.maxRetries;
    let lastError: unknown;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        return await fn();
      } catch (err) {
        lastError = err;
        const msg = (err as Error)?.message || String(err);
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

    throw new Error(
      `Operation "${operationName}" failed after ${maxRetries + 1} attempt(s): ${(lastError as Error)?.message || String(lastError)}`
    );
  }

  public async structuredCall<T>(params: {
    component: string;
    model: string;
    schemaName: string;
    schema: z.ZodType<T>;
    systemPrompt: string;
    userPrompt: string;
    temperature?: number;
    context?: { sessionId?: string; targetSlug?: string };
  }): Promise<StructuredCallResult<T>> {
    const rawJsonSchema = zodToJsonSchema(params.schema as never, {
      name: params.schemaName,
      $refStrategy: "none",
    }) as Record<string, unknown>;

    const responseSchema =
      (rawJsonSchema.definitions as Record<string, unknown> | undefined)?.[params.schemaName] ||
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
            schema: responseSchema as Record<string, unknown>,
          },
        },
      });

      const promptTokens = completion.usage?.prompt_tokens ?? 0;
      const completionTokens = completion.usage?.completion_tokens ?? 0;
      const estimatedCostUsd = this.recordCost(
        params.component,
        params.model,
        promptTokens,
        completionTokens,
        params.context
      );

      const content = completion.choices[0]?.message?.content;
      if (!content) {
        throw new Error(`Model "${params.model}" returned empty structured output content.`);
      }

      let parsedJson: unknown;
      try {
        parsedJson = JSON.parse(content);
      } catch (err) {
        this.logger.log("EXTRACTION_CACHE", "Structured JSON parse failed", {
          component: params.component,
          error: (err as Error).message,
        });
        throw new Error(`Invalid JSON returned by model: ${(err as Error).message}`);
      }

      const validated = params.schema.safeParse(parsedJson);
      if (!validated.success) {
        this.logger.log("EXTRACTION_CACHE", "Zod schema validation failed", {
          component: params.component,
          issues: validated.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`),
        });
        throw new Error(
          `Schema validation failed for ${params.schemaName}: ${validated.error.issues
            .map((i) => `${i.path.join(".")}: ${i.message}`)
            .join("; ")}`
        );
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

  public async toolTurn(params: {
    component: string;
    model: string;
    messages: ChatMessageParam[];
    tools: ToolDefinitionParam[];
    toolChoice?: "auto" | "none" | { type: "function"; function: { name: string } };
    temperature?: number;
    context?: { sessionId?: string; targetSlug?: string };
  }): Promise<ToolLoopCallResult> {
    return this.withRetry(`toolTurn:${params.component}`, async () => {
      const completion = await this.client.chat.completions.create({
        model: params.model,
        temperature: params.temperature ?? 0.3,
        messages: params.messages as never,
        tools: params.tools as never,
        tool_choice: params.toolChoice as never,
      });

      const promptTokens = completion.usage?.prompt_tokens ?? 0;
      const completionTokens = completion.usage?.completion_tokens ?? 0;
      const estimatedCostUsd = this.recordCost(
        params.component,
        params.model,
        promptTokens,
        completionTokens,
        params.context
      );

      const msg = completion.choices[0]?.message;
      if (!msg) {
        throw new Error(`Model "${params.model}" returned no assistant message.`);
      }

      return {
        assistantMessage: {
          content: msg.content ?? null,
          tool_calls: msg.tool_calls as ToolLoopCallResult["assistantMessage"]["tool_calls"],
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