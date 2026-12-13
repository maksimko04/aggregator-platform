import { HttpError } from "../errors";
import * as storage from "../storage";

const DEFAULT_CONTENT_TYPE = "application/octet-stream";

export interface StoredFile {
  body: unknown;
  contentType: string;
}

export async function getFile(key: string): Promise<StoredFile> {
  try {
    const object = await storage.getFile(key);
    return { body: object.Body, contentType: object.ContentType ?? DEFAULT_CONTENT_TYPE };
  } catch {
    throw new HttpError(404, "fileNotFound");
  }
}
