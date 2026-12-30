import test from "node:test";
import assert from "node:assert/strict";
import { parseCommentaryChapter, isPublicDomainCommentaryRecord } from "../deep-study-commentary.js";

const sample = {
  chapter: {
    introduction: "A short chapter introduction.",
    content: [
      { type:"verse", number:2, content:[{text:"The first commentary paragraph."}] },
      { type:"verse", number:7, content:[{text:"The next paragraph."}] }
    ]
  }
};

test("Matthew Henry entries map the whole paragraph range", () => {
  const sections = parseCommentaryChapter(sample, "matthew-henry", "GEN", 1);
  assert.equal(sections[0].id, "INTRO");
  assert.equal(sections[1].label, "Paragraph 1 (Starting at v. 2; through v. 6)");
  assert.equal(sections[2].label, "Paragraph 2 (Starting at v. 7)");
  assert.equal(sections[1].startVerse, 2);
  assert.equal(sections[1].endVerse, 6);
  assert.equal(sections[2].startVerse, 7);
  assert.equal(sections[2].endVerse, 7);
  assert.equal(sections[1].text, "The first commentary paragraph.");
});

test("John Gill entries remain anchored to their own verses", () => {
  const sections = parseCommentaryChapter(sample, "john-gill", "GEN", 1);
  assert.equal(sections[1].startVerse, 2);
  assert.equal(sections[1].endVerse, 2);
  assert.equal(sections[2].startVerse, 7);
  assert.equal(sections[2].endVerse, 7);
});

test("commentary parser safely handles a missing chapter payload", () => {
  assert.deepEqual(parseCommentaryChapter({}, "john-gill", "GEN", 1), []);
});

test("only exact John Gill and Matthew Henry Public Domain Mark records pass", () => {
  const licenseUrl = "https://creativecommons.org/publicdomain/mark/1.0/";
  assert.equal(isPublicDomainCommentaryRecord({ id:"john-gill", licenseUrl }, "john-gill"), true);
  assert.equal(isPublicDomainCommentaryRecord({ id:"matthew-henry", licenseUrl }, "matthew-henry"), true);
  assert.equal(isPublicDomainCommentaryRecord({ id:"john-gill", licenseUrl:"https://example.com/" }, "john-gill"), false);
  assert.equal(isPublicDomainCommentaryRecord({ id:"other", licenseUrl }, "john-gill"), false);
});
