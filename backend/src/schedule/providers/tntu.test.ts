import test from "node:test";
import assert from "node:assert/strict";
import { buildDays, parseGroupCodes, parseTimetable } from "./tntu";

const lesson = (subject: string, type: string, room: string) =>
  `<DIV><A HREF="#">${subject}</A></DIV> <DIV CLASS="Info"> ${type}<BR> <IMG SRC="b.gif" ALT="К"> ${room}</DIV>`;

const HTML = `
<TABLE ID="ScheduleWeek" BORDER="1">
<THEAD> <TR> <TH> </TH> <TH CLASS="Day Today"> понеділок </TH> <TH COLSPAN="2" CLASS="Day"> вівторок </TH> </TR> </THEAD>
<DIV CLASS="SchHead"> <H2>Осінній семестр</H2> <H3>1 вересня - 4 грудня 2026&nbsp;року </H3> </DIV>
<H3 CLASS="Black"> Сьогодні: 16 листопада, другий тиждень </H3>
<TR> <TD CLASS="LessonNumber">1 <DIV CLASS="LessonPeriod">8:00-9:20</DIV></TD> <TD> ${lesson("Веб-техно&shy;логії", "лекція", "ATutor")} </TD> <TD COLSPAN="2"> </TD> </TR>
<TR> <TD ROWSPAN="2" CLASS="LessonNumber">2 <DIV CLASS="LessonPeriod">9:30-10:50</DIV></TD> <TD ROWSPAN="2"> </TD> <TD ROWSPAN="2"> ${lesson("Захист інформації", "лабораторна", "К1-802")} </TD> <TD> ${lesson("Штучний інтелект", "лабораторна", "К1-402")} </TD> </TR>
<TR> <TD> ${lesson("Теорія рішень", "практична", "К1-702")} </TD> </TR>
</TABLE>`;

const now = new Date("2026-11-16");

test("expands the rowspan/colspan grid into weeks and subgroups", () => {
  const timetable = parseTimetable(HTML, now);
  assert.ok(timetable);

  const [monday, tuesday, wednesday] = buildDays(timetable, new Date("2026-11-16"), new Date("2026-11-18"));
  assert.deepEqual(monday, {
    date: "2026-11-16",
    slots: [{ number: 1, start: "08:00", end: "09:20", lessons: [{ subject: "Веб-технології", type: "лекція", teacher: null, room: "ATutor", groupInfo: null }] }],
  });
  assert.deepEqual(tuesday.slots[0].lessons.map((l) => [l.subject, l.groupInfo]), [
    ["Захист інформації", "підгрупа 1"],
    ["Теорія рішень", "підгрупа 2"],
  ]);
  assert.deepEqual(wednesday.slots, []);

  const [firstWeekTuesday] = buildDays(timetable, new Date("2026-11-24"), new Date("2026-11-24"));
  assert.deepEqual(firstWeekTuesday.slots[0].lessons.map((l) => l.subject), ["Захист інформації", "Штучний інтелект"]);

  const [afterPeriod] = buildDays(timetable, new Date("2026-12-07"), new Date("2026-12-07"));
  assert.deepEqual(afterPeriod.slots, []);
});

test("parses group codes from a faculty page", () => {
  const html = `<SPAN CLASS="Group"><A HREF="?p=uk/schedule&s=-sn41">СН-41</A></SPAN> <SPAN CLASS="Group"><A HREF="?p=uk/schedule&s=-sa11">СА-11</A></SPAN>`;
  assert.deepEqual(parseGroupCodes(html), [["СН-41", "-sn41"], ["СА-11", "-sa11"]]);
});
