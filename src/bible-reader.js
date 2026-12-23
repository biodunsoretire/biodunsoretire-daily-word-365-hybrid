(() => {
  "use strict";
  const bookSelect = document.getElementById("bible-book");
  const chapterSelect = document.getElementById("bible-chapter");
  const versesHost = document.getElementById("bible-verses");
  const status = document.getElementById("bible-reader-status");
  const previous = document.getElementById("bible-previous");
  const next = document.getElementById("bible-next");
  if (!bookSelect || !chapterSelect || !versesHost || !status) return;

  const books = [
    { id: "GEN", name: "Genesis", chapters: 50 },
    { id: "EXO", name: "Exodus", chapters: 40 },
    { id: "LEV", name: "Leviticus", chapters: 27 },
    { id: "NUM", name: "Numbers", chapters: 36 },
    { id: "DEU", name: "Deuteronomy", chapters: 34 }
  ];
  const packs = new Map();
  let activeBook = books[0];
  let activeChapter = 1;

  books.forEach((book) => {
    const option = document.createElement("option");
    option.value = book.id;
    option.textContent = book.name;
    bookSelect.append(option);
  });

  function cleanKjvText(value, footnotesReviewed) {
    let source = String(value || "");
    if (!footnotesReviewed) {
      source = source.replace(/<(?:RF|FI|FR|FO)\b[^>]*>[\s\S]*?<\/(?:RF|FI|FR|FO)>/gi, " ");
      source = source.replace(/([.!?])\s+([^.!?]*?:\s*(?:Heb\.|Or\b|Chald\.|Gr\.)[\s\S]*)$/i, "$1");
    }
    source = source.replace(/<S\b[^>]*>[\s\S]*?<\/S>/gi, " ").replace(/\[\[STRONG:[HG]\d+\]\]/gi, " ");
    const holder = document.createElement("div");
    holder.innerHTML = source;
    return (holder.textContent || holder.innerText || "").replace(/\s+/g, " ").replace(/\s+([,.;:!?])/g, "$1").trim();
  }

  async function loadBook(book) {
    if (packs.has(book.id)) return packs.get(book.id);
    status.textContent = "Loading " + book.name + " from the offline library…";
    const response = await fetch("./offline-library/bible/KJV/" + book.id + ".json");
    if (!response.ok) throw new Error(book.name + " offline data could not be opened (" + response.status + ").");
    const pack = await response.json();
    if (!pack || !Array.isArray(pack["1"]) || !Array.isArray(pack[String(book.chapters)])) {
      throw new Error(book.name + " data pack is incomplete or has an unexpected format.");
    }
    packs.set(book.id, pack);
    return pack;
  }

  function renderChapter(book, chapter, pack) {
    const rows = pack[String(chapter)];
    if (!Array.isArray(rows) || !rows.length) throw new Error(book.name + " " + chapter + " is not available in this offline pack.");
    const fragment = document.createDocumentFragment();
    rows.slice().sort((a, b) => Number(a.verse) - Number(b.verse)).forEach((verse) => {
      if (verse.sectionHeading) {
        const heading = document.createElement("h3");
        heading.className = "verse-heading";
        heading.textContent = String(verse.sectionHeading);
        fragment.append(heading);
      }
      const paragraph = document.createElement("p");
      paragraph.className = "verse-row";
      if (verse.paragraphStart) paragraph.style.marginTop = "1.15em";
      const number = document.createElement("span");
      number.className = "verse-number";
      number.textContent = String(verse.verse);
      paragraph.append(number, document.createTextNode(cleanKjvText(verse.text, verse.footnotesReviewed === true)));
      fragment.append(paragraph);
    });
    versesHost.replaceChildren(fragment);
    status.textContent = book.name + " " + chapter + " · King James Version · available offline";
    previous.disabled = book.id === books[0].id && chapter === 1;
    next.disabled = book.id === books[books.length - 1].id && chapter === book.chapters;
  }

  async function openChapter(book, chapter) {
    activeBook = book;
    activeChapter = Math.max(1, Math.min(book.chapters, Number(chapter) || 1));
    bookSelect.value = book.id;
    chapterSelect.replaceChildren();
    for (let number = 1; number <= book.chapters; number += 1) {
      const option = document.createElement("option");
      option.value = String(number);
      option.textContent = String(number);
      chapterSelect.append(option);
    }
    chapterSelect.value = String(activeChapter);
    previous.disabled = book.id === books[0].id && activeChapter === 1;
    next.disabled = book.id === books[books.length - 1].id && activeChapter === book.chapters;
    try {
      const pack = await loadBook(book);
      renderChapter(book, activeChapter, pack);
    } catch (error) {
      versesHost.replaceChildren();
      status.textContent = error && error.message ? error.message : "The Bible chapter could not be loaded.";
    }
  }

  function moveChapter(delta) {
    const index = books.findIndex((book) => book.id === activeBook.id);
    let book = activeBook;
    let chapter = activeChapter + delta;
    if (chapter < 1 && index > 0) { book = books[index - 1]; chapter = book.chapters; }
    else if (chapter > book.chapters && index < books.length - 1) { book = books[index + 1]; chapter = 1; }
    else if (chapter < 1 || chapter > book.chapters) return;
    openChapter(book, chapter);
  }

  bookSelect.addEventListener("change", () => {
    const book = books.find((item) => item.id === bookSelect.value) || books[0];
    openChapter(book, 1);
  });
  chapterSelect.addEventListener("change", () => openChapter(activeBook, chapterSelect.value));
  previous.addEventListener("click", () => moveChapter(-1));
  next.addEventListener("click", () => moveChapter(1));
  openChapter(books[0], 1);
})();
