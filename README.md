# Montivo

Montivo is a browser-based 3D ski-area exploration project. Diedamskopf in Au-Schoppernau is the first development area.

## Current development build

- React + TypeScript + Vite
- Three.js 3D viewer with touch-friendly orbit controls
- Real elevation tiles loaded from the AWS Terrain Tiles Terrarium endpoint
- Ski piste and aerialway ways requested from OpenStreetMap through Overpass
- Separate visibility controls for pistes, lifts and labels
- Responsive layout for iPhone, iPad and desktop browsers
- GitHub Actions production-build workflow configured (verification pending)

## Geographic data and accuracy

The mountain-station reference point is published by Vorarlberg tourism: 47.3454224 N, 10.0275987 E.

The current terrain loader requests a 2 × 2 group of Terrarium elevation tiles around that point. Terrarium PNG pixels are decoded into metre elevations. The AWS Terrain Tiles registry describes the dataset as global bare-earth terrain tiles. Its source documentation lists the Austrian terrain source as the Austrian digital terrain model. Terrain resolution and source coverage vary; this is not a survey-grade or piste-engineering model.

Pistes and aerialways are requested live from OpenStreetMap. Coverage depends on what contributors have mapped. The data may be incomplete, simplified or outdated. The app deliberately does not invent missing piste or lift geometry.

## Data attribution

- Terrain: AWS Terrain Tiles / Mapzen. Austrian source attribution: © offene Daten Österreichs – Digitales Geländemodell (DGM) Österreich.
- Pistes and aerialways: © OpenStreetMap contributors, available under the Open Database License (ODbL). See https://www.openstreetmap.org/copyright.
- Mountain-station coordinate: Vorarlberg tourism, https://www.vorarlberg.travel/route/au-schoppernau-diedamskopf-schwarzwasserhuette/.

## Run locally

```bash
npm install
npm run dev
```

Production build:

```bash
npm run build
```

## Validation status

The production-build workflow is configured, but no completed GitHub Actions run is currently available for this branch. The code should be treated as unverified until the build passes in a browser or CI environment.

## Next milestones

1. Validate terrain alignment and coverage against known Diedamskopf landmarks.
2. Check OSM piste and lift coverage against the official piste map and local knowledge.
3. Add mapped buildings, mountain restaurants, lift stations and village details.
4. Improve terrain mesh detail, loading states and mobile performance.
5. Add skiable surface and skiing physics only after the real terrain and piste network are validated.

## Important

This is an early prototype. It is not an official map, navigation aid, avalanche product or substitute for local piste information. Live data providers may rate-limit requests or be temporarily unavailable.
