import test from "node:test";
import assert from "node:assert/strict";
import { buildDays, parseTemplate } from "./lpnu";

const HTML = `
<div class="view-content">
<span class="view-grouping-header">Пн</span>
<h3>1</h3> <div class="stud_schedule"> <div class="views-row"> <div id='sub_2_full' class='week_color'><div class='group_content'> Операційні системи<br> Грицай О.Д., 229 III н.к., Лабораторна <br> <br> <span class='vns_links'> <a href="https://vns.lpnu.ua/course/view.php?id=4079" target="_blank">ВНС</a> </span> </div></div> </div> </div>
<span class="view-grouping-header">Чт</span>
<h3>5</h3> <div class="stud_schedule"> <div class="views-row"> <div id='group_chys'><div class='group_content'> Операційні системи<br> Грицай О.Д., 009 I н.к., Практична <br> </div></div> </div> <div class="views-row"> <div id='group_znam' class='week_color'><div class='group_content'> Архітектура комп'ютера<br> Задорожний І.М., Крук О.Г., 321 I н.к., Лекція <br> </div></div> </div> </div>
</div>
<h3 class="text-align-center">Пояснення до розкладу</h3>`;

const monday = new Date("2026-11-16");
const sunday = new Date("2026-11-22");
const nextMonday = new Date("2026-11-23");
const nextSunday = new Date("2026-11-29");

test("builds dated days from the weekly template and alternates numerator/denominator weeks", () => {
  const template = parseTemplate(HTML);
  assert.equal(template.currentWeek, "znam");

  const thisWeek = buildDays(template, monday, sunday, monday);
  assert.equal(thisWeek.length, 7);
  assert.deepEqual(thisWeek[0], {
    date: "2026-11-16",
    slots: [
      {
        number: 1,
        start: "08:30",
        end: "09:50",
        lessons: [{ subject: "Операційні системи", type: "Лабораторна", teacher: "Грицай О.Д.", room: "229 III н.к.", groupInfo: "підгрупа 2" }],
      },
    ],
  });
  assert.deepEqual(thisWeek[3].slots[0].lessons, [
    { subject: "Архітектура комп'ютера", type: "Лекція", teacher: "Задорожний І.М., Крук О.Г.", room: "321 I н.к.", groupInfo: null },
  ]);

  const nextWeek = buildDays(template, nextMonday, nextSunday, monday);
  assert.equal(nextWeek[3].slots[0].lessons[0].type, "Практична");
});
