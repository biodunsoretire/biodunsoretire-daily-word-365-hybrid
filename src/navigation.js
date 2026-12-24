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
  function ignored(target) {
    return !!target.closest("input,select,textarea,button,a,summary,[role=dialog],dialog,#bible-verses,#deep-study-reader-verses,.deep-study-reference-modal,.reader-wheel-details");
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
  const begin = (x,y,target,type) => { if (type==="mouse" || ignored(target)) { start=null; return; } start={x,y,target}; };
  const finish = (x,y) => {
    if (!start) return;
    const dx=x-start.x, dy=y-start.y; start=null;
    if (Math.abs(dx)<55 || Math.abs(dx)<Math.abs(dy)*1.35) return;
    const index=order.indexOf(active), next=index+(dx<0?1:-1);
    if(next>=0&&next<order.length) show(order[next],{behavior:"smooth"});
  };
  document.addEventListener("pointerdown",e=>begin(e.clientX,e.clientY,e.target,e.pointerType),{passive:true});
  document.addEventListener("pointerup",e=>finish(e.clientX,e.clientY),{passive:true});
  document.addEventListener("pointercancel",()=>{start=null;},{passive:true});
  // Touch fallback for Android WebViews/launchers that cancel pointer sequences during scrolling.
  document.addEventListener("touchstart",e=>{const t=e.changedTouches[0];if(t)begin(t.clientX,t.clientY,e.target,"touch");},{passive:true});
  document.addEventListener("touchend",e=>{const t=e.changedTouches[0];if(t)finish(t.clientX,t.clientY);},{passive:true});
  document.addEventListener("touchcancel",()=>{start=null;},{passive:true});
  window.DailyWordHybridNavigation = { show, getActive: () => active, next:()=>{const i=order.indexOf(active);if(i<order.length-1)show(order[i+1],{behavior:"smooth"});}, previous:()=>{const i=order.indexOf(active);if(i>0)show(order[i-1],{behavior:"smooth"});} };
  show("home");
})();