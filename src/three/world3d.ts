// @ts-nocheck
import * as THREE from 'three';
import { VOX } from './voxel';
import { loadStats } from '../storage/store';
import { CREATURES } from '../data/content';

export type WorldMode = 'camp' | 'mine' | 'theater' | 'home';

export interface WorldHandle {
  setMode: (mode: WorldMode, progress?: number) => void;
  setMineProgress: (p: number) => void;
  dispose: () => void;
}

function addBox(parent, w, h, d, x, y, z, material) {
  return VOX.mat ? null : null;
}

export function mountWorld(canvas: HTMLCanvasElement, mode: WorldMode = 'camp'): WorldHandle {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x28367a);
  scene.fog = new THREE.FogExp2(0x28367a, 0.02);

  const camera = new THREE.PerspectiveCamera(44, window.innerWidth / window.innerHeight, 0.1, 80);
  const camPos = new THREE.Vector3(0, 8.6, 12.2);
  const camTarget = new THREE.Vector3(0, 0.7, 0);
  camera.position.copy(camPos);
  camera.lookAt(camTarget);

  scene.add(new THREE.HemisphereLight(0xd8e4ff, 0x3a2666, 0.95));
  const key = new THREE.DirectionalLight(0xfff1d6, 1.15);
  key.position.set(6, 11, 7);
  key.castShadow = true;
  scene.add(key);
  const rim = new THREE.PointLight(0x38e8ff, 1.4, 18);
  rim.position.set(-4.5, 4.5, -3.5);
  scene.add(rim);

  const camp = VOX.buildCamp();
  scene.add(camp);

  const extras = new THREE.Group();
  scene.add(extras);

  const mineTower = new THREE.Group();
  scene.add(mineTower);

  let currentMode: WorldMode = mode;
  let mineProgress = 0;
  let orbit = 0.22;
  let dragX: number | null = null;
  let raf = 0;
  let running = true;

  const unit = VOX.unitBox;
  const mat = (opts) => VOX.mat(opts);

  function rebuildExtras() {
    while (extras.children.length) extras.remove(extras.children[0]);
    const stats = loadStats();
    const maps = (() => {
      try { return JSON.parse(localStorage.getItem('kuci_3d_v2_mappings') || '[]'); } catch { return []; }
    })();
    const ids: string[] = [];
    for (const m of maps) if (m.creatureId && !ids.includes(m.creatureId)) ids.push(m.creatureId);
    const layer = camp.userData.creatureLayer;
    while (layer.children.length) layer.remove(layer.children[0]);
    const slots = [[0, 0.26, 0], [-2.1, 0, 0.9], [2.1, 0, 0.8], [-1.7, 0, -1.6], [1.8, 0, -1.5], [0, 0, 2.2]];
    const showIds = ids.length ? ids : [];
    showIds.forEach((cid, i) => {
      const mesh = VOX.buildCreature(cid);
      const pos = slots[i % slots.length];
      mesh.position.set(pos[0], pos[1], pos[2]);
      mesh.scale.setScalar(i === 0 ? 1.05 : 0.84);
      mesh.userData.baseY = pos[1];
      mesh.userData.hopPhase = i * 1.1;
      layer.add(mesh);
    });

    // Focus rocket tower
    const rocketH = Math.max(1, stats.rocketLevel);
    const rocket = new THREE.Group();
    const body = mat({ color: 0xf8fafc, roughness: 0.4 });
    const nose = mat({ color: 0xef4444, roughness: 0.35 });
    const flame = mat({ color: 0xffe135, emissive: 0xff9800, emissiveIntensity: 0.8 });
    for (let i = 0; i < rocketH; i++) {
      const b = new THREE.Mesh(unit, body);
      b.scale.set(0.55, 0.42, 0.55);
      b.position.set(-3.1, 0.3 + i * 0.42, 2.4);
      rocket.add(b);
    }
    const tip = new THREE.Mesh(unit, nose);
    tip.scale.set(0.42, 0.42, 0.42);
    tip.position.set(-3.1, 0.3 + rocketH * 0.42, 2.4);
    rocket.add(tip);
    const jet = new THREE.Mesh(unit, flame);
    jet.scale.set(0.28, 0.28, 0.28);
    jet.position.set(-3.1, 0.12, 2.4);
    rocket.add(jet);
    extras.add(rocket);

    // Willpower tower
    const towerH = Math.max(1, stats.towerLevel);
    const brick = mat({ color: 0x8b5cf6, roughness: 0.5 });
    const gold = mat({ color: 0xffe135, emissive: 0xffb800, emissiveIntensity: 0.35 });
    for (let i = 0; i < towerH; i++) {
      const b = new THREE.Mesh(unit, i === towerH - 1 ? gold : brick);
      b.scale.set(0.7, 0.38, 0.7);
      b.position.set(3.15, 0.28 + i * 0.38, 2.2);
      extras.add(b);
    }

    // Empathy monument
    const heartMat = mat({ color: 0xff4d8d, emissive: 0xff4d8d, emissiveIntensity: 0.45 });
    const base = new THREE.Mesh(unit, mat({ color: 0xf8fafc }));
    base.scale.set(0.9, 0.28, 0.9);
    base.position.set(0, 0.2, -2.6);
    extras.add(base);
    const hearts = Math.max(1, stats.hearts);
    for (let i = 0; i < Math.min(6, hearts); i++) {
      const h = new THREE.Mesh(unit, heartMat);
      h.scale.set(0.28, 0.28, 0.28);
      h.position.set(-0.4 + (i % 3) * 0.4, 0.5 + Math.floor(i / 3) * 0.34, -2.6);
      extras.add(h);
    }
  }

  function rebuildMine(progress: number) {
    while (mineTower.children.length) mineTower.remove(mineTower.children[0]);
    const layers = Math.max(1, Math.round(progress * 10));
    const cols = [0x38e8ff, 0xffe135, 0xff4d8d, 0x4ade80, 0xa855f7];
    for (let i = 0; i < layers; i++) {
      const m = mat({ color: cols[i % cols.length], emissive: cols[i % cols.length], emissiveIntensity: 0.18, roughness: 0.4 });
      const b = new THREE.Mesh(unit, m);
      const w = 1.4 - i * 0.06;
      b.scale.set(w, 0.38, w);
      b.position.set(0, 0.3 + i * 0.4, 0);
      mineTower.add(b);
    }
    const ore = mat({ color: 0xffe135, emissive: 0xffe135, emissiveIntensity: 0.8 });
    for (let i = 0; i < 6; i++) {
      const o = new THREE.Mesh(unit, ore);
      o.scale.setScalar(0.16);
      o.position.set(Math.sin(i) * 1.4, 0.8 + (i % 3) * 0.4, Math.cos(i) * 1.4);
      o.userData.ore = true;
      mineTower.add(o);
    }
  }

  function applyMode(next: WorldMode, progress = mineProgress) {
    currentMode = next;
    mineProgress = progress;
    const showCamp = next === 'camp' || next === 'home' || next === 'theater';
    camp.visible = showCamp;
    extras.visible = next === 'camp' || next === 'home';
    mineTower.visible = next === 'mine';
    if (next === 'mine') {
      scene.background.set(0x1b1338);
      scene.fog.color.set(0x1b1338);
      rebuildMine(progress);
    } else if (next === 'theater') {
      scene.background.set(0x3b2478);
      scene.fog.color.set(0x3b2478);
    } else {
      scene.background.set(0x28367a);
      scene.fog.color.set(0x28367a);
      rebuildExtras();
    }
  }

  applyMode(mode);

  const onDown = (e: PointerEvent) => { dragX = e.clientX; };
  const onMove = (e: PointerEvent) => {
    if (dragX == null) return;
    orbit -= (e.clientX - dragX) * 0.009;
    dragX = e.clientX;
  };
  const onUp = () => { dragX = null; };
  const onResize = () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  };
  canvas.addEventListener('pointerdown', onDown);
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('resize', onResize);

  const clockStart = performance.now();
  function animate(now: number) {
    if (!running) return;
    raf = requestAnimationFrame(animate);
    const t = (now - clockStart) * 0.001;
    orbit += 0.0022;
    const radius = currentMode === 'mine' ? 8.4 : currentMode === 'camp' ? 9.4 : 12.2;
    const height = currentMode === 'mine' ? 5.4 : currentMode === 'camp' ? 5.8 : 8.6;
    camPos.lerp(new THREE.Vector3(Math.sin(orbit) * radius, height, Math.cos(orbit) * radius), 0.08);
    camera.position.copy(camPos);
    camera.lookAt(currentMode === 'mine' ? new THREE.Vector3(0, 1.6, 0) : currentMode === 'camp' ? new THREE.Vector3(0, 1.15, 0) : camTarget);

    if (camp.visible) {
      camp.userData.creatureLayer.children.forEach((c) => {
        c.position.y = (c.userData.baseY || 0) + Math.abs(Math.sin(t * 3.8 + (c.userData.hopPhase || 0))) * 0.28;
        c.rotation.y += 0.01;
      });
    }
    if (mineTower.visible) {
      mineTower.children.forEach((ch, i) => {
        if (ch.userData.ore) {
          ch.position.y = 0.8 + (i % 3) * 0.35 + Math.sin(t * 3 + i) * 0.12;
          ch.rotation.y += 0.04;
        }
      });
    }
    renderer.render(scene, camera);
  }
  raf = requestAnimationFrame(animate);

  return {
    setMode: applyMode,
    setMineProgress: (p: number) => {
      mineProgress = p;
      if (currentMode === 'mine') rebuildMine(p);
    },
    dispose: () => {
      running = false;
      cancelAnimationFrame(raf);
      canvas.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
    }
  };
}

void addBox;
void CREATURES;
