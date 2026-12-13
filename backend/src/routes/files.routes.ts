import { Router } from "express";
import * as fileController from "../controllers/file.controller";

export const filesRouter = Router();

filesRouter.get("/:key", fileController.getFile);
