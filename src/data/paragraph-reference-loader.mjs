// Loads the generated, structure-only BSB paragraph reference map.
// The map is created from the PWA's bundled BSB metadata during Android builds.
let cachedMapPromise = null;

export function loadBsbParagraphMap(fetchImpl = globalThis.fetch, path = "./data/generated/bsb-paragraph-map.json") {
  if (typeof fetchImpl !== "function") return Promise.reject(new TypeError("A fetch implementation is required."));
  if (!cachedMapPromise) {
    cachedMapPromise = fetchImpl(path).then(async response => {
      if (!response || !response.ok) throw new Error("BSB paragraph map could not be loaded.");
      const map = await response.json();
      if (map?.schemaVersion !== 1 || map?.referenceEdition !== "BSB" || !map.books || typeof map.books !== "object") {
        throw new Error("BSB paragraph map has an unsupported or invalid structure.");
      }
      return map;
    }).catch(error => {
      cachedMapPromise = null;
      throw error;
    });
  }
  return cachedMapPromise;
}

export function resetBsbParagraphMapCacheForTests() {
  cachedMapPromise = null;
}
