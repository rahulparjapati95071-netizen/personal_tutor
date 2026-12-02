export interface AIMessageTurn {
  role: "user" | "assistant";
  content: string;
}

export interface AIGenerateInput {
  systemPrompt: string;
  messages: AIMessageTurn[];
  imageBase64?: string;
  imageMimeType?: string;
  temperature?: number;
  maxOutputTokens?: number;
  timeoutMs?: number;
}

export interface AIGenerateResult {
  text: string;
  provider: string;
  model: string;
}

export interface AIProvider {
  name: string;
  isConfigured(): boolean;
  generate(input: AIGenerateInput): Promise<AIGenerateResult>;
}

/**
 * Google Gemini implementation using the server-side Generative Language REST API.
 * API key is strictly kept on the server (GEMINI_API_KEY).
 */
export class GeminiProvider implements AIProvider {
  name = "gemini";

  private getApiKey(): string {
    return process.env.GEMINI_API_KEY || "";
  }

  private getModel(): string {
    return process.env.AI_MODEL || process.env.GEMINI_MODEL || "gemini-2.5-flash";
  }

  isConfigured(): boolean {
    return Boolean(this.getApiKey());
  }

  async generate(input: AIGenerateInput): Promise<AIGenerateResult> {
    const apiKey = this.getApiKey();
    const model = this.getModel();

    if (!apiKey) {
      throw new Error("AI_PROVIDER_NOT_CONFIGURED");
    }

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const contents = input.messages.map((turn, idx) => {
      const isLastUserTurn =
        idx === input.messages.length - 1 &&
        turn.role === "user" &&
        Boolean(input.imageBase64 && input.imageMimeType);

      const parts: Array<Record<string, unknown>> = [{ text: turn.content }];
      if (isLastUserTurn && input.imageBase64 && input.imageMimeType) {
        parts.push({
          inline_data: {
            mime_type: input.imageMimeType,
            data: input.imageBase64,
          },
        });
      }

      return {
        role: turn.role === "assistant" ? "model" : "user",
        parts,
      };
    });

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), input.timeoutMs ?? 25000);

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          system_instruction: {
            parts: [{ text: input.systemPrompt }],
          },
          contents,
          generationConfig: {
            temperature: input.temperature ?? 0.45,
            maxOutputTokens: input.maxOutputTokens ?? 1024,
          },
        }),
      });

      if (!response.ok) {
        if (response.status === 429) {
          throw new Error("AI_RATE_LIMITED");
        }
        throw new Error(`AI_UPSTREAM_${response.status}`);
      }

      const data = (await response.json()) as {
        candidates?: Array<{
          content?: {
            parts?: Array<{ text?: string }>;
          };
        }>;
      };

      const text =
        data.candidates?.[0]?.content?.parts
          ?.map((p) => p.text || "")
          .join("")
          .trim() || "";

      if (!text) {
        throw new Error("AI_EMPTY_RESPONSE");
      }

      return {
        text,
        provider: this.name,
        model,
      };
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        throw new Error("AI_TIMEOUT");
      }
      throw err;
    } finally {
      clearTimeout(timeout);
    }
  }
}

/**
 * Returns the configured active AI provider (easily swappable in the future).
 */
export function getAIProvider(): AIProvider {
  const configuredProvider = (process.env.AI_PROVIDER || "gemini").toLowerCase();
  switch (configuredProvider) {
    case "gemini":
    default:
      return new GeminiProvider();
  }
}
