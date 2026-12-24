# Atlas of empires

An interactive map of the world's states and empires from 3400 BCE to 2024 CE. Drag through time on a flat map or globe, open any of 1,552 states, browse 275 events, compare two empires at true size, or open What if? to enter a war room (the World Wars, the Cold War, Vietnam, Napoleon) or an empire at a crossroads, take a side, face its real choices one at a time and see where yours lead.

## Run it

You need [Node.js](https://nodejs.org). There is nothing to install and no build step.

```
node tools/serve.mjs
```

Then open http://localhost:5190. Fonts load from Google Fonts; everything else is local.

## What is where

| Path | What it does |
|---|---|
| `app/main.js` | Interface: timeline, state pages, search, events |
| `app/engine.js` | Map drawing (WebGL and canvas) |
| `app/compare.js` | Compare view |
| `app/stories/` | The ten What if stories: sides, choices, map changes and endings, one file each |
| `app/whatif-stories.js` | Runs a story and works out every date, with no drawing code |
| `app/whatif.js` | What if screens and free redraw |
| `app/emblems.js`, `app/symbols.js` | Emblems and national symbols |
| `app/style.css` | Styles |
| `app/data/` | Borders, state facts, empire profiles, events |
| `tools/looks.mjs` | Signature colour and symbol for each state |
| `tools/pack.mjs` | Builds `borders.bin` and `polities.json` |
| `tools/recolour.mjs` | Gives every state its map colour, from the originals in `tools/colours-v5.json` |
| `tools/whatif.mjs` | Cuts the map into pieces for each story |
| `tools/whatiftest.mjs` | Walks every path of every story; `show ww2 germany east=wait` prints one |
| `tools/STORY-FORMAT.md` | How to write a story |
| `tools/spot.mjs` | Checks the packed borders against the source |

Edit the files in `app/` directly. The one-off restyling scripts in `tools/` (`calm*`, `ui`, `fresh*`, `v4`, `v5*`) are kept as history only: running them overwrites `app/`. To change state colours, edit `tools/looks.mjs` and run `node tools/pack.mjs`.

## Rebuilding the map data

`node tools/pack.mjs` works from the files in this repo. The other data scripts (including `whatif.mjs`) need `npm install` inside `tools/` and these downloads, which are too large to keep here:

- `cliopatria.geojson.zip` (v0.2.2) from [Cliopatria](https://github.com/Seshat-Global-History-Databank/cliopatria), unzipped into `raw/clio/`
- `GRAY_50M_SR_OB.zip` from [Natural Earth](https://www.naturalearthdata.com), unzipped into `raw/terrain/`
- `ne_50m_land`, `ne_50m_lakes` and `ne_50m_rivers_lake_centerlines` (`.geojson`) from Natural Earth, into `raw/ne/`

## Credits and accuracy

- Borders, dates and land areas: [Cliopatria](https://github.com/Seshat-Global-History-Databank/cliopatria) by the Seshat Global History Databank, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changed here: borders simplified and repacked, some names shortened, colours and symbols added.
- Terrain, coastlines, lakes and rivers: Natural Earth, public domain.
- What if outcomes are simplified judgements made for this atlas, not predictions.
- Early borders are approximate, and some states have gaps in the source.
- Many profile and event texts were written from general knowledge and have not all been checked against sources.
