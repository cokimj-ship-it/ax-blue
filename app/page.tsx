import { getFaqs } from '@/lib/supabase/faqs';
import type { FaqRow } from '@/lib/supabase/faqs';

type EnvStatus = {
  label: string;
  value: string;
  ready: boolean;
};

function envValue(value: string | undefined) {
  if (!value) return '미설정';
  return value;
}

function isReady(value: string | undefined) {
  return Boolean(value && value.trim().length > 0);
}

export default async function HomePage() {
  let faqs: FaqRow[] = [];
  let faqError = '';

  try {
    faqs = await getFaqs(3);
  } catch (error) {
    faqError = error instanceof Error ? error.message : 'FAQ를 불러오지 못했습니다.';
  }

  const statuses: EnvStatus[] = [
    {
      label: 'NEXT_PUBLIC_SUPABASE_URL',
      value: envValue(process.env.NEXT_PUBLIC_SUPABASE_URL),
      ready: isReady(process.env.NEXT_PUBLIC_SUPABASE_URL),
    },
    {
      label: 'NEXT_PUBLIC_SUPABASE_ANON_KEY',
      value: envValue(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY),
      ready: isReady(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY),
    },
    {
      label: 'SUPABASE_SERVICE_ROLE_KEY',
      value: process.env.SUPABASE_SERVICE_ROLE_KEY ? '설정됨' : '미설정',
      ready: isReady(process.env.SUPABASE_SERVICE_ROLE_KEY),
    },
    {
      label: 'NEXT_PUBLIC_APP_URL',
      value: envValue(process.env.NEXT_PUBLIC_APP_URL),
      ready: isReady(process.env.NEXT_PUBLIC_APP_URL),
    },
  ];

  return (
    <main className="page">
      <div className="shell stack">
        <section className="hero">
          <div className="panel pad">
            <div className="eyebrow">Setup</div>
            <h1>민원상담 Agent 초기 환경설정</h1>
            <p className="lead">
              이 프로젝트는 상품 관련 VOC를 현장 사용자, 고객센터 민원 담당자, 상품 관련 VOC 담당자가
              함께 대응하는 도구를 만드는 시작점입니다. 먼저 GitHub, Vercel, Supabase 연결을 잡고
              환경변수를 준비합니다.
            </p>

            <div className="card-grid">
              <article className="card">
                <h2>1. GitHub</h2>
                <p>현재 폴더를 Git 저장소로 초기화하고, GitHub 원격 저장소를 연결합니다.</p>
              </article>
              <article className="card">
                <h2>2. Vercel</h2>
                <p>프로젝트를 링크한 뒤 `.env.local`과 배포 환경변수를 관리합니다.</p>
              </article>
              <article className="card">
                <h2>3. Supabase</h2>
                <p>Project URL, anon key, 필요 시 service role key를 준비합니다.</p>
              </article>
              <article className="card">
                <h2>4. .env</h2>
                <p>
                  공개값은 `NEXT_PUBLIC_`로, 비밀값은 서버 전용 변수로 분리합니다.
                </p>
              </article>
            </div>
          </div>

          <aside className="panel pad">
            <div className="eyebrow">Status</div>
            <div className="status-list" style={{ marginTop: 16 }}>
              {statuses.map((item) => (
                <div className="status-item" key={item.label}>
                  <div>
                    <strong>{item.label}</strong>
                    <div className="small">{item.ready ? '설정 가능' : '추가 입력 필요'}</div>
                  </div>
                  <span>{item.value}</span>
                </div>
              ))}
            </div>
            <div className="footer-note">
              `SUPABASE_SERVICE_ROLE_KEY`는 브라우저로 노출되면 안 되므로 `NEXT_PUBLIC_`를 붙이지 않습니다.
            </div>
          </aside>
        </section>

        <section className="panel pad">
          <div className="eyebrow">Checklist</div>
          <h2 style={{ margin: '10px 0 8px' }}>다음 진행 순서</h2>
          <ol className="list">
            <li>Git 저장소 초기화 및 GitHub 원격 연결</li>
            <li>환경변수 입력: `.env.local`과 Vercel Dashboard</li>
            <li>Supabase 프로젝트 생성 및 키 확인</li>
            <li>앱 페이지와 Supabase 연동 코드 작성</li>
            <li>Vercel 배포 및 배포 환경 변수 확인</li>
          </ol>
        </section>

        <section className="panel pad">
          <div className="eyebrow">Supabase</div>
          <h2 style={{ margin: '10px 0 8px' }}>연결 확인</h2>
          <p className="small">
            `public.faqs` 테이블의 샘플 데이터를 읽어오는지 확인합니다.
          </p>
          {faqError ? (
            <p className="small" style={{ color: '#b42318' }}>
              {faqError}
            </p>
          ) : (
            <div className="stack" style={{ marginTop: 16 }}>
              {faqs.length === 0 ? (
                <p className="small">조회된 FAQ가 없습니다.</p>
              ) : (
                faqs.map((faq) => (
                  <article key={faq.id} className="card">
                    <div className="tag">{faq.category ?? '미분류'}</div>
                    <h3 style={{ marginTop: 10 }}>{faq.question ?? '질문 없음'}</h3>
                    <p>{faq.answer ?? '답변 없음'}</p>
                    {faq.source ? (
                      <p className="small" style={{ marginTop: 8 }}>
                        출처: {faq.source}
                      </p>
                    ) : null}
                  </article>
                ))
              )}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
