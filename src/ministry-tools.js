import { BOOKS } from "./data/programme-365.mjs";
import { getCommentaryChapter } from "./deep-study-commentary.js";
import { getWebsterEntry, getISBEIndex, getISBEArticle, prepareWebsterOffline, prepareISBEOffline } from "./deep-study-resources.js";

const $ = id => document.getElementById(id);
const bookSelect=$("ministry-commentary-book"),chapterSelect=$("ministry-commentary-chapter"),sectionSelect=$("ministry-commentary-section");
const sourceSelect=$("ministry-commentary-source"),commentaryStatus=$("ministry-commentary-status"),commentaryHost=$("ministry-commentary-results");
const dictionarySource=$("ministry-dictionary-source"),dictionaryQuery=$("ministry-dictionary-query"),dictionaryResults=$("ministry-dictionary-results"),dictionaryEntry=$("ministry-dictionary-entry");
const reader=()=>window.DailyWordHybridReader;
let commentarySections=[], commentaryLoadToken=0;
function fill(select,rows,value,label){
 select.replaceChildren();
 rows.forEach(row=>{const option=document.createElement("option");option.value=String(value(row));option.textContent=String(label(row));select.append(option);});
}
function selectedBook(){return BOOKS.find(row=>row[1]===bookSelect.value)||BOOKS[0];}
function openPicker(select){
 if(!select||select.disabled)return;
 try{if(typeof select.showPicker==="function")select.showPicker();else select.focus();}catch(_){select.focus();}
}
async function populateSections(openPickerAfter=false){
 const token=++commentaryLoadToken,book=selectedBook(),chapter=Number(chapterSelect.value)||1,source=sourceSelect.value;
 sectionSelect.disabled=true;sectionSelect.replaceChildren();
 commentaryHost.replaceChildren();
 commentaryStatus.textContent="Loading "+(source==="matthew-henry"?"Matthew Henry paragraphs":"John Gill verses")+" for "+book[1]+" "+chapter+"…";
 try{
  const sections=await getCommentaryChapter(book[1],chapter,source);
  if(token!==commentaryLoadToken)return;
  commentarySections=sections;
  const isHenry=source==="matthew-henry";
  const options=[{id:"ALL",label:isHenry?"All paragraphs ("+sections.length+")":"All verses ("+sections.length+")"},...sections.map(item=>({id:item.id,label:item.label}))];
  fill(sectionSelect,options,item=>item.id,item=>item.label);
  sectionSelect.disabled=sections.length===0;
  commentaryStatus.textContent=sections.length
   ? (isHenry?"Choose a Matthew Henry paragraph.":"Choose a John Gill verse.")+" "+sections.length+" entries available."
   : "No commentary entries are available for this chapter.";
  if(openPickerAfter&&sections.length)setTimeout(()=>openPicker(sectionSelect),90);
 }catch(error){
  if(token!==commentaryLoadToken)return;
  commentaryStatus.textContent="Commentary selector could not load: "+(error?.message||"Please retry.");
  sectionSelect.disabled=true;
 }
}
function populateChapters(openPickerAfter=false){
 const book=selectedBook();
 fill(chapterSelect,Array.from({length:book[2]},(_,i)=>i+1),n=>n,n=>"Chapter "+n);
 chapterSelect.disabled=false;
 populateSections(false);
 if(openPickerAfter)setTimeout(()=>openPicker(chapterSelect),90);
}
fill(bookSelect,BOOKS,row=>row[1],row=>row[1]);
populateChapters(false);
bookSelect.addEventListener("change",()=>{commentarySections=[];populateChapters(true);});
chapterSelect.addEventListener("change",()=>populateSections(true));
sourceSelect.addEventListener("change",()=>populateSections(true));
$("ministry-commentary-open").addEventListener("click",()=>{
 const selectedId=sectionSelect.value;
 const chosen=selectedId==="ALL"?commentarySections:commentarySections.filter(section=>section.id===selectedId);
 commentaryHost.replaceChildren();
 if(!chosen.length){commentaryStatus.textContent="Choose a commentary paragraph or verse first.";return;}
 const isHenry=sourceSelect.value==="matthew-henry";
 chosen.forEach(section=>{
  const card=document.createElement("article");card.className="ministry-entry";
  const heading=document.createElement("strong");heading.textContent=section.label;
  const body=document.createElement("p");body.textContent=section.text;
  card.append(heading,body);commentaryHost.append(card);
 });
 const selected=chosen.length===1?chosen[0].label:(isHenry?chosen.length+" paragraphs":" "+chosen.length+" verses");
 commentaryStatus.textContent=selectedBook()[1]+" "+chapterSelect.value+" · "+(isHenry?"Matthew Henry":"John Gill")+" · "+selected;
});
function normalized(value){return String(value||"").toLocaleLowerCase().normalize("NFKC").replace(/[^\p{L}\p{N}]+/gu," ").trim();}
function showDictionaryEntry(kind,key,entry){
 dictionaryEntry.replaceChildren();const title=document.createElement("h3");title.textContent=key;const body=document.createElement("div");body.className="ministry-entry";
 if(kind==="webster"){const parsed=document.createElement("div");parsed.innerHTML=entry||"";body.textContent=parsed.textContent||"No definition text is available.";}
 else body.textContent=entry?.text||"No encyclopaedia article text is available.";
 dictionaryEntry.append(title,body);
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
 const api=reader();if(!api||typeof api.openStrongEntry!=="function"){status.textContent="The Strong's lexicon is still preparing.";return;}
 status.textContent="Opening "+code+"…";
 try{await api.openStrongEntry(code);status.textContent=code+" opened in the lexicon viewer.";}catch(error){status.textContent=error?.message||"The lexicon entry could not be opened.";}
});
$("ministry-strong-query")?.addEventListener("keydown",event=>{if(event.key==="Enter")$("ministry-strong-search").click();});
