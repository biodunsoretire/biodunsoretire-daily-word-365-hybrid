import { shouldShowWhatsNew, WHATS_NEW_STORAGE_KEY } from "./data/whats-new-state.mjs";

(() => {
  "use strict";

  const $ = id => document.getElementById(id);
  const modal = $("dw365-whats-new-modal");
  const versionLabel = $("dw365-app-version");
  const modalVersion = $("dw365-whats-new-version");
  const closeButtons = [$("dw365-whats-new-close"), $("dw365-whats-new-continue")].filter(Boolean);
  let installedVersion = "";
  let returnToAbout = false;

  function readSeenVersion() {
    try { return localStorage.getItem(WHATS_NEW_STORAGE_KEY) || ""; }
    catch { return ""; }
  }

  function saveSeenVersion() {
    if (!installedVersion) return;
    try { localStorage.setItem(WHATS_NEW_STORAGE_KEY, installedVersion); }
    catch { /* The screen can still be dismissed if storage is unavailable. */ }
  }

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
      const about = $("dw365-about-modal");
      if (about) {
        about.hidden = false;
        about.setAttribute("aria-hidden", "false");
        $("dw365-about-whats-new")?.focus();
      }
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

  async function initialiseVersionAndReleaseNotes() {
    const capacitor = window.Capacitor;
    if (!capacitor || capacitor.getPlatform?.() !== "android") return;

    const appPlugin = capacitor.Plugins?.App;
    if (!appPlugin?.getInfo) {
      if (versionLabel) versionLabel.textContent = "Version information is unavailable.";
      return;
    }

    try {
      const info = await appPlugin.getInfo();
      const version = String(info?.version || "").trim();
      const build = String(info?.build || "").trim();
      // Include a release-note revision so a corrected package with the same Android version/build can show its welcome notice once.
      installedVersion = [version, build, "release-notes-r2"].filter(Boolean).join("-");
      const display = version
        ? "Version " + version + (build ? " · Build " + build : "")
        : "Version information is unavailable.";

      if (versionLabel) versionLabel.textContent = display;
      if (modalVersion) modalVersion.textContent = display;
      const updateVersion = $("dw365-update-version");
      if (updateVersion) updateVersion.textContent = display;

      if (shouldShowWhatsNew(installedVersion, readSeenVersion())) {
        showWhatsNew(false);
      }
    } catch {
      if (versionLabel) versionLabel.textContent = "Version information is unavailable.";
    }
  }

  initialiseVersionAndReleaseNotes();
})();
