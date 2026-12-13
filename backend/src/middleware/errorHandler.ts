import { ErrorRequestHandler } from "express";
import { HttpError } from "../errors";
import { ProviderError } from "../schedule/http";

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof HttpError) {
    res.status(err.status).json({ error: err.message });
  } else if (err instanceof ProviderError) {
    res.status(502).json({ error: "universityUnavailable" });
  } else if (err?.type === "entity.too.large") {
    res.status(413).json({ error: "fileTooLarge" });
  } else {
    console.error(err);
    res.status(500).json({ error: "internal" });
  }
};
