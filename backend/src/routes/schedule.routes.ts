import { Router } from "express";
import * as scheduleController from "../controllers/schedule.controller";

export const scheduleRouter = Router();

scheduleRouter.get("/", scheduleController.getSchedule);
scheduleRouter.get("/groups", scheduleController.getGroups);
scheduleRouter.get("/universities", scheduleController.getUniversities);
