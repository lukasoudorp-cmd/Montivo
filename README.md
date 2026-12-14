# Montivo

Montivo is an interactive 3D ski-area exploration project. The first prototype uses a schematic alpine terrain scene as a technical foundation.

## Current prototype

- React + TypeScript + Vite
- Three.js 3D terrain rendered in the browser
- Orbit controls: drag to rotate, scroll/pinch to zoom
- Toggleable piste, lift and label layers
- Responsive layout for desktop, tablet and mobile browsers

## Important accuracy note

The current Diedamskopf scene is **illustrative, not geographically accurate**. The mountain shape, piste paths, lift cable and coordinates are placeholders. They must be replaced with verified elevation data and correctly licensed ski-area data before the scene can be described as a faithful model.

## Run locally

```bash
npm install
npm run dev
```

For a production build:

```bash
npm run build
```

## Planned milestones

1. Establish the interactive 3D viewer.
2. Research and import a suitable digital elevation model for Diedamskopf.
3. Add verified piste and lift geometry with source attribution.
4. Add buildings, stations and points of interest.
5. Improve terrain materials, performance and mobile controls.

## Data and attribution

No third-party geographic dataset is bundled in this first prototype. Data sources and their licenses will be documented here when real geographic data is added.
