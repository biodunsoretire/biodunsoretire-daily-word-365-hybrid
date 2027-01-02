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
    try { localStorage.setItem(UPDATE_PROMPT_KEY, tag); }
    catch { /* The prompt can still be shown if storage is unavailable. */ }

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

  function showWidgetInstructions() {
    if (!document.body || document.getElementById("dw365-widget-help")) return;
    const dialog = document.createElement("section");
    dialog.id = "dw365-widget-help";
    dialog.setAttribute("role", "dialog");
    dialog.setAttribute("aria-modal", "true");
    dialog.setAttribute("aria-labelledby", "dw365-widget-help-title");
    dialog.style.cssText = "position:fixed;z-index:12001;inset:0;display:grid;place-items:center;padding:20px;background:#07152f99;font:15px/1.5 system-ui,sans-serif";
    const card = document.createElement("div");
    card.style.cssText = "width:min(100%,420px);padding:22px;border-radius:18px;background:#fff;color:#172033;box-shadow:0 18px 50px #0005";
    const title = document.createElement("h2");
    title.id = "dw365-widget-help-title";
    title.textContent = "Add Daily Word 365 to your home screen";
    title.style.cssText = "margin:0 0 10px;font-size:20px";
    const instructions = document.createElement("p");
    instructions.textContent = "Your launcher did not open the automatic widget prompt. You can still add the widget: close this message, touch and hold an empty area of your home screen, choose Widgets, find Daily Word 365, then touch and hold its widget and place it on your home screen.";
    const close = document.createElement("button");
    close.type = "button";
    close.textContent = "Got it";
    close.style.cssText = "display:block;width:100%;margin-top:16px;padding:12px;border:0;border-radius:10px;background:#102858;color:#fff;font-weight:700";
    close.addEventListener("click", () => dialog.remove());
    card.append(title, instructions, close);
    dialog.append(card);
    document.body.append(dialog);
  }

  async function promptToAddWidget(force = false) {
    const plugin = window.Capacitor?.Plugins?.DailyWordTts;
    const status = document.getElementById("dw365-widget-action-status");
    const setStatus = message => { if (status) status.textContent = message; };
    if (!plugin?.requestPinWidget) {
      setStatus("The Android widget service is unavailable in this installation. Follow the manual steps shown.");
      showWidgetInstructions();
      return;
    }
    setStatus("Opening Android's Add Widget confirmation…");
    try {
      const result = await plugin.requestPinWidget({ force });
      if (result?.alreadyAdded) {
        setStatus("A Daily Word 365 widget is already on your home screen.");
        return;
      }
      if (result?.cooldown && !force) {
        setStatus("The automatic widget prompt was recently shown. Use this button to try again.");
        return;
      }
      if (!result?.requestAccepted) {
        setStatus("Your launcher did not open the automatic prompt. Follow the manual steps shown.");
        showWidgetInstructions();
        return;
      }
      setStatus("Android has accepted the widget request. Complete the confirmation on your home screen.");
    } catch {
      setStatus("Android could not open the widget prompt. Follow the manual steps shown.");
      showWidgetInstructions();
    }
  }

  function wireWidgetAction() {
    const button = document.getElementById("dw365-add-widget");
    if (button) button.addEventListener("click", () => promptToAddWidget(true));
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", wireWidgetAction, { once: true });
  } else {
    wireWidgetAction();
  }

  async function initialise() {
    const capacitor = window.Capacitor;
    if (!capacitor || capacitor.getPlatform?.() !== "android") return;

    // The widget request must never depend on the optional App plugin or on
    // successful version detection. Schedule it independently as soon as the
    // Android bridge is known to be present.
    window.setTimeout(() => {
      if (document.visibilityState === "visible") promptToAddWidget();
    }, 12000);

    const nativePlugin = capacitor.Plugins?.DailyWordTts;
    try {
      const info = await nativePlugin?.getAppInfo?.();
      installedVersion = String(info?.version || "").trim();
    } catch { installedVersion = ""; }

    // Update notices need a reliable installed version, but widget prompting
    // remains available even if release metadata cannot be read.
    if (!installedVersion) return;

    checkForRelease();
    window.addEventListener("online", checkForRelease);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") checkForRelease();
    });
  }

  initialise();
})();
