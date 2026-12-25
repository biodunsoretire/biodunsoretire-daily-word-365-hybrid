#!/usr/bin/env python3
"""Build a page/line review index from the historical Yoruba Bible PDF.

This is a review aid, NOT a scripture importer. It preserves raw OCR strings
and source page locations. It does not infer book IDs, repair chapter/verse
numbers, normalise diacritics, or correct scripture text.

Requires Poppler's pdftotext executable.
"""
from __future__ import annotations

import argparse
import csv
import hashlib
import json
import re
import shutil
import subprocess
from pathlib import Path

CHAPTER = re.compile(
    r"^\s*(?:ORI|OEI|OR1|OEl|0RI)\s+([0-9]{1,3})\s*\.?\s*$",
    re.I,
)
VERSE = re.compile(r"^\s*([0-9]{1,3})[.)]?\s+(.+?)\s*$")


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("pdf", type=Path)
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args()

    pdf = args.pdf.resolve()
    out = args.out.resolve()
    if not pdf.is_file():
        raise SystemExit(f"PDF not found: {pdf}")
    if not shutil.which("pdftotext"):
        raise SystemExit("pdftotext (Poppler) is required")

    out.mkdir(parents=True, exist_ok=True)
    result = subprocess.run(
        ["pdftotext", "-raw", "-enc", "UTF-8", str(pdf), "-"],
        check=True,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
    )
    raw = result.stdout.decode("utf-8", errors="replace")
    pages = raw.split("\f")
    rows: list[dict[str, object]] = []
    chapter_candidates = verse_candidates = page_header_candidates = 0

    for page_number, page in enumerate(pages, start=1):
        if page_number < 10:  # Bible text begins at PDF page 10.
            continue
        nonempty_lines = [(n, line.strip()) for n, line in enumerate(page.splitlines(), start=1) if line.strip()]
        # Preserve the first four non-empty lines as page-header candidates.
        # Running heads often contain book/chapter ranges even when OCR fails
        # to recognise the in-text ORI heading. These remain unverified hints.
        for line_number, line in nonempty_lines[:4]:
            page_header_candidates += 1
            rows.append({
                "pdf_page": page_number,
                "line": line_number,
                "kind": "page-header-candidate",
                "chapter_candidate": "",
                "verse_candidate": "",
                "raw_text": line,
            })
        for line_number, raw_line in enumerate(page.splitlines(), start=1):
            line = raw_line.strip()
            if not line:
                continue
            chapter_match = CHAPTER.match(line)
            if chapter_match:
                chapter_candidates += 1
                rows.append({
                    "pdf_page": page_number,
                    "line": line_number,
                    "kind": "chapter-heading-candidate",
                    "chapter_candidate": int(chapter_match.group(1)),
                    "verse_candidate": "",
                    "raw_text": line,
                })
                continue
            verse_match = VERSE.match(line)
            if verse_match:
                verse_candidates += 1
                rows.append({
                    "pdf_page": page_number,
                    "line": line_number,
                    "kind": "verse-start-candidate",
                    "chapter_candidate": "",
                    "verse_candidate": int(verse_match.group(1)),
                    "raw_text": line,
                })

    csv_path = out / "crowther-review-index.csv"
    with csv_path.open("w", newline="", encoding="utf-8-sig") as handle:
        writer = csv.DictWriter(handle, fieldnames=[
            "pdf_page", "line", "kind", "chapter_candidate",
            "verse_candidate", "raw_text",
        ])
        writer.writeheader()
        writer.writerows(rows)

    raw_path = out / "crowther-source-raw.txt"
    raw_path.write_text(raw, encoding="utf-8")
    digest = hashlib.sha256()
    with pdf.open("rb") as source:
        for chunk in iter(lambda: source.read(1024 * 1024), b""):
            digest.update(chunk)

    report = {
        "source_file": pdf.name,
        "source_bytes": pdf.stat().st_size,
        "source_sha256": digest.hexdigest(),
        "pdf_pages_including_trailing_form_feed": len(pages),
        "scripture_starts_at_pdf_page": 10,
        "page_header_candidates": page_header_candidates,
        "chapter_heading_candidates": chapter_candidates,
        "verse_start_line_candidates": verse_candidates,
        "review_rows": len(rows),
        "csv": csv_path.name,
        "raw_text": raw_path.name,
        "warning": (
            "Raw OCR candidates only. No book mapping, chapter sequence repair, "
            "verse numbering correction, diacritic normalisation, or text correction "
            "has been performed. Human page-image review is mandatory."
        ),
    }
    (out / "audit.json").write_text(
        json.dumps(report, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(json.dumps(report, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
