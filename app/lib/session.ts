/**
 * Web Crypto API 기반 세션 검증 (Cloudflare Workers 호환)
 * Token 형식: "<timestamp>.<hex-hmac>"
 */
/** 세션 서명 키. 없으면 null이고, 그때는 로그인도 검증도 막는다(소스에 적힌 기본값으로 서명하지 않는다, 2027-01-01). */
export function getSessionSecret(): string | null {
  return process.env.SESSION_SECRET?.trim() ? process.env.SESSION_SECRET : null;
}

export async function verifySessionToken(token: string): Promise<boolean> {
  try {
    const secret = getSessionSecret();
    if (!secret) return false;
    const dotIndex = token.lastIndexOf(".");
    if (dotIndex === -1) return false;

    const timestamp = token.slice(0, dotIndex);
    const providedHmac = token.slice(dotIndex + 1);

    const ts = parseInt(timestamp, 10);
    if (isNaN(ts) || Date.now() - ts > 86400 * 1000) return false;

    const encoder = new TextEncoder();
    const keyData = encoder.encode(secret);
    const key = await crypto.subtle.importKey(
      "raw",
      keyData,
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"]
    );
    const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(timestamp));
    const expectedHmac = Array.from(new Uint8Array(signature))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");

    return providedHmac === expectedHmac;
  } catch {
    return false;
  }
}
