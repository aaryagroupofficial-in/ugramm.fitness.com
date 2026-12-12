#!/usr/bin/env python3
"""
Replace the placeholder domain everywhere (canonical, Open Graph, JSON-LD,
sitemap, robots, llms.txt) with YOUR real domain.

    python3 set-domain.py https://www.yourdomain.com

Run it once, before you upload. Needs only Python 3 (no packages).
"""
import sys, pathlib
OLD = "https://www.ugrammfitness.com"
if len(sys.argv) != 2 or not sys.argv[1].startswith("http"):
    sys.exit("Usage: python3 set-domain.py https://www.yourdomain.com")
new = sys.argv[1].rstrip("/")
root = pathlib.Path(__file__).parent
n = 0
for f in ["index.html", "sitemap.xml", "robots.txt", "llms.txt"]:
    p = root / f
    s = p.read_text(encoding="utf-8")
    c = s.count(OLD)
    if c:
        p.write_text(s.replace(OLD, new), encoding="utf-8"); n += c
        print(f"{f}: {c} replaced")
print(f"Done. {n} total. Domain is now {new}")
