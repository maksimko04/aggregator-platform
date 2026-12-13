import { Request, Response } from "express";
import { HttpError } from "../errors";
import * as scheduleService from "../services/schedule.service";
import { text } from "./input";

const MAX_WEEK_OFFSET = 52;

export async function getUniversities(_req: Request, res: Response): Promise<void> {
  res.json(scheduleService.listUniversities());
}

export async function getSchedule(req: Request, res: Response): Promise<void> {
  const university = text(req.query.university);
  const group = text(req.query.group);
  const weekOffset = Number(req.query.week ?? 0);
  const isValidWeek = Number.isInteger(weekOffset) && Math.abs(weekOffset) <= MAX_WEEK_OFFSET;

  if (!group) throw new HttpError(400, "groupRequired");
  if (!isValidWeek) throw new HttpError(400, "invalidWeek");

  const schedule = await scheduleService.getWeekSchedule(university, group, weekOffset);
  res.json(schedule);
}

export async function getGroups(req: Request, res: Response): Promise<void> {
  const groups = await scheduleService.searchGroups(text(req.query.university), text(req.query.group));
  res.json(groups);
}
