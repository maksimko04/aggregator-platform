import { Readable } from "node:stream";
import { Request, Response } from "express";
import * as fileService from "../services/file.service";

const ONE_YEAR_SECONDS = 365 * 24 * 60 * 60;

export async function getFile(req: Request<{ key: string }>, res: Response): Promise<void> {
  const file = await fileService.getFile(req.params.key);

  res.set({
    "Content-Type": file.contentType,
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": `private, max-age=${ONE_YEAR_SECONDS}, immutable`,
  });
  (file.body as Readable).pipe(res);
}
