"""Counts what is in the dataset, so that no number in the README or in its pictures is typed by hand.

  py -3.13 -B facts.py        prints the counts and writes data/facts.json, data/points.json and data/facts-run.txt

data/facts.json    every number the README, the tiles and the film show
data/points.json   every place on the map: [latitude, longitude, facilities there, country], for the globe and the flat map
data/facts-run.txt what this script printed; one tile shows it as it is
data/sql-run.txt   two questions put to datacenters.db and what it answered; one tile shows them as they are

Needs pycountry (to tell a country's name from a postcode in the country column) and, for two of the thirteen files,
openpyxl (Excel) and pyarrow (Parquet). A file whose reader is missing is listed as "not counted".
"""
import collections
import csv
import io
import json
import re
import sqlite3
import sys
from pathlib import Path

import pycountry

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
DATA = HERE / "data"

# Names of real countries that the ISO list spells another way. Everything else in the column that is not an ISO name
# (postcodes, street names, blanks) is counted as "no country named".
ALSO = {
    "Russia": "RU", "Россия": "RU", "Canadá": "CA", "Turkey": "TR", "Turquía": "TR", "México": "MX", "Países Bajos": "NL",
    "Nederland": "NL", "Niederlande": "NL", "España": "ES", "Japón": "JP", "Tailandia": "TH", "Bélgica": "BE", "België": "BE",
    "Malasia": "MY", "Grecia": "GR", "Republic of Korea": "KR", "România": "RO", "Rumanía": "RO", "Norge": "NO",
    "Noorwegen": "NO", "Sudáfrica": "ZA", "Finlandia": "FI", "Suomi": "FI", "Sverige": "SE", "Svizzera": "CH",
    "Democratic Republic of the Congo": "CD", "Polska": "PL", "Taiwán": "TW", "Swaziland": "SZ", "香港": "HK", "Việt Nam": "VN",
    "Ivory Coast": "CI", "Macedonia": "MK", "The Gambia": "GM", "São Tomé and Príncipe": "ST", "Cape Verde": "CV",
    "Moldávia": "MD", "Danmark": "DK", "Myanmar (Burma)": "MM", "България": "BG", "La Réunion": "RE", "Duitsland": "DE",
    "Chipre": "CY", "República Dominicana": "DO",
}
STARTS = {"Taiwan ": "TW", "Taiwán ": "TW", "Singapore ": "SG"}          # "Taiwan 114": a country with a postcode after it

FILES = [  # file, what GitHub calls the format, what it is good for
    ("datacenters.csv", "CSV", "Excel, Google Sheets, pandas"),
    ("datacenters.xlsx", "Excel", "Bold headers, columns sized to fit"),
    ("datacenters.json", "JSON", "The full record, with the coordinates"),
    ("datacenters.geojson", "GeoJSON", "QGIS, Mapbox, ArcGIS, Leaflet"),
    ("datacenters.kml", "KML", "Google Earth, Google Maps"),
    ("datacenters.tsv", "TSV", "Tab-separated, for scripts"),
    ("datacenters.xml", "XML", "Structured markup"),
    ("datacenters.db", "SQLite", "Ask it in SQL, no server needed"),
    ("datacenters.parquet", "Parquet", "Columns, for analytics"),
    ("datacenters.sql", "SQL", "CREATE TABLE and INSERT statements"),
    ("datacenters.yaml", "YAML", "Structured, easy to read"),
    ("datacenters-table.md", "Markdown", "The whole list, readable on GitHub"),
    ("datacenters_raw.json", "JSON (raw)", "Everything collected, before duplicates were removed"),
]


def iso(name):
    name = (name or "").strip()
    if name in ALSO:
        return ALSO[name]
    for start, code in STARTS.items():
        if name.startswith(start):
            return code
    try:
        return pycountry.countries.lookup(name).alpha_2 if name and name != "Unknown" else None
    except LookupError:
        return None


def records(file):
    """How many facilities a file holds, counted in that file's own way."""
    p, text = ROOT / file, lambda: (ROOT / file).read_text(encoding="utf-8")
    if file.endswith((".csv", ".tsv")):
        return sum(1 for _ in csv.reader(io.StringIO(text()), delimiter="\t" if file.endswith(".tsv") else ",")) - 1
    if file.endswith(".geojson"):
        return len(json.loads(text())["features"])
    if file.endswith(".json"):
        return len(json.loads(text()))
    if file.endswith(".kml"):
        return text().count("<Placemark")
    if file.endswith(".db"):
        with sqlite3.connect(p) as db:
            return db.execute("select count(*) from datacenters").fetchone()[0]
    if file.endswith(".sql"):
        return len(re.findall(r"^INSERT INTO", text(), re.M))
    if file.endswith(".md"):
        return sum(1 for line in text().splitlines() if line.startswith("|")) - 2
    if file.endswith(".xml"):
        return len(re.findall(r"<(datacenter|facility|record|item|row)[ >]", text()))
    if file.endswith(".yaml"):
        return len(re.findall(r"^- ", text(), re.M))
    try:
        if file.endswith(".xlsx"):
            import openpyxl
            return openpyxl.load_workbook(p, read_only=True).active.max_row - 1
        if file.endswith(".parquet"):
            import pyarrow.parquet as pq
            return pq.ParquetFile(p).metadata.num_rows
    except ImportError:
        return None


def main():
    rows = json.loads((ROOT / "datacenters.json").read_text(encoding="utf-8"))
    raw = json.loads((ROOT / "datacenters_raw.json").read_text(encoding="utf-8"))
    named = collections.Counter(r["country"] for r in rows)
    by_iso, unnamed = collections.Counter(), 0
    for name, n in named.items():
        code = iso(name)
        if code:
            by_iso[code] += n
        else:
            unnamed += n
    country = lambda code: {"US": "United States", "GB": "United Kingdom", "NL": "Netherlands", "RU": "Russia", "KR": "South Korea",
                            "TW": "Taiwan", "HK": "Hong Kong"}.get(code) or pycountry.countries.get(alpha_2=code).name
    operators = collections.Counter(r["company"] for r in rows if (r.get("company") or "").strip() not in ("", "Unknown"))
    located = [r for r in rows if r.get("city_coords")]
    at = lambda r: (float(r["city_coords"][0]), float(r["city_coords"][1]))      # 409 of them are written as text
    places = collections.Counter(at(r) for r in located)
    city_at, land_at = {}, {}
    for r in located:
        city_at.setdefault(at(r), collections.Counter())[(r["city"], r["country"])] += 1
        land_at.setdefault(at(r), collections.Counter())[iso(r["country"]) or ""] += 1
    status = collections.Counter(r["status"] for r in rows if r.get("status"))
    power = [r["capacity_mw"] for r in rows if r.get("capacity_mw") not in (None, "")]

    facts = {
        "facilities": len(rows), "raw": len(raw), "duplicates_removed": len(raw) - len(rows),
        "operators": len(operators), "countries": len(by_iso), "country_spellings": len(named), "no_country_named": unnamed,
        "located": len(located), "places": len(places), "located_share": round(100 * len(located) / len(rows), 1),
        "status": dict(status.most_common()), "with_power": len(power),
        "filled": dict(collections.Counter(k for r in rows for k, v in r.items() if v not in (None, "", [])).most_common()),
        "top_countries": [[country(c), n] for c, n in by_iso.most_common(15)],
        "top_operators": operators.most_common(12),
        "top_places": [{"lat": la, "lon": lo, "n": n, "city": city_at[(la, lo)].most_common(1)[0][0][0],
                        "country": city_at[(la, lo)].most_common(1)[0][0][1]} for (la, lo), n in places.most_common(40)],
        "files": [{"file": f, "format": fmt, "for": use, "bytes": (ROOT / f).stat().st_size, "records": records(f)} for f, fmt, use in FILES],
    }
    DATA.mkdir(exist_ok=True)
    (DATA / "facts.json").write_text(json.dumps(facts, ensure_ascii=False, indent=1) + "\n", encoding="utf-8", newline="\n")
    points = [[la, lo, n, land_at[(la, lo)].most_common(1)[0][0]] for (la, lo), n in sorted(places.items())]
    (DATA / "points.json").write_text(json.dumps(points, separators=(",", ":")) + "\n", encoding="utf-8", newline="\n")
    facts["country_names"] = {c: country(c) for c in sorted({p[3] for p in points if p[3]})}
    (DATA / "facts.json").write_text(json.dumps(facts, ensure_ascii=False, indent=1) + "\n", encoding="utf-8", newline="\n")

    asked = io.StringIO()
    with sqlite3.connect(ROOT / "datacenters.db") as db:
        for sql in ("SELECT company, COUNT(*) AS sites FROM datacenters\nWHERE country = 'Germany'\nGROUP BY company ORDER BY sites DESC LIMIT 6;",
                    "SELECT country, COUNT(*) AS sites FROM datacenters\nWHERE company = 'Equinix'\nGROUP BY country ORDER BY sites DESC LIMIT 6;"):
            print("sqlite> " + sql.replace("\n", "\n   ...> "), file=asked)
            for name, n in db.execute(sql):
                print(f"{name:<34}{n:>5}", file=asked)
            print(file=asked)
    (DATA / "sql-run.txt").write_text(asked.getvalue(), encoding="utf-8", newline="\n")

    out = io.StringIO()
    say = lambda *a: print(*a, file=out)
    say(f"{facts['facilities']:>7,}  data centers, after {facts['duplicates_removed']:,} duplicates were removed from {facts['raw']:,} collected")
    say(f"{facts['operators']:>7,}  operators")
    say(f"{facts['countries']:>7,}  countries and territories, written {facts['country_spellings']} different ways")
    say(f"{facts['located']:>7,}  with a place on the map ({facts['located_share']}%), at {facts['places']:,} different points")
    say(f"{facts['no_country_named']:>7,}  with no country named")
    say()
    widest = max(n for _, n in facts["top_countries"])
    for name, n in facts["top_countries"][:10]:
        say(f"  {name:<16}{'#' * max(1, round(34 * n / widest)):<35}{n:>6,}")
    say()
    for f in facts["files"]:
        count = "not counted" if f["records"] is None else f"{f['records']:,}"
        say(f"  {f['file']:<22}{f['format']:<12}{f['bytes'] / 1e6:>5.1f} MB{count:>9}")
    text = out.getvalue()
    (DATA / "facts-run.txt").write_text(text, encoding="utf-8", newline="\n")
    sys.stdout.reconfigure(encoding="utf-8")
    print(text, end="")


if __name__ == "__main__":
    main()
