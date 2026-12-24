import { BOOKS } from "./data/programme-365.mjs";
import { renderChapter } from "./data/bible-reader-renderer.mjs";
import { clampPassage, makeVerseOptions } from "./independent-bible-reader-core.mjs";
import {
  getTranslationOptions, getReaderBooks, getChapterNumbers, getChapterVerses,
  getTranslationNotice, getTranslationAudioPolicy
} from "./translation-service.mjs";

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
  const options = getTranslationOptions();
  const savedTranslation = options.some(item=>item.id===saved.translation&&item.selectable)?saved.translation:"KJV";
  const state = { translation:savedTranslation, book:saved.book||"GEN", chapter:Number(saved.chapter)||1, verse:Number(saved.verse)||1, layout:saved.layout==="paragraph"?"paragraph":"verse", rows:[], request:0, audioPaused:false, chapters:[], availableBooks:[] };
  const el = (tag,attrs={},text="") => { const node=document.createElement(tag); Object.entries(attrs).forEach(([key,value])=>{if(key==="className")node.className=value;else node.setAttribute(key,value);}); if(text)node.textContent=text; return node; };
  const heading = el("header",{className:"independent-reader-heading"});
  heading.append(el("p",{className:"independent-reader-kicker"},"DAILY WORD 365 · NEW READER"),el("h2",{},"Bible Reader"),el("p",{className:"small"},"Independent reader engine · original Reader preserved as fallback."));
  const nav = el("div",{className:"independent-reader-nav"});
  const translationLabel=el("label",{},"Translation"),translation=el("select",{"aria-label":"Bible translation"});
  options.forEach(item=>{
    const option=new Option(item.name+" · "+item.id,item.id);
    option.disabled=!item.selectable;
    if(!item.selectable)option.textContent+=" (not yet cleared)";
    translation.add(option);
  });
  translation.value=state.translation;
  const bookLabel=el("label",{},"Book"), book=el("select",{"aria-label":"Book"});
  const chapterLabel=el("label",{},"Chapter"), chapter=el("select",{"aria-label":"Chapter"});
  const verseLabel=el("label",{},"Verse"), verse=el("select",{"aria-label":"Verse"});
  translationLabel.append(translation);bookLabel.append(book);chapterLabel.append(chapter);verseLabel.append(verse);
  nav.append(translationLabel,bookLabel,chapterLabel,verseLabel);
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

  const bookRow=()=>state.availableBooks.find(row=>row[3]===state.book)||state.availableBooks[0]||null;
  const persist=()=>{try{localStorage.setItem("dw365-independent-reader-passage",JSON.stringify({translation:state.translation,book:state.book,chapter:state.chapter,verse:state.verse,layout:state.layout}));}catch{}};
  const setStatus=message=>{status.textContent=message;};
  function updateBookOptions(){
    state.availableBooks=getReaderBooks(state.translation,BOOKS);
    book.replaceChildren(...state.availableBooks.map(row=>new Option(row[1],row[3])));
    if(!state.availableBooks.some(row=>row[3]===state.book))state.book=state.availableBooks[0]?.[3]||"GEN";
    book.value=state.book;
  }
  function updateSelectors(count=1){
    const row=bookRow();
    chapter.replaceChildren(...state.chapters.map(number=>new Option(String(number),String(number))));
    chapter.value=String(state.chapter);
    verse.replaceChildren(...makeVerseOptions(count).map(number=>new Option(String(number),String(number))));
    verse.value=String(state.verse);
    book.value=row?.[3]||"";
  }
  async function openPassage(bookId=state.book,chapterNo=state.chapter,verseNo=state.verse){
    const row=state.availableBooks.find(item=>item[3]===bookId)||bookRow();
    if(!row){setStatus("This translation has no available books in the current installation.");return;}
    state.book=row[3];
    const token=++state.request;
    setStatus("Loading "+row[1]+" in "+state.translation+"…");
    try{
      state.chapters=await getChapterNumbers(state.translation,row[3],row[2]);
      if(!state.chapters.length)throw new Error("No chapters are available for this book in the selected edition.");
      state.chapter=state.chapters.includes(Number(chapterNo))?Number(chapterNo):state.chapters[0];
      chapter.replaceChildren(...state.chapters.map(number=>new Option(String(number),String(number))));
      chapter.value=String(state.chapter);
      book.value=state.book;
      const loaded=await getChapterVerses(state.translation,row[3],state.chapter);
      if(token!==state.request)return;
      state.rows=loaded.filter(item=>Number(item.verse)>0);
      const count=Math.max(1,...state.rows.map(item=>Number(item.verseEnd||item.verse)||0));
      const requested=clampPassage(state.book,state.chapter,verseNo,count).verse;
      const matching=state.rows.find(item=>requested>=Number(item.verse)&&requested<=Number(item.verseEnd||item.verse));
      state.verse=matching?Number(matching.verse):requested;
      updateSelectors(count);
      let referenceMap=null;
      if(state.layout==="paragraph"&&state.translation!=="LXXEXT"&&!state.rows.some((item,index)=>index>0&&item.paragraphStart===true)){
        try{const loader=await import("./data/paragraph-reference-loader.mjs");referenceMap=await loader.loadBsbParagraphMap();}catch{}
      }
      if(token!==state.request)return;
      renderChapter(verses,state.rows,item=>{
        const node=el(state.layout==="paragraph"?"span":"p",{className:"independent-verse",id:"independent-verse-"+item.verse});
        node.append(el("sup",{className:"independent-verse-number"},item.verseLabel||String(item.verse)),document.createTextNode(" "+item.text));
        if(Number(item.verse)===state.verse)node.classList.add("is-selected");
        return node;
      },state.layout,referenceMap?{referenceMap,targetContext:{book:state.book,chapter:state.chapter}}:{});
      verses.querySelectorAll(".independent-verse").forEach(node=>node.addEventListener("click",()=>selectVerse(Number(node.id.split("-").at(-1)))));
      verses.querySelector("#independent-verse-"+state.verse)?.scrollIntoView({block:"center",behavior:"auto"});
      const info=options.find(item=>item.id===state.translation);
      const notice=await getTranslationNotice(state.translation);
      if(token!==state.request)return;
      setStatus(row[1]+" "+state.chapter+":"+state.verse+" · "+info.name+" · "+notice);
      persist();
    }catch(error){if(token===state.request){verses.replaceChildren();setStatus("Reader could not open this passage: "+(error?.message||"unknown error"));}}
  }
  function selectVerse(number){
    const matching=state.rows.find(item=>number>=Number(item.verse)&&number<=Number(item.verseEnd||item.verse));
    state.verse=matching?Number(matching.verse):Math.max(1,Number(number)||1);
    verse.value=String(number);
    verses.querySelectorAll(".independent-verse").forEach(node=>node.classList.toggle("is-selected",node.id==="independent-verse-"+state.verse));
    verses.querySelector("#independent-verse-"+state.verse)?.scrollIntoView({block:"center",behavior:"smooth"});
    persist();
  }
  async function startAudio(mode){
    const policy=getTranslationAudioPolicy(state.translation);
    if(!policy.allowed){setStatus(policy.reason);return;}
    const service=window.Capacitor?.Plugins?.DailyWordTts;
    if(!service?.start){setStatus("Native background audio is unavailable in this build.");return;}
    const row=bookRow();
    let chapters=[{chapter:state.chapter,rows:state.rows}];
    if(mode==="continuous"){
      for(let i=1;i<4&&chapters.reduce((sum,item)=>sum+item.rows.length,0)<100;i++){
        const nextChapter=state.chapters[state.chapters.indexOf(state.chapter)+i];
        if(!nextChapter)break;
        const rows=await getChapterVerses(state.translation,row[3],nextChapter);
        chapters.push({chapter:nextChapter,rows});
      }
    }
    const queue=chapters.flatMap(item=>item.rows.map(verseRow=>({book:row[1],chapter:item.chapter,verse:Number(verseRow.verse),text:verseRow.text,label:row[1]+" "+item.chapter+":"+verseRow.verse})));
    const selected=mode==="verse"?queue.filter(item=>item.chapter===state.chapter&&item.verse===state.verse):queue;
    if(!selected.length){setStatus("No readable verses are available for audio in this passage.");return;}
    try{await service.start({queue:selected,rate:1,voice:"",language:"en-US",repeat:false,title:"Daily Word 365 · "+options.find(item=>item.id===state.translation).name,context:"reader-independent",refillEnabled:false});state.audioPaused=false;setStatus(mode==="verse"?"Reading selected verse.":mode==="continuous"?"Continuous reading started.":"Reading chapter.");}
    catch(error){setStatus("Audio could not start: "+(error?.message||"unknown error"));}
  }
  translation.addEventListener("change",()=>{
    state.translation=translation.value;
    updateBookOptions();
    state.chapter=1;state.verse=1;
    openPassage(state.book,1,1);
  });
  book.addEventListener("change",()=>openPassage(book.value,1,1));
  chapter.addEventListener("change",()=>openPassage(state.book,chapter.value,1));
  verse.addEventListener("change",()=>selectVerse(Number(verse.value)));
  layout.addEventListener("change",()=>{state.layout=layout.value;openPassage(state.book,state.chapter,state.verse);});
  previous.addEventListener("click",()=>{const index=state.chapters.indexOf(state.chapter);openPassage(state.book,state.chapters[Math.max(0,index-1)]||state.chapter,1);});
  next.addEventListener("click",()=>{const index=state.chapters.indexOf(state.chapter);openPassage(state.book,state.chapters[Math.min(state.chapters.length-1,index+1)]||state.chapter,1);});
  readVerse.addEventListener("click",()=>startAudio("verse"));
  readChapter.addEventListener("click",()=>startAudio("chapter"));
  readContinuous.addEventListener("click",()=>startAudio("continuous"));
  pause.addEventListener("click",async()=>{const service=window.Capacitor?.Plugins?.DailyWordTts;if(!service)return;try{if(state.audioPaused){await service.resume();pause.textContent="Pause";}else{await service.pause();pause.textContent="Resume";}state.audioPaused=!state.audioPaused;}catch(error){setStatus("Audio control failed: "+(error?.message||"unknown error"));}});
  stop.addEventListener("click",async()=>{try{await window.Capacitor?.Plugins?.DailyWordTts?.stop?.();}catch{}state.audioPaused=false;pause.textContent="Pause";setStatus("Bible audio stopped.");});
  window.addEventListener("dw365:screen-shown",event=>{if(event.detail?.screen==="bible"&&!state.rows.length)openPassage();});
  layout.value=state.layout;
  updateBookOptions();
  translation.value=state.translation;
  openPassage();
}
