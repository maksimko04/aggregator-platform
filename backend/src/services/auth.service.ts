import { config } from "../config";
import { hashPassword, hashToken, newRefreshToken, verifyPassword } from "../crypto";
import { prisma } from "../db";
import { HttpError } from "../errors";
import { Prisma } from "../generated/prisma/client";
import { JwtPayload, expiresIn, signJwt, verifyJwt } from "../jwt";

export const ACCESS_MS = 15 * 60 * 1000;
export const REFRESH_MS = 30 * 24 * 60 * 60 * 1000;

const UNIQUE_VIOLATION = "P2002";

interface AccessPayload extends JwtPayload {
  sub: number;
}

export interface TokenPair {
  access: string;
  refresh: string;
}

export interface Registration {
  email: string;
  name: string;
  password: string;
}

function issueAccessToken(userId: number): string {
  const payload: AccessPayload = { sub: userId, exp: expiresIn(ACCESS_MS) };
  return signJwt(payload, config.jwtSecret);
}

async function issueRefreshToken(userId: number): Promise<string> {
  const token = newRefreshToken();
  await prisma.refreshToken.create({
    data: { tokenHash: hashToken(token), userId, expiresAt: new Date(Date.now() + REFRESH_MS) },
  });
  return token;
}

async function issueTokens(userId: number): Promise<TokenPair> {
  return { access: issueAccessToken(userId), refresh: await issueRefreshToken(userId) };
}

async function deleteExpiredRefreshTokens(userId: number): Promise<void> {
  await prisma.refreshToken.deleteMany({ where: { userId, expiresAt: { lte: new Date() } } });
}

function isUniqueViolation(err: unknown): boolean {
  return err instanceof Prisma.PrismaClientKnownRequestError && err.code === UNIQUE_VIOLATION;
}

export async function register({ email, name, password }: Registration): Promise<TokenPair> {
  try {
    const user = await prisma.user.create({ data: { email, name, passwordHash: hashPassword(password) } });
    return await issueTokens(user.id);
  } catch (err) {
    if (isUniqueViolation(err)) throw new HttpError(409, "emailTaken");
    throw err;
  }
}

export async function login(email: string, password: string): Promise<TokenPair> {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) throw new HttpError(400, "invalidCredentials");

  const passwordMatches = verifyPassword(password, user.passwordHash);
  if (!passwordMatches) throw new HttpError(400, "invalidCredentials");

  await deleteExpiredRefreshTokens(user.id);
  return issueTokens(user.id);
}

export async function refresh(refreshToken: string): Promise<TokenPair> {
  const tokenHash = hashToken(refreshToken);

  const stored = await prisma.refreshToken.findUnique({ where: { tokenHash } });
  if (!stored) throw new HttpError(401, "unauthorized");

  const { count: revoked } = await prisma.refreshToken.deleteMany({ where: { tokenHash } });
  const isExpired = stored.expiresAt <= new Date();
  if (revoked === 0 || isExpired) throw new HttpError(401, "unauthorized");

  return issueTokens(stored.userId);
}

export async function logout(refreshToken: string): Promise<void> {
  await prisma.refreshToken.deleteMany({ where: { tokenHash: hashToken(refreshToken) } });
}

export function findUserIdByAccessToken(token: string): number | null {
  const payload = verifyJwt<AccessPayload>(token, config.jwtSecret);
  return payload?.sub ?? null;
}
