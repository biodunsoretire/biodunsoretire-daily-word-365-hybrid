"use strict";
let entriesPromise = null;
function loadEntries() {
  if (!entriesPromise) {
    entriesPromise = fetch("./offline-library/lexicon/strongs.json")
      .then(response => {
        if (!response.ok) throw new Error("Offline Strong's lexicon could not be opened (" + response.status + ").");
        return response.json();
      })
      .then(entries => {
        if (!Array.isArray(entries) || entries.length < 14000) throw new Error("The bundled Strong's lexicon is incomplete.");
        return entries;
      })
      .catch(error => { entriesPromise = null; throw error; });
  }
  return entriesPromise;
}
self.onmessage = async event => {
  const { id, code } = event.data || {};
  try {
    const entries = await loadEntries();
    const wanted = String(code || "").toUpperCase().replace(/^([HG])0+(?=\d)/, "$1");
    const entry = entries.find(item => {
      const topic = String(item && item.topic || "").toUpperCase();
      return topic === wanted || topic.replace(/^([HG])0+(?=\d)/, "$1") === wanted;
    });
    self.postMessage({ id, entry: entry || null });
  } catch (error) {
    self.postMessage({ id, error: error && error.message ? error.message : "Strong's lexicon lookup failed." });
  }
};
