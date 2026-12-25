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
  const plainText = value => { const node=document.createElement("div");node.innerHTML=String(value||"");return node.textContent||node.innerText||""; };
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
  const audioDetails=el("details",{className:"independent-reader-category"});
  audioDetails.append(el("summary",{},"Audio controls"));
  audioDetails.append(audio);
  const status=el("p",{className:"status",role:"status","aria-live":"polite"},"Preparing the independent Reader…");
  const verses=el("div",{className:"independent-reader-verses","aria-live":"polite"});
  const verseActions=el("details",{className:"independent-reader-category"});
  verseActions.append(el("summary",{},"Verse actions · copy, highlight and compare"));
  const rangeGrid=el("div",{className:"independent-reader-range"});
  const rangeStart=el("input",{type:"number",min:"1",value:"1","aria-label":"First verse"});
  const rangeEnd=el("input",{type:"number",min:"1",value:"1","aria-label":"Last verse"});
  const rangeStartLabel=el("label",{},"From verse"),rangeEndLabel=el("label",{},"To verse");
  rangeStartLabel.append(rangeStart);rangeEndLabel.append(rangeEnd);rangeGrid.append(rangeStartLabel,rangeEndLabel);
  const actionButtons=el("div",{className:"independent-reader-action-buttons"});
  const copyRange=el("button",{type:"button",className:"secondary"},"Copy range");
  const highlightRange=el("button",{type:"button",className:"secondary"},"Highlight range");
  const compareVerse=el("button",{type:"button",className:"secondary"},"Compare verse");
  const compareChoices=options.filter(item=>item.selectable);
  const compareEditionA=el("select",{"aria-label":"First translation to compare"});
  const compareEditionB=el("select",{"aria-label":"Second translation to compare"});
  compareChoices.forEach(item=>{compareEditionA.add(new Option(item.name+" · "+item.id,item.id));compareEditionB.add(new Option(item.name+" · "+item.id,item.id));});
  const compareLabelA=el("label",{},"First edition"),compareLabelB=el("label",{},"Second edition");
  compareLabelA.append(compareEditionA);compareLabelB.append(compareEditionB);
  compareEditionA.value=state.translation;
  compareEditionB.value=compareChoices.find(item=>item.id!==state.translation)?.id||state.translation;
  actionButtons.append(copyRange,highlightRange,compareVerse,compareLabelA,compareLabelB);
  const compareResults=el("div",{className:"independent-reader-compare", "aria-live":"polite"});
  verseActions.append(rangeGrid,actionButtons,compareResults);

  const searchDetails=el("details",{className:"independent-reader-category"});
  searchDetails.append(el("summary",{},"Search the Bible"));
  const searchControls=el("div",{className:"independent-reader-search-controls"});
  const searchScope=el("select",{"aria-label":"Search category"});
  [["bible","Entire available Bible"],["chapter","Current chapter"],["book","Current book"],["old-testament","Old Testament"],["new-testament","New Testament"],["pentateuch","Pentateuch"],["prophets","Prophets"],["writings","Writings"],["gospel-acts","Gospel & Acts"],["pauline-epistles","Pauline Epistles"],["general-epistles","General Epistles"]].forEach(([value,label])=>searchScope.add(new Option(label,value)));
  const searchInput=el("input",{type:"search",placeholder:"Find a word or phrase","aria-label":"Search Bible text"});
  const searchButton=el("button",{type:"button",className:"secondary"},"Search");
  const searchClose=el("button",{type:"button",className:"secondary"},"Close search");
  searchControls.append(searchScope,searchInput,searchButton,searchClose);
  const searchResults=el("div",{className:"independent-reader-search-results","aria-live":"polite"});
  searchDetails.append(searchControls,searchResults);

  const strongDialog=el("div",{className:"independent-strong-dialog",role:"dialog","aria-modal":"true","aria-label":"Strong's Hebrew and Greek lexicon"});
  const strongCard=el("section",{className:"independent-strong-card"});
  const strongHead=el("div",{className:"independent-strong-head"});
  const strongTitle=el("strong",{},"Strong's Lexicon");
  const strongClose=el("button",{type:"button",className:"secondary"},"Close");
  const strongBody=el("div",{className:"independent-strong-body"},"Select a Strong's number to look up its Hebrew or Greek entry.");
  strongHead.append(strongTitle,strongClose);strongCard.append(strongHead,strongBody);strongDialog.append(strongCard);strongDialog.hidden=true;
  panel.append(heading,nav,controls,preferences,verseActions,searchDetails,audioDetails,status,verses,strongDialog);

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
  let strongWorker=null,strongRequest=0;
  const strongPending=new Map();
  function lookupStrong(code){
    return new Promise((resolve,reject)=>{
      try{
        if(!strongWorker){
          strongWorker=new Worker("./strongs-lexicon-worker.js");
          strongWorker.onmessage=event=>{
            const data=event.data||{},pending=strongPending.get(data.id);
            if(!pending)return;
            strongPending.delete(data.id);
            if(data.error)pending.reject(new Error(data.error));else pending.resolve(data.entry||null);
          };
          strongWorker.onerror=()=>{
            for(const pending of strongPending.values())pending.reject(new Error("The Strong's lookup worker failed."));
            strongPending.clear();strongWorker.terminate();strongWorker=null;
          };
        }
        const id=++strongRequest;strongPending.set(id,{resolve,reject});strongWorker.postMessage({id,code});
      }catch(error){reject(error);}
    });
  }
  async function openStrongEntry(code){
    strongDialog.hidden=false;strongTitle.textContent="Strong's Lexicon · "+code;strongBody.textContent="Looking up the offline Hebrew or Greek entry…";
    try{
      const entry=await lookupStrong(code);
      if(!entry){strongBody.textContent="No lexicon entry was found for "+code+".";return;}
      strongBody.replaceChildren();
      const heading=el("strong",{},(entry.topic||code)+" · "+(entry.lexeme||""));
      const meta=el("p",{className:"small"},[entry.language,entry.transliteration,entry.pronunciation].filter(Boolean).join(" · "));
      const definition=el("p",{},entry.definition||entry.short_definition||"No definition is available.");
      const source=el("p",{className:"small"},"James Strong's Hebrew and Greek dictionaries (1890/1894), digitised by Open Scriptures. Public-domain source text.");
      strongBody.append(heading,meta,definition,source);
    }catch(error){strongBody.textContent="The offline Strong's entry could not be loaded: "+(error?.message||"unknown error");}
  }
  function appendKjvStrongText(parent,row){
    let source=String(row.rawText||row.text||"");
    if(!row.footnotesReviewed){
      source=source.replace(/<(?:RF|FI|FR|FO)\b[^>]*>[\s\S]*?<\/(?:RF|FI|FR|FO)>/gi," ");
      source=source.replace(/([.!?])\s+([^.!?]*?:\s*(?:Heb\.|Or\b|Chald\.|Gr\.)[\s\S]*)$/i,"$1");
    }
    const pattern=/<S\b[^>]*>\s*([HG]?\d+)\s*<\/S>|\[\[STRONG:([HG]\d+)\]\]/gi;
    const prefix=Number(bookRow()?.[0])<=39?"H":"G";
    let match,last=0;
    while((match=pattern.exec(source))){
      const before=el("span",{},plainText(source.slice(last,match.index)));
      if(before.textContent)parent.append(before);
      const raw=String(match[1]||match[2]||"").toUpperCase();
      const code=/^[HG]/.test(raw)?raw:prefix+raw;
      const link=el("button",{type:"button",className:"independent-strong-link","aria-label":"Open Strong's entry "+code},code);
      link.addEventListener("click",event=>{event.stopPropagation();openStrongEntry(code);});
      parent.append(link);last=pattern.lastIndex;
    }
    const tail=el("span",{},plainText(source.slice(last)));
    if(tail.textContent)parent.append(tail);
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
      rangeStart.value=String(state.verse);rangeEnd.value=String(state.verse);
      rangeStart.max=String(count);rangeEnd.max=String(count);
      let referenceMap=null;
      if(state.layout==="paragraph"&&state.translation!=="LXXEXT"&&!state.rows.some((item,index)=>index>0&&item.paragraphStart===true)){
        try{const loader=await import("./data/paragraph-reference-loader.mjs");referenceMap=await loader.loadBsbParagraphMap();}catch{}
      }
      if(token!==state.request)return;
      renderChapter(verses,state.rows,item=>{
        const node=el(state.layout==="paragraph"?"span":"p",{className:"independent-verse",id:"independent-verse-"+item.verse});
        node.append(el("sup",{className:"independent-verse-number"},item.verseLabel||String(item.verse)));
        node.append(document.createTextNode(" "));
        if(state.translation==="KJV")appendKjvStrongText(node,item);else node.append(document.createTextNode(item.text));
        if(Number(item.verse)===state.verse)node.classList.add("is-selected");
        if(savedHighlights.has(highlightKey(state.translation,state.book,state.chapter,Number(item.verse))))node.classList.add("is-highlighted");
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
    rangeStart.value=String(state.verse);rangeEnd.value=String(state.verse);
    verses.querySelectorAll(".independent-verse").forEach(node=>node.classList.toggle("is-selected",node.id==="independent-verse-"+state.verse));
    verses.querySelector("#independent-verse-"+state.verse)?.scrollIntoView({block:"center",behavior:"smooth"});
    persist();
  }

  const savedHighlights=new Set();
  try{const stored=JSON.parse(localStorage.getItem("dw365-independent-reader-highlights")||"[]");if(Array.isArray(stored))stored.forEach(value=>savedHighlights.add(String(value)));}catch{}
  const highlightKey=(translationId,bookId,chapterNo,verseNo)=>[translationId,bookId,chapterNo,verseNo].join(":");
  const selectedRange=()=>{
    const max=Math.max(1,...state.rows.map(item=>Number(item.verseEnd||item.verse)||0));
    let start=Math.max(1,Math.min(max,Number(rangeStart.value)||state.verse));
    let end=Math.max(1,Math.min(max,Number(rangeEnd.value)||start));
    if(start>end)[start,end]=[end,start];
    return {start,end};
  };
  const plainVerseText=row=>plainText(row?.text||row?.rawText||"").replace(/\s+/g," ").trim();
  copyRange.addEventListener("click",async()=>{
    const {start,end}=selectedRange(),parts=[];
    for(let n=start;n<=end;n++){
      const row=state.rows.find(item=>n>=Number(item.verse)&&n<=Number(item.verseEnd||item.verse));
      if(row)parts.push(bookRow()?.[1]+" "+state.chapter+":"+n+" "+plainVerseText(row));
    }
    if(!parts.length){setStatus("Choose a valid verse range to copy.");return;}
    const value=parts.join("\n");
    try{
      if(navigator.clipboard?.writeText)await navigator.clipboard.writeText(value);
      else{const field=el("textarea");field.value=value;field.style.position="fixed";field.style.opacity="0";document.body.append(field);field.select();const copied=document.execCommand("copy");field.remove();if(!copied)throw new Error("Clipboard access is unavailable.");}
      setStatus("Copied "+bookRow()?.[1]+" "+state.chapter+":"+start+(end!==start?"–"+end:"")+".");
    }catch(error){setStatus("Copy could not be completed: "+(error?.message||"clipboard unavailable"));}
  });
  highlightRange.addEventListener("click",()=>{
    const {start,end}=selectedRange();
    for(let n=start;n<=end;n++){
      const row=state.rows.find(item=>n>=Number(item.verse)&&n<=Number(item.verseEnd||item.verse));
      if(!row)continue;
      const key=highlightKey(state.translation,state.book,state.chapter,n);
      if(savedHighlights.has(key))savedHighlights.delete(key);else savedHighlights.add(key);
      const node=verses.querySelector("#independent-verse-"+Number(row.verse));
      if(node)node.classList.toggle("is-highlighted",savedHighlights.has(key));
    }
    try{localStorage.setItem("dw365-independent-reader-highlights",JSON.stringify([...savedHighlights]));}catch{}
    setStatus("Highlight range updated.");
  });
  compareVerse.addEventListener("click",async()=>{
    const first=compareEditionA.value,second=compareEditionB.value;
    if(!first||!second||first===second){setStatus("Choose two different translations to compare.");return;}
    compareResults.textContent="Loading verse comparison…";
    try{
      const editions=await Promise.all([first,second].map(async id=>{
        const chapterRows=id===state.translation?state.rows:await getChapterVerses(id,state.book,state.chapter);
        const match=chapterRows.find(item=>state.verse>=Number(item.verse)&&state.verse<=Number(item.verseEnd||item.verse));
        return {name:options.find(item=>item.id===id)?.name||id,text:plainVerseText(match)||"This verse is not available in the selected edition."};
      }));
      compareResults.replaceChildren(el("strong",{},bookRow()?.[1]+" "+state.chapter+":"+state.verse+" · Comparison"));
      editions.forEach(item=>{const p=el("p");p.append(el("strong",{},item.name+": "),document.createTextNode(item.text));compareResults.append(p);});
    }catch(error){compareResults.textContent="Comparison could not be loaded: "+(error?.message||"unknown error");}
  });
  let searchRequest=0;
  async function runSearch(){
    const query=searchInput.value.trim().toLocaleLowerCase();
    searchResults.replaceChildren();
    if(!query){setStatus("Enter a word or phrase to search.");return;}
    const token=++searchRequest,scope=searchScope.value,found=[],limit=150;
    const categoryBooks={
      "old-testament":new Set(BOOKS.filter(row=>row[0]<=39).map(row=>row[3])),
      "new-testament":new Set(BOOKS.filter(row=>row[0]>=40).map(row=>row[3])),
      pentateuch:new Set(["GEN","EXO","LEV","NUM","DEU"]),
      prophets:new Set(["ISA","JER","LAM","EZK","DAN","HOS","JOL","AMO","OBA","JON","MIC","NAM","HAB","ZEP","HAG","ZEC","MAL"]),
      writings:new Set(["JOB","PSA","PRO","RUT","SNG","ECC","LAM","EST","DAN","EZR","NEH","1CH","2CH"]),
      "gospel-acts":new Set(["MAT","MRK","LUK","JHN","ACT"]),
      "pauline-epistles":new Set(["ROM","1CO","2CO","GAL","EPH","PHP","COL","1TH","2TH","1TI","2TI","TIT","PHM"]),
      "general-epistles":new Set(["HEB","JAS","1PE","2PE","1JN","2JN","3JN","JUD","REV"])
    };
    const scanChapter=async(bookId,chapterNo)=>{
      const rows=(bookId===state.book&&chapterNo===state.chapter)?state.rows:await getChapterVerses(state.translation,bookId,chapterNo);
      for(const row of rows){
        const text=plainVerseText(row);
        if(text.toLocaleLowerCase().includes(query)){
          found.push({bookId,chapter:chapterNo,verse:Number(row.verse),text});
          if(found.length>=limit)return true;
        }
      }
      return false;
    };
    try{
      const books=state.availableBooks;
      const targets=scope==="chapter"||scope==="book"?books.filter(item=>item[3]===state.book):categoryBooks[scope]?books.filter(item=>categoryBooks[scope].has(item[3])):books;
      const categoryName=searchScope.selectedOptions[0]?.textContent||"the available Bible books";
      setStatus("Searching "+(scope==="chapter"?bookRow()?.[1]+" "+state.chapter:scope==="book"?bookRow()?.[1]:categoryName)+"…");
      for(const item of targets){
        const chapters=scope==="chapter"?[state.chapter]:await getChapterNumbers(state.translation,item[3],item[2]);
        for(const chapterNo of chapters){
          if(await scanChapter(item[3],chapterNo))break;
          if(token!==searchRequest)return;
        }
        if(found.length>=limit)break;
        if(token!==searchRequest)return;
      }
      if(token!==searchRequest)return;
      if(!found.length){searchResults.textContent="No matches found.";setStatus("Search completed · no matches.");return;}
      const appendMatch=(parent,value,term)=>{
        const source=String(value||""),needle=String(term||"").toLocaleLowerCase();let cursor=0;
        while(needle){
          const index=source.toLocaleLowerCase().indexOf(needle,cursor);
          if(index<0)break;
          parent.append(document.createTextNode(source.slice(cursor,index)));
          parent.append(el("mark",{},source.slice(index,index+needle.length)));
          cursor=index+needle.length;
        }
        parent.append(document.createTextNode(source.slice(cursor)));
      };
      found.forEach(item=>{
        const button=el("button",{type:"button",className:"secondary"});
        const bookName=state.availableBooks.find(entry=>entry[3]===item.bookId)?.[1]||item.bookId;
        button.append(el("strong",{},bookName+" "+item.chapter+":"+item.verse),document.createTextNode(" · "));
        const term=searchInput.value.trim(),position=item.text.toLocaleLowerCase().indexOf(term.toLocaleLowerCase());
        const excerptStart=position<0?0:Math.max(0,position-90),excerptEnd=Math.min(item.text.length,excerptStart+240);
        const excerpt=(excerptStart>0?"…":"")+item.text.slice(excerptStart,excerptEnd)+(excerptEnd<item.text.length?"…":"");
        appendMatch(button,excerpt,term);
        button.addEventListener("click",()=>{searchDetails.open=true;openPassage(item.bookId,item.chapter,item.verse);});
        searchResults.append(button);
      });
      setStatus("Found "+found.length+(found.length===limit?" or more":"")+" matches. Select a result to open it.");
    }catch(error){if(token===searchRequest)setStatus("Search could not be completed: "+(error?.message||"unknown error"));}
  }
  searchButton.addEventListener("click",runSearch);
  searchClose.addEventListener("click",()=>{searchDetails.open=false;searchResults.replaceChildren();searchInput.value="";setStatus("Bible search closed.");});
  searchInput.addEventListener("keydown",event=>{if(event.key==="Enter")runSearch();});
  rangeStart.addEventListener("change",()=>{const {start}=selectedRange();rangeStart.value=String(start);});
  rangeEnd.addEventListener("change",()=>{const {end}=selectedRange();rangeEnd.value=String(end);});

  async function startAudio(mode){
    const policy=getTranslationAudioPolicy(state.translation);
    if(!policy.allowed){setStatus(policy.reason);return;}
    if(["NLT","MSG"].includes(state.translation)&&mode==="continuous"){
      setStatus("NLT and MSG audio is permitted one chapter at a time. Choose Read chapter instead of Continuous.");
      return;
    }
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
    try{await service.start({queue:selected,rate:1,voice:"",language:"en-US",repeat:false,title:"Daily Word 365 · "+options.find(item=>item.id===state.translation).name,context:"reader-independent",language:state.translation==="YOR"?"yo-NG":"en-US",refillEnabled:false});state.audioPaused=false;setStatus(mode==="verse"?"Reading selected verse.":mode==="continuous"?"Continuous reading started.":"Reading chapter.");}
    catch(error){setStatus("Audio could not start: "+(error?.message||"unknown error"));}
  }
  strongClose.addEventListener("click",()=>{strongDialog.hidden=true;});
  strongDialog.addEventListener("click",event=>{if(event.target===strongDialog)strongDialog.hidden=true;});
  translation.addEventListener("change",()=>{
    state.translation=translation.value;
    compareEditionA.value=state.translation;
    compareEditionB.value=compareChoices.find(item=>item.id!==state.translation)?.id||state.translation;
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
