# 민원상담 Agent

상품 관련 VOC 대응 지원 도구의 초기 Next.js 프로젝트입니다.

## 초기 설정

1. `.env.example`을 참고해 `.env.local`을 만든다.
2. `NEXT_PUBLIC_SUPABASE_URL`과 `NEXT_PUBLIC_SUPABASE_ANON_KEY`를 입력한다.
3. 서버에서 Supabase를 직접 다루는 경우 `SUPABASE_SERVICE_ROLE_KEY`를 입력한다.
4. `npm install` 후 `npm run dev`로 실행한다.

## 로컬 실행

```bash
npm run dev
```

## 환경 변수

- `NEXT_PUBLIC_APP_URL`: 앱 공개 URL
- `NEXT_PUBLIC_SUPABASE_URL`: Supabase Project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: 브라우저용 공개 키
- `SUPABASE_SERVICE_ROLE_KEY`: 서버 전용 비밀키
- `API_BASE_URL`: 별도 API 서버가 있을 때 사용

## GitHub 연결

GitHub 저장소를 만든 뒤 원격 `origin`을 연결한다.

