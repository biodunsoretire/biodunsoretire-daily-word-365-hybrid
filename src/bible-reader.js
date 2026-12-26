(()=>{"use strict";const $=id=>document.getElementById(id);
const bookSelect=document.getElementById("bible-book"),chapterSelect=document.getElementById("bible-chapter"),verseSelect=document.getElementById("bible-verse"),versesHost=document.getElementById("bible-verses"),status=document.getElementById("bible-reader-status"),editionSelect=document.getElementById("bible-edition"),strongDialog=document.getElementById("strong-dialog"),strongDialogTitle=document.getElementById("strong-dialog-title"),strongDialogBody=document.getElementById("strong-dialog-body"),strongDialogClose=document.getElementById("strong-dialog-close");if(!bookSelect||!chapterSelect||!verseSelect||!versesHost||!status||!editionSelect||!strongDialog||!strongDialogTitle||!strongDialogBody||!strongDialogClose)return;
const books=[{"id":"GEN","name":"Genesis","chapters":50},{"id":"EXO","name":"Exodus","chapters":40},{"id":"LEV","name":"Leviticus","chapters":27},{"id":"NUM","name":"Numbers","chapters":36},{"id":"DEU","name":"Deuteronomy","chapters":34},{"id":"JOS","name":"Joshua","chapters":24},{"id":"JDG","name":"Judges","chapters":21},{"id":"RUT","name":"Ruth","chapters":4},{"id":"1SA","name":"1 Samuel","chapters":31},{"id":"2SA","name":"2 Samuel","chapters":24},{"id":"1KI","name":"1 Kings","chapters":22},{"id":"2KI","name":"2 Kings","chapters":25},{"id":"1CH","name":"1 Chronicles","chapters":29},{"id":"2CH","name":"2 Chronicles","chapters":36},{"id":"EZR","name":"Ezra","chapters":10},{"id":"NEH","name":"Nehemiah","chapters":13},{"id":"EST","name":"Esther","chapters":10},{"id":"JOB","name":"Job","chapters":42},{"id":"PSA","name":"Psalms","chapters":150},{"id":"PRO","name":"Proverbs","chapters":31},{"id":"ECC","name":"Ecclesiastes","chapters":12},{"id":"SNG","name":"Song of Solomon","chapters":8},{"id":"ISA","name":"Isaiah","chapters":66},{"id":"JER","name":"Jeremiah","chapters":52},{"id":"LAM","name":"Lamentations","chapters":5},{"id":"EZK","name":"Ezekiel","chapters":48},{"id":"DAN","name":"Daniel","chapters":12},{"id":"HOS","name":"Hosea","chapters":14},{"id":"JOL","name":"Joel","chapters":3},{"id":"AMO","name":"Amos","chapters":9},{"id":"OBA","name":"Obadiah","chapters":1},{"id":"JON","name":"Jonah","chapters":4},{"id":"MIC","name":"Micah","chapters":7},{"id":"NAM","name":"Nahum","chapters":3},{"id":"HAB","name":"Habakkuk","chapters":3},{"id":"ZEP","name":"Zephaniah","chapters":3},{"id":"HAG","name":"Haggai","chapters":2},{"id":"ZEC","name":"Zechariah","chapters":14},{"id":"MAL","name":"Malachi","chapters":4},{"id":"MAT","name":"Matthew","chapters":28},{"id":"MRK","name":"Mark","chapters":16},{"id":"LUK","name":"Luke","chapters":24},{"id":"JHN","name":"John","chapters":21},{"id":"ACT","name":"Acts","chapters":28},{"id":"ROM","name":"Romans","chapters":16},{"id":"1CO","name":"1 Corinthians","chapters":16},{"id":"2CO","name":"2 Corinthians","chapters":13},{"id":"GAL","name":"Galatians","chapters":6},{"id":"EPH","name":"Ephesians","chapters":6},{"id":"PHP","name":"Philippians","chapters":4},{"id":"COL","name":"Colossians","chapters":4},{"id":"1TH","name":"1 Thessalonians","chapters":5},{"id":"2TH","name":"2 Thessalonians","chapters":3},{"id":"1TI","name":"1 Timothy","chapters":6},{"id":"2TI","name":"2 Timothy","chapters":4},{"id":"TIT","name":"Titus","chapters":3},{"id":"PHM","name":"Philemon","chapters":1},{"id":"HEB","name":"Hebrews","chapters":13},{"id":"JAS","name":"James","chapters":5},{"id":"1PE","name":"1 Peter","chapters":5},{"id":"2PE","name":"2 Peter","chapters":3},{"id":"1JN","name":"1 John","chapters":5},{"id":"2JN","name":"2 John","chapters":1},{"id":"3JN","name":"3 John","chapters":1},{"id":"JUD","name":"Jude","chapters":1},{"id":"REV","name":"Revelation","chapters":22}],packs=new Map(),strongChapterCache=new Map();let activeBook=books[0],activeChapter=1,activeVerse=1,requestToken=0,verseCounts=null,strongsPromise=null,strongsMap=null,readerAudio=window.Capacitor?.Plugins?.DailyWordTts||null,continuousNextBook=0,continuousNextChapter=1,continuousRefillBusy=false;
let pendingSearchTerm="";
const savedHighlights=new Set();try{const stored=JSON.parse(localStorage.getItem("dw365-reader-highlights")||"[]");if(Array.isArray(stored))stored.forEach(key=>savedHighlights.add(String(key)));}catch(_){}
const highlightKey=(book,ch,verse)=>book.id+":"+ch+":"+verse;
function rangeBounds(){const max=Number(verseCounts?.[activeBook.id]?.[String(activeChapter)]||activeVerse);let start=Math.max(1,Math.min(max,Number($("reader-range-start")?.value)||activeVerse));let end=Math.max(1,Math.min(max,Number($("reader-range-end")?.value)||start));if(start>end)[start,end]=[end,start];return{start,end};}
function selectedRangeText(){const{start,end}=rangeBounds();const rows=[];for(let n=start;n<=end;n++){const text=visibleVerseText(n);if(text)rows.push(`${activeBook.name} ${activeChapter}:${n} ${text}`);}return rows.join("\\n");}
function appendSearchExcerpt(target,value,term){
  const text=String(value||""),query=String(term||"").trim(),lower=text.toLocaleLowerCase(),needle=query.toLocaleLowerCase();
  if(!needle){target.textContent=text;return;}
  let cursor=0,index=lower.indexOf(needle);
  while(index>=0){target.append(document.createTextNode(text.slice(cursor,index)));const mark=document.createElement("mark");mark.textContent=text.slice(index,index+query.length);target.append(mark);cursor=index+query.length;index=lower.indexOf(needle,cursor);}
  target.append(document.createTextNode(text.slice(cursor)));
}
function applySearchMarks(term){
  const normalized=String(term||"").trim();
  if(!normalized)return;
  const escaped=normalized.replace(/[.*+?^\${}()|[\]\\]/g, ch => "\\" + ch);
  let regex;try{regex=new RegExp(escaped,"giu");}catch{return;}
  versesHost.querySelectorAll(".verse-row").forEach(row=>{
    const walker=document.createTreeWalker(row,NodeFilter.SHOW_TEXT),nodes=[];
    while(walker.nextNode())if(!walker.currentNode.parentElement?.closest(".verse-number,.strong-link,mark"))nodes.push(walker.currentNode);
    nodes.forEach(node=>{
      const value=node.nodeValue||"";regex.lastIndex=0;if(!regex.test(value))return;regex.lastIndex=0;
      const fragment=document.createDocumentFragment();let last=0,match;
      while((match=regex.exec(value))){fragment.append(document.createTextNode(value.slice(last,match.index)));const mark=document.createElement("mark");mark.textContent=match[0];fragment.append(mark);last=match.index+match[0].length;}
      fragment.append(document.createTextNode(value.slice(last)));node.parentNode.replaceChild(fragment,node);
    });
  });
}
bookSelect.disabled=true;chapterSelect.disabled=true;verseSelect.disabled=true;
books.forEach(book=>{const o=document.createElement("option");o.value=book.id;o.textContent=book.name;bookSelect.append(o);});
function prepareKjvMarkup(value,reviewed){let s=String(value||"");if(!reviewed){s=s.replace(/<(?:RF|FI|FR|FO)\b[^>]*>[\s\S]*?<\/(?:RF|FI|FR|FO)>/gi," ");s=s.replace(/([.!?])\s+([^.!?]*?:\s*(?:Heb\.|Or\b|Chald\.|Gr\.)[\s\S]*)$/i,"$1");}return s;}
function markupToText(value){const h=document.createElement("div");h.innerHTML=String(value||"");return h.textContent||h.innerText||"";}
function cleanKjvText(value,reviewed){let s=prepareKjvMarkup(value,reviewed);s=s.replace(/<S\b[^>]*>[\s\S]*?<\/S>/gi," ").replace(/\[\[STRONG:[HG]\d+\]\]/gi," ");return markupToText(s).replace(/\s+/g," ").replace(/\s+([,.;:!?])/g,"$1").trim();}
function appendTaggedStrongVerseText(target,verse){const text=String(verse&&verse.t||"");const words=Array.isArray(verse&&verse.w)?verse.w:[];let cursor=0;const lower=text.toLocaleLowerCase();for(const item of words){if(!Array.isArray(item)||typeof item[0]!=="string")continue;const token=item[0],codes=Array.isArray(item[1])?item[1]:[];let matched=token,index=lower.indexOf(matched.toLocaleLowerCase(),cursor);if(index<0){matched=token.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}'’\-]+$/gu,"");if(matched)index=lower.indexOf(matched.toLocaleLowerCase(),cursor);}if(index<0)continue;target.append(document.createTextNode(text.slice(cursor,index)));const end=index+matched.length;target.append(document.createTextNode(text.slice(index,end)));for(const raw of codes){const code=String(raw).toUpperCase();if(!/^[HG]\d+$/.test(code))continue;const link=document.createElement("button");link.type="button";link.className="strong-link";link.textContent=code;link.setAttribute("aria-label","Open Strong's entry "+code);link.addEventListener("click",()=>openStrongEntry(code));target.append(link);}cursor=end;}target.append(document.createTextNode(text.slice(cursor)));}
function appendKjvVerseText(target,value,reviewed,showStrong,book){const source=prepareKjvMarkup(value,reviewed);if(!showStrong){target.append(document.createTextNode(cleanKjvText(value,reviewed)));return;}const prefix=books.findIndex(item=>item.id===book.id)<39?"H":"G",pattern=/<S\b[^>]*>\s*([HG]?\d+)\s*<\/S>|\[\[STRONG:([HG]\d+)\]\]/gi;let match,last=0;while((match=pattern.exec(source))){target.append(document.createTextNode(markupToText(source.slice(last,match.index))));const raw=String(match[1]||match[2]||"").toUpperCase(),code=/^[HG]/.test(raw)?raw:prefix+raw,link=document.createElement("button");link.type="button";link.className="strong-link";link.textContent=code;link.setAttribute("aria-label","Open Strong's entry "+code);link.addEventListener("click",()=>openStrongEntry(code));target.append(link);last=pattern.lastIndex;}target.append(document.createTextNode(markupToText(source.slice(last))));}
function cleanKjvFootnoteText(value){let decoded=String(value||"");for(let i=0;i<3;i++){const area=document.createElement("textarea");area.innerHTML=decoded;const next=area.value;if(next===decoded)break;decoded=next;}const node=document.createElement("div");node.innerHTML=decoded;return(node.textContent||node.innerText||decoded).replace(/\s+/g," ").replace(/\s+([,.;:!?])/g,"$1").trim();}
function extractKjvFootnotes(value,reviewed=false,stored=[]){let source=String(value||""),notes=Array.isArray(stored)?stored.map(item=>cleanKjvFootnoteText(item&&typeof item==="object"?(item.text||item.content||item.value||""):item)).filter(Boolean):[];if(!reviewed){source=source.replace(/<(?:RF|FI|FR|FO)\b[^>]*>([\s\S]*?)<\/(?:RF|FI|FR|FO)>/gi,(_,note)=>{const clean=cleanKjvFootnoteText(note);if(clean)notes.push(clean);return" ";});source=source.replace(/([.!?])\s+([^.!?]*?:\s*(?:Heb\.|Or\b|Chald\.|Gr\.)[\s\S]*)$/i,(_,end,marginal)=>{const clean=cleanKjvFootnoteText(marginal);if(clean)notes.push(clean);return end;});}return{scripture:source,notes:[...new Set(notes)]};}
function appendKjvFootnotes(target,notes,inline=false){if(!notes.length)return;const block=document.createElement(inline?"span":"div");block.className="bible-footnote";const label=document.createElement("strong");label.textContent="† Footnote";block.append(label,document.createTextNode(" "+notes.join(" · ")));target.append(block);}
let strongWorker=null,strongWorkerRequest=0;const strongWorkerPending=new Map();
function lookupStrongEntry(code){return new Promise((resolve,reject)=>{try{if(!strongWorker){strongWorker=new Worker("./strongs-lexicon-worker.js");strongWorker.onmessage=event=>{const data=event.data||{},pending=strongWorkerPending.get(data.id);if(!pending)return;strongWorkerPending.delete(data.id);if(data.error)pending.reject(new Error(data.error));else pending.resolve(data.entry||null);};strongWorker.onerror=()=>{for(const pending of strongWorkerPending.values())pending.reject(new Error("The background lexicon worker failed."));strongWorkerPending.clear();strongWorker.terminate();strongWorker=null;};}const id=++strongWorkerRequest;strongWorkerPending.set(id,{resolve,reject});strongWorker.postMessage({id,code:String(code).toUpperCase()});}catch(error){reject(error);}});}
async function openStrongEntry(code){strongDialogTitle.textContent="Strong's Lexicon · "+code;strongDialogBody.textContent="Loading the offline Hebrew or Greek entry in the background…";strongDialog.hidden=false;try{const entry=await lookupStrongEntry(code);if(!entry){strongDialogBody.textContent="No lexicon entry was found for "+code+".";return;}strongDialogBody.replaceChildren();const heading=document.createElement("strong");heading.className="strong-entry-heading";heading.textContent=(entry.topic||code)+" · "+(entry.lexeme||"");const transliteration=document.createElement("p");transliteration.className="strong-entry-meta";transliteration.textContent=[entry.language,entry.transliteration,entry.pronunciation].filter(Boolean).join(" · ");const definition=document.createElement("p");definition.className="strong-entry-definition";definition.textContent=entry.definition||entry.short_definition||"No definition is available.";const source=document.createElement("p");source.className="strong-entry-source";source.textContent="James Strong's Hebrew and Greek dictionaries (1890/1894), digitised by Open Scriptures. Public-domain source text.";strongDialogBody.append(heading,transliteration,definition,source);}catch(error){strongDialogBody.textContent="The offline Strong's entry could not be loaded: "+(error&&error.message?error.message:"Unknown error");}}
strongDialogClose.addEventListener("click",()=>{strongDialog.hidden=true;});strongDialog.addEventListener("click",event=>{if(event.target===strongDialog)strongDialog.hidden=true;});
async function loadBook(book){if(packs.has(book.id))return packs.get(book.id);status.textContent="Loading "+book.name+" from the offline library…";const r=await fetch("./offline-library/bible/KJV/"+book.id+".json");if(!r.ok)throw new Error(book.name+" offline data could not be opened ("+r.status+").");const p=await r.json();if(!p||!Array.isArray(p["1"])||!Array.isArray(p[String(book.chapters)]))throw new Error(book.name+" data pack is incomplete or has an unexpected format.");packs.set(book.id,p);return p;}
async function loadStrongChapter(book,ch){const key=book.id+":"+ch;if(strongChapterCache.has(key))return strongChapterCache.get(key);const bookNo=books.findIndex(item=>item.id===book.id)+1;if(bookNo<1)throw new Error("Unknown Bible book for Strong's edition.");const url="./offline-library/bible/KJV-Strong/"+String(bookNo).padStart(2,"0")+"/"+String(ch).padStart(3,"0")+".json";status.textContent="Loading "+book.name+" "+ch+" with offline Strong's references…";const response=await fetch(url);if(!response.ok)throw new Error("Strong's KJV chapter is not available offline ("+response.status+").");const data=await response.json();if(!data||typeof data!=="object")throw new Error("Strong's KJV chapter has an invalid format.");strongChapterCache.set(key,data);return data;}
async function render(book,ch,p,requestedVerse=activeVerse,strongPack=null,renderToken=requestToken){
 const rows=p[String(ch)];
 if(!Array.isArray(rows)||!rows.length)throw new Error(book.name+" "+ch+" is not available in this offline pack.");
 const ordered=rows.slice().sort((a,b)=>Number(a.verse)-Number(b.verse));
 const validVerses=ordered.filter(v=>v&&Number.isInteger(Number(v.verse))&&Number(v.verse)>0);
 if(!validVerses.length)throw new Error(book.name+" "+ch+" contains no selectable verses.");
 const layout=localStorage.getItem("dw_scriptureLayout")==="paragraph"?"paragraph":"verse";
 const {renderChapter}=await import("./data/bible-reader-renderer.mjs");
 let referenceMap=null;
 if(layout==="paragraph"&&!ordered.some((v,i)=>i>0&&v.paragraphStart===true)){
  try{const loader=await import("./data/paragraph-reference-loader.mjs");referenceMap=await loader.loadBsbParagraphMap();}
  catch(error){console.warn("BSB paragraph reference map unavailable; using safe verse layout.",error);}
 }
 const renderVerse=v=>{
  const inline=layout==="paragraph";
  const q=document.createElement(inline?"span":"p");
  q.className="verse-row";
  q.id="bible-verse-"+Number(v.verse);
  if(savedHighlights.has(highlightKey(book,ch,Number(v.verse))))q.classList.add("saved-highlight");
  const n=document.createElement("span");n.className="verse-number";n.textContent=String(v.verse);q.append(n);
  const tagged=strongPack&&strongPack[String(v.verse)];
  const footnotes=extractKjvFootnotes(v.text,v.footnotesReviewed===true,v.footnotes);
  if(editionSelect.value==="strongs"){
   if(!tagged||typeof tagged.t!=="string"||!Array.isArray(tagged.w))throw new Error("Strong's word alignment is missing for "+book.name+" "+ch+":"+v.verse+".");
   appendTaggedStrongVerseText(q,tagged);
  }else appendKjvVerseText(q,footnotes.scripture,true,false,book);
  appendKjvFootnotes(q,footnotes.notes,inline);
  return q;
 };
 const options=referenceMap?{referenceMap,targetContext:{book:book.id,chapter:ch}}:{};
 if(renderToken!==requestToken)return;
 // Use the new isolated renderer for both display modes; the existing
 // selection, search, Strong's, saved-highlight and native audio layers remain.
 renderChapter(versesHost,ordered,renderVerse,layout,options);
 if(pendingSearchTerm)applySearchMarks(pendingSearchTerm);
 const hasRequestedVerse=Number(requestedVerse)>0&&validVerses.some(v=>Number(v.verse)===Number(requestedVerse));
 activeVerse=hasRequestedVerse?Number(requestedVerse):Number(validVerses[0].verse);
 $("reader-range-start").value=String(activeVerse);$("reader-range-end").value=String(activeVerse);
 verseSelect.value=hasRequestedVerse?String(activeVerse):"";verseSelect.disabled=false;
 const selected=document.getElementById("bible-verse-"+activeVerse);
 if(selected&&hasRequestedVerse){selected.classList.add("selected-verse");selected.scrollIntoView({block:"center",behavior:"auto"});}
 status.textContent=hasRequestedVerse?book.name+" "+ch+":"+activeVerse+" · King James Version · available offline":book.name+" "+ch+" · Choose a verse from the selector to jump to it.";
 syncWheelSelectors();syncReaderSticky();
}
async function openChapter(book,ch,targetVerse=1,openVersePicker=false){activeBook=book;activeChapter=Math.max(1,Math.min(book.chapters,Number(ch)||1));const chooseVerse=Number(targetVerse)===0;activeVerse=chooseVerse?1:(Number(targetVerse)||1);const token=++requestToken;bookSelect.value=book.id;chapterSelect.replaceChildren();for(let i=1;i<=book.chapters;i++){const o=document.createElement("option");o.value=String(i);o.textContent=String(i);chapterSelect.append(o);}chapterSelect.value=String(activeChapter);chapterSelect.disabled=false;const count=verseCounts&&verseCounts[book.id]&&Number(verseCounts[book.id][String(activeChapter)]);if(!count){verseSelect.disabled=true;status.textContent="Offline verse-count data is unavailable for this chapter.";return;}verseSelect.replaceChildren();const placeholder=document.createElement("option");placeholder.value="";placeholder.textContent="Choose verse…";verseSelect.append(placeholder);for(let i=1;i<=count;i++){const o=document.createElement("option");o.value=String(i);o.textContent=String(i);verseSelect.append(o);}activeVerse=Math.max(1,Math.min(count,activeVerse));verseSelect.value=chooseVerse?"":String(activeVerse);verseSelect.disabled=false;syncReaderSticky();if(openVersePicker)setTimeout(()=>openPicker(verseSelect),80);try{const p=packs.get(book.id)||await loadBook(book);if(token!==requestToken)return;let strongPack=null;if(editionSelect.value==="strongs"){strongPack=await loadStrongChapter(book,activeChapter);if(token!==requestToken)return;}await render(book,activeChapter,p,chooseVerse?0:activeVerse,strongPack,token);}catch(e){if(token!==requestToken)return;versesHost.replaceChildren();status.textContent=e&&e.message?e.message:"The Bible chapter could not be loaded.";}}
window.addEventListener("dw365:scripture-layout-change",()=>{if(versesHost.childElementCount)openChapter(activeBook,activeChapter,activeVerse);});
function openPicker(select){if(!select||select.disabled)return;if(window.DW365Selects?.open(select))return;try{if(typeof select.showPicker==="function")select.showPicker();else select.focus();}catch(_){select.focus();}}
function move(delta){const i=books.findIndex(b=>b.id===activeBook.id);let b=activeBook,c=activeChapter+delta;if(c<1&&i>0){b=books[i-1];c=b.chapters;}else if(c>b.chapters&&i<books.length-1){b=books[i+1];c=1;}else if(c<1||c>b.chapters)return;openChapter(b,c);}
$("reader-sticky-book")?.addEventListener("change",()=>{const chosen=books.find(b=>b.id===$("reader-sticky-book").value)||books[0];openChapter(chosen,1,0);setTimeout(()=>openPicker($("reader-sticky-chapter")),0);});$("reader-sticky-chapter")?.addEventListener("change",()=>{openChapter(activeBook,Number($("reader-sticky-chapter").value)||1,0);setTimeout(()=>openPicker($("reader-sticky-verse")),80);});$("reader-sticky-verse")?.addEventListener("change",()=>{const n=Number($("reader-sticky-verse").value);if(n)selectReaderVerse(n);});$("reader-sticky-pause")?.addEventListener("click",()=>$("reader-audio-pause").click());$("reader-sticky-stop")?.addEventListener("click",()=>$("reader-audio-stop").click());bookSelect.addEventListener("change",()=>{const chosen=books.find(b=>b.id===bookSelect.value)||books[0];openChapter(chosen,1,0);setTimeout(()=>{window.DW365Selects?.refresh(chapterSelect);openPicker(chapterSelect);},100);});editionSelect.addEventListener("change",()=>openChapter(activeBook,activeChapter,activeVerse));chapterSelect.addEventListener("change",()=>openChapter(activeBook,chapterSelect.value,0,true));verseSelect.addEventListener("change",()=>{const nextVerse=Number(verseSelect.value);if(Number.isInteger(nextVerse)&&nextVerse>0)selectReaderVerse(nextVerse);});
function syncWheelSelectors(){
 const wb=$("reader-wheel-book"),wc=$("reader-wheel-chapter"),wv=$("reader-wheel-verse");if(!wb||!wc||!wv)return;
 if(!wb.options.length)books.forEach(book=>{const o=document.createElement("option");o.value=book.id;o.textContent=book.name;wb.append(o);});
 wb.value=activeBook.id;wc.replaceChildren();for(let n=1;n<=activeBook.chapters;n++){const o=document.createElement("option");o.value=String(n);o.textContent=String(n);wc.append(o);}wc.value=String(activeChapter);
 const count=Number(verseCounts?.[activeBook.id]?.[String(activeChapter)]||1);wv.replaceChildren();const placeholder=document.createElement("option");placeholder.value="";placeholder.textContent="Choose";wv.append(placeholder);for(let n=1;n<=count;n++){const o=document.createElement("option");o.value=String(n);o.textContent=String(n);wv.append(o);}wv.value=verseSelect.value?String(activeVerse):"";
}
$("reader-wheel-book")?.addEventListener("change",()=>{const book=books.find(item=>item.id===$("reader-wheel-book").value);if(book)openChapter(book,1,0);});
$("reader-wheel-chapter")?.addEventListener("change",()=>openChapter(activeBook,Number($("reader-wheel-chapter").value)||1,0,false));
$("reader-wheel-verse")?.addEventListener("change",()=>selectReaderVerse(Number($("reader-wheel-verse").value)));
$("reader-wheel-open")?.addEventListener("click",()=>{const verse=Number($("reader-wheel-verse").value);if(!verse){status.textContent="Choose a verse in the wheel selector first.";return;}openChapter(activeBook,Number($("reader-wheel-chapter").value)||activeChapter,verse);});
function parseTypedReference(raw){
 const value=String(raw||"").trim();const match=value.match(/^(.+?)\s+(\d{1,3})(?::(\d{1,3})(?:\s*[-–]\s*(\d{1,3}))?)?$/);
 if(!match)return null;const name=match[1].trim().toLocaleLowerCase();const book=books.find(item=>item.name.toLocaleLowerCase()===name||item.id.toLocaleLowerCase()===name||item.name.toLocaleLowerCase().replace(/\s/g,"")===name.replace(/\s/g,""));
 if(!book)return null;return{book,chapter:Number(match[2]),verse:Number(match[3]||1),endVerse:Number(match[4]||match[3]||1)};
}
$("reader-reference-go")?.addEventListener("click",async()=>{const parsed=parseTypedReference($("reader-reference-input").value);const out=$("reader-reference-status");if(!parsed){out.textContent="Enter a reference such as John 3:16 or Psalm 23.";return;}if(parsed.chapter<1||parsed.chapter>parsed.book.chapters){out.textContent="That chapter is outside the selected book.";return;}await openChapter(parsed.book,parsed.chapter,parsed.verse);$("reader-range-start").value=String(parsed.verse);$("reader-range-end").value=String(parsed.endVerse);out.textContent=parsed.book.name+" "+parsed.chapter+":"+parsed.verse+(parsed.endVerse!==parsed.verse?"-"+parsed.endVerse:"")+" opened.";});
$("reader-reference-input")?.addEventListener("keydown",event=>{if(event.key==="Enter")$("reader-reference-go").click();});
$("reader-reference-voice")?.addEventListener("click",()=>{
 const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition,out=$("reader-reference-status");
 if(!Recognition){out.textContent="Voice typing is not supported by this Android WebView. Use the reference field or your keyboard microphone.";return;}
 const recognition=new Recognition();recognition.lang="en-US";recognition.continuous=false;recognition.interimResults=false;
 out.textContent="Listening for a Bible reference…";
 recognition.onresult=event=>{$("reader-reference-input").value=event.results?.[0]?.[0]?.transcript||"";out.textContent="Voice reference captured. Tap Go to open it.";};
 recognition.onerror=event=>{out.textContent="Voice input unavailable: "+(event.error||"permission or recognition error")+". You can use keyboard voice typing.";};
 recognition.onend=()=>{if(out.textContent==="Listening for a Bible reference…")out.textContent="No reference captured. Try again or type it.";};
 try{recognition.start();}catch{out.textContent="Voice input could not start. Use your keyboard microphone instead.";}
});

function visibleVerseText(number){const row=document.getElementById("bible-verse-"+number);if(!row)return"";const clone=row.cloneNode(true);clone.querySelector(".verse-number")?.remove();clone.querySelectorAll(".strong-link").forEach(node=>node.remove());return clone.textContent.replace(/\s+/g," ").trim();}
function syncReaderSticky(){const b=$("reader-sticky-book"),ch=$("reader-sticky-chapter"),v=$("reader-sticky-verse");if(!b||!ch||!v)return;if(!b.options.length)books.forEach(book=>{const o=document.createElement("option");o.value=book.id;o.textContent=book.name.replace(/^(\d)\s+/,"$1").split(/\s+/).map((part,index)=>index===0&&/^\d$/.test(part)?part:part.slice(0,3)).join(" ");b.append(o);});b.value=activeBook.id;ch.replaceChildren();for(let n=1;n<=activeBook.chapters;n++){const o=document.createElement("option");o.value=String(n);o.textContent=String(n);ch.append(o);}ch.value=String(activeChapter);const count=Number(verseCounts?.[activeBook.id]?.[String(activeChapter)]||0);v.replaceChildren();const placeholder=document.createElement("option");placeholder.value="";placeholder.textContent="Verse";v.append(placeholder);for(let n=1;n<=count;n++){const o=document.createElement("option");o.value=String(n);o.textContent=String(n);v.append(o);}v.value=verseSelect.value?String(activeVerse):"";}
function selectReaderVerse(number){const previous=document.getElementById("bible-verse-"+activeVerse);if(previous)previous.classList.remove("selected-verse");activeVerse=Number(number)||1;verseSelect.value=String(activeVerse);$("reader-range-start").value=String(activeVerse);$("reader-range-end").value=String(activeVerse);if($("reader-wheel-verse"))$("reader-wheel-verse").value=String(activeVerse);const row=document.getElementById("bible-verse-"+activeVerse);if(row){row.classList.add("selected-verse");row.scrollIntoView({behavior:"smooth",block:"center"});status.textContent=activeBook.name+" "+activeChapter+":"+activeVerse+" · King James Version · available offline";}syncReaderSticky();}
versesHost.addEventListener("click",event=>{if(event.target.closest("button"))return;const row=event.target.closest(".verse-row");if(row){const number=Number(row.id.replace("bible-verse-",""));if(number>0)selectReaderVerse(number);}});
$("reader-copy-verse").addEventListener("click",async()=>{const text=selectedRangeText();if(!text){status.textContent="Choose a valid verse range to copy.";return;}try{await navigator.clipboard.writeText(text);const{start,end}=rangeBounds();status.textContent=`${activeBook.name} ${activeChapter}:${start}-${end} copied.`;}catch(error){status.textContent="Copy is unavailable in this Android WebView."; }});
$("reader-highlight-verse").addEventListener("click",()=>{const{start,end}=rangeBounds();for(let n=start;n<=end;n++){const key=highlightKey(activeBook,activeChapter,n),row=document.getElementById("bible-verse-"+n);if(!row)continue;if(savedHighlights.has(key)){savedHighlights.delete(key);row.classList.remove("saved-highlight");}else{savedHighlights.add(key);row.classList.add("saved-highlight");}}try{localStorage.setItem("dw365-reader-highlights",JSON.stringify([...savedHighlights]));}catch{}status.textContent=`${activeBook.name} ${activeChapter}:${start}-${end} highlight updated.`;});
function searchBooksForScope(scope){
 const groups={
  pentateuch:["GEN","EXO","LEV","NUM","DEU"],
  prophets:["JOS","JDG","1SA","2SA","1KI","2KI","ISA","JER","EZK","HOS","JOL","AMO","OBA","JON","MIC","NAM","HAB","ZEP","HAG","ZEC","MAL"],
  writings:["RUT","1CH","2CH","EZR","NEH","EST","JOB","PSA","PRO","ECC","SNG","LAM","DAN"],
  "gospels-acts":["MAT","MRK","LUK","JHN","ACT"],
  pauline:["ROM","1CO","2CO","GAL","EPH","PHP","COL","1TH","2TH","1TI","2TI","TIT","PHM"],
  general:["HEB","JAS","1PE","2PE","1JN","2JN","3JN","JUD"],
  revelation:["REV"],
  "old-testament":books.slice(0,39).map(book=>book.id),
  "new-testament":books.slice(39).map(book=>book.id)
 };
 if(scope==="chapter"||scope==="book")return [activeBook];
 if(groups[scope])return books.filter(book=>groups[scope].includes(book.id));
 return books;
}
$("reader-search-button").addEventListener("click",async()=>{
 const query=$("reader-search-input").value.trim(),scope=$("reader-search-scope").value,host=$("reader-search-results");
 host.replaceChildren();pendingSearchTerm=query;
 if(!query){status.textContent="Enter a word or phrase to search.";return;}
 const results=[],targets=searchBooksForScope(scope),limit=300;
 const scan=async book=>{
  const pack=await loadBook(book),chapters=scope==="chapter"?[activeChapter]:Object.keys(pack).map(Number).sort((x,y)=>x-y);
  for(const ch of chapters){for(const row of pack[String(ch)]||[]){if(row.verse===undefined)continue;const text=cleanKjvText(row.text,row.footnotesReviewed===true);if(text.toLocaleLowerCase().includes(query.toLocaleLowerCase()))results.push({book,chapter:ch,verse:Number(row.verse),text});if(results.length>=limit)return;}}
 };
 try{
  status.textContent="Searching "+(scope==="chapter"?activeBook.name+" "+activeChapter:scope==="book"?activeBook.name:scope==="bible"?"all 66 Bible books":$("reader-search-scope").selectedOptions[0].textContent)+"…";
  for(const book of targets){await scan(book);if(results.length>=limit)break;}
  if(!results.length){status.textContent="No matches found.";return;}
  results.forEach((item,index)=>{
   const button=document.createElement("button");button.type="button";button.className="secondary";
   const label=document.createElement("strong");label.textContent=item.book.name+" "+item.chapter+":"+item.verse;
   const excerpt=document.createElement("span");excerpt.append(document.createTextNode(" · "));appendSearchExcerpt(excerpt,item.text,query);button.append(label,excerpt);
   button.addEventListener("click",async()=>{pendingSearchTerm=query;await openChapter(item.book,item.chapter,item.verse);const row=document.getElementById("bible-verse-"+item.verse);if(row){row.classList.add("search-hit");applySearchMarks(query);row.scrollIntoView({behavior:"smooth",block:"center"});}status.textContent=item.book.name+" "+item.chapter+":"+item.verse+" · Result "+(index+1)+" of "+results.length;});
   host.append(button);
  });
  status.textContent=results.length+(results.length===limit?" or more":"")+" search results. Select a result to open it.";
 }catch(error){status.textContent="Search failed: "+(error?.message||"offline Bible data unavailable");}
});
$("reader-search-close")?.addEventListener("click",()=>{$("reader-search-results").replaceChildren();pendingSearchTerm="";versesHost.querySelectorAll("mark").forEach(mark=>mark.replaceWith(document.createTextNode(mark.textContent)));versesHost.querySelectorAll(".search-hit").forEach(row=>row.classList.remove("search-hit"));status.textContent="Search results closed.";});
$("reader-remove-highlight")?.addEventListener("click",()=>{const{start,end}=rangeBounds();for(let n=start;n<=end;n++){savedHighlights.delete(highlightKey(activeBook,activeChapter,n));document.getElementById("bible-verse-"+n)?.classList.remove("saved-highlight");}try{localStorage.setItem("dw365-reader-highlights",JSON.stringify([...savedHighlights]));}catch{}status.textContent=activeBook.name+" "+activeChapter+":"+start+"-"+end+" highlight removed.";});
$("reader-search-input").addEventListener("keydown",event=>{if(event.key==="Enter")$("reader-search-button").click();});
$("reader-range-start").addEventListener("change",()=>{const range=rangeBounds();$("reader-range-start").value=String(range.start);$("reader-range-end").value=String(range.end);});
$("reader-range-end").addEventListener("change",()=>{const range=rangeBounds();$("reader-range-start").value=String(range.start);$("reader-range-end").value=String(range.end);});
async function fetchReaderCompareVerse(abbr,config){const url=new URL("https://silent-cherry-b51a.biodunsoretire.workers.dev/api/chapter");url.searchParams.set("bibleId",config.id);url.searchParams.set("chapterId",activeBook.id+"."+activeChapter);const response=await fetch(url.toString());if(!response.ok)throw new Error("HTTP "+response.status);const result=await response.json(),doc=new DOMParser().parseFromString(String(result.data?.content||""),"text/html");const selector="span.v[data-number], span.v[data-sid], span.v[data-eid], [data-number][data-sid], [data-number][data-eid]";const markers=[...doc.body.querySelectorAll(selector)].filter(el=>!el.parentElement?.closest(selector));for(let i=0;i<markers.length;i++){const raw=markers[i].getAttribute("data-number")||markers[i].getAttribute("data-sid")||markers[i].getAttribute("data-eid")||"";const match=raw.match(/(?:^|[\s:])(\d+[a-z]?)(?:\s*[-–]\s*(\d+[a-z]?))?\s*$/i);if(!match||Number.parseInt(match[1],10)!==activeVerse)continue;const range=document.createRange();range.setStartAfter(markers[i]);if(markers[i+1])range.setEndBefore(markers[i+1]);else range.setEnd(doc.body,doc.body.childNodes.length);const holder=document.createElement("div");holder.append(range.cloneContents());return(holder.textContent||"").replace(/\s+/g," ").trim();}throw new Error("Verse not found");}
let compareRequestToken=0;
$("reader-compare-verse").addEventListener("click",async()=>{const box=$("reader-compare-box");if(!box.hidden){box.hidden=true;compareRequestToken++;return;}const token=++compareRequestToken;box.hidden=false;box.textContent="Loading translation comparison…";const configs={NLT:{id:"d6e14a625393b4da-01",name:"New Living Translation"},AMP:{id:"a81b73293d3080c9-01",name:"Amplified Bible"},MSG:{id:"6f11a7de016f942e-01",name:"The Message"}};const rows=[{name:"KJV",text:visibleVerseText(activeVerse)}];await Promise.all(Object.entries(configs).map(async([abbr,config])=>{try{rows.push({name:abbr,text:await fetchReaderCompareVerse(abbr,config)});}catch(error){rows.push({name:abbr,text:"Not available ("+(error?.message||"offline") +")."});}}));if(token!==compareRequestToken||box.hidden)return;box.replaceChildren();const heading=document.createElement("strong");heading.textContent=activeBook.name+" "+activeChapter+":"+activeVerse+" · Translation comparison";box.append(heading);rows.forEach(row=>{const p=document.createElement("p");const strong=document.createElement("strong");strong.textContent=row.name+": ";p.append(strong,document.createTextNode(row.text));box.append(p);});});
function chapterQueue(book,ch){const pack=packs.get(book.id);const rows=pack?.[String(ch)]||[];return rows.filter(row=>row.verse!==undefined).map(row=>({book:book.name,chapter:Number(ch),verse:Number(row.verse),text:cleanKjvText(row.text,row.footnotesReviewed===true),label:book.name+" "+ch+":"+row.verse})).filter(item=>item.text);}
async function startReaderAudio(mode){if(!readerAudio){$("reader-audio-status").textContent="Native background audio is unavailable in this build.";return;}try{let queue=[];if(mode==="verse"){const text=visibleVerseText(activeVerse);queue=[{book:activeBook.name,chapter:activeChapter,verse:activeVerse,text,label:activeBook.name+" "+activeChapter+":"+activeVerse}];}else{const pack=packs.get(activeBook.id)||await loadBook(activeBook);queue=chapterQueue(activeBook,activeChapter);if(!queue.length)throw new Error("No readable verses in this chapter.");}if(mode==="continuous"){const index=books.findIndex(book=>book.id===activeBook.id);continuousNextBook=index;continuousNextChapter=activeChapter+1;if(continuousNextChapter>activeBook.chapters){continuousNextBook++;continuousNextChapter=1;}}await readerAudio.start({queue,rate:1,voice:"",language:"en-US",repeat:false,title:"Daily Word 365 · Bible Reader",context:mode==="continuous"?"reader-continuous":"reader",refillEnabled:mode==="continuous"});$("reader-audio-status").textContent=mode==="verse"?"Reading selected verse.":mode==="continuous"?"Continuous reading started.":"Reading chapter."; }catch(error){$("reader-audio-status").textContent="Could not start audio: "+(error?.message||"native service unavailable");}}
async function refillContinuousAudio(){if(continuousRefillBusy||!readerAudio)return;continuousRefillBusy=true;try{const queue=[];while(queue.length<110&&continuousNextBook<books.length){const book=books[continuousNextBook];const pack=packs.get(book.id)||await loadBook(book);const rows=chapterQueue(book,continuousNextChapter);queue.push(...rows);continuousNextChapter++;if(continuousNextChapter>book.chapters){continuousNextBook++;continuousNextChapter=1;}}if(queue.length)await readerAudio.append({queue});else await readerAudio.refillFailed();}catch(error){$("reader-audio-status").textContent="Continuous reading could not load the next chapter: "+(error?.message||"offline");try{await readerAudio.refillFailed();}catch{}}finally{continuousRefillBusy=false;}}
let spokenVerseKey="",spokenStateSequence=0;
function parseSpokenReference(state){
 const raw=String(state.label||state.currentLabel||state.utteranceLabel||"").replace(/^Reading\s+/i,"").trim();
 const directBook=String(state.book||state.bookName||"").trim();
 const directChapter=Number(state.chapter),directVerse=Number(state.verse);
 if(directBook&&directChapter>0&&directVerse>0){
  const found=books.find(item=>item.id.toLowerCase()===directBook.toLowerCase()||item.name.toLocaleLowerCase()===directBook.toLocaleLowerCase());
  if(found)return{book:found,chapter:directChapter,verse:directVerse};
 }
 // Match against the complete canonical book list, longest names first. This
 // accepts native labels with optional suffixes while avoiding partial book matches.
 for(const book of [...books].sort((a,b)=>b.name.length-a.name.length)){
  const prefix=book.name.toLocaleLowerCase()+" ";
  if(!raw.toLocaleLowerCase().startsWith(prefix))continue;
  const match=raw.slice(book.name.length).match(/^\s*(\d+)\s*[:.]\s*(\d+)/);
  if(match)return{book,chapter:Number(match[1]),verse:Number(match[2])};
 }
 return null;
}
async function handleReaderAudioState(state){
 if(!state)return;
 const sequence=++spokenStateSequence;
 const context=String(state.context||"").toLowerCase();
 const readerContext=context==="reader"||context==="reader-continuous"||context.includes("bible-reader");
 if(context==="reader-continuous"&&state.needMore)await refillContinuousAudio();
 if(sequence!==spokenStateSequence)return;
 const activeBible=window.DailyWordHybridNavigation?.getActive?.()==="bible";
 const trackReader=readerContext||activeBible;
 if(trackReader&&state.status)$("reader-audio-status").textContent=state.status;
 if(trackReader){
  $("reader-audio-pause").textContent=state.paused?"Resume":"Pause";
  $("reader-sticky-pause").textContent=state.paused?"Resume":"Pause";
 }
 const reference=parseSpokenReference(state);
 if(trackReader&&reference){
  const {book,chapter,verse}=reference;
  if(chapter<1||chapter>book.chapters||verse<1)return;
  const key=book.id+":"+chapter+":"+verse;
  if(book.id!==activeBook.id||chapter!==activeChapter)await openChapter(book,chapter,verse);
  if(sequence!==spokenStateSequence)return;
  const row=document.getElementById("bible-verse-"+verse);
  if(row){
   if(key!==spokenVerseKey)versesHost.querySelectorAll(".verse-row.tts-speaking").forEach(item=>item.classList.remove("tts-speaking"));
   selectReaderVerse(verse);
   row.classList.add("tts-speaking");
   row.setAttribute("aria-current","true");
   if(key!==spokenVerseKey)row.scrollIntoView({behavior:"smooth",block:"center"});
   spokenVerseKey=key;
   syncReaderSticky();
  }
 }
 if(state.status==="Stopped"||state.status==="Finished reading"){
  versesHost.querySelectorAll(".verse-row.tts-speaking").forEach(row=>{row.classList.remove("tts-speaking");row.removeAttribute("aria-current");});
  spokenVerseKey="";
  $("reader-audio-pause").textContent="Pause";
  $("reader-sticky-pause").textContent="Pause";
 }
}
if(readerAudio?.addListener)readerAudio.addListener("state",handleReaderAudioState);
$("reader-audio-verse").addEventListener("click",()=>startReaderAudio("verse"));
$("reader-audio-chapter").addEventListener("click",()=>startReaderAudio("chapter"));
$("reader-audio-continuous").addEventListener("click",()=>startReaderAudio("continuous"));
let readerAudioPaused=false;
$("reader-audio-pause").addEventListener("click",async()=>{if(!readerAudio)return;try{if(readerAudioPaused){await readerAudio.resume();readerAudioPaused=false;$("reader-audio-pause").textContent="Pause";}else{await readerAudio.pause();readerAudioPaused=true;$("reader-audio-pause").textContent="Resume";}}catch(error){$("reader-audio-status").textContent="Audio control failed: "+(error?.message||"unknown error");}});
$("reader-audio-stop").addEventListener("click",async()=>{if(readerAudio){try{await readerAudio.stop();}catch{}}readerAudioPaused=false;$("reader-audio-pause").textContent="Pause";$("reader-audio-status").textContent="Bible audio stopped.";});
let swipeStart=null;versesHost.addEventListener("pointerdown",event=>{if(event.pointerType==="mouse")return;swipeStart={x:event.clientX,y:event.clientY};},{passive:true});versesHost.addEventListener("pointerup",event=>{if(!swipeStart)return;const dx=event.clientX-swipeStart.x,dy=event.clientY-swipeStart.y;swipeStart=null;if(Math.abs(dx)>=65&&Math.abs(dx)<125&&Math.abs(dx)>Math.abs(dy)*1.35)move(dx<0?1:-1);},{passive:true});versesHost.addEventListener("pointercancel",()=>{swipeStart=null;},{passive:true});(async()=>{try{const response=await fetch("./offline-library/bible/KJV/verse-counts.json");if(!response.ok)throw new Error("Offline verse-count metadata could not be loaded.");verseCounts=await response.json();bookSelect.disabled=false;chapterSelect.disabled=false;syncWheelSelectors();syncReaderSticky();await openChapter(books[0],1);}catch(error){status.textContent=error&&error.message?error.message:"The offline verse selector could not be prepared.";}})();

window.DailyWordHybridReader = {
  async openStrongEntry(code) { return openStrongEntry(code); },
  async openReference(bookName, chapter, verse = 1) {
    const normalized = String(bookName || "").trim().toLocaleLowerCase();
    const book = books.find(item => item.name.toLocaleLowerCase() === normalized || item.id.toLocaleLowerCase() === normalized);
    if (!book) throw new Error("Bible book not found: " + bookName);
    await openChapter(book, Number(chapter) || 1, Number(verse) || 1);
    document.getElementById("bible-reader")?.scrollIntoView({ behavior: "smooth", block: "start" });
  },
  async getVerseText(bookName, chapter, verse) {
    const normalized = String(bookName || "").trim().toLocaleLowerCase();
    const book = books.find(item => item.name.toLocaleLowerCase() === normalized || item.id.toLocaleLowerCase() === normalized);
    if (!book) throw new Error("Bible book not found: " + bookName);
    const pack = await loadBook(book);
    const rows = pack[String(Number(chapter))] || [];
    const row = rows.find(item => Number(item.verse) === Number(verse));
    if (!row) throw new Error("Verse not found: " + book.name + " " + chapter + ":" + verse);
    return cleanKjvText(row.text, row.footnotesReviewed === true);
  },
  async getChapterVerses(bookName, chapter) {
    const normalized = String(bookName || "").trim().toLocaleLowerCase();
    const book = books.find(item => item.name.toLocaleLowerCase() === normalized || item.id.toLocaleLowerCase() === normalized);
    if (!book) throw new Error("Bible book not found: " + bookName);
    const chapterNumber = Number(chapter);
    if (!Number.isInteger(chapterNumber) || chapterNumber < 1 || chapterNumber > book.chapters) throw new Error("Invalid chapter number.");
    const pack = await loadBook(book);
    const rows = pack[String(chapterNumber)] || [];
    if (!rows.length) throw new Error(book.name + " " + chapterNumber + " is not available in the offline Bible pack.");
    return rows.map(row => ({
      verse: Number(row.verse) || null,
      text: cleanKjvText(row.text, row.footnotesReviewed === true),
      sectionHeading: row.sectionHeading || "",
      paragraphStart: row.paragraphStart === true
    }));
  }
};
})();