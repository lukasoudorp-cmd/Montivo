import * as THREE from 'three';
import { DIEDAMSKOPF, SCENE_SCALE, TERRAIN_BASE_ELEVATION, TERRAIN_SEGMENTS } from './diedamskopf';

export type TerrainMosaic = {
  pixels: Uint8ClampedArray;
  width: 512;
  height: 512;
  x0: number;
  y0: number;
  zoom: number;
  tileMeters: number;
};

function tileCoordinates(latitude: number, longitude: number, zoom: number) {
  const count = 2 ** zoom;
  const latitudeRadians = THREE.MathUtils.degToRad(latitude);
  const x = ((longitude + 180) / 360) * count;
  const y = ((1 - Math.asinh(Math.tan(latitudeRadians)) / Math.PI) / 2) * count;
  return { x, y };
}

export async function loadTerrainMosaic(signal: AbortSignal): Promise<TerrainMosaic> {
  const zoom = DIEDAMSKOPF.terrainZoom;
  const centerTile = tileCoordinates(DIEDAMSKOPF.center.latitude, DIEDAMSKOPF.center.longitude, zoom);
  const x0 = Math.floor(centerTile.x) - 1;
  const y0 = Math.floor(centerTile.y);
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) throw new Error('Canvas 2D is not available.');

  const tileRequests: Promise<void>[] = [];
  for (let dy = 0; dy < 2; dy++) {
    for (let dx = 0; dx < 2; dx++) {
      const tileX = x0 + dx;
      const tileY = y0 + dy;
      tileRequests.push((async () => {
        const url = `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${zoom}/${tileX}/${tileY}.png`;
        const response = await fetch(url, { signal, mode: 'cors' });
        if (!response.ok) throw new Error(`Terrain tile request failed (${response.status}).`);
        const bitmap = await createImageBitmap(await response.blob());
        context.drawImage(bitmap, dx * 256, dy * 256, 256, 256);
        bitmap.close();
      })());
    }
  }

  await Promise.all(tileRequests);
  const image = context.getImageData(0, 0, 512, 512);
  const tileMeters = (40075016.68557849 / (2 ** zoom)) * Math.cos(THREE.MathUtils.degToRad(DIEDAMSKOPF.center.latitude));
  return { pixels: image.data, width: 512, height: 512, x0, y0, zoom, tileMeters };
}

export function elevationAt(latitude: number, longitude: number, mosaic: TerrainMosaic): number | null {
  const tile = tileCoordinates(latitude, longitude, mosaic.zoom);
  const pixelX = Math.floor((tile.x - mosaic.x0) * 256);
  const pixelY = Math.floor((tile.y - mosaic.y0) * 256);
  if (pixelX < 0 || pixelY < 0 || pixelX >= mosaic.width || pixelY >= mosaic.height) return null;

  const offset = (pixelY * mosaic.width + pixelX) * 4;
  const red = mosaic.pixels[offset];
  const green = mosaic.pixels[offset + 1];
  const blue = mosaic.pixels[offset + 2];
  return (red * 256) + green + (blue / 256) - 32768;
}

export function coordinateToScene(latitude: number, longitude: number, elevation: number) {
  const latitudeScale = 110540;
  const longitudeScale = 111320 * Math.cos(THREE.MathUtils.degToRad(DIEDAMSKOPF.center.latitude));
  return new THREE.Vector3(
    (longitude - DIEDAMSKOPF.center.longitude) * longitudeScale * SCENE_SCALE,
    (elevation - TERRAIN_BASE_ELEVATION) * SCENE_SCALE,
    (DIEDAMSKOPF.center.latitude - latitude) * latitudeScale * SCENE_SCALE,
  );
}

export function createTerrainGeometry(mosaic: TerrainMosaic): THREE.BufferGeometry {
  const width = mosaic.tileMeters * 2 * SCENE_SCALE;
  const geometry = new THREE.PlaneGeometry(width, width, TERRAIN_SEGMENTS, TERRAIN_SEGMENTS);
  const centerTile = tileCoordinates(DIEDAMSKOPF.center.latitude, DIEDAMSKOPF.center.longitude, mosaic.zoom);
  const offsetX = (mosaic.x0 + 1 - centerTile.x) * mosaic.tileMeters * SCENE_SCALE;
  const offsetZ = (centerTile.y - (mosaic.y0 + 1)) * mosaic.tileMeters * SCENE_SCALE;
  geometry.userData.centerOffset = { x: offsetX, z: offsetZ };
  const positions = geometry.attributes.position;
  const colors: number[] = [];
  const low = new THREE.Color('#819a88');
  const middle = new THREE.Color('#cbd7cd');
  const high = new THREE.Color('#edf1ef');

  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i) + offsetX;
    const z = -positions.getY(i) + offsetZ;
    const latitude = DIEDAMSKOPF.center.latitude - z / (SCENE_SCALE * 110540);
    const longitude = DIEDAMSKOPF.center.longitude + x / (SCENE_SCALE * 111320 * Math.cos(THREE.MathUtils.degToRad(DIEDAMSKOPF.center.latitude)));
    const elevation = elevationAt(latitude, longitude, mosaic) ?? TERRAIN_BASE_ELEVATION;
    positions.setZ(i, (elevation - TERRAIN_BASE_ELEVATION) * SCENE_SCALE);

    const color = elevation > 1900 ? high : elevation > 1500 ? middle : low;
    colors.push(color.r, color.g, color.b);
  }

  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  return geometry;
}