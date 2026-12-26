(() => {
  "use strict";
  const byId = id => document.getElementById(id);
  const panel = byId("bible-reader");
  if (!panel || panel.dataset.readerV2Built === "true") return;
  const ids = ["reader-sticky-stack","reader-reference-input","reader-reference-go","reader-reference-voice","bible-edition","reader-range-start","reader-range-end","reader-copy-verse","reader-highlight-verse","reader-remove-highlight","reader-compare-verse","reader-search-scope","reader-search-input","reader-search-button","reader-search-close","reader-search-results","reader-compare-box","reader-audio-status","bible-reader-status","bible-verses"];
  const nodes = Object.fromEntries(ids.map(id => [id,byId(id)]));
  nodes["reader-quick-navigation"] = panel.querySelector(".reader-quick-navigation");
  if (ids.some(id => !nodes[id])) return;
  const heading = panel.querySelector(":scope > h2");
  const intro = panel.querySelector(":scope > p");
  const oldActions = [...panel.querySelectorAll(":scope > .reader-actions")];
  const studyActions = oldActions.find(el => el.querySelector("#reader-copy-verse"));
  const search = panel.querySelector("#reader-search-scope")?.closest(".reader-search");
  const edition = nodes["bible-edition"].closest(".reader-edition");
  if (!heading || !intro || !studyActions || !search || !edition) return;

  panel.classList.add("reader-v2-shell");
  const shell = document.createElement("div");
  shell.className = "reader-v2-content";
  const header = document.createElement("header");
  header.className = "reader-v2-header";
  const title = document.createElement("div");
  const kicker = document.createElement("p"); kicker.className = "reader-v2-kicker"; kicker.textContent = "DAILY WORD 365 · SCRIPTURE";
  heading.textContent = "Bible Reader";
  title.append(kicker,heading,intro);
  const live = document.createElement("span"); live.className = "reader-v2-live"; live.textContent = "OFFLINE READY";
  header.append(title,live);

  const navigation = document.createElement("section"); navigation.className = "reader-v2-navigation"; navigation.setAttribute("aria-label","Passage navigation and audio");
  navigation.append(nodes["reader-sticky-stack"]);

  const reference = document.createElement("details"); reference.className = "reader-v2-reference";
  const referenceSummary = document.createElement("summary"); referenceSummary.textContent = "Open a passage by reference";
  reference.append(referenceSummary,nodes["reader-quick-navigation"]);

  const editionRow = document.createElement("div"); editionRow.className = "reader-v2-edition-row";
  edition.classList.add("reader-v2-translation");
  const layoutWrap = document.createElement("div"); layoutWrap.className = "reader-v2-layout";
  const layoutLabel = document.createElement("label"); layoutLabel.htmlFor = "reader-layout-toggle"; layoutLabel.textContent = "Text layout";
  const layoutSelect = document.createElement("select"); layoutSelect.id = "reader-layout-toggle"; layoutSelect.setAttribute("aria-label","Choose verse or paragraph layout");
  [["verse","Verse by verse"],["paragraph","Paragraphs"]].forEach(([value,label])=>{const option=document.createElement("option");option.value=value;option.textContent=label;layoutSelect.append(option);});
  layoutWrap.append(layoutLabel,layoutSelect);
  editionRow.append(edition,layoutWrap);

  const preferences = document.createElement("details"); preferences.className = "reader-v2-preferences";
  const preferencesSummary = document.createElement("summary"); preferencesSummary.textContent = "Display settings";
  const preferencesGrid = document.createElement("div"); preferencesGrid.className = "reader-v2-preferences-grid";
  const makeField = (labelText,id,control) => { const wrap=document.createElement("div"); wrap.className="reader-v2-preference-field"; const label=document.createElement("label"); label.htmlFor=id; label.textContent=labelText; control.id=id; wrap.append(label,control); return wrap; };
  const sizeInput = document.createElement("input"); sizeInput.type="range"; sizeInput.min="84"; sizeInput.max="155"; sizeInput.step="1"; sizeInput.setAttribute("aria-label","Scripture text size");
  const sizeValue = document.createElement("output"); sizeValue.className="reader-v2-size-value";
  const sizeField = makeField("Text size","reader-font-size",sizeInput); sizeField.append(sizeValue);
  const fontSelect = document.createElement("select");
  const themeSelect = document.createElement("select");
  const copyOptions = (source,target) => { if(source) [...source.options].forEach(item=>{const option=document.createElement("option");option.value=item.value;option.textContent=item.textContent;target.append(option);}); };
  copyOptions(byId("dw-font-type"),fontSelect); copyOptions(byId("dw-theme"),themeSelect);
  const awakeLabel = document.createElement("label"); awakeLabel.className="reader-v2-awake"; awakeLabel.htmlFor="reader-screen-awake"; awakeLabel.textContent="Keep screen awake while studying";
  const awakeInput = document.createElement("input"); awakeInput.type="checkbox"; awakeInput.id="reader-screen-awake";
  const awakeField = document.createElement("div"); awakeField.className="reader-v2-awake-field"; awakeField.append(awakeInput,awakeLabel);
  preferencesGrid.append(sizeField,makeField("Font type","reader-font-type",fontSelect),makeField("App theme","reader-theme",themeSelect),awakeField);
  preferences.append(preferencesSummary,preferencesGrid);

  const tools = document.createElement("details"); tools.className = "reader-v2-tools";
  const toolsSummary = document.createElement("summary"); toolsSummary.textContent = "Study actions · copy, highlight and compare";
  tools.append(toolsSummary,studyActions);

  const searchDetails = document.createElement("details"); searchDetails.className = "reader-v2-search";
  const searchSummary = document.createElement("summary"); searchSummary.textContent = "Search the Bible";
  searchDetails.append(searchSummary,search);

  const note = document.createElement("p"); note.className = "reader-v2-footer-note"; note.textContent = "Your reading preferences are shared with the rest of Daily Word 365.";
  shell.append(header,navigation,reference,editionRow,preferences,tools,searchDetails,nodes["reader-compare-box"],nodes["reader-audio-status"],nodes["bible-reader-status"],nodes["bible-verses"],note);
  panel.replaceChildren(shell);
  panel.dataset.readerV2Built = "true";

  const globalLayout = byId("dw-scripture-layout");
  const globalSize = byId("dw-font-size"), globalFont = byId("dw-font-type"), globalTheme = byId("dw-theme"), globalAwake = byId("dw-screen-awake");
  const syncPreferences = () => {
    if(globalSize){sizeInput.value=globalSize.value;sizeValue.textContent=Math.round(Number(globalSize.value)/1.04*100)+"%";}
    if(globalFont)fontSelect.value=globalFont.value;
    if(globalTheme)themeSelect.value=globalTheme.value;
    if(globalAwake)awakeInput.checked=globalAwake.checked;
  };
  const forward = (source,target,eventName) => {
    if(!source||!target)return;
    source.value=target.value;
    source.dispatchEvent(new Event(eventName,{bubbles:true}));
  };
  sizeInput.addEventListener("input",()=>{forward(globalSize,sizeInput,"input");sizeValue.textContent=Math.round(Number(sizeInput.value)/1.04*100)+"%";});
  fontSelect.addEventListener("change",()=>forward(globalFont,fontSelect,"change"));
  themeSelect.addEventListener("change",()=>forward(globalTheme,themeSelect,"change"));
  awakeInput.addEventListener("change",()=>{if(globalAwake){globalAwake.checked=awakeInput.checked;globalAwake.dispatchEvent(new Event("change",{bubbles:true}));}});
  [globalSize,globalFont,globalTheme,globalAwake].filter(Boolean).forEach(el=>el.addEventListener("input",syncPreferences));
  [globalFont,globalTheme,globalAwake].filter(Boolean).forEach(el=>el.addEventListener("change",syncPreferences));
  syncPreferences();
  const current = () => globalLayout?.value === "paragraph" ? "paragraph" : (document.documentElement.dataset.dwScriptureLayout === "paragraph" ? "paragraph" : "verse");
  layoutSelect.value = current();
  layoutSelect.addEventListener("change", () => {
    if (globalLayout) {
      globalLayout.value = layoutSelect.value;
      globalLayout.dispatchEvent(new Event("change",{bubbles:true}));
    } else {
      document.documentElement.dataset.dwScriptureLayout = layoutSelect.value;
      document.body.classList.toggle("dw365-paragraph-layout",layoutSelect.value==="paragraph");
      window.dispatchEvent(new CustomEvent("dw365:scripture-layout-change",{detail:{layout:layoutSelect.value}}));
    }
  });
  window.addEventListener("dw365:scripture-layout-change",event=>{
    const value = event.detail?.layout === "paragraph" ? "paragraph" : "verse";
    if (layoutSelect.value !== value) layoutSelect.value = value;
  });
  const audioStatus = nodes["reader-audio-status"];
  const observer = new MutationObserver(() => {
    const text = audioStatus.textContent || "";
    live.textContent = /playing|reading|paused/i.test(text) ? "AUDIO ACTIVE" : "OFFLINE READY";
    live.setAttribute("aria-label",text);
  });
  observer.observe(audioStatus,{childList:true,subtree:true,characterData:true});
})();
