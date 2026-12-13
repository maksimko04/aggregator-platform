"use client";

import { useEffect, useState } from "react";
import { api } from "./api";

export function useFetch<T>(path: string | null) {
  const [version, setVersion] = useState(0);
  const [result, setResult] = useState<{ path: string | null; version: number; data?: T; error?: string }>({ path: null, version: 0 });

  useEffect(() => {
    if (path === null) return;
    let cancelled = false;
    api<T>(path).then(
      (data) => !cancelled && setResult({ path, version, data }),
      (err: Error) => !cancelled && setResult({ path, version, error: err.message }),
    );
    return () => {
      cancelled = true;
    };
  }, [path, version]);

  const samePath = result.path === path;
  return {
    data: samePath ? result.data : undefined,
    error: samePath ? result.error : undefined,
    loading: path !== null && !(samePath && result.version === version),
    reload: () => setVersion((v) => v + 1),
  };
}
