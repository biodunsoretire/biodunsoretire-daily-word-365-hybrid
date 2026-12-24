// Daily Word 365 translation inventory ported from the PWA catalogue.
// Rights are tracked per edition. "verify" entries must not be redistributed
// until the exact source and licence have been checked; API access is not
// treated as a right to bundle or sublicense copyrighted text.

export const TRANSLATIONS = Object.freeze([
  { id:"KJV", name:"King James Version", language:"en", scope:"full-bible", delivery:"offline", licence:"public-domain", attribution:"King James Version; public-domain source edition.", paragraphData:"source-markers", paragraphAudit:{"midChapterStarts":10819,"chaptersWithMultipleStarts":941,"chaptersWithoutMarkers":0} },
  { id:"KJVLITE", name:"King James Version Lite", language:"en", scope:"full-bible", delivery:"derived", licence:"public-domain-derived", attribution:"Derived from the public-domain King James Version; Strong's markers removed.", paragraphData:"source-markers", paragraphAudit:{"midChapterStarts":10819,"chaptersWithMultipleStarts":941,"chaptersWithoutMarkers":0} },
  { id:"YOR", name:"Bíbélì Mímọ́", language:"yo", scope:"full-bible", delivery:"pwa-offline-only", licence:"verify", attribution:"Exact edition and redistribution terms require confirmation.", paragraphData:"no-usable-paragraph-markers", paragraphAudit:{"midChapterStarts":0,"chaptersWithMultipleStarts":0,"chaptersWithoutMarkers":0} },
  { id:"OYCB", name:"Open Yoruba Contemporary Bible", language:"yo", scope:"full-bible", delivery:"chapter-cache", licence:"CC-BY-SA-4.0", attribution:"Biblica® Open Yoruba Contemporary Bible™. Used under CC BY-SA 4.0; retain attribution and ShareAlike notices.", paragraphData:"source-markers", paragraphAudit:{"midChapterStarts":16644,"chaptersWithMultipleStarts":1185,"chaptersWithoutMarkers":0} },
  { id:"NLT", name:"New Living Translation", language:"en", scope:"full-bible", delivery:"api-cache", licence:"api-bible-account", attribution:"Copyright and publisher attribution must be supplied from the active API.Bible edition record.", paragraphData:"provider-data", paragraphAudit:{"midChapterStarts":null,"chaptersWithMultipleStarts":null,"chaptersWithoutMarkers":null} },
  { id:"AMP", name:"Amplified Bible", language:"en", scope:"full-bible", delivery:"api-cache", licence:"api-bible-account", attribution:"Copyright and publisher attribution must be supplied from the active API.Bible edition record.", paragraphData:"provider-data", paragraphAudit:{"midChapterStarts":null,"chaptersWithMultipleStarts":null,"chaptersWithoutMarkers":null} },
  { id:"MSG", name:"The Message", language:"en", scope:"full-bible", delivery:"api-cache", licence:"api-bible-account", attribution:"Copyright and publisher attribution must be supplied from the active API.Bible edition record.", paragraphData:"provider-data", paragraphAudit:{"midChapterStarts":null,"chaptersWithMultipleStarts":null,"chaptersWithoutMarkers":null} },
  { id:"BSB", name:"Berean Standard Bible", language:"en", scope:"full-bible", delivery:"offline", licence:"public-domain", attribution:"Berean Standard Bible; dedicated to the public domain on 30 April 2023.", paragraphData:"source-markers", paragraphAudit:{"midChapterStarts":10819,"chaptersWithMultipleStarts":941,"chaptersWithoutMarkers":0} },
  { id:"WEY", name:"Weymouth New Testament in Modern Speech", language:"en", scope:"new-testament", delivery:"offline", licence:"verify-edition-source", attribution:"Verify the exact digitised Weymouth edition and source terms before redistribution.", paragraphData:"no-usable-paragraph-markers", paragraphAudit:{"midChapterStarts":0,"chaptersWithMultipleStarts":0,"chaptersWithoutMarkers":260} },
  { id:"LXX", name:"Swete Septuagint", language:"grc", scope:"old-testament", delivery:"offline", licence:"verify-edition-source", attribution:"Verify the exact Swete transcription and redistribution terms before bundling.", paragraphData:"source-markers-partial", paragraphAudit:{"midChapterStarts":23,"chaptersWithMultipleStarts":10,"chaptersWithoutMarkers":915} },
  { id:"IBO", name:"Open Igbo Contemporary Bible", language:"ig", scope:"full-bible", delivery:"offline", licence:"verify-edition-source", attribution:"Verify the exact Open Igbo release and source licence before redistribution.", paragraphData:"source-markers", paragraphAudit:{"midChapterStarts":16658,"chaptersWithMultipleStarts":1185,"chaptersWithoutMarkers":0} },
  { id:"LSG", name:"Louis Segond 1910", language:"fr", scope:"full-bible", delivery:"offline", licence:"verify-edition-source", attribution:"Verify the exact digitised edition and source terms before redistribution.", paragraphData:"source-markers", paragraphAudit:{"midChapterStarts":9942,"chaptersWithMultipleStarts":1066,"chaptersWithoutMarkers":0} },
  { id:"OST", name:"Ostervald", language:"fr", scope:"full-bible", delivery:"offline", licence:"verify-edition-source", attribution:"Verify the exact digitised edition and source terms before redistribution.", paragraphData:"no-usable-paragraph-markers", paragraphAudit:{"midChapterStarts":0,"chaptersWithMultipleStarts":0,"chaptersWithoutMarkers":0} },
  { id:"BLI", name:"Bíblia Livre", language:"pt", scope:"full-bible", delivery:"offline", licence:"verify-edition-source", attribution:"Verify the exact release and licence notice before redistribution.", paragraphData:"no-usable-paragraph-markers", paragraphAudit:{"midChapterStarts":0,"chaptersWithMultipleStarts":0,"chaptersWithoutMarkers":0} },
  { id:"HAU", name:"Open Hausa Contemporary Bible", language:"ha", scope:"full-bible", delivery:"offline", licence:"verify-edition-source", attribution:"Verify the exact Open Hausa release and source licence before redistribution.", paragraphData:"source-markers", paragraphAudit:{"midChapterStarts":16658,"chaptersWithMultipleStarts":1185,"chaptersWithoutMarkers":0} },
  { id:"HEB", name:"Westminster Leningrad Codex", language:"hbo", scope:"old-testament", delivery:"offline", licence:"verify-edition-source", attribution:"Verify the selected Westminster Leningrad Codex transcription and source notice before redistribution.", paragraphData:"no-usable-paragraph-markers", paragraphAudit:{"midChapterStarts":0,"chaptersWithMultipleStarts":0,"chaptersWithoutMarkers":1} },
  { id:"GRK", name:"SBL Greek New Testament", language:"grc", scope:"new-testament", delivery:"offline", licence:"verify-edition-source", attribution:"Verify the exact SBLGNT files and required attribution/licence before redistribution.", paragraphData:"source-markers", paragraphAudit:{"midChapterStarts":1056,"chaptersWithMultipleStarts":219,"chaptersWithoutMarkers":0} },
  { id:"LAT", name:"Clementine Vulgate", language:"la", scope:"full-bible", delivery:"offline", licence:"verify-edition-source", attribution:"Verify the exact Clementine Vulgate transcription and source terms before redistribution.", paragraphData:"source-markers", paragraphAudit:{"midChapterStarts":2377,"chaptersWithMultipleStarts":150,"chaptersWithoutMarkers":0} },
  { id:"LXXEXT", name:"Expanded Greek Septuagint collection", language:"grc", scope:"additional-books", delivery:"offline", licence:"verify-mixed-sources", attribution:"Swete / First1KGreek collection; verify each included book and transcription before redistribution.", paragraphData:"no-usable-paragraph-markers", paragraphAudit:{"midChapterStarts":0,"chaptersWithMultipleStarts":0,"chaptersWithoutMarkers":227} }
]);

export const API_BIBLE_IDS = Object.freeze({
  NLT: "d6e14a625393b4da-01",
  AMP: "a81b73293d3080c9-01",
  MSG: "6f11a7de016f942e-01"
});

export const TRANSLATION_POLICY = Object.freeze({
  apiCacheRefreshRecommendedDays: 14,
  apiCacheMaximumDays: 30,
  copyrightedApiAudio: "Do not enable TTS/background audio without written rights-holder permission.",
  fullTextRedistribution: "Do not bundle or redistribute API translations unless the active publisher/API licence expressly permits it."
});

export function getTranslation(id) {
  return TRANSLATIONS.find(item => item.id === String(id).toUpperCase()) || null;
}

export function isClearedForOfflineDistribution(id) {
  const item = getTranslation(id);
  return !!item && ["public-domain","public-domain-derived","CC-BY-4.0","CC-BY-SA-4.0"].includes(item.licence);
}
