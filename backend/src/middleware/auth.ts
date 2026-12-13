import { Request, RequestHandler, Response } from "express";
import { HttpError } from "../errors";
import * as authService from "../services/auth.service";

export const ACCESS_COOKIE = "access";
export const REFRESH_COOKIE = "refresh";

export function cookie(req: Request, name: string): string | undefined {
  return req.headers.cookie
    ?.split("; ")
    .find((pair) => pair.startsWith(`${name}=`))
    ?.slice(name.length + 1);
}

export const requireAuth: RequestHandler = (req, res, next) => {
  const token = cookie(req, ACCESS_COOKIE);
  const userId = token ? authService.findUserIdByAccessToken(token) : null;
  if (userId === null) throw new HttpError(401, "unauthorized");

  res.locals.userId = userId;
  next();
};

export function currentUserId(res: Response): number {
  return res.locals.userId;
}
