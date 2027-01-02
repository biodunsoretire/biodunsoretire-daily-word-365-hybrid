import test from "node:test";
import assert from "node:assert/strict";
import {
  RELEASE_CHECK_INTERVAL_MS,
  compareReleaseVersions,
  isNewerStableRelease,
  shouldCheckForRelease
} from "./release-update-state.mjs";

test("compares semantic app versions including v-prefixed release tags", () => {
  assert.equal(compareReleaseVersions("2.1.8", "v2.1.9"), -1);
  assert.equal(compareReleaseVersions("v2.2.0", "2.1.9"), 1);
  assert.equal(compareReleaseVersions("2.1.8", "v2.1.8"), 0);
  assert.equal(compareReleaseVersions("unknown", "2.1.8"), null);
});

test("checks immediately once and then no more than twice per rolling day", () => {
  assert.equal(shouldCheckForRelease(1000, 0), true);
  assert.equal(shouldCheckForRelease(1000 + RELEASE_CHECK_INTERVAL_MS - 1, 1000), false);
  assert.equal(shouldCheckForRelease(1000 + RELEASE_CHECK_INTERVAL_MS, 1000), true);
});

test("only newer stable releases are eligible for an update prompt", () => {
  assert.equal(isNewerStableRelease("2.1.8", { tag_name: "v2.1.9", draft: false, prerelease: false }), true);
  assert.equal(isNewerStableRelease("2.1.9", { tag_name: "v2.1.8", draft: false, prerelease: false }), false);
  assert.equal(isNewerStableRelease("2.1.8", { tag_name: "v2.1.9", draft: true, prerelease: false }), false);
  assert.equal(isNewerStableRelease("2.1.8", { tag_name: "v2.1.9", draft: false, prerelease: true }), false);
});
