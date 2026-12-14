// Official mountain-station coordinate published by Vorarlberg tourism.
export const DIEDAMSKOPF = {
  name: 'Diedamskopf',
  area: 'Au-Schoppernau, Vorarlberg, Austria',
  center: {
    latitude: 47.3454224,
    longitude: 10.0275987,
  },
  // A deliberately broad query window around the ski area.
  bounds: {
    south: 47.30,
    west: 9.97,
    north: 47.38,
    east: 10.07,
  },
  terrainZoom: 13,
} as const;

export const SCENE_SCALE = 0.003;
export const TERRAIN_BASE_ELEVATION = 1400;
export const TERRAIN_SEGMENTS = 256;