import { BOOKS, getReaderVerseCount } from "./data/programme-365.mjs";
import { getGospelPlaylist, isGospelPlaylistAvailable, getGospelChapterIndex } from "./data/gospel-playlists.mjs";
import { renderChapter } from "./data/bible-reader-renderer.mjs";
import { clampPassage, makeVerseOptions } from "./independent-bible-reader-core.mjs";
import {
  getTranslationOptions, getReaderBookOptions, getChapterNumbers, getChapterVerses,
  getTranslationNotice, getTranslationAudioPolicy
} from "./translation-service.mjs";

const screen = document.getElementById("screen-bible");
if (screen && !screen.dataset.independentReaderMounted) {
  screen.dataset.independentReaderMounted = "true";
  const panel = document.createElement("section");
  panel.id = "independent-bible-reader";
  panel.className = "panel independent-reader";
  panel.setAttribute("aria-label","Bible Reader");
  screen.append(panel);

  const saved = (() => { try { return JSON.parse(localStorage.getItem("dw365-independent-reader-passage") || "{}"); } catch { return {}; } })();
  const options = getTranslationOptions();
  const savedTranslation = options.some(item=>item.id===saved.translation&&item.selectable)?saved.translation:"KJV";
  const state = { translation:savedTranslation, book:saved.book||"GEN", chapter:Number(saved.chapter)||1, verse:Number(saved.verse)||1, layout:saved.layout==="paragraph"?"paragraph":"verse", rows:[], request:0, chapters:[], availableBooks:[] };
  const el = (tag,attrs={},text="") => { const node=document.createElement(tag); Object.entries(attrs).forEach(([key,value])=>{if(key==="className")node.className=value;else node.setAttribute(key,value);}); if(text)node.textContent=text; return node; };
  const plainText = value => { const node=document.createElement("div");node.innerHTML=String(value||"");return node.textContent||node.innerText||""; };
  const heading = el("header",{className:"independent-reader-heading"});
  heading.append(el("h2",{},"Bible Reader"));
  const nav = el("div",{className:"independent-reader-nav"});
  const translationLabel=el("label",{},"Translation"),translation=el("select",{"aria-label":"Bible translation"});
  options.forEach(item=>{
    const option=new Option(item.name+" · "+item.id,item.id);
    option.disabled=!item.selectable;
    if(!item.selectable)option.textContent+=" (not yet cleared)";
    translation.add(option);
  });
  translation.value=state.translation;
  const bookLabel=el("label"), book=el("select",{"aria-label":"Book"});
  const chapterLabel=el("label"), chapter=el("select",{"aria-label":"Chapter"});
  const verseLabel=el("label"), verse=el("select",{"aria-label":"Verse"});
  chapter.classList.add("dw365-select-grid");
  verse.classList.add("dw365-select-grid");
  book.classList.add("dw365-select-book");
  translationLabel.append(translation);bookLabel.append(book);chapterLabel.append(chapter);verseLabel.append(verse);
  nav.append(translationLabel,bookLabel,chapterLabel,verseLabel);
  const controls=el("div",{className:"independent-reader-controls"});
  const layoutLabel=el("label",{},"Text layout"), layout=el("select",{"aria-label":"Text layout"});
  layout.add(new Option("Verse by verse","verse")); layout.add(new Option("Paragraphs","paragraph")); layoutLabel.append(layout);
  const previous=el("button",{type:"button",className:"secondary"},"Previous chapter");
  const next=el("button",{type:"button",className:"secondary"},"Next chapter");
  controls.append(layoutLabel,previous,next);
  const audio=el("div",{className:"independent-reader-audio"});
  const readVerse=el("button",{type:"button"},"Read verse"), readChapter=el("button",{type:"button",className:"secondary"},"Read chapter"), readContinuous=el("button",{type:"button",className:"secondary"},"Continue");
  audio.classList.add("dw365-audio-start-row");
  audio.append(readVerse,readChapter,readContinuous);
  const sticky=el("div",{className:"independent-reader-sticky","aria-label":"Bible navigation and reading controls"});
  sticky.append(nav,audio);
  const gospelPanel=el("section",{className:"independent-reader-gospel-panel"});
  gospelPanel.hidden=true;
  const gospelHeading=el("div",{className:"independent-reader-gospel-heading"});
  const gospelTitle=el("strong",{},"Gbọ́ Bíbélì ní Èdè Yorùbá");
  const gospelDescription=el("p",{},"Yoruba chapter-by-chapter Gospel audio on YouTube. The Bible text remains in your selected translation; the OYCB text is available offline.");
  const gospelOpen=el("button",{type:"button"},"Play Yoruba audio");
  const gospelClose=el("button",{type:"button",className:"secondary"},"Close player");
  gospelClose.hidden=true;
  const gospelExternal=el("a",{target:"_blank",rel:"noopener noreferrer"},"Open in YouTube");
  const gospelPlayer=el("div",{className:"independent-reader-gospel-player"});
  gospelPlayer.hidden=true;
  gospelHeading.append(gospelTitle,gospelOpen,gospelClose);
  gospelPanel.append(gospelHeading,gospelDescription,gospelPlayer,gospelExternal);
  const status=el("p",{className:"status",role:"status","aria-live":"polite"},"Preparing the Bible Reader…");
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
  const compareCountLabel=el("label",{},"Number of translations");
  const compareCount=el("input",{type:"number",min:"2",max:String(compareChoices.length),step:"1",value:"2","aria-label":"Number of translations to compare"});
  compareCountLabel.append(compareCount);
  const compareSelectors=el("div",{className:"independent-reader-compare-selectors"});
  const rebuildCompareSelectors=()=>{
    const count=Math.max(2,Math.min(compareChoices.length,Number(compareCount.value)||2));
    compareCount.value=String(count);
    const previous=[...compareSelectors.querySelectorAll("select")].map(select=>select.value);
    compareSelectors.replaceChildren();
    for(let index=0;index<count;index++){
      const label=el("label",{},"Translation "+(index+1));
      const select=el("select",{"aria-label":"Translation "+(index+1)+" to compare"});
      compareChoices.forEach(item=>select.add(new Option(item.name+" · "+item.id,item.id)));
      const alternatives=compareChoices.filter(item=>item.id!==state.translation);
      const preferred=index===0?state.translation:(alternatives[index-1]?.id||compareChoices[index]?.id||state.translation);
      select.value=compareChoices.some(item=>item.id===previous[index])?previous[index]:preferred;
      label.append(select);compareSelectors.append(label);
    }
  };
  compareCount.addEventListener("change",rebuildCompareSelectors);
  rebuildCompareSelectors();
  actionButtons.append(copyRange,highlightRange,compareVerse,compareCountLabel);
  const compareResults=el("div",{className:"independent-reader-compare", "aria-live":"polite"});
  compareResults.hidden=true;
  const compareClose=el("button",{type:"button",className:"secondary"},"Close comparison");
  compareClose.addEventListener("click",()=>{compareResults.hidden=true;compareResults.replaceChildren();});
  const showCompareHeading=title=>{
    compareResults.hidden=false;
    const head=el("div",{className:"independent-reader-compare-head"});
    head.append(el("strong",{},title),compareClose);
    compareResults.replaceChildren(head);
  };
  verseActions.append(rangeGrid,actionButtons,compareSelectors,compareResults);

  const searchDetails=el("details",{className:"independent-reader-category"});
  searchDetails.append(el("summary",{},"Search the Bible"));
  const searchControls=el("div",{className:"independent-reader-search-controls"});
  const searchScope=el("select",{"aria-label":"Search category"});
  [["bible","Entire available Bible"],["chapter","Current chapter"],["book","Current book"],["old-testament","Old Testament"],["new-testament","New Testament"],["pentateuch","Pentateuch"],["prophets","Prophets"],["writings","Writings"],["gospel-acts","Gospel & Acts"],["pauline-epistles","Pauline Epistles"],["general-epistles","General Epistles"],["revelation","Revelation"]].forEach(([value,label])=>searchScope.add(new Option(label,value)));
  const searchInput=el("input",{type:"search",placeholder:"Find a word or phrase","aria-label":"Search Bible text"});
  const searchButton=el("button",{type:"button",className:"secondary"},"Search");
  const searchClose=el("button",{type:"button",className:"secondary"},"Close search");
  const searchMore=el("button",{type:"button",className:"secondary",id:"dw365-search-more"},"Load more results");searchMore.hidden=true;
  searchControls.append(searchScope,searchInput,searchButton,searchClose);
  const searchResults=el("div",{className:"independent-reader-search-results","aria-live":"polite"});
  searchDetails.append(searchControls,searchResults,searchMore);

  const strongDialog=el("div",{className:"independent-strong-dialog",role:"dialog","aria-modal":"true","aria-label":"Strong's Hebrew and Greek lexicon"});
  const strongCard=el("section",{className:"independent-strong-card"});
  const strongHead=el("div",{className:"independent-strong-head"});
  const strongTitle=el("strong",{},"Strong's Lexicon");
  const strongClose=el("button",{type:"button",className:"secondary"},"Close");
  const strongBody=el("div",{className:"independent-strong-body"},"Select a Strong's number to look up its Hebrew or Greek entry.");
  strongHead.append(strongTitle,strongClose);strongCard.append(strongHead,strongBody);strongDialog.append(strongCard);strongDialog.hidden=true;
  const gospelStyle=el("style");
  gospelStyle.textContent=".independent-reader-gospel-panel{margin:12px 0;padding:14px;border:1px solid color-mix(in srgb,currentColor 22%,transparent);border-radius:14px;background:var(--dw365-surface,#f7f3e8);color:inherit}.independent-reader-gospel-heading{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.independent-reader-gospel-heading strong{flex:1 1 180px}.independent-reader-gospel-heading button{width:auto;min-height:38px;margin:0;padding:7px 12px}.independent-reader-gospel-panel p{margin:8px 0;font-size:.88rem}.independent-reader-gospel-player{margin-top:10px}.independent-reader-gospel-player[hidden]{display:none}.independent-reader-gospel-player iframe{display:block;width:100%;aspect-ratio:16/9;min-height:190px;border:0;border-radius:12px;background:#000}.independent-reader-gospel-panel a{display:inline-block;margin-top:9px;color:inherit;text-decoration:underline;text-underline-offset:3px;font-size:.88rem}";
  panel.append(heading,sticky,controls,verseActions,searchDetails,status,verses,strongDialog);
  panel.prepend(gospelStyle);
  panel.insertBefore(gospelPanel,controls);

  const bookIdOf=row=>row?.[3]||row?.id||"";
  const bookNameOf=row=>row?.[1]||row?.name||bookIdOf(row);
  const bookRow=()=>state.availableBooks.find(row=>bookIdOf(row)===state.book)||state.availableBooks[0]||null;
  const chaptersForBook=row=>Array.isArray(row?.chapters)?row.chapters.map(Number):Array.from({length:Math.max(1,Number(row?.[2])||1)},(_,index)=>index+1);
  const verseCountFor=(bookId,chapterNo)=>getReaderVerseCount(bookId,chapterNo);
  const populateVerseOptions=count=>{
    const total=Math.max(1,Number(count)||1);
    verse.replaceChildren(...makeVerseOptions(total).map(number=>new Option(String(number),String(number))));
    verse.disabled=false;
    state.verse=Math.min(Math.max(1,Number(state.verse)||1),total);
    verse.value=String(state.verse);
    window.DW365Selects?.refresh(verse);
  };
  const persist=()=>{try{localStorage.setItem("dw365-independent-reader-passage",JSON.stringify({translation:state.translation,book:state.book,chapter:state.chapter,verse:state.verse,layout:state.layout}));}catch{}};
  const setStatus=message=>{status.textContent=message;};
  let activeGospelPlaylist=null,gospelYoutubePlayer=null,gospelPlayerOpen=false,lastGospelPlayerBook=null,lastGospelPlayerChapter=null;
  let youtubeIframeApiPromise=null;
  function loadYouTubeIframeApi(){
    if(window.YT?.Player)return Promise.resolve(window.YT);
    if(youtubeIframeApiPromise)return youtubeIframeApiPromise;
    youtubeIframeApiPromise=new Promise((resolve,reject)=>{
      const previousReady=window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady=()=>{
        try{if(typeof previousReady==="function")previousReady();}
        finally{resolve(window.YT);}
      };
      const script=el("script",{src:"https://www.youtube.com/iframe_api"});
      script.onerror=()=>{youtubeIframeApiPromise=null;reject(new Error("YouTube player could not be loaded. Check your internet connection."));};
      document.head.append(script);
    });
    return youtubeIframeApiPromise;
  }
  function closeGospelPlayer(){
    if(gospelYoutubePlayer){try{gospelYoutubePlayer.destroy();}catch{}}
    gospelYoutubePlayer=null;
    gospelPlayerOpen=false;
    lastGospelPlayerBook=null;
    lastGospelPlayerChapter=null;
    gospelPlayer.replaceChildren();
    gospelPlayer.hidden=true;
    gospelClose.hidden=true;
    gospelOpen.hidden=false;
  }
  function syncGospelPlaylist(){
    const playlist=getGospelPlaylist(state.book);
    const available=Boolean(playlist&&isGospelPlaylistAvailable(state.book,state.translation));
    if(!available){
      closeGospelPlayer();
      activeGospelPlaylist=null;
      gospelPanel.hidden=true;
      return;
    }
    const changedBook=activeGospelPlaylist?.playlistId!==playlist.playlistId;
    activeGospelPlaylist=playlist;
    gospelPanel.hidden=false;
    gospelTitle.textContent="Gbọ́ Bíbélì ní Èdè Yorùbá · "+playlist.book;
    gospelDescription.textContent="OYCB · "+playlist.book+" "+state.chapter+". Play the matching Yoruba chapter recording. Audio streams from YouTube and requires internet; OYCB Scripture text remains available offline.";
    gospelOpen.textContent="Play "+playlist.book+" "+state.chapter+" audio";
    gospelExternal.href=playlist.youtubeUrl+"&index="+state.chapter;
    if(gospelYoutubePlayer&&(changedBook||lastGospelPlayerChapter!==state.chapter)){
      gospelYoutubePlayer.loadPlaylist({list:playlist.playlistId,listType:"playlist",index:getGospelChapterIndex(state.chapter)});
      lastGospelPlayerBook=state.book;
      lastGospelPlayerChapter=state.chapter;
    }
  }
  gospelOpen.addEventListener("click",async()=>{
    if(!activeGospelPlaylist||gospelPlayerOpen)return;
    gospelPlayerOpen=true;
    gospelPlayer.hidden=false;
    gospelOpen.hidden=true;
    gospelClose.hidden=false;
    const target=el("div",{className:"independent-reader-gospel-youtube-target"});
    gospelPlayer.replaceChildren(target);
    try{
      const YT=await loadYouTubeIframeApi();
      if(!target.isConnected||!activeGospelPlaylist)return;
      gospelYoutubePlayer=new YT.Player(target,{
        width:"100%",
        height:"220",
        playerVars:{listType:"playlist",list:activeGospelPlaylist.playlistId,playsinline:1,rel:0},
        events:{
          onReady:event=>{
            if(!target.isConnected||!activeGospelPlaylist)return;
            const current=getGospelPlaylist(state.book);
            if(!current||!isGospelPlaylistAvailable(state.book,state.translation))return;
            event.target.loadPlaylist({list:current.playlistId,listType:"playlist",index:getGospelChapterIndex(state.chapter)});
            lastGospelPlayerBook=state.book;
            lastGospelPlayerChapter=state.chapter;
          },
          onError:()=>{setStatus("YouTube could not play this chapter. Check that the playlist is available.");}
        }
      });
    }catch(error){
      closeGospelPlayer();
      setStatus(error?.message||"YouTube audio could not be opened.");
    }
  });
  gospelClose.addEventListener("click",closeGospelPlayer);
  async function updateBookOptions(){
    const requestedTranslation=state.translation;
    const rows=await getReaderBookOptions(requestedTranslation,BOOKS);
    if(requestedTranslation!==state.translation)return false;
    state.availableBooks=rows;
    book.replaceChildren(...state.availableBooks.map(row=>new Option(bookNameOf(row),bookIdOf(row))));
    if(!state.availableBooks.some(row=>bookIdOf(row)===state.book))state.book=bookIdOf(state.availableBooks[0])||"GEN";
    book.value=state.book;
    window.DW365Selects?.refresh(book);
    return true;
  }
  function updateSelectors(count=1){
    const row=bookRow();
    state.chapters=chaptersForBook(row);
    chapter.replaceChildren(...state.chapters.map(number=>new Option(String(number),String(number))));
    chapter.value=String(state.chapter);
    window.DW365Selects?.refresh(chapter);
    populateVerseOptions(count);
    book.value=bookIdOf(row);
    window.DW365Selects?.refresh(book);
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
      const link=el("button",{type:"button",className:"strong-link","aria-label":"Open Strong's entry "+code},code);
      link.addEventListener("click",event=>{event.stopPropagation();openStrongEntry(code);});
      parent.append(link);last=pattern.lastIndex;
    }
    const tail=el("span",{},plainText(source.slice(last)));
    if(tail.textContent)parent.append(tail);
    return row.footnotes || [];
  }
  async function openPassage(bookId=state.book,chapterNo=state.chapter,verseNo=state.verse,fromAudio=false){
    if(!fromAudio)invalidateReaderAudio();
    const row=state.availableBooks.find(item=>bookIdOf(item)===bookId)||bookRow();
    if(!row){setStatus("This translation has no available books in the current installation.");return;}
    state.book=bookIdOf(row);
    state.chapters=chaptersForBook(row);
    if(!state.chapters.length){setStatus("No chapters are available for this book.");return;}
    state.chapter=state.chapters.includes(Number(chapterNo))?Number(chapterNo):state.chapters[0];
    syncGospelPlaylist();
    state.verse=Math.max(1,Number(verseNo)||1);
    const provisionalVerseCount=verseCountFor(state.book,state.chapter);
    chapter.replaceChildren(...state.chapters.map(number=>new Option(String(number),String(number))));
    chapter.value=String(state.chapter);
    window.DW365Selects?.refresh(chapter);
    populateVerseOptions(provisionalVerseCount);
    book.value=state.book;
    const token=++state.request;
    setStatus("Loading "+bookNameOf(row)+" "+state.chapter+" in "+state.translation+"…");
    try{
      const loaded=await getChapterVerses(state.translation,state.book,state.chapter);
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
        const notes=state.translation==="KJV"?appendKjvStrongText(node,item):(node.append(document.createTextNode(item.text)),[]);
        notes.forEach(note=>{const footnote=el("div",{className:"bible-footnote"});footnote.append(el("strong",{},"† Footnote"),el("br"),document.createTextNode(String(note)));node.append(footnote);});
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
  function selectVerse(number,fromAudio=false){
    if(!fromAudio)invalidateReaderAudio();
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
    const {start,end}=selectedRange(),parts=[],bookName=bookRow()?.[1]||state.book;
    if(state.layout==="paragraph"){
      verses.querySelectorAll(".bible-text-paragraph").forEach(paragraph=>{
        const selected=[...paragraph.querySelectorAll(".independent-verse")].filter(node=>{
          const number=Number(node.id.split("-").at(-1));return number>=start&&number<=end;
        });
        if(!selected.length)return;
        const numbers=selected.map(node=>Number(node.id.split("-").at(-1)));
        const text=selected.map(node=>{
          const number=Number(node.id.split("-").at(-1));
          const row=state.rows.find(item=>number>=Number(item.verse)&&number<=Number(item.verseEnd||item.verse));
          return plainVerseText(row);
        }).filter(Boolean).join(" ");
        if(text)parts.push(bookName+" "+state.chapter+":"+numbers[0]+(numbers.at(-1)!==numbers[0]?"–"+numbers.at(-1):"")+" "+text);
      });
    }else{
      for(let n=start;n<=end;n++){
        const row=state.rows.find(item=>n>=Number(item.verse)&&n<=Number(item.verseEnd||item.verse));
        if(row)parts.push(bookName+" "+state.chapter+":"+n+" "+plainVerseText(row));
      }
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
    const selected=[...compareSelectors.querySelectorAll("select")].map(select=>select.value);
    if(selected.length<2||new Set(selected).size!==selected.length){setStatus("Choose a different translation in each comparison row.");return;}
    showCompareHeading("Loading "+selected.length+" translation comparison…");
    try{
      // Load selected editions in small batches. Large selections can otherwise
      // overwhelm the WebView/network stack and leave the comparison action unresponsive.
      const editions=[];
      for(let offset=0;offset<selected.length;offset+=4){
        const batch=selected.slice(offset,offset+4);
        const loaded=await Promise.all(batch.map(async id=>{
          try{
            const chapterRows=id===state.translation?state.rows:await getChapterVerses(id,state.book,state.chapter);
            const match=chapterRows.find(item=>state.verse>=Number(item.verse)&&state.verse<=Number(item.verseEnd||item.verse));
            return {name:options.find(item=>item.id===id)?.name||id,text:plainVerseText(match)||"This verse is not available in the selected translation."};
          }catch(error){
            return {name:options.find(item=>item.id===id)?.name||id,text:"This translation could not be loaded: "+(error?.message||"source unavailable")};
          }
        }));
        editions.push(...loaded);
      }
      showCompareHeading(bookRow()?.[1]+" "+state.chapter+":"+state.verse+" · "+editions.length+" translations");
      editions.forEach(item=>{const p=el("p");p.append(el("strong",{},item.name+": "),document.createTextNode(item.text));compareResults.append(p);});
    }catch(error){showCompareHeading("Comparison could not be loaded: "+(error?.message||"unknown error"));}
  });
  let searchRequest=0,activeSearch=null;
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
  function appendSearchPage(items,term){
    items.forEach(item=>{
      const button=el("button",{type:"button",className:"secondary"});
      const bookName=state.availableBooks.find(entry=>entry[3]===item.bookId)?.[1]||item.bookId;
      button.append(el("strong",{},bookName+" "+item.chapter+":"+item.verse),document.createTextNode(" · "));
      const position=item.text.toLocaleLowerCase().indexOf(term.toLocaleLowerCase());
      const excerptStart=position<0?0:Math.max(0,position-90),excerptEnd=Math.min(item.text.length,excerptStart+240);
      const excerpt=(excerptStart>0?"…":"")+item.text.slice(excerptStart,excerptEnd)+(excerptEnd<item.text.length?"…":"");
      appendMatch(button,excerpt,term);
      button.addEventListener("click",()=>{searchDetails.open=true;openPassage(item.bookId,item.chapter,item.verse);});
      searchResults.append(button);
    });
  }
  async function scanSearchBatch(search){
    const page=[],batchSize=150;
    try{
      while(page.length<batchSize&&!search.done){
        if(search.token!==searchRequest)return;
        if(!search.rows){
          if(search.targetIndex>=search.targets.length){search.done=true;break;}
          const target=search.targets[search.targetIndex];
          if(!search.chapters){
            search.chapters=search.scope==="chapter"?[state.chapter]:await getChapterNumbers(state.translation,target[3],target[2]);
            search.chapterIndex=0;
          }
          if(search.chapterIndex>=search.chapters.length){
            search.targetIndex++;search.chapters=null;search.rows=null;continue;
          }
          const chapterNo=search.chapters[search.chapterIndex];
          search.rows=target[3]===state.book&&chapterNo===state.chapter?state.rows:await getChapterVerses(state.translation,target[3],chapterNo);
          search.rowIndex=0;search.currentBook=target[3];search.currentChapter=chapterNo;
        }
        while(search.rowIndex<search.rows.length&&page.length<batchSize){
          const row=search.rows[search.rowIndex++];
          const text=plainVerseText(row);
          if(text.toLocaleLowerCase().includes(search.query))page.push({bookId:search.currentBook,chapter:search.currentChapter,verse:Number(row.verse),text});
        }
        if(search.rowIndex>=search.rows.length){search.chapterIndex++;search.rows=null;}
      }
      if(search.token!==searchRequest)return;
      appendSearchPage(page,search.query);
      search.total+=page.length;
      searchMore.hidden=search.done;
      if(search.total===0&&search.done){searchResults.textContent="No matches found.";setStatus("Search completed · no matches.");}
      else setStatus("Showing "+search.total+" matches"+(search.done?" · Search complete.":" · Load more to continue.")+" Select any result to open it.");
    }catch(error){if(search.token===searchRequest){searchMore.hidden=true;setStatus("Search could not be completed: "+(error?.message||"unknown error"));}}
  }
  async function runSearch(){
    const query=searchInput.value.trim().toLocaleLowerCase();
    searchResults.replaceChildren();searchMore.hidden=true;
    if(!query){activeSearch=null;setStatus("Enter a word or phrase to search.");return;}
    const token=++searchRequest,scope=searchScope.value;
    const categoryBooks={
      "old-testament":new Set(BOOKS.filter(row=>row[0]<=39).map(row=>row[3])),
      "new-testament":new Set(BOOKS.filter(row=>row[0]>=40).map(row=>row[3])),
      pentateuch:new Set(["GEN","EXO","LEV","NUM","DEU"]),
      prophets:new Set(["ISA","JER","EZK","HOS","JOL","AMO","OBA","JON","MIC","NAM","HAB","ZEP","HAG","ZEC","MAL"]),
      writings:new Set(["JOB","PSA","PRO","RUT","SNG","ECC","LAM","EST","DAN","EZR","NEH","1CH","2CH"]),
      revelation:new Set(["REV"]),
      "gospel-acts":new Set(["MAT","MRK","LUK","JHN","ACT"]),
      "pauline-epistles":new Set(["ROM","1CO","2CO","GAL","EPH","PHP","COL","1TH","2TH","1TI","2TI","TIT","PHM"]),
      "general-epistles":new Set(["HEB","JAS","1PE","2PE","1JN","2JN","3JN","JUD"])
    };
    const books=state.availableBooks;
    const targets=scope==="chapter"||scope==="book"?books.filter(item=>item[3]===state.book):categoryBooks[scope]?books.filter(item=>categoryBooks[scope].has(item[3])):books;
    const categoryName=searchScope.selectedOptions[0]?.textContent||"the available Bible books";
    activeSearch={token,query,scope,targets,targetIndex:0,chapters:null,chapterIndex:0,rows:null,rowIndex:0,total:0,done:false};
    setStatus("Searching "+(scope==="chapter"?bookRow()?.[1]+" "+state.chapter:scope==="book"?bookRow()?.[1]:categoryName)+"…");
    await scanSearchBatch(activeSearch);
  }
  searchButton.addEventListener("click",runSearch);
  searchMore.addEventListener("click",()=>{if(activeSearch&&!activeSearch.done)scanSearchBatch(activeSearch);});
  searchClose.addEventListener("click",()=>{searchRequest++;activeSearch=null;searchMore.hidden=true;searchDetails.open=false;searchResults.replaceChildren();searchInput.value="";setStatus("Bible search closed.");});
  searchInput.addEventListener("keydown",event=>{if(event.key==="Enter")runSearch();});
  rangeStart.addEventListener("change",()=>{const {start}=selectedRange();rangeStart.value=String(start);});
  rangeEnd.addEventListener("change",()=>{const {end}=selectedRange();rangeEnd.value=String(end);});

  let audioQueueSession=0,activeAudioQueue=null;
  state.audioActive=false;
  let activeAudioTranslation=null;
  function invalidateReaderAudio(){
    audioQueueSession++;
    activeAudioQueue=null;
    state.audioActive=false;

    clearSpeakingVerse();
    const service=window.Capacitor?.Plugins?.DailyWordTts;
    if(typeof service?.stop==="function")Promise.resolve(service.stop()).catch(()=>{});
  }
  async function refillContinuousQueue(){
    const session=activeAudioQueue;
    if(!session||session.refillInFlight)return;
    session.refillInFlight=true;
    try{
      const batch=[];
      let loadedChapters=0;
      while(session.nextChapterIndex<session.chapters.length&&loadedChapters<3){
        const chapterNo=session.chapters[session.nextChapterIndex++];
        const rows=await getChapterVerses(session.translation,session.bookId,chapterNo);
        batch.push(...rows.map(row=>({book:session.bookName,chapter:chapterNo,verse:Number(row.verse),text:Number(row.verse)===1?"Now reading "+session.bookName+", Chapter "+chapterNo+". "+row.text:row.text,label:session.bookName+" "+chapterNo+":"+row.verse})));
        loadedChapters++;
      }
      if(session.id!==audioQueueSession)return;
      if(batch.length){
        await session.service.append({queue:batch});
        setStatus("Continuous reading · loaded "+loadedChapters+" more chapter"+(loadedChapters===1?"":"s")+".");
      }else{
        await session.service.refillFailed();
        activeAudioQueue=null;
      }
    }catch(error){
      if(session.id===audioQueueSession){
        try{await session.service.refillFailed();}catch{}
        activeAudioQueue=null;
        setStatus("The next chapters could not be loaded: "+(error?.message||"source unavailable"));
      }
    }finally{
      if(session.id===audioQueueSession)session.refillInFlight=false;
    }
  }
  function clearSpeakingVerse(){verses.querySelectorAll(".independent-verse.is-speaking").forEach(node=>node.classList.remove("is-speaking"));}
  async function followAudioPlayback(detail){
    if(detail?.context!=="reader-independent")return;
    if(detail.needMore&&activeAudioQueue)void refillContinuousQueue();
    if(!detail.active){state.audioActive=false;clearSpeakingVerse();return;}
    if(!state.audioActive)return;
    const playbackSession=audioQueueSession;
    const currentBook=bookRow();
    const spokenBook=state.availableBooks.find(item=>item[1]===detail.book||item[3]===detail.book);
    if(!currentBook||!spokenBook||spokenBook[3]!==state.book)return;
    const spokenChapter=Math.max(1,Number(detail.chapter)||state.chapter);
    const spokenVerse=Math.max(0,Number(detail.verse)||0);
    if(spokenChapter!==state.chapter)await openPassage(state.book,spokenChapter,spokenVerse||1,true);
    if(playbackSession!==audioQueueSession||!state.audioActive||state.translation!==activeAudioTranslation||state.book!==spokenBook[3]||state.chapter!==spokenChapter)return;
    if(spokenVerse<1)return;
    selectVerse(spokenVerse,true);
    clearSpeakingVerse();
    const activeVerse=verses.querySelector("#independent-verse-"+spokenVerse);
    if(activeVerse){
      activeVerse.classList.add("is-speaking");
      activeVerse.scrollIntoView({block:"center",behavior:"smooth"});
      setStatus("Now reading "+spokenBook[1]+" "+spokenChapter+":"+spokenVerse);
    }
  }
  async function startAudio(mode){
    const policy=getTranslationAudioPolicy(state.translation);
    if(!policy.allowed){setStatus(policy.reason);return;}
    const autoContinue = window.DW365TtsControl?.getPreferences?.().autoContinue !== false;
    const continueAcrossChapters = mode === "continuous" && autoContinue;
    if(["NLT","MSG"].includes(state.translation)&&continueAcrossChapters){
      setStatus("NLT and MSG audio is permitted one chapter at a time. Choose Read chapter instead of Continuous.");
      return;
    }
    const service=window.Capacitor?.Plugins?.DailyWordTts;
    if(!service?.start){setStatus("Native background audio is unavailable in this build.");return;}
    const row=bookRow();
    const sessionId=++audioQueueSession;
    activeAudioQueue=null;
    activeAudioTranslation=state.translation;
    let chapters=[{chapter:state.chapter,rows:state.rows}];
    if(continueAcrossChapters){
      for(let i=1;i<4&&chapters.reduce((sum,item)=>sum+item.rows.length,0)<100;i++){
        const nextChapter=state.chapters[state.chapters.indexOf(state.chapter)+i];
        if(!nextChapter)break;
        const rows=await getChapterVerses(state.translation,row[3],nextChapter);
        if(sessionId!==audioQueueSession)return;
        chapters.push({chapter:nextChapter,rows});
      }
    }
    const queue=chapters.flatMap(item=>item.rows.map(verseRow=>({book:row[1],chapter:item.chapter,verse:Number(verseRow.verse),text:mode!=="verse"&&Number(verseRow.verse)===1?"Now reading "+bookNameOf(row)+", Chapter "+item.chapter+". "+verseRow.text:verseRow.text,label:row[1]+" "+item.chapter+":"+verseRow.verse})));
    const selected=mode==="verse"?queue.filter(item=>item.chapter===state.chapter&&item.verse===state.verse):queue;
    if(sessionId!==audioQueueSession)return;
    if(!selected.length){setStatus("No readable verses are available for audio in this passage.");return;}
    if(continueAcrossChapters){
      const lastQueuedChapter=chapters[chapters.length-1].chapter;
      activeAudioQueue={id:sessionId,service,translation:state.translation,bookId:row[3],bookName:row[1],chapters:[...state.chapters],nextChapterIndex:state.chapters.indexOf(lastQueuedChapter)+1,refillInFlight:false};
    }
    try{
      state.audioActive=true;
      const audioOptions={queue:selected,rate:1,voice:"",language:state.translation==="YOR"?"yo-NG":"en-US",repeat:false,title:"Daily Word 365 · "+options.find(item=>item.id===state.translation).name,context:"reader-independent",refillEnabled:continueAcrossChapters};
      await service.start(window.DW365TtsControl?.withPreferences(audioOptions)||audioOptions);
      if(sessionId!==audioQueueSession)return;

      setStatus(mode==="verse"?"Reading selected verse.":continueAcrossChapters?"Continuous reading started.":"Reading chapter.");
    }catch(error){
      if(sessionId===audioQueueSession){activeAudioQueue=null;state.audioActive=false;}
      if(sessionId===audioQueueSession)setStatus("Audio could not start: "+(error?.message||"unknown error"));
    }
  }
  strongClose.addEventListener("click",()=>{strongDialog.hidden=true;});
  strongDialog.addEventListener("click",event=>{if(event.target===strongDialog)strongDialog.hidden=true;});
  translation.addEventListener("change",async()=>{
    const target={book:state.book,chapter:state.chapter,verse:state.verse};
    invalidateReaderAudio();
    state.translation=translation.value;
    syncGospelPlaylist();
    rebuildCompareSelectors();
    const firstCompare=compareSelectors.querySelector("select");
    if(firstCompare)firstCompare.value=state.translation;
    setStatus("Loading available books for "+state.translation+"…");
    try{
      if(await updateBookOptions())await openPassage(target.book,target.chapter,target.verse);
      window.dispatchEvent(new CustomEvent("dw365:translation-changed",{detail:{translation:state.translation}}));
    }catch(error){setStatus("Could not load the selected translation's book list: "+(error?.message||"unknown error"));}
  });
  function openPicker(select){
    if(!select||select.disabled)return;
    if(window.DW365Selects?.open(select))return;
    try{if(typeof select.showPicker==="function")select.showPicker();else select.focus();}
    catch{select.focus();}
  }
  function handleBookSelection(){
    const selected=book.value;
    const row=state.availableBooks.find(item=>bookIdOf(item)===selected);
    if(!row)return;
    invalidateReaderAudio();
    state.book=selected;
    state.chapters=chaptersForBook(row);
    state.chapter=state.chapters.includes(state.chapter)?state.chapter:(state.chapters[0]||1);
    state.verse=1;
    chapter.replaceChildren(...state.chapters.map(number=>new Option(String(number),String(number))));
    chapter.value=String(state.chapter);
    window.DW365Selects?.refresh(chapter);
    verse.replaceChildren();
    verse.disabled=true;
    window.DW365Selects?.refresh(verse);
    syncGospelPlaylist();
    setStatus("Choose a chapter to continue.");
    setTimeout(()=>openPicker(chapter),80);
  }
  book.addEventListener("change",handleBookSelection);
  book.addEventListener("dw365:reselect",handleBookSelection);
  function handleChapterSelection(){
    const selected=Number(chapter.value);
    if(!selected)return;
    invalidateReaderAudio();
    state.chapter=selected;
    state.verse=1;
    const count=verseCountFor(state.book,selected);
    populateVerseOptions(count);
    setStatus("Choose a verse to open "+(bookRow()?.[1]||state.book)+" "+selected+".");
    openPicker(verse);
  }
  function handleVerseSelection(){
    const selected=Number(verse.value);
    if(selected>0)void openPassage(state.book,state.chapter,selected);
  }
  chapter.addEventListener("change",handleChapterSelection);
  chapter.addEventListener("dw365:reselect",handleChapterSelection);
  verse.addEventListener("change",handleVerseSelection);
  verse.addEventListener("dw365:reselect",handleVerseSelection);
  layout.addEventListener("change",()=>{state.layout=layout.value;openPassage(state.book,state.chapter,state.verse);});
  previous.addEventListener("click",()=>{const index=state.chapters.indexOf(state.chapter);openPassage(state.book,state.chapters[Math.max(0,index-1)]||state.chapter,1);});
  next.addEventListener("click",()=>{const index=state.chapters.indexOf(state.chapter);openPassage(state.book,state.chapters[Math.min(state.chapters.length-1,index+1)]||state.chapter,1);});
  verses.addEventListener("dw365:chapter-swipe",event=>{
    const delta=Number(event.detail?.delta)||0;
    if(!delta)return;
    const rows=state.availableBooks,bookIndex=rows.findIndex(row=>bookIdOf(row)===state.book);
    let nextBook=rows[bookIndex],nextChapter=state.chapter+delta;
    if(nextChapter<1){if(bookIndex<=0)return;nextBook=rows[bookIndex-1];nextChapter=chaptersForBook(nextBook).at(-1);}
    else if(nextChapter>chaptersForBook(nextBook||bookRow()).at(-1)){if(bookIndex<0||bookIndex>=rows.length-1)return;nextBook=rows[bookIndex+1];nextChapter=chaptersForBook(nextBook)[0];}
    if(nextBook)void openPassage(bookIdOf(nextBook),nextChapter,1);
  });
  readVerse.addEventListener("click",()=>startAudio("verse"));
  readChapter.addEventListener("click",()=>startAudio("chapter"));
  readContinuous.addEventListener("click",()=>startAudio("continuous"));

  window.addEventListener("dw365:screen-shown",event=>{if(event.detail?.screen==="bible"&&!state.rows.length)openPassage();});
  const ttsService=window.Capacitor?.Plugins?.DailyWordTts;
  if(typeof ttsService?.addListener==="function"){
    Promise.resolve(ttsService.addListener("state",event=>{void followAudioPlayback(event);})).catch(()=>{});
  }
  const resolveCanonicalBook=bookName=>{
    const normalized=String(bookName||"").trim().toLocaleLowerCase();
    return BOOKS.find(row=>String(row[1]||"").toLocaleLowerCase()===normalized||String(row[3]||"").toLocaleLowerCase()===normalized)||null;
  };
  window.DailyWordHybridReader={
    getSelectedTranslation(){return state.translation;},
    getSelectedTranslationName(){return options.find(item=>item.id===state.translation)?.name||state.translation;},
    getTranslationAudioPolicy(){return getTranslationAudioPolicy(state.translation);},
    getStrongEntry(code){return lookupStrong(String(code||"").trim().toUpperCase());},
    openStrongEntry(code){return openStrongEntry(code);},
    async getChapterVerses(bookName,chapterNo,translationId=state.translation){
      const row=resolveCanonicalBook(bookName);
      if(!row)throw new Error("Bible book not found: "+bookName);
      return getChapterVerses(translationId,row[3],Number(chapterNo)||1);
    },
    async getVerseText(bookName,chapterNo,verseNo,translationId=state.translation){
      const rows=await this.getChapterVerses(bookName,chapterNo,translationId);
      const targetVerse=Number(verseNo)||1;
      const row=rows.find(item=>Number(item.verse)<=targetVerse&&Number(item.verseEnd||item.verse)>=targetVerse);
      if(!row)throw new Error("The requested verse is not available in the selected translation.");
      return row.text;
    },
    async openReference(bookName,chapterNo,verseNo=1,translationId=null){
      const row=resolveCanonicalBook(bookName);
      if(!row)throw new Error("Bible book not found: "+bookName);
      const previousTranslation=state.translation;
      if(translationId&&translationId!==state.translation){
        state.translation=translationId;
        translation.value=translationId;
        await updateBookOptions();
      }else if(!state.availableBooks.some(item=>bookIdOf(item)===row[3])){
        state.translation="KJV";
        translation.value="KJV";
        await updateBookOptions();
      }
      await openPassage(row[3],Number(chapterNo)||1,Number(verseNo)||1);
      if(previousTranslation!==state.translation)window.dispatchEvent(new CustomEvent("dw365:translation-changed",{detail:{translation:state.translation}}));
      // Scroll the reader into view first, then bring the requested verse past the sticky navigation.
      panel.scrollIntoView({behavior:"auto",block:"start"});
      verses.querySelector("#independent-verse-"+state.verse)?.scrollIntoView({behavior:"smooth",block:"center"});
    }
  };
  layout.value=state.layout;
  translation.value=state.translation;
  syncGospelPlaylist();
  updateBookOptions().then(()=>{syncGospelPlaylist();return openPassage();}).catch(error=>setStatus("Could not prepare the selected translation: "+(error?.message||"unknown error")));
}
