import test from "node:test";
import assert from "node:assert/strict";
import { shouldShowWhatsNew, shouldRestoreAboutAfterExternalLink } from "./whats-new-state.mjs";

test("shows What's New on first installation", () => {
  assert.equal(shouldShowWhatsNew("2.1.2", null), true);
});

test("does not show again when the installed version has already been seen", () => {
  assert.equal(shouldShowWhatsNew("2.1.2", "2.1.2"), false);
});

test("shows after an app version changes", () => {
  assert.equal(shouldShowWhatsNew("2.1.2", "2.1.1"), true);
});

test("does not show when the installed version is unavailable", () => {
  assert.equal(shouldShowWhatsNew("", "2.1.1"), false);
});

test("restores About when returning from an external link", () => {
  assert.equal(shouldRestoreAboutAfterExternalLink("true"), true);
});

test("restores About from a fresh scroll-position marker", () => {
  assert.equal(shouldRestoreAboutAfterExternalLink(JSON.stringify({ at: 1000, scrollTop: 420 }), 2000), true);
});

test("ignores expired or future About return markers", () => {
  assert.equal(shouldRestoreAboutAfterExternalLink(JSON.stringify({ at: 1000 }), 1000 + 15 * 60 * 1000 + 1), false);
  assert.equal(shouldRestoreAboutAfterExternalLink(JSON.stringify({ at: 3000 }), 2000), false);
});

test("does not restore About without a pending external-link return", () => {
  assert.equal(shouldRestoreAboutAfterExternalLink(null), false);
  assert.equal(shouldRestoreAboutAfterExternalLink("false"), false);
});
