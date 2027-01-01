#!/usr/bin/env python3
"""Verify every generated web asset is packaged byte-for-byte in the APK."""
from pathlib import Path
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
        if member not in members:
            raise SystemExit(f"APK is missing generated web asset: {member}")
        if source.read_bytes() != apk.read(member):
            raise SystemExit(f"APK web asset differs from build output: {member}")
        checked += 1

print(f"PASS: {checked} generated web assets match APK bytes exactly.")
