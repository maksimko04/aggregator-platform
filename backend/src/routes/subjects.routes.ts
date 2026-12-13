import { Router } from "express";
import * as subjectController from "../controllers/subject.controller";
import { imageBody } from "../middleware/upload";

export const subjectsRouter = Router();

subjectsRouter.get("/photos", subjectController.getPhotos);
subjectsRouter.put("/photo", imageBody, subjectController.uploadPhoto);
