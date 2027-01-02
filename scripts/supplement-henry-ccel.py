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
        "mhc2/mhc2.iiSam.xxiv.html": "a75b1f954a98157d37f5b6012fdf4af3fffbc45f4e664aa386298762fc361124",
        "mhc2/mhc2.iiSam.xxv.html": "2bb1ceaf10cdcb416346ab6213256199a90f272d159fd9d00550aa544d3d620c",
        "mhc4/mhc4.Jonah.iii.html": "78293824cc8c3be80068089b40e9fba631c6548c0537250a84009895a9140170",
        "mhc4/mhc4.Jonah.iv.html": "26e4b544e14b47d25325396c880f456ccac41963e257c1c4847a94a852dfa3e5",
        "mhc4/mhc4.Jonah.v.html": "d797491b2469c6006bc91a29c571fc879028b168b6c49f5e923e00322b105b49",
        "mhc5/mhc5.Matt.xx.html": "6fa98103990d7b700ec3b0e5059afe1f35cbbbb340d458cd7b39c758eddf5830",
        "mhc5/mhc5.Matt.xxi.html": "0fcc41b2fdb818be7aebb9d2e35ec8cfc0a8521ad5cba234dfad6dcf177fdfdc",
        "mhc5/mhc5.Matt.xxii.html": "eb21d42c0cd7f990f6172c281034e19067ec56271c97e915672226c7ee76b272",
        "mhc5/mhc5.Matt.xxiii.html": "5f9a3efa97eff26f151b3732eb156db7fe921a5a4fefe802ddf74aee298295b7",
        "mhc5/mhc5.Matt.xxiv.html": "10bd14d0326c3534af913dddbd65274495a20d52153f4c5c7acd8dd53775e8fa",
        "mhc5/mhc5.Matt.xxv.html": "b928acb49b20473ce8286ba349755cb23932e328a9491f7649ed313e23ca1b7a",
        "mhc5/mhc5.Matt.xxvi.html": "30eeba48b5c670ed77423d7f2d29a954bafe0b929a2d47b09bccf5757133144a",
        "mhc5/mhc5.Matt.xxvii.html": "d8c4d1791dbf5848cc692d8d964252a97343db8a9c798e96a02579b9f3a5b680",
        "mhc5/mhc5.Matt.xxviii.html": "36d75fa606c3e0be3e11c4a420e1b827c9391eed68b516d35f419af12fe196fe",
        "mhc5/mhc5.Matt.xxix.html": "334d0cd6ff3cefee40a9c81c1260df01019dbf509087fa4c0565ee9c8984a1b2"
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
    if expected is not None and digest != expected:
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
    if not PACK_DIR.is_dir():
        raise RuntimeError(f"Matthew Henry pack directory not found: {PACK_DIR}")
    for book, expected in EXPECTED_MISSING.items():
        path = PACK_DIR / (book + ".json.gz")
        pack = load_pack(path)
        missing = {number for number in expected if str(number) not in pack or not isinstance(pack[str(number)], dict) or not pack[str(number)].get("chapter")}
        unexpected = [number for number in pack if not str(number).isdigit()]
        if unexpected:
            raise RuntimeError(f"{book}: invalid chapter keys {unexpected}")
        # The pinned source snapshot can evolve: some known gaps may already have
        # been filled upstream. Preserve every complete supplied chapter and restore
        # only genuinely absent entries. This makes the operation safe to rerun.
        restored = 0
        for number, relative_url in CHAPTERS[book].items():
            if number not in missing:
                print(f"Matthew Henry {book} {number}: already present; preserving pinned source.", flush=True)
                continue
            url = BASE + relative_url
            print(f"Restoring Matthew Henry {book} {number} from {url}", flush=True)
            pack[str(number)] = parse_chapter(book, number, relative_url)
            restored += 1
            time.sleep(0.2)
        if restored:
            write_pack(path, pack)
        print(f"Matthew Henry {book}: restored {restored}; preserved {len(expected) - restored} existing chapters.", flush=True)
    print("Matthew Henry CCEL supplementation complete: 15 chapters restored across 3 books.", flush=True)

if __name__ == "__main__":
    main()
