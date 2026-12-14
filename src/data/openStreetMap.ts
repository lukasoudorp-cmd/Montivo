import { DIEDAMSKOPF } from './diedamskopf';

export type OSMElement = {
  type: string;
  id: number;
  tags?: Record<string, string>;
  geometry?: Array<{ lat: number; lon: number }>;
};

type OverpassResponse = { elements?: OSMElement[] };

const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
];

export async function loadSkiFeatures(signal: AbortSignal): Promise<OSMElement[]> {
  const { south, west, north, east } = DIEDAMSKOPF.bounds;
  const query = `[out:json][timeout:25];(
    way["piste:type"](${south},${west},${north},${east});
    way["aerialway"](${south},${west},${north},${east});
  );out geom;`;

  let lastError: unknown;
  for (const endpoint of OVERPASS_ENDPOINTS) {
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
        body: new URLSearchParams({ data: query }),
        signal,
      });
      if (!response.ok) throw new Error(`OpenStreetMap query failed (${response.status}).`);
      const result = await response.json() as OverpassResponse;
      return (result.elements ?? []).filter((element) => element.type === 'way' && (element.geometry?.length ?? 0) > 1);
    } catch (error) {
      if (signal.aborted) throw error;
      lastError = error;
    }
  }
  throw lastError instanceof Error ? lastError : new Error('OpenStreetMap data could not be loaded.');
}