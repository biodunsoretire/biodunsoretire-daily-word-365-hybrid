#!/usr/bin/env python3
"""Verify generated web assets against their exact APK payloads.

Capacitor/Android packaging may transparently decompress pre-gzipped web
assets: a www file ending in .gz can be stored in the APK under the path
without .gz and with its decompressed bytes. Both representations are checked.
"""
from pathlib import Path
import gzip
import sys
import zipfile

if len(sys.argv) != 2:
    raise SystemExit("Usage: verify-apk-web-assets.py <apk-path>")

apk_path = Path(sys.argv[1])
web_root = Path("www")
if not apk_path.is_file() or not web_root.is_dir():
    raise SystemExit("APK or www build directory is missing")

with zipfile.ZipFile(apk_path) as apk:
    members = set(apk.namelist())
    checked = 0
    for source in sorted(p for p in web_root.rglob("*") if p.is_file()):
        relative = source.relative_to(web_root).as_posix()
        member = "assets/public/" + relative
        payload = source.read_bytes()

        if member not in members and source.suffix == ".gz":
            unpacked_member = member[:-3]
            if unpacked_member in members:
                member = unpacked_member
                try:
                    payload = gzip.decompress(payload)
                except OSError as exc:
                    raise SystemExit(f"Invalid gzip web asset {relative}: {exc}") from exc

        if member not in members:
            raise SystemExit(f"APK is missing generated web asset: {member}")
        if payload != apk.read(member):
            raise SystemExit(f"APK web asset differs from build output: {relative} -> {member}")
        checked += 1

print(f"PASS: {checked} generated web assets match APK payloads exactly (including Capacitor gzip normalization).")
