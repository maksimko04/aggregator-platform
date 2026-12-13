import test from "node:test";
import assert from "node:assert/strict";
import { parseSchedule } from "./lnu";

const HTML = `
<h4>09.11.2026 <small>Понеділок</small></h4><table class="table"><div class="row">
<tr><td>1</td><td>08:30<br>09:50</td><td style="max-width: 340px;"> </td></tr></div><div class="row">
<tr><td>3</td><td>11:50<br>13:10</td><td style="max-width: 340px;"><span class="wish_gr_12">Основи національного спротиву  </span></td></tr></div><div class="row">
<tr><td>5</td><td>15:05<br>16:25</td><td style="max-width: 340px;"><span class="p_name">Патерни проектування</span> (<span class="p_type_name">Л</span>)<br> <span class="t_name">доцент Сінькевич Олег Олександрович</span> <span class="gr2_name">Потік </span><br> <span class="room_name"> 2/Б</span><br> </td></tr></div>
</table>`;

test("parses days, skips empty slots, keeps lessons without p_name", () => {
  const [day] = parseSchedule(HTML);

  assert.equal(day.date, "2026-11-09");
  assert.deepEqual(day.slots.map((slot) => slot.number), [3, 5]);
  assert.equal(day.slots[0].lessons[0].subject, "Основи національного спротиву");
  assert.deepEqual(day.slots[1], {
    number: 5,
    start: "15:05",
    end: "16:25",
    lessons: [{ subject: "Патерни проектування", type: "Л", teacher: "доцент Сінькевич Олег Олександрович", room: "2/Б", groupInfo: "Потік" }],
  });
});

const RESPONSIVE_HTML = `
<h4>07.12.2026 <small>Понеділок</small></h4>
<div class="table-responsive">
  <table class="table table-bordered table-striped table-sm">
    <tbody>
      <tr><td>1</td><td>08:30<br>09:50</td><td class="rozklad-cell-text"> </td></tr>
      <tr><td>5</td><td>15:05<br>16:25</td><td class="rozklad-cell-text"><span class="p_name">Патерни проектування</span> (<span class="p_type_name">Л</span>)<br> <span class="t_name">доцент Сінькевич Олег Олександрович</span> <span class="gr2_name">Потік </span><br> <span class="room_name"> 2/Б</span><br> </td></tr>
    </tbody>
  </table>
</div>`;

test("parses day tables wrapped in table-responsive div", () => {
  const [day] = parseSchedule(RESPONSIVE_HTML);

  assert.equal(day.date, "2026-12-07");
  assert.deepEqual(day.slots.map((slot) => slot.number), [5]);
  assert.equal(day.slots[0].lessons[0].subject, "Патерни проектування");
});
