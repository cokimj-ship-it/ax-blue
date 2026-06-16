import test from 'node:test';
import assert from 'node:assert/strict';
import { buildChatCompletionsRequest, createBizRouterDraft } from './bizrouter.js';

test('buildChatCompletionsRequest maps messages and model into the BizRouter payload', () => {
  const request = buildChatCompletionsRequest({
    model: 'openai/gpt-5.4.mini',
    messages: [
      { role: 'system', content: 'system prompt' },
      { role: 'user', content: 'VOC 내용' },
    ],
  });

  assert.deepEqual(request, {
    model: 'openai/gpt-5.4.mini',
    messages: [
      { role: 'system', content: 'system prompt' },
      { role: 'user', content: 'VOC 내용' },
    ],
  });
});

test('createBizRouterDraft posts to BizRouter and returns the assistant draft text', async () => {
  const calls = [];
  const fetchImpl = async (url, options) => {
    calls.push({ url, options });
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

  const result = await createBizRouterDraft({
    apiKey: 'test-key',
    baseUrl: 'https://api.bizrouter.ai/v1',
    model: 'openai/gpt-5.4.mini',
    input: {
      productName: '연금보험',
      productCode: 'P001',
      vocContent: '금액 산출 방법을 알려주세요.',
    },
    fetchImpl,
  });

  assert.equal(result.draft, '응답 초안');
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, 'https://api.bizrouter.ai/v1/chat/completions');
  assert.equal(calls[0].options.method, 'POST');
  assert.equal(calls[0].options.headers.Authorization, 'Bearer test-key');
  assert.equal(calls[0].options.headers['Content-Type'], 'application/json');
});
