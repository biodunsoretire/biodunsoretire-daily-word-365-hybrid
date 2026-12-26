(function(root) {
  "use strict";

  // Pure grouping layer: verse records remain individually addressable while
  // their text is laid out as real Bible paragraphs.
  function groupBibleVerses(rows) {
    const blocks = [];
    let paragraph = null;
    for (const verse of rows || []) {
      if (verse && verse.sectionHeading) {
        paragraph = null;
        blocks.push({ type: "heading", text: String(verse.sectionHeading) });
      }
      if (!verse || verse.verse === undefined) continue;
      if (!paragraph || verse.paragraphStart) {
        paragraph = { type: "paragraph", verses: [] };
        blocks.push(paragraph);
      }
      paragraph.verses.push(verse);
    }
    return blocks;
  }

  function renderChapter(host, rows, renderVerse) {
    const fragment = document.createDocumentFragment();
    for (const block of groupBibleVerses(rows)) {
      if (block.type === "heading") {
        const heading = document.createElement("h3");
        heading.className = "verse-heading";
        heading.textContent = block.text;
        fragment.append(heading);
        continue;
      }
      const paragraph = document.createElement("p");
      paragraph.className = "bible-text-paragraph";
      for (const verse of block.verses) {
        const node = renderVerse(verse);
        paragraph.append(node);
      }
      fragment.append(paragraph);
    }
    host.replaceChildren(fragment);
  }

  root.DW365BibleReaderRenderer = Object.freeze({ groupBibleVerses, renderChapter });
})(typeof window !== "undefined" ? window : globalThis);
