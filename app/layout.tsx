import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '민원상담 Agent',
  description: '상품 관련 VOC 대응 지원 도구',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
