"use client";

import { ErrorBoundary } from "@/shared/components/ErrorBoundary";

type ErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function GlobalError({ error, reset }: ErrorProps) {
  return <ErrorBoundary error={error} reset={reset} />;
}
