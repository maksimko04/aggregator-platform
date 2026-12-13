import { HttpError } from "../errors";
import { Day, ScheduleProvider } from "../schedule/provider";
import { findProvider, providers } from "../schedule/providers";
import { isoDate, weekRange } from "../schedule/week";

const CACHE_MS = 5 * 60 * 1000;
const MIN_GROUP_QUERY_LENGTH = 2;

export interface University {
  id: string;
  name: string;
}

export interface WeekSchedule {
  university: string;
  group: string;
  from: string;
  to: string;
  days: Day[];
}

const cache = new Map<string, { savedAt: number; days: Day[] }>();

function readCache(key: string): Day[] | null {
  const entry = cache.get(key);
  const isFresh = entry !== undefined && Date.now() - entry.savedAt < CACHE_MS;
  return isFresh ? entry.days : null;
}

function requireProvider(universityId: string): ScheduleProvider {
  const provider = findProvider(universityId);
  if (!provider) throw new HttpError(400, "unknownUniversity");
  return provider;
}

export function listUniversities(): University[] {
  return providers.map(({ id, name }) => ({ id, name }));
}

export function isKnownUniversity(universityId: string): boolean {
  return findProvider(universityId) !== undefined;
}

export async function getWeekSchedule(universityId: string, group: string, weekOffset: number): Promise<WeekSchedule> {
  const provider = requireProvider(universityId);
  const { from, to } = weekRange(weekOffset);
  const cacheKey = `${provider.id}|${group}|${isoDate(from)}`;

  let days = readCache(cacheKey);
  if (days === null) {
    days = await provider.getSchedule(group, from, to);
    cache.set(cacheKey, { savedAt: Date.now(), days });
  }
  return { university: provider.id, group, from: isoDate(from), to: isoDate(to), days };
}

export async function searchGroups(universityId: string, query: string): Promise<string[]> {
  const provider = requireProvider(universityId);
  if (query.length < MIN_GROUP_QUERY_LENGTH) return [];
  return provider.searchGroups(query);
}
