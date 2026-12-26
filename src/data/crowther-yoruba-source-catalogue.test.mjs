import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const source = JSON.parse(readFileSync(new URL("./crowther-yoruba-source-catalogue.json", import.meta.url), "utf8"));

test("Crowther-line source catalogue records the complete 66-book contents page without activating the text", () => {
  assert.equal(source.editionId, "YOROLD");
  assert.equal(source.status, "research-only-not-selectable");
  assert.equal(source.textValidation, "none-yet");
  assert.equal(source.books.length, 66);
  assert.equal(new Set(source.books.map(book => book.id)).size, 66);
  assert.equal(source.books.filter(book => book.testament === "OT").length, 39);
  assert.equal(source.books.filter(book => book.testament === "NT").length, 27);
  assert.equal(source.books.reduce((sum, book) => sum + book.chapters, 0), 1189);
  assert.equal(source.chapterCountAudit.oldTestament, 929);
  assert.equal(source.chapterCountAudit.newTestament, 260);
  assert.ok(source.books.every(book => book.sourcePdfPage === 8));
  assert.ok(source.books.every(book => book.reviewStatus.includes("body-heading-review-pending") || book.reviewStatus === "needs-image-check"));
});

test("the contents map preserves the visually checked Kings and Chronicles chapter counts", () => {
  const byId = Object.fromEntries(source.books.map(book => [book.id, book]));
  assert.equal(byId["1KI"].rawContentsLabel, "I. Awon Qba");
  assert.equal(byId["1KI"].chapters, 22);
  assert.equal(byId["2KI"].rawContentsLabel, "II. Awon Qba");
  assert.equal(byId["2KI"].chapters, 25);
  assert.equal(byId["1CH"].rawContentsLabel, "I. Kronika");
  assert.equal(byId["1CH"].chapters, 29);
  assert.equal(byId["2CH"].rawContentsLabel, "II. Kronika");
  assert.equal(byId["2CH"].chapters, 36);
});
