# 52 Shakti Peethas — Interactive Map

Static website. No build step, no server code, no Muse artifact.

## Files

- `index.html` — map page: Leaflet + OpenStreetMap, 52 numbered pins, search + country filter, full list below the map.
- `detail.html` — detail page, reads `?slug=<slug>`. Shows the temple, goddess, Bhairava, body part, the story of the place, a “How to reach” section with the nearest railway station (name, code, distance, note), a mini-map, Google Maps link, and Prev / Next peeth links.
- `data.json` — the single source of truth: 52 entries (id, slug, name, goddess, bhairava, bodyPart, place, state, country, lat, lng, significance, nearestStation, stationCode, stationDistanceKm, stationNote). Both pages load it with `fetch('data.json')`; no coordinates are hardcoded in the JS.
- `app.js` — map page logic. `detail.js` — detail page logic. `styles.css` — shared styling (maroon/saffron on cream).

## How it works

- Click a pin → popup with goddess, place and body part → “View details” opens `detail.html?slug=<slug>` in a **new tab**.
- Click any card in the list below the map → same detail page in a new tab.
- Pins whose site is unidentified or disputed carry an “approx. location” tag (detected from the words “approx” / “unidentified” in the entry text).

## Run locally

```bash
cd site
python3 -m http.server 8000
# open http://localhost:8000/
```

Opening the files directly with `file://` will not load `data.json` in most browsers (fetch is blocked); use a local server as above, or any static host / GitHub Pages.

## Data notes

- The classical list names 51 peethas; the popular 52-list adds #52 Patan Devi, Patna (Magadh).
- Country split: India 39, Bangladesh 6, Nepal 3, Pakistan 2, China (Tibet) 1, Sri Lanka 1.
- A few coordinates are approximate (e.g. Sharkarare, Panchsagar, Karnat, Shri Shail) — flagged on the map and detail pages.
