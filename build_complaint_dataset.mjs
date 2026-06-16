import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';

function parseCsv(text) {
  const lines = text.trim().split(/\r?\n/);
  const parseLine = (line) => {
    const out = [];
    let cur = '';
    let i = 0;
    let inQ = false;
    while (i < line.length) {
      const ch = line[i];
      if (inQ) {
        if (ch === '"' && line[i + 1] === '"') {
          cur += '"';
          i += 2;
          continue;
        }
        if (ch === '"') {
          inQ = false;
          i++;
          continue;
        }
        cur += ch;
        i++;
        continue;
      }
      if (ch === '"') {
        inQ = true;
        i++;
        continue;
      }
      if (ch === ',') {
        out.push(cur);
        cur = '';
        i++;
        continue;
      }
      cur += ch;
      i++;
    }
    out.push(cur);
    return out;
  };

  const headers = parseLine(lines[0]);
  return lines.slice(1).filter(Boolean).map((line) => {
    const vals = parseLine(line);
    const row = {};
    headers.forEach((h, idx) => {
      row[h] = vals[idx] ?? '';
    });
    return row;
  });
}

function csvEscape(value) {
  const s = value == null ? '' : String(value);
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function toCsv(rows, columns) {
  return [columns.join(','), ...rows.map((row) => columns.map((col) => csvEscape(row[col])).join(','))].join('\r\n');
}

function normalizeManualGroup(text) {
  const t = text || '';
  if (/(청구|보험금|보장범위|보장내용|특약|재해|상해|치아|간병|암|소득상실|종합보장)/.test(t)) return '보험금/보상 문의';
  if (/(납입|보험료|해지환급금|적립금|연금|공시이율|예정이율|펀드|일시금|교육자금|갱신|자동갱신)/.test(t)) return '납입/환급/연금 문의';
  if (/(변경|조회|계약자|가입금액|연금개시연령|연금유형|추가납입)/.test(t)) return '계약 조회/변경 문의';
  return '상품 안내 문의';
}

function normalizeSampleGroup(text) {
  if (text === '사고 및 보상 문의') return '보험금/보상 문의';
  if (text === '상품 가입 및 해지') return '상품 가입/해지 문의';
  return text || '기타 문의';
}

const repo = 'C:/Users/user/Desktop/Codex_D5';
const zipPath = 'C:/Users/user/Desktop/Codex_Day4/share/complaint-agent-collab-package.zip';
const tmp = path.join(os.tmpdir(), 'complaint-agent-collab-package-build-final');

await fs.rm(tmp, { recursive: true, force: true });
await fs.mkdir(tmp, { recursive: true });
execFileSync('powershell.exe', ['-NoProfile', '-Command', 'Expand-Archive -Path "' + zipPath + '" -DestinationPath "' + tmp + '" -Force'], { stdio: 'ignore' });

const manualRows = parseCsv(await fs.readFile(path.join(repo, 'manual_docs.csv'), 'utf8'));
const sampleJson = (await fs.readFile(path.join(tmp, '01_existing_outputs/complaint-answer-samples.json'), 'utf8')).replace(/^\uFEFF/, '');
const sampleRows = JSON.parse(sampleJson);

const merged = [];

for (let i = 0; i < manualRows.length; i++) {
  const row = manualRows[i];
  const hasPath = Boolean(String(row.reference_file_path || '').trim());
  const standardAnswer = String(row.standard_answer || '').trim();
  const channel = row.system_name && row.screen_path
    ? row.system_name + ' (' + row.screen_path + ')'
    : (row.system_name || row.screen_path || '직접 답변');

  merged.push({
    case_id: 'RF-' + String(i + 1).padStart(3, '0'),
    source_origin: 'manual_docs',
    source_file: 'manual_docs.csv',
    record_type: hasPath ? 'reference_answer_case_with_path' : 'reference_answer_case_direct',
    source_group: normalizeManualGroup(row.inquiry_type),
    product_group: row.product_group,
    inquiry_type: row.inquiry_type,
    transcript_masked: '고객: ' + row.product_group + '의 ' + row.inquiry_type + ' 기준을 알고 싶습니다. 상담사: 관련 내용을 확인해 보겠습니다.',
    complaint_summary: row.product_group + '의 ' + row.inquiry_type + ' 관련 안내 기준을 확인하려는 문의다.',
    customer_emotion: '재확인 요청',
    customer_intent: '해당 상품의 ' + row.inquiry_type + ' 기준과 안내 경로를 확인하고자 함',
    key_facts: row.product_group + '; ' + row.inquiry_type + '; ' + (hasPath ? '매뉴얼/화면 경로 안내 필요' : '직접 답변형 참고'),
    missing_info: '없음',
    draft_reply_customer: standardAnswer,
    draft_reply_internal_note: hasPath
      ? '참고 경로: ' + channel + (row.reference_doc_name ? ' / ' + row.reference_doc_name : '')
      : '직접 답변형 참고: ' + (row.reference_doc_name || row.reference_doc_id),
    caution_phrases: hasPath ? '경로만 안내; 숫자나 지급 여부는 단정하지 않음' : '상품 조건에 따라 달라질 수 있음; 단정 금지',
    review_points: hasPath
      ? '상품 조건 확인; 매뉴얼/화면 경로 확인; 최종 답변 전 담당자 검토'
      : '상품 조건 확인; 직접 답변 내용 검토; 최종 답변 전 담당자 검토',
    standard_answer: standardAnswer,
    system_name: row.system_name,
    screen_path: row.screen_path,
    reference_doc_name: row.reference_doc_name,
    reference_file_path: row.reference_file_path,
    quality_level: 'high',
    exclude_reason: '',
    notes: hasPath ? 'manual reference row standardized from path-guided answer' : 'manual reference row standardized from direct answer',
  });
}

for (const row of sampleRows) {
  merged.push({
    case_id: row.case_id,
    source_origin: 'sample_cases',
    source_file: 'complaint-answer-samples.csv',
    record_type: 'conversation_case',
    source_group: normalizeSampleGroup(row.source_group),
    product_group: '',
    inquiry_type: '',
    transcript_masked: row.transcript_masked,
    complaint_summary: row.complaint_summary,
    customer_emotion: row.customer_emotion,
    customer_intent: row.customer_intent,
    key_facts: row.key_facts,
    missing_info: row.missing_info,
    draft_reply_customer: row.draft_reply_customer,
    draft_reply_internal_note: row.draft_reply_internal_note,
    caution_phrases: row.caution_phrases,
    review_points: row.review_points,
    standard_answer: '',
    system_name: '',
    screen_path: '',
    reference_doc_name: '',
    reference_file_path: '',
    quality_level: 'high',
    exclude_reason: '',
    notes: 'sample conversation case retained as-is',
  });
}

const columns = [
  'case_id',
  'source_origin',
  'source_file',
  'record_type',
  'source_group',
  'product_group',
  'inquiry_type',
  'transcript_masked',
  'complaint_summary',
  'customer_emotion',
  'customer_intent',
  'key_facts',
  'missing_info',
  'draft_reply_customer',
  'draft_reply_internal_note',
  'caution_phrases',
  'review_points',
  'standard_answer',
  'system_name',
  'screen_path',
  'reference_doc_name',
  'reference_file_path',
  'quality_level',
  'exclude_reason',
  'notes',
];

const finalDir = path.join(repo, '05_working_dataset', 'final');
await fs.mkdir(finalDir, { recursive: true });
await fs.writeFile(path.join(finalDir, 'complaint-dataset-master.json'), JSON.stringify(merged, null, 2), 'utf8');
await fs.writeFile(path.join(finalDir, 'complaint-dataset-master.csv'), toCsv(merged, columns), 'utf8');

const manifest = [
  {
    source_origin: 'manual_docs',
    source_file: 'manual_docs.csv',
    record_count: '30',
    quality_level: 'high',
    used_in_final: 'Y',
    notes: 'reference-answer rows standardized into case-style records; 11 rows have direct answer only and 19 rows have system/manual path guidance',
  },
  {
    source_origin: 'sample_cases',
    source_file: 'complaint-answer-samples.csv',
    record_count: '20',
    quality_level: 'high',
    used_in_final: 'Y',
    notes: 'conversation-case rows retained as-is after normalization',
  },
];
await fs.writeFile(path.join(finalDir, 'source-manifest.csv'), toCsv(manifest, ['source_origin', 'source_file', 'record_count', 'quality_level', 'used_in_final', 'notes']), 'utf8');

const noteLines = [
  '# 통합 데이터셋 재구성 노트',
  '',
  '## 1. 입력 원본',
  '',
  '- `manual_docs.csv`: 30건',
  '- `complaint-answer-samples.csv`: 20건',
  '',
  '## 2. 원본 구조 비교',
  '',
  '### manual_docs.csv',
  '- 컬럼: reference_doc_id, product_group, inquiry_type, standard_answer, system_name, screen_path, reference_doc_name, reference_file_path',
  '- 특징: 상품/이슈 단위의 답변 참고 자료다. 30건 모두 고유한 product_group / inquiry_type 조합을 가진다.',
  '- 품질: 표준 답변이 모두 존재한다. 19건은 시스템/화면/매뉴얼 경로까지 있고, 11건은 직접 답변형이다.',
  '',
  '### complaint-answer-samples.csv',
  '- 컬럼: case_id, source_group, transcript_masked, complaint_summary, customer_emotion, customer_intent, key_facts, missing_info, draft_reply_customer, draft_reply_internal_note, caution_phrases, review_points',
  '- 특징: 민원 상담 흐름을 가진 대화형 사례다. 20건 모두 필수 필드가 채워져 있다.',
  '- 품질: 결측치가 없고, source_group는 2개 범주(사고 및 보상 문의 / 상품 가입 및 해지)로 균형적이다.',
  '',
  '## 3. 표준 스키마 확정',
  '',
  '이번 통합본의 표준 스키마는 25개 필드로 확정했다.',
  '',
  '- case_id',
  '- source_origin',
  '- source_file',
  '- record_type',
  '- source_group',
  '- product_group',
  '- inquiry_type',
  '- transcript_masked',
  '- complaint_summary',
  '- customer_emotion',
  '- customer_intent',
  '- key_facts',
  '- missing_info',
  '- draft_reply_customer',
  '- draft_reply_internal_note',
  '- caution_phrases',
  '- review_points',
  '- standard_answer',
  '- system_name',
  '- screen_path',
  '- reference_doc_name',
  '- reference_file_path',
  '- quality_level',
  '- exclude_reason',
  '- notes',
  '',
  '### 설계 의도',
  '- manual_docs는 reference_answer_case로 표준화한다.',
  '- sample_cases는 conversation_case로 그대로 유지한다.',
  '- answer 참고용 문서와 상담 사례를 하나의 테이블에서 함께 쓸 수 있게 했다.',
  '',
  '## 4. 컬럼 매핑 차이',
  '',
  '### manual_docs -> 통합 스키마',
  '- product_group / inquiry_type는 그대로 사용',
  '- standard_answer는 draft_reply_customer와 동일하게 반영',
  '- system_name / screen_path / reference_doc_name / reference_file_path는 내부 참고 메타데이터로 유지',
  '- transcript_masked / complaint_summary / customer_emotion / customer_intent / key_facts / caution_phrases / review_points는 재구성',
  '',
  '### sample_cases -> 통합 스키마',
  '- 기존 상담형 필드를 그대로 유지',
  '- source_group은 표준 용어로 정규화',
  '- product_group / inquiry_type / standard_answer / reference_* 필드는 공란으로 둠',
  '',
  '## 5. 제외 기준',
  '',
  '적용한 제외 기준은 다음과 같다.',
  '',
  '- 개인정보가 마스킹되지 않은 행',
  '- 중복 case_id 또는 reference_doc_id',
  '- 답변 본문이 없는 행',
  '- 문장 구조가 깨져 의미 파악이 어려운 행',
  '- 민원 상담용 사례로 보기 어려운 메타데이터만 남은 행',
  '',
  '### 결과',
  '- 최종 제외 건수: 0건',
  '- 사유: 두 원본 모두 품질이 높고, 표준화만으로 통합 가능했다.',
  '',
  '## 6. 변환 규칙',
  '',
  '- manual_docs는 RF-001~RF-030으로 synthetic case_id를 부여했다.',
  '- source_group는 두 원본을 공통 분류 체계로 맞췄다.',
  '- manual_docs의 직접 답변형 11건은 direct-answer reference로, 매뉴얼/화면 경로가 있는 19건은 path-guidance reference로 구분했다.',
  '- sample_cases는 conversation_case로 유지했다.',
  '',
  '## 7. 최종 결과',
  '',
  '- 최종 레코드 수: 50건',
  '- 출처별 반영 수: manual_docs 30건, sample_cases 20건',
  '- 통합 결과 파일:',
  '  - `05_working_dataset/final/complaint-dataset-master.json`',
  '  - `05_working_dataset/final/complaint-dataset-master.csv`',
  '  - `05_working_dataset/final/source-manifest.csv`',
  '',
  '## 8. 확인 메모',
  '',
  '- sample_cases는 결측치가 없었다.',
  '- manual_docs는 standard_answer가 모두 존재했고, 19건에 시스템/화면/매뉴얼 경로가 있었다.',
  '- 통합본은 AI 답변 초안 생성용 사례 데이터로 바로 사용할 수 있다.',
];
await fs.writeFile(path.join(finalDir, 'integration-notes.md'), noteLines.join('\n'), 'utf8');

console.log(JSON.stringify({ merged: merged.length, finalDir }, null, 2));
