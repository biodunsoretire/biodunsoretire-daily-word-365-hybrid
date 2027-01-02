import { BOOKS, getReaderVerseCount } from "./data/programme-365.mjs";
import { HENRY_PARAGRAPH_MAP } from "./data/generated/henry-paragraph-map.mjs";
import { getCommentaryChapter } from "./deep-study-commentary.js";
import { getWebsterEntry, getISBEIndex, getISBEArticle, prepareWebsterOffline, prepareISBEOffline } from "./deep-study-resources.js";

const $ = id => document.getElementById(id);
const bookSelect=$("ministry-commentary-book"),chapterSelect=$("ministry-commentary-chapter"),sectionSelect=$("ministry-commentary-section");
const sourceSelect=$("ministry-commentary-source"),commentaryStatus=$("ministry-commentary-status"),commentaryHost=$("ministry-commentary-results");
const dictionarySource=$("ministry-dictionary-source"),dictionaryQuery=$("ministry-dictionary-query"),dictionaryResults=$("ministry-dictionary-results"),dictionaryEntry=$("ministry-dictionary-entry");
const scriptureModal=$("ministry-scripture-modal"),scriptureTitle=$("ministry-scripture-title"),scriptureBody=$("ministry-scripture-body");
const strongModal=$("ministry-strong-modal"),strongTitle=$("ministry-strong-title"),strongBody=$("ministry-strong-body"),strongClose=$("ministry-strong-close");
const audioPlugin=window.Capacitor?.Plugins?.DailyWordTts||null;
let commentarySections=[], commentaryLoadToken=0, activeCommentary=null;
function openMinistrySelect(select){
 if(!select||select.disabled)return;
 if(window.DW365Selects?.open(select))return;
 try{if(typeof select.showPicker==="function")select.showPicker();else select.focus();}
 catch{select.focus();}
}
function fill(select,rows,value,label){
 if(!select)return;
 select.replaceChildren();
 rows.forEach(row=>{const option=document.createElement("option");option.value=String(value(row));option.textContent=String(label(row));select.append(option);});
}
function selectedBook(){return BOOKS.find(row=>row[1]===bookSelect.value)||BOOKS[0];}
function shortBook(name){return String(name).replace(/^(\d)\s+/,"$1").split(/\s+/).map((part,index)=>index===0&&/^\d$/.test(part)?part:part.slice(0,3)).join(" ");}
function syncSticky(){
 const source=$("ministry-commentary-source"),book=$("ministry-commentary-book"),chapter=$("ministry-commentary-chapter"),section=$("ministry-commentary-section");
 const stack=$("ministry-sticky-stack");
 if(!stack||!source||!book||!chapter||!section)return;
 stack.dataset.selection=[source.value,book.value,chapter.value,section.value].join("|");
}
function appendCommentaryReferences(container,text,contextBook,contextChapter,includeRelative){
 const names=BOOKS.map(row=>row[1]).sort((a,b)=>b.length-a.length),aliases=[];
 names.forEach(name=>{aliases.push(name);const short=name.replace(/^(\d)\s+/,"$1 ").split(" ").map((part,i)=>i===0&&/^\d$/.test(part)?part:part.slice(0,3)).join(" ");if(short.toLowerCase()!==name.toLowerCase())aliases.push(short);});
 const pattern=aliases.sort((a,b)=>b.length-a.length).map(value=>value.replace(/[.*+?^$()|[\]\\]/g,"\\$&")).join("|");
 const matches=[];let match;const full=new RegExp("\\b("+pattern+")\\.?\\s+(\\d{1,3}):(\\d{1,3})(?:\\s*[-–—]\\s*(?:(\\d{1,3}):)?(\\d{1,3}))?","gi");
 while((match=full.exec(text))){const book=BOOKS.find(row=>row[1].toLowerCase()===match[1].toLowerCase())||BOOKS.find(row=>row[1].toLowerCase().replace(/\s/g,"").startsWith(match[1].toLowerCase().replace(/[.\s]/g,"")));if(book)matches.push({start:match.index,end:full.lastIndex,label:match[0],book:book[1],chapter:Number(match[2]),verse:Number(match[3]),endVerse:Number(match[5]||match[3])});}
 if(includeRelative){const rel=/\b(?:vv?|verses?|ver\.?)\s*\.?\s*(\d{1,3})(?:\s*(?:;?\s*through\s+|[-–—]\s*(?:through\s+)?)(?:vv?|verses?|ver\.?)?\s*\.?\s*(\d{1,3}))?\b/gi;while((match=rel.exec(text)))matches.push({start:match.index,end:rel.lastIndex,label:match[0],book:contextBook,chapter:contextChapter,verse:Number(match[1]),endVerse:Number(match[2]||match[1])});}
 matches.sort((a,b)=>a.start-b.start);let cursor=0;
 for(const item of matches){if(item.start<cursor)continue;container.append(document.createTextNode(text.slice(cursor,item.start)));const link=document.createElement("button");link.type="button";link.className="deep-study-reference-link";link.textContent=item.label;link.addEventListener("click",async event=>{event.stopPropagation();const end=Math.max(item.verse,item.endVerse||item.verse);scriptureModal.hidden=false;scriptureTitle.textContent="Scripture reference · "+item.book+" "+item.chapter+":"+item.verse+(end>item.verse?"–"+end:"");scriptureBody.replaceChildren();scriptureBody.textContent="Loading passage…";try{for(let n=item.verse;n<=end;n++){const verseText=await window.DailyWordHybridReader.getVerseText(item.book,item.chapter,n);const p=document.createElement("p");if(n===item.verse)p.classList.add("scripture-verse-focus");const strong=document.createElement("strong");strong.textContent=n+" ";p.append(strong,document.createTextNode(verseText));scriptureBody.append(p);}scriptureBody.querySelector(".scripture-verse-focus")?.scrollIntoView({behavior:"auto",block:"center"});}catch(error){scriptureBody.textContent=error?.message||"The passage is not available offline.";}});container.append(link);cursor=item.end;}
 container.append(document.createTextNode(text.slice(cursor)));
}
$("ministry-scripture-close")?.addEventListener("click",()=>{scriptureModal.hidden=true;});
scriptureModal?.addEventListener("click",event=>{if(event.target===scriptureModal)scriptureModal.hidden=true;});
function scrollCommentaryBelowSticky(card){
 // The Ministry selector is sticky and overlays the reading area. Align the
 // selected commentary immediately below its live bottom edge, not behind it.
 card.scrollIntoView({behavior:"smooth",block:"start"});
 requestAnimationFrame(()=>{
  const stack=$("ministry-sticky-stack");
  const cardTop=card.getBoundingClientRect().top;
  const stackBottom=stack?.getBoundingClientRect().bottom||0;
  const delta=cardTop-stackBottom-12;
  if(Math.abs(delta)<2)return;
  let scroller=card.parentElement;
  while(scroller&&scroller!==document.body&&scroller!==document.documentElement){
   const style=getComputedStyle(scroller);
   if(/auto|scroll|overlay/.test(style.overflowY)&&scroller.scrollHeight>scroller.clientHeight+2)break;
   scroller=scroller.parentElement;
  }
  if(scroller&&scroller!==document.body&&scroller!==document.documentElement)scroller.scrollBy({top:delta,behavior:"smooth"});
  else window.scrollBy({top:delta,behavior:"smooth"});
 });
}
function showCommentary(){
 const selectedId=sectionSelect.value;
 const section=commentarySections.find(item=>String(item.id)===selectedId);
 commentaryHost.replaceChildren();
 if(!section){activeCommentary=null;return;}
 activeCommentary=section;
 const card=document.createElement("article");card.className="ministry-entry ministry-commentary-active is-selected";
 card.tabIndex=-1;card.setAttribute("aria-current","true");card.setAttribute("aria-label","Selected "+section.label);
 card.style.outline="2px solid currentColor";card.style.outlineOffset="2px";card.style.borderLeft="5px solid currentColor";card.style.scrollMarginBlock="0px";
 const heading=document.createElement("strong");appendCommentaryReferences(heading,section.label,selectedBook()[1],Number(chapterSelect.value)||1,sourceSelect.value==="matthew-henry");
 const body=document.createElement("div");body.style.whiteSpace="normal";body.style.marginTop="10px";body.className="ministry-commentary-text";
 appendCommentaryReferences(body,section.text,selectedBook()[1],Number(chapterSelect.value)||1,sourceSelect.value==="matthew-henry");
 card.append(heading,body);commentaryHost.append(card);
 scrollCommentaryBelowSticky(card);
 card.focus({preventScroll:true});
 const isHenry=sourceSelect.value==="matthew-henry";
 commentaryStatus.textContent=selectedBook()[1]+" "+chapterSelect.value+" · "+(isHenry?"Matthew Henry paragraph":"John Gill verse")+" · "+section.label;
}
async function populateSections(){
 const token=++commentaryLoadToken,book=selectedBook(),chapter=Number(chapterSelect.value)||1,source=sourceSelect.value;
 const isHenry=source==="matthew-henry";
 const bookId=book[3];
 commentarySections=[];activeCommentary=null;commentaryHost.replaceChildren();
 const immediateOptions=isHenry
  ? (HENRY_PARAGRAPH_MAP.books?.[bookId]?.[String(chapter)]||[])
  : Array.from({length:getReaderVerseCount(bookId,chapter)},(_,index)=>({id:String(index+1),label:"Verse "+(index+1)}));
 fill(sectionSelect,immediateOptions,item=>item.id,item=>item.label);
 window.DW365Selects?.refresh(sectionSelect);
 sectionSelect.disabled=immediateOptions.length===0;
 if(immediateOptions.length)sectionSelect.value=String(immediateOptions[0].id);
 commentaryStatus.textContent="Loading "+(isHenry?"Matthew Henry paragraph text":"John Gill verse commentary")+" for "+book[1]+" "+chapter+"…";
 syncSticky();
 if(!immediateOptions.length){
  commentaryStatus.textContent=isHenry?"No documented Matthew Henry paragraphs are indexed for this chapter.":"Verse-count metadata is unavailable for this chapter.";
  return;
 }
 try{
  const sections=await getCommentaryChapter(book[1],chapter,source);
  if(token!==commentaryLoadToken)return;
  const pendingLabel=sectionSelect.selectedOptions?.[0]?.textContent||"";
  commentarySections=sections;
  // Use exact parser IDs while preserving a verse/paragraph the user may
  // already have selected from the provisional list during asynchronous load.
  fill(sectionSelect,sections,item=>item.id,item=>item.label);
  window.DW365Selects?.refresh(sectionSelect);
  sectionSelect.disabled=sections.length===0;
  const preserved=sections.find(item=>item.label===pendingLabel);
  if(sections.length)sectionSelect.value=String((preserved||sections[0]).id);
  showCommentary();
 }catch(error){
  if(token!==commentaryLoadToken)return;
  commentaryStatus.textContent="Commentary text could not load: "+(error?.message||"Please retry.");
 }finally{syncSticky();}
}
function populateChapters(){
 const book=selectedBook();
 fill(chapterSelect,Array.from({length:book[2]},(_,i)=>i+1),n=>n,n=>"Chapter "+n);
 window.DW365Selects?.refresh(chapterSelect);
 chapterSelect.disabled=false;
 populateSections();
}
fill(bookSelect,BOOKS,row=>row[1],row=>row[1]);
window.DW365Selects?.refresh(bookSelect);
populateChapters();
const handleBookCascade=()=>{populateChapters();setTimeout(()=>openMinistrySelect(chapterSelect),80);};
const handleChapterCascade=()=>{populateSections();setTimeout(()=>openMinistrySelect(sectionSelect),120);};
const handleSectionSelection=()=>showCommentary();
bookSelect.addEventListener("change",handleBookCascade);
bookSelect.addEventListener("dw365:reselect",handleBookCascade);
chapterSelect.addEventListener("change",handleChapterCascade);
chapterSelect.addEventListener("dw365:reselect",handleChapterCascade);
sourceSelect.addEventListener("change",()=>{populateChapters();setTimeout(()=>openMinistrySelect(bookSelect),80);});
sectionSelect.addEventListener("change",handleSectionSelection);
sectionSelect.addEventListener("dw365:reselect",handleSectionSelection);
commentaryHost.addEventListener("dw365:chapter-swipe",event=>{
 const delta=Number(event.detail?.delta)||0;
 if(!delta)return;
 const bookIndex=BOOKS.findIndex(row=>row[1]===bookSelect.value);
 if(bookIndex<0)return;
 let nextBook=BOOKS[bookIndex],nextChapter=(Number(chapterSelect.value)||1)+delta;
 if(nextChapter<1){if(bookIndex===0)return;nextBook=BOOKS[bookIndex-1];nextChapter=Number(nextBook[2]);}
 else if(nextChapter>Number(nextBook[2])){if(bookIndex>=BOOKS.length-1)return;nextBook=BOOKS[bookIndex+1];nextChapter=1;}
 bookSelect.value=nextBook[1];
 fill(chapterSelect,Array.from({length:Number(nextBook[2])},(_,i)=>i+1),n=>n,n=>"Chapter "+n);
 chapterSelect.value=String(nextChapter);
 window.DW365Selects?.refresh(bookSelect);
 window.DW365Selects?.refresh(chapterSelect);
 populateSections();
});

function commentaryLabel(section){
 const source=sourceSelect.value==="matthew-henry"?"Matthew Henry":"John Gill";
 return selectedBook()[1]+" "+chapterSelect.value+" · "+source+" · "+(section?.label||"Commentary");
}
function splitCommentaryForSpeech(text,maxLength=2800){
 const source=String(text||"").replace(/\\s+/g," ").trim();
 if(!source)return [];
 const chunks=[];let remaining=source;
 while(remaining.length>maxLength){
  let cut=remaining.lastIndexOf(". ",maxLength);
  if(cut<Math.floor(maxLength*.55))cut=remaining.lastIndexOf("; ",maxLength);
  if(cut<Math.floor(maxLength*.55))cut=remaining.lastIndexOf(" ",maxLength);
  if(cut<1)cut=maxLength;
  else if(remaining[cut]==="."||remaining[cut]===";")cut+=1;
  chunks.push(remaining.slice(0,cut).trim());
  remaining=remaining.slice(cut).trim();
 }
 if(remaining)chunks.push(remaining);
 return chunks;
}
async function readCommentary(){
 if(!audioPlugin){commentaryStatus.textContent="Commentary audio is unavailable in this build.";return;}
 if(!activeCommentary?.text){commentaryStatus.textContent="Select a commentary paragraph or verse first.";return;}
 const startIndex=Math.max(0,commentarySections.indexOf(activeCommentary));
 const queue=[];
 commentarySections.slice(startIndex).forEach((item,index)=>{
  splitCommentaryForSpeech(item?.text).forEach((chunk,part)=>{
   queue.push({text:chunk,label:commentaryLabel(item)+(part?" · continuation "+(part+1):"")});
  });
 });
 if(!queue.length){commentaryStatus.textContent="This commentary section has no readable text.";return;}
 try{
  await audioPlugin.start({queue,rate:1,voice:"",language:"en-US",repeat:false,title:"Daily Word 365 · Commentary",context:"ministry-commentary",refillEnabled:false});
  commentaryStatus.textContent="Reading "+commentaryLabel(activeCommentary)+" and following sections.";
 }catch(error){commentaryStatus.textContent="Could not read commentary: "+(error?.message||"native audio unavailable");}
}
$("ministry-commentary-read").addEventListener("click",readCommentary);

if(audioPlugin?.addListener)audioPlugin.addListener("state",state=>{
 if(state?.context!=="ministry-commentary")return;

 commentaryHost.querySelectorAll(".ministry-commentary-active").forEach(node=>node.classList.remove("is-speaking"));
 const active=commentaryHost.querySelector(".ministry-commentary-active");
 if(state.label&&state.status!=="Finished reading"&&state.status!=="Stopped"){
  const sectionLabel=String(state.label).replace(/\s+· continuation \d+$/,"");
  const spokenSection=commentarySections.find(item=>commentaryLabel(item)===sectionLabel);
  if(spokenSection&&spokenSection!==activeCommentary){
   sectionSelect.value=String(spokenSection.id);
   showCommentary();
  }
  const speaking=commentaryHost.querySelector(".ministry-commentary-active");
  if(speaking){speaking.classList.add("is-speaking");speaking.scrollIntoView({behavior:"smooth",block:"nearest"});}
 }
 if(state.status)commentaryStatus.textContent=state.status;
 if(state.status==="Finished reading"||state.status==="Stopped"){active?.classList.remove("is-speaking");}
});

function normalized(value){return String(value||"").toLocaleLowerCase().normalize("NFKC").replace(/[^\p{L}\p{N}]+/gu," ").trim();}
function showDictionaryEntry(kind,key,entry){
 dictionaryEntry.replaceChildren();
 const header=document.createElement("div");header.className="deep-study-reference-head";
 const title=document.createElement("h3");title.textContent=key;
 const close=document.createElement("button");close.type="button";close.textContent="Close";close.setAttribute("aria-label","Close dictionary entry");
 close.addEventListener("click",()=>{dictionaryEntry.replaceChildren();dictionaryQuery.focus();});
 header.append(title,close);
 const body=document.createElement("div");body.className="ministry-entry";
 if(kind==="webster"){const parsed=document.createElement("div");parsed.innerHTML=entry||"";body.textContent=parsed.textContent||"No definition text is available.";}
 else body.textContent=entry?.text||"No encyclopaedia article text is available.";
 dictionaryEntry.append(header,body);
}
$("ministry-dictionary-search").addEventListener("click",async()=>{
 const query=dictionaryQuery.value.trim();dictionaryResults.replaceChildren();dictionaryEntry.replaceChildren();
 if(!query){dictionaryResults.textContent="Enter a headword or topic to search.";return;}
 const kind=dictionarySource.value;
 try{
  if(kind==="webster"){
   const entry=await getWebsterEntry(query);
   if(!entry){dictionaryResults.textContent="No exact Webster headword found. Check spelling or prepare the complete dictionary from Downloads.";return;}
   const button=document.createElement("button");button.type="button";button.textContent=query+" · Webster 1828";button.addEventListener("click",()=>showDictionaryEntry(kind,query,entry));dictionaryResults.append(button);showDictionaryEntry(kind,query,entry);
  }else{
   const index=await getISBEIndex(),needle=normalized(query);
   const matches=index.filter(([head])=>head.includes(needle)).slice(0,30);
   if(!matches.length){dictionaryResults.textContent="No matching ISBE headwords found.";return;}
   matches.forEach(([head,key])=>{const button=document.createElement("button");button.type="button";button.textContent=head;button.addEventListener("click",async()=>{dictionaryEntry.textContent="Loading "+head+"…";try{const article=await getISBEArticle(key);showDictionaryEntry(kind,head,article);}catch(error){dictionaryEntry.textContent=error?.message||"Article unavailable.";}});dictionaryResults.append(button);});
  }
 }catch(error){dictionaryResults.textContent="Dictionary search failed: "+(error?.message||"resource unavailable");}
});
dictionaryQuery.addEventListener("keydown",event=>{if(event.key==="Enter")$("ministry-dictionary-search").click();});

const downloadStatus=$("downloads-status");
$("download-webster")?.addEventListener("click",async event=>{event.currentTarget.disabled=true;downloadStatus.textContent="Preparing Webster 1828…";try{const count=await prepareWebsterOffline((done,total)=>downloadStatus.textContent="Saving Webster segments "+done+" of "+total+"…");downloadStatus.textContent="Webster 1828 ready offline · "+count.toLocaleString()+" headwords.";}catch(error){downloadStatus.textContent=error?.message||"Webster preparation failed.";}finally{event.currentTarget.disabled=false;}});
$("download-isbe")?.addEventListener("click",async event=>{event.currentTarget.disabled=true;downloadStatus.textContent="Preparing ISBE…";try{const count=await prepareISBEOffline();downloadStatus.textContent="ISBE ready offline · "+count.toLocaleString()+" articles.";}catch(error){downloadStatus.textContent=error?.message||"ISBE preparation failed.";}finally{event.currentTarget.disabled=false;}});
$("download-commentary")?.addEventListener("click",async event=>{event.currentTarget.disabled=true;const book=selectedBook(),chapter=Number(chapterSelect.value)||1;downloadStatus.textContent="Preparing Matthew Henry and John Gill for "+book[1]+" "+chapter+"…";try{const result=await Promise.all([getCommentaryChapter(book[1],chapter,"matthew-henry"),getCommentaryChapter(book[1],chapter,"john-gill")]);downloadStatus.textContent="Commentary cached offline for "+book[1]+" "+chapter+" ("+result.map(rows=>rows.length).join(" / ")+" sections).";}catch(error){downloadStatus.textContent=error?.message||"Commentary preparation failed.";}finally{event.currentTarget.disabled=false;}});

$("ministry-strong-search")?.addEventListener("click",async()=>{
 const code=$("ministry-strong-query").value.trim().toUpperCase(),status=$("ministry-strong-status");
 if(!/^[HG]\d{1,5}$/.test(code)){status.textContent="Enter a valid Strong's number such as H430 or G3056.";return;}
 const api=window.DailyWordHybridReader;
 if(!api||typeof api.getStrongEntry!=="function"){status.textContent="The Strong's lexicon is still preparing.";return;}
 if(!strongModal||!strongBody){status.textContent="The Ministry lexicon window is unavailable.";return;}
 strongModal.hidden=false;
 strongTitle.textContent="Strong's Hebrew and Greek Lexicon · "+code;
 strongBody.textContent="Looking up the offline Hebrew or Greek entry…";
 status.textContent="Looking up "+code+"…";
 try{
  const entry=await api.getStrongEntry(code);
  if(!entry){strongBody.textContent="No lexicon entry was found for "+code+".";status.textContent="No entry found for "+code+".";return;}
  strongBody.replaceChildren();
  const heading=document.createElement("strong");
  heading.textContent=(entry.topic||code)+" · "+(entry.lexeme||"");
  const meta=document.createElement("p");
  meta.className="small";
  meta.textContent=[entry.language,entry.transliteration,entry.pronunciation].filter(Boolean).join(" · ");
  const definition=document.createElement("p");
  definition.textContent=entry.definition||entry.short_definition||"No definition is available.";
  const source=document.createElement("p");
  source.className="small";
  source.textContent="James Strong's Hebrew and Greek dictionaries (1890/1894), digitised by Open Scriptures. Public-domain source text.";
  strongBody.append(heading,meta,definition,source);
  status.textContent=code+" opened in the Ministry Study Tools lexicon window.";
 }catch(error){
  strongBody.textContent="The offline Strong's entry could not be loaded: "+(error?.message||"unknown error");
  status.textContent="The "+code+" lookup failed.";
 }
});
$("ministry-strong-query")?.addEventListener("keydown",event=>{if(event.key==="Enter")$("ministry-strong-search").click();});
strongClose?.addEventListener("click",()=>{if(strongModal)strongModal.hidden=true;});
strongModal?.addEventListener("click",event=>{if(event.target===strongModal)strongModal.hidden=true;});
