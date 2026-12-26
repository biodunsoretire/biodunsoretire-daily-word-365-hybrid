import test from "node:test";
import assert from "node:assert/strict";
import { getGospelPlaylist, getGospelPlaylistBookIds, getGospelChapterIndex, isGospelPlaylistAvailable } from "./gospel-playlists.mjs";

test("all four Gospel books map to their supplied YouTube playlists", () => {
  assert.deepEqual(getGospelPlaylistBookIds(), ["MAT", "MRK", "LUK", "JHN"]);
  assert.equal(getGospelPlaylist("MAT").playlistId, "PLEKoT8obyuCKWpHQhiMgcSfTag_9kIvCd");
  assert.equal(getGospelPlaylist("MRK").playlistId, "PLEKoT8obyuCLYCt23nTDsbDmRo-3DB0Gg");
  assert.equal(getGospelPlaylist("LUK").playlistId, "PLfhAqVsMC79U");
  assert.equal(getGospelPlaylist("JHN").playlistId, "PLEKoT8obyuCKXu5pdwIKifZqNopySdX8S");
});

test("playlist helper provides privacy-enhanced embed and direct YouTube links", () => {
  const playlist = getGospelPlaylist("MRK");
  assert.equal(playlist.youtubeUrl, "https://www.youtube.com/playlist?list=PLEKoT8obyuCLYCt23nTDsbDmRo-3DB0Gg");
  assert.equal(playlist.embedUrl, "https://www.youtube-nocookie.com/embed/videoseries?list=PLEKoT8obyuCLYCt23nTDsbDmRo-3DB0Gg");
  assert.equal(playlist.language, "yo");
  assert.equal(playlist.companionTranslation, "OYCB");
  assert.equal(playlist.resourceType, "audio");
});

test("non-Gospel books do not expose a Gospel playlist", () => {
  assert.equal(getGospelPlaylist("GEN"), null);
  assert.equal(getGospelPlaylist("ACT"), null);
  assert.equal(getGospelPlaylist(""), null);
});

test("Yoruba Gospel audio is offered only with OYCB selected", () => {
  for (const bookId of ["MAT", "MRK", "LUK", "JHN"]) {
    assert.equal(isGospelPlaylistAvailable(bookId, "OYCB"), true);
    assert.equal(isGospelPlaylistAvailable(bookId, "KJV"), false);
  }
  assert.equal(isGospelPlaylistAvailable("GEN", "OYCB"), false);
});

test("Bible chapter numbers map to matching zero-based YouTube playlist items", () => {
  assert.equal(getGospelChapterIndex(1), 0);
  assert.equal(getGospelChapterIndex(2), 1);
  assert.equal(getGospelChapterIndex(5), 4);
  assert.equal(getGospelChapterIndex(28), 27);
  assert.equal(getGospelChapterIndex(0), 0);
});
