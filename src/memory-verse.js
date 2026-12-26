import { BOOKS } from "./data/programme-365.mjs";

(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const verseNode = $("memory-verse-text");
  if (!verseNode) return;
  const API_GATEWAY = "https://silent-cherry-b51a.biodunsoretire.workers.dev";
  const API_TRANSLATIONS = {
    NLT: { id: "d6e14a625393b4da-01", name: "New Living Translation" },
    AMP: { id: "a81b73293d3080c9-01", name: "Amplified Bible" },
    MSG: { id: "6f11a7de016f942e-01", name: "The Message" }
  };
  let target = null, plainText = "", hidden = false, cueVisible = true;
  let blankAnswers = [], orderWords = [], orderPool = [], orderSelected = [], audioPaused = false;
  const audio = window.Capacitor?.Plugins?.DailyWordTts || null;
  const normalize = value => String(value || "").normalize("NFKC").toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
  const splitWords = value => String(value || "").trim().split(/\s+/).filter(Boolean);

  function renderBlanks() {
    const host = $("memory-blanks");
    if (!host) return;
    host.replaceChildren();
    blankAnswers = [];
    const words = splitWords(plainText);
    if (!words.length) { host.textContent = "Load the weekly verse to begin."; return; }
    const candidates = words.map((word,index)=>({word,index})).filter(item=>normalize(item.word).length>=3);
    const pool = candidates.length ? candidates : words.map((word,index)=>({word,index}));
    const count = Math.min(pool.length,Math.max(2,Math.min(5,Math.round(words.length*.28))));
    const chosen = new Set([...pool].sort(()=>Math.random()-.5).slice(0,count).map(item=>item.index));
    let blank = 0;
    words.forEach((word,index)=>{
      if(chosen.has(index)){
        const input=document.createElement("input");
        input.type="text"; input.className="memory-blank"; input.autocomplete="off";
        input.autocapitalize="none"; input.spellcheck=false; input.placeholder="…";
        input.setAttribute("aria-label","Missing word "+(blank+1));
        input.dataset.answer=word; blankAnswers.push(word); blank++;
        host.append(input);
      } else host.append(document.createTextNode(word));
      if(index<words.length-1) host.append(document.createTextNode(" "));
    });
  }

  function renderCue() {
    const cue=$("memory-first-letter-cue");
    if(!cue)return;
    const cueText=splitWords(plainText).map(word=>word.replace(/[\p{L}\p{N}]/gu,"").slice(0,0)+
      (word.match(/[\p{L}\p{N}]/u)?.[0]||"") ).join(" ");
    cue.textContent=cueVisible?cueText.split(" ").map((letter,index)=>letter?letter+"·".repeat(Math.max(0,splitWords(plainText)[index].replace(/[^\p{L}\p{N}]/gu,"").length-1)):"").join(" "):"Cues hidden. Try recalling the verse without them.";
  }

  function renderOrder() {
    const built=$("memory-order-built"), pool=$("memory-order-pool");
    if(!built||!pool)return;
    built.replaceChildren(); pool.replaceChildren();
    if(!orderWords.length){pool.textContent="Load the weekly verse to begin.";return;}
    orderSelected.forEach((word,index)=>{
      const chip=document.createElement("button");chip.type="button";chip.className="memory-word-chip";
      chip.textContent=orderWords[word];chip.addEventListener("click",()=>{orderSelected.splice(index,1);renderOrder();});
      built.append(chip);
    });
    orderPool.forEach(item=>{
      if(orderSelected.includes(item.index))return;
      const chip=document.createElement("button");chip.type="button";chip.className="memory-word-chip";
      chip.textContent=item.word;chip.addEventListener("click",()=>{orderSelected.push(item.index);renderOrder();});
      pool.append(chip);
    });
  }

  function setVerse(next) {
    if(audio) audio.stop().catch(()=>{});
    target=next;
    plainText=String(next?.text||"").trim();
    hidden=false; cueVisible=true; orderSelected=[];
    verseNode.classList.remove("memory-verse-text-hidden");
    $("memory-toggle-visibility").textContent="Hide verse";
    $("memory-first-letter-input").value="";
    $("memory-first-letter-feedback").textContent="";
    $("memory-blanks-feedback").textContent="";
    $("memory-order-feedback").textContent="";
    $("memory-audio-status").textContent="Memory verse ready.";
    orderWords=splitWords(plainText);
    if(orderWords.length>18){const chunks=[];for(let i=0;i<orderWords.length;i+=2)chunks.push(orderWords.slice(i,i+2).join(" "));orderWords=chunks;}
    orderPool=orderWords.map((word,index)=>({word,index}));
    for(let i=orderPool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[orderPool[i],orderPool[j]]=[orderPool[j],orderPool[i]];}
    renderBlanks();renderCue();renderOrder();
    $("memory-compare-box").hidden=true;
    $("memory-compare-box").classList.remove("memory-verse-text-hidden");
    $("memory-compare-box").textContent="";
    $("memory-compare-toggle").textContent="Compare translations";
  }

  function checkBlanks() {
    const inputs=[...$("memory-blanks").querySelectorAll("input")];
    let correct=0;
    inputs.forEach(input=>{
      const ok=normalize(input.value)===normalize(input.dataset.answer);
      input.style.borderColor=ok?"#39834b":"#b94b4b";
      if(ok)correct++;
    });
    $("memory-blanks-feedback").textContent=correct===inputs.length?
      "Excellent! All missing words are correct.":correct+" of "+inputs.length+" words matched.";
  }

  function checkFirstLetters() {
    const typed=splitWords($("memory-first-letter-input").value).map(normalize);
    const expected=splitWords(plainText).map(normalize);
    let matched=0;expected.forEach((word,index)=>{if(typed[index]===word)matched++;});
    $("memory-first-letter-feedback").textContent=matched===expected.length&&typed.length===expected.length?
      "Spot on! You recalled the complete verse.":`Matched ${matched} of ${expected.length} words. Check spelling and word order.`;
  }

  function checkOrder() {
    if(orderSelected.length!==orderWords.length){$("memory-order-feedback").textContent=`Place all ${orderWords.length} words or phrases first.`;return;}
    const result=orderSelected.map(index=>orderWords[index]).join(" ");
    $("memory-order-feedback").textContent=result===orderWords.join(" ")?
      "Well done! You rebuilt the verse in the correct order.":"Not quite. Tap a placed word to remove it and try again.";
  }

  async function startAudio(repeat) {
    const status=$("memory-audio-status");
    if(!audio){status.textContent="Native background audio is unavailable in this build.";return;}
    if(!target||!plainText){status.textContent="The weekly memory verse is not ready yet.";return;}
    try{
      await audio.start({queue:[{verse:target.verse,text:plainText,label:`${target.book} ${target.chapter}:${target.verse}`}],
        rate:1,voice:"",language:"en-US",repeat:!!repeat,title:"Daily Word 365 · Memory Verse",
        context:"memory-verse",refillEnabled:false});
      audioPaused=false;$("memory-audio-pause").textContent="Pause";
      status.textContent=repeat?"Memory verse audio started · Repeat mode":"Memory verse audio started";
    }catch(error){status.textContent="Could not start memory verse audio: "+(error?.message||"native service unavailable");}
  }
  async function pauseAudio() {
    if(!audio)return;
    try{
      if(audioPaused){await audio.resume();audioPaused=false;$("memory-audio-pause").textContent="Pause";}
      else{await audio.pause();audioPaused=true;$("memory-audio-pause").textContent="Resume";}
    }catch(error){$("memory-audio-status").textContent="Audio control failed: "+(error?.message||"unknown error");}
  }

  async function compareTranslations() {
    const box=$("memory-compare-box");
    if(!target||!plainText)return;
    if(!box.hidden){box.hidden=true;return;}
    box.hidden=false;box.textContent="Loading KJV, NLT, AMP and MSG comparison…";
    const book=BOOKS.find(row=>row[1]===target.book);
    if(!book){box.textContent="The Bible book reference could not be resolved.";return;}
    const cacheKey=`dw365-mem-compare-${target.book}-${target.chapter}-${target.verse}`;
    let saved={};try{saved=JSON.parse(localStorage.getItem(cacheKey)||"{}");}catch{}
    const rows=[{name:"KJV",text:plainText}];
    await Promise.all(Object.entries(API_TRANSLATIONS).map(async([abbr,config])=>{
      if(saved[abbr]){rows.push({name:abbr+" · "+config.name,text:saved[abbr]});return;}
      try{
        const url=new URL(API_GATEWAY+"/api/chapter");
        url.searchParams.set("bibleId",config.id);url.searchParams.set("chapterId",book[3]+"."+target.chapter);
        const response=await fetch(url.toString());
        if(!response.ok)throw new Error("HTTP "+response.status);
        const result=await response.json(),data=result.data||{};
        const doc=new DOMParser().parseFromString(String(data.content||""),"text/html");
        const selector="span.v[data-number], span.v[data-sid], span.v[data-eid], [data-number][data-sid], [data-number][data-eid]";
        const markers=[...doc.body.querySelectorAll(selector)].filter(el=>!el.parentElement?.closest(selector));
        let text="";
        for(let i=0;i<markers.length;i++){
          const raw=markers[i].getAttribute("data-number")||markers[i].getAttribute("data-sid")||markers[i].getAttribute("data-eid")||"";
          const match=raw.match(/(?:^|[\s:])(\d+[a-z]?)(?:\s*[-–]\s*(\d+[a-z]?))?\s*$/i);
          if(!match||Number.parseInt(match[1],10)!==Number(target.verse))continue;
          const range=document.createRange();range.setStartAfter(markers[i]);
          if(markers[i+1])range.setEndBefore(markers[i+1]);else range.setEnd(doc.body,doc.body.childNodes.length);
          const holder=document.createElement("div");holder.append(range.cloneContents());
          text=(holder.textContent||"").replace(/\s+/g," ").trim();break;
        }
        if(!text)throw new Error("Verse not found in response");
        saved[abbr]=text;rows.push({name:abbr+" · "+config.name,text});
      }catch(error){rows.push({name:abbr+" · "+config.name,text:"Not available right now ("+(error?.message||"offline") +")."});}
    }));
    try{localStorage.setItem(cacheKey,JSON.stringify(saved));}catch{}
    box.replaceChildren();
    rows.forEach(row=>{const item=document.createElement("div");item.style.marginBottom="12px";
      const label=document.createElement("strong");label.textContent=row.name;
      const text=document.createElement("p");text.textContent=row.text;text.style.margin="5px 0";
      item.append(label,text);box.append(item);});
  }

  async function shareVerse() {
    if(!target||!plainText)return;
    const text=`${target.book} ${target.chapter}:${target.verse} (KJV)\n${plainText}\n\nDaily Word 365`;
    try{
      if(navigator.share)await navigator.share({title:"Daily Word 365 · Memory Verse",text});
      else if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(text);$("memory-audio-status").textContent="Memory verse copied for sharing.";}
      else window.open("https://wa.me/?text="+encodeURIComponent(text),"_blank","noopener");
    }catch(error){if(error?.name!=="AbortError")$("memory-audio-status").textContent="Sharing could not be opened.";}
  }

  $("memory-toggle-visibility").addEventListener("click",()=>{
    hidden=!hidden;verseNode.classList.toggle("memory-verse-text-hidden",hidden);
    $("memory-toggle-visibility").textContent=hidden?"Show verse":"Hide verse";
    $("memory-compare-box").classList.toggle("memory-verse-text-hidden",hidden);
  });
  $("memory-compare-toggle").addEventListener("click",compareTranslations);
  $("memory-share").addEventListener("click",shareVerse);
  $("memory-play-once").addEventListener("click",()=>startAudio(false));
  $("memory-play-repeat").addEventListener("click",()=>startAudio(true));
  $("memory-audio-pause").addEventListener("click",pauseAudio);
  $("memory-audio-stop").addEventListener("click",async()=>{
    if(audio){try{await audio.stop();}catch{}}
    audioPaused=false;$("memory-audio-pause").textContent="Pause";$("memory-audio-status").textContent="Memory verse audio stopped.";
  });
  $("memory-check-blanks").addEventListener("click",checkBlanks);
  $("memory-first-letter-peek").addEventListener("click",()=>{cueVisible=!cueVisible;renderCue();});
  $("memory-check-first-letter").addEventListener("click",checkFirstLetters);
  $("memory-check-order").addEventListener("click",checkOrder);
  $("memory-reset-order").addEventListener("click",()=>{orderSelected=[];renderOrder();$("memory-order-feedback").textContent="";});
  window.addEventListener("dw365:memory-verse-updated",event=>setVerse(event.detail||{}));
})();
