(() => {
  "use strict";
  const enhanced = new WeakMap();
  let openMenu = null;
  const palettes = {
    white:{trigger:"#fff",menu:"#fff",text:"#172033",border:"#d8dce4",active:"#e8edf5",hover:"#edf1f7"},
    black:{trigger:"#171e2d",menu:"#111a2a",text:"#f4f6fa",border:"#46536b",active:"#30415d",hover:"#26354c"},
    gray:{trigger:"#292d36",menu:"#202631",text:"#f4f6fa",border:"#515d70",active:"#3b485e",hover:"#303d52"},
    sapphire:{trigger:"#142844",menu:"#0d1e34",text:"#f4f6fa",border:"#3e5b7d",active:"#294565",hover:"#203b59"},
    olive:{trigger:"#20291e",menu:"#151d14",text:"#f4f6fa",border:"#52624a",active:"#35472e",hover:"#2b3b25"},
    rosewood:{trigger:"#321b24",menu:"#24121a",text:"#f4f6fa",border:"#704252",active:"#4b2b38",hover:"#3d2330"}
  };
  function palette(){const theme=document.body?.dataset.dwTheme||document.documentElement.dataset.dwTheme||"white";return palettes[theme]||palettes.white;}
  function styleTheme(state){
    const c=palette();
    state.trigger.style.setProperty("background-color",c.trigger,"important");state.trigger.style.setProperty("color",c.text,"important");state.trigger.style.setProperty("border-color",c.border,"important");state.trigger.style.colorScheme=c===palettes.white?"light":"dark";
    state.menu.style.setProperty("background-color",c.menu,"important");state.menu.style.setProperty("color",c.text,"important");state.menu.style.setProperty("border-color",c.border,"important");
    state.menu.querySelectorAll('[role="option"]').forEach(item=>{item.style.setProperty("color",c.text,"important");item.style.setProperty("background-color",item.getAttribute("aria-selected")==="true"?c.active:"transparent","important");});
    state.menu.querySelectorAll(".dw365-select-group").forEach(item=>{item.style.color=c.text;});
  }
  function closeOpenMenu(returnFocus=false){
    if(!openMenu)return;
    const state=openMenu;
    state.menu.hidden=true;state.trigger.setAttribute("aria-expanded","false");state.wrapper.classList.remove("is-open");
    state.menu.style.position="";state.menu.style.left="";state.menu.style.width="";state.menu.style.right="";state.menu.style.top="";state.menu.style.bottom="";
    if(state.menu.parentElement!==state.wrapper)state.wrapper.append(state.menu);
    openMenu=null;
    if(returnFocus)state.trigger.focus({preventScroll:true});
  }
  function sync(state){
    const selected=state.select.selectedOptions?.[0];
    state.trigger.textContent=selected?(selected.label||selected.textContent):"Select…";
    state.trigger.disabled=state.select.disabled;
    state.trigger.setAttribute("aria-label",state.select.getAttribute("aria-label")||state.select.labels?.[0]?.textContent?.trim()||"Choose an option");
    state.menu.querySelectorAll('[role="option"]').forEach((item,i)=>item.setAttribute("aria-selected",String(i===state.select.selectedIndex)));
    styleTheme(state);
  }
  function rebuild(state){
    const select=state.select,menu=state.menu;
    const isGrid=select.classList.contains("dw365-select-grid");
    menu.classList.toggle("dw365-select-grid-menu",isGrid);
    menu.classList.toggle("dw365-select-book-menu",select.classList.contains("dw365-select-book"));
    menu.style.display=isGrid?"grid":"";
    menu.style.gridTemplateColumns=isGrid?"repeat(5,minmax(0,1fr))":"";
    menu.style.gap=isGrid?"4px":"";
    menu.replaceChildren();
    [...select.options].forEach((option,index)=>{
      if(option.parentElement?.tagName==="OPTGROUP"){
        const group=option.parentElement;
        if(group.options[0]===option){const heading=document.createElement("div");heading.className="dw365-select-group";heading.textContent=group.label;heading.setAttribute("aria-hidden","true");menu.append(heading);}
      }
      const item=document.createElement("button");
      item.type="button";item.className="dw365-select-option";item.setAttribute("role","option");
      if(isGrid){item.style.display="grid";item.style.placeItems="center";item.style.width="auto";item.style.minWidth="0";item.style.minHeight="40px";item.style.padding="6px 3px";item.style.textAlign="center";item.style.whiteSpace="nowrap";}
      item.textContent=option.label||option.textContent;
      item.disabled=option.disabled||(option.parentElement?.disabled??false);
      item.setAttribute("aria-selected",String(index===select.selectedIndex));
      item.addEventListener("click",event=>{
        event.stopPropagation();
        const changed=select.selectedIndex!==index;
        closeOpenMenu(true);
        if(changed){select.selectedIndex=index;select.dispatchEvent(new Event("input",{bubbles:true}));select.dispatchEvent(new Event("change",{bubbles:true}));}
        else {
          select.dispatchEvent(new CustomEvent("dw365:reselect",{bubbles:true}));
          sync(state);
        }
      });
      menu.append(item);
    });
    sync(state);
  }
  function openState(state){
    const {select,trigger,menu,wrapper}=state;
    if(select.disabled||!wrapper.isConnected)return false;
    if(openMenu?.trigger===trigger){closeOpenMenu();return false;}
    closeOpenMenu();rebuild(state);
    const rect=trigger.getBoundingClientRect(),below=window.innerHeight-rect.bottom,above=rect.top;
    menu.classList.toggle("dw365-select-up",below<Math.min(260,menu.scrollHeight||260)&&above>below);
    menu.hidden=false;trigger.setAttribute("aria-expanded","true");wrapper.classList.add("is-open");openMenu=state;
    menu.style.position="fixed";
    const gridMenu=menu.classList.contains("dw365-select-grid-menu");
    const menuWidth=gridMenu?Math.min(Math.max(0,window.innerWidth-24),Math.max(rect.width,320)):rect.width;
    const menuLeft=gridMenu?Math.max(12,Math.min(window.innerWidth-menuWidth-12,rect.left+(rect.width-menuWidth)/2)):rect.left;
    menu.style.left=menuLeft+"px";menu.style.width=menuWidth+"px";menu.style.right="auto";
    menu.style.top=menu.classList.contains("dw365-select-up")?"auto":(rect.bottom+5)+"px";
    menu.style.bottom=menu.classList.contains("dw365-select-up")?(window.innerHeight-rect.top+5)+"px":"auto";
    if(menu.parentElement!==document.body)document.body.append(menu);
    const selected=menu.querySelector('[aria-selected="true"]:not(:disabled)');
    (selected||menu.querySelector('[role="option"]:not(:disabled)'))?.focus({preventScroll:true});
    return true;
  }
  function enhance(select){
    if(enhanced.has(select)||select.multiple||Number(select.size)>1||select.closest(".dw365-select-enhanced"))return;
    const computed=getComputedStyle(select),wrapper=document.createElement("span");
    wrapper.className="dw365-select-enhanced";wrapper.style.display="flex";wrapper.style.flex=computed.flex;wrapper.style.width=select.parentElement?.tagName==="LABEL"?"100%":"auto";wrapper.style.minWidth="0";wrapper.style.maxWidth="100%";wrapper.style.boxSizing="border-box";
    const trigger=document.createElement("button");trigger.type="button";trigger.className="dw365-select-trigger";trigger.style.width="100%";trigger.style.height="38px";trigger.style.minHeight="38px";trigger.style.maxHeight="38px";trigger.style.flex="1 1 auto";trigger.style.boxSizing="border-box";trigger.setAttribute("aria-haspopup","listbox");trigger.setAttribute("aria-expanded","false");
    const menu=document.createElement("div");menu.className="dw365-select-menu";menu.id=select.id?select.id+"-menu":"dw365-select-menu-"+Math.random().toString(36).slice(2);menu.setAttribute("role","listbox");menu.hidden=true;trigger.setAttribute("aria-controls",menu.id);
    const parent=select.parentNode;parent.insertBefore(wrapper,select);wrapper.append(trigger,menu,select);select.classList.add("dw365-select-native");
    const state={select,wrapper,trigger,menu,observer:null};
    trigger.addEventListener("click",()=>openState(state));
    trigger.addEventListener("keydown",event=>{if(["ArrowDown","Enter"," "].includes(event.key)){event.preventDefault();openState(state);}});
    menu.addEventListener("keydown",event=>{
      const items=[...menu.querySelectorAll('[role="option"]:not(:disabled)')],current=items.indexOf(document.activeElement);
      if(event.key==="Escape"){event.preventDefault();closeOpenMenu(true);}
      else if(event.key==="ArrowDown"||event.key==="ArrowUp"){event.preventDefault();const next=event.key==="ArrowDown"?Math.min(items.length-1,current+1):Math.max(0,current-1);items[next]?.focus();}
      else if(event.key==="Home"||event.key==="End"){event.preventDefault();(event.key==="Home"?items[0]:items[items.length-1])?.focus();}
      else if(event.key==="Enter"&&current>=0){event.preventDefault();items[current]?.click();}
    });
    select.addEventListener("change",()=>sync(state));
    state.observer=new MutationObserver(()=>rebuild(state));
    state.observer.observe(select,{childList:true,subtree:true,attributes:true,attributeFilter:["disabled","label","value"]});
    enhanced.set(select,state);rebuild(state);
  }
  function scan(root=document){root.querySelectorAll?.("select").forEach(enhance);}
  window.DW365Selects={
    open(select){if(select&&!enhanced.has(select))enhance(select);const state=enhanced.get(select);if(!state)return false;return openState(state);},
    close(select){const state=enhanced.get(select);if(state&&openMenu===state)closeOpenMenu();},
    refresh(select){const state=enhanced.get(select);if(state){const keepOpen=openMenu===state;rebuild(state);if(keepOpen){state.menu.hidden=false;state.trigger.setAttribute("aria-expanded","true");state.wrapper.classList.add("is-open");const target=state.menu.querySelector('[aria-selected="true"]:not(:disabled)')||state.menu.querySelector('[role="option"]:not(:disabled)');target?.focus({preventScroll:true});}}}
  };
  document.addEventListener("click",event=>{if(openMenu&&!openMenu.wrapper.contains(event.target)&&!openMenu.menu.contains(event.target))closeOpenMenu();});
  document.addEventListener("keydown",event=>{if(event.key==="Escape")closeOpenMenu();});
  document.addEventListener("DOMContentLoaded",()=>{
    scan();
    const observer=new MutationObserver(records=>{for(const record of records)record.addedNodes.forEach(node=>{if(node.nodeType===1){if(node.matches?.("select"))enhance(node);scan(node);}});});
    observer.observe(document.body,{childList:true,subtree:true});
    const themeObserver=new MutationObserver(()=>{document.querySelectorAll(".dw365-select-enhanced").forEach(wrapper=>{const select=wrapper.querySelector("select"),state=select&&enhanced.get(select);if(state)styleTheme(state);});});
    themeObserver.observe(document.body,{attributes:true,attributeFilter:["data-dw-theme"]});
  });
  if(document.readyState!=="loading")scan();
})();