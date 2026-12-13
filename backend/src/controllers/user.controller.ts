import { Request, Response } from "express";
import { HttpError } from "../errors";
import { currentUserId } from "../middleware/auth";
import { uploadedImage } from "../middleware/upload";
import * as scheduleService from "../services/schedule.service";
import * as userService from "../services/user.service";
import { text } from "./input";

export async function getMe(_req: Request, res: Response): Promise<void> {
  const profile = await userService.getProfile(currentUserId(res));
  res.json(profile);
}

export async function updateMe(req: Request, res: Response): Promise<void> {
  const name = text(req.body?.name);
  const university = text(req.body?.university) || null;
  const group = text(req.body?.group) || null;
  const isValidUniversity = university === null || scheduleService.isKnownUniversity(university);

  if (!name) throw new HttpError(400, "nameRequired");
  if (!isValidUniversity) throw new HttpError(400, "unknownUniversity");

  await userService.updateProfile(currentUserId(res), { name, university, group });
  res.json({ ok: true });
}

export async function uploadAvatar(req: Request, res: Response): Promise<void> {
  const image = uploadedImage(req);
  const avatarKey = await userService.changeAvatar(currentUserId(res), image);
  res.json({ avatarKey });
}
