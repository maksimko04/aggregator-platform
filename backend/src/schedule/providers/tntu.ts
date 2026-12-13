import { fetchPage, stripTags } from "../http";
import { Day, Lesson, ScheduleProvider, Slot } from "../provider";
import { addDays, calendarDate, datesBetween, isoDate, mondayOf, today, weekdayIndex, weeksBetween } from "../week";

const SCHEDULE = "https://tntu.edu.ua/?p=uk/schedule";
const GROUPS_CACHE_MS = 60 * 60 * 1000;
const WEEKDAYS = ["понеділок", "вівторок", "середа", "четвер", "п'ятниця", "субота", "неділя"];
const MONTHS = ["січня", "лютого", "березня", "квітня", "травня", "червня", "липня", "серпня", "вересня", "жовтня", "листопада", "грудня"];

interface Cell {
  html: string;
  row: number;
  column: number;
  width: number;
  height: number;
}

interface DayColumns {
  weekday: number;
  firstColumn: number;
  subgroups: number;
}

interface LessonRows {
  number: number;
  start: string;
  end: string;
  firstWeek: Cell[];
  secondWeek: Cell[];
}

interface Period {
  from: Date;
  to: Date;
}

export interface Timetable {
  dayColumns: DayColumns[];
  lessonRows: LessonRows[];
  period: Period | null;
  firstWeekMonday: Date;
}

function spanOf(attributes: string, name: string): number {
  const match = attributes.match(new RegExp(`${name}="(\\d+)"`, "i"));
  return match ? Number(match[1]) : 1;
}

function buildGrid(bodyHtml: string): Cell[][] {
  const grid: Cell[][] = [];
  const rows = [...bodyHtml.matchAll(/<TR[^>]*>([\s\S]*?)<\/TR>/gi)];

  rows.forEach(([, rowHtml], row) => {
    grid[row] ??= [];
    let column = 0;
    for (const [, attributes, html] of rowHtml.matchAll(/<TD([^>]*)>([\s\S]*?)<\/TD>/gi)) {
      while (grid[row][column]) column++;
      const cell: Cell = { html, row, column, width: spanOf(attributes, "COLSPAN"), height: spanOf(attributes, "ROWSPAN") };
      for (let r = row; r < row + cell.height; r++) {
        grid[r] ??= [];
        for (let c = column; c < column + cell.width; c++) grid[r][c] = cell;
      }
      column += cell.width;
    }
  });
  return grid;
}

function parseDayColumns(headHtml: string): DayColumns[] {
  const days: DayColumns[] = [];
  let column = 1;
  for (const [, attributes, html] of headHtml.matchAll(/<TH([^>]*)>([\s\S]*?)<\/TH>/gi)) {
    if (!/CLASS="Day/i.test(attributes)) continue;
    const name = stripTags(html).toLowerCase().replace(/[’`ʼ]/g, "'");
    const subgroups = spanOf(attributes, "COLSPAN");
    days.push({ weekday: WEEKDAYS.indexOf(name), firstColumn: column, subgroups });
    column += subgroups;
  }
  return days;
}

function padTime(time: string): string {
  return time.padStart(5, "0");
}

function parseLessonRows(grid: Cell[][]): LessonRows[] {
  const lessonRows: LessonRows[] = [];
  grid.forEach((row, index) => {
    const numberCell = row[0];
    const startsLesson = numberCell !== undefined && numberCell.row === index;
    const period = numberCell?.html.match(/(\d{1,2}:\d{2})-(\d{1,2}:\d{2})/);
    if (!startsLesson || !period) return;

    lessonRows.push({
      number: parseInt(numberCell.html, 10),
      start: padTime(period[1]),
      end: padTime(period[2]),
      firstWeek: row,
      secondWeek: grid[index + numberCell.height - 1],
    });
  });
  return lessonRows;
}

function parsePeriod(html: string): Period | null {
  const heading = html.match(/<DIV CLASS="SchHead">[\s\S]*?<H3>([\s\S]*?)<\/H3>/i);
  const range = heading && stripTags(heading[1]).match(/^(\d+)(?: ([^\d\s-]+))?(?: (\d{4}))? - (\d+) ([^\d\s]+) (\d{4})/);
  if (!range) return null;

  const [, fromDay, fromMonthName = range[5], fromYear = range[6], toDay, toMonthName, toYear] = range;
  const fromMonth = MONTHS.indexOf(fromMonthName) + 1;
  const toMonth = MONTHS.indexOf(toMonthName) + 1;
  if (fromMonth === 0 || toMonth === 0) return null;

  const to = calendarDate(Number(toYear), toMonth, Number(toDay));
  const from = calendarDate(Number(fromYear), fromMonth, Number(fromDay));
  const startsInPreviousYear = from > to;
  return { from: startsInPreviousYear ? calendarDate(Number(fromYear) - 1, fromMonth, Number(fromDay)) : from, to };
}

function findFirstWeekMonday(html: string, period: Period | null, now: Date): Date {
  const currentWeek = html.match(/Сьогодні:[^<]*?(перший|другий) тиждень/);
  if (currentWeek) return addDays(mondayOf(now), currentWeek[1] === "перший" ? 0 : -7);
  return mondayOf(period?.from ?? now);
}

export function parseTimetable(html: string, now: Date): Timetable | null {
  const table = html.match(/<TABLE ID="ScheduleWeek"[^>]*>([\s\S]*?)<\/TABLE>/i);
  if (!table) return null;

  const [headHtml, bodyHtml = ""] = table[1].split(/<\/THEAD>/i);
  const period = parsePeriod(html);
  return {
    dayColumns: parseDayColumns(headHtml),
    lessonRows: parseLessonRows(buildGrid(bodyHtml)),
    period,
    firstWeekMonday: findFirstWeekMonday(html, period, now),
  };
}

function parseLessons(cell: Cell, groupInfo: string | null): Lesson[] {
  const lessons: Lesson[] = [];
  const lessonRegex = /<DIV[^>]*>([\s\S]*?)<\/DIV>\s*<DIV CLASS="Info">([\s\S]*?)<\/DIV>/gi;
  for (const [, subjectHtml, infoHtml] of cell.html.matchAll(lessonRegex)) {
    const [typeHtml, roomHtml = ""] = infoHtml.split(/<BR>/i);
    lessons.push({
      subject: stripTags(subjectHtml),
      type: stripTags(typeHtml) || null,
      teacher: null,
      room: stripTags(roomHtml) || null,
      groupInfo,
    });
  }
  return lessons;
}

function lessonsOfDay(row: Cell[], day: DayColumns): Lesson[] {
  const cells = new Set(row.slice(day.firstColumn, day.firstColumn + day.subgroups));
  const lessons: Lesson[] = [];
  for (const cell of cells) {
    if (!cell) continue;
    const isForWholeGroup = cell.width >= day.subgroups;
    const groupInfo = isForWholeGroup ? null : `підгрупа ${cell.column - day.firstColumn + 1}`;
    lessons.push(...parseLessons(cell, groupInfo));
  }
  return lessons;
}

function slotsOf(timetable: Timetable, date: Date): Slot[] {
  const day = timetable.dayColumns.find((columns) => columns.weekday === weekdayIndex(date));
  const { period } = timetable;
  const isOutsidePeriod = period !== null && (date < period.from || date > period.to);
  if (!day || isOutsidePeriod) return [];

  const isSecondWeek = weeksBetween(timetable.firstWeekMonday, date) % 2 !== 0;
  const slots: Slot[] = [];
  for (const { number, start, end, firstWeek, secondWeek } of timetable.lessonRows) {
    const lessons = lessonsOfDay(isSecondWeek ? secondWeek : firstWeek, day);
    if (lessons.length) slots.push({ number, start, end, lessons });
  }
  return slots;
}

export function buildDays(timetable: Timetable, from: Date, to: Date): Day[] {
  return datesBetween(from, to).map((date) => ({ date: isoDate(date), slots: slotsOf(timetable, date) }));
}

export function parseGroupCodes(html: string): [string, string][] {
  const links = html.matchAll(/<SPAN CLASS="Group"><A HREF="\?p=uk\/schedule&(?:amp;)?s=([^"]+)">([^<]+)<\/A>/gi);
  return Array.from(links, ([, code, name]) => [name.trim(), code]);
}

function parseFacultyCodes(html: string): string[] {
  const list = html.match(/<UL ID="FacultiesFullList">([\s\S]*?)<\/UL>/i)?.[1] ?? "";
  return Array.from(list.matchAll(/schedule&(?:amp;)?s=([^"]+)"/g), ([, code]) => code);
}

let groupCodesCache: { loadedAt: number; codes: Map<string, string> } | null = null;

async function loadGroupCodes(): Promise<Map<string, string>> {
  const isFresh = groupCodesCache !== null && Date.now() - groupCodesCache.loadedAt < GROUPS_CACHE_MS;
  if (isFresh) return groupCodesCache!.codes;

  const faculties = parseFacultyCodes(await fetchPage(SCHEDULE));
  const facultyPages = await Promise.all(faculties.map((faculty) => fetchPage(`${SCHEDULE}&s=${faculty}`)));

  const codes = new Map<string, string>();
  for (const [name, code] of facultyPages.flatMap(parseGroupCodes)) {
    if (!codes.has(name)) codes.set(name, code);
  }
  groupCodesCache = { loadedAt: Date.now(), codes };
  return codes;
}

function findGroupCode(codes: Map<string, string>, group: string): string | null {
  const wanted = group.toLowerCase();
  for (const [name, code] of codes) {
    if (name.toLowerCase() === wanted) return code;
  }
  return null;
}

async function getSchedule(group: string, from: Date, to: Date): Promise<Day[]> {
  const code = findGroupCode(await loadGroupCodes(), group);
  if (code === null) return [];

  const html = await fetchPage(`${SCHEDULE}&s=${encodeURIComponent(code)}`);
  const timetable = parseTimetable(html, today());
  return timetable ? buildDays(timetable, from, to) : [];
}

async function searchGroups(query: string): Promise<string[]> {
  const wanted = query.toLowerCase();
  const codes = await loadGroupCodes();
  return [...codes.keys()].filter((name) => name.toLowerCase().includes(wanted));
}

export const tntuProvider: ScheduleProvider = {
  id: "tntu",
  name: "ТНТУ ім. Івана Пулюя",
  getSchedule,
  searchGroups,
};
