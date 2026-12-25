import test from "node:test";
import assert from "node:assert/strict";
import { planTaskReminder, taskReminderWindow } from "./task-reminders";

const TODAY = "2026-12-23";

function plan(overrides: Partial<Parameters<typeof planTaskReminder>[0]> = {}) {
  return planTaskReminder({
    dueDate: "2026-12-25",
    status: "todo",
    assigneeId: "user-1",
    today: TODAY,
    ...overrides,
  });
}

test("reminder window covers the dates one and two days ahead", () => {
  assert.deepEqual(taskReminderWindow("2026-12-23"), { twoDays: "2026-12-25", oneDay: "2026-12-24" });
  assert.deepEqual(taskReminderWindow("2026-12-31"), { twoDays: "2027-01-02", oneDay: "2027-01-01" });
  assert.deepEqual(taskReminderWindow("2024-02-28"), { twoDays: "2024-03-01", oneDay: "2024-02-29" });
});

test("plans the 2-day stage for a task due in two days", () => {
  assert.deepEqual(plan(), { stage: "two_days", daysLeft: 2, dueDate: "2026-12-25" });
  assert.deepEqual(plan({ status: "doing" }), { stage: "two_days", daysLeft: 2, dueDate: "2026-12-25" });
});

test("plans the 1-day stage for a task due tomorrow", () => {
  assert.deepEqual(plan({ dueDate: "2026-12-24" }), { stage: "one_day", daysLeft: 1, dueDate: "2026-12-24" });
});

test("skips tasks that are done, unassigned, or outside the window", () => {
  assert.equal(plan({ status: "done" }), null);
  assert.equal(plan({ assigneeId: null }), null);
  assert.equal(plan({ assigneeId: "" }), null);
  assert.equal(plan({ assigneeId: "   " }), null);
  assert.equal(plan({ dueDate: "2026-12-23" }), null);
  assert.equal(plan({ dueDate: "2026-12-22" }), null);
  assert.equal(plan({ dueDate: "2026-12-26" }), null);
  assert.equal(plan({ dueDate: null }), null);
  assert.equal(plan({ dueDate: "not-a-date" }), null);
  assert.equal(plan({ today: "not-a-date" }), null);
});

test("each stage is sent once per due date", () => {
  assert.equal(plan({ twoDaysSentFor: "2026-12-25" }), null);
  assert.deepEqual(plan({ twoDaysSentFor: "2026-12-24" }), {
    stage: "two_days",
    daysLeft: 2,
    dueDate: "2026-12-25",
  });

  assert.equal(plan({ dueDate: "2026-12-24", oneDaySentFor: "2026-12-24" }), null);
  assert.deepEqual(plan({ dueDate: "2026-12-24", oneDaySentFor: "2026-12-25" }), {
    stage: "one_day",
    daysLeft: 1,
    dueDate: "2026-12-24",
  });

  assert.deepEqual(plan({ dueDate: "2026-12-24", twoDaysSentFor: "2026-12-24" }), {
    stage: "one_day",
    daysLeft: 1,
    dueDate: "2026-12-24",
  });
});

test("a rescheduled deadline re-arms the same stage", () => {
  assert.deepEqual(plan({ dueDate: "2026-12-25", twoDaysSentFor: "2026-12-24" }), {
    stage: "two_days",
    daysLeft: 2,
    dueDate: "2026-12-25",
  });
  assert.deepEqual(plan({ dueDate: "2026-12-24", oneDaySentFor: "2026-12-23" }), {
    stage: "one_day",
    daysLeft: 1,
    dueDate: "2026-12-24",
  });
});
