// New isolated reader renderer. Each verse remains an independent DOM node so
// audio focus, selection, search, highlights and verse navigation keep working
// even when several verses are displayed in one paragraph.

export function groupBibleVerses(rows = []) {
  const blocks = [];
  let paragraph = null;
  const flush = () => { paragraph = null; };
  for (const verse of rows) {
    if (!verse || verse.verse === undefined || verse.verse === null) continue;
    if (verse.sectionHeading) {
      flush();
      blocks.push({ type:"heading", text:String(verse.sectionHeading), source:String(verse.headingSource || "") });
    }
    if (!paragraph || verse.paragraphStart === true) {
      paragraph = { type:"paragraph", verses:[] };
      blocks.push(paragraph);
    }
    paragraph.verses.push(verse);
  }
  return blocks;
}

export function renderChapter(host, rows, renderVerse, layout = "verse") {
  if (!host || typeof renderVerse !== "function") throw new TypeError("A host element and verse renderer are required.");
  const fragment = document.createDocumentFragment();
  const blocks = groupBibleVerses(rows);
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
    }
    fragment.append(container);
  }
  host.replaceChildren(fragment);
}
