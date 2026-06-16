import test from 'node:test';
import assert from 'node:assert/strict';
import { POST } from './route.js';

test('POST returns a draft from BizRouter when vocContent is provided', async () => {
  const originalEnv = {
    apiKey: process.env.BIZROUTER_API_KEY,
    baseUrl: process.env.BIZROUTER_BASE_URL,
    model: process.env.BIZROUTER_MODEL,
  };

  process.env.BIZROUTER_API_KEY = 'test-key';
  process.env.BIZROUTER_BASE_URL = 'https://api.bizrouter.ai/v1';
  process.env.BIZROUTER_MODEL = 'openai/gpt-5.4.mini';

  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url, options) => {
    assert.equal(url, 'https://api.bizrouter.ai/v1/chat/completions');
    assert.equal(options.method, 'POST');

    return {
      ok: true,
      status: 200,
      async json() {
        return {
          choices: [
            {
              message: {
                content: '응답 초안',
              },
            },
          ],
        };
      },
    };
  };

  try {
    const response = await POST(
      new Request('http://localhost/api/voc-draft', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          productName: '연금보험',
          productCode: 'P001',
          vocContent: '금액 산출 방법을 알려주세요.',
        }),
      }),
    );

    assert.equal(response.status, 200);

    const json = await response.json();
    assert.equal(json.ok, true);
    assert.equal(json.draft, '응답 초안');
  } finally {
    process.env.BIZROUTER_API_KEY = originalEnv.apiKey;
    process.env.BIZROUTER_BASE_URL = originalEnv.baseUrl;
    process.env.BIZROUTER_MODEL = originalEnv.model;
    globalThis.fetch = originalFetch;
  }
});
