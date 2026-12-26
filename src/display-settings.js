(() => {
  "use strict";
  const root = document.documentElement;
  const $ = id => document.getElementById(id);
  const themes = {
    black:["#090c14","radial-gradient(circle at 15% 0%, #131c31 0%, #090c14 55%, #06080e 100%)"],
    white:["#faf8f5","linear-gradient(180deg, #faf8f5 0%, #f2efe9 100%)"],
    gray:["#23252b","radial-gradient(circle at 20% 0%, #32353d 0%, #23252b 60%, #1c1e23 100%)"],
    sapphire:["#071324","radial-gradient(circle at 18% 0%, #0e294b 0%, #071324 58%, #040b16 100%)"],
    olive:["#121811","radial-gradient(circle at 15% 0%, #243022 0%, #121811 58%, #0b0f0a 100%)"],
    rosewood:["#1b0d12","radial-gradient(circle at 18% 0%, #3b1c26 0%, #1b0d12 58%, #10070a 100%)"]
  };
  const fonts = {
    sans:"Inter, 'Segoe UI', system-ui, sans-serif",
    serif:"Georgia, 'Palatino Linotype', 'Times New Roman', serif",
    editorial:"'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif",
    humanist:"'Trebuchet MS', 'Gill Sans', 'Segoe UI', sans-serif",
    mono:"'JetBrains Mono', 'Courier New', Courier, monospace"
  };
  const appFonts = {sans:"system-ui, 'Segoe UI', sans-serif",roboto:"Roboto, Arial, sans-serif",serif:"Georgia, 'Times New Roman', serif",humanist:"'Trebuchet MS', 'Segoe UI', sans-serif",mono:"'Courier New', Courier, monospace"};
  const get = (key, fallback) => { try { return localStorage.getItem(key) ?? fallback; } catch { return fallback; } };
  let size = Math.min(1.55, Math.max(.84, Number(get("dw_fontSize","1.04")) || 1.04));
  let appTextScale = Math.min(1.30, Math.max(.85, Number(get("dw_appTextScale","1")) || 1));
  let font = fonts[get("dw_fontType","sans")] ? get("dw_fontType","sans") : "sans";
  let appFont = appFonts[get("dw_appFontType","sans")] ? get("dw_appFontType","sans") : "sans";
  let theme = themes[get("dw_theme","white")] ? get("dw_theme","white") : "white";
  let layout = get("dw_scriptureLayout","verse") === "paragraph" ? "paragraph" : "verse";
  let keepAwake = get("dw_wakeLock","false") === "true";
  let wakeLock = null;
  let nativeWakeEnabled = false;

  // Apply Scripture typography directly to the live reader text nodes. The
  // reader windows are mounted asynchronously, so the observer below also
  // covers chapters and reference passages inserted after settings load.
  function applyReaderScriptureTypography(scope = document) {
    const sizeValue = (size * 16) + "px";
    const fontValue = fonts[font];
    const hostSelector = "#bible-reader #bible-verses, #bible-verses, #independent-bible-reader .independent-reader-verses, #ministry-scripture-body, #ministry-commentary-results .ministry-commentary-text";
    const textSelector = "p, .bible-text-paragraph, .bible-verse-block, .verse-row, .independent-verse";
    const hosts = [];
    if (scope.matches?.(hostSelector)) hosts.push(scope);
    if (scope.querySelectorAll) hosts.push(...scope.querySelectorAll(hostSelector));
    const textNodes = [];
    if (scope.matches?.(textSelector) && scope.closest?.(hostSelector)) textNodes.push(scope);
    if (scope.closest?.(hostSelector) && scope.querySelectorAll) textNodes.push(...scope.querySelectorAll(textSelector));
    hosts.forEach(host => {
      host.style.setProperty("font-size", sizeValue, "important");
      host.style.setProperty("font-family", fontValue, "important");
      textNodes.push(...host.querySelectorAll(textSelector));
    });
    textNodes.forEach(node => {
      node.style.setProperty("font-size", sizeValue, "important");
      node.style.setProperty("font-family", fontValue, "important");
    });
  }

  function apply() {
    // The root rem scale keeps interface typography consistent across every section.
    root.style.fontSize = (16 * appTextScale) + "px";
    root.style.setProperty("--dw365-app-font", appFonts[appFont]);
    root.style.setProperty("--dw365-ui-copy-size", (13 * appTextScale) + "px");
    root.style.fontFamily = appFonts[appFont];
    root.style.setProperty("--dw-app-text-scale", String(appTextScale));
    root.style.setProperty("--dw-scripture-size", (size * 16) + "px");
    root.style.setProperty("--dw-scripture-font", fonts[font]);
    applyReaderScriptureTypography();
    root.dataset.dwTheme = theme;
    root.dataset.dwScriptureLayout = layout;
    const [color,background] = themes[theme];
    root.style.setProperty("--dw-page-background", color);
    root.style.setProperty("--dw-page-gradient", background);
    document.body.dataset.dwTheme = theme;
    document.body.style.setProperty("--dw-app-text-scale", String(appTextScale));
    document.body.classList.toggle("dw365-paragraph-layout", layout === "paragraph");
    document.body.classList.toggle("dw365-verse-layout", layout === "verse");
    document.querySelectorAll("#bible-verses, .deep-study-verses, .plan-chapter-reader .deep-study-verses, .independent-reader-verses, #ministry-scripture-body, .programme-memory-text, .ministry-commentary-body").forEach(el => {
      el.classList.toggle("dw365-paragraph-layout", layout === "paragraph");
      el.classList.toggle("dw365-verse-layout", layout === "verse");
    });
    const appSizeInput=$("dw-app-text-size"), appSizeLabel=$("dw-app-text-size-value");
    if(appSizeInput) appSizeInput.value=String(Math.round(appTextScale*100));
    if(appSizeLabel) appSizeLabel.textContent=Math.round(appTextScale*100)+"%";
    const sizeInput=$("dw-font-size"), sizeLabel=$("dw-font-size-value");
    if(sizeInput) sizeInput.value=String(Math.round(size*100));
    if(sizeLabel) sizeLabel.textContent=Math.round(size/1.04*100)+"%";
    const appFontSelect=$("dw-app-font-type"), fontSelect=$("dw-font-type"), themeSelect=$("dw-theme"), layoutSelect=$("dw-scripture-layout");
    if(appFontSelect) appFontSelect.value=appFont;
    if(fontSelect) fontSelect.value=font;
    if(themeSelect) themeSelect.value=theme;
    if(layoutSelect) layoutSelect.value=layout;
    const wake=$("dw-wake-lock-toggle"); if(wake){wake.setAttribute("aria-pressed",String(keepAwake));wake.innerHTML=keepAwake?'<span aria-hidden="true">◉</span><small>Awake</small>':'<span aria-hidden="true">◯</span><small>Screen</small>';wake.title=keepAwake?"Screen awake is enabled":"Keep screen awake";}
    const meta=document.querySelector('meta[name="theme-color"]'); if(meta) meta.content=color;
  }

  async function setNativeKeepScreenOn(enabled) {
    const plugin = window.Capacitor?.Plugins?.DailyWordTts;
    if (!plugin?.setKeepScreenOn) return false;
    try {
      const result = await plugin.setKeepScreenOn({enabled:!!enabled});
      nativeWakeEnabled = !!result?.enabled;
      return nativeWakeEnabled === !!enabled;
    } catch {
      nativeWakeEnabled = false;
      return false;
    }
  }

  async function acquireWakeLock(silent=true) {
    if(!keepAwake) return false;
    if(navigator.wakeLock?.request) {
      try {
        wakeLock=await navigator.wakeLock.request("screen");
        wakeLock.addEventListener("release",()=>{wakeLock=null;});
        if(nativeWakeEnabled) await setNativeKeepScreenOn(false);
        if(!silent && $("dw-settings-status")) $("dw-settings-status").textContent="Screen will remain awake while the app is visible.";
        return true;
      } catch {
        // Fall through to the native Android window flag when browser Wake Lock is unavailable or denied.
      }
    }
    if(await setNativeKeepScreenOn(true)) {
      if(!silent && $("dw-settings-status")) $("dw-settings-status").textContent="Android will keep the screen awake while Daily Word is open.";
      return true;
    }
    const status=$("dw-settings-status");
    if(status) status.textContent="Android could not enable screen-awake mode. Check the app permission and try again.";
    return false;
  }

  async function releaseWakeLock() {
    try { await wakeLock?.release(); } catch {}
    wakeLock=null;
    await setNativeKeepScreenOn(false);
  }

  $("dw-app-font-type")?.addEventListener("change",event=>{appFont=appFonts[event.target.value]?event.target.value:"sans";localStorage.setItem("dw_appFontType",appFont);apply();});
  $("dw-font-size")?.addEventListener("input",event=>{size=Math.min(1.55,Math.max(.84,Number(event.target.value)/100));localStorage.setItem("dw_fontSize",String(size));apply();});
  $("dw-font-type")?.addEventListener("change",event=>{font=fonts[event.target.value]?event.target.value:"sans";localStorage.setItem("dw_fontType",font);apply();});
  $("dw-theme")?.addEventListener("change",event=>{theme=themes[event.target.value]?event.target.value:"white";localStorage.setItem("dw_theme",theme);apply();});
  $("dw-scripture-layout")?.addEventListener("change",event=>{layout=event.target.value==="paragraph"?"paragraph":"verse";localStorage.setItem("dw_scriptureLayout",layout);apply();window.dispatchEvent(new CustomEvent("dw365:scripture-layout-change",{detail:{layout}}));});
  $("dw-app-text-size")?.addEventListener("input",event=>{appTextScale=Math.min(1.30,Math.max(.85,Number(event.target.value)/100));localStorage.setItem("dw_appTextScale",String(appTextScale));apply();});
  $("dw-wake-lock-toggle")?.addEventListener("click",async()=>{
    keepAwake=!keepAwake;localStorage.setItem("dw_wakeLock",String(keepAwake));
    if(keepAwake) await acquireWakeLock(false);
    else {await releaseWakeLock();if($("dw-settings-status"))$("dw-settings-status").textContent="The screen may now sleep according to Android settings.";}
    apply();
  });
  $("dw365-about-open")?.addEventListener("click",()=>{const modal=$("dw365-about-modal");if(modal){modal.hidden=false;modal.setAttribute("aria-hidden","false");$("dw365-settings-menu")?.removeAttribute("open");}});
  $("dw365-settings-close")?.addEventListener("click",()=>{$("dw365-settings-menu")?.removeAttribute("open");$("dw365-settings-menu")?.querySelector("> summary")?.focus();});
  function closeAbout(){const modal=$("dw365-about-modal");if(modal){modal.hidden=true;modal.setAttribute("aria-hidden","true");}}
  $("dw365-about-close")?.addEventListener("click",closeAbout);
  $("dw365-about-done")?.addEventListener("click",closeAbout);
  $("dw365-about-modal")?.addEventListener("click",event=>{if(event.target.id==="dw365-about-modal")closeAbout();});
  document.addEventListener("visibilitychange",()=>{
    if(document.visibilityState==="visible"&&keepAwake) acquireWakeLock(true);
    else if(document.visibilityState!=="visible"&&nativeWakeEnabled) setNativeKeepScreenOn(false);
  });
  window.addEventListener("pagehide",()=>{
    if(wakeLock){wakeLock.release().catch(()=>{});wakeLock=null;}
    if(nativeWakeEnabled) setNativeKeepScreenOn(false);
  });
  apply();
  const scriptureTypographyObserver = new MutationObserver(records => {
    records.forEach(record => record.addedNodes.forEach(node => {
      if (node.nodeType === Node.ELEMENT_NODE) {
        if (node.matches?.("#bible-reader #bible-verses, #bible-verses, #independent-bible-reader .independent-reader-verses, #ministry-scripture-body")) {
          applyReaderScriptureTypography({querySelectorAll:selector => [node, ...node.querySelectorAll(selector)]});
        } else {
          applyReaderScriptureTypography(node);
        }
      }
    }));
  });
  scriptureTypographyObserver.observe(document.documentElement, {childList:true,subtree:true});
  if(keepAwake) acquireWakeLock(true);
})();