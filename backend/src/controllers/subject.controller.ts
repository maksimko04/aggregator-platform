import { Request, Response } from "express";
import { HttpError } from "../errors";
import { currentUserId } from "../middleware/auth";
import { uploadedImage } from "../middleware/upload";
import * as subjectService from "../services/subject.service";
import { text } from "./input";

const MAX_SUBJECT_LENGTH = 200;

export async function getPhotos(_req: Request, res: Response): Promise<void> {
  const photos = await subjectService.getPhotos(currentUserId(res));
  res.json(photos);
}

export async function uploadPhoto(req: Request, res: Response): Promise<void> {
  const subject = text(req.query.subject);
  const isValidSubject = subject.length > 0 && subject.length <= MAX_SUBJECT_LENGTH;
  if (!isValidSubject) throw new HttpError(400, "subjectRequired");

  const image = uploadedImage(req);
  const key = await subjectService.changePhoto(currentUserId(res), subject, image);
  res.json({ key });
}
