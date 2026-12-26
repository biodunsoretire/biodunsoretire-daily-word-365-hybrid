(() => {
  "use strict";
  const screens = [...document.querySelectorAll(".app-screen[data-screen]")];
  const nav = document.getElementById("bottom-navigation");
  if (!screens.length || !nav) return;
  const valid = new Set(screens.map(screen => screen.dataset.screen));
  const order = ["home", "bible", "plan", "memory", "deep-study", "tools", "downloads"];
  let active = "home";
  const viewport = document.querySelector("main");
  if (viewport) viewport.classList.add("screen-deck");

  function show(name, options = {}) {
    if (!valid.has(name)) return;
    const previous = active;
    if (previous !== name) window.dispatchEvent(new CustomEvent("dw365:screen-hidden", { detail:{ screen:previous, next:name } }));
    active = name;
    if (viewport) viewport.dataset.activeScreen = name;
    screens.forEach(screen => {
      const selected = screen.dataset.screen === name;
      screen.classList.toggle("is-active", selected);
      screen.setAttribute("aria-hidden", selected ? "false" : "true");
      screen.inert = !selected;
      screen.hidden = !selected;
      // Explicit inline display plus the native hidden state prevents stale WebView visibility after rapid section changes.
      screen.style.display = selected ? "block" : "none";
      screen.style.visibility = selected ? "visible" : "hidden";
    });
    nav.querySelectorAll("[data-screen-target]").forEach(button => {
      if (button.dataset.screenTarget === name) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    });
    if (!options.keepScroll) window.scrollTo({ top: 0, behavior: options.behavior || "auto" });
    try { localStorage.setItem("dw365-hybrid-active-screen", name); } catch (_) {}
    window.dispatchEvent(new CustomEvent("dw365:screen-shown", { detail:{ screen:name, previous } }));
  }
  function ignored(target) {
    return !!target.closest("input,select,textarea,button,a,summary,[role=dialog],dialog,.deep-study-reference-modal,.reader-wheel-details");
  }
  nav.addEventListener("click", event => {
    const button = event.target.closest("[data-screen-target]");
    if (button) show(button.dataset.screenTarget, { behavior: "smooth" });
  });
  document.addEventListener("click", event => {
    const button = event.target.closest("[data-go-screen]");
    if (button) show(button.dataset.goScreen, { behavior: "smooth" });
  });
  // Keep pointer and touch tracking independent. Android WebView can emit
  // pointercancel as soon as it recognises a scroll; that must not cancel the
  // touch fallback which is responsible for completing the section swipe.
  let pointerStart = null;
  let touchStart = null;
  let lastSwipeAt = 0;
  function finish(point, origin) {
    if (!origin) return;
    const dx = point.x - origin.x, dy = point.y - origin.y;
    const target = origin.target?.nodeType === 1 ? origin.target : origin.target?.parentElement;
    const readerText = target?.closest(
      "#bible-verses, #independent-bible-reader .independent-reader-verses, #plan-reader-verses, #deep-study-reader-verses, #ministry-commentary-results"
    );
    // A gesture that begins in reader text belongs to that reader, regardless
    // of swipe length. Never let it fall through and change app sections.
    if (readerText) {
      if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy) * 1.25) return;
      const now = Date.now();
      if (now - lastSwipeAt < 450) return;
      lastSwipeAt = now;
      readerText.dispatchEvent(new CustomEvent("dw365:chapter-swipe", {
        bubbles:true, detail:{delta:dx < 0 ? 1 : -1}
      }));
      return;
    }
    // Preserve section-to-section swiping outside reader text areas.
    if (Math.abs(dx) < 110 || Math.abs(dx) < Math.abs(dy) * 1.45) return;
    const now = Date.now();
    if (now - lastSwipeAt < 450) return;
    const index = order.indexOf(active), next = index + (dx < 0 ? 1 : -1);
    if (next >= 0 && next < order.length) {
      lastSwipeAt = now;
      show(order[next], { behavior: "smooth" });
    }
  }
  document.addEventListener("pointerdown", e => {
    if (e.pointerType === "mouse" || ignored(e.target)) { pointerStart = null; return; }
    pointerStart = { x: e.clientX, y: e.clientY, target: e.target };
  }, { passive: true });
  document.addEventListener("pointerup", e => {
    const origin = pointerStart; pointerStart = null;
    finish({ x: e.clientX, y: e.clientY }, origin);
  }, { passive: true });
  document.addEventListener("pointercancel", () => { pointerStart = null; }, { passive: true });
  document.addEventListener("touchstart", e => {
    const t = e.changedTouches[0];
    if (!t || ignored(e.target)) { touchStart = null; return; }
    touchStart = { x: t.clientX, y: t.clientY, target: e.target };
  }, { passive: true });
  document.addEventListener("touchend", e => {
    const t = e.changedTouches[0], origin = touchStart; touchStart = null;
    if (t) finish({ x: t.clientX, y: t.clientY }, origin);
  }, { passive: true });
  document.addEventListener("touchcancel", () => { touchStart = null; }, { passive: true });

  // Give tappable toolbar/navigation buttons visible response feedback.
  document.addEventListener("click", event => {
    const button = event.target.closest(".dw365-sticky-stack button, .reader-actions button, .deep-study-audio-controls button, .bottom-navigation button, .reader-toolbar button");
    if (!button || button.disabled) return;
    button.classList.remove("dw365-tap-feedback");
    void button.offsetWidth;
    button.classList.add("dw365-tap-feedback");
    button.addEventListener("animationend", () => button.classList.remove("dw365-tap-feedback"), { once: true });
  }, true);
  window.DailyWordHybridNavigation = { show, getActive: () => active, next:()=>{const i=order.indexOf(active);if(i<order.length-1)show(order[i+1],{behavior:"smooth"});}, previous:()=>{const i=order.indexOf(active);if(i>0)show(order[i-1],{behavior:"smooth"});} };
  show("home");
})();