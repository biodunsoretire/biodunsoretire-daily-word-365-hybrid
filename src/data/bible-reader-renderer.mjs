import { resolveParagraphLayout, getBsbParagraphReferenceRows } from "./paragraph-layout.mjs";

// New isolated reader renderer. Each verse remains an independent DOM node so
// audio focus, selection, search, highlights and verse navigation keep working
// even when several verses are displayed in one paragraph.

export function inspectParagraphCoverage(rows = []) {
  const verses = rows.filter(verse => verse && verse.verse !== undefined && verse.verse !== null);
  const starts = verses.filter(verse => verse.paragraphStart === true).length;
  const midChapterStarts = verses.filter((verse,index) => index > 0 && verse.paragraphStart === true).length;
  // A marker on verse 1 is only the chapter's opening, not evidence that
  // the source contains paragraph boundaries within the chapter.
  return { verseCount:verses.length, paragraphStartCount:starts, midChapterStarts, hasMarkers:midChapterStarts > 0, coverage:verses.length ? midChapterStarts / verses.length : 0 };
}

export function groupBibleVerses(rows = [], layout = "paragraph", options = {}) {
  const blocks = [];
  let paragraph = null;
  const flush = () => { paragraph = null; };
  const referenceRows = options.referenceRows || (options.referenceMap && options.targetContext
    ? getBsbParagraphReferenceRows(options.referenceMap, options.targetContext.book, options.targetContext.chapter, rows)
    : []);
  const resolved = layout === "paragraph" && referenceRows.length
    ? resolveParagraphLayout(rows, referenceRows, { allowReferenceLayout:true, referenceEdition:options.referenceEdition || options.referenceMap?.referenceEdition || "BSB", targetContext:options.targetContext, referenceContext:options.referenceContext || options.targetContext })
    : { rows, source:"source-or-verse-data" };
  const displayRows = resolved.rows;
  const coverage = inspectParagraphCoverage(displayRows);
  for (const verse of displayRows) {
    if (!verse || verse.verse === undefined || verse.verse === null) continue;
    if (verse.sectionHeading) {
      flush();
      blocks.push({ type:"heading", text:String(verse.sectionHeading), source:String(verse.headingSource || "") });
    }
    // Missing paragraph metadata must never turn a whole chapter into one
    // wall of text. In paragraph mode we conservatively fall back to
    // verse-separated blocks until the source data is repaired.
    const startNew = layout !== "paragraph" || !coverage.hasMarkers || !paragraph || verse.paragraphStart === true;
    if (startNew) {
      paragraph = { type:"paragraph", verses:[] };
      blocks.push(paragraph);
    }
    paragraph.verses.push(verse);
  }
  return blocks;
}

export function renderChapter(host, rows, renderVerse, layout = "verse", options = {}) {
  if (!host || typeof renderVerse !== "function") throw new TypeError("A host element and verse renderer are required.");
  const fragment = document.createDocumentFragment();
  const blocks = groupBibleVerses(rows, layout, options);
  for (const block of blocks) {
    if (block.type === "heading") {
      const heading = document.createElement("h3");
      heading.className = "bible-section-heading";
      heading.textContent = block.text;
      fragment.append(heading);
      if (block.source) {
        const source = document.createElement("small");
        source.className = "bible-heading-source";
        source.textContent = block.source;
        fragment.append(source);
      }
      continue;
    }
    const container = document.createElement(layout === "paragraph" ? "p" : "div");
    container.className = layout === "paragraph" ? "bible-text-paragraph" : "bible-verse-block";
    for (const verse of block.verses) {
      const node = renderVerse(verse);
      if (!(node instanceof Node)) throw new TypeError("renderVerse must return a DOM node.");
      container.append(node);
      if (layout === "paragraph") container.append(document.createTextNode(" "));
    }
    fragment.append(container);
  }
  host.replaceChildren(fragment);
}
