import { BOOKS } from "./data/programme-365.mjs";

export function clampPassage(book, chapter, verse = 1, verseCount = 1) {
  const selectedBook = BOOKS.find(item => item[3] === book) || BOOKS[0];
  const maxChapter = selectedBook[2];
  const selectedChapter = Math.max(1, Math.min(maxChapter, Number(chapter) || 1));
  const maxVerse = Math.max(1, Number(verseCount) || 1);
  const selectedVerse = Math.max(1, Math.min(maxVerse, Number(verse) || 1));
  return { book:selectedBook[3], chapter:selectedChapter, verse:selectedVerse };
}

export function makeChapterOptions(book) {
  const selected = BOOKS.find(item => item[3] === book) || BOOKS[0];
  return Array.from({length:selected[2]}, (_,index) => index + 1);
}

export function makeVerseOptions(count) {
  return Array.from({length:Math.max(0,Number(count)||0)}, (_,index) => index + 1);
}
