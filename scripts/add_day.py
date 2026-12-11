#!/usr/bin/env python3
"""Add (or replace) one day's prices in data/prices.json.

Usage:
  python3 scripts/add_day.py today.json

today.json looks like:
  {
    "date": "2026-12-12",
    "prices": {
      "ddr5-16gb": {"price": 7800, "product": "ADATA DDR5 16GB", "shop": "PChome"},
      ...
    }
  }

Part ids must match the "parts" list in data/prices.json. A part that was not
found that day can be left out. Running it twice for the same date replaces
that date's entry, so a rerun never makes duplicates.
"""
import json
import re
import sys
from pathlib import Path

DATA = Path(__file__).resolve().parent.parent / "data" / "prices.json"


def main() -> int:
    if len(sys.argv) != 2:
        print(__doc__)
        return 2
    day = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    db = json.loads(DATA.read_text(encoding="utf-8"))

    date = day.get("date", "")
    if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", date):
        sys.exit(f"bad date: {date!r} (want YYYY-MM-DD)")
    known = {p["id"] for p in db["parts"]}
    clean = {}
    for pid, entry in (day.get("prices") or {}).items():
        if pid not in known:
            sys.exit(f"unknown part id: {pid!r}; known: {sorted(known)}")
        price = entry.get("price")
        if not isinstance(price, (int, float)) or price <= 0:
            sys.exit(f"bad price for {pid}: {price!r}")
        clean[pid] = {
            "price": int(round(price)),
            "product": str(entry.get("product", ""))[:120],
            "shop": str(entry.get("shop", ""))[:40],
        }
    if not clean:
        sys.exit("no prices given")

    days = [d for d in db["days"] if d["date"] != date]
    days.append({"date": date, "prices": clean})
    days.sort(key=lambda d: d["date"])
    db["days"] = days
    DATA.write_text(json.dumps(db, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"saved {date}: {len(clean)} parts, {len(days)} days total")
    return 0


if __name__ == "__main__":
    sys.exit(main())
