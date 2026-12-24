// Daily Word 365 translation inventory ported from the PWA catalogue.
// Rights are tracked per edition. "verify" entries must not be redistributed
// until the exact source and licence have been checked; API access is not
// treated as a right to bundle or sublicense copyrighted text.

export const TRANSLATIONS = Object.freeze([
  { id:"KJV", name:"King James Version", language:"en", scope:"full-bible", delivery:"offline", licence:"public-domain", attribution:"King James Version; public-domain source edition.", paragraphData:"source-markers" },
  { id:"KJVLITE", name:"King James Version Lite", language:"en", scope:"full-bible", delivery:"derived", licence:"public-domain-derived", attribution:"Derived from the public-domain King James Version; Strong's markers removed.", paragraphData:"inherit-kjv" },
  { id:"YOR", name:"Bíbélì Mímọ́", language:"yo", scope:"full-bible", delivery:"pwa-offline-only", licence:"verify", attribution:"Exact edition and redistribution terms require confirmation.", paragraphData:"audit-required" },
  { id:"OYCB", name:"Open Yoruba Contemporary Bible", language:"yo", scope:"full-bible", delivery:"chapter-cache", licence:"CC-BY-SA-4.0", attribution:"Biblica® Open Yoruba Contemporary Bible™. Used under CC BY-SA 4.0; retain attribution and ShareAlike notices.", paragraphData:"source-markers" },
  { id:"NLT", name:"New Living Translation", language:"en", scope:"full-bible", delivery:"api-cache", licence:"api-bible-account", attribution:"Copyright and publisher attribution must be supplied from the active API.Bible edition record.", paragraphData:"provider-data" },
  { id:"AMP", name:"Amplified Bible", language:"en", scope:"full-bible", delivery:"api-cache", licence:"api-bible-account", attribution:"Copyright and publisher attribution must be supplied from the active API.Bible edition record.", paragraphData:"provider-data" },
  { id:"MSG", name:"The Message", language:"en", scope:"full-bible", delivery:"api-cache", licence:"api-bible-account", attribution:"Copyright and publisher attribution must be supplied from the active API.Bible edition record.", paragraphData:"provider-data" },
  { id:"BSB", name:"Berean Standard Bible", language:"en", scope:"full-bible", delivery:"offline", licence:"public-domain", attribution:"Berean Standard Bible; dedicated to the public domain on 30 April 2023.", paragraphData:"source-markers" },
  { id:"WEY", name:"Weymouth New Testament in Modern Speech", language:"en", scope:"new-testament", delivery:"offline", licence:"public-domain", attribution:"Weymouth New Testament; public-domain source edition.", paragraphData:"source-markers" },
  { id:"LXX", name:"Swete Septuagint", language:"grc", scope:"old-testament", delivery:"offline", licence:"CC-BY-SA-4.0", attribution:"Swete Septuagint text; retain source attribution and ShareAlike terms.", paragraphData:"source-markers" },
  { id:"IBO", name:"Open Igbo Contemporary Bible", language:"ig", scope:"full-bible", delivery:"offline", licence:"CC-BY-SA-4.0", attribution:"Open Igbo Contemporary Bible; CC BY-SA 4.0.", paragraphData:"source-markers" },
  { id:"LSG", name:"Louis Segond 1910", language:"fr", scope:"full-bible", delivery:"offline", licence:"verify-edition-source", attribution:"Verify the exact digitised edition and source terms before redistribution.", paragraphData:"audit-required" },
  { id:"OST", name:"Ostervald", language:"fr", scope:"full-bible", delivery:"offline", licence:"verify-edition-source", attribution:"Verify the exact digitised edition and source terms before redistribution.", paragraphData:"audit-required" },
  { id:"BLI", name:"Bíblia Livre", language:"pt", scope:"full-bible", delivery:"offline", licence:"verify-edition-source", attribution:"Verify the exact release and licence notice before redistribution.", paragraphData:"audit-required" },
  { id:"HAU", name:"Open Hausa Contemporary Bible", language:"ha", scope:"full-bible", delivery:"offline", licence:"CC-BY-SA-4.0", attribution:"Biblica Open Hausa Contemporary Bible (2020); CC BY-SA 4.0.", paragraphData:"source-markers" },
  { id:"HEB", name:"Westminster Leningrad Codex", language:"hbo", scope:"old-testament", delivery:"offline", licence:"public-domain-source", attribution:"Westminster Leningrad Codex; confirm the selected transcription's source notice.", paragraphData:"source-markers" },
  { id:"GRK", name:"SBL Greek New Testament", language:"grc", scope:"new-testament", delivery:"offline", licence:"CC-BY-4.0", attribution:"SBL Greek New Testament; retain Society of Biblical Literature and Logos attribution.", paragraphData:"source-markers" },
  { id:"LAT", name:"Clementine Vulgate", language:"la", scope:"full-bible", delivery:"offline", licence:"public-domain", attribution:"Clementine Vulgate; public-domain historical edition.", paragraphData:"source-markers" },
  { id:"LXXEXT", name:"Expanded Greek Septuagint collection", language:"grc", scope:"additional-books", delivery:"offline", licence:"mixed-CC-BY-SA-4.0", attribution:"Swete / First1KGreek transcription; preserve source-specific notices and verify each included book.", paragraphData:"source-markers" }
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
  return !!item && ["public-domain","public-domain-derived","public-domain-source","CC-BY-4.0","CC-BY-SA-4.0","mixed-CC-BY-SA-4.0"].includes(item.licence);
}
