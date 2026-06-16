import { createBizRouterDraft } from '../../../lib/bizrouter.js';

function jsonResponse(payload, init = {}) {
  return new Response(JSON.stringify(payload), {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init.headers ?? {}),
    },
  });
}

function readConfig() {
  const apiKey = process.env.BIZROUTER_API_KEY;
  const baseUrl = process.env.BIZROUTER_BASE_URL ?? 'https://api.bizrouter.ai/v1';
  const model = process.env.BIZROUTER_MODEL ?? 'openai/gpt-5.4.mini';

  if (!apiKey) {
    throw new Error('Missing required environment variable: BIZROUTER_API_KEY');
  }

  return { apiKey, baseUrl, model };
}

export async function POST(request) {
  const body = await request.json();
  const vocContent = typeof body?.vocContent === 'string' ? body.vocContent.trim() : '';

  if (!vocContent) {
    return jsonResponse({ ok: false, error: 'vocContent is required' }, { status: 400 });
  }

  try {
    const config = readConfig();
    const result = await createBizRouterDraft({
      ...config,
      input: {
        productName: typeof body?.productName === 'string' ? body.productName.trim() : '',
        productCode: typeof body?.productCode === 'string' ? body.productCode.trim() : '',
        vocContent,
      },
    });

    return jsonResponse({
      ok: true,
      draft: result.draft,
      model: config.model,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    const status = message.includes('Missing required environment variable') ? 500 : 502;

    return jsonResponse({ ok: false, error: message }, { status });
  }
}
