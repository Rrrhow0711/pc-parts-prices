#!/usr/bin/env python3
"""Add (or replace) one day's prices in data/prices.json.

Usage:
  python3 scripts/add_day.py today.json

today.json lists, for each part, the lowest price found for each brand:
  {
    "date": "2026-12-12",
    "prices": {
      "ddr5-16gb": {
        "brands": [
          {"brand": "Kingston", "product": "Kingston FURY Beast DDR5-5600 16GB", "price": 8290, "shop": "PChome"},
          {"brand": "ADATA",    "product": "ADATA DDR5-5600 16GB",               "price": 7884, "shop": "PChome"}
        ]
      },
      ...
    }
  }

For each part the script works out:
  avg     - average of the brand prices (rounded), shown first on the page
  price   - the lowest brand price, with its product and shop
  brands  - the list, cheapest first

A part with no brands found that day can be left out. Running it twice for
the same date replaces that date's entry, so a rerun never makes duplicates.
The old single-price form {"price": ..., "product": ..., "shop": ...} is still
accepted and is stored as a one-brand list.
"""
import json
import re
import sys
from pathlib import Path

DATA = Path(__file__).resolve().parent.parent / "data" / "prices.json"


def clean_entry(pid: str, entry: dict) -> dict:
    raw = entry.get("brands")
    if raw is None and "price" in entry:  # old single-price form
        raw = [{"brand": entry.get("brand", ""), "product": entry.get("product", ""),
                "price": entry["price"], "shop": entry.get("shop", "")}]
    if not isinstance(raw, list) or not raw:
        sys.exit(f"{pid}: give a non-empty 'brands' list")
    brands = []
    for b in raw:
        price = b.get("price")
        if not isinstance(price, (int, float)) or price <= 0:
            sys.exit(f"{pid}: bad price {price!r} for brand {b.get('brand')!r}")
        brands.append({
            "brand": str(b.get("brand", ""))[:40],
            "product": str(b.get("product", ""))[:120],
            "price": int(round(price)),
            "shop": str(b.get("shop", ""))[:40],
        })
    brands.sort(key=lambda b: b["price"])
    low = brands[0]
    return {
        "avg": int(round(sum(b["price"] for b in brands) / len(brands))),
        "price": low["price"],
        "product": low["product"],
        "shop": low["shop"],
        "brands": brands,
    }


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
        clean[pid] = clean_entry(pid, entry)
    if not clean:
        sys.exit("no prices given")

    days = [d for d in db["days"] if d["date"] != date]
    days.append({"date": date, "prices": clean})
    days.sort(key=lambda d: d["date"])
    db["days"] = days
    DATA.write_text(json.dumps(db, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    for pid, e in clean.items():
        print(f"{pid}: avg {e['avg']} over {len(e['brands'])} brands, lowest {e['price']} ({e['shop']})")
    print(f"saved {date}: {len(clean)} parts, {len(days)} days total")
    return 0


if __name__ == "__main__":
    sys.exit(main())
