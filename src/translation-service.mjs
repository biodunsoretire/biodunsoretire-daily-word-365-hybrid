import { TRANSLATIONS, API_BIBLE_IDS, getTranslation } from "./data/translation-catalogue.mjs";

const API_GATEWAY = "https://silent-cherry-b51a.biodunsoretire.workers.dev";
const HELLOAO_API = "https://bible.helloao.org/api";
let helloAoYorPromise = null;
let helloAoYorBooksCache = null;
let helloAoYorEvidencePromise = null;
const FRESH_MS = 14 * 24 * 60 * 60 * 1000;
const MAX_CACHE_MS = 30 * 24 * 60 * 60 * 1000;
const packCache = new Map();
const pending = new Map();
const DB_NAME = "dw365-independent-scripture-v1";
const DB_VERSION = 1;

export const LXX_EXTENDED_BOOKS = Object.freeze([
  ["EST","Esther (Greek, with Additions A–F)",10],["1ES","1 Esdras",9],["JDT","Judith",16],["TOB","Tobit",14],
  ["1MA","1 Maccabees",16],["2MA","2 Maccabees",15],["3MA","3 Maccabees",7],["4MA","4 Maccabees",18],
  ["WIS","Wisdom of Solomon",19],["SIR","Sirach (Ecclesiasticus)",51],["PS2","Psalms of Solomon",18],["PS151","Psalm 151",1],
  ["BAR","Baruch",5],["LJE","Letter of Jeremiah",1],["ODE","Odes",13],["SUS","Susanna (Greek)",1],
  ["DANOG","Daniel (Old Greek)",12],["BEL","Bel and the Dragon (Greek)",1]
].map(([id,name,chapters]) => Object.freeze([id,name,chapters,id])));

function openDb() {
  return new Promise((resolve,reject) => {
    if (!("indexedDB" in window)) return resolve(null);
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains("chapters")) db.createObjectStore("chapters");
      if (!db.objectStoreNames.contains("meta")) db.createObjectStore("meta");
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("Scripture cache could not be opened."));
  });
}
async function dbGet(store,key) {
  const db = await openDb();
  if (!db) return null;
  return new Promise((resolve,reject) => {
    const tx=db.transaction(store,"readonly"), request=tx.objectStore(store).get(key);
    request.onsuccess=()=>resolve(request.result ?? null);
    request.onerror=()=>reject(request.error);
  });
}
async function dbSet(store,key,value) {
  const db = await openDb();
  if (!db) return;
  return new Promise((resolve,reject) => {
    const tx=db.transaction(store,"readwrite");
    tx.objectStore(store).put(value,key);
    tx.oncomplete=()=>resolve();
    tx.onerror=()=>reject(tx.error);
  });
}
async function loadPack(translationId,bookId) {
  const id=translationId==="KJVLITE"?"KJV":translationId;
  const key=id+":"+bookId;
  if (packCache.has(key)) return packCache.get(key);
  if (pending.has("pack:"+key)) return pending.get("pack:"+key);
  const task=(async()=>{
    const base="./offline-library/bible/"+id+"/"+bookId;
    let response=await fetch(base+".json");
    if (response.ok) return response.json();
    response=await fetch(base+".json.gz");
    if (!response.ok) throw new Error(id+" "+bookId+" is not included in this installation's offline Bible library.");
    if (typeof DecompressionStream==="undefined") throw new Error("This Android WebView cannot decompress the offline Scripture pack.");
    return new Response(response.body.pipeThrough(new DecompressionStream("gzip"))).json();
  })().then(pack=>{packCache.set(key,pack);return pack;}).finally(()=>pending.delete("pack:"+key));
  pending.set("pack:"+key,task);
  return task;
}
function cleanKjvLite(text,footnotesReviewed=false) {
  let value=String(text||"");
  if(!footnotesReviewed){
    value=value.replace(/<(?:RF|FI|FR|FO)\b[^>]*>[\s\S]*?<\/(?:RF|FI|FR|FO)>/gi," ");
    value=value.replace(/([.!?])\s+([^.!?]*?:\s*(?:Heb\.|Or\b|Chald\.|Gr\.)[\s\S]*)$/i,"$1");
  }
  value=value.replace(/<S\b[^>]*>[\s\S]*?<\/S>/gi," ").replace(/\[\[STRONG:[HG]\d+\]\]/gi," ");
  const node=document.createElement("div");node.innerHTML=value;
  return (node.textContent||"").replace(/\s+/g," ").replace(/\s+([,.;:!?])/g,"$1").trim();
}
function plainText(value) {
  const node=document.createElement("div");node.innerHTML=String(value||"");
  return (node.textContent||node.innerText||"").replace(/\s+/g," ").trim();
}
function cleanApiFragment(holder) {
  Array.from(holder.querySelectorAll("*")).forEach(node=>{
    const classes=Array.from(node.classList||[]);
    if(classes.some(name=>/^(s\d*|ms|mr|r|d|sp|sr)$/.test(name))||/^H[1-6]$/.test(node.tagName))node.remove();
  });
  Array.from(holder.querySelectorAll("p,div,li,blockquote")).reverse().forEach(node=>{
    if(node.parentNode)node.replaceWith(...Array.from(node.childNodes));
  });
}
function parseApiChapter(content,copyright,fumsToken) {
  const doc=new DOMParser().parseFromString(String(content||""),"text/html");
  const selector="span.v[data-number], span.v[data-sid], span.v[data-eid], [data-number][data-sid], [data-number][data-eid]";
  const markers=Array.from(doc.body.querySelectorAll(selector)).filter(node=>!node.parentElement?.closest(selector));
  const result=[];
  const emitted=new WeakSet();
  const headingBefore=marker=>{
    let node=marker;
    while(node&&node!==doc.body){
      let previous=node.previousElementSibling;
      while(previous){
        if(Array.from(previous.classList||[]).some(name=>/^(s\d*|ms|mr|r|d|sp|sr)$/.test(name)))return previous;
        previous=previous.previousElementSibling;
      }
      node=node.parentElement;
    }
    return null;
  };
  markers.forEach((marker,index)=>{
    const raw=marker.getAttribute("data-number")||marker.getAttribute("data-sid")||marker.getAttribute("data-eid")||"";
    const match=raw.match(/(?:^|[\s:])(\d+[a-z]?)(?:\s*[-–]\s*(\d+[a-z]?))?\s*$/i);
    if(!match)return;
    const start=parseInt(match[1],10),end=Math.max(start,parseInt(match[2]||match[1],10));
    const range=document.createRange();range.setStartAfter(marker);
    if(markers[index+1])range.setEndBefore(markers[index+1]);else range.setEnd(doc.body,doc.body.childNodes.length);
    const holder=document.createElement("div");holder.append(range.cloneContents());cleanApiFragment(holder);
    const text=plainText(holder.innerHTML);
    if(!text)return;
    const block=marker.parentElement?.closest("p,div,li,blockquote");
    const prior=index?markers[index-1].parentElement?.closest("p,div,li,blockquote"):null;
    const heading=headingBefore(marker);
    let sectionHeading="";
    if(heading&&!emitted.has(heading)){emitted.add(heading);sectionHeading=plainText(heading.textContent);}
    result.push({verse:start,verseEnd:end,verseLabel:start===end?String(start):start+"–"+end,text,paragraphStart:index===0||block!==prior,sectionHeading,headingSource:"",apiBibleCopyright:copyright||"",apiBibleFumsToken:fumsToken||""});
  });
  result.sort((a,b)=>a.verse-b.verse||a.verseEnd-b.verseEnd);
  const merged=[];
  result.forEach(item=>{
    const previous=merged[merged.length-1];
    if(previous&&item.verse<=previous.verseEnd){
      previous.verseEnd=Math.max(previous.verseEnd,item.verseEnd);
      previous.text=(previous.text+" "+item.text).trim();
      previous.verseLabel=previous.verse===previous.verseEnd?String(previous.verse):previous.verse+"–"+previous.verseEnd;
    }else merged.push(item);
  });
  return merged;
}
async function requestJson(url) {
  const nativeHttp=window.Capacitor?.Plugins?.CapacitorHttp;
  let nativeError=null;
  if(nativeHttp?.get){
    try{
      const response=await nativeHttp.get({url,connectTimeout:15000,readTimeout:15000,responseType:"json"});
      if(response.status<200||response.status>=300)throw new Error("API.Bible gateway returned HTTP "+response.status+".");
      if(response.data&&typeof response.data==="object")return response.data;
      if(typeof response.data==="string")return JSON.parse(response.data);
      throw new Error("API.Bible gateway returned an empty response.");
    }catch(error){nativeError=error;}
  }
  try{
    const response=await fetch(url);
    if(!response.ok)throw new Error("API.Bible gateway returned HTTP "+response.status+".");
    return await response.json();
  }catch(error){
    if(nativeError)throw new Error("The API.Bible request failed in Android native HTTP ("+(nativeError.message||"network error")+") and browser fetch ("+(error.message||"network error")+").");
    throw error;
  }
}
function extractHelloAoText(value) {
  if(value==null)return "";
  if(typeof value==="string"||typeof value==="number")return String(value);
  if(Array.isArray(value))return value.map(extractHelloAoText).join("");
  if(typeof value==="object")return extractHelloAoText(value.text??value.content??value.value??"");
  return "";
}
function parseHelloAoChapter(content) {
  if(!Array.isArray(content))return [];
  const rows=[];let heading="",headingPending=false,paragraphPending=true;
  for(const item of content){
    if(!item)continue;
    if(item.type==="heading"||item.type==="hebrew_subtitle"){
      const value=extractHelloAoText(item.content||item.text||item.heading||"");
      if(value){heading=value;headingPending=true;paragraphPending=true;}
      continue;
    }
    if(item.type==="line_break"){
      if(typeof item.paragraph==="string"&&item.paragraph.trim())paragraphPending=true;
      continue;
    }
    if(item.type!=="verse")continue;
    const verse=Number(item.number),text=extractHelloAoText(item.content||item.text||"");
    if(!text||!Number.isFinite(verse))continue;
    rows.push({verse,text,paragraphStart:paragraphPending,sectionHeading:headingPending?heading:"",headingSource:"",verseEnd:verse});
    headingPending=false;paragraphPending=false;
  }
  return rows;
}
export function createHelloAoEditionEvidence(edition,retrievedAtMs=Date.now(),catalogue={}) {
  if(!edition||!edition.id)throw new Error("HelloAO source edition metadata has no edition ID.");
  return {
    provider:"HelloAO Free Use Bible API",
    metadataEndpoint:HELLOAO_API+"/available_translations.json",
    editionId:String(edition.id),
    editionName:edition.name||edition.englishName||edition.shortName||"",
    language:String(edition.language||""),
    licence:edition.license||{},
    licenceNotice:edition.licenseNotice||edition.license?.notice||"",
    licenceUrl:edition.licenseUrl||"",
    catalogueRights:{
      commercialUse:catalogue.commercialUse??null,
      derivatives:catalogue.derivatives??null,
      copyleft:catalogue.copyleft??null,
      publicDomain:catalogue.publicDomain??null
    },
    catalogueRightsScope:"Provider-wide API metadata; it does not replace or override this translation edition's own licence.",
    retrievedAt:new Date(retrievedAtMs).toISOString(),
    retrievedAtMs,
    raw:edition
  };
}
async function resolveHelloAoYorEvidence() {
  if(!helloAoYorEvidencePromise){
    helloAoYorEvidencePromise=(async()=>{
      const key="helloao:YOR:edition-evidence";
      const cached=await dbGet("meta",key);
      const age=Number(cached?.retrievedAtMs)?Date.now()-Number(cached.retrievedAtMs):Infinity;
      if(cached?.raw&&age<=FRESH_MS)return cached;
      if(navigator.onLine===false){
        if(cached?.raw&&age<=MAX_CACHE_MS)return cached;
        throw new Error("Connect to the internet to refresh the Bíbélì Mímọ́ source licence record.");
      }
      const payload=await requestJson(HELLOAO_API+"/available_translations.json");
      const translations=Array.isArray(payload.translations)?payload.translations:[];
      const yoruba=translations.filter(item=>String(item.language||"").toLowerCase()==="yor");
      const match=yoruba.find(item=>String(item.id||"").toUpperCase()==="YOR")||yoruba.find(item=>{
        const label=[item.id,item.shortName,item.englishName,item.name].filter(Boolean).join(" ").toLowerCase();
        return label.includes("bibeli mimo")||label.includes("yoruba bible")||label.includes("crowther");
      });
      if(!match)throw new Error("The verified Bíbélì Mímọ́ edition could not be found in the Yoruba source catalogue.");
      const licence=match.license||{};
      if(!(licence.publicDomain===true||licence.derivatives==="allowed")){
        throw new Error("The selected Bíbélì Mímọ́ source did not return the previously verified permission for use and adaptation.");
      }
      const evidence=createHelloAoEditionEvidence(match,Date.now(),payload);
      await dbSet("meta",key,evidence);
      return evidence;
    })().catch(error=>{helloAoYorEvidencePromise=null;throw error;});
  }
  return helloAoYorEvidencePromise;
}
async function resolveHelloAoYor() {
  if(!helloAoYorPromise){
    helloAoYorPromise=resolveHelloAoYorEvidence().then(evidence=>evidence.raw)
      .catch(error=>{helloAoYorPromise=null;throw error;});
  }
  return helloAoYorPromise;
}
export async function getYorSourceEvidence() {
  return resolveHelloAoYorEvidence();
}
export function mapHelloAoBooks(payload,canonicalBooks) {
  const source=Array.isArray(payload?.books)?payload.books:[];
  const byId=new Map(source.map(item=>[String(item.id||"").toUpperCase(),item]));
  return canonicalBooks.flatMap(row=>{
    const item=byId.get(String(row[3]).toUpperCase());
    if(!item)return [];
    const count=Number(item.numberOfChapters)||0;
    if(count<1)return [];
    return [[row[0],row[1],count,row[3]]];
  });
}
async function fetchHelloAoBooks(canonicalBooks) {
  const key="helloao:YOR:books";
  const cached=await dbGet("meta",key);
  const savedAt=Number(cached?.savedAt||0);
  if(Array.isArray(cached?.rows)&&cached.rows.length&&Date.now()-savedAt<=MAX_CACHE_MS){
    helloAoYorBooksCache=cached.rows;
    if(navigator.onLine===false||Date.now()-savedAt<=FRESH_MS)return cached.rows;
  }
  if(navigator.onLine===false){
    if(Array.isArray(cached?.rows)&&cached.rows.length)return cached.rows;
    throw new Error("Connect to the internet once to load the Bíbélì Mímọ́ book list.");
  }
  const edition=await resolveHelloAoYor();
  const payload=await requestJson(HELLOAO_API+"/"+encodeURIComponent(edition.id)+"/books.json");
  const rows=mapHelloAoBooks(payload,canonicalBooks);
  if(!rows.length)throw new Error("The Bíbélì Mímọ́ source returned no canonical Bible books.");
  helloAoYorBooksCache=rows;
  await dbSet("meta",key,{rows,savedAt:Date.now()});
  return rows;
}
async function fetchHelloAoChapter(bookId,chapter) {
  const key="helloao:YOR:"+bookId+":"+chapter;
  const cached=await dbGet("chapters",key);
  const savedAt=Number(await dbGet("meta",key+":savedAt")||0);
  const age=savedAt?Date.now()-savedAt:Infinity;
  if(Array.isArray(cached)&&cached.length&&age<=FRESH_MS)return cached;
  if(navigator.onLine===false){
    if(Array.isArray(cached)&&cached.length&&age<=MAX_CACHE_MS)return cached;
    throw new Error("Bíbélì Mímọ́ needs an internet connection until this chapter has been cached.");
  }
  const edition=await resolveHelloAoYor();
  const payload=await requestJson(HELLOAO_API+"/"+encodeURIComponent(edition.id)+"/"+encodeURIComponent(bookId)+"/"+chapter+".json");
  const rows=parseHelloAoChapter(payload?.chapter?.content);
  if(!rows.length)throw new Error("The Bíbélì Mímọ́ source returned no readable verses for this chapter.");
  const result=rows.map(row=>({...row,sourceNotice:edition.licenseNotice||edition.license?.notice||"",sourceLicenseUrl:edition.licenseUrl||""}));
  await dbSet("chapters",key,result);await dbSet("meta",key+":savedAt",Date.now());
  return result;
}
async function fetchApiChapter(id,bookId,chapter) {
  const key="api:"+id+":"+bookId+":"+chapter;
  const cached=await dbGet("chapters",key);
  const savedAt=Number(await dbGet("meta",key+":savedAt")||0);
  const age=savedAt?Date.now()-savedAt:Infinity;
  if(Array.isArray(cached)&&cached.length&&age<=FRESH_MS)return cached;
  if(navigator.onLine===false){
    if(Array.isArray(cached)&&cached.length&&age<=MAX_CACHE_MS)return cached;
    throw new Error(id+" requires an internet connection; no recent cached chapter is available.");
  }
  const config=API_BIBLE_IDS[id];
  if(!config)throw new Error("No API.Bible edition is configured for "+id+".");
  try{
    const url=new URL(API_GATEWAY+"/api/chapter");
    url.searchParams.set("bibleId",config);url.searchParams.set("chapterId",bookId+"."+chapter);
    const payload=await requestJson(url.toString()),data=payload.data||{};
    const verses=parseApiChapter(data.content,data.copyright,payload.meta?.fumsToken);
    if(!verses.length)throw new Error("No readable verse markers were returned for this chapter.");
    if(payload.meta?.fumsToken&&typeof window.fums==="function"){try{window.fums("trackView",payload.meta.fumsToken);}catch{}}
    await dbSet("chapters",key,verses);await dbSet("meta",key+":savedAt",Date.now());
    return verses;
  }catch(error){
    if(Array.isArray(cached)&&cached.length&&age<=MAX_CACHE_MS)return cached;
    throw error;
  }
}
export function getTranslationOptions() {
  return TRANSLATIONS.map(item=>({
    ...item,
    selectable:true,
    availability:item.delivery==="helloao-cache"?"Online Yoruba chapter access with local cache":item.delivery==="api-cache"?"Online chapter access with limited local cache":item.id==="KJVLITE"?"Derived from KJV":"Offline Scripture pack"
  }));
}
export function getReaderBooks(translationId,canonicalBooks) {
  const item=getTranslation(translationId);
  if(!item)return [];
  if(translationId==="LXXEXT")return LXX_EXTENDED_BOOKS;
  if(item.scope==="old-testament")return canonicalBooks.filter(row=>row[0]<=39);
  if(item.scope==="new-testament")return canonicalBooks.filter(row=>row[0]>=40);
  return canonicalBooks;
}
export async function getReaderBookOptions(translationId,canonicalBooks) {
  const item=getTranslation(translationId);
  if(!item)return [];
  if(item.delivery==="helloao-cache")return fetchHelloAoBooks(canonicalBooks);
  return getReaderBooks(translationId,canonicalBooks);
}
export async function getChapterNumbers(translationId,bookId,fallbackCount=1) {
  const item=getTranslation(translationId);
  if(!item)throw new Error("Unknown Bible translation.");
  if(item.delivery==="helloao-cache"){
    const match=(helloAoYorBooksCache||[]).find(row=>row[3]===bookId);
    if(!match)throw new Error("This book is not available in the selected Bíbélì Mímọ́ edition.");
    return Array.from({length:match[2]},(_,i)=>i+1);
  }
  if(item.delivery==="api-cache")return Array.from({length:fallbackCount},(_,i)=>i+1);
  const pack=await loadPack(translationId,bookId);
  return Object.keys(pack||{}).filter(key=>/^\d+$/.test(key)).map(Number).sort((a,b)=>a-b);
}
export async function getChapterVerses(translationId,bookId,chapter) {
  const item=getTranslation(translationId);
  if(!item)throw new Error("Unknown Bible translation.");
  if(item.delivery==="helloao-cache")return fetchHelloAoChapter(bookId,chapter);
  if(item.delivery==="api-cache")return fetchApiChapter(translationId,bookId,chapter);
  const pack=await loadPack(translationId,bookId);
  const rows=pack?.[String(chapter)];
  if(!Array.isArray(rows)||!rows.length)throw new Error(item.name+" "+bookId+" "+chapter+" is not available in this edition.");
  return rows.map(row=>({
    verse:Number(row.verse)||null,
    text:(translationId==="KJVLITE"||translationId==="KJV")?cleanKjvLite(row.text,row.footnotesReviewed===true):plainText(row.text),
    rawText:translationId==="KJV"?String(row.text||""):undefined,
    footnotesReviewed:row.footnotesReviewed===true,
    footnotes:Array.isArray(row.footnotes)?row.footnotes:[],
    sectionHeading:String(row.sectionHeading||""),
    headingSource:String(row.headingSource||""),
    paragraphStart:row.paragraphStart===true,
    verseEnd:Number(row.verseEnd||row.verse)||null,
    apiBibleCopyright:row.apiBibleCopyright||""
  })).filter(row=>row.verse);
}
export async function getTranslationNotice(translationId) {
  const item=getTranslation(translationId);
  if(!item)return "";
  if(item.delivery==="helloao-cache"){
    try{
      const evidence=await getYorSourceEvidence();
      const edition=evidence.raw;
      return [
        edition.name||edition.englishName||item.name,
        "Source edition ID: "+evidence.editionId,
        edition.licenseNotice||edition.license?.notice||"Bíbélì Mímọ́ source edition; retain the publisher's attribution.",
        "Licence metadata retrieved: "+evidence.retrievedAt,
        edition.licenseUrl||""
      ].filter(Boolean).join(" · ");
    }catch(error){return item.attribution+" Source notice could not be retrieved: "+(error.message||"unknown error");}
  }
  if(item.delivery!=="api-cache")return item.attribution;
  const key="notice:"+translationId;
  const cached=await dbGet("meta",key);
  if(cached?.savedAt&&Date.now()-cached.savedAt<FRESH_MS)return cached.text;
  try{
    const url=new URL(API_GATEWAY+"/api/bible-info");url.searchParams.set("bibleId",API_BIBLE_IDS[translationId]);
    const data=(await requestJson(url.toString())).data||{};
    const text=[data.name||item.name,data.copyright||"Publisher copyright notice was not supplied.",data.info||"", "Scripture supplied through API.Bible."].filter(Boolean).join(" · ");
    await dbSet("meta",key,{savedAt:Date.now(),text});
    return text;
  }catch{
    return item.attribution+" API.Bible publisher metadata will be shown when a connection is available.";
  }
}
export function getTranslationAudioPolicy(translationId) {
  if(["NLT","MSG"].includes(translationId))return {allowed:true,reason:"Audio is permitted one chapter at a time; continuous multi-chapter playback is disabled for this edition."};
  if(translationId==="AMP")return {allowed:false,reason:"AMP audio requires separate written permission from the publisher."};
  if(translationId==="YOR")return {allowed:true,reason:"Yoruba text-to-speech is available through the device's installed yo-NG voice."};
  return {allowed:true,reason:""};
}
