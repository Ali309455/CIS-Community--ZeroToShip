import test from "node:test";
import assert from "node:assert/strict";
import { normalizeReviewSkills, parseReviewSkills } from "./reviews";

test("parseReviewSkills handles stored JSON arrays", () => {
  assert.deepEqual(parseReviewSkills('["React"," Figma ",""]'), ["React", "Figma"]);
  assert.deepEqual(parseReviewSkills(""), []);
  assert.deepEqual(parseReviewSkills("not json"), []);
  assert.deepEqual(parseReviewSkills('{"React":true}'), []);
  assert.deepEqual(parseReviewSkills('["React",42,null]'), ["React"]);
});

test("normalizeReviewSkills accepts up to five skills from the teammate profile", () => {
  assert.deepEqual(normalizeReviewSkills(undefined, ["React"]), { skills: [], invalid: null });
  assert.deepEqual(normalizeReviewSkills([], ["React"]), { skills: [], invalid: null });
  assert.deepEqual(normalizeReviewSkills(["react", "Figma", "React"], ["React", "Figma"]), {
    skills: ["React", "Figma"],
    invalid: null,
  });
});

test("normalizeReviewSkills preserves existing tags when editing", () => {
  assert.deepEqual(normalizeReviewSkills(["Legacy"], ["React"], ["Legacy"]), {
    skills: ["Legacy"],
    invalid: null,
  });
});

test("normalizeReviewSkills rejects unknown tags and excess tags", () => {
  assert.equal(normalizeReviewSkills(["Unknown"], ["React"]).invalid, "Choose skills from their profile");
  assert.equal(normalizeReviewSkills("React", ["React"]).invalid, "Skill tags must be a list");
  assert.equal(normalizeReviewSkills([1], ["React"]).invalid, "Skill tags must be text");
  assert.equal(normalizeReviewSkills(["React"], ["React"]).invalid, null);
  const six = ["A", "B", "C", "D", "E", "F"];
  assert.equal(normalizeReviewSkills(six, six).invalid, "Choose up to 5 skills");
});
