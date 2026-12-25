import test from "node:test";
import assert from "node:assert/strict";
import {
  KARACHI_UNIVERSITIES,
  OTHER_UNIVERSITY,
  UNIVERSITY_NAMES,
  canonicalizeUniversity,
  normalizeUniversityText,
  sameUniversity,
  searchUniversities,
} from "./universities";

test("normalizes punctuation, ampersands, apostrophes and whitespace", () => {
  assert.equal(normalizeUniversityText("  NED   University  "), "ned university");
  assert.equal(normalizeUniversityText("Dawood University of Engineering & Technology"), "dawood university of engineering and technology");
  assert.equal(normalizeUniversityText("Jinnah University for Women's Campus"), "jinnah university for womens campus");
  assert.equal(normalizeUniversityText("  --  "), "");
});

test("maps NED variants to one canonical university", () => {
  const ned = "NED University of Engineering & Technology";
  for (const variant of [
    "NED",
    "ned",
    "NED University",
    "ned university",
    "NED UET",
    "NEDUET",
    "NED University Karachi",
    "NED University of Engineering and Technology",
    "  ned   university  ",
  ]) {
    assert.equal(canonicalizeUniversity(variant), ned, variant);
  }
});

test("maps alias, punctuation and acronym variants to canonical names", () => {
  assert.equal(canonicalizeUniversity("IBA Karachi"), "Institute of Business Administration");
  assert.equal(canonicalizeUniversity("iba karachi"), "Institute of Business Administration");
  assert.equal(canonicalizeUniversity("PAF-KIET"), "Karachi Institute of Economics & Technology");
  assert.equal(canonicalizeUniversity("paf kiet"), "Karachi Institute of Economics & Technology");
  assert.equal(canonicalizeUniversity("FAST-NUCES"), "National University of Computer & Emerging Sciences");
  assert.equal(canonicalizeUniversity("fast nuces"), "National University of Computer & Emerging Sciences");
  assert.equal(canonicalizeUniversity("UoK"), "University of Karachi");
  assert.equal(canonicalizeUniversity("Aga Khan University Hospital"), "Aga Khan University");
});

test("Other option accepts its exact label and common aliases", () => {
  for (const value of ["Other (not listed)", "other", "Other university", "not listed"]) {
    assert.equal(canonicalizeUniversity(value), OTHER_UNIVERSITY, value);
  }
});

test("rejects blank, unknown and ambiguous values", () => {
  assert.equal(canonicalizeUniversity(""), null);
  assert.equal(canonicalizeUniversity("   "), null);
  assert.equal(canonicalizeUniversity("University of Oxford"), null);
  assert.equal(canonicalizeUniversity("karachi"), null);
  assert.equal(canonicalizeUniversity("university"), null);
});

test("every canonical name and alias resolves to its own university", () => {
  for (const university of KARACHI_UNIVERSITIES) {
    for (const label of [university.name, ...university.aliases]) {
      assert.equal(canonicalizeUniversity(label), university.name, label);
    }
  }
});

test("university names are sorted, unique and contain expected entries", () => {
  assert.deepEqual(UNIVERSITY_NAMES, [...UNIVERSITY_NAMES].sort((a, b) => a.localeCompare(b)));
  assert.equal(new Set(UNIVERSITY_NAMES).size, UNIVERSITY_NAMES.length);
  for (const expected of [
    "Aga Khan University",
    "Habib University",
    "Institute of Business Administration",
    "NED University of Engineering & Technology",
    "University of Karachi",
  ]) {
    assert.ok(UNIVERSITY_NAMES.includes(expected), expected);
  }
  assert.ok(!UNIVERSITY_NAMES.includes(OTHER_UNIVERSITY));
});

test("search matches names and aliases, and blank query lists everything", () => {
  assert.deepEqual(searchUniversities(""), UNIVERSITY_NAMES);
  assert.ok(searchUniversities("ned").includes("NED University of Engineering & Technology"));
  assert.ok(searchUniversities("fast").includes("National University of Computer & Emerging Sciences"));
  assert.ok(searchUniversities("IBA").includes("Institute of Business Administration"));
  assert.ok(searchUniversities("dow health").includes("Dow University of Health Sciences"));
  assert.deepEqual(searchUniversities("not a real karachi university"), []);
});

test("sameUniversity compares canonical variants and legacy values", () => {
  assert.equal(sameUniversity("NED", "NED University of Engineering & Technology"), true);
  assert.equal(sameUniversity("ned university", "NEDUET"), true);
  assert.equal(sameUniversity("NED", "NUST"), false);
  assert.equal(sameUniversity("Oxford University", "oxford university"), true);
  assert.equal(sameUniversity("", ""), false);
  assert.equal(sameUniversity(null, undefined), false);
  assert.equal(sameUniversity("NED", ""), false);
});
