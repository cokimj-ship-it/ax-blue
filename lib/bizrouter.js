export function buildChatCompletionsRequest({ model, messages }) {
  return {
    model,
    messages,
  };
}

export function buildVocDraftMessages({ productName, productCode, vocContent }) {
  const userLines = [];

  if (productName) userLines.push(`상품명: ${productName}`);
  if (productCode) userLines.push(`상품코드: ${productCode}`);
  userLines.push(`VOC 내용: ${vocContent}`);
  userLines.push('');
  userLines.push('작성 원칙:');
  userLines.push('- 상품 관련 VOC 대응 지원 도구로서, 현장 사용자와 고객센터 민원 담당자가 바로 참고할 수 있는 답변 초안을 만든다.');
  userLines.push('- 현장에서 즉시 답변 가능한 건은 바로 답변할 수 있게 짧고 명확하게 쓴다.');
  userLines.push('- 현장 응대가 어려운 건은 상품 관련 VOC 담당자 추가 확인이 필요하다고 적는다.');
  userLines.push('- 금액 산출 방법이나 근거 문의에는 관련 문서 또는 매뉴얼 경로만 안내한다.');
  userLines.push('- 실제 금액을 산출해달라는 요청에는 자동산출을 제공하지 않고, 상품팀 담당자가 수작업으로 산출해야 한다고 안내한다.');
  userLines.push('- 근거 없는 숫자나 추측은 쓰지 않는다.');
  userLines.push('- 출력은 상담사 전달용 한국어 초안으로 작성한다.');

  return [
    {
      role: 'system',
      content:
        '너는 삼성생명 상품 관련 VOC 대응 지원 도구다. 입력된 VOC를 바탕으로 상담사 전달용 답변 초안을 작성한다. 불확실한 내용은 단정하지 말고 추가 확인 필요로 남긴다.',
    },
    {
      role: 'user',
      content: userLines.join('\n'),
    },
  ];
}

export async function createBizRouterDraft({
  apiKey,
  baseUrl,
  model,
  input,
  fetchImpl = fetch,
}) {
  const messages = buildVocDraftMessages(input);
  const body = buildChatCompletionsRequest({ model, messages });
  const endpoint = `${baseUrl.replace(/\/$/, '')}/chat/completions`;

  const response = await fetchImpl(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error(`BizRouter request failed with status ${response.status}`);
  }

  const data = await response.json();
  const draft = data?.choices?.[0]?.message?.content;

  if (typeof draft !== 'string' || !draft.trim()) {
    throw new Error('BizRouter response did not include draft content');
  }

  return {
    draft: draft.trim(),
    messages,
    raw: data,
  };
}
