#!/usr/bin/env python3
"""Restore the 15 Matthew Henry chapters absent from the pinned HelloAO offline snapshot.

The source packs remain pinned and hash-verified. Only the known missing chapters are
supplemented from the original 1708 CCEL transcription, then the normal build checks
all 66 books and 1,189 chapters.
"""
import gzip
import hashlib
import html.parser
import json
import pathlib
import re
import sys
import time
import urllib.request

SOURCE_ROOT = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "pwa-source")
PACK_DIR = SOURCE_ROOT / "offline-library" / "commentaries" / "matthew-henry"
BASE = "https://ccel.org/ccel/henry/"
CHAPTERS = {
    "2SA": {
        23: "mhc2/mhc2.iiSam.xxiv.html",
        24: "mhc2/mhc2.iiSam.xxv.html",
    },
    "JON": {
        2: "mhc4/mhc4.Jonah.iii.html",
        3: "mhc4/mhc4.Jonah.iv.html",
        4: "mhc4/mhc4.Jonah.v.html",
    },
    "MAT": {
        19: "mhc5/mhc5.Matt.xx.html",
        20: "mhc5/mhc5.Matt.xxi.html",
        21: "mhc5/mhc5.Matt.xxii.html",
        22: "mhc5/mhc5.Matt.xxiii.html",
        23: "mhc5/mhc5.Matt.xxiv.html",
        24: "mhc5/mhc5.Matt.xxv.html",
        25: "mhc5/mhc5.Matt.xxvi.html",
        26: "mhc5/mhc5.Matt.xxvii.html",
        27: "mhc5/mhc5.Matt.xxviii.html",
        28: "mhc5/mhc5.Matt.xxix.html",
    },
}
SOURCE_SHA256 = {
    "mhc2/mhc2.iiSam.xxiv.html": "b3dae5a7fcff2ffa30785726775a3541a718e6bade71d7766661628c1b058330",
    "mhc2/mhc2.iiSam.xxv.html": "3e4be71642d2f90303daf9c080e756ff92b16d8d7f80413e6936d7acf6aeb9f1",
    "mhc4/mhc4.Jonah.iii.html": "4cba27dd5fe917156a114ee3e6bd6c8db7c40e0265d6910c97245e3e6fdc9aeb",
    "mhc4/mhc4.Jonah.iv.html": "cefb6914a7521a1cfbe50240105178dca836bf907088780ba832c98f6ab8c1aa",
    "mhc4/mhc4.Jonah.v.html": "2f0d9f12fa341ca8e7a0a1b476760c409a8dc3895aa80c6f8e2287a2c2f5c12c",
    "mhc5/mhc5.Matt.xx.html": "4e9d411cfac5cbba8d7ebc48a81678b80d15352071122110f6002cc42e661a85",
    "mhc5/mhc5.Matt.xxi.html": "735a4c0605ba78ad269a6424ad3c495d6a750c8403d06199e4c88f17e3526241",
    "mhc5/mhc5.Matt.xxii.html": "c0e78a031baf57cab689dd550bf546428e496d87e7206548062c0d62268b4f8f",
    "mhc5/mhc5.Matt.xxiii.html": "5b2700cc9f327af53a8e879bb687108b1e0534a391ea24374a4aaec219d730c5",
    "mhc5/mhc5.Matt.xxiv.html": "f63e9da3312f8ca36c6f9915eafcde6f28433ea2eb53f1ccf3e17c145c44a778",
    "mhc5/mhc5.Matt.xxv.html": "2ae6c66eef891d9a743e8699ba498fc2e78fd3c6dbe2170abdb2fc3e219186bd",
    "mhc5/mhc5.Matt.xxvi.html": "a2171ac545b7eb2a5cbb50fbc9747eefa9021e0ef6ecac71d2df3346ad1587f9",
    "mhc5/mhc5.Matt.xxvii.html": "37d21bff0a2d1e42991dae3966aa884a09aa8dc59cb3355b2ebd68a889fd2141",
    "mhc5/mhc5.Matt.xxviii.html": "5f5a828899bacc39fd491bf1fabf9ff30629daad986e4b2c922468f673f64c4a",
    "mhc5/mhc5.Matt.xxix.html": "aefc2d7ef405cdf030fbaf6b9a02b717459e790534d3b2258303970b056c2ea8",
}
EXPECTED_MISSING = {
    "2SA": set(range(23, 25)),
    "JON": set(range(2, 5)),
    "MAT": set(range(19, 29)),
}

class BlockParser(html.parser.HTMLParser):
    BLOCK_TAGS = {"h1", "h2", "h3", "h4", "h5", "h6", "p", "blockquote"}
    SKIP_TAGS = {"script", "style", "nav", "header", "footer"}

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.blocks = []
        self.tag = None
        self.parts = []
        self.skip_depth = 0

    def handle_starttag(self, tag, attrs):
        if tag in self.SKIP_TAGS:
            self.skip_depth += 1
        if not self.skip_depth and tag in self.BLOCK_TAGS:
            if self.tag:
                self.finish()
            self.tag = tag
            self.parts = []

    def handle_endtag(self, tag):
        if self.tag == tag:
            self.finish()
        if tag in self.SKIP_TAGS and self.skip_depth:
            self.skip_depth -= 1

    def handle_data(self, data):
        if self.tag and not self.skip_depth:
            value = " ".join(data.split())
            if value:
                self.parts.append(value)

    def finish(self):
        value = " ".join(self.parts).strip()
        if value:
            self.blocks.append((self.tag, value))
        self.tag = None
        self.parts = []

def fetch_html(url):
    request = urllib.request.Request(url, headers={"User-Agent": "DailyWord365-offline-library-builder/1.0"})
    with urllib.request.urlopen(request, timeout=60) as response:
        return response.read()

def parse_chapter(book, chapter_number, relative_url):
    url = BASE + relative_url
    raw = fetch_html(url)
    parser = BlockParser()
    parser.feed(raw.decode("utf-8", errors="replace"))
    # Hash the meaningful parsed source blocks, not volatile page wrappers,
    # rotating tokens, timestamps, or other transport-level HTML decoration.
    canonical_source = json.dumps(parser.blocks, ensure_ascii=False, separators=(",", ":"))
    digest = hashlib.sha256(canonical_source.encode("utf-8")).hexdigest()
    expected = SOURCE_SHA256.get(relative_url)
    print(f"CCEL_CONTENT_SHA256 {relative_url} {digest}", flush=True)
    if expected is None:
        raise RuntimeError(f"CCEL source content is not pinned: {relative_url}")
    if digest != expected:
        raise RuntimeError(f"CCEL source content hash mismatch for {url}: expected {expected}, received {digest}")
    entries = []
    introduction = []
    heading = ""
    section_parts = []
    section_verse = None

    def finish_section():
        nonlocal heading, section_parts, section_verse
        if section_verse is not None and section_parts:
            body = " ".join(section_parts).strip()
            if heading:
                body = heading + "\n" + body
            entries.append({"type": "verse", "number": section_verse, "content": body})
        heading, section_parts, section_verse = "", [], None

    for tag, value in parser.blocks:
        if tag in ("h4", "h5", "h6"):
            finish_section()
            heading = value
        elif tag in ("h1", "h2", "h3"):
            if section_verse is None and not entries:
                introduction.append(value)
            else:
                section_parts.append(value)
        elif tag == "p":
            match = re.match(r"^(\d{1,2})\s+(.+)$", value)
            if section_verse is None and match:
                section_verse = int(match.group(1))
                section_parts.append(value)
            elif section_verse is None:
                introduction.append(value)
            else:
                section_parts.append(value)
        elif tag == "blockquote" and section_verse is not None:
            section_parts.append(value)
    finish_section()

    if len(entries) < 2:
        raise RuntimeError(f"{book} {chapter_number}: CCEL parser found only {len(entries)} commentary sections at {url}")
    verse_numbers = [int(item["number"]) for item in entries]
    if any(number < 1 or number > 99 for number in verse_numbers):
        raise RuntimeError(f"{book} {chapter_number}: invalid commentary anchor in {url}")
    if any(b <= a for a, b in zip(verse_numbers, verse_numbers[1:])):
        raise RuntimeError(f"{book} {chapter_number}: commentary anchors are not strictly increasing in {url}")
    return {
        "chapter": {
            "introduction": " ".join(introduction).strip(),
            "content": entries,
        },
        "source": "CCEL, Matthew Henry's Commentary on the Whole Bible (1708), original unabridged text",
        "sourceUrl": url,
    }

def load_pack(path):
    with gzip.open(path, "rt", encoding="utf-8") as stream:
        value = json.load(stream)
    if not isinstance(value, dict):
        raise RuntimeError(f"{path} is not a chapter map")
    return value

def write_pack(path, value):
    with gzip.open(path, "wt", encoding="utf-8", compresslevel=9) as stream:
        json.dump(value, stream, ensure_ascii=False, separators=(",", ":"))

def main():
    expected_urls = {relative_url for chapters in CHAPTERS.values() for relative_url in chapters.values()}
    if set(SOURCE_SHA256) != expected_urls:
        missing = sorted(expected_urls - set(SOURCE_SHA256))
        extra = sorted(set(SOURCE_SHA256) - expected_urls)
        raise RuntimeError(f"CCEL source lock inventory mismatch; missing={missing}, extra={extra}")
    if not PACK_DIR.is_dir():
        raise RuntimeError(f"Matthew Henry pack directory not found: {PACK_DIR}")
    for book, expected in EXPECTED_MISSING.items():
        path = PACK_DIR / (book + ".json.gz")
        pack = load_pack(path)
        missing = {number for number in expected if str(number) not in pack or not pack[str(number)].get("chapter")}
        if missing != expected:
            raise RuntimeError(f"{book}: expected exactly the known missing chapters {sorted(expected)}, found {sorted(missing)}")
        unexpected = [number for number in pack if not number.isdigit()]
        if unexpected:
            raise RuntimeError(f"{book}: invalid chapter keys {unexpected}")
        for number, relative_url in CHAPTERS[book].items():
            url = BASE + relative_url
            print(f"Restoring Matthew Henry {book} {number} from {url}", flush=True)
            pack[str(number)] = parse_chapter(book, number, relative_url)
            time.sleep(0.2)
        write_pack(path, pack)
        print(f"Matthew Henry {book}: restored {len(expected)} chapters.", flush=True)
    print("Matthew Henry CCEL supplementation complete: 15 chapters restored across 3 books.", flush=True)

if __name__ == "__main__":
    main()
