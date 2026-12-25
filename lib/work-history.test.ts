import test from "node:test";
import assert from "node:assert/strict";
import { sortWorkHistory, workHistoryStatus } from "./work-history";
import type { WorkExperience } from "@/lib/models";

function entry(overrides: Partial<WorkExperience>): WorkExperience {
  return {
    id: "h1",
    projectId: "p1",
    projectTitle: "Project",
    role: "Member",
    ownerId: "o1",
    ownerName: "Owner",
    startedAt: "2026-01-01T00:00:00.000Z",
    endedAt: null,
    status: "current",
    projectExists: true,
    ...overrides,
  };
}

test("workHistoryStatus returns current for an active, existing project", () => {
  assert.equal(workHistoryStatus(true, true, "in_progress"), "current");
  assert.equal(workHistoryStatus(true, true, "recruiting"), "current");
  assert.equal(workHistoryStatus(true, true, "idea"), "current");
});

test("workHistoryStatus returns completed for an active completed project", () => {
  assert.equal(workHistoryStatus(true, true, "completed"), "completed");
});

test("workHistoryStatus returns past after leaving or deletion", () => {
  assert.equal(workHistoryStatus(false, true, "in_progress"), "past");
  assert.equal(workHistoryStatus(false, true, "completed"), "past");
  assert.equal(workHistoryStatus(true, false, "in_progress"), "past");
  assert.equal(workHistoryStatus(true, true, null), "current");
});

test("sortWorkHistory puts current first, then completed, then past, newest first within a group", () => {
  const sorted = sortWorkHistory([
    entry({ id: "past-old", status: "past", startedAt: "2024-01-01T00:00:00.000Z" }),
    entry({ id: "completed", status: "completed", startedAt: "2025-01-01T00:00:00.000Z" }),
    entry({ id: "current-old", status: "current", startedAt: "2025-06-01T00:00:00.000Z" }),
    entry({ id: "past-new", status: "past", startedAt: "2025-03-01T00:00:00.000Z" }),
    entry({ id: "current-new", status: "current", startedAt: "2026-01-01T00:00:00.000Z" }),
  ]);
  assert.deepEqual(
    sorted.map((item) => item.id),
    ["current-new", "current-old", "completed", "past-new", "past-old"],
  );
});
