import { getWebsterEntry, getISBEArticle, findISBEEntities, prepareWebsterOffline, prepareISBEOffline } from "./deep-study-resources.js";
import { getCommentaryChapter, splitCommentaryForTts } from "./deep-study-commentary.js";
import { BOOKS, getReaderVerseCount } from "./data/programme-365.mjs";

(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const panel = $("deep-study-reader");
  const programme = $("deep-study-programme");
  const title = $("deep-study-reader-title");
  const theme = $("deep-study-reader-theme");
  const status = $("deep-study-reader-status");
  const host = $("deep-study-reader-verses");
  const back = $("deep-study-reader-back");
  const prepare = $("deep-study-prepare-resources");
  const modal = $("deep-study-reference-modal");
  const modalTitle = $("deep-study-reference-title");
  const modalBody = $("deep-study-reference-body");
  const modalClose = $("deep-study-reference-close");
  const scriptureModal = $("deep-study-scripture-modal");
  const scriptureTitle = $("deep-study-scripture-title");
  const scriptureBody = $("deep-study-scripture-body");
  const scriptureClose = $("deep-study-scripture-close");
  const navBook = $("deep-study-nav-book");
  const navChapter = $("deep-study-nav-chapter");
  const navVerse = $("deep-study-nav-verse");
  const returnToDaily = $("deep-study-return-daily");
  const journalOpen = $("deep-study-journal-open");
  const journalModal = $("deep-study-journal-modal");
  const journalClose = $("deep-study-journal-close");
  const journalText = $("deep-study-journal-text");
  const journalReference = $("deep-study-journal-reference");
  const journalStatus = $("deep-study-journal-status");
  const playOnce = $("deep-study-play-once");
  const playRepeat = $("deep-study-play-repeat");

  if (!panel || !programme || !title || !theme || !status || !host || !back || !prepare || !modal || !modalTitle || !modalBody || !modalClose || !playOnce || !playRepeat) return;

  let activeContext = null;
  let activeRenderedTranslation = null;
  let dailyStudyContext = null;
  let activeVerses = [];
  let requestToken = 0;

  let audioActive = false;
  const audioPlugin = window.Capacitor?.Plugins?.DailyWordTts || null;
  const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, char => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
  })[char]);

  function addPopupListenButton(label, text, itemLabel, title, reference = null) {
    if (!audioPlugin) return null;
    const readable = String(text || "").replace(/\\s+/g, " ").trim();
    if (!readable) return null;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "deep-study-commentary-link";
    button.textContent = label;
    button.setAttribute("aria-label", label);
    button.addEventListener("click", async () => {
      button.disabled = true;
      try {
        const chunks = splitCommentaryForTts(readable, 2400);
        if (!chunks.length) throw new Error("This entry has no readable text.");
        const audioOptions = {
          queue: chunks.map(text => ({
            text,
            label: itemLabel,
            ...(reference || {})
          })),
          rate: 1.0,
          voice: "",
          language: "en-US",
          repeat: false,
          title,
          context: "deep-study",
          refillEnabled: false
        };
        await audioPlugin.start(window.DW365TtsControl?.withPreferences(audioOptions) || audioOptions);
        status.textContent = "Reading " + itemLabel + " in " + chunks.length + " audio section(s).";
      } catch (error) {
        status.textContent = "Could not read " + itemLabel + ": " + (error?.message || "audio unavailable");
      } finally {
        button.disabled = false;
      }
    });
    return button;
  }

  function openReferenceModal(kind, key) {
    modal.hidden = false;
    modalTitle.textContent = kind === "webster" ? "Webster's 1828 Dictionary: " + key : "ISBE (1915): " + key;
    modalBody.textContent = "Loading reference entry…";
    const load = kind === "webster" ? getWebsterEntry(key) : getISBEArticle(key);
    load.then(entry => {
      if (!entry) {
        modalBody.textContent = kind === "webster"
          ? "No Webster 1828 headword was found for “" + key + "”."
          : "The ISBE headword is indexed, but its article was not found.";
        return;
      }
      if (kind === "webster") {
        const holder = document.createElement("div");
        holder.innerHTML = entry;
        const entryText = holder.textContent || holder.innerText || "No definition text is available.";
        modalBody.textContent = entryText;
        const listen = addPopupListenButton("Listen to this entry", entryText, "Webster 1828 · " + key, "Daily Word 365 · Webster 1828");
        if (listen) modalBody.prepend(listen);
        const source = document.createElement("p");
        source.className = "deep-study-source-note";
        source.textContent = "Noah Webster, An American Dictionary of the English Language (1828). Public-domain text; source data distributed under CC BY-SA 4.0.";
        modalBody.append(source);
      } else {
        const entryText = entry.text || "No article text is available.";
        modalBody.textContent = entryText;
        const listen = addPopupListenButton("Listen to this entry", entryText, "ISBE · " + key, "Daily Word 365 · ISBE 1915");
        if (listen) modalBody.prepend(listen);
        const source = document.createElement("p");
        source.className = "deep-study-source-note";
        source.textContent = "International Standard Bible Encyclopaedia (1915), edited by James Orr.";
        modalBody.append(source);
      }
    }).catch(error => {
      modalBody.textContent = (kind === "webster" ? "Webster 1828" : "ISBE 1915") +
        " could not be loaded. Use “Prepare offline resources” while connected, then try again. (" +
        (error?.message || "Resource unavailable") + ")";
    });
  }

  async function openDeepStudyStrongEntry(code) {
    const reader = window.DailyWordHybridReader;
    modal.hidden = false;
    modalTitle.textContent = "Strong's Lexicon · " + code;
    modalBody.textContent = "Loading the offline Hebrew or Greek entry…";
    try {
      const entry = await reader?.getStrongEntry?.(code);
      if (!entry) {
        modalBody.textContent = "No Strong's lexicon entry was found for " + code + ".";
        return;
      }
      modalBody.replaceChildren();
      const heading = document.createElement("strong");
      heading.textContent = (entry.topic || code) + (entry.lexeme ? " · " + entry.lexeme : "");
      const details = document.createElement("p");
      details.textContent = [entry.language, entry.transliteration, entry.pronunciation].filter(Boolean).join(" · ");
      const definition = document.createElement("p");
      definition.textContent = entry.definition || entry.short_definition || "No definition is available.";
      const source = document.createElement("p");
      source.className = "deep-study-source-note";
      source.textContent = "James Strong's Hebrew and Greek dictionaries (1890/1894), digitised by Open Scriptures. Public-domain source text.";
      modalBody.append(heading, details, definition, source);
      const listenText = [heading.textContent, details.textContent, definition.textContent].filter(Boolean).join(". ");
      const listen = addPopupListenButton("Listen to this entry", listenText, "Strong's · " + code, "Daily Word 365 · Strong's Lexicon");
      if (listen) modalBody.prepend(listen);
    } catch (error) {
      modalBody.textContent = "The offline Strong's entry could not be loaded: " + (error?.message || "unknown error");
    }
  }

  function appendCommentaryReferenceLinks(container, text, contextBook, contextChapter, includeRelative) {
    const names = BOOKS.map(row => row[1]).sort((a, b) => b.length - a.length);
    const aliases = [];
    names.forEach(name => {
      aliases.push(name);
      const short = name.replace(/^(\d)\s+/, "$1 ").split(" ").map((part, index) =>
        index === 0 && /^\d$/.test(part) ? part : part.slice(0, 3)
      ).join(" ");
      if (short.toLowerCase() !== name.toLowerCase()) aliases.push(short);
    });
    const escapeRegex = value => value.replace(/[.*+?^$()|[\]\\]/g, character => "\\" + character);
    const bookPattern = aliases.sort((a, b) => b.length - a.length).map(escapeRegex).join("|");
    const full = new RegExp("\\b(" + bookPattern + ")\\.?\\s+(\\d{1,3}):(\\d{1,3})(?:\\s*[-–—]\\s*(?:(\\d{1,3}):)?(\\d{1,3}))?", "gi");
    const candidates = [];
    let match;
    while ((match = full.exec(text))) {
      const found = BOOKS.find(row => row[1].toLowerCase() === match[1].toLowerCase()) ||
        BOOKS.find(row => row[1].toLowerCase().replace(/\s/g, "").startsWith(match[1].toLowerCase().replace(/[.\s]/g, "")));
      if (!found) continue;
      candidates.push({ start:match.index, end:match.index + match[0].length, label:match[0], book:found[1], chapter:Number(match[2]), verse:Number(match[3]), endVerse:Number(match[5] || match[3]) });
    }
    if (includeRelative) {
      const relative = /\b(?:vv?|verses?|ver\.?)\s*\.?\s*(\d{1,3})(?:\s*(?:;?\s*through\s+|[-–—]\s*(?:through\s+)?)(?:vv?|verses?|ver\.?)?\s*\.?\s*(\d{1,3}))?\b/gi;
      while ((match = relative.exec(text))) {
        candidates.push({ start:match.index, end:match.index + match[0].length, label:match[0], book:contextBook, chapter:Number(contextChapter), verse:Number(match[1]), endVerse:Number(match[2] || match[1]) });
      }
    }
    candidates.sort((a, b) => a.start - b.start);
    let cursor = 0;
    for (const item of candidates) {
      if (item.start < cursor) continue;
      container.append(document.createTextNode(text.slice(cursor, item.start)));
      const link = document.createElement("button");
      link.type = "button";
      link.className = "deep-study-reference-link";
      link.textContent = item.label;
      link.title = "Open " + item.book + " " + item.chapter + ":" + item.verse;
      link.addEventListener("click", async event => {
        event.stopPropagation();
        try {
          const endVerse = Math.max(item.verse, item.endVerse || item.verse);
          const rows = [];
          for (let verse = item.verse; verse <= endVerse; verse++) {
            try { rows.push({ verse, text:await window.DailyWordHybridReader.getVerseText(item.book, item.chapter, verse) }); }
            catch { break; }
          }
          scriptureModal.hidden = false;
          scriptureTitle.textContent = "Scripture reference · " + item.book + " " + item.chapter + ":" + item.verse + (endVerse > item.verse ? "–" + endVerse : "");
          scriptureBody.replaceChildren();
          rows.forEach(row => {
            const passage = document.createElement("p");
            passage.style.whiteSpace = "pre-wrap";
            passage.style.lineHeight = "1.85";
            if (row.verse === item.verse) passage.classList.add("scripture-verse-focus");
            const number = document.createElement("strong");
            number.textContent = row.verse + " ";
            passage.append(number, document.createTextNode(row.text));
            scriptureBody.append(passage);
          });
          scriptureBody.querySelector(".scripture-verse-focus")?.scrollIntoView({behavior:"auto",block:"center"});
          if (!rows.length) throw new Error("The referenced passage is not available offline.");
        } catch (error) {
          scriptureModal.hidden = false;
          scriptureTitle.textContent = "Scripture reference · " + item.book + " " + item.chapter + ":" + item.verse;
          scriptureBody.textContent = error?.message || "The referenced verse is not available offline.";
        }
      });
      container.append(link);
      cursor = item.end;
    }
    container.append(document.createTextNode(text.slice(cursor)));
  }

  async function openCommentary(book, chapter, verseNumber, source) {
    const bookPattern = aliases.sort((a, b) => b.length - a.length).map(escapeRegex).join("|");
    const full = new RegExp("\\\\b(" + bookPattern + ")\\\\.?\\\\s+(\\\\d{1,3}):(\\\\d{1,3})(?:\\\\s*[-–—]\\\\s*(?:(\\\\d{1,3}):)?(\\\\d{1,3}))?", "gi");
    const candidates = [];
    let match;
    while ((match = full.exec(text))) {
      const found = BOOKS.find(row => row[1].toLowerCase() === match[1].toLowerCase()) ||
        BOOKS.find(row => row[1].toLowerCase().replace(/\\s/g, "").startsWith(match[1].toLowerCase().replace(/[.\\s]/g, "")));
      if (!found) continue;
      candidates.push({ start:match.index, end:match.index + match[0].length, label:match[0], book:found[1], chapter:Number(match[2]), verse:Number(match[3]) });
    }
    if (includeRelative) {
      const relative = /\\b(?:vv?|verses?|ver\\.?)\\s*\\.?\\s*(\\d{1,3})(?:\\s*(?:;?\\s*through\\s+|[-–—]\\s*(?:through\\s+)?)(?:vv?|verses?|ver\\.?)?\\s*\\.?\\s*(\\d{1,3}))?\\b/gi;
      while ((match = relative.exec(text))) {
        candidates.push({ start:match.index, end:match.index + match[0].length, label:match[0], book:contextBook, chapter:Number(contextChapter), verse:Number(match[1]) });
      }
    }
    candidates.sort((a, b) => a.start - b.start);
    let cursor = 0;
    for (const item of candidates) {
      if (item.start < cursor) continue;
      container.append(document.createTextNode(text.slice(cursor, item.start)));
      const link = document.createElement("button");
      link.type = "button";
      link.className = "deep-study-reference-link";
      link.textContent = item.label;
      link.title = "Open " + item.book + " " + item.chapter + ":" + item.verse;
      link.addEventListener("click", async event => {
        event.stopPropagation();
        try {
          const verseText = await window.DailyWordHybridReader.getVerseText(item.book, item.chapter, item.verse);
          modalTitle.textContent = "Scripture reference · " + item.book + " " + item.chapter + ":" + item.verse;
          modalBody.textContent = "";
          const passage = document.createElement("p");
          passage.textContent = verseText;
          passage.style.whiteSpace = "pre-wrap";
          passage.style.lineHeight = "1.75";
          modalBody.append(passage);
        } catch (error) {
          modalTitle.textContent = "Scripture reference · " + item.book + " " + item.chapter + ":" + item.verse;
          modalBody.textContent = error?.message || "The referenced verse is not available offline.";
        }
      });
      container.append(link);
      cursor = item.end;
    }
    container.append(document.createTextNode(text.slice(cursor)));
  }

  async function openCommentary(book, chapter, verseNumber, source) {
    const isHenry = source === "matthew-henry";
    const sourceName = isHenry ? "Matthew Henry" : "John Gill";
    modal.hidden = false;
    modalTitle.textContent = sourceName + " · " + book + " " + chapter + ":" + verseNumber;
    modalBody.textContent = "Loading " + sourceName + " commentary…";
    try {
      const sections = await getCommentaryChapter(book, chapter, source);
      const section = isHenry
        ? sections.find(item => item.startVerse != null && Number(item.startVerse) <= Number(verseNumber) && Number(item.endVerse || item.startVerse) >= Number(verseNumber))
        : sections.find(item => Number(item.startVerse) === Number(verseNumber));
      if (!section) {
        modalBody.textContent = isHenry
          ? "No Matthew Henry paragraph is indexed for this verse."
          : "No separate John Gill entry is listed for this verse.";
        return;
      }
      modalBody.textContent = "";
      const heading = document.createElement("strong");
      const headingText = section.label || book + " " + chapter + ":" + verseNumber;
      if (isHenry) appendCommentaryReferenceLinks(heading, headingText, book, chapter, true);
      else appendCommentaryReferenceLinks(heading, headingText, book, chapter, false);
      heading.style.display = "block";
      heading.style.marginBottom = "12px";
      const content = document.createElement("div");
      content.style.whiteSpace = "normal";
      content.style.lineHeight = "1.75";
      const commentaryText = section.text || "No commentary text is available.";
      if (isHenry) {
        appendCommentaryReferenceLinks(content, commentaryText, book, chapter, true);
      } else {
        const paragraphs = commentaryText.split(/(\\r?\\n+)/);
        paragraphs.forEach(part => {
          if (/^\\r?\\n+$/.test(part)) { content.append(document.createTextNode(part)); return; }
          const boundary = part.match(/(?:…|\\.{3,}|[;:.?])/);
          if (!boundary || boundary.index === undefined || !part.slice(0, boundary.index + boundary[0].length).trim()) {
            appendCommentaryReferenceLinks(content, part, book, chapter, false);
            return;
          }
          const end = boundary.index + boundary[0].length;
          const emphasis = document.createElement("strong");
          const italic = document.createElement("em");
          appendCommentaryReferenceLinks(italic, part.slice(0, end), book, chapter, false);
          emphasis.append(italic);
          content.append(emphasis);
          appendCommentaryReferenceLinks(content, part.slice(end), book, chapter, false);
        });
      }
      const popupContent = [heading];
      const listenLabel = isHenry ? "Listen to this paragraph" : "Listen to this verse";
      const listenButton = addPopupListenButton(
        listenLabel,
        commentaryText,
        book + " " + chapter + ":" + verseNumber + " · John Gill",
        "Daily Word 365 · " + sourceName,
        { book, chapter: Number(chapter), verse: Number(verseNumber) }
      );
      if (listenButton) popupContent.push(listenButton);
      popupContent.push(content);
      modalBody.append(...popupContent);
      const note = document.createElement("p");
      note.className = "deep-study-source-note";
      note.textContent = sourceName + " commentary. Commentary data is cached on this device after it is opened.";
      modalBody.append(note);
    } catch (error) {
      modalBody.textContent = sourceName + " could not be loaded from the bundled offline resource. Check that the app update completed correctly, then try again. (" + (error?.message || "Load failed") + ")";
    }
  }

  function addCommentaryButtons(verseNode, book, chapter, verseNumber) {
    const links = document.createElement("span");
    links.className = "deep-study-commentary-links";
    for (const [source, label] of [["john-gill","Gill"],["matthew-henry","Henry"]]) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "deep-study-commentary-link";
      button.textContent = label;
      button.setAttribute("aria-label", label + " commentary for " + book + " " + chapter + ":" + verseNumber);
      button.addEventListener("click", event => {
        event.stopPropagation();
        openCommentary(book, chapter, verseNumber, source);
      });
      links.append(button);
    }
    verseNode.append(links);
  }

  function appendWebsterWords(parent, text) {
    const pattern = /[A-Za-z][A-Za-z'-]*/g;
    let cursor = 0, match;
    while ((match = pattern.exec(text))) {
      if (match.index > cursor) parent.append(document.createTextNode(text.slice(cursor, match.index)));
      const word = match[0];
      const button = document.createElement("button");
      button.type = "button";
      button.className = "deep-study-webster-link";
      button.textContent = word;
      button.title = "Open Webster 1828: " + word;
      button.addEventListener("click", event => {
        event.stopPropagation();
        openReferenceModal("webster", word.toLowerCase());
      });
      parent.append(button);
      cursor = match.index + word.length;
    }
    if (cursor < text.length) parent.append(document.createTextNode(text.slice(cursor)));
  }

  function appendLinkedVerseText(parent, text, entities) {
    let cursor = 0;
    for (const entity of entities) {
      if (entity.start < cursor) continue;
      appendWebsterWords(parent, text.slice(cursor, entity.start));
      const button = document.createElement("button");
      button.type = "button";
      button.className = "deep-study-isbe-link";
      button.textContent = entity.text;
      button.title = "Open ISBE: " + entity.key;
      button.addEventListener("click", event => {
        event.stopPropagation();
        openReferenceModal("isbe", entity.key);
      });
      parent.append(button);
      cursor = entity.end;
    }
    appendWebsterWords(parent, text.slice(cursor));
  }

  async function prepareOfflineResources() {
    prepare.disabled = true;
    try {
      status.textContent = "Preparing Webster 1828 dictionary (14 data segments)…";
      const count = await prepareWebsterOffline((done, total) => {
        status.textContent = "Saving Webster 1828 dictionary: " + done + " of " + total + " segments…";
      });
      status.textContent = "Webster saved (" + count.toLocaleString() + " headwords). Preparing the complete ISBE…";
      const articles = await prepareISBEOffline();
      status.textContent = "Offline study references ready: Webster (" + count.toLocaleString() + " headwords) and ISBE (" + articles.toLocaleString() + " articles).";
      prepare.textContent = "References saved offline";
    } catch (error) {
      status.textContent = "Reference preparation stopped: " + (error?.message || "download failed") + ". You can retry while connected.";
      prepare.disabled = false;
    }
  }

  async function startDeepStudyAudio(repeat) {
    if (!audioPlugin) {
      status.textContent = "Background Bible audio is not available in this build yet.";
      return;
    }
    if (!activeContext || !activeVerses.length) {
      status.textContent = "Open a Deep Study chapter before starting audio.";
      return;
    }
    const policy=window.DailyWordHybridReader?.getTranslationAudioPolicy?.();
    if(policy&&!policy.allowed){status.textContent=policy.reason;return;}
    try {
      const audioOptions = {
        queue: activeVerses.filter(row => row.verse).map(row => ({
          text: Number(row.verse) === 1 ? "Now reading " + activeContext.book + ", Chapter " + activeContext.chapter + ". " + row.text : row.text,
          label: activeContext.book + " " + activeContext.chapter + ":" + row.verse,
          book: activeContext.book,
          chapter: Number(activeContext.chapter),
          verse: Number(row.verse)
        })),
        rate: 1.0,
        voice: "",
        language: "en-US",
        repeat: !!repeat,
        title: "Daily Word 365 · Deep Study",
        context: "deep-study",
        refillEnabled: false
      };
      await audioPlugin.start(window.DW365TtsControl?.withPreferences(audioOptions) || audioOptions);
      audioActive = true;

      status.textContent = repeat ? "Deep Study audio started · Repeat mode" : "Deep Study audio started";
    } catch (error) {
      status.textContent = "Could not start background audio: " + (error?.message || "native service unavailable");
    }
  }

  function handleAudioState(state) {
    if (!state || (state.context && state.context !== "deep-study")) return;
    audioActive = !!state.active;

    const terminal = state.status === "Finished reading" || state.status === "Stopped";
    host.querySelectorAll(".deep-study-verse.is-speaking").forEach(node => node.classList.remove("is-speaking"));
    if (terminal) {
    audioActive = false;
    } else {
      // Prefer the native service's explicit queue position to parsing its
      // notification label, which may lag behind the verse being spoken.
      const label = String(state.label || state.status || "");
      const match = label.match(/(?:Reading\s+)?(.+?)\s+(\d+):(\d+)$/);
      const verseNumber = Number(state.verse ?? state.currentVerse ?? state.verseNumber) || (match ? Number(match[3]) : 0);
      const stateBook = String(state.book || state.currentBook || (match ? match[1] : ""));
      const stateChapter = Number(state.chapter ?? state.currentChapter) || (match ? Number(match[2]) : 0);
      const belongsToOpenPassage = (!stateBook || stateBook.trim() === String(activeContext?.book || "").trim()) &&
        (!stateChapter || stateChapter === Number(activeContext?.chapter));
      if (verseNumber > 0 && belongsToOpenPassage) {
        const current = host.querySelector("#deep-study-verse-" + verseNumber);
        if (current) {
          current.classList.add("is-speaking");
          if (navVerse) {
            navVerse.value = String(verseNumber);
            window.DW365Selects?.refresh(navVerse);
          }
          current.scrollIntoView({ behavior:"smooth", block:"center" });
        }
      }
    }
    if (state.status) status.textContent = state.status;
  }
  function restoreProgramme() {
    requestToken += 1;
    panel.hidden = true;
    programme.hidden = false;
    if (activeContext?.day) {
      const dayLabel = $("study-day-label");
      if (dayLabel) dayLabel.textContent = `Day ${activeContext.day} of 365`;
    }
    window.DailyWordHybridNavigation?.show("deep-study");
    programme.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function populateDeepNavigator(bookName, chapterNumber, verseNumber = 0) {
    const bookRow = BOOKS.find(row => row[1] === bookName);
    if (!bookRow) return;
    if (navBook) {
      if (!navBook.options.length) BOOKS.forEach(row => { const option=document.createElement("option"); option.value=row[1]; option.textContent=row[1]; navBook.append(option); });
      navBook.value = bookName;
      // The enhanced select keeps its own visible label; refresh it whenever
      // the active book is restored, including Return to Today's Study.
      window.DW365Selects?.refresh(navBook);
    }
    if (navChapter) {
      navChapter.replaceChildren();
      const placeholder=document.createElement("option"); placeholder.value=""; placeholder.textContent=""; navChapter.append(placeholder);
      for (let n=1;n<=Number(bookRow[2]||0);n++) { const option=document.createElement("option"); option.value=String(n); option.textContent=String(n); navChapter.append(option); }
      navChapter.value = Number(chapterNumber)>0 ? String(chapterNumber) : "";
      navChapter.disabled = navChapter.options.length <= 1;
    }
    if (navVerse) {
      navVerse.replaceChildren();
      const placeholder=document.createElement("option"); placeholder.value=""; placeholder.textContent=""; navVerse.append(placeholder);
      const count = Number(chapterNumber)>0 ? getReaderVerseCount(bookRow[3], chapterNumber) : 0;
      for (let n=1;n<=count;n++) { const option=document.createElement("option"); option.value=String(n); option.textContent=String(n); navVerse.append(option); }
      navVerse.value = Number(verseNumber)>0 && Number(verseNumber)<=count ? String(verseNumber) : "";
      navVerse.disabled = count < 1;
    }
    window.DW365Selects?.refresh(navChapter);
    window.DW365Selects?.refresh(navVerse);
  }

  function cleanKJVFootnoteText(value) {
    let decoded = String(value || "");
    for (let i = 0; i < 3; i++) { const box = document.createElement("textarea"); box.innerHTML = decoded; const next = box.value; if (next === decoded) break; decoded = next; }
    const holder = document.createElement("div"); holder.innerHTML = decoded;
    return (holder.textContent || holder.innerText || decoded).replace(/\s+/g, " ").replace(/\s+([,.;:!?])/g, "$1").trim();
  }
  function extractKJVFootnotes(value) {
    let source = String(value || ""); const notes = [];
    source = source.replace(/<(?:RF|FI|FR|FO)\b[^>]*>([\s\S]*?)<\/(?:RF|FI|FR|FO)>/gi, (_, note) => { const clean = cleanKJVFootnoteText(note); if (clean) notes.push(clean); return " "; });
    source = source.replace(/([.!?])\s+([^.!?]*?:\s*(?:Heb\.|Or\b|Chald\.|Gr\.)[\s\S]*)$/i, (_, punctuation, marginal) => { const clean = cleanKJVFootnoteText(marginal); if (clean) notes.push(clean); return punctuation; });
    return { scripture: source, notes };
  }
  function appendKJVStudyVerse(parent, row, context, entities = []) {
    const source = String(row?.rawText || row?.text || "");
    const extracted = row?.footnotesReviewed ? { scripture: source, notes: Array.isArray(row.footnotes) ? row.footnotes : [] } : extractKJVFootnotes(source);
    const pattern = /<S\b[^>]*>\s*([HG]?\d+)\s*<\/S>|\[\[STRONG:([HG]\d+)\]\]/gi;
    const bookRow = BOOKS.find(item => item[1] === context.book);
    const prefix = Number(bookRow?.[0]) <= 39 ? "H" : "G";
    let match, cursor = 0, plainOffset = 0;
    const appendPlain = value => {
      const holder = document.createElement("div");
      holder.innerHTML = String(value || "");
      const plain = holder.textContent || holder.innerText || "";
      const relevant = entities.filter(entity => entity.start >= plainOffset && entity.end <= plainOffset + plain.length)
        .map(entity => ({...entity, start:entity.start-plainOffset, end:entity.end-plainOffset}));
      appendLinkedVerseText(parent, plain, relevant);
      plainOffset += plain.length;
    };
    while ((match = pattern.exec(extracted.scripture))) {
      appendPlain(extracted.scripture.slice(cursor, match.index));
      const raw = String(match[1] || match[2] || "").toUpperCase();
      const code = /^[HG]/.test(raw) ? raw : prefix + raw;
      const link = document.createElement("button");
      link.type = "button";
      link.className = "strong-link";
      link.textContent = code;
      link.setAttribute("aria-label", "Open Strong's entry " + code);
      link.addEventListener("click", event => { event.stopPropagation(); openDeepStudyStrongEntry(code); });
      parent.append(link);
      cursor = pattern.lastIndex;
    }
    appendPlain(extracted.scripture.slice(cursor));
    return extracted.notes || [];
  }

  function appendStrongReferenceLinks(parent, row, context) {
    const source = String(row?.rawText || row?.text || "");
    const extracted = extractKJVFootnotes(source);
    const pattern = /<S\b[^>]*>\s*([HG]?\d+)\s*<\/S>|\[\[STRONG:([HG]\d+)\]\]/gi;
    const bookRow = BOOKS.find(item => item[1] === context.book);
    const prefix = Number(bookRow?.[0]) <= 39 ? "H" : "G";
    const codes = [];
    let match;
    while ((match = pattern.exec(extracted.scripture))) {
      const raw = String(match[1] || match[2] || "").toUpperCase();
      const code = /^[HG]/.test(raw) ? raw : prefix + raw;
      if (!codes.includes(code)) codes.push(code);
    }
    if (!codes.length) return 0;
    const label = document.createElement("span");
    label.className = "deep-study-strong-label";
    label.textContent = "Strong's: ";
    parent.append(label);
    for (const code of codes) {
      const link = document.createElement("button");
      link.type = "button";
      link.className = "strong-link";
      link.textContent = code;
      link.setAttribute("aria-label", "Open Strong's entry " + code);
      link.addEventListener("click", event => {
        event.stopPropagation();
        window.DailyWordHybridReader?.openStrongEntry?.(code);
      });
      parent.append(link);
    }
    return codes.length;
  }

  async function open(context) {
    const reader = window.DailyWordHybridReader;
    if (!reader || typeof reader.getChapterVerses !== "function") {
      throw new Error("The shared offline Bible engine is not ready yet.");
    }
    const token = ++requestToken;
    activeRenderedTranslation = reader.getSelectedTranslation?.() || "KJV";
    activeVerses = [];
    // The one-shot flag must never travel with the navigator's active context.
    // Otherwise changing book/chapter and spreading activeContext would replace
    // the original daily destination with the user's temporary location.
    const { setDailyStudyTarget, ...navigationContext } = context;
    navigationContext.verse = Math.max(1, Number(navigationContext.verse) || 1);
    activeContext = { ...navigationContext };
    populateDeepNavigator(navigationContext.book, navigationContext.chapter, navigationContext.verse);
    if (audioPlugin && audioActive) { try { await audioPlugin.stop(); } catch {} }
    audioActive = false;
    if (setDailyStudyTarget && navigationContext.openAtSectionHeading && navigationContext.day) {
      dailyStudyContext = { ...navigationContext, verse: 1, openAtSectionHeading: true };
    }
    updateReturnToDailyVisibility();
    programme.hidden = true;
    window.DailyWordHybridNavigation?.show("deep-study");
    panel.hidden = false;
    const dailyDisplayContext = dailyStudyContext || context;
    title.textContent = `${dailyDisplayContext.book} ${dailyDisplayContext.chapter}`;
    theme.textContent = [context.pillar, context.day ? `Deep Study · Day ${context.day}` : ""].filter(Boolean).join(" · ");
    status.textContent = "Loading the offline study chapter…";
    host.replaceChildren();
    panel.scrollIntoView({ behavior: "auto", block: "start" });
    // Retain a guarded animation-frame recovery for layouts that leave the
    // panel entirely outside the viewport; do not repeat the normal opening
    // scroll after asynchronous verse rendering.
    requestAnimationFrame(() => {
      if (panel.hidden) return;
      const bounds = panel.getBoundingClientRect();
      if (bounds.bottom < 0 || bounds.top > window.innerHeight) {
        panel.scrollIntoView({ behavior: "auto", block: "start" });
      }
    });
    try {
      const verses = await reader.getChapterVerses(context.book, context.chapter);
      if (token !== requestToken) return;
      activeVerses = verses;
      let kjvVerses = activeRenderedTranslation === "KJV" ? verses : [];
      let strongSourceAvailable = activeRenderedTranslation === "KJV";
      if (activeRenderedTranslation !== "KJV") {
        try {
          kjvVerses = await reader.getChapterVerses(context.book, context.chapter, "KJV");
          strongSourceAvailable = true;
        } catch {
          kjvVerses = [];
          strongSourceAvailable = false;
        }
      }
      const kjvByVerse = new Map(kjvVerses.map(row => [Number(row.verse), row]));
      populateDeepNavigator(context.book, context.chapter, context.verse);
      if (navVerse) {
        navVerse.replaceChildren();
        const placeholder=document.createElement("option"); placeholder.value=""; placeholder.textContent=""; navVerse.append(placeholder);
        verses.filter(row=>row.verse).forEach(row=>{const option=document.createElement("option");option.value=String(row.verse);option.textContent=String(row.verse);navVerse.append(option);});
        navVerse.value=String(activeContext.verse);
        navVerse.disabled=navVerse.options.length<=1;
        window.DW365Selects?.refresh(navVerse);
      }
      const fragment = document.createDocumentFragment();
      let isbeAvailable = true;
      let linkedVerseCount = 0;
      const linkedRows = await Promise.all(verses.map(async row => {
        if (!row.verse) return [];
        try { return await findISBEEntities(row.text); }
        catch { isbeAvailable = false; return []; }
      }));
      if (token !== requestToken) return;
      verses.forEach((row, rowIndex) => {
        if (row.sectionHeading) {
          const heading = document.createElement("h3");
          heading.className = "verse-heading";
          heading.textContent = row.sectionHeading;
          fragment.append(heading);
        }
        if (!row.verse) return;
        const verse = document.createElement("p");
        verse.className = "deep-study-verse";
        verse.id = `deep-study-verse-${row.verse}`;
        if (Number(row.verse) === Number(activeContext.verse)) verse.classList.add("is-anchor");
        const number = document.createElement("sup");
        number.className = "deep-study-verse-number";
        number.textContent = row.verse;
        const textHost = document.createElement("span");
        const kjvRow = kjvByVerse.get(Number(row.verse));
        const kjvFootnotes = activeRenderedTranslation === "KJV"
          ? appendKJVStudyVerse(textHost, kjvRow || row, context, linkedRows[rowIndex] || [])
          : [];
        if (activeRenderedTranslation !== "KJV") appendLinkedVerseText(textHost, row.text, linkedRows[rowIndex] || []);
        linkedVerseCount += textHost.querySelectorAll(".deep-study-isbe-link").length;
        verse.append(number, textHost);
        kjvFootnotes.forEach(note => { const footnote = document.createElement("div"); footnote.className = "bible-footnote"; const label = document.createElement("strong"); label.textContent = "† Footnote"; footnote.append(label, document.createElement("br"), document.createTextNode(String(note))); verse.append(footnote); });
        addCommentaryButtons(verse, context.book, context.chapter, row.verse);
        const bookRow = BOOKS.find(item => item[1] === context.book);
        const highlightKey = [activeRenderedTranslation, bookRow?.[3] || context.book, context.chapter, row.verse].join(":");
        let savedHighlights = [];
        try {
          const stored = JSON.parse(localStorage.getItem("dw365-independent-reader-highlights") || "[]");
          if (Array.isArray(stored)) savedHighlights = stored.map(String);
        } catch {}
        if (savedHighlights.includes(highlightKey)) verse.classList.add("is-highlighted");
        verse.addEventListener("click", event => {
          if (event.target.closest("button,a")) return;
          let keys = [];
          try {
            const stored = JSON.parse(localStorage.getItem("dw365-independent-reader-highlights") || "[]");
            if (Array.isArray(stored)) keys = stored.map(String);
          } catch {}
          const exists = keys.includes(highlightKey);
          keys = exists ? keys.filter(key => key !== highlightKey) : [...keys, highlightKey];
          try { localStorage.setItem("dw365-independent-reader-highlights", JSON.stringify(keys)); } catch {}
          verse.classList.toggle("is-highlighted", !exists);
        });
        fragment.append(verse);
      });
      host.replaceChildren(fragment);
      // Reapply the selected verse after each render, including the initial passage render.
      focusDeepStudyVerse(activeContext?.verse || 1, "auto");
      status.textContent = `${context.book} ${context.chapter} · ${reader.getSelectedTranslationName?.() || activeRenderedTranslation}` +
        (isbeAvailable ? ` · ${linkedVerseCount} ISBE links` : " · ISBE not yet saved; prepare resources while online") +
        (strongSourceAvailable ? " · KJV Strong's references available" : " · KJV Strong's references unavailable; check the offline KJV pack");
      // The panel was positioned once when opened. Do not scroll it again
      // after asynchronous verse rendering: the second scroll caused a visible
      // downward jump after the opening sectional heading.
    } catch (error) {
      if (token !== requestToken) return;
      status.textContent = error?.message || "The Deep Study chapter could not be loaded.";
    }
  }

  back.addEventListener("click", restoreProgramme);
  function currentJournalDay() { return Number(dailyStudyContext?.day || activeContext?.day || 0); }
  function openStudyJournal() {
    if (!journalModal || !journalText) return;
    const day = currentJournalDay();
    if (!day) { status.textContent = "Study notes are available when a daily study passage is open."; return; }
    const context = dailyStudyContext || activeContext;
    journalReference.textContent = "Day " + day + " · " + context.book + " " + context.chapter;
    try { journalText.value = localStorage.getItem("dw_note_" + day) || ""; } catch { journalText.value = ""; }
    journalModal.hidden = false;
    journalText.focus();
  }
  function saveStudyJournal() {
    const day = currentJournalDay();
    if (!day || !journalText) return;
    try { localStorage.setItem("dw_note_" + day, journalText.value); if (journalStatus) journalStatus.textContent = "✓ Saved on this device"; }
    catch { if (journalStatus) journalStatus.textContent = "Could not save notes on this device."; }
  }
  journalOpen?.addEventListener("click", openStudyJournal);
  journalClose?.addEventListener("click", () => { saveStudyJournal(); journalModal.hidden = true; });
  journalModal?.addEventListener("click", event => { if (event.target === journalModal) { saveStudyJournal(); journalModal.hidden = true; } });
  journalText?.addEventListener("input", saveStudyJournal);
  returnToDaily?.addEventListener("click", () => {
    if (dailyStudyContext) open({ ...dailyStudyContext, verse: 1, openAtSectionHeading: true });
  });
  prepare.addEventListener("click", prepareOfflineResources);
  playOnce.addEventListener("click", () => startDeepStudyAudio(false));
  playRepeat.addEventListener("click", () => startDeepStudyAudio(true));

  if (audioPlugin?.addListener) audioPlugin.addListener("state", handleAudioState);
  modalClose.addEventListener("click", () => { modal.hidden = true; });
  modal.addEventListener("click", event => { if (event.target === modal) modal.hidden = true; });
  scriptureClose?.addEventListener("click", () => { scriptureModal.hidden = true; });
  scriptureModal?.addEventListener("click", event => { if (event.target === scriptureModal) scriptureModal.hidden = true; });
  function updateReturnToDailyVisibility() {
    if (!returnToDaily) return;
    const hasDailyTarget = Boolean(dailyStudyContext?.book && Number(dailyStudyContext?.chapter));
    const isDailyPassage = hasDailyTarget && activeContext?.book === dailyStudyContext.book &&
      Number(activeContext?.chapter) === Number(dailyStudyContext.chapter) &&
      Number(activeContext?.verse || 1) === Number(dailyStudyContext?.verse || 1);
    returnToDaily.hidden = !hasDailyTarget || isDailyPassage;
  }
  function openDeepSelect(select) {
    if (!select || select.disabled) return;
    if (window.DW365Selects?.open(select)) return;
    try { if (typeof select.showPicker === "function") select.showPicker(); else select.focus(); }
    catch { select.focus(); }
  }
  function resetDeepVerseOptions() {
    if (!navVerse) return;
    navVerse.replaceChildren();
    const placeholder=document.createElement("option");
    placeholder.value=""; placeholder.textContent="";
    navVerse.append(placeholder); navVerse.disabled=true;
  }
  function populateDeepBookChapters(bookName) {
    if (!navChapter) return;
    const bookRow=BOOKS.find(row=>row[1]===bookName);
    navChapter.replaceChildren();
    const placeholder=document.createElement("option");
    placeholder.value=""; placeholder.textContent="";
    navChapter.append(placeholder);
    for(let n=1;n<=(bookRow?.[2]||0);n++){
      const option=document.createElement("option");
      option.value=String(n); option.textContent=String(n);
      navChapter.append(option);
    }
    navChapter.value=""; navChapter.disabled=navChapter.options.length<=1;
  }
  function handleDeepBookSelection() {
    if (!activeContext) return;
    requestToken++;
    if (audioPlugin && audioActive) { audioPlugin.stop().catch(() => {}); audioActive=false; }
    activeContext={...activeContext,book:navBook.value,chapter:0,verse:0};
    populateDeepBookChapters(navBook.value);
    resetDeepVerseOptions();
    status.textContent="Choose a chapter to continue the Deep Study passage.";
    updateReturnToDailyVisibility();
    window.DW365Selects?.refresh(navChapter);
    setTimeout(()=>openDeepSelect(navChapter),80);
  }
  navBook?.addEventListener("change", handleDeepBookSelection);
  navBook?.addEventListener("dw365:reselect", handleDeepBookSelection);

  function handleDeepChapterSelection() {
    if (!activeContext || !Number(navChapter.value)) return;
    const selectedBook=activeContext.book,selectedChapter=Number(navChapter.value);
    const bookRow=BOOKS.find(row=>row[1]===selectedBook);
    if(!bookRow)return;
    requestToken++;
    activeContext={...activeContext,book:selectedBook,chapter:selectedChapter,verse:0};
    resetDeepVerseOptions();
    const count=getReaderVerseCount(bookRow[3],selectedChapter);
    for(let n=1;n<=count;n++){const option=document.createElement("option");option.value=String(n);option.textContent=String(n);navVerse.append(option);}
    navVerse.disabled=count<1;
    window.DW365Selects?.refresh(navVerse);
    status.textContent="Choose a verse to open this Deep Study passage.";
    updateReturnToDailyVisibility();
    openDeepSelect(navVerse);
  }
  navChapter?.addEventListener("change", handleDeepChapterSelection);
  navChapter?.addEventListener("dw365:reselect", handleDeepChapterSelection);
  function focusDeepStudyVerse(number, behavior = "smooth") {
    const target = Number(number);
    if (!Number.isInteger(target) || target < 1) return false;
    const row = host.querySelector("#deep-study-verse-" + target);
    if (!row) return false;
    host.querySelectorAll(".deep-study-verse.is-anchor").forEach(node => node.classList.remove("is-anchor"));
    row.classList.add("is-anchor");
    if (activeContext) activeContext.verse = target;
    row.scrollIntoView({ behavior, block:"center" });
    updateReturnToDailyVisibility();
    return true;
  }

  async function handleDeepVerseSelection() {
    const number=Number(navVerse.value);
    window.DW365Selects?.close(navVerse);
    if(!number||!activeContext)return;
    const target={...activeContext,verse:number};
    await open(target);
    if(activeContext?.book===target.book&&Number(activeContext?.chapter)===Number(target.chapter)&&Number(activeContext?.verse)===number)
      window.DW365Selects?.refresh(navVerse);
  }
  navVerse?.addEventListener("change", handleDeepVerseSelection);
  navVerse?.addEventListener("dw365:reselect", handleDeepVerseSelection);
  host.addEventListener("dw365:chapter-swipe",event=>{
    const delta=Number(event.detail?.delta)||0;
    if(!delta||!activeContext)return;
    const bookIndex=BOOKS.findIndex(row=>row[1]===activeContext.book);
    if(bookIndex<0)return;
    let nextBook=BOOKS[bookIndex],nextChapter=Number(activeContext.chapter)+delta;
    if(nextChapter<1){if(bookIndex===0)return;nextBook=BOOKS[bookIndex-1];nextChapter=Number(nextBook[2]);}
    else if(nextChapter>Number(nextBook[2])){if(bookIndex>=BOOKS.length-1)return;nextBook=BOOKS[bookIndex+1];nextChapter=1;}
    void open({...activeContext,book:nextBook[1],chapter:nextChapter,verse:1});
  });
  window.addEventListener("dw365:translation-changed",()=>{
    // A translation change in Bible Reader must not navigate to Deep Study.
    if(window.DailyWordHybridNavigation?.getActive?.()==="deep-study"&&activeContext&&!panel.hidden&&activeRenderedTranslation!==window.DailyWordHybridReader?.getSelectedTranslation?.())
      void open({...activeContext});
  });
  window.addEventListener("dw365:screen-shown",event=>{
    if(event.detail?.screen==="deep-study"&&activeContext&&!panel.hidden&&activeRenderedTranslation!==window.DailyWordHybridReader?.getSelectedTranslation?.())
      void open({...activeContext});
  });
  window.DailyWordHybridDeepStudy = { open, close: restoreProgramme };
})();
