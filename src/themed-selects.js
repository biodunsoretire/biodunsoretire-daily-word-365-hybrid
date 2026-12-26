(() => {
  "use strict";
  const enhanced = new WeakMap();
  let openMenu = null;

  function closeOpenMenu(returnFocus = false) {
    if (!openMenu) return;
    const { menu, trigger, wrapper } = openMenu;
    menu.hidden = true;
    trigger.setAttribute("aria-expanded", "false");
    wrapper.classList.remove("is-open");
    if (returnFocus) trigger.focus();
    openMenu = null;
  }

  function optionRows(select, menu, trigger) {
    menu.replaceChildren();
    [...select.options].forEach((option, index) => {
      if (option.parentElement?.tagName === "OPTGROUP") {
        // Group labels are represented by a non-interactive heading once per group.
        const group = option.parentElement;
        if (group.options[0] === option) {
          const heading = document.createElement("div");
          heading.className = "dw365-select-group";
          heading.textContent = group.label;
          heading.setAttribute("aria-hidden", "true");
          menu.append(heading);
        }
      }
      const item = document.createElement("button");
      item.type = "button";
      item.className = "dw365-select-option";
      item.role = "option";
      item.textContent = option.label || option.textContent;
      item.disabled = option.disabled || (option.parentElement?.disabled ?? false);
      item.setAttribute("aria-selected", String(index === select.selectedIndex));
      item.addEventListener("click", () => {
        if (select.selectedIndex !== index) {
          select.selectedIndex = index;
          select.dispatchEvent(new Event("input", { bubbles: true }));
          select.dispatchEvent(new Event("change", { bubbles: true }));
        }
        sync();
        closeOpenMenu(true);
      });
      menu.append(item);
    });
  }

  function enhance(select) {
    if (enhanced.has(select) || select.multiple || Number(select.size) > 1 || select.closest(".dw365-select-enhanced")) return;
    const computed = getComputedStyle(select);
    const wrapper = document.createElement("span");
    wrapper.className = "dw365-select-enhanced";
    wrapper.style.flex = computed.flex;
    wrapper.style.width = computed.width;
    wrapper.style.minWidth = computed.minWidth;
    wrapper.style.maxWidth = computed.maxWidth;
    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "dw365-select-trigger";
    trigger.setAttribute("aria-haspopup", "listbox");
    trigger.setAttribute("aria-expanded", "false");
    const labelId = select.id ? select.id + "-menu" : "dw365-select-" + Math.random().toString(36).slice(2);
    const menu = document.createElement("div");
    menu.className = "dw365-select-menu";
    menu.id = labelId;
    menu.role = "listbox";
    menu.hidden = true;
    trigger.setAttribute("aria-controls", labelId);

    const parent = select.parentNode;
    parent.insertBefore(wrapper, select);
    wrapper.append(trigger, menu, select);
    select.classList.add("dw365-select-native");

    function sync() {
      const selected = select.selectedOptions?.[0];
      trigger.textContent = selected ? (selected.label || selected.textContent) : "Select…";
      trigger.disabled = select.disabled;
      trigger.setAttribute("aria-label", select.getAttribute("aria-label") || select.labels?.[0]?.textContent?.trim() || "Choose an option");
      menu.querySelectorAll('[role="option"]').forEach((item, i) => item.setAttribute("aria-selected", String(i === select.selectedIndex)));
    }

    function rebuild() {
      optionRows(select, menu, trigger);
      sync();
    }

    trigger.addEventListener("click", () => {
      if (select.disabled) return;
      if (openMenu?.trigger === trigger) {
        closeOpenMenu();
        return;
      }
      closeOpenMenu();
      rebuild();
      const rect = trigger.getBoundingClientRect();
      const roomBelow = window.innerHeight - rect.bottom;
      const roomAbove = rect.top;
      menu.classList.toggle("dw365-select-up", roomBelow < Math.min(260, menu.scrollHeight || 260) && roomAbove > roomBelow);
      menu.hidden = false;
      trigger.setAttribute("aria-expanded", "true");
      wrapper.classList.add("is-open");
      openMenu = { menu, trigger, wrapper };
      const selected = menu.querySelector('[aria-selected="true"]:not(:disabled)');
      (selected || menu.querySelector('[role="option"]:not(:disabled)'))?.focus({ preventScroll: true });
    });

    trigger.addEventListener("keydown", event => {
      if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        trigger.click();
      }
    });
    menu.addEventListener("keydown", event => {
      const items = [...menu.querySelectorAll('[role="option"]:not(:disabled)')];
      const current = items.indexOf(document.activeElement);
      if (event.key === "Escape") {
        event.preventDefault();
        closeOpenMenu(true);
      } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        const next = event.key === "ArrowDown" ? Math.min(items.length - 1, current + 1) : Math.max(0, current - 1);
        items[next]?.focus();
      } else if (event.key === "Home" || event.key === "End") {
        event.preventDefault();
        (event.key === "Home" ? items[0] : items[items.length - 1])?.focus();
      }
    });

    select.addEventListener("change", sync);
    const observer = new MutationObserver(rebuild);
    observer.observe(select, { childList: true, subtree: true, attributes: true, attributeFilter: ["disabled", "label", "value"] });
    enhanced.set(select, { wrapper, trigger, menu, observer });
    rebuild();
  }

  function scan(root = document) {
    root.querySelectorAll?.("select").forEach(enhance);
  }

  document.addEventListener("click", event => {
    if (openMenu && !openMenu.wrapper.contains(event.target)) closeOpenMenu();
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeOpenMenu();
  });
  document.addEventListener("DOMContentLoaded", () => {
    scan();
    const observer = new MutationObserver(records => {
      for (const record of records) {
        record.addedNodes.forEach(node => {
          if (node.nodeType === 1) {
            if (node.matches?.("select")) enhance(node);
            scan(node);
          }
        });
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
  });
  if (document.readyState !== "loading") scan();
})();