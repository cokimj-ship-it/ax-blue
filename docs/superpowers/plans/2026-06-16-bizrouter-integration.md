# BizRouter Integration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a server-side BizRouter client and a VOC draft API so the app can generate product-related VOC response drafts with the configured LLM.

**Architecture:** Keep BizRouter access server-only. Add a small pure helper for request payloads, a server route that validates input and calls BizRouter, and a minimal test that covers the payload shape before wiring the route.

**Tech Stack:** Next.js App Router, JavaScript helpers, fetch API, BizRouter OpenAI-compatible Chat Completions API, Node test runner.

---

### Task 1: Add a pure BizRouter request builder

**Files:**
- Create: `lib/bizrouter.js`
- Create: `lib/bizrouter.test.js`

- [ ] **Step 1: Write the failing test**

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildChatCompletionsRequest } from './bizrouter.js';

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
```

- [ ] **Step 2: Run the test and verify it fails**

Run: `node --test lib/bizrouter.test.js`
Expected: fail because `buildChatCompletionsRequest` does not exist yet

- [ ] **Step 3: Write minimal implementation**

```js
export function buildChatCompletionsRequest({ model, messages }) {
  return { model, messages };
}
```

- [ ] **Step 4: Run the test and verify it passes**

Run: `node --test lib/bizrouter.test.js`
Expected: pass

- [ ] **Step 5: Commit**

```bash
git add lib/bizrouter.js lib/bizrouter.test.js
git commit -m "test: add BizRouter payload builder"
```

### Task 2: Add a VOC draft API route

**Files:**
- Create: `app/api/voc-draft/route.js`
- Modify: `package.json`

- [ ] **Step 1: Add the route handler**

```js
export async function POST(request) {
  const body = await request.json();
  return new Response(JSON.stringify({ ok: true, body }), {
    headers: { 'Content-Type': 'application/json' },
  });
}
```

- [ ] **Step 2: Add the BizRouter call path**

```js
import { createBizRouterDraft } from '../../../lib/bizrouter.js';
```

- [ ] **Step 3: Run `npm test` and `npm run build`**

Expected: Node tests and Next.js build succeed with the new route in place.

- [ ] **Step 4: Commit**

```bash
git add app/api/voc-draft/route.js package.json
git commit -m "feat: add VOC draft API route"
```
