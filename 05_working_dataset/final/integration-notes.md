# 통합 데이터셋 재구성 노트

## 1. 입력 원본

- `manual_docs.csv`: 30건
- `complaint-answer-samples.csv`: 20건

## 2. 원본 구조 비교

### manual_docs.csv
- 컬럼: reference_doc_id, product_group, inquiry_type, standard_answer, system_name, screen_path, reference_doc_name, reference_file_path
- 특징: 상품/이슈 단위의 답변 참고 자료다. 30건 모두 고유한 product_group / inquiry_type 조합을 가진다.
- 품질: 표준 답변이 모두 존재한다. 19건은 시스템/화면/매뉴얼 경로까지 있고, 11건은 직접 답변형이다.

### complaint-answer-samples.csv
- 컬럼: case_id, source_group, transcript_masked, complaint_summary, customer_emotion, customer_intent, key_facts, missing_info, draft_reply_customer, draft_reply_internal_note, caution_phrases, review_points
- 특징: 민원 상담 흐름을 가진 대화형 사례다. 20건 모두 필수 필드가 채워져 있다.
- 품질: 결측치가 없고, source_group는 2개 범주(사고 및 보상 문의 / 상품 가입 및 해지)로 균형적이다.

## 3. 표준 스키마 확정

이번 통합본의 표준 스키마는 25개 필드로 확정했다.

- case_id
- source_origin
- source_file
- record_type
- source_group
- product_group
- inquiry_type
- transcript_masked
- complaint_summary
- customer_emotion
- customer_intent
- key_facts
- missing_info
- draft_reply_customer
- draft_reply_internal_note
- caution_phrases
- review_points
- standard_answer
- system_name
- screen_path
- reference_doc_name
- reference_file_path
- quality_level
- exclude_reason
- notes

### 설계 의도
- manual_docs는 reference_answer_case로 표준화한다.
- sample_cases는 conversation_case로 그대로 유지한다.
- answer 참고용 문서와 상담 사례를 하나의 테이블에서 함께 쓸 수 있게 했다.

## 4. 컬럼 매핑 차이

### manual_docs -> 통합 스키마
- product_group / inquiry_type는 그대로 사용
- standard_answer는 draft_reply_customer와 동일하게 반영
- system_name / screen_path / reference_doc_name / reference_file_path는 내부 참고 메타데이터로 유지
- transcript_masked / complaint_summary / customer_emotion / customer_intent / key_facts / caution_phrases / review_points는 재구성

### sample_cases -> 통합 스키마
- 기존 상담형 필드를 그대로 유지
- source_group은 표준 용어로 정규화
- product_group / inquiry_type / standard_answer / reference_* 필드는 공란으로 둠

## 5. 제외 기준

적용한 제외 기준은 다음과 같다.

- 개인정보가 마스킹되지 않은 행
- 중복 case_id 또는 reference_doc_id
- 답변 본문이 없는 행
- 문장 구조가 깨져 의미 파악이 어려운 행
- 민원 상담용 사례로 보기 어려운 메타데이터만 남은 행

### 결과
- 최종 제외 건수: 0건
- 사유: 두 원본 모두 품질이 높고, 표준화만으로 통합 가능했다.

## 6. 변환 규칙

- manual_docs는 RF-001~RF-030으로 synthetic case_id를 부여했다.
- source_group는 두 원본을 공통 분류 체계로 맞췄다.
- manual_docs의 직접 답변형 11건은 direct-answer reference로, 매뉴얼/화면 경로가 있는 19건은 path-guidance reference로 구분했다.
- sample_cases는 conversation_case로 유지했다.

## 7. 최종 결과

- 최종 레코드 수: 50건
- 출처별 반영 수: manual_docs 30건, sample_cases 20건
- 통합 결과 파일:
  - `05_working_dataset/final/complaint-dataset-master.json`
  - `05_working_dataset/final/complaint-dataset-master.csv`
  - `05_working_dataset/final/source-manifest.csv`

## 8. 확인 메모

- sample_cases는 결측치가 없었다.
- manual_docs는 standard_answer가 모두 존재했고, 19건에 시스템/화면/매뉴얼 경로가 있었다.
- 통합본은 AI 답변 초안 생성용 사례 데이터로 바로 사용할 수 있다.