"use client";

import { useT } from "@/i18n";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  const t = useT();

  return (
    <main className="container">
      <h1>{t("common.somethingWrong")}</h1>
      <button onClick={reset}>{t("common.retry")}</button>
    </main>
  );
}
