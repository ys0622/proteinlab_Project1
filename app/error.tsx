"use client";

import ClientErrorRecovery from "./components/ClientErrorRecovery";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <ClientErrorRecovery error={error} reset={reset} />;
}
