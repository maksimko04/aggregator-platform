import { fetchPage, stripTags } from "../http";
import { Day, Lesson, ScheduleProvider, Slot } from "../provider";
import { isoDate } from "../week";

const TIMETABLE = "https://dekanat.lnu.edu.ua/cgi-bin/timetable.cgi";
const ENCODING = "windows-1251";

const decoder = new TextDecoder(ENCODING);
const win1251Bytes = new Map<string, number>();
for (let byte = 0x80; byte <= 0xff; byte++) win1251Bytes.set(decoder.decode(new Uint8Array([byte])), byte);

function encodeWin1251(value: string): string {
  let out = "";
  for (const ch of value) {
    const code = ch.charCodeAt(0);
    const byte = code < 0x80 ? code : win1251Bytes.get(ch);
    if (byte !== undefined) out += "%" + byte.toString(16).toUpperCase().padStart(2, "0");
  }
  return out;
}

function encodeForm(params: Record<string, string | number>): string {
  return Object.entries(params)
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeWin1251(String(value))}`)
    .join("&");
}

function toDekanatDate(date: Date): string {
  const [year, month, day] = isoDate(date).split("-");
  return `${day}.${month}.${year}`;
}

function fromDekanatDate(date: string): string {
  const [day, month, year] = date.split(".");
  return `${year}-${month}-${day}`;
}

function span(html: string, className: string): string | null {
  const match = html.match(new RegExp(`<span class="${className}">([\\s\\S]*?)</span>`));
  return match ? stripTags(match[1]) : null;
}

function parseLessons(cellHtml: string): Lesson[] {
  const lessons: Lesson[] = [];
  for (const chunk of cellHtml.split(/<br>\s*<br>/i)) {
    const subject = span(chunk, "p_name") ?? stripTags(chunk);
    if (!subject) continue;
    lessons.push({
      subject,
      type: span(chunk, "p_type_name"),
      teacher: span(chunk, "t_name"),
      room: span(chunk, "room_name"),
      groupInfo: span(chunk, "gr2_name"),
    });
  }
  return lessons;
}

export function parseSchedule(html: string): Day[] {
  const days: Day[] = [];
  const dayRegex = /<h4>(\d{2}\.\d{2}\.\d{4})\s*<small>[^<]*<\/small><\/h4>\s*(?:<div[^>]*>\s*)?<table[^>]*>([\s\S]*?)<\/table>/g;

  for (const [, date, tableHtml] of html.matchAll(dayRegex)) {
    const rowRegex = /<tr><td>(\d+)<\/td><td>(\d{2}:\d{2})<br>(\d{2}:\d{2})<\/td><td[^>]*>([\s\S]*?)<\/td><\/tr>/g;
    const slots: Slot[] = [];
    for (const [, number, start, end, cell] of tableHtml.matchAll(rowRegex)) {
      const lessons = parseLessons(cell);
      if (lessons.length) slots.push({ number: Number(number), start, end, lessons });
    }
    days.push({ date: fromDekanatDate(date), slots });
  }
  return days;
}

async function getSchedule(group: string, from: Date, to: Date): Promise<Day[]> {
  const form = { group, sdate: toDekanatDate(from), edate: toDekanatDate(to), n: 700 };
  const html = await fetchPage(`${TIMETABLE}?n=700`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: encodeForm(form),
    encoding: ENCODING,
  });
  return parseSchedule(html);
}

async function searchGroups(query: string): Promise<string[]> {
  const params = new URLSearchParams({ n: "701", lev: "142", faculty: "0", course: "0", query });
  const html = await fetchPage(`${TIMETABLE}?${params}`, { encoding: ENCODING });
  try {
    const suggestions = JSON.parse(html).suggestions;
    return Array.isArray(suggestions) ? suggestions.map(String) : [];
  } catch {
    return [];
  }
}

export const lnuProvider: ScheduleProvider = {
  id: "lnu",
  name: "ЛНУ ім. Івана Франка",
  getSchedule,
  searchGroups,
};
