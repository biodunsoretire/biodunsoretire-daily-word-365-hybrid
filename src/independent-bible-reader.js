import { BOOKS } from "./data/programme-365.mjs";
import { renderChapter } from "./data/bible-reader-renderer.mjs";
import { clampPassage, makeChapterOptions, makeVerseOptions } from "./independent-bible-reader-core.mjs";

const screen = document.getElementById("screen-bible");
if (screen && !screen.dataset.independentReaderMounted) {
  screen.dataset.independentReaderMounted = "true";
  const legacy = document.getElementById("bible-reader");
  const panel = document.createElement("section");
  panel.id = "independent-bible-reader";
  panel.className = "panel independent-reader";
  panel.setAttribute("aria-label","Independent Bible Reader");
  screen.insertBefore(panel, legacy || screen.firstChild);
  if (legacy) { legacy.hidden = true; legacy.setAttribute("aria-hidden","true"); }

  const saved = (() => { try { return JSON.parse(localStorage.getItem("dw365-independent-reader-passage") || "{}"); } catch { return {}; } })();
  const state = { book:BOOKS.some(row=>row[3]===saved.book)?saved.book:"GEN", chapter:Number(saved.chapter)||1, verse:Number(saved.verse)||1, layout:saved.layout==="paragraph"?"paragraph":"verse", rows:[], request:0, audioPaused:false };
  const el = (tag,attrs={},text="") => { const node=document.createElement(tag); Object.entries(attrs).forEach(([key,value])=>{if(key==="className")node.className=value;else node.setAttribute(key,value);}); if(text)node.textContent=text; return node; };
  const heading = el("header",{className:"independent-reader-heading"});
  heading.append(el("p",{className:"independent-reader-kicker"},"DAILY WORD 365 · NEW READER"),el("h2",{},"Bible Reader"),el("p",{className:"small"},"Independent reader engine · original Reader preserved as fallback."));
  const nav = el("div",{className:"independent-reader-nav"});
  const bookLabel=el("label",{},"Book"), book=el("select",{"aria-label":"Book"});
  BOOKS.forEach(row=>book.add(new Option(row[1],row[3])));
  const chapterLabel=el("label",{},"Chapter"), chapter=el("select",{"aria-label":"Chapter"});
  const verseLabel=el("label",{},"Verse"), verse=el("select",{"aria-label":"Verse"});
  bookLabel.append(book); chapterLabel.append(chapter); verseLabel.append(verse); nav.append(bookLabel,chapterLabel,verseLabel);
  const controls=el("div",{className:"independent-reader-controls"});
  const layoutLabel=el("label",{},"Text layout"), layout=el("select",{"aria-label":"Text layout"});
  layout.add(new Option("Verse by verse","verse")); layout.add(new Option("Paragraphs","paragraph")); layoutLabel.append(layout);
  const previous=el("button",{type:"button",className:"secondary"},"Previous chapter");
  const next=el("button",{type:"button",className:"secondary"},"Next chapter");
  controls.append(layoutLabel,previous,next);
  const preferences=el("details",{className:"independent-reader-preferences"});
  preferences.append(el("summary",{},"Display settings"));
  const preferenceGrid=el("div",{className:"independent-reader-preference-grid"});
  const globalSize=document.getElementById("dw-font-size"),globalFont=document.getElementById("dw-font-type"),globalTheme=document.getElementById("dw-theme"),globalAwake=document.getElementById("dw-screen-awake");
  const preferenceField=(labelText,id,control)=>{const wrap=el("label",{},labelText);control.id=id;wrap.append(control);return wrap;};
  const sizeInput=el("input",{type:"range",min:"84",max:"155",step:"1","aria-label":"Scripture text size"});
  const fontSelect=el("select",{"aria-label":"Font type"}),themeSelect=el("select",{"aria-label":"App theme"}),awakeInput=el("input",{type:"checkbox"});
  const copyOptions=(source,target)=>{if(source)[...source.options].forEach(option=>target.add(new Option(option.textContent,option.value)));};
  copyOptions(globalFont,fontSelect);copyOptions(globalTheme,themeSelect);
  preferenceGrid.append(preferenceField("Text size","independent-reader-font-size",sizeInput),preferenceField("Font type","independent-reader-font-type",fontSelect),preferenceField("App theme","independent-reader-theme",themeSelect),preferenceField("Keep screen awake","independent-reader-screen-awake",awakeInput));
  preferences.append(preferenceGrid);
  const syncPreferences=()=>{if(globalSize)sizeInput.value=globalSize.value;if(globalFont)fontSelect.value=globalFont.value;if(globalTheme)themeSelect.value=globalTheme.value;if(globalAwake)awakeInput.checked=globalAwake.checked;};
  const forward=(source,target,eventName)=>{if(source){source.value=target.value;source.dispatchEvent(new Event(eventName,{bubbles:true}));}};
  sizeInput.addEventListener("input",()=>forward(globalSize,sizeInput,"input"));
  fontSelect.addEventListener("change",()=>forward(globalFont,fontSelect,"change"));
  themeSelect.addEventListener("change",()=>forward(globalTheme,themeSelect,"change"));
  awakeInput.addEventListener("change",()=>{if(globalAwake){globalAwake.checked=awakeInput.checked;globalAwake.dispatchEvent(new Event("change",{bubbles:true}));}});
  [globalSize,globalFont,globalTheme,globalAwake].filter(Boolean).forEach(control=>control.addEventListener("input",syncPreferences));
  [globalFont,globalTheme,globalAwake].filter(Boolean).forEach(control=>control.addEventListener("change",syncPreferences));
  syncPreferences();
  const audio=el("div",{className:"independent-reader-audio"});
  const readVerse=el("button",{type:"button"},"Read verse"), readChapter=el("button",{type:"button",className:"secondary"},"Read chapter"), readContinuous=el("button",{type:"button",className:"secondary"},"Continuous"), pause=el("button",{type:"button",className:"secondary"},"Pause"), stop=el("button",{type:"button",className:"secondary"},"Stop");
  audio.append(readVerse,readChapter,readContinuous,pause,stop);
  const status=el("p",{className:"status",role:"status","aria-live":"polite"},"Preparing the independent Reader…");
  const verses=el("div",{className:"independent-reader-verses","aria-live":"polite"});
  panel.append(heading,nav,controls,preferences,audio,status,verses);

  const bookRow=()=>BOOKS.find(row=>row[3]===state.book)||BOOKS[0];
  const persist=()=>{try{localStorage.setItem("dw365-independent-reader-passage",JSON.stringify({book:state.book,chapter:state.chapter,verse:state.verse,layout:state.layout}));}catch{}};
  const setStatus=message=>{status.textContent=message;};
  const updateSelectors=(count=1)=>{
    const row=bookRow();
    chapter.replaceChildren(...makeChapterOptions(row[3]).map(n=>new Option(String(n),String(n))));
    chapter.value=String(state.chapter);
    verse.replaceChildren(...makeVerseOptions(count).map(n=>new Option(String(n),String(n))));
    verse.value=String(state.verse);
    book.value=state.book;
  };
  async function openPassage(bookId=state.book,chapterNo=state.chapter,verseNo=state.verse){
    const row=BOOKS.find(item=>item[3]===bookId)||BOOKS[0];
    state.book=row[3]; state.chapter=Math.max(1,Math.min(row[2],Number(chapterNo)||1));
    const token=++state.request;
    updateSelectors(1); setStatus("Loading "+row[1]+" "+state.chapter+"…");
    try{
      const provider=window.DailyWordHybridReader;
      if(!provider?.getChapterVerses)throw new Error("The shared offline Bible data service is not ready.");
      const loaded=await provider.getChapterVerses(row[1],state.chapter);
      if(token!==state.request)return;
      state.rows=loaded.filter(item=>Number(item.verse)>0);
      const count=Math.max(1,...state.rows.map(item=>Number(item.verse)||0));
      state.verse=clampPassage(state.book,state.chapter,verseNo,count).verse;
      updateSelectors(count);
      let referenceMap=null;
      if(state.layout==="paragraph"&&!state.rows.some((item,index)=>index>0&&item.paragraphStart===true)){
        try{const loader=await import("./data/paragraph-reference-loader.mjs");referenceMap=await loader.loadBsbParagraphMap();}catch{}
      }
      if(token!==state.request)return;
      renderChapter(verses,state.rows,item=>{
        const node=el(state.layout==="paragraph"?"span":"p",{className:"independent-verse",id:"independent-verse-"+item.verse});
        node.append(el("sup",{className:"independent-verse-number"},String(item.verse)),document.createTextNode(" "+item.text));
        if(Number(item.verse)===state.verse)node.classList.add("is-selected");
        return node;
      },state.layout,referenceMap?{referenceMap,targetContext:{book:state.book,chapter:state.chapter}}:{});
      verses.querySelectorAll(".independent-verse").forEach(node=>node.addEventListener("click",()=>selectVerse(Number(node.id.split("-").at(-1)))));
      verses.querySelector("#independent-verse-"+state.verse)?.scrollIntoView({block:"center",behavior:"auto"});
      setStatus(row[1]+" "+state.chapter+":"+state.verse+" · KJV · offline");
      persist();
    }catch(error){if(token===state.request){verses.replaceChildren();setStatus("Reader could not open this passage: "+(error?.message||"unknown error"));}}
  }
  function selectVerse(number){
    const count=Math.max(1,...state.rows.map(item=>Number(item.verse)||0));
    state.verse=clampPassage(state.book,state.chapter,number,count).verse;
    verse.value=String(state.verse);
    verses.querySelectorAll(".independent-verse").forEach(node=>node.classList.toggle("is-selected",node.id==="independent-verse-"+state.verse));
    verses.querySelector("#independent-verse-"+state.verse)?.scrollIntoView({block:"center",behavior:"smooth"});
    persist();
  }
  async function startAudio(mode){
    const service=window.Capacitor?.Plugins?.DailyWordTts;
    if(!service?.start){setStatus("Native background audio is unavailable in this build.");return;}
    const row=bookRow();
    let chapters=[{chapter:state.chapter,rows:state.rows}];
    if(mode==="continuous"){
      for(let i=1;i<4&&chapters.reduce((sum,item)=>sum+item.rows.length,0)<100;i++){
        const nextChapter=state.chapter+i;if(nextChapter>row[2])break;
        const rows=await window.DailyWordHybridReader.getChapterVerses(row[1],nextChapter);
        chapters.push({chapter:nextChapter,rows});
      }
    }
    const queue=chapters.flatMap(item=>item.rows.map(verseRow=>({book:row[1],chapter:item.chapter,verse:Number(verseRow.verse),text:verseRow.text,label:row[1]+" "+item.chapter+":"+verseRow.verse})));
    const selected=mode==="verse"?queue.filter(item=>item.chapter===state.chapter&&item.verse===state.verse):queue;
    try{await service.start({queue,rate:1,voice:"",language:"en-US",repeat:false,title:"Daily Word 365 · Bible Reader",context:"reader-independent",refillEnabled:false});state.audioPaused=false;setStatus(mode==="verse"?"Reading selected verse.":mode==="continuous"?"Continuous reading started.":"Reading chapter.");}
    catch(error){setStatus("Audio could not start: "+(error?.message||"unknown error"));}
  }
  book.addEventListener("change",()=>openPassage(book.value,1,1));
  chapter.addEventListener("change",()=>openPassage(state.book,chapter.value,1));
  verse.addEventListener("change",()=>selectVerse(Number(verse.value)));
  layout.addEventListener("change",()=>{state.layout=layout.value;openPassage(state.book,state.chapter,state.verse);});
  previous.addEventListener("click",()=>openPassage(state.book,Math.max(1,state.chapter-1),1));
  next.addEventListener("click",()=>openPassage(state.book,Math.min(bookRow()[2],state.chapter+1),1));
  readVerse.addEventListener("click",()=>startAudio("verse"));
  readChapter.addEventListener("click",()=>startAudio("chapter"));
  readContinuous.addEventListener("click",()=>startAudio("continuous"));
  pause.addEventListener("click",async()=>{const service=window.Capacitor?.Plugins?.DailyWordTts;if(!service)return;try{if(state.audioPaused){await service.resume();pause.textContent="Pause";}else{await service.pause();pause.textContent="Resume";}state.audioPaused=!state.audioPaused;}catch(error){setStatus("Audio control failed: "+(error?.message||"unknown error"));}});
  stop.addEventListener("click",async()=>{try{await window.Capacitor?.Plugins?.DailyWordTts?.stop?.();}catch{}state.audioPaused=false;pause.textContent="Pause";setStatus("Bible audio stopped.");});
  window.addEventListener("dw365:screen-shown",event=>{if(event.detail?.screen==="bible"&&!state.rows.length)openPassage();});
  layout.value=state.layout;
  openPassage();
}
