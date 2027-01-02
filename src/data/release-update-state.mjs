export const RELEASE_CHECK_INTERVAL_MS = 12 * 60 * 60 * 1000;
export const WIDGET_PROMPT_INTERVAL_MS = 7 * 24 * 60 * 60 * 1000;

export function parseReleaseVersion(value) {
  const match = String(value || "").trim().match(/^v?(\d+)\.(\d+)\.(\d+)(?:[-+].*)?$/i);
  return match ? match.slice(1, 4).map(Number) : null;
}

export function compareReleaseVersions(left, right) {
  const a = parseReleaseVersion(left);
  const b = parseReleaseVersion(right);
  if (!a || !b) return null;
  for (let index = 0; index < 3; index += 1) {
    if (a[index] > b[index]) return 1;
    if (a[index] < b[index]) return -1;
  }
  return 0;
}

export function shouldCheckForRelease(now, lastChecked, interval = RELEASE_CHECK_INTERVAL_MS) {
  const previous = Number(lastChecked);
  return Number.isFinite(now) && now >= 0
    && (!Number.isFinite(previous) || previous <= 0 || now < previous || now - previous >= interval);
}

export function isNewerStableRelease(installedVersion, release) {
  if (!release || release.draft || release.prerelease) return false;
  const comparison = compareReleaseVersions(release.tag_name, installedVersion);
  return comparison === 1;
}
