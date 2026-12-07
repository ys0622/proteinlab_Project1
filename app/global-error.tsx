"use client";

import ClientErrorRecovery from "./components/ClientErrorRecovery";

// 루트 레이아웃까지 깨졌을 때도 흰 'Application error' 대신 자동 새로고침·안내를 보여 준다.
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="ko">
      <body>
        <ClientErrorRecovery error={error} reset={reset} />
      </body>
    </html>
  );
}
