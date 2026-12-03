import { ZENO_SYSTEM_PROMPT } from './prompts.js';

export interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

export class OpenRouterError extends Error {
  statusCode: number;

  constructor(message: string, statusCode = 502) {
    super(message);
    this.name = 'OpenRouterError';
    this.statusCode = statusCode;
  }
}

const DEFAULT_MODEL = 'meta-llama/llama-3.3-70b-instruct';
const OPENROUTER_ENDPOINT = 'https://openrouter.ai/api/v1/chat/completions';

export function getOpenRouterConfig() {
  const apiKey = process.env.OPENROUTER_API_KEY?.trim() || '';
  const model = process.env.OPENROUTER_MODEL?.trim() || DEFAULT_MODEL;
  return {
    apiKey,
    model,
    configured: apiKey.length > 0 && apiKey !== 'your_api_key',
  };
}

export async function callOpenRouter(
  messages: ChatTurn[],
  options?: { temperature?: number; maxTokens?: number }
): Promise<{ content: string; model: string }> {
  const { apiKey, model, configured } = getOpenRouterConfig();

  if (!configured) {
    throw new OpenRouterError(
      'OpenRouter API key is not configured. Please add OPENROUTER_API_KEY to your environment Secrets or .env file.',
      503
    );
  }

  const payload = {
    model,
    messages: [{ role: 'system', content: ZENO_SYSTEM_PROMPT }, ...messages],
    temperature: options?.temperature ?? 0.5,
    max_tokens: options?.maxTokens ?? 1800,
  };

  let response: Response;
  try {
    response = await fetch(OPENROUTER_ENDPOINT, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': process.env.APP_URL || 'http://localhost:3000',
        'X-Title': 'AURA AI - Student Learning Assistant',
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(45000),
    });
  } catch (err) {
    if (err instanceof Error && (err.name === 'TimeoutError' || err.name === 'AbortError')) {
      throw new OpenRouterError(
        'The AI model took too long to respond. Please try again with a shorter prompt.',
        504
      );
    }
    throw new OpenRouterError(
      'Unable to reach OpenRouter service. Please check your internet connection and try again.',
      502
    );
  }

  if (!response.ok) {
    let upstreamMessage = '';
    try {
      const errData = (await response.json()) as { error?: { message?: string } };
      upstreamMessage = errData?.error?.message || '';
    } catch {
      upstreamMessage = '';
    }

    if (response.status === 401 || response.status === 403) {
      throw new OpenRouterError(
        'OpenRouter authentication failed. Please verify your OPENROUTER_API_KEY secret.',
        401
      );
    }
    if (response.status === 402) {
      throw new OpenRouterError(
        'OpenRouter account credits are insufficient for this model. Try a free Llama tier model or update billing.',
        402
      );
    }
    if (response.status === 429) {
      throw new OpenRouterError(
        'Too many requests right now. Please wait a few seconds and try again.',
        429
      );
    }
    throw new OpenRouterError(
      upstreamMessage
        ? `OpenRouter request failed: ${upstreamMessage}`
        : `OpenRouter returned status ${response.status}.`,
      response.status >= 400 && response.status < 600 ? response.status : 502
    );
  }

  const data = (await response.json()) as {
    model?: string;
    choices?: Array<{ message?: { content?: string } }>;
  };

  const content = data?.choices?.[0]?.message?.content?.trim();
  if (!content) {
    throw new OpenRouterError(
      'OpenRouter returned an empty response. Please try rephrasing your question.',
      502
    );
  }

  return {
    content,
    model: data.model || model,
  };
}
