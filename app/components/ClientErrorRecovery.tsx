"use client";

import { useEffect, useState } from "react";

// 2026-12-07: 무료 플랜 CPU 한도로 화면 전환 데이터(RSC) 요청이 가끔 500·503으로 끊기면, 오류 화면이 없어
// 'Application error: a client-side exception' 흰 화면만 남았다. 첫 번째는 조용히 새로고침하고(HTML은 엣지 캐시라 대개 바로 열림),
// 1분 안에 또 나면 새로고침 버튼을 보여 준다(무한 새로고침 방지).
const RELOAD_KEY = "pl-error-reload-at";
const RELOAD_WINDOW_MS = 60 * 1000;

export default function ClientErrorRecovery({ error, reset }: { error: Error & { digest?: string }; reset?: () => void }) {
  const [showMessage, setShowMessage] = useState(false);

  useEffect(() => {
    try {
      const w = window as unknown as { dataLayer?: unknown[] };
      w.dataLayer?.push({ event: "client_error", error_message: String(error?.message ?? "").slice(0, 100), page_path: location.pathname });
    } catch {}
    let last = 0;
    try { last = Number(sessionStorage.getItem(RELOAD_KEY) ?? 0); } catch {}
    if (Date.now() - last > RELOAD_WINDOW_MS) {
      try { sessionStorage.setItem(RELOAD_KEY, String(Date.now())); } catch {}
      window.location.reload();
      return;
    }
    const timer = window.setTimeout(() => setShowMessage(true), 0);
    return () => window.clearTimeout(timer);
  }, [error]);

  if (!showMessage) return <div style={{ minHeight: "60vh" }} />;

  return (
    <div style={{ minHeight: "60vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "24px" }}>
      <div style={{ maxWidth: 420, textAlign: "center", fontFamily: "system-ui, sans-serif" }}>
        <p style={{ fontSize: 18, fontWeight: 700, color: "#16412D" }}>페이지를 불러오지 못했습니다</p>
        <p style={{ marginTop: 8, fontSize: 14, color: "#6b7280", lineHeight: 1.6 }}>잠시 접속이 몰렸을 수 있습니다. 새로고침하면 대부분 바로 열립니다.</p>
        <div style={{ marginTop: 16, display: "flex", gap: 8, justifyContent: "center" }}>
          <button type="button" onClick={() => { try { sessionStorage.removeItem(RELOAD_KEY); } catch {} window.location.reload(); }}
            style={{ borderRadius: 999, background: "#16412D", color: "#fff", padding: "10px 20px", fontSize: 14, fontWeight: 700, border: 0, cursor: "pointer" }}>
            새로고침
          </button>
          {/* 화면 전환 데이터가 끊긴 상태라 Link(클라이언트 이동) 대신 전체 새로 불러오기로 홈에 간다. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/" onClick={() => reset?.()}
            style={{ borderRadius: 999, border: "1px solid #DCE6DE", color: "#16412D", padding: "10px 20px", fontSize: 14, fontWeight: 700, textDecoration: "none" }}>
            홈으로
          </a>
        </div>
      </div>
    </div>
  );
}
