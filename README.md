<p align="center">
  <img src="docs/media/hero.webp" width="100%" alt="Global // Data Center Map: a globe of dark glass turns with a light at every place in the dataset, the Ringmast4r top hat sits on its north pole, and packets run along two orbits around it">
</p>

<p align="center"><b>RINGMAST4R</b>&nbsp;&nbsp;·&nbsp;&nbsp;18,110 DATA CENTERS&nbsp;&nbsp;·&nbsp;&nbsp;4,180 OPERATORS&nbsp;&nbsp;·&nbsp;&nbsp;152 COUNTRIES AND TERRITORIES&nbsp;&nbsp;·&nbsp;&nbsp;COUNTED ON DECEMBER 11, 2026</p>

<p align="center">
<a href="#-what_is_this"><img src="https://img.shields.io/badge/Data_centers-18%2C110-3B526D?style=for-the-badge&labelColor=000000" alt="18,110 data centers"></a>
<a href="#-the_numbers"><img src="https://img.shields.io/badge/Operators-4%2C180-3B526D?style=for-the-badge&labelColor=000000" alt="4,180 operators"></a>
<a href="#-downloads"><img src="https://img.shields.io/badge/Files-13%2C_in_12_formats-000000?style=for-the-badge&labelColor=000000" alt="13 files in 12 formats"></a>
<a href="#-the_map"><img src="https://img.shields.io/badge/On_the_map-6%2C131-000000?style=for-the-badge&labelColor=000000" alt="6,131 data centers have coordinates"></a>
<a href="LICENSE"><img src="https://img.shields.io/badge/Licence-Free_with_credit-000000?style=for-the-badge&labelColor=000000" alt="Free to use, with credit"></a>
<a href="https://data-center-map.com"><img src="https://img.shields.io/badge/Live_map-data--center--map.com-000000?style=for-the-badge&labelColor=000000" alt="The live map is at data-center-map.com"></a>
</p>

<br>

## `> what_is_this`

```text
you@atlas:~$ cat global-data-center-map.txt

  NAME:      Global // Data Center Map
  ALSO:      ATLAS, All The Locations of All Servers
  HOLDS:     18,110 data centers: name, operator, address, city, state, country
  MAPS:      6,131 of them have coordinates, at 3,701 places
  GIVES:     the same list as 13 files in 12 formats, from CSV to SQLite
  COSTS:     nothing. Credit it where you show it
  STATUS:    [ counted on December 11, 2026 ]
```

A list of the buildings the internet lives in: who runs each one and where it stands. It is free for research, articles, maps, tools and products, on one condition: say where the data came from. The interactive map is at [data-center-map.com](https://data-center-map.com).

`Dataset` `CSV` `JSON` [`GeoJSON`](https://geojson.org/) `KML` [`SQLite`](https://sqlite.org/) [`Parquet`](https://parquet.apache.org/) `Data centers` `Infrastructure` `Open data` - every data center we could find, in every format people ask for.

<br>

## `> screens`

<p align="center"><img src="docs/media/demo.webp" width="100%" alt="The dataset on a flat map: the whole world, then a flight down to North America, across to Europe, on to East and South-East Asia and back out, while a panel counts the data centers inside the picture and names the four countries with the most"></p>

Every point in the dataset, drawn from the files in this repository by [`tools/readme/map.html`](tools/readme/map.html). The panel counts the data centers that are inside the picture at that moment. No map service was used: the land is a grid of dots, and the page runs with no network.

<br>

## `> what_it_does`

<p align="center"><img src="docs/media/tile-map.webp" width="100%" alt="A light at every place: the world with every data center that has coordinates, 6,131 of them at 3,701 places"></p>
<p align="center"><img src="docs/media/tile-formats.webp" width="100%" alt="One dataset, thirteen files: the list of files with their format, size and number of records"></p>
<p align="center"><img src="docs/media/tile-counted.webp" width="100%" alt="Counted, not claimed: what the counting script prints, with the ten countries that have the most data centers"></p>
<p align="center"><img src="docs/media/tile-operators.webp" width="100%" alt="Who runs them: the ten operators with the most sites, Amazon AWS first with 533"></p>
<p align="center"><img src="docs/media/tile-sql.webp" width="100%" alt="Ask it in SQL: two questions put to the SQLite file and its answers"></p>
<p align="center"><img src="docs/media/tile-licence.webp" width="100%" alt="Free to use, credit it: the lines of the licence that say what is allowed and how to give credit"></p>

<br>

## `> downloads`

The same list in every file. Click a name, then **Download raw file**.

| File | Format | Size | Records | Good for |
|:--|:--|--:|--:|:--|
| [`datacenters.csv`](datacenters.csv) | CSV | 1.7 MB | 18,110 | Excel, Google Sheets, pandas |
| [`datacenters.xlsx`](datacenters.xlsx) | Excel | 1.0 MB | 18,110 | Bold headers, columns sized to fit |
| [`datacenters.json`](datacenters.json) | JSON | 4.9 MB | 18,110 | The full record, with the coordinates |
| [`datacenters.geojson`](datacenters.geojson) | GeoJSON | 1.7 MB | 6,131 | QGIS, Mapbox, ArcGIS, Leaflet |
| [`datacenters.kml`](datacenters.kml) | KML | 1.1 MB | 6,131 | Google Earth, Google Maps |
| [`datacenters.tsv`](datacenters.tsv) | TSV | 1.7 MB | 18,110 | Tab-separated, for scripts |
| [`datacenters.xml`](datacenters.xml) | XML | 4.6 MB | 18,110 | Structured markup |
| [`datacenters.db`](datacenters.db) | SQLite | 2.0 MB | 18,110 | Ask it in SQL, no server needed |
| [`datacenters.parquet`](datacenters.parquet) | Parquet | 0.8 MB | 18,110 | Columns, for analytics |
| [`datacenters.sql`](datacenters.sql) | SQL | 3.9 MB | 18,110 | `CREATE TABLE` and `INSERT` statements |
| [`datacenters.yaml`](datacenters.yaml) | YAML | 3.2 MB | 18,110 | Structured, easy to read |
| [`datacenters-table.md`](datacenters-table.md) | Markdown | 1.4 MB | 18,110 | The whole list, readable on GitHub |
| [`datacenters_raw.json`](datacenters_raw.json) | JSON (raw) | 5.4 MB | 25,757 | Everything collected, before duplicates were removed |

- **GeoJSON and KML hold the 6,131 data centers that have coordinates** (33.9%). The other files hold all 18,110.
- **`datacenters.json` is the full record.** The other files carry name, company, city, state, country and address (the Markdown table leaves the address out). Excel, YAML, SQLite, SQL and Parquet add `latitude` and `longitude`. Street, postcode, status and power are in the JSON file only.
- **`datacenters_raw.json` is there so you can check the work:** 25,757 records as they were collected, of which 7,647 were removed as duplicates.

Three ways in:

```python
import pandas as pd
dc = pd.read_csv("https://raw.githubusercontent.com/Ringmast4r/Global-Data-Center-Map/main/datacenters.csv")
dc[dc.country == "Germany"].company.value_counts().head()
```

```bash
sqlite3 datacenters.db "SELECT country, COUNT(*) FROM datacenters WHERE company = 'Equinix' GROUP BY country ORDER BY 2 DESC LIMIT 6;"
```

```bash
curl -LO https://raw.githubusercontent.com/Ringmast4r/Global-Data-Center-Map/main/datacenters.geojson
```

<br>

## `> the_map`

6,131 of the 18,110 data centers have coordinates, and they stand at 3,701 different points, because many are placed at the middle of their city and share that point with their neighbours. The two map files open as they are:

| You use | Open |
|:--|:--|
| QGIS, ArcGIS, Mapbox, Leaflet, kepler.gl | [`datacenters.geojson`](datacenters.geojson) |
| Google Earth, Google My Maps | [`datacenters.kml`](datacenters.kml) |
| Your own code | `city_coords` in [`datacenters.json`](datacenters.json): latitude first, then longitude |

<br>

## `> the_numbers`

Counted by [`tools/readme/facts.py`](tools/readme/facts.py) on December 11, 2026. The full run is in [`tools/readme/data/facts-run.txt`](tools/readme/data/facts-run.txt).

| | Country or territory | Data centers | Share |
|--:|:--|--:|--:|
| 1 | United States | 8,818 | 48.7% |
| 2 | United Kingdom | 747 | 4.1% |
| 3 | Germany | 585 | 3.2% |
| 4 | France | 558 | 3.1% |
| 5 | China | 548 | 3.0% |
| 6 | Netherlands | 493 | 2.7% |
| 7 | Canada | 464 | 2.6% |
| 8 | Australia | 396 | 2.2% |
| 9 | India | 343 | 1.9% |
| 10 | Brazil | 298 | 1.6% |
| 11 | Japan | 252 | 1.4% |
| 12 | Italy | 250 | 1.4% |
| 13 | Spain | 240 | 1.3% |
| 14 | Indonesia | 193 | 1.1% |
| 15 | Switzerland | 178 | 1.0% |

| | Operator | Sites |
|--:|:--|--:|
| 1 | Amazon AWS | 533 |
| 2 | Equinix | 482 |
| 3 | Lumen | 403 |
| 4 | China Telecom | 316 |
| 5 | Zenlayer | 309 |
| 6 | Digital Realty | 299 |
| 7 | DataBank | 217 |
| 8 | Google | 205 |
| 9 | Microsoft | 188 |
| 10 | Digital Realty Trust | 164 |
| 11 | Vantage Data Centers | 160 |
| 12 | Csquare | 150 |

More tables are in [`STATISTICS.md`](STATISTICS.md), which was written before the country names were counted the way this page counts them.

<br>

## `> the_record`

One record in `datacenters.json`:

```json
{
  "name": "Silicon Valley Data Center",
  "company": "Fibernet",
  "street": "250 Stockton Ave",
  "city": "San",
  "state": "California",
  "zip": "95126-2761",
  "country": "United States",
  "address": "250 Stockton Ave 95126-2761 San Jose USA",
  "city_coords": [37.3382, -121.8863]
}
```

| Field | Filled in | What it holds |
|:--|--:|:--|
| `name` | 18,110 | The name of the site |
| `company` | 18,082 | Who runs it |
| `country` | 17,847 | The country, as it was written where we found it |
| `address` | 16,282 | The whole address in one line |
| `street`, `city` | 9,336 | The address in parts |
| `zip` | 6,918 | Postcode |
| `state` | 6,288 | State or region |
| `city_coords` | 6,131 | Latitude, then longitude. 409 of them are written as text, not as numbers |
| `status` | 1,409 | Planned (829), Operating (571) or Canceled (9) |
| `capacity_mw` | 801 | Power, in megawatts |

<br>

## `> architecture`

```mermaid
%%{init: {"theme": "dark", "themeVariables": {"primaryColor": "#101820", "primaryBorderColor": "#8FB6E6", "lineColor": "#8FB6E6", "clusterBkg": "#0b0f14", "clusterBorder": "#3B526D"}}}%%
flowchart LR
    RAW["datacenters_raw.json<br/>25,757 collected"] == "7,647 duplicates removed" ==> MAIN["datacenters.json<br/>18,110 data centers"]
    subgraph SAME["The same list"]
        TAB["CSV, TSV, Excel<br/>XML, YAML, Markdown"]
        ASK["SQLite, SQL, Parquet"]
    end
    MAIN --> TAB
    MAIN --> ASK
    MAIN -- "the 6,131 with coordinates" --> GEO["GeoJSON, KML"]
    MAIN --> FACTS["tools/readme/facts.py<br/>counts every file"]
    FACTS --> PICS["the pictures and numbers<br/>on this page"]
```

1. `datacenters_raw.json` is everything that was collected from open sources: 25,757 records.
2. `datacenters.json` is that collection with 7,647 duplicates removed. It is the list every other file is made from.
3. Nine files carry all 18,110 rows in other shapes. Two, GeoJSON and KML, carry the 6,131 that can be put on a map.
4. `tools/readme/facts.py` opens all thirteen files, counts what is in each, and writes the numbers the pictures on this page show. The scripts that collected the data and wrote the other formats are not in this repository.

<br>

## `> tech_stack --full`

| Layer | What | Version here | What it does |
|:--|:--|:--|:--|
| The list | JSON | | [`datacenters.json`](datacenters.json): one record for each data center |
| The same list | CSV, TSV, Excel, XML, YAML, Markdown | | For spreadsheets, scripts and reading |
| For questions | [SQLite](https://sqlite.org/) file, SQL dump, [Apache Parquet](https://parquet.apache.org/) | SQLite file format 3 | One table, `datacenters`, with `latitude` and `longitude` |
| For maps | [GeoJSON](https://geojson.org/), KML | | One point for each data center that has coordinates |
| Counting | Python, [pycountry](https://pypi.org/project/pycountry/), openpyxl, pyarrow | 3.13, 26.2.16, 3.1.5, 24.0.0 | [`tools/readme/facts.py`](tools/readme/facts.py) reads every file and counts it; pycountry tells a country's name from a postcode |
| Pictures | [three.js](https://threejs.org/) r180, [Playwright](https://playwright.dev/python/) 1.60, Pillow 13, NumPy 2.4 | Python 3.13 | [`tools/readme/`](tools/readme): the moving picture, the film of the map and the tiles, all drawn offline from the files in this repository |
| The land in the pictures | [Natural Earth](https://www.naturalearthdata.com/) 10m countries | Public domain | A land mask, drawn as a grid of dots |

**Files worth opening**

| File | What is in it |
|:--|:--|
| [`datacenters.json`](datacenters.json) | The full record of all 18,110 |
| [`datacenters-table.md`](datacenters-table.md) | The whole list as a table you can read here on GitHub |
| [`STATISTICS.md`](STATISTICS.md) | The top 30 countries and operators |
| [`tools/readme/facts.py`](tools/readme/facts.py) | How every number on this page is counted |
| [`tools/readme/data/facts.json`](tools/readme/data/facts.json) | Those numbers, for your own use |
| [`LICENSE`](LICENSE) | What you may do with the data, in full |

**How it is checked.** There is no build. `python tools/readme/facts.py` opens all thirteen files and counts them. On December 11, 2026 every list file held 18,110 records, both map files held 6,131, and the raw file held 25,757. The pictures are made with `facts.py`, then `render_hero.py`, `capture_map.py` and `capture_tiles.py` in `tools/readme/`. Nothing is installed and nothing is sent anywhere: the pages that draw the pictures run with no network.

<br>

## `> good_to_know`

- **It is not ground truth.** The list is compiled from open sources. It is not complete and not verified building by building. Check anything that matters before you rely on it.
- **Coordinates are often a city, not a building.** Many data centers are placed at the middle of their city, and some at the middle of a state or country. That is why 6,131 data centers stand at only 3,701 points.
- **Country names are as they were collected.** The country column holds 345 different spellings: the Netherlands is also there as "Nederland" and "Países Bajos", and some rows hold a postcode or a street in that column. `facts.py` folds the spellings together and counts 152 countries and territories; 483 rows name no country. The files themselves are left as they are.
- **Operator names are as they were collected too.** "Digital Realty" and "Digital Realty Trust" are counted as two operators.
- **The `city` field is sometimes only part of the name** ("San" for San Jose). The `address` field has it in full.
- **Planned sites are in the list.** 1,409 records carry a status, and 829 of those are planned, not built.
- **Names.** The names of operators belong to their owners. This list is not from any of them and none of them has looked at it.
- **Pictures.** The pictures on this page are not under the dataset's licence: see [`docs/media/LICENSE.txt`](docs/media/LICENSE.txt).

<br>

## `> licence`

This dataset was previously **All Rights Reserved**. Because of the number of requests to use it, that restriction has been lifted.

You may use, copy, publish, and build on this data - research papers, white papers, articles, visualizations, internal tools, commercial products - on one condition: **credit it.**

```
Data centers (c) Ringmast4r - Global-Data-Center-Map
https://github.com/Ringmast4r/Global-Data-Center-Map
```

You do not need to ask permission. You do not owe me an email. But if you are building something with it, I would genuinely like to hear what - open an issue and tell me. I am curious.

See [LICENSE](LICENSE) for the full terms, including a note on coordinate precision you should read before relying on this for anything serious.

<p align="center">
<a href="https://www.buymeacoffee.com/ringmast4r"><img src="https://img.shields.io/badge/Buy_Me_A_Coffee-ringmast4r-000000?style=for-the-badge&logo=buy-me-a-coffee&logoColor=white&labelColor=000000" alt="Buy Me A Coffee: ringmast4r"></a>
</p>

<br>

## `> related_projects`

| | |
|:--|:--|
| [**data-center-map.com**](https://data-center-map.com) | The interactive map |
| [**FLOCK**](https://github.com/Ringmast4r/FLOCK) | Another map of things that are hard to see: surveillance cameras |
| [**OUI // Master Database**](https://github.com/Ringmast4r/OUI-Master-Database) | Another reference dataset: who made the network card behind a MAC address |

<p align="center"><img src="docs/media/foot.webp" width="100%" alt="Global // Data Center Map · Ringmast4r · use it, credit it"></p>
