import test from "node:test";
import assert from "node:assert/strict";
import {
  WEEKDAY_LABELS,
  addDays,
  dateKey,
  daysBetween,
  formatDueLabel,
  formatLongDate,
  formatMonthTitle,
  formatShortDate,
  getDueState,
  isValidDateKey,
  monthGrid,
  parseDateKey,
  shiftMonth,
  todayKey,
} from "./task-dates";

const TODAY = "2026-12-25";

test("dateKey and todayKey use local calendar components", () => {
  assert.equal(dateKey(new Date(2026, 11, 25, 23, 59, 59)), "2026-12-25");
  assert.equal(dateKey(new Date(2026, 0, 5, 0, 0, 1)), "2026-01-05");
  assert.equal(todayKey(new Date(2026, 11, 25, 12, 0, 0)), TODAY);
});

test("parseDateKey accepts real dates and rejects impossible or malformed ones", () => {
  const leap = parseDateKey("2024-02-29");
  assert.ok(leap);
  assert.equal(leap.getFullYear(), 2024);
  assert.equal(leap.getMonth(), 1);
  assert.equal(leap.getDate(), 29);
  assert.equal(leap.getHours(), 0);

  for (const value of [
    "2023-02-29",
    "2026-13-01",
    "2026-00-10",
    "2026-04-31",
    "2026-1-01",
    "2026-01-1",
    "20260101",
    "0001-01-01",
    "not-a-date",
    "",
  ]) {
    assert.equal(parseDateKey(value), null, value);
    assert.equal(isValidDateKey(value), false, value);
  }
  assert.equal(isValidDateKey("2026-12-25"), true);
});

test("daysBetween counts civil days, including across DST boundaries and years", () => {
  assert.equal(daysBetween(TODAY, TODAY), 0);
  assert.equal(daysBetween("2026-12-24", TODAY), 1);
  assert.equal(daysBetween(TODAY, "2026-12-24"), -1);
  assert.equal(daysBetween("2026-12-31", "2027-01-01"), 1);
  assert.equal(daysBetween("2026-03-07", "2026-03-09"), 2);
  assert.equal(daysBetween("2024-02-28", "2024-03-01"), 2);
  assert.equal(daysBetween("bad", TODAY), 0);
});

test("addDays handles month, year and leap-day boundaries", () => {
  assert.equal(addDays(TODAY, 1), "2026-12-26");
  assert.equal(addDays(TODAY, -25), "2026-11-30");
  assert.equal(addDays("2026-12-31", 1), "2027-01-01");
  assert.equal(addDays("2024-02-28", 1), "2024-02-29");
  assert.equal(addDays("2024-02-28", 2), "2024-03-01");
  assert.equal(addDays("bad", 1), "");
});

test("getDueState covers none, done, overdue, today and upcoming", () => {
  assert.equal(getDueState(null, "todo", TODAY), "none");
  assert.equal(getDueState(undefined, "doing", TODAY), "none");
  assert.equal(getDueState("not-a-date", "todo", TODAY), "none");
  assert.equal(getDueState("2026-12-20", "done", TODAY), "done");
  assert.equal(getDueState("2026-12-24", "todo", TODAY), "overdue");
  assert.equal(getDueState("2026-12-24", "doing", TODAY), "overdue");
  assert.equal(getDueState(TODAY, "todo", TODAY), "today");
  assert.equal(getDueState(TODAY, "doing", TODAY), "today");
  assert.equal(getDueState("2026-12-26", "todo", TODAY), "upcoming");
  assert.equal(getDueState("2027-05-01", "doing", TODAY), "upcoming");
});

test("formats short, long and month dates", () => {
  assert.equal(formatShortDate("2026-12-24", TODAY), "24 Dec");
  assert.equal(formatShortDate("2025-12-24", TODAY), "24 Dec 2025");
  assert.equal(formatShortDate("2027-01-02", TODAY), "2 Jan 2027");
  assert.equal(formatShortDate("bad", TODAY), "");
  assert.equal(formatLongDate(TODAY), "25 December 2026");
  assert.equal(formatLongDate("bad"), "");
  assert.equal(formatMonthTitle(2026, 0), "January 2026");
  assert.equal(formatMonthTitle(2026, 11), "December 2026");
});

test("formatDueLabel reflects done, overdue, today, tomorrow and later states", () => {
  assert.equal(formatDueLabel(null, "todo", TODAY), "");
  assert.equal(formatDueLabel("bad", "todo", TODAY), "");
  assert.equal(formatDueLabel("2026-12-24", "done", TODAY), "Done · 24 Dec");
  assert.equal(formatDueLabel("2026-12-24", "todo", TODAY), "Overdue · 24 Dec");
  assert.equal(formatDueLabel(TODAY, "todo", TODAY), "Due today");
  assert.equal(formatDueLabel("2026-12-26", "doing", TODAY), "Due tomorrow");
  assert.equal(formatDueLabel("2026-12-27", "todo", TODAY), "Due 27 Dec");
  assert.equal(formatDueLabel("2027-01-02", "todo", TODAY), "Due 2 Jan 2027");
  assert.equal(formatDueLabel("2025-12-24", "done", TODAY), "Done · 24 Dec 2025");
});

test("shiftMonth normalizes across year boundaries", () => {
  assert.deepEqual(shiftMonth(2026, 0, -1), { year: 2025, monthIndex: 11 });
  assert.deepEqual(shiftMonth(2026, 11, 1), { year: 2027, monthIndex: 0 });
  assert.deepEqual(shiftMonth(2026, 5, 0), { year: 2026, monthIndex: 5 });
  assert.deepEqual(shiftMonth(2026, 0, 13), { year: 2027, monthIndex: 1 });
});

test("monthGrid builds six Monday-first consecutive weeks", () => {
  assert.deepEqual([...WEEKDAY_LABELS], ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]);

  const december = monthGrid(2026, 11, TODAY);
  assert.equal(december.length, 42);
  assert.equal(december[0].date, "2026-11-30");
  assert.equal(december[0].inMonth, false);
  assert.equal(december[1].date, "2026-12-01");
  assert.equal(december[1].inMonth, true);
  assert.equal(december[41].date, "2027-01-10");
  assert.equal(december[41].inMonth, false);
  assert.equal(december.filter((day) => day.inMonth).length, 31);
  assert.equal(december.filter((day) => day.isToday).length, 1);
  assert.equal(december.find((day) => day.isToday)?.date, TODAY);
  assert.equal(december.find((day) => day.isToday)?.day, 25);
  for (let index = 1; index < december.length; index++) {
    assert.equal(daysBetween(december[index - 1].date, december[index].date), 1);
  }

  const june = monthGrid(2026, 5);
  assert.equal(june[0].date, "2026-06-01");
  assert.equal(june[0].inMonth, true);
  assert.equal(june[41].date, "2026-07-12");
  assert.equal(june.filter((day) => day.inMonth).length, 30);
  assert.equal(june.some((day) => day.isToday), false);

  const november = monthGrid(2026, 10);
  assert.equal(november[0].date, "2026-10-26");
  assert.equal(november[0].inMonth, false);
  assert.equal(november[6].date, "2026-11-01");
  assert.equal(november[6].inMonth, true);
  assert.equal(november.filter((day) => day.inMonth).length, 30);
});
