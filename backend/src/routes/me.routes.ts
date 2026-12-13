import { Router } from "express";
import * as userController from "../controllers/user.controller";
import { imageBody } from "../middleware/upload";

export const meRouter = Router();

meRouter.get("/", userController.getMe);
meRouter.patch("/", userController.updateMe);
meRouter.put("/avatar", imageBody, userController.uploadAvatar);