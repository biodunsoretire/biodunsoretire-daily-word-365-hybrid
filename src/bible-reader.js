(() => {
  "use strict";
  const chapterSelect = document.getElementById("bible-chapter");
  const versesHost = document.getElementById("bible-verses");
  const status = document.getElementById("bible-reader-status");
  const previous = document.getElementById("bible-previous");
  const next = document.getElementById("bible-next");
  if (!chapterSelect || !versesHost || !status) return;

  const totalChapters = 50;
  let genesisPack = null;
  let activeChapter = 1;

  for (let chapter = 1; chapter <= totalChapters; chapter += 1) {
    const option = document.createElement("option");
    option.value = String(chapter);
    option.textContent = String(chapter);
    chapterSelect.append(option);
  }

  function cleanKjvText(value, footnotesReviewed) {
    let source = String(value || "");
    if (!footnotesReviewed) {
      source = source.replace(/<(?:RF|FI|FR|FO)\b[^>]*>[\s\S]*?<\/(?:RF|FI|FR|FO)>/gi, " ");
      source = source.replace(/([.!?])\s+([^.!?]*?:\s*(?:Heb\.|Or\b|Chald\.|Gr\.)[\s\S]*)$/i, "$1");
    }
    source = source
      .replace(/<S\b[^>]*>[\s\S]*?<\/S>/gi, " ")
      .replace(/\[\[STRONG:[HG]\d+\]\]/gi, " ");
    const holder = document.createElement("div");
    holder.innerHTML = source;
    return (holder.textContent || holder.innerText || "")
      .replace(/\s+/g, " ")
      .replace(/\s+([,.;:!?])/g, "$1")
      .trim();
  }

  async function loadGenesis() {
    if (genesisPack) return genesisPack;
    status.textContent = "Loading the bundled Genesis data…";
    const response = await fetch("./offline-library/bible/KJV/GEN.json.gz");
    if (!response.ok) throw new Error("The Genesis offline data could not be opened (" + response.status + ").");
    if (typeof DecompressionStream !== "function") throw new Error("This Android WebView does not support the required gzip decompression.");
    const stream = response.body.pipeThrough(new DecompressionStream("gzip"));
    genesisPack = await new Response(stream).json();
    if (!genesisPack || !Array.isArray(genesisPack["1"])) throw new Error("The Genesis data pack is incomplete or has an unexpected format.");
    return genesisPack;
  }

  function renderChapter(chapter) {
    const rows = genesisPack && genesisPack[String(chapter)];
    if (!Array.isArray(rows) || !rows.length) {
      status.textContent = "Genesis " + chapter + " is not available in this pilot pack.";
      versesHost.replaceChildren();
      return;
    }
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
      const text = document.createTextNode(cleanKjvText(verse.text, verse.footnotesReviewed === true));
      paragraph.append(number, text);
      fragment.append(paragraph);
    });
    versesHost.replaceChildren(fragment);
    status.textContent = "Genesis " + chapter + " · King James Version · available offline";
    previous.disabled = chapter <= 1;
    next.disabled = chapter >= totalChapters;
  }

  async function openChapter(chapter) {
    activeChapter = Math.max(1, Math.min(totalChapters, Number(chapter) || 1));
    chapterSelect.value = String(activeChapter);
    previous.disabled = activeChapter <= 1;
    next.disabled = activeChapter >= totalChapters;
    try {
      await loadGenesis();
      renderChapter(activeChapter);
    } catch (error) {
      versesHost.replaceChildren();
      status.textContent = error && error.message ? error.message : "The Bible chapter could not be loaded.";
    }
  }

  chapterSelect.addEventListener("change", () => openChapter(chapterSelect.value));
  previous.addEventListener("click", () => openChapter(activeChapter - 1));
  next.addEventListener("click", () => openChapter(activeChapter + 1));
  openChapter(1);
})();
