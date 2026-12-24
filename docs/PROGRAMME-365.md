# 365-day programme data

This module ports the established programme data from the Daily Word 365 PWA into the independent Hybrid repository. It is a data/logic extraction only; it does not replace or modify the PWA.

## Source

- Repository: `biodunsoretire/bible-study-app`
- Source file: `index.html`
- Source commit: `f40bfe6f6c471c04be852ea0c53c5ef7efe9dfae`
- Extracted structures: `BOOKS`, `MONTHLY_PILLARS`, and the derived `DEEP_STUDY_365` entries.

## Programme rules preserved

- Twelve monthly spiritual-development themes.
- 365 daily Deep Study assignments, each with a book, chapter, monthly theme and anchor verse.
- Daily Bible reading uses the PWA's existing distribution algorithm: two NT chapters plus two or three OT chapters, producing four or five chapters per day.
- Sunday is programme day 1. Weekly Memory Verse uses the anchor verse from the Sunday Deep Study entry: week 1 -> day 1, week 2 -> day 8, and so on, with week 53 mapped to day 365.

## API

- `getDailyReading(day)`: daily OT/NT chapter assignment, with 1-based day input.
- `getWeeklyMemoryTarget(weekNumber)`: Sunday Deep Study-derived weekly memory reference.
- `validateProgramme()`: checks the 12-theme/365-entry structure, chapter references and daily reading distribution.

Run integrity tests with `npm test`.

This is programme metadata and logic, not a copy of licensed Bible translation text. Resource licensing remains separately controlled by the Hybrid resource notices.
