import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

type Props = { showRuns: boolean; showLifts: boolean; showLabels: boolean };

function heightAt(x: number, z: number) {
  const peak = (cx: number, cz: number, sx: number, sz: number, h: number) =>
    h * Math.exp(-(((x - cx) / sx) ** 2 + ((z - cz) / sz) ** 2));
  const ridge = 2.0 * Math.exp(-((x + 1.8) / 3.8) ** 2) * Math.exp(-((z + 0.4) / 7) ** 2);
  const rolling = 0.22 * Math.sin(x * 1.7 + z * 0.6) + 0.18 * Math.cos(z * 1.2 - x);
  return Math.max(0.15, 0.3 + ridge + peak(-1.7, -2.0, 3.2, 4.2, 5.3) + peak(2.5, -4.4, 2.8, 3.5, 3.2) + peak(-4.5, 1.8, 2.6, 3.8, 2.2) + rolling);
}

function makeTerrain() {
  const segments = 100;
  const size = 15;
  const geometry = new THREE.PlaneGeometry(size, size, segments, segments);
  const positions = geometry.attributes.position;
  const colors: number[] = [];
  const low = new THREE.Color('#a9bca9');
  const mid = new THREE.Color('#d5ddd1');
  const high = new THREE.Color('#f0f3f1');
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i);
    const z = -positions.getY(i);
    const y = heightAt(x, z);
    positions.setZ(i, y);
    const color = y > 4.2 ? high : y > 2.1 ? mid : low;
    colors.push(color.r, color.g, color.b);
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  return geometry;
}

function makeTrail(points: THREE.Vector3[], color: string, width: number) {
  const curve = new THREE.CatmullRomCurve3(points);
  return new THREE.Mesh(
    new THREE.TubeGeometry(curve, 90, width, 8, false),
    new THREE.MeshStandardMaterial({ color, roughness: 0.82, emissive: color, emissiveIntensity: 0.08 }),
  );
}

export default function SkiScene({ showRuns, showLifts, showLabels }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const layersRef = useRef<{ runs: THREE.Group; lifts: THREE.Group; labels: THREE.Group } | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#c8d8e0');
    scene.fog = new THREE.Fog('#c8d8e0', 18, 38);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(42, host.clientWidth / host.clientHeight, 0.1, 100);
    camera.position.set(13, 11, 16);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.8));
    renderer.setSize(host.clientWidth, host.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.target.set(0, 2.0, 0);
    controls.minDistance = 7;
    controls.maxDistance = 30;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.update();

    scene.add(new THREE.HemisphereLight('#f5fbff', '#647b72', 2.0));
    const sun = new THREE.DirectionalLight('#fff4df', 2.6);
    sun.position.set(-7, 14, 8);
    sun.castShadow = true;
    scene.add(sun);

    const terrain = new THREE.Mesh(makeTerrain(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: false }));
    terrain.rotation.x = -Math.PI / 2;
    terrain.position.y = -0.02;
    terrain.receiveShadow = true;
    scene.add(terrain);

    const base = new THREE.Mesh(new THREE.CylinderGeometry(11.5, 12.5, 0.5, 80), new THREE.MeshStandardMaterial({ color: '#667d78', roughness: 1 }));
    base.position.y = -0.35;
    scene.add(base);

    const trees = new THREE.Group();
    for (let i = 0; i < 125; i++) {
      const angle = i * 2.399;
      const radius = 4.5 + (i % 13) * 0.43;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      if (Math.abs(x) < 2.1 && z < 1.5) continue;
      const y = heightAt(x, z);
      const trunk = new THREE.Mesh(new THREE.ConeGeometry(0.10, 0.65, 5), new THREE.MeshStandardMaterial({ color: '#49675b', roughness: 1 }));
      trunk.position.set(x, y + 0.25, z);
      trees.add(trunk);
    }
    scene.add(trees);

    const layers = { runs: new THREE.Group(), lifts: new THREE.Group(), labels: new THREE.Group() };
    layersRef.current = layers;

    const piste1 = [[-1.6, -1.9], [-1.1, -0.2], [-2.4, 1.8], [-1.1, 3.5], [1.0, 5.4]].map(([x,z]) => new THREE.Vector3(x, heightAt(x,z) + 0.09, z));
    const piste2 = [[-1.7, -1.8], [0.2, -0.6], [1.8, 0.8], [2.4, 2.9], [4.1, 4.8]].map(([x,z]) => new THREE.Vector3(x, heightAt(x,z) + 0.10, z));
    layers.runs.add(makeTrail(piste1, '#3c9fe4', 0.075), makeTrail(piste2, '#e5a84b', 0.075));

    const liftStart = new THREE.Vector3(-4.5, heightAt(-4.5, 4.5) + 0.35, 4.5);
    const liftEnd = new THREE.Vector3(-1.8, heightAt(-1.8, -2.0) + 0.45, -2.0);
    const cable = new THREE.Line(new THREE.BufferGeometry().setFromPoints([liftStart, liftEnd]), new THREE.LineBasicMaterial({ color: '#465c6a', linewidth: 2 }));
    layers.lifts.add(cable);
    for (let i = 1; i <= 5; i++) {
      const t = i / 6;
      const p = liftStart.clone().lerp(liftEnd, t);
      const ground = heightAt(p.x, p.z);
      const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.07, 0.75, 6), new THREE.MeshStandardMaterial({ color: '#586a70', metalness: 0.35 }));
      tower.position.set(p.x, ground + 0.34, p.z);
      layers.lifts.add(tower);
      const cross = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.045, 0.06), new THREE.MeshStandardMaterial({ color: '#485d65' }));
      cross.position.set(p.x, ground + 0.7, p.z);
      layers.lifts.add(cross);
    }

    scene.add(layers.runs, layers.lifts, layers.labels);

    const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ color: '#b7c8c0', roughness: 1 }));
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.62;
    scene.add(ground);

    const resize = () => {
      if (!host) return;
      camera.aspect = host.clientWidth / host.clientHeight;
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
      cancelAnimationFrame(frame);
      observer.disconnect();
      controls.dispose();
      renderer.dispose();
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Line) {
          object.geometry.dispose();
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach((material) => material.dispose());
        }
      });
      if (host.contains(renderer.domElement)) host.removeChild(renderer.domElement);
      sceneRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!layersRef.current) return;
    layersRef.current.runs.visible = showRuns;
    layersRef.current.lifts.visible = showLifts;
    layersRef.current.labels.visible = showLabels;
  }, [showRuns, showLifts, showLabels]);

  return <div className="three-host" ref={hostRef} aria-label="Interactieve 3D-weergave van een schematische berg" />;
}