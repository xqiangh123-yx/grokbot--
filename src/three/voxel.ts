// @ts-nocheck
import * as THREE from 'three';
import { TEX } from './textures';

// 3D Voxel Builders: Lab, Reactor, 3 Impulsive Monsters, 6 Cool-Word Creatures, Pour Bottle, Camp Island
export const VOX = (() => {
  const unitBox = new THREE.BoxGeometry(1, 1, 1);

  function mat(opts) {
    return new THREE.MeshStandardMaterial(Object.assign({ roughness: 0.72, metalness: 0.08 }, opts));
  }

  function addBox(parent, w, h, d, x, y, z, material, shadow = true) {
    const m = new THREE.Mesh(unitBox, material);
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    if (shadow) { m.castShadow = true; m.receiveShadow = true; }
    parent.add(m);
    return m;
  }

  function buildLab() {
    const g = new THREE.Group();
    const stoneMat = mat({ map: TEX.stoneTile(), roughness: 0.85 });
    const wallMat = mat({ map: TEX.labWall(), roughness: 0.9 });
    const obsMat = mat({ map: TEX.obsidianLava(), emissive: 0x3b1108, emissiveIntensity: 0.45, roughness: 0.6 });
    const woodMat = mat({ map: TEX.woodPlank(), roughness: 0.8 });
    const lavaMat = mat({ color: 0xff6a00, emissive: 0xff4500, emissiveIntensity: 1.4, roughness: 0.3 });

    // 10x10 tiled stone floor
    const floor = new THREE.Group();
    for (let ix = -5; ix <= 4; ix++) {
      for (let iz = -5; iz <= 4; iz++) {
        const b = addBox(floor, 1, 0.5, 1, ix + 0.5, -0.25, iz + 0.5, stoneMat, false);
        b.receiveShadow = true;
      }
    }
    g.add(floor);

    // Central Glowing Alchemy Rune Ring
    const runeMat = mat({ color: 0x38e8ff, emissive: 0x38e8ff, emissiveIntensity: 0.45, roughness: 0.25 });
    const runeGroup = new THREE.Group();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      addBox(runeGroup, 0.34, 0.06, 0.34, Math.cos(a) * 2.05, 0.03, Math.sin(a) * 2.05, runeMat, false);
    }
    g.add(runeGroup);

    // Back Lab Wall (stepped voxel bricks)
    for (let ix = -5; ix <= 4; ix++) {
      for (let iy = 0; iy < 4; iy++) {
        if (iy === 3 && Math.abs(ix) > 2) continue;
        addBox(g, 1, 1, 0.8, ix + 0.5, iy + 0.5, -4.6, wallMat);
      }
    }
    // Side low pillars
    for (let iz = -3; iz <= 1; iz += 2) {
      addBox(g, 0.9, 1.8, 0.9, -4.5, 0.9, iz, wallMat);
      addBox(g, 0.9, 1.8, 0.9, 4.5, 0.9, iz, wallMat);
    }

    // Back-Left Obsidian Alchemy Furnace
    const furnace = new THREE.Group();
    addBox(furnace, 2.2, 2.2, 1.8, -2.9, 1.1, -3.4, obsMat);
    addBox(furnace, 1.2, 1.0, 0.3, -2.9, 0.9, -2.42, lavaMat, false); // glowing mouth
    addBox(furnace, 1.2, 1.1, 1.2, -2.9, 2.75, -3.5, obsMat); // chimney
    g.add(furnace);

    // Back-Right Wooden Crafting Workbench + Potion Bottles
    const bench = new THREE.Group();
    addBox(bench, 2.4, 1.1, 1.3, 2.8, 0.55, -3.5, woodMat);
    const pCols = [0x38e8ff, 0xff4d8d, 0xffe135, 0x4ade80];
    pCols.forEach((col, i) => {
      const pm = mat({ color: col, emissive: col, emissiveIntensity: 0.7, roughness: 0.25 });
      addBox(bench, 0.28, 0.42, 0.28, 2.0 + i * 0.52, 1.31, -3.45, pm, false);
      addBox(bench, 0.16, 0.12, 0.16, 2.0 + i * 0.52, 1.56, -3.45, woodMat, false);
    });
    g.add(bench);

    // Voxel Wall Torches (animated flames)
    const flames = [];
    const torchPos = [[-1.3, 2.3, -4.05], [1.3, 2.3, -4.05], [-4.4, 2.0, -1], [4.4, 2.0, -1]];
    const flameMat = mat({ color: 0xffd028, emissive: 0xff7b00, emissiveIntensity: 0.85, roughness: 0.2 });
    torchPos.forEach(([x, y, z]) => {
      addBox(g, 0.18, 0.58, 0.18, x, y - 0.25, z, woodMat);
      const fl = addBox(g, 0.26, 0.3, 0.26, x, y + 0.14, z, flameMat, false);
      flames.push(fl);
    });

    // 3D Glass Block Reactor Cauldron (sits at x=2.55, z=-0.6)
    const reactor = buildReactor();
    reactor.position.set(2.55, 0, -0.6);
    g.add(reactor);

    // Starry Sky Dome
    const sky = new THREE.Mesh(
      new THREE.SphereGeometry(55, 24, 16),
      new THREE.MeshBasicMaterial({ map: TEX.starSky(), side: THREE.BackSide })
    );
    g.add(sky);

    g.userData = { runeGroup, runeMat, flames, reactor };
    return g;
  }

  function buildReactor() {
    const r = new THREE.Group();
    const obsMat = mat({ map: TEX.obsidianLava(), emissive: 0x3a120a, emissiveIntensity: 0.5 });
    const glassMat = new THREE.MeshStandardMaterial({
      map: TEX.glassFrame(), transparent: true, opacity: 0.26,
      roughness: 0.15, metalness: 0.1, depthWrite: false
    });
    const rimMat = mat({ color: 0x67e8f9, emissive: 0x22d3ee, emissiveIntensity: 0.25, roughness: 0.3 });

    // Pedestal base
    addBox(r, 2.1, 0.48, 2.1, 0, 0.24, 0, obsMat);
    addBox(r, 1.8, 0.22, 1.8, 0, 0.59, 0, rimMat);

    // Glass Cube Tank
    const tank = addBox(r, 1.75, 1.85, 1.75, 0, 1.62, 0, glassMat, false);
    // Corner voxel pillars for Minecraft frame look
    const pMat = mat({ color: 0x334155, metalness: 0.35, roughness: 0.4 });
    for (let sx of [-0.88, 0.88]) for (let sz of [-0.88, 0.88]) {
      addBox(r, 0.14, 1.9, 0.14, sx, 1.62, sz, pMat);
    }
    // Top open collar rim
    addBox(r, 1.95, 0.16, 0.16, 0, 2.58, -0.88, rimMat);
    addBox(r, 1.95, 0.16, 0.16, 0, 2.58, 0.88, rimMat);
    addBox(r, 0.16, 0.16, 1.95, -0.88, 2.58, 0, rimMat);
    addBox(r, 0.16, 0.16, 1.95, 0.88, 2.58, 0, rimMat);

    // Liquid Volume inside reactor
    const liqMat = new THREE.MeshStandardMaterial({
      color: 0x06b6d4, emissive: 0x0284c7, emissiveIntensity: 0.28,
      transparent: true, opacity: 0.84, roughness: 0.2
    });
    const liquid = new THREE.Mesh(unitBox, liqMat);
    liquid.scale.set(1.52, 0.22, 1.52);
    liquid.position.set(0, 0.84, 0);
    r.add(liquid);

    // 3 Energy Crystals stored inside (hidden until smash finishes)
    const crystals = [];
    const cCols = [0xff4d8d, 0xffe135, 0x38e8ff];
    for (let i = 0; i < 3; i++) {
      const cm = mat({ color: cCols[i], emissive: cCols[i], emissiveIntensity: 0.45, roughness: 0.2 });
      const c = new THREE.Mesh(unitBox, cm);
      c.scale.set(0.32, 0.32, 0.32);
      c.position.set((i - 1) * 0.42, 1.3 + (i % 2) * 0.25, (i === 1 ? 0.25 : -0.18));
      c.visible = false;
      r.add(c);
      crystals.push(c);
    }

    r.userData = { tank, liquid, liqMat, crystals, targetLevel: 0.22, targetColor: new THREE.Color(0x38e8ff) };
    return r;
  }

  function buildMonster(type) {
    const m = new THREE.Group();
    const palettes = {
      volcano: ['#b91c1c', '#991b1b', '#dc2626', '#7f1d1d'],
      thunder: ['#6d28d9', '#5b21b6', '#7c3aed', '#4c1d95'],
      lion:    ['#ea580c', '#c2410c', '#f97316', '#9a3412']
    };
    const bodyTex = TEX.noiseBlock('mbody_' + type, palettes[type], type === 'volcano' ? 811 : type === 'thunder' ? 812 : 813);
    const bodyMat = mat({ map: bodyTex, roughness: 0.65 });
    const faceMat = mat({ map: TEX.monsterFace(type), roughness: 0.55 });
    const darkMat = mat({ color: 0x1e1633, roughness: 0.55 });
    const accentCol = type === 'volcano' ? 0xff9500 : type === 'thunder' ? 0x38e8ff : 0xffe135;
    const accentMat = mat({ color: accentCol, emissive: accentCol, emissiveIntensity: 0.85, roughness: 0.3 });

    const bodyGroup = new THREE.Group();
    m.add(bodyGroup);

    // Chunky Legs
    addBox(bodyGroup, 0.55, 0.65, 0.55, -0.45, 0.32, 0, darkMat);
    addBox(bodyGroup, 0.55, 0.65, 0.55,  0.45, 0.32, 0, darkMat);

    // Big Chunky Torso + Pixel Face on front (+Z)
    const headMats = [bodyMat, bodyMat, bodyMat, bodyMat, faceMat, bodyMat];
    const torso = new THREE.Mesh(unitBox, headMats);
    torso.scale.set(1.75, 1.65, 1.45);
    torso.position.set(0, 1.45, 0);
    torso.castShadow = true; torso.receiveShadow = true;
    bodyGroup.add(torso);

    // Waving Arms
    const armL = addBox(bodyGroup, 0.48, 0.95, 0.48, -1.16, 1.45, 0.15, bodyMat);
    const armR = addBox(bodyGroup, 0.48, 0.95, 0.48,  1.16, 1.45, 0.15, bodyMat);
    addBox(bodyGroup, 0.52, 0.3, 0.52, -1.16, 0.92, 0.25, accentMat);
    addBox(bodyGroup, 0.52, 0.3, 0.52,  1.16, 0.92, 0.25, accentMat);

    // Distinct Silhouette Headgear per monster!
    if (type === 'volcano') {
      // Volcano crater rim + glowing lava core + 2 curved horns
      addBox(bodyGroup, 1.25, 0.35, 1.1, 0, 2.42, 0, darkMat);
      addBox(bodyGroup, 0.8, 0.28, 0.72, 0, 2.52, 0, accentMat, false);
      addBox(bodyGroup, 0.32, 0.62, 0.32, -0.78, 2.55, 0, accentMat);
      addBox(bodyGroup, 0.32, 0.62, 0.32,  0.78, 2.55, 0, accentMat);
    } else if (type === 'thunder') {
      // Tall yellow lightning crown + cyan shoulder zaps
      const boltMat = mat({ color: 0xffe135, emissive: 0xffb800, emissiveIntensity: 1.0 });
      addBox(bodyGroup, 0.3, 0.75, 0.28, -0.45, 2.6, 0, boltMat);
      addBox(bodyGroup, 0.36, 0.95, 0.3, 0, 2.72, 0.05, boltMat);
      addBox(bodyGroup, 0.3, 0.75, 0.28,  0.45, 2.6, 0, boltMat);
      addBox(bodyGroup, 0.5, 0.24, 0.5, -1.15, 2.02, 0, accentMat);
      addBox(bodyGroup, 0.5, 0.24, 0.5,  1.15, 2.02, 0, accentMat);
    } else {
      // Wild voxel lion mane ring + megaphone snout
      const maneMat = mat({ color: 0xffb800, emissive: 0xd97706, emissiveIntensity: 0.35 });
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        addBox(bodyGroup, 0.48, 0.48, 0.42, Math.cos(a) * 1.05, 1.55 + Math.sin(a) * 0.95, -0.22, maneMat);
      }
      addBox(bodyGroup, 0.72, 0.42, 0.48, 0, 1.08, 0.85, accentMat);
    }

    // 8 Detachable Dark Spikes (pop off physically on each hit!)
    const spikeMat = mat({ color: 0x181028, emissive: 0x4c1d95, emissiveIntensity: 0.35, roughness: 0.4 });
    const spikes = [];
    const spCoords = [
      [-0.95, 2.1, 0.4], [0.95, 2.1, 0.4], [-1.05, 1.4, -0.35], [1.05, 1.4, -0.35],
      [-0.55, 2.35, -0.5], [0.55, 2.35, -0.5], [0, 1.9, -0.85], [0, 1.1, -0.85]
    ];
    spCoords.forEach(([x, y, z]) => {
      const sp = addBox(bodyGroup, 0.34, 0.52, 0.34, x, y, z, spikeMat);
      sp.rotation.set((Math.random() - 0.5) * 0.6, 0, x < 0 ? 0.5 : -0.5);
      spikes.push(sp);
    });

    m.userData = { type, bodyGroup, torso, armL, armR, spikes, materials: [bodyMat, faceMat, darkMat, accentMat] };
    return m;
  }

  function buildPourBottle(reagentId) {
    const b = new THREE.Group();
    const cols = { soda: 0x38e8ff, lemon: 0xfacc15, volcano: 0xff5722, rainbow: 0xff4d8d };
    const col = cols[reagentId] || 0x38e8ff;
    const glassM = mat({ color: 0xffffff, transparent: true, opacity: 0.6, roughness: 0.1 });
    const liqM = mat({ color: col, emissive: col, emissiveIntensity: 0.35, roughness: 0.25 });
    const corkM = mat({ map: TEX.woodPlank() });
    addBox(b, 0.62, 0.72, 0.62, 0, 0, 0, liqM, false);
    addBox(b, 0.72, 0.84, 0.72, 0, 0.04, 0, glassM, false);
    addBox(b, 0.32, 0.35, 0.32, 0, 0.6, 0, glassM, false);
    // open bottle neck for pouring
    return b;
  }

  function buildCreature(id) {
    const c = new THREE.Group();
    const faceMat = mat({ map: TEX.creatureFace(id), roughness: 0.45 });
    const whiteMat = mat({ color: 0xffffff, roughness: 0.4 });
    const goldMat = mat({ color: 0xffe135, emissive: 0xffb800, emissiveIntensity: 0.65, roughness: 0.25 });

    if (id === 'soda_lemon') {
      // 汽水火箭
      const mint = mat({ color: 0x38bdf8, roughness: 0.35 });
      const red = mat({ color: 0xf43f5e, roughness: 0.4 });
      const body = new THREE.Mesh(unitBox, [mint, mint, mint, mint, faceMat, mint]);
      body.scale.set(1.15, 1.45, 1.15); body.position.set(0, 1.18, 0); body.castShadow = true; c.add(body);
      addBox(c, 0.85, 0.48, 0.85, 0, 2.12, 0, red);
      addBox(c, 0.46, 0.42, 0.46, 0, 2.55, 0, whiteMat);
      // Side rocket fins
      addBox(c, 0.38, 0.72, 0.24, -0.75, 0.72, 0, red);
      addBox(c, 0.38, 0.72, 0.24,  0.75, 0.72, 0, red);
      // Glowing fizz thruster
      addBox(c, 0.72, 0.32, 0.72, 0, 0.3, 0, goldMat, false);
    } else if (id === 'volcano_lemon') {
      // 护目镜小火山龙
      const coral = mat({ color: 0xfb7185, roughness: 0.5 });
      const teal = mat({ color: 0x2dd4bf, emissive: 0x14b8a6, emissiveIntensity: 0.6, roughness: 0.2 });
      const belly = mat({ color: 0xfef08a, roughness: 0.5 });
      addBox(c, 0.42, 0.48, 0.48, -0.36, 0.24, 0, coral);
      addBox(c, 0.42, 0.48, 0.48,  0.36, 0.24, 0, coral);
      const head = new THREE.Mesh(unitBox, [coral, coral, coral, coral, faceMat, coral]);
      head.scale.set(1.35, 1.25, 1.25); head.position.set(0, 1.12, 0); head.castShadow = true; c.add(head);
      addBox(c, 0.82, 0.55, 0.25, 0, 0.78, 0.58, belly);
      // Cool turquoise goggles on forehead
      addBox(c, 1.42, 0.32, 0.32, 0, 1.72, 0.55, teal);
      addBox(c, 0.42, 0.42, 0.15, -0.34, 1.72, 0.7, whiteMat);
      addBox(c, 0.42, 0.42, 0.15,  0.34, 1.72, 0.7, whiteMat);
      // Mini wings + volcano chimney crown
      addBox(c, 0.55, 0.48, 0.18, -0.92, 1.2, -0.2, goldMat);
      addBox(c, 0.55, 0.48, 0.18,  0.92, 1.2, -0.2, goldMat);
      addBox(c, 0.56, 0.36, 0.56, 0, 1.92, -0.05, mat({ color: 0x334155 }));
      addBox(c, 0.34, 0.22, 0.34, 0, 2.15, -0.05, goldMat, false);
    } else if (id === 'rainbow_soda') {
      // 七彩弹弹史莱姆
      const pink = mat({ color: 0xf472b6, roughness: 0.25 });
      const cyan = mat({ color: 0x38e8ff, roughness: 0.25 });
      const mint = mat({ color: 0x4ade80, roughness: 0.25 });
      addBox(c, 1.65, 0.46, 1.55, 0, 0.23, 0, cyan);
      addBox(c, 1.48, 0.46, 1.42, 0, 0.69, 0, mint);
      const top = new THREE.Mesh(unitBox, [pink, pink, goldMat, pink, faceMat, pink]);
      top.scale.set(1.32, 0.96, 1.28); top.position.set(0, 1.38, 0); top.castShadow = true; c.add(top);
      // Floating bubble crown
      addBox(c, 0.34, 0.34, 0.34, -0.42, 2.12, 0.15, cyan, false);
      addBox(c, 0.42, 0.42, 0.42, 0.1, 2.28, -0.1, goldMat, false);
      addBox(c, 0.28, 0.28, 0.28, 0.52, 2.04, 0.2, pink, false);
    } else if (id === 'rainbow_lemon') {
      // 酸甜柠檬闪电侠
      const lemon = mat({ color: 0xfacc15, roughness: 0.35 });
      const red = mat({ color: 0xef4444, roughness: 0.4 });
      const leaf = mat({ color: 0x22c55e, roughness: 0.5 });
      addBox(c, 0.38, 0.52, 0.38, -0.32, 0.26, 0, red);
      addBox(c, 0.38, 0.52, 0.38,  0.32, 0.26, 0, red);
      const body = new THREE.Mesh(unitBox, [lemon, lemon, lemon, lemon, faceMat, lemon]);
      body.scale.set(1.28, 1.32, 1.15); body.position.set(0, 1.18, 0); body.castShadow = true; c.add(body);
      // Green leaf crest
      addBox(c, 0.26, 0.46, 0.26, 0, 2.05, 0, leaf);
      addBox(c, 0.52, 0.22, 0.26, 0.28, 2.18, 0, leaf);
      // Fluttering Superhero Cape
      const cape = addBox(c, 1.25, 1.15, 0.16, 0, 1.05, -0.72, red);
      cape.rotation.x = 0.25;
      addBox(c, 0.32, 0.55, 0.32, -0.82, 1.18, 0.18, lemon);
      addBox(c, 0.32, 0.55, 0.32,  0.82, 1.18, 0.18, lemon);
    } else if (id === 'volcano_soda') {
      // 蘑菇云爆米花大厨
      const bucket = mat({ map: TEX.popcornStripe(), roughness: 0.55 });
      const faceBlock = mat({ color: 0xfde68a, roughness: 0.5 });
      addBox(c, 1.32, 0.88, 1.22, 0, 0.44, 0, bucket);
      const head = new THREE.Mesh(unitBox, [faceBlock, faceBlock, whiteMat, faceBlock, faceMat, faceBlock]);
      head.scale.set(1.18, 0.92, 1.12); head.position.set(0, 1.34, 0); head.castShadow = true; c.add(head);
      // Puffy popcorn chef hat!
      const puffs = [[0, 2.12, 0, 0.72], [-0.46, 1.98, 0.18, 0.52], [0.46, 1.98, 0.18, 0.52], [0, 2.02, -0.38, 0.56], [-0.28, 2.34, -0.05, 0.46], [0.3, 2.3, 0.1, 0.44]];
      puffs.forEach(([x,y,z,s], i) => addBox(c, s, s, s, x, y, z, i % 2 === 0 ? whiteMat : goldMat));
      // Golden spoon
      addBox(c, 0.16, 1.1, 0.16, 0.92, 1.25, 0.25, goldMat);
      addBox(c, 0.38, 0.38, 0.18, 0.92, 1.85, 0.25, goldMat);
    } else {
      // 岩浆棉花糖骑士 (volcano_rainbow)
      const armor = mat({ color: 0xfb923c, metalness: 0.25, roughness: 0.35 });
      const pink = mat({ color: 0xf9a8d4, roughness: 0.4 });
      const cyan = mat({ color: 0x38e8ff, emissive: 0x06b6d4, emissiveIntensity: 0.6 });
      addBox(c, 0.42, 0.55, 0.42, -0.34, 0.27, 0, armor);
      addBox(c, 0.42, 0.55, 0.42,  0.34, 0.27, 0, armor);
      const helm = new THREE.Mesh(unitBox, [armor, armor, armor, armor, faceMat, armor]);
      helm.scale.set(1.26, 1.26, 1.2); helm.position.set(0, 1.18, 0); helm.castShadow = true; c.add(helm);
      // Rainbow helmet plume
      addBox(c, 0.26, 0.46, 0.72, 0, 2.02, -0.1, pink);
      addBox(c, 0.26, 0.32, 0.52, 0, 2.26, -0.22, cyan);
      // Giant Pink-and-White Marshmallow Greatsword!
      const sword = new THREE.Group();
      sword.position.set(0.96, 1.15, 0.35);
      sword.rotation.z = -0.22;
      addBox(sword, 0.22, 0.42, 0.22, 0, -0.25, 0, goldMat);
      addBox(sword, 0.62, 0.16, 0.24, 0, 0.02, 0, goldMat);
      addBox(sword, 0.4, 0.48, 0.4, 0, 0.34, 0, pink);
      addBox(sword, 0.4, 0.48, 0.4, 0, 0.82, 0, whiteMat);
      addBox(sword, 0.36, 0.44, 0.36, 0, 1.28, 0, pink);
      c.add(sword);
    }

    c.userData = { id, baseY: 0 };
    return c;
  }

  function buildCamp() {
    const g = new THREE.Group();
    const gTop = mat({ map: TEX.grassTop(), roughness: 0.88 });
    const gSide = mat({ map: TEX.grassSide(), roughness: 0.88 });
    const dirt = mat({ color: 0x7a4d2c, roughness: 0.92 });
    const grassMats = [gSide, gSide, gTop, dirt, gSide, gSide];

    // 9x9 Voxel Grass Island
    for (let ix = -4; ix <= 4; ix++) {
      for (let iz = -4; iz <= 4; iz++) {
        if (Math.abs(ix) === 4 && Math.abs(iz) === 4) continue; // rounded voxel corners
        const b = new THREE.Mesh(unitBox, grassMats);
        b.scale.set(1, 0.9, 1);
        b.position.set(ix, -0.45, iz);
        b.receiveShadow = true;
        g.add(b);
      }
    }

    // Central Golden Star Pedestal
    const goldMat = mat({ color: 0xffe135, emissive: 0xffb800, emissiveIntensity: 0.22, roughness: 0.35 });
    addBox(g, 2.2, 0.26, 2.2, 0, 0.13, 0, goldMat);

    // 3 Minecraft-style Voxel Oak Trees around the back rim
    const barkMat = mat({ map: TEX.oakBark(), roughness: 0.9 });
    const leafMat = mat({ map: TEX.leafBlock(), roughness: 0.82 });
    const trees = [[-3.2, -3.1, 1.0], [3.3, -2.9, 1.15], [-3.4, 2.4, 0.85]];
    trees.forEach(([tx, tz, sc]) => {
      const tr = new THREE.Group();
      addBox(tr, 0.65, 2.2, 0.65, 0, 1.1, 0, barkMat);
      addBox(tr, 2.1, 1.1, 2.1, 0, 2.4, 0, leafMat);
      addBox(tr, 1.4, 0.8, 1.4, 0, 3.2, 0, leafMat);
      tr.scale.setScalar(sc);
      tr.position.set(tx, 0, tz);
      g.add(tr);
    });

    // Warm Voxel Lantern Posts
    const woodMat = mat({ map: TEX.woodPlank() });
    const lampMat = mat({ color: 0xfff59d, emissive: 0xffb800, emissiveIntensity: 0.65 });
    [[-2.2, 1.8], [2.4, 1.9], [0, -3.5]].forEach(([lx, lz]) => {
      addBox(g, 0.24, 1.5, 0.24, lx, 0.75, lz, woodMat);
      addBox(g, 0.46, 0.46, 0.46, lx, 1.65, lz, lampMat, false);
    });

    // Fluffy Voxel Clouds floating high
    const cloudMat = mat({ color: 0xffffff, emissive: 0xe0f2fe, emissiveIntensity: 0.25, roughness: 0.9 });
    [[-4.5, 6.2, -5.5, 2.8], [3.8, 6.8, -6.2, 3.2], [0.2, 7.4, -7.0, 2.4]].forEach(([x, y, z, w]) => {
      addBox(g, w, 0.6, 1.4, x, y, z, cloudMat, false);
    });

    const creatureLayer = new THREE.Group();
    g.add(creatureLayer);
    g.userData = { creatureLayer };
    return g;
  }

  return { buildLab, buildMonster, buildPourBottle, buildCreature, buildCamp, unitBox, mat };
})();
