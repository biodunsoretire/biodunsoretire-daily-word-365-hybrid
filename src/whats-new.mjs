import { shouldShowWhatsNew, shouldRestoreAboutAfterExternalLink, WHATS_NEW_STORAGE_KEY, RETURN_TO_ABOUT_STORAGE_KEY } from "./data/whats-new-state.mjs";

(() => {
  "use strict";

  const $ = id => document.getElementById(id);
  const modal = $("dw365-whats-new-modal");
  const versionLabel = $("dw365-app-version");
  const modalVersion = $("dw365-whats-new-version");
  const closeButtons = [$("dw365-whats-new-close"), $("dw365-whats-new-continue")].filter(Boolean);
  let installedVersion = "";
  let returnToAbout = false;
  let suppressWelcomeForThisLaunch = false;
  let aboutReturnScrollTop = 0;
  let aboutReturnInstalledVersion = "";

  function readAboutReturn() {
    try {
      const raw = localStorage.getItem(RETURN_TO_ABOUT_STORAGE_KEY);
      if (raw === "true") { localStorage.removeItem(RETURN_TO_ABOUT_STORAGE_KEY); return null; }
      if (!shouldRestoreAboutAfterExternalLink(raw, Date.now())) return null;
      const marker = JSON.parse(raw);
      return { scrollTop: Number.isFinite(marker.scrollTop) ? Math.max(0, marker.scrollTop) : 0, installedVersion: typeof marker.installedVersion === "string" ? marker.installedVersion : "" };
    } catch { return null; }
  }

  function readSeenVersion() {
    try { return localStorage.getItem(WHATS_NEW_STORAGE_KEY) || ""; }
    catch { return ""; }
  }

  function saveSeenVersion() {
    if (!installedVersion) return;
    try { localStorage.setItem(WHATS_NEW_STORAGE_KEY, installedVersion); }
    catch { /* The screen can still be dismissed if storage is unavailable. */ }
  }

  function showAbout() {
    const about = $("dw365-about-modal");
    if (!about) return;
    if (modal) {
      modal.hidden = true;
      modal.setAttribute("aria-hidden", "true");
    }
    about.hidden = false;
    about.setAttribute("aria-hidden", "false");
    const body = about.querySelector(".dw365-about-body");
    if (body) {
      body.scrollTop = aboutReturnScrollTop;
      requestAnimationFrame(() => requestAnimationFrame(() => { body.scrollTop = aboutReturnScrollTop; }));
    }
    $("dw365-about-close")?.focus();
  }

  function restoreAboutAfterExternalLink() {
    const pending = readAboutReturn();
    if (!pending) return false;
    aboutReturnScrollTop = pending.scrollTop;
    aboutReturnInstalledVersion = pending.installedVersion;
    if (modal) { modal.hidden = true; modal.setAttribute("aria-hidden", "true"); }
    showAbout();
    try { localStorage.removeItem(RETURN_TO_ABOUT_STORAGE_KEY); } catch { /* Already restored. */ }
    return true;
  }

  // Remember the open About screen before an external document/site is opened.
  // Android may recreate the WebView when the user returns from that link.
  $("dw365-about-modal")?.addEventListener("click", event => {
    const link = event.target.closest("a[href]");
    if (!link || link.target !== "_blank") return;
    try {
      const body = $("dw365-about-modal")?.querySelector(".dw365-about-body");
      localStorage.setItem(RETURN_TO_ABOUT_STORAGE_KEY, JSON.stringify({ at: Date.now(), scrollTop: body?.scrollTop || 0, installedVersion }));
    }
    catch { /* The current About screen remains usable without storage. */ }
  }, true);

  function showWhatsNew(fromAbout = false) {
    if (!modal) return;
    returnToAbout = fromAbout;
    const about = $("dw365-about-modal");
    if (about) {
      about.hidden = true;
      about.setAttribute("aria-hidden", "true");
    }
    modal.hidden = false;
    modal.setAttribute("aria-hidden", "false");
    $("dw365-whats-new-continue")?.focus();
  }

  function closeWhatsNew() {
    if (!modal) return;
    modal.hidden = true;
    modal.setAttribute("aria-hidden", "true");
    saveSeenVersion();
    if (returnToAbout) {
      showAbout();
      $("dw365-about-whats-new")?.focus();
    } else {
      $("screen-home")?.querySelector("button")?.focus();
    }
    returnToAbout = false;
  }

  closeButtons.forEach(button => button.addEventListener("click", closeWhatsNew));
  modal?.addEventListener("click", event => {
    if (event.target === modal) closeWhatsNew();
  });
  $("dw365-about-whats-new")?.addEventListener("click", () => showWhatsNew(true));

  // Restore immediately on a WebView reload, and on return from an external
  // browser/custom tab when the original WebView stayed alive.
  restoreAboutAfterExternalLink();
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) restoreAboutAfterExternalLink();
  });

  async function initialiseVersionAndReleaseNotes() {
    const capacitor = window.Capacitor;
    if (!capacitor || capacitor.getPlatform?.() !== "android") return;

    const appPlugin = capacitor.Plugins?.App;
    if (appPlugin?.addListener) {
      appPlugin.addListener("appStateChange", state => {
        if (state?.isActive) restoreAboutAfterExternalLink();
      }).catch?.(() => {});
    }
    if (!appPlugin?.getInfo) {
      if (versionLabel) versionLabel.textContent = "Version information is unavailable.";
      return;
    }

    try {
      const info = await appPlugin.getInfo();
      const version = String(info?.version || "").trim();
      const build = String(info?.build || "").trim();
      // Include a release-note revision so a corrected package with the same Android version/build can show its welcome notice once.
      installedVersion = [version, build, "release-notes-r3"].filter(Boolean).join("-");
      const display = version
        ? "Version " + version + (build ? " · Build " + build : "")
        : "Version information is unavailable.";

      if (versionLabel) versionLabel.textContent = display;
      if (modalVersion) modalVersion.textContent = display;
      const updateVersion = $("dw365-update-version");
      if (updateVersion) updateVersion.textContent = display;

      suppressWelcomeForThisLaunch = !!aboutReturnInstalledVersion && aboutReturnInstalledVersion === installedVersion;
      if (!suppressWelcomeForThisLaunch && shouldShowWhatsNew(installedVersion, readSeenVersion())) {
        showWhatsNew(false);
      }
    } catch {
      if (versionLabel) versionLabel.textContent = "Version information is unavailable.";
    }
  }

  initialiseVersionAndReleaseNotes();
})();
