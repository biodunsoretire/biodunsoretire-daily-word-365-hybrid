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
  const johnHash = "0e81a2501864d62b751403c475ab1e7392f1526eb4eebca09faeab3b36c1949c";
  const henryHash = "dd7ed69db2c66469328b6b397f352ad9b8de7b693e33fd848ef2cfb57a97f967";
  assert.equal(isPublicDomainCommentaryRecord({ id:"john-gill", licenseUrl, sha256:johnHash, textDirection:"ltr" }, "john-gill"), true);
  assert.equal(isPublicDomainCommentaryRecord({ id:"matthew-henry", licenseUrl, sha256:henryHash, textDirection:"ltr" }, "matthew-henry"), true);
  assert.equal(isPublicDomainCommentaryRecord({ id:"john-gill", licenseUrl:"https://example.com/", sha256:johnHash, textDirection:"ltr" }, "john-gill"), false);
  assert.equal(isPublicDomainCommentaryRecord({ id:"john-gill", licenseUrl, sha256:"changed", textDirection:"ltr" }, "john-gill"), false);
  assert.equal(isPublicDomainCommentaryRecord({ id:"other", licenseUrl, sha256:johnHash, textDirection:"ltr" }, "john-gill"), false);
  assert.equal(isPublicDomainCommentaryRecord({ id:"john-gill", licenseUrl, sha256:johnHash, textDirection:"rtl" }, "john-gill"), false);
  assert.equal(isPublicDomainCommentaryRecord({ id:"john-gill", licenseUrl, sha256:johnHash, textDirection:"ltr" }, "john-gill"), true);
});
