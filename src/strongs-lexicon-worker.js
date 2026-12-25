"use strict";
let entriesByTopicPromise = null;
function normalizeTopic(value) {
  return String(value || "").toUpperCase().replace(/^([HG])0+(?=\d)/, "$1");
}
function loadEntries() {
  if (!entriesByTopicPromise) {
    entriesByTopicPromise = fetch("./offline-library/lexicon/strongs.json")
      .then(response => {
        if (!response.ok) throw new Error("Offline Strong's lexicon could not be opened (" + response.status + ").");
        return response.json();
      })
      .then(entries => {
        if (!Array.isArray(entries) || entries.length < 14000) {
          throw new Error("The bundled Strong's lexicon is incomplete.");
        }
        const index = new Map();
        for (const entry of entries) {
          if (!entry || !entry.topic) continue;
          index.set(normalizeTopic(entry.topic), entry);
        }
        if (!index.size) throw new Error("The bundled Strong's lexicon contains no searchable entries.");
        return index;
      })
      .catch(error => {
        entriesByTopicPromise = null;
        throw error;
      });
  }
  return entriesByTopicPromise;
}
self.onmessage = async event => {
  const { id, code } = event.data || {};
  try {
    const index = await loadEntries();
    const wanted = normalizeTopic(code);
    self.postMessage({ id, entry: index.get(wanted) || null });
  } catch (error) {
    self.postMessage({ id, error: error && error.message ? error.message : "Strong's lexicon lookup failed." });
  }
};
