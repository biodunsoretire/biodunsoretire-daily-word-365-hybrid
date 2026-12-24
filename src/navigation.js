(() => {
  "use strict";
  const screens = [...document.querySelectorAll(".app-screen[data-screen]")];
  const nav = document.getElementById("bottom-navigation");
  if (!screens.length || !nav) return;
  const valid = new Set(screens.map(screen => screen.dataset.screen));
  let active = "home";
  const order = ["home", "plan", "deep-study", "memory", "bible", "tools"];
  const viewport = document.querySelector("main");
  if (viewport) viewport.classList.add("screen-deck");

  function show(name, options = {}) {
    if (!valid.has(name)) return;
    active = name;
    if (viewport) viewport.dataset.activeScreen = name;
    screens.forEach(screen => {
      const selected = screen.dataset.screen === name;
      screen.classList.toggle("is-active", selected);
      screen.setAttribute("aria-hidden", selected ? "false" : "true");
      screen.inert = !selected;
    });
    nav.querySelectorAll("[data-screen-target]").forEach(button => {
      if (button.dataset.screenTarget === name) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    });
    if (!options.keepScroll) window.scrollTo({ top: 0, behavior: options.behavior || "auto" });
    try { localStorage.setItem("dw365-hybrid-active-screen", name); } catch (_) {}
  }

  nav.addEventListener("click", event => {
    const button = event.target.closest("[data-screen-target]");
    if (button) show(button.dataset.screenTarget, { behavior: "smooth" });
  });
  document.addEventListener("click", event => {
    const button = event.target.closest("[data-go-screen]");
    if (button) show(button.dataset.goScreen, { behavior: "smooth" });
  });

  let start = null;
  document.addEventListener("pointerdown", event => {
    if (event.pointerType === "mouse" || event.target.closest("input,select,textarea,button,a,[role=dialog],#bible-verses,#deep-study-reader-verses,.deep-study-reference-modal")) return;
    start = { x: event.clientX, y: event.clientY };
  }, { passive: true });
  document.addEventListener("pointerup", event => {
    if (!start) return;
    const dx = event.clientX - start.x, dy = event.clientY - start.y;
    start = null;
    if (Math.abs(dx) < 85 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
    const index = order.indexOf(active);
    const next = index + (dx < 0 ? 1 : -1);
    if (next >= 0 && next < order.length) show(order[next], { behavior: "smooth" });
  }, { passive: true });
  document.addEventListener("pointercancel", () => { start = null; }, { passive: true });

  window.DailyWordHybridNavigation = { show, getActive: () => active };
  show("home");
})();
