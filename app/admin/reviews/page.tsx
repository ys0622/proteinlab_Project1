"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const RATING_LABEL = { up: "👍 추천", mid: "😐 보통", down: "👎 비추" } as const;

interface PendingReview {
  slug: string;
  id: string;
  productName: string;
  rating: keyof typeof RATING_LABEL;
  tags: string[];
  comment: string;
  createdAt: string;
}

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<PendingReview[] | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/reviews", { cache: "no-store" })
      .then(async (res) => {
        const data = (await res.json()) as { reviews?: PendingReview[]; error?: string };
        if (!res.ok || !data.reviews) throw new Error(data.error ?? "후기를 불러오지 못했습니다.");
        setReviews(data.reviews);
      })
      .catch((e: unknown) => setError(e instanceof Error ? e.message : "후기를 불러오지 못했습니다."));
  }, []);

  const decide = async (review: PendingReview, action: "approve" | "reject") => {
    if (action === "reject" && !window.confirm("이 후기를 지울까요? 되돌릴 수 없습니다.")) return;
    setBusy(review.id);
    setError(null);
    try {
      const res = await fetch("/api/admin/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: review.slug, id: review.id, action }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error ?? "처리하지 못했습니다.");
      }
      setReviews((prev) => prev?.filter((item) => item.id !== review.id) ?? null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "처리하지 못했습니다.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="mx-auto max-w-3xl p-6">
      <h1 className="text-xl font-semibold text-[var(--foreground)]">후기 검수{reviews ? ` (${reviews.length})` : ""}</h1>
      <p className="mt-1 text-sm text-[var(--foreground-muted)]">공개를 누른 후기만 제품 페이지에 나옵니다. 화면에 보이기까지 최대 5분 걸립니다.</p>

      {error ? <p className="mt-4 text-sm text-red-600">{error}</p> : null}
      {!reviews && !error ? <p className="mt-6 text-sm text-[var(--foreground-muted)]">불러오는 중...</p> : null}
      {reviews?.length === 0 ? <p className="mt-6 text-sm text-[var(--foreground-muted)]">검수를 기다리는 후기가 없습니다.</p> : null}

      <ul className="mt-5 space-y-3">
        {reviews?.map((review) => (
          <li key={review.id} className="rounded-xl border border-[var(--border)] bg-[var(--background-card)] p-4">
            <Link href={`/product/${review.slug}`} target="_blank" className="text-sm font-semibold text-[var(--accent)] hover:underline">
              {review.productName}
            </Link>
            <p className="mt-1 text-xs text-[var(--foreground-muted)]">
              {[RATING_LABEL[review.rating], ...review.tags, new Date(review.createdAt).toLocaleString("ko-KR")].join(" · ")}
            </p>
            <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-[var(--foreground)]">{review.comment || "(글 없이 평가만)"}</p>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                disabled={busy !== null}
                onClick={() => void decide(review, "approve")}
                className="rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white disabled:opacity-40"
              >
                공개
              </button>
              <button
                type="button"
                disabled={busy !== null}
                onClick={() => void decide(review, "reject")}
                className="rounded-lg border border-[var(--border)] bg-white px-4 py-2 text-sm text-red-600 disabled:opacity-40"
              >
                지우기
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
