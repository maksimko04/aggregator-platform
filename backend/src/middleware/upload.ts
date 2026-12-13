import express, { Request } from "express";
import { HttpError } from "../errors";

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

export interface UploadedImage {
  body: Buffer;
  contentType: string;
}

export const imageBody = express.raw({ type: IMAGE_TYPES, limit: "5mb" });

export function uploadedImage(req: Request): UploadedImage {
  const hasImage = Buffer.isBuffer(req.body) && req.body.length > 0;
  if (!hasImage) throw new HttpError(415, "imageRequired");

  return { body: req.body, contentType: req.headers["content-type"]!.split(";")[0] };
}
