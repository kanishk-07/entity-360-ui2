"use client";

import { useEffect } from "react";
import { logger } from "@/lib/logger";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    logger.error("Unable to display this page");
  }, [error]);
  return (
    <main className="container-width">
      <div className="panel empty">
        <h1>Unable to load this page</h1>
        <button className="button" onClick={retry}>
          Try again
        </button>
      </div>
    </main>
  );
}
