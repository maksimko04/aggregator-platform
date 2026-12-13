import { createHmac, timingSafeEqual } from "node:crypto";

const HEADER = encode({ alg: "HS256", typ: "JWT" });

export interface JwtPayload {
  exp: number;
}

function encode(value: object): string {
  return Buffer.from(JSON.stringify(value)).toString("base64url");
}

function signature(data: string, secret: string): Buffer {
  return createHmac("sha256", secret).update(data).digest();
}

export function expiresIn(lifetimeMs: number): number {
  return Math.floor((Date.now() + lifetimeMs) / 1000);
}

export function signJwt(payload: JwtPayload, secret: string): string {
  const data = `${HEADER}.${encode(payload)}`;
  return `${data}.${signature(data, secret).toString("base64url")}`;
}

export function verifyJwt<T extends JwtPayload>(token: string, secret: string): T | null {
  const [header, body, sign] = token.split(".");
  if (header !== HEADER || !body || !sign) return null;

  const expected = signature(`${header}.${body}`, secret);
  const actual = Buffer.from(sign, "base64url");
  const signatureMatches = actual.length === expected.length && timingSafeEqual(actual, expected);
  if (!signatureMatches) return null;

  const payload: T = JSON.parse(Buffer.from(body, "base64url").toString());
  const isExpired = payload.exp * 1000 <= Date.now();
  return isExpired ? null : payload;
}
