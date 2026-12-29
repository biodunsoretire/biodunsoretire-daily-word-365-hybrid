import test from "node:test";
import assert from "node:assert/strict";
import { shouldShowWhatsNew } from "./whats-new-state.mjs";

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
