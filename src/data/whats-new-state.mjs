export const WHATS_NEW_STORAGE_KEY = "dw365-whats-new-seen-version";
export const RETURN_TO_ABOUT_STORAGE_KEY = "dw365-return-to-about-after-external-link";

export function shouldShowWhatsNew(currentVersion, seenVersion) {
  const current = typeof currentVersion === "string" ? currentVersion.trim() : "";
  const seen = typeof seenVersion === "string" ? seenVersion.trim() : "";
  return current.length > 0 && current !== seen;
}

export function shouldRestoreAboutAfterExternalLink(value, now = Date.now()) {
  if (value === "true") return false; // Retire the un-timestamped legacy marker; it may be stale from an earlier build.
  try {
    const marker = JSON.parse(value);
    return !!marker && Number.isFinite(marker.at) && now >= marker.at && now - marker.at <= 15 * 60 * 1000;
  } catch { return false; }
}
