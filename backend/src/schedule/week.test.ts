import test from "node:test";
import assert from "node:assert/strict";
import { datesBetween, isoDate, weekRange, weeksBetween } from "./week";

test("weekRange returns Monday..Sunday in Kyiv time", () => {
  const saturday = new Date("2026-11-14T10:00:00Z");
  const lateSundayInKyiv = new Date("2026-11-15T22:30:00Z");

  const current = weekRange(0, saturday);
  assert.deepEqual([isoDate(current.from), isoDate(current.to)], ["2026-11-09", "2026-11-15"]);
  assert.equal(isoDate(weekRange(1, saturday).from), "2026-11-16");
  assert.equal(isoDate(weekRange(0, lateSundayInKyiv).from), "2026-11-16");
});

test("weeksBetween counts calendar weeks in both directions", () => {
  const { from, to } = weekRange(0, new Date("2026-11-14T10:00:00Z"));

  assert.equal(weeksBetween(from, to), 0);
  assert.equal(weeksBetween(from, weekRange(3, from).to), 3);
  assert.equal(weeksBetween(from, weekRange(-2, from).from), -2);
  assert.equal(datesBetween(from, to).length, 7);
});
