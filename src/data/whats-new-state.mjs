export const WHATS_NEW_STORAGE_KEY = "dw365-whats-new-seen-version";

export function shouldShowWhatsNew(currentVersion, seenVersion) {
  const current = typeof currentVersion === "string" ? currentVersion.trim() : "";
  const seen = typeof seenVersion === "string" ? seenVersion.trim() : "";
  return current.length > 0 && current !== seen;
}
