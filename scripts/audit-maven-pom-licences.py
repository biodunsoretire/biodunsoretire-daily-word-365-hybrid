#!/usr/bin/env python3
"""Resolve Maven POM licence declarations for generated Gradle dependency reports."""
import concurrent.futures, json, re, urllib.request, urllib.error
from pathlib import Path
from xml.etree import ElementTree as ET

ROOT = Path("dependency-audit")
FILES = {
    "android-runtime": ROOT / "android-debug-runtime-dependencies.txt",
    "android-compile": ROOT / "android-debug-compile-dependencies.txt",
    "gradle-build": ROOT / "root-build-environment.txt",
}
COORD = re.compile(r"([A-Za-z0-9_.-]+):([A-Za-z0-9_.-]+):([A-Za-z0-9_.+_-]+)")
REPOS = [
    "https://dl.google.com/dl/android/maven2/",
    "https://repo.maven.apache.org/maven2/",
    "https://plugins.gradle.org/m2/",
]
def coordinates(path):
    found = set()
    for line in path.read_text(errors="replace").splitlines():
        if "+---" not in line and "\\---" not in line:
            continue
        # Gradle may print requested -> selected. Audit the selected version.
        part = re.split(r"(?:\\+---|\\\\---)\\s+", line)[-1].strip()\n        if "->" in part:\n            part = part.split("->")[-1].strip()\n        part = part.split()[0]
        m = COORD.search(part)
        if m:
            found.add(tuple(m.groups()))
    return found

def inspect(item):
    group, artifact, version = item
    rel = group.replace(".", "/") + "/" + artifact + "/" + version + "/" + artifact + "-" + version + ".pom"
    for base in REPOS:
        try:
            req = urllib.request.Request(base + rel, headers={"User-Agent": "DW365-licence-audit/1.0"})
            with urllib.request.urlopen(req, timeout=18) as response:
                xml = response.read()
            root = ET.fromstring(xml)
            licenses = []
            for node in root.findall(".//{*}licenses/{*}license"):
                licenses.append({
                    "name": (node.findtext("{*}name") or "").strip() or None,
                    "url": (node.findtext("{*}url") or "").strip() or None,
                    "distribution": (node.findtext("{*}distribution") or "").strip() or None,
                })
            return {"coordinate": ":".join(item), "pom_found": True, "licenses": licenses, "pom_repository": base}
        except (urllib.error.URLError, TimeoutError, ET.ParseError, OSError):
            continue
    return {"coordinate": ":".join(item), "pom_found": False, "licenses": [], "pom_repository": None}

all_items = {}
for label, path in FILES.items():
    for item in coordinates(path):
        all_items.setdefault(item, set()).add(label)
with concurrent.futures.ThreadPoolExecutor(max_workers=12) as pool:
    results = list(pool.map(inspect, sorted(all_items)))
for row in results:
    row["graphs"] = sorted(all_items[tuple(row["coordinate"].split(":"))])
(ROOT / "maven-pom-licences.json").write_text(json.dumps(results, indent=2) + "\\n")
summary = {
    "coordinates_checked": len(results),
    "pom_found": sum(x["pom_found"] for x in results),
    "with_declared_license": sum(bool(x["licenses"]) for x in results),
    "missing_pom": [x["coordinate"] for x in results if not x["pom_found"]],
    "pom_without_license": [x["coordinate"] for x in results if x["pom_found"] and not x["licenses"]],
}
(ROOT / "maven-pom-licence-summary.json").write_text(json.dumps(summary, indent=2) + "\\n")
print(json.dumps(summary, indent=2))
