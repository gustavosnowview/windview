#!/usr/bin/env python3
"""Build + validate data/spots.json from spots_src.txt (stdlib only).

Usage:
  python3 build_spots.py            # build + validate, write data/spots.json
  python3 build_spots.py --marine   # also check ocean/lagoon coords with Open-Meteo Marine
"""
import json, os, sys, time, urllib.request, urllib.parse
from collections import Counter

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "spots_src.txt")
OUT = os.path.normpath(os.path.join(HERE, "..", "..", "data", "spots.json"))

COUNTRIES = {
    "BR": "Brazil", "VE": "Venezuela", "CO": "Colombia", "PE": "Peru", "CL": "Chile", "AR": "Argentina",
    "UY": "Uruguay", "EC": "Ecuador", "US": "United States", "CA": "Canada", "MX": "Mexico", "BZ": "Belize",
    "NI": "Nicaragua", "CR": "Costa Rica", "PA": "Panama", "DO": "Dominican Republic", "AW": "Aruba",
    "BQ": "Caribbean Netherlands", "TC": "Turks and Caicos Islands", "PR": "Puerto Rico", "BB": "Barbados",
    "AG": "Antigua and Barbuda", "LC": "Saint Lucia", "MQ": "Martinique", "VC": "Saint Vincent and the Grenadines",
    "CU": "Cuba", "ES": "Spain", "FR": "France", "IT": "Italy", "GR": "Greece", "PT": "Portugal",
    "NL": "Netherlands", "DE": "Germany", "DK": "Denmark", "PL": "Poland", "HR": "Croatia", "TR": "Turkey",
    "GB": "United Kingdom", "IE": "Ireland", "CH": "Switzerland", "AT": "Austria", "CY": "Cyprus",
    "ME": "Montenegro", "SE": "Sweden", "ZA": "South Africa", "MA": "Morocco", "EG": "Egypt", "TZ": "Tanzania",
    "KE": "Kenya", "MU": "Mauritius", "MG": "Madagascar", "CV": "Cape Verde", "MZ": "Mozambique",
    "SN": "Senegal", "TN": "Tunisia", "NA": "Namibia", "VN": "Vietnam", "PH": "Philippines", "LK": "Sri Lanka",
    "IN": "India", "TH": "Thailand", "ID": "Indonesia", "OM": "Oman", "AE": "United Arab Emirates",
    "QA": "Qatar", "IL": "Israel", "JO": "Jordan", "JP": "Japan", "CN": "China", "TW": "Taiwan",
    "AU": "Australia", "NZ": "New Zealand", "NC": "New Caledonia", "FJ": "Fiji", "PF": "French Polynesia",
}
CONTS = ["sul", "norte", "europa", "africa", "asia", "oceania"]
WATER = {"o": "ocean", "l": "lagoon", "k": "lake", "r": "river"}
SPORT = {"k": "kite", "w": "wind", "i": "wing"}
LEVEL = {"b": "beginner", "i": "intermediate", "a": "advanced"}
DIRS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"]


def months(spec):
    out = []
    for part in spec.split(","):
        a, b = (int(x) for x in part.split("-")) if "-" in part else (int(part),) * 2
        m = a
        while True:
            out.append(m)
            if m == b:
                break
            m = m % 12 + 1
    return out


def parse():
    spots = []
    for n, line in enumerate(open(SRC, encoding="utf-8"), 1):
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        f = line.split("|")
        if len(f) != 12:
            sys.exit(f"line {n}: expected 12 fields, got {len(f)}: {line}")
        sid, name, cc, area, cont, lat, lon, w, sp, dirs, season, lvl = f
        spots.append({
            "id": sid, "name": name, "cc": cc, "country": COUNTRIES.get(cc, "?"), "area": area,
            "cont": cont, "lat": round(float(lat), 4), "lon": round(float(lon), 4),
            "water": WATER.get(w, w), "sports": [SPORT.get(c, c) for c in sp],
            "dirs": dirs.split(), "season": months(season), "level": LEVEL.get(lvl, lvl),
        })
    return spots


def validate(spots):
    errs = []
    ids = Counter(s["id"] for s in spots)
    errs += [f"duplicate id {k}" for k, v in ids.items() if v > 1]
    for s in spots:
        p = s["id"]
        import re
        if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", p): errs.append(f"{p}: bad slug")
        if s["country"] == "?": errs.append(f"{p}: unknown cc {s['cc']}")
        if s["cont"] not in CONTS: errs.append(f"{p}: bad cont")
        if not (-90 <= s["lat"] <= 90 and -180 <= s["lon"] <= 180): errs.append(f"{p}: lat/lon range")
        if s["water"] not in WATER.values(): errs.append(f"{p}: bad water")
        if not s["sports"] or any(x not in SPORT.values() for x in s["sports"]) or len(set(s["sports"])) != len(s["sports"]):
            errs.append(f"{p}: bad sports")
        if not (1 <= len(s["dirs"]) <= 4) or any(d not in DIRS for d in s["dirs"]) or len(set(s["dirs"])) != len(s["dirs"]):
            errs.append(f"{p}: bad dirs {s['dirs']}")
        if not s["season"] or any(not (1 <= m <= 12) for m in s["season"]) or len(set(s["season"])) != len(s["season"]):
            errs.append(f"{p}: bad season")
        if s["level"] not in LEVEL.values(): errs.append(f"{p}: bad level")
        if not s["name"]: errs.append(f"{p}: empty name")
    return errs


def marine_check(spots):
    pts = [s for s in spots if s["water"] in ("ocean", "lagoon")]
    nulls = []
    for i in range(0, len(pts), 50):
        batch = pts[i:i + 50]
        q = urllib.parse.urlencode({
            "latitude": ",".join(str(s["lat"]) for s in batch),
            "longitude": ",".join(str(s["lon"]) for s in batch),
            "current": "wave_height",
        })
        url = "https://marine-api.open-meteo.com/v1/marine?" + q
        req = urllib.request.Request(url, headers={"User-Agent": "windview-spot-pipeline/1.0"})
        with urllib.request.urlopen(req, timeout=60) as r:
            data = json.load(r)
        if isinstance(data, dict):
            data = [data]
        for s, d in zip(batch, data):
            wh = (d.get("current") or {}).get("wave_height")
            if wh is None:
                nulls.append(s)
        if i + 50 < len(pts):
            time.sleep(5)
    print(f"marine: checked {len(pts)} ocean/lagoon spots")
    for s in nulls:
        print(f"  NULL {s['water']:6} {s['id']:32} {s['lat']},{s['lon']}")
    print(f"marine: ocean nulls={sum(s['water']=='ocean' for s in nulls)} lagoon nulls={sum(s['water']=='lagoon' for s in nulls)}")


def main():
    spots = parse()
    errs = validate(spots)
    if errs:
        print("\n".join(errs)); sys.exit(1)
    order = {c: i for i, c in enumerate(CONTS)}
    spots.sort(key=lambda s: (order[s["cont"]], s["country"]))  # stable: keeps source order within a country
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as f:
        f.write("[\n" + ",\n".join(json.dumps(s, ensure_ascii=False, separators=(",", ":")) for s in spots) + "\n]\n")
    print(f"wrote {len(spots)} spots -> {OUT}")
    print("per continent:", dict(Counter(s["cont"] for s in spots)))
    print("top countries:", Counter(s["country"] for s in spots).most_common(12))
    if "--marine" in sys.argv:
        marine_check(spots)


if __name__ == "__main__":
    main()
