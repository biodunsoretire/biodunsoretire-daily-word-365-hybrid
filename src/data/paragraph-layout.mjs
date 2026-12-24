// Paragraph boundary resolver for the replacement Bible Reader.
// Source-edition markers always win. Where an edition has no internal markers
// for a chapter, an explicitly attributed reference-edition map may be used.
// This is reader formatting, not a claim about the target translator's layout.

export function resolveParagraphLayout(targetRows = [], referenceRows = [], options = {}) {
  const target = targetRows.filter(row => row && row.verse !== undefined && row.verse !== null);
  const reference = referenceRows.filter(row => row && row.verse !== undefined && row.verse !== null);
  const hasOwnInternalMarkers = target.some((row, index) => index > 0 && row.paragraphStart === true);
  const referenceStarts = new Set(reference.filter((row, index) => index > 0 && row.paragraphStart === true).map(row => Number(row.verse)));
  const hasReferenceMap = referenceStarts.size > 0;
  const contextMatches = !options.targetContext || !options.referenceContext || (
    options.targetContext.book === options.referenceContext.book &&
    Number(options.targetContext.chapter) === Number(options.referenceContext.chapter)
  );
  const useReference = !hasOwnInternalMarkers && options.allowReferenceLayout === true && hasReferenceMap && contextMatches;
  const source = hasOwnInternalMarkers ? "source-edition" : useReference ? "reference-edition" : "verse-fallback";
  const mapped = target.map((row, index) => {
    const ownStart = index > 0 && row.paragraphStart === true;
    const referenceStart = index > 0 && referenceStarts.has(Number(row.verse));
    return {
      ...row,
      paragraphStart: index > 0 && (hasOwnInternalMarkers ? ownStart : useReference && referenceStart),
      paragraphSource: index > 0 && (hasOwnInternalMarkers && ownStart ? "source-edition" : useReference && referenceStart ? "reference-edition" : "none")
    };
  });
  return Object.freeze({ rows: mapped, source, hasOwnInternalMarkers, hasReferenceMap, contextMatches, referenceEdition: useReference ? (options.referenceEdition || "reference edition") : null });
}
export function getBsbParagraphReferenceRows(map, book, chapter, targetRows = []) {
  const bookId = String(book || "").toUpperCase();
  const chapterId = String(Number(chapter));
  const starts = map?.books?.[bookId]?.[chapterId];
  if (!Array.isArray(starts)) return [];
  const boundaries = new Set(starts.map(Number).filter(Number.isInteger));
  return targetRows
    .filter(row => row && row.verse !== undefined && row.verse !== null)
    .map((row, index) => ({
      verse: Number(row.verse),
      paragraphStart: index > 0 && boundaries.has(Number(row.verse))
    }));
}
