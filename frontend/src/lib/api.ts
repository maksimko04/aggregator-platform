export class ApiError extends Error {
  constructor(public status: number, code: string) {
    super(code);
  }
}

let refreshInFlight: Promise<boolean> | null = null;

function refreshTokens(): Promise<boolean> {
  refreshInFlight ??= fetch("/api/auth/refresh", { method: "POST" })
    .then((res) => res.ok, () => false)
    .finally(() => {
      refreshInFlight = null;
    });
  return refreshInFlight;
}

export async function api<T = unknown>(path: string, init?: RequestInit): Promise<T> {
  const isAuthPath = path.startsWith("/auth/");
  let res = await fetch(`/api${path}`, init);

  if (res.status === 401 && !isAuthPath) {
    const refreshed = await refreshTokens();
    if (refreshed) res = await fetch(`/api${path}`, init);
  }

  if (res.status === 401 && !isAuthPath) {
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    location.href = "/login";
    return new Promise(() => {});
  }

  const body = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, body?.error ?? "network");
  return body as T;
}

export const errorKey = (err: unknown) => `error.${(err as Error).message}`;

export const json = (method: string, data: unknown): RequestInit => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(data),
});

export const upload = (file: File): RequestInit => ({
  method: "PUT",
  headers: { "Content-Type": file.type },
  body: file,
});

export const fileUrl = (key: string) => `/api/files/${key}`;

export const IMAGE_ACCEPT = "image/jpeg,image/png,image/webp";
