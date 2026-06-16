# 민원상담 Agent 환경설정 체크리스트

## 1. GitHub
- [ ] 현재 폴더를 Git 저장소로 초기화한다.
- [ ] GitHub에서 새 저장소를 만든다.
- [ ] 로컬 저장소에 `origin` 원격을 연결한다.
- [ ] 첫 커밋을 올린다.
- [ ] `.gitignore`가 적용되는지 확인한다.

## 2. Vercel
- [ ] Vercel 계정에 로그인한다.
- [ ] 새 프로젝트를 생성하거나 기존 저장소를 링크한다.
- [ ] `vercel env pull .env.local --yes`로 로컬 환경변수를 받는다.
- [ ] `NEXT_PUBLIC_APP_URL`이 로컬과 배포 환경에서 맞는지 확인한다.
- [ ] 필요하면 Preview / Production 환경변수를 분리한다.

## 3. Supabase
- [ ] Supabase 프로젝트를 만든다.
- [ ] `Project URL`을 확인한다.
- [ ] `anon public key`를 확인한다.
- [ ] 서버 전용이 필요한 경우 `service_role key`를 확인한다.
- [ ] 브라우저에는 `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`만 사용한다.
- [ ] `SUPABASE_SERVICE_ROLE_KEY`는 서버 전용으로 둔다.

## 4. .env 파일
- [ ] `.env.example`은 커밋한다.
- [ ] 실제 비밀값은 `.env.local`에 둔다.
- [ ] `.env.local`은 커밋하지 않는다.
- [ ] 브라우저에 노출되면 안 되는 값은 `NEXT_PUBLIC_`를 붙이지 않는다.
- [ ] 배포 환경 값은 Vercel Dashboard에서 관리한다.

## 5. 다음 단계
- [ ] 앱 생성
- [ ] Supabase 연결 코드 작성
- [ ] Vercel 배포 설정
- [ ] 데이터 테이블 / 인증 / 응답 흐름 연결
