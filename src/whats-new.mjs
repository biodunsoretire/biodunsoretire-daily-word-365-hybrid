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
  const ABOUT_RETURN_MAX_AGE_MS = 15 * 60 * 1000;

  function readAboutReturn() {
    try {
      const raw = localStorage.getItem(RETURN_TO_ABOUT_STORAGE_KEY);
      if (!raw) return null;
      if (raw === "true") return { at: Date.now(), scrollTop: 0 };
      const value = JSON.parse(raw);
      if (!value || !Number.isFinite(value.at) || Date.now() - value.at > ABOUT_RETURN_MAX_AGE_MS || Date.now() < value.at) return null;
      return { at: value.at, scrollTop: Number.isFinite(value.scrollTop) ? Math.max(0, value.scrollTop) : 0 };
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
      // Wait for the modal to participate in layout before applying the saved position.
      requestAnimationFrame(() => requestAnimationFrame(() => { body.scrollTop = aboutReturnScrollTop; }));
    }
    $("dw365-about-close")?.focus();
  }

  function restoreAboutAfterExternalLink() {
    const pending = readAboutReturn();
    if (!pending) return false;
    aboutReturnScrollTop = pending.scrollTop;
    // Hide any welcome overlay synchronously before restoring About.
    if (modal) {
      modal.hidden = true;
      modal.setAttribute("aria-hidden", "true");
    }
    showAbout();
    try { localStorage.removeItem(RETURN_TO_ABOUT_STORAGE_KEY); } catch { /* Restoration already completed in this view. */ }
    return true;
  }
