import test from "node:test";
import assert from "node:assert/strict";
import { taskDueReminderEmail } from "./email-template";

const base = "https://peerbuild.example";
const link = `${base}/projects/proj-1/workspace`;

function reminder(daysLeft: 1 | 2) {
  return taskDueReminderEmail({
    name: "Ayesha Khan",
    taskTitle: "Design <script>alert(1)</script> & deck",
    projectTitle: "Campus <b>App</b>",
    dueDate: "2026-12-25",
    daysLeft,
    link,
    base,
  });
}

test("2-day reminder includes the task, project, due date and workspace link", () => {
  const email = reminder(2);
  assert.equal(email.subject, "Task due in 2 days: Design <script>alert(1)</script> & deck");
  assert.ok(email.html.includes("Hi Ayesha,"));
  assert.ok(email.html.includes("Task due in 2 days"));
  assert.ok(email.html.includes("is due in 2 days, on 25 December 2026."));
  assert.ok(email.html.includes('href="https://peerbuild.example/projects/proj-1/workspace"'));
  assert.ok(email.html.includes("Design &lt;script&gt;alert(1)&lt;/script&gt; &amp; deck"));
  assert.ok(email.html.includes("Campus &lt;b&gt;App&lt;/b&gt;"));
  assert.ok(!email.html.includes("<script>"));
  assert.ok(!email.html.includes("<b>App</b>"));
  assert.ok(email.text.includes('"Design <script>alert(1)</script> & deck"'));
  assert.ok(email.text.includes("in 2 days, on 25 December 2026"));
  assert.ok(email.text.includes(link));
});

test("1-day reminder says the task is due tomorrow", () => {
  const email = reminder(1);
  assert.equal(email.subject, "Task due tomorrow: Design <script>alert(1)</script> & deck");
  assert.ok(email.html.includes("Task due tomorrow"));
  assert.ok(email.html.includes("is due tomorrow, on 25 December 2026."));
  assert.ok(email.html.includes('href="https://peerbuild.example/projects/proj-1/workspace"'));
  assert.ok(email.text.includes("due tomorrow, on 25 December 2026"));
  assert.ok(email.text.includes(link));
});

test("reminder subject collapses whitespace in task titles", () => {
  const email = taskDueReminderEmail({
    name: "Bilal",
    taskTitle: "Finish   the\nlanding page",
    projectTitle: "PeerBuild",
    dueDate: "2026-12-25",
    daysLeft: 2,
    link,
    base,
  });
  assert.equal(email.subject, "Task due in 2 days: Finish the landing page");
});
