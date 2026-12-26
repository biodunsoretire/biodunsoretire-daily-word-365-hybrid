import test from "node:test";
import assert from "node:assert/strict";
import { BOOKS, DEEP_STUDY_365, MONTHLY_PILLARS, getDailyReading, getWeeklyMemoryTarget, validateProgramme } from "./programme-365.mjs";

test("ported programme contains twelve themes and 365 daily study entries", () => {
  assert.equal(MONTHLY_PILLARS.length, 12);
  assert.equal(DEEP_STUDY_365.length, 365);
  assert.equal(DEEP_STUDY_365[0].book, "Genesis");
});

test("all daily readings contain two NT chapters and two or three OT chapters", () => {
  for (let day = 1; day <= 365; day += 1) {
    const readings = getDailyReading(day);
    assert.ok([4, 5].includes(readings.length), `day ${day}`);
    assert.equal(readings.filter(x => x.tag === "NT").length, 2, `day ${day}`);
    assert.ok([2, 3].includes(readings.filter(x => x.tag === "OT").length), `day ${day}`);
  }
  assert.equal(BOOKS.length, 66);
});

test("weekly memory targets come from the Sunday Deep Study entry", () => {
  for (let week = 1; week <= 53; week += 1) {
    const target = getWeeklyMemoryTarget(week);
    const source = DEEP_STUDY_365[target.sundayDay - 1];
    assert.equal(target.book, source.book);
    assert.equal(target.chap, source.chap);
    assert.equal(target.verse, source.anchorVerse);
  }
  assert.equal(getWeeklyMemoryTarget(1).sundayDay, 1);
  assert.equal(getWeeklyMemoryTarget(53).sundayDay, 365);
});

test("programme validation passes and rejects out-of-range inputs", () => {
  assert.deepEqual(validateProgramme(), { valid: true, errors: [] });
  assert.throws(() => getDailyReading(0), RangeError);
  assert.throws(() => getWeeklyMemoryTarget(54), RangeError);
});
