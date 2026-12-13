import { Request, Response } from "express";
import { HttpError } from "../errors";
import { ACCESS_COOKIE, REFRESH_COOKIE, cookie } from "../middleware/auth";
import * as authService from "../services/auth.service";
import { text } from "./input";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;

function password(req: Request): string {
  return typeof req.body?.password === "string" ? req.body.password : "";
}

function email(req: Request): string {
  return text(req.body?.email).toLowerCase();
}

function setTokenCookies(res: Response, tokens: authService.TokenPair): void {
  res.cookie(ACCESS_COOKIE, tokens.access, { httpOnly: true, sameSite: "lax", maxAge: authService.ACCESS_MS });
  res.cookie(REFRESH_COOKIE, tokens.refresh, { httpOnly: true, sameSite: "lax", maxAge: authService.REFRESH_MS });
}

function clearTokenCookies(res: Response): void {
  res.clearCookie(ACCESS_COOKIE);
  res.clearCookie(REFRESH_COOKIE);
}

export async function register(req: Request, res: Response): Promise<void> {
  const registration = { email: email(req), name: text(req.body?.name), password: password(req) };

  if (!EMAIL.test(registration.email)) throw new HttpError(400, "invalidEmail");
  if (!registration.name) throw new HttpError(400, "nameRequired");
  if (registration.password.length < MIN_PASSWORD_LENGTH) throw new HttpError(400, "passwordTooShort");

  const tokens = await authService.register(registration);
  setTokenCookies(res, tokens);
  res.status(201).json({ ok: true });
}

export async function login(req: Request, res: Response): Promise<void> {
  const tokens = await authService.login(email(req), password(req));
  setTokenCookies(res, tokens);
  res.json({ ok: true });
}

export async function refresh(req: Request, res: Response): Promise<void> {
  const refreshToken = cookie(req, REFRESH_COOKIE);
  if (!refreshToken) throw new HttpError(401, "unauthorized");

  const tokens = await authService.refresh(refreshToken);
  setTokenCookies(res, tokens);
  res.json({ ok: true });
}

export async function logout(req: Request, res: Response): Promise<void> {
  const refreshToken = cookie(req, REFRESH_COOKIE);
  if (refreshToken) await authService.logout(refreshToken);

  clearTokenCookies(res);
  res.json({ ok: true });
}
