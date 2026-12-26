// Chapter-by-chapter YouTube playlists supplied for the four Gospel books.
// Playlist playback remains hosted by YouTube; no video/audio is downloaded or bundled.
const GOSPEL_PLAYLISTS = Object.freeze({
  MAT: Object.freeze({ book: "Matthew", playlistId: "PLEKoT8obyuCKWpHQhiMgcSfTag_9kIvCd" }),
  MRK: Object.freeze({ book: "Mark", playlistId: "PLEKoT8obyuCLYCt23nTDsbDmRo-3DB0Gg" }),
  LUK: Object.freeze({ book: "Luke", playlistId: "PLfhAqVsMC79U" }),
  JHN: Object.freeze({ book: "John", playlistId: "PLEKoT8obyuCKXu5pdwIKifZqNopySdX8S" })
});

export function getGospelPlaylist(bookId) {
  const item = GOSPEL_PLAYLISTS[String(bookId || "").trim().toUpperCase()];
  if (!item) return null;
  return {
    ...item,
    language: "yo",
    companionTranslation: "OYCB",
    resourceType: "audio",
    youtubeUrl: "https://www.youtube.com/playlist?list=" + item.playlistId,
    embedUrl: "https://www.youtube-nocookie.com/embed/videoseries?list=" + item.playlistId
  };
}

export function getGospelPlaylistBookIds() {
  return Object.keys(GOSPEL_PLAYLISTS);
}

// YouTube's IFrame Player API uses a zero-based playlist index.
// Every supplied Gospel playlist starts with an overview video at index 0;
// Bible chapter N therefore maps to playlist index N.
export function getGospelChapterIndex(chapterNo) {
  return Math.max(1, Math.floor(Number(chapterNo) || 1));
}

export function isGospelPlaylistAvailable(bookId, translationId) {
  const playlist = getGospelPlaylist(bookId);
  return Boolean(playlist && translationId === playlist.companionTranslation);
}
