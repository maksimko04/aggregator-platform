import { fetchPage, stripTags } from "../http";
import { Day, Lesson, ScheduleProvider, Slot } from "../provider";
import { datesBetween, isoDate, today, weekdayIndex, weeksBetween } from "../week";

const SCHEDULE = "https://student.lpnu.ua/students_schedule";
const WEEKDAYS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Нд"];
const LESSON_TIMES: Record<number, { start: string; end: string }> = {
  1: { start: "08:30", end: "09:50" },
  2: { start: "10:05", end: "11:25" },
  3: { start: "11:40", end: "13:00" },
  4: { start: "13:15", end: "14:35" },
  5: { start: "14:50", end: "16:10" },
  6: { start: "16:25", end: "17:45" },
  7: { start: "18:00", end: "19:20" },
  8: { start: "19:30", end: "20:50" },
};

type Parity = "chys" | "znam";

interface TemplateLesson {
  weekday: number;
  number: number;
  weeks: Parity | "full";
  highlighted: boolean;
  lesson: Lesson;
}

export interface Template {
  lessons: TemplateLesson[];
  currentWeek: Parity | null;
}

function otherWeek(week: Parity): Parity {
  return week === "chys" ? "znam" : "chys";
}

function splitByHeader(html: string, header: RegExp): [string, string][] {
  const [, ...parts] = html.split(header);
  const sections: [string, string][] = [];
  for (let i = 0; i < parts.length; i += 2) sections.push([parts[i], parts[i + 1]]);
  return sections;
}

function parseLesson(contentHtml: string, subgroup: string | undefined): Lesson {
  const [subjectHtml, detailsHtml = ""] = contentHtml.split(/<br>/i);
  const details = stripTags(detailsHtml).split(",").map((part) => part.trim()).filter(Boolean);
  const type = details.pop() ?? null;
  const room = details.pop() ?? null;

  return {
    subject: stripTags(subjectHtml),
    type,
    teacher: details.join(", ") || null,
    room,
    groupInfo: subgroup ? `підгрупа ${subgroup}` : null,
  };
}

function currentWeekOf(lessons: TemplateLesson[]): Parity | null {
  for (const { weeks, highlighted } of lessons) {
    if (weeks !== "full") return highlighted ? weeks : otherWeek(weeks);
  }
  return null;
}

export function parseTemplate(html: string): Template {
  const lessons: TemplateLesson[] = [];
  const lessonRegex = /<div id='(?:group|sub_(\d+))_(full|chys|znam)'( class='week_color')?>\s*<div class='group_content'>([\s\S]*?)<\/div>/g;

  for (const [weekdayName, dayHtml] of splitByHeader(html, /<span class="view-grouping-header">([^<]*)<\/span>/)) {
    for (const [number, slotHtml] of splitByHeader(dayHtml, /<h3>(\d+)<\/h3>/)) {
      for (const [, subgroup, weeks, highlighted, content] of slotHtml.matchAll(lessonRegex)) {
        lessons.push({
          weekday: WEEKDAYS.indexOf(weekdayName.trim()),
          number: Number(number),
          weeks: weeks as Parity | "full",
          highlighted: Boolean(highlighted),
          lesson: parseLesson(content, subgroup),
        });
      }
    }
  }
  return { lessons, currentWeek: currentWeekOf(lessons) };
}

function weekOf(date: Date, template: Template, now: Date): Parity | null {
  if (template.currentWeek === null) return null;
  const isCurrentParity = weeksBetween(now, date) % 2 === 0;
  return isCurrentParity ? template.currentWeek : otherWeek(template.currentWeek);
}

function slotsOf(lessons: TemplateLesson[]): Slot[] {
  const slots = new Map<number, Slot>();
  for (const { number, lesson } of lessons) {
    const times = LESSON_TIMES[number] ?? { start: "", end: "" };
    const slot = slots.get(number) ?? { number, ...times, lessons: [] };
    slot.lessons.push(lesson);
    slots.set(number, slot);
  }
  return [...slots.values()].sort((a, b) => a.number - b.number);
}

export function buildDays(template: Template, from: Date, to: Date, now: Date): Day[] {
  return datesBetween(from, to).map((date) => {
    const week = weekOf(date, template, now);
    const lessons = template.lessons.filter(
      (lesson) => lesson.weekday === weekdayIndex(date) && (lesson.weeks === "full" || lesson.weeks === week),
    );
    return { date: isoDate(date), slots: slotsOf(lessons) };
  });
}

function semesterOf(date: Date): { semestr: string; semestrduration: string } {
  const month = date.getUTCMonth() + 1;
  const isSpring = month >= 2 && month <= 7;
  const isSecondHalf = isSpring ? month >= 4 : month >= 11 || month === 1;
  return { semestr: isSpring ? "2" : "1", semestrduration: isSecondHalf ? "2" : "1" };
}

async function loadTemplate(group: string, date: Date): Promise<Template> {
  const params = new URLSearchParams({ studygroup_abbrname: group, ...semesterOf(date) });
  return parseTemplate(await fetchPage(`${SCHEDULE}?${params}`));
}

async function getSchedule(group: string, from: Date, to: Date): Promise<Day[]> {
  const template = await loadTemplate(group, from);
  return buildDays(template, from, to, today());
}

async function searchGroups(query: string): Promise<string[]> {
  const template = await loadTemplate(query, today());
  return template.lessons.length > 0 ? [query] : [];
}

export const lpnuProvider: ScheduleProvider = {
  id: "lpnu",
  name: "Львівська політехніка",
  getSchedule,
  searchGroups,
};
