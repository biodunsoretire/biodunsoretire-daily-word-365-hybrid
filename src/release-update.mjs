import {
  RELEASE_CHECK_INTERVAL_MS,
  isNewerStableRelease,
  shouldCheckForRelease
} from "./data/release-update-state.mjs";

(() => {
  "use strict";

  const REPOSITORY = "biodunsoretire/biodunsoretire-daily-word-365-hybrid";
  const CHECK_KEY = "dw365-release-check-at";
  const UPDATE_PROMPT_KEY = "dw365-release-prompted-tag";
  const UPDATE_URL = "https://api.github.com/repos/" + REPOSITORY + "/releases/latest";
  let installedVersion = "";
  let checking = false;
  let banner = null;

  function readNumber(key) {
    try { return Number(localStorage.getItem(key) || 0); } catch { return 0; }
  }

  function showUpdate(release, apkUrl) {
    if (banner || !document.body) return;
    const tag = String(release.tag_name || "").trim();
    try {
      if (localStorage.getItem(UPDATE_PROMPT_KEY) === tag) {
        const shownAt = readNumber(CHECK_KEY);
        if (Date.now() - shownAt < RELEASE_CHECK_INTERVAL_MS) return;
      }
      localStorage.setItem(UPDATE_PROMPT_KEY, tag);
    } catch { /* The prompt can still be shown if storage is unavailable. */ }

    banner = document.createElement("aside");
    banner.setAttribute("role", "status");
    banner.setAttribute("aria-live", "polite");
    banner.style.cssText = "position:fixed;z-index:12000;top:max(10px,env(safe-area-inset-top));left:12px;right:12px;max-width:620px;margin:0 auto;padding:13px 14px;border:1px solid #d9b65f;border-radius:14px;background:#fff9e8;color:#263047;box-shadow:0 10px 34px #07152f35;font:600 14px/1.45 system-ui,sans-serif;display:flex;align-items:center;gap:10px";
    const message = document.createElement("div");
    message.style.flex = "1";
    message.textContent = "A new Daily Word 365 version (" + tag + ") is available.";
    const link = document.createElement("a");
    link.href = apkUrl;
    link.textContent = "Update";
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.style.cssText = "display:inline-block;padding:8px 12px;border-radius:9px;background:#102858;color:#fff;text-decoration:none;font-weight:700;white-space:nowrap";
    const close = document.createElement("button");
    close.type = "button";
    close.textContent = "×";
    close.setAttribute("aria-label", "Dismiss update notice");
    close.style.cssText = "width:32px;min-width:32px;min-height:32px;margin:0;padding:0;border:0;border-radius:8px;background:#eee8d8;color:#263047;font-size:20px";
    close.addEventListener("click", () => { banner?.remove(); banner = null; });
    banner.append(message, link, close);
    document.body.appendChild(banner);
    window.setTimeout(() => { banner?.remove(); banner = null; }, 18000);
  }

  async function checkForRelease() {
    if (checking || !navigator.onLine || !installedVersion) return;
    const now = Date.now();
    if (!shouldCheckForRelease(now, readNumber(CHECK_KEY))) return;
    checking = true;
    try { localStorage.setItem(CHECK_KEY, String(now)); } catch { /* Continue without persistent throttling. */ }
    try {
      const controller = new AbortController();
      const timeout = window.setTimeout(() => controller.abort(), 9000);
      let response;
      try {
        response = await fetch(UPDATE_URL, {
          method: "GET",
          cache: "no-store",
          headers: { Accept: "application/vnd.github+json" },
          signal: controller.signal
        });
      } finally { window.clearTimeout(timeout); }
      if (!response.ok) return;
      const release = await response.json();
      if (!isNewerStableRelease(installedVersion, release)) return;
      const apk = Array.isArray(release.assets)
        ? release.assets.find(asset => asset && asset.name === "Daily-Word-365-Hybrid.apk")
        : null;
      const apkUrl = apk?.browser_download_url || ("https://github.com/" + REPOSITORY + "/releases/latest/download/Daily-Word-365-Hybrid.apk");
      showUpdate(release, apkUrl);
    } catch {
      // Network errors are silent; the next eligible online check can retry.
    } finally {
      checking = false;
    }
  }

  async function promptToAddWidget() {
    const plugin = window.Capacitor?.Plugins?.DailyWordTts;
    if (!plugin?.requestPinWidget) return;
    try {
      const result = await plugin.requestPinWidget();
      // Android's launcher owns the confirmation UI. A false/unsupported result
      // simply means this launcher cannot display the native pin request.
      if (result?.requestAccepted) {
        try { localStorage.setItem("dw365-widget-pin-requested", String(Date.now())); } catch {}
      }
    } catch {
      // Widget availability must never block app startup.
    }
  }

  async function initialise() {
    const capacitor = window.Capacitor;
    if (!capacitor || capacitor.getPlatform?.() !== "android") return;
    const app = capacitor.Plugins?.App;
    try {
      const info = await app?.getInfo?.();
      installedVersion = String(info?.version || "").trim();
    } catch { installedVersion = ""; }
    if (!installedVersion) return;

    checkForRelease();
    window.addEventListener("online", checkForRelease);
    app?.addListener?.("appStateChange", state => {
      if (state?.isActive) checkForRelease();
    }).catch?.(() => {});

    // Ask the Android launcher to pin the existing native widget after the
    // first screen has settled. Android always leaves the final choice to user.
    window.setTimeout(() => {
      if (document.visibilityState === "visible") promptToAddWidget();
    }, 12000);
  }

  initialise();
})();
