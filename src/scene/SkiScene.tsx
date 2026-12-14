import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { DIEDAMSKOPF, TERRAIN_BASE_ELEVATION } from '../data/diedamskopf';
import { coordinateToScene, createTerrainGeometry, elevationAt, loadTerrainMosaic, type TerrainMosaic } from '../data/elevation';
import { loadSkiFeatures, type OSMElement } from '../data/openStreetMap';

type Props = {
  showRuns: boolean;
  showLifts: boolean;
  showLabels: boolean;
  onStatus?: (status: string) => void;
};

function fallbackTerrainGeometry() {
  const geometry = new THREE.PlaneGeometry(19, 19, 100, 100);
  const positions = geometry.attributes.position;
  const colors: number[] = [];
  const low = new THREE.Color('#80998a');
  const middle = new THREE.Color('#cbd7cd');
  const high = new THREE.Color('#edf1ef');
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i);
    const z = -positions.getY(i);
    const hill = 0.5 + 2.7 * Math.exp(-(((x + 1.8) / 4.5) ** 2 + ((z - 1.0) / 5.2) ** 2));
    const ridge = 1.0 * Math.exp(-((x - 3.5) / 3.0) ** 2 - ((z + 2.0) / 6.0) ** 2);
    const y = hill + ridge + 0.10 * Math.sin(x * 1.3 + z);
    positions.setZ(i, y);
    const color = y > 2.5 ? high : y > 1.2 ? middle : low;
    colors.push(color.r, color.g, color.b);
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  return geometry;
}

function terrainMesh(geometry: THREE.BufferGeometry) {
  const mesh = new THREE.Mesh(
    geometry,
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 }),
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.receiveShadow = true;
  const offset = geometry.userData.centerOffset as { x: number; z: number } | undefined;
  if (offset) {
    mesh.position.x = offset.x;
    mesh.position.z = offset.z;
  }
  return mesh;
}

function makeTrail(points: THREE.Vector3[], color: string, radius: number) {
  if (points.length < 2) return null;
  const curve = new THREE.CatmullRomCurve3(points);
  return new THREE.Mesh(
    new THREE.TubeGeometry(curve, Math.max(24, points.length * 5), radius, 6, false),
    new THREE.MeshStandardMaterial({ color, roughness: 0.85, emissive: color, emissiveIntensity: 0.035 }),
  );
}

function makeLabel(text: string, position: THREE.Vector3) {
  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 72;
  const context = canvas.getContext('2d');
  if (!context) return null;
  context.font = '600 27px Arial';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.lineWidth = 6;
  context.strokeStyle = 'rgba(20,35,45,0.78)';
  context.fillStyle = '#ffffff';
  context.strokeText(text, 160, 36);
  context.fillText(text, 160, 36);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false }));
  sprite.position.copy(position);
  sprite.position.y += 0.28;
  sprite.scale.set(2.0, 0.45, 1);
  return sprite;
}

function featurePosition(point: { lat: number; lon: number }, mosaic: TerrainMosaic) {
  const elevation = elevationAt(point.lat, point.lon, mosaic);
  if (elevation === null) return null;
  return coordinateToScene(point.lat, point.lon, elevation + 4);
}

function addOSMLayers(elements: OSMElement[], mosaic: TerrainMosaic, runs: THREE.Group, lifts: THREE.Group, labels: THREE.Group) {
  let pisteCount = 0;
  let liftCount = 0;
  let labelCount = 0;

  for (const element of elements) {
    const tags = element.tags ?? {};
    const coordinates = element.geometry ?? [];
    const points = coordinates.map((coordinate) => featurePosition(coordinate, mosaic));
    if (points.some((point) => point === null)) continue;
    const validPoints = points as THREE.Vector3[];
    if (validPoints.length < 2) continue;

    if (tags['piste:type']) {
      const difficulty = (tags['piste:difficulty'] ?? '').toLowerCase();
      const color = difficulty === 'novice' || difficulty === 'easy'
        ? '#38a8ec'
        : difficulty === 'intermediate'
          ? '#e5a44c'
          : difficulty === 'advanced' || difficulty === 'expert'
            ? '#34404a'
            : '#7b9ba8';
      const trail = makeTrail(validPoints, color, 0.025);
      if (trail) {
        runs.add(trail);
        pisteCount++;
      }
    } else if (tags.aerialway) {
      const cable = makeTrail(validPoints, '#4b5962', 0.014);
      if (cable) {
        lifts.add(cable);
        liftCount++;
      }
    }

    const name = tags.name;
    if (name && labelCount < 18 && (tags['piste:type'] || tags.aerialway)) {
      const middle = validPoints[Math.floor(validPoints.length / 2)];
      const label = makeLabel(name, middle);
      if (label) {
        labels.add(label);
        labelCount++;
      }
    }
  }

  return { pisteCount, liftCount, labelCount };
}

export default function SkiScene({ showRuns, showLifts, showLabels, onStatus }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const layersRef = useRef<{ runs: THREE.Group; lifts: THREE.Group; labels: THREE.Group } | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let disposed = false;
    const controller = new AbortController();
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#c8d8e0');
    scene.fog = new THREE.Fog('#c8d8e0', 23, 45);

    const camera = new THREE.PerspectiveCamera(42, host.clientWidth / host.clientHeight, 0.1, 100);
    camera.position.set(13, 10, 15);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
    renderer.setSize(host.clientWidth, host.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.target.set(0, 0.2, 0);
    controls.minDistance = 5;
    controls.maxDistance = 35;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.update();

    scene.add(new THREE.HemisphereLight('#f5fbff', '#647b72', 2.0));
    const sun = new THREE.DirectionalLight('#fff4df', 2.0);
    sun.position.set(-8, 15, 9);
    scene.add(sun);

    const terrainGroup = new THREE.Group();
    scene.add(terrainGroup);

    const layers = { runs: new THREE.Group(), lifts: new THREE.Group(), labels: new THREE.Group() };
    layersRef.current = layers;
    scene.add(layers.runs, layers.lifts, layers.labels);

    const marker = new THREE.Mesh(
      new THREE.SphereGeometry(0.085, 12, 12),
      new THREE.MeshStandardMaterial({ color: '#f5b84b', emissive: '#b76c1e', emissiveIntensity: 0.45 }),
    );
    scene.add(marker);

    onStatus?.('Echte terreinhoogtes en pistegegevens laden…');

    Promise.allSettled([
      loadTerrainMosaic(controller.signal),
      loadSkiFeatures(controller.signal),
    ]).then(([terrainResult, skiResult]) => {
      if (disposed) return;

      let mosaic: TerrainMosaic | null = null;
      if (terrainResult.status === 'fulfilled') {
        mosaic = terrainResult.value;
        terrainGroup.add(terrainMesh(createTerrainGeometry(mosaic)));
        const stationElevation = elevationAt(DIEDAMSKOPF.center.latitude, DIEDAMSKOPF.center.longitude, mosaic) ?? TERRAIN_BASE_ELEVATION;
        marker.position.copy(coordinateToScene(DIEDAMSKOPF.center.latitude, DIEDAMSKOPF.center.longitude, stationElevation + 18));
        const stationLabel = makeLabel('BERGSTATION', marker.position);
        if (stationLabel) layers.labels.add(stationLabel);
      } else {
        terrainGroup.add(terrainMesh(fallbackTerrainGeometry()));
      }

      let counts = { pisteCount: 0, liftCount: 0, labelCount: 0 };
      if (mosaic && skiResult.status === 'fulfilled') {
        counts = addOSMLayers(skiResult.value, mosaic, layers.runs, layers.lifts, layers.labels);
      }

      if (!mosaic && skiResult.status === 'rejected') {
        onStatus?.('Databronnen niet bereikbaar · schematisch terrein als tijdelijke fallback');
      } else if (!mosaic) {
        onStatus?.('Hoogtedata niet bereikbaar · pistes niet getekend');
      } else if (skiResult.status === 'rejected') {
        onStatus?.('Echt terrein geladen · OpenStreetMap-pistes/liften tijdelijk niet bereikbaar');
      } else {
        onStatus?.(`Echt terrein geladen · ${counts.pisteCount} piste-segmenten · ${counts.liftCount} liftlijnen uit OpenStreetMap`);
      }
    }).catch(() => {
      if (!disposed) onStatus?.('Laden van kaartgegevens is mislukt.');
    });

    const resize = () => {
      camera.aspect = Math.max(1, host.clientWidth) / Math.max(1, host.clientHeight);
      camera.updateProjectionMatrix();
      renderer.setSize(host.clientWidth, host.clientHeight);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(host);

    let frame = 0;
    const animate = () => {
      frame = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      disposed = true;
      controller.abort();
      cancelAnimationFrame(frame);
      observer.disconnect();
      controls.dispose();
      renderer.dispose();
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Line) object.geometry.dispose();
        if (object instanceof THREE.Mesh || object instanceof THREE.Line || object instanceof THREE.Sprite) {
          const material = object.material;
          const materials = Array.isArray(material) ? material : [material];
          materials.forEach((item) => {
            if ((item instanceof THREE.MeshStandardMaterial || item instanceof THREE.SpriteMaterial) && item.map) item.map.dispose();
            item.dispose();
          });
        }
      });
      if (host.contains(renderer.domElement)) host.removeChild(renderer.domElement);
      layersRef.current = null;
    };
  }, [onStatus]);

  useEffect(() => {
    if (!layersRef.current) return;
    layersRef.current.runs.visible = showRuns;
    layersRef.current.lifts.visible = showLifts;
    layersRef.current.labels.visible = showLabels;
  }, [showRuns, showLifts, showLabels]);

  return <div className="three-host" ref={hostRef} aria-label="Interactieve 3D-weergave van Diedamskopf" />;
}