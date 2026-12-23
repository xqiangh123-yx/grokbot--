// @ts-nocheck
import * as THREE from 'three';
import { AUDIO } from '../audio/engine';
import { VOX } from '../three/voxel';
import { VFX2D } from '../three/vfx2d';

let rafId = 0;
let running = false;
let cleanupFns = [];

function on(target, type, handler, opts) {
  target.addEventListener(type, handler, opts);
  cleanupFns.push(() => target.removeEventListener(type, handler, opts));
}

export function stopAlchemyGame() {
  running = false;
  if (rafId) cancelAnimationFrame(rafId);
  rafId = 0;
  cleanupFns.forEach((fn) => fn());
  cleanupFns = [];
  try { AUDIO.stopCurrentVoice(); } catch {}
}

export function startAlchemyGame(hooks = {}) {
  if (running) stopAlchemyGame();
  running = true;
  cleanupFns = [];

  // === Game Data (8yo 2nd-Grade Upgrade!) ===
  const MONSTERS = {
    volcano: {
      name: '臭气火山怪', ico: '💨', voice: 'spawn_volcano', color: '#ff5722',
      debris: [0x991b1b, 0xff5722, 0x1e1633, 0xffb800],
      attrName: '💨 臭气系',
      chemHint: '🧪 臭气系弱点：用【小苏打(碱) + 柠檬汁(酸)】酸碱产气中和可得 S 级！',
      counterKey: 'lemon_soda'
    },
    thunder: {
      name: '毒雾雷暴怪', ico: '⚡', voice: 'spawn_thunder', color: '#8b5cf6',
      debris: [0x5b21b6, 0x38e8ff, 0x1e1633, 0xffe135],
      attrName: '☠️ 毒雾系',
      chemHint: '🔥 毒雾系弱点：用【火山粉(热能) + 柠檬汁(酸催化)】高温净化可得 S 级！',
      counterKey: 'lemon_volcano'
    },
    lion: {
      name: '噪音大吼怪', ico: '🌪️', voice: 'spawn_lion', color: '#ff9800',
      debris: [0xc2410c, 0xffb800, 0x1e1633, 0xef4444],
      attrName: '🔊 噪音系',
      chemHint: '🌈 噪音系弱点：用【彩虹糖豆(炫彩) + 小苏打(产气)】泡泡封音可得 S 级！',
      counterKey: 'rainbow_soda'
    }
  };

  const REAGENTS = {
    soda:    { name: '小苏打',   chem: 'NaHCO₃碱',  ico: '🧪', color: 0x06b6d4, css: '#67e8f9', voice: 'pour_soda',    sfxWord: '呲——！' },
    lemon:   { name: '柠檬汁',   chem: '柠檬酸催化', ico: '🍋', color: 0xeab308, css: '#fde047', voice: 'pour_lemon',   sfxWord: '咕噜咕噜!' },
    volcano: { name: '火山粉',   chem: '热能氧化',   ico: '🌋', color: 0xea580c, css: '#fb923c', voice: 'pour_volcano', sfxWord: '轰呲!!' },
    rainbow: { name: '彩虹糖豆', chem: '炫彩封音',   ico: '🌈', color: 0xec4899, css: '#f472b6', voice: 'pour_rainbow', sfxWord: '扑通!!' }
  };

  const RECIPES = {
    'lemon_soda': {
      id: 'soda_lemon', ico: '🚀', name: '汽水火箭神兽', phrase: '哎呀我的二氧化碳！', voice: 'c_soda_lemon',
      fact: '🧪 <b>真实化学彩蛋</b>：小苏打（NaHCO₃）遇到柠檬酸，会发生酸碱中和，真的会疯狂冒出大量二氧化碳（CO₂）气泡！'
    },
    'lemon_volcano': {
      id: 'volcano_lemon', ico: '🦖', name: '护目镜小火山龙', phrase: '火山要打喷嚏啦！', voice: 'c_volcano_lemon',
      fact: '🔥 <b>真实化学彩蛋</b>：氧化放热加上酸性催化，会瞬间释放大量热能水蒸气，就像地壳下的小火山喷发一样！'
    },
    'rainbow_soda': {
      id: 'rainbow_soda', ico: '🫧', name: '七彩弹弹史莱姆', phrase: '彩虹泡泡糖！', voice: 'c_rainbow_soda',
      fact: '🌈 <b>真实化学彩蛋</b>：二氧化碳气泡裹住糖微粒能形成多孔蜂窝结构，多孔材料在科学里真的能吸收刺耳噪音！'
    },
    'lemon_rainbow': {
      id: 'rainbow_lemon', ico: '⚡', name: '酸甜柠檬闪电侠', phrase: '酸甜柠檬闪电侠！', voice: 'c_rainbow_lemon',
      fact: '⚡ <b>真实化学彩蛋</b>：柠檬酸溶液里充满自由移动的离子，不仅能让色素快速扩散，还能当简易水果电池的电解质！'
    },
    'soda_volcano': {
      id: 'volcano_soda', ico: '🍿', name: '爆米花大厨神兽', phrase: '蘑菇云爆米花！', voice: 'c_volcano_soda',
      fact: '🍿 <b>真实化学彩蛋</b>：小苏打受热会分解出二氧化碳气体，就像玉米粒里的水分受热变成高压水蒸气“砰”地炸开！'
    },
    'rainbow_volcano': {
      id: 'volcano_rainbow', ico: '⚔️', name: '岩浆棉花糖骑士', phrase: '岩浆棉花糖骑士！', voice: 'c_volcano_rainbow',
      fact: '⚔️ <b>真实化学彩蛋</b>：蔗糖微粒受热到 160℃ 以上会发生焦糖化反应，再遇高温气体膨胀就会拉出香甜的棉花糖丝！'
    }
  };
  const ALL_CREATURE_LIST = Object.values(RECIPES);

  // 15 authentic 8yo 2nd-grade math questions (times tables, 2-digit carry/borrow, mul+add/sub)
  const MATH_BANK = [
    { q: '6 × 7 = ?', ans: 42, wrong: [36, 48] },
    { q: '8 × 9 = ?', ans: 72, wrong: [64, 81] },
    { q: '7 × 4 = ?', ans: 28, wrong: [24, 32] },
    { q: '9 × 6 = ?', ans: 54, wrong: [45, 56] },
    { q: '8 × 7 = ?', ans: 56, wrong: [54, 63] },
    { q: '6 × 8 = ?', ans: 48, wrong: [42, 54] },
    { q: '34 + 28 = ?', ans: 62, wrong: [52, 64] },
    { q: '63 - 27 = ?', ans: 36, wrong: [46, 34] },
    { q: '47 + 35 = ?', ans: 82, wrong: [72, 84] },
    { q: '81 - 36 = ?', ans: 45, wrong: [55, 47] },
    { q: '56 + 29 = ?', ans: 85, wrong: [75, 87] },
    { q: '4 × 6 + 5 = ?', ans: 29, wrong: [24, 31] },
    { q: '3 × 8 - 4 = ?', ans: 20, wrong: [24, 18] },
    { q: '5 × 7 + 6 = ?', ans: 41, wrong: [35, 43] },
    { q: '9 × 4 - 8 = ?', ans: 28, wrong: [32, 26] }
  ];

  // Ranks for 8yo progression (reward only, never deduct!)
  const RANKS = [
    { min: 0,   ico: '🧪', title: '见习炼金师' },
    { min: 120, ico: '🔬', title: '酸碱小博士' },
    { min: 260, ico: '⚡', title: '酷词指挥官' },
    { min: 450, ico: '👑', title: '传奇方块炼金王' }
  ];

  const DEFAULT_WORDS = [
    {
      id: 'w_pipi', word: '屁屁', scene: '想逗全班同学大笑时',
      scenarioText: '想逗全班同学大笑，嘴巴差点飙出',
      hurtDistractor: '你们都是大笨猪！',
      empBefore: '😟 同桌原本会皱眉捂耳朵：“好幼稚好难听！”',
      empAfter: '😂 全班哈哈大笑：“什么二氧化碳，笑死我了！”',
      monsterType: 'volcano', recReagents: ['soda', 'lemon'], builtinKey: 'pipi'
    },
    {
      id: 'w_xiaochou', word: '小臭', scene: '课间搭的方块塔被碰倒气炸时',
      scenarioText: '课间搭的方块塔被同桌不小心碰倒了，气得脱口想喊',
      hurtDistractor: '滚开！再也不跟你玩！',
      empBefore: '😢 同桌原本会吓得委屈红眼眶：“我不是故意的…”',
      empAfter: '😆 同桌破涕为笑：“哈哈火山喷嚏！我帮你一起重搭！”',
      monsterType: 'thunder', recReagents: ['volcano', 'lemon'], builtinKey: 'xiaochou'
    },
    {
      id: 'w_jiji', word: '叽叽', scene: '游戏连输两把心态炸了时',
      scenarioText: '游戏连输两把心态炸了，忍不住想狂喊',
      hurtDistractor: '破游戏，全怪垃圾队友！',
      empBefore: '😣 队友原本会难过不敢说话：“那我不玩了…”',
      empAfter: '😄 队友笑成一团：“彩虹泡泡糖太逗了，再来一把翻盘！”',
      monsterType: 'lion', recReagents: ['rainbow', 'soda'], builtinKey: 'jiji'
    }
  ];

  const SMASH_WORDS = ['哐当!!', '砰!!', '咔嚓!!', '咚!!', '碎啦!!', '连打!!'];
  const WORDS_KEY = 'kuci_3d_v2_words';
  const MAPPINGS_KEY = 'kuci_3d_v2_mappings';
  const RANK_KEY = 'kuci_3d_v2_rank';

  // === Persistence ===
  function loadWords() {
    try {
      const raw = JSON.parse(localStorage.getItem(WORDS_KEY) || 'null');
      if (Array.isArray(raw) && raw.length > 0) return raw;
    } catch {}
    return DEFAULT_WORDS.map(w => Object.assign({}, w));
  }
  function saveWords() {
    try { localStorage.setItem(WORDS_KEY, JSON.stringify(wordbook)); } catch {}
  }
  function loadMappings() {
    try {
      const raw = JSON.parse(localStorage.getItem(MAPPINGS_KEY) || '[]');
      return Array.isArray(raw) ? raw : [];
    } catch { return []; }
  }
  function saveMappingRecord(rec) {
    mappings = mappings.filter(m => !(m.badWord === rec.badWord && m.creatureId === rec.creatureId));
    mappings.unshift(rec);
    try { localStorage.setItem(MAPPINGS_KEY, JSON.stringify(mappings)); } catch {}
    if (hooks.onMapping) hooks.onMapping(rec);
    renderEntryWords();
    updateDexUI();
  }
  function loadXp() {
    try { return Math.max(0, parseInt(localStorage.getItem(RANK_KEY) || '0', 10) || 0); } catch { return 0; }
  }
  function addXp(delta) {
    totalXp += delta;
    try { localStorage.setItem(RANK_KEY, String(totalXp)); } catch {}
    updateRankPill();
  }
  function getRankInfo(xp) {
    let r = RANKS[0];
    for (const item of RANKS) { if (xp >= item.min) r = item; }
    return r;
  }
  function getCollectedIds() {
    const ids = [];
    for (const m of mappings) {
      if (!ids.includes(m.creatureId)) ids.push(m.creatureId);
    }
    return ids;
  }
  function getMappingForWord(word) { return mappings.find(m => m.badWord === word) || null; }
  function getMappingForCreature(cid) { return mappings.find(m => m.creatureId === cid) || null; }

  // === State ===
  let wordbook = loadWords();
  let mappings = loadMappings();
  let totalXp = loadXp();

  let phase = 'entry'; // entry | smash | shatter_wait | pour | math | ignite | reveal | scenario | shout | camp
  let currentWordObj = wordbook[0];
  let currentMonster = null;
  let monsterMesh = null;
  let wordSealSprite = null;
  let weakRingMesh = null;
  let monsterHp = 10;
  const MAX_HP = 10;
  let combo = 0;
  let critHits = 0;
  let weakTimer = 0;
  let weakActive = false;
  let monsterDropY = 0;
  let monsterHitFlash = 0;
  let monsterSquash = 0;

  let poured = [];
  let pourAnim = null;
  let chemIsS = false;
  let mathAnswer = 42;
  let mathOverclockLeft = 8.0;
  let mathOverclockWon = false;
  let mathFirstTry = true;
  let currentRecipe = null;
  let heroCreature = null;
  let auraRing = null;

  let scenarioSolved = false;
  let scenarioFirstTry = true;
  let barragePct = 0;
  let shoutPct = 0;
  let shoutDone = false;
  let shoutHoldInterval = null;
  let micStream = null, micAnalyser = null, micData = null, micActive = false;

  let campOrbitAngle = 0.25;
  let campDragStartX = null;
  let selectedCampCid = null;

  let editingWordId = null;
  let modalMonsterType = 'volcano';

  // === Three.js Setup ===
  const glCanvas = document.getElementById('gl-canvas');
  const renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1b1338);
  scene.fog = new THREE.FogExp2(0x1b1338, 0.022);

  const camera = new THREE.PerspectiveCamera(44, window.innerWidth / window.innerHeight, 0.1, 80);
  const camPos = new THREE.Vector3(0.4, 4.6, 10.6);
  const camTarget = new THREE.Vector3(0.3, 1.25, -0.5);
  const camGoalPos = camPos.clone();
  const camGoalTarget = camTarget.clone();
  camera.position.copy(camPos);
  camera.lookAt(camTarget);

  const hemi = new THREE.HemisphereLight(0xd8e4ff, 0x3a2666, 0.9);
  scene.add(hemi);
  const keyLight = new THREE.DirectionalLight(0xfff1d6, 1.15);
  keyLight.position.set(6, 11, 7);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 1; keyLight.shadow.camera.far = 30;
  keyLight.shadow.camera.left = -8; keyLight.shadow.camera.right = 8;
  keyLight.shadow.camera.top = 8; keyLight.shadow.camera.bottom = -8;
  scene.add(keyLight);

  const rimLight = new THREE.PointLight(0x38e8ff, 1.8, 16);
  rimLight.position.set(-4.5, 4.5, -3.5);
  scene.add(rimLight);
  const reactorGlow = new THREE.PointLight(0xffe135, 1.4, 10);
  reactorGlow.position.set(2.55, 2.2, 0.4);
  scene.add(reactorGlow);

  // === Worlds ===
  const labGroup = VOX.buildLab();
  scene.add(labGroup);
  const reactor = labGroup.userData.reactor;

  const campGroup = VOX.buildCamp();
  campGroup.visible = false;
  scene.add(campGroup);

  const actorLayer = new THREE.Group();
  scene.add(actorLayer);
  const fx3dLayer = new THREE.Group();
  scene.add(fx3dLayer);

  // === 3D Comic Dark-Smoke Word Seal Plaque (Sprite) ===
  function createWordSealTexture(word, crackLevel) {
    const c = document.createElement('canvas');
    c.width = 400; c.height = 160;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, c.width, c.height);

    ctx.fillStyle = 'rgba(20, 12, 38, 0.92)';
    const puffs = [[55,80,38],[125,38,34],[200,32,38],[275,38,34],[345,80,38],[285,124,32],[200,128,36],[115,124,32]];
    for (const [px, py, pr] of puffs) {
      ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill();
    }

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(38, 28, 324, 104, 22);
    const grad = ctx.createLinearGradient(0, 28, 0, 132);
    grad.addColorStop(0, '#2a184a');
    grad.addColorStop(1, '#120b24');
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.lineWidth = 8;
    ctx.strokeStyle = crackLevel >= 2 ? '#ffe135' : '#ff4d4f';
    ctx.stroke();

    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(255,225,53,0.45)';
    ctx.strokeRect(50, 40, 300, 80);

    const label = '【' + word + '】';
    const fontSize = label.length > 5 ? 42 : 54;
    ctx.font = '900 ' + fontSize + 'px "PingFang SC","Microsoft YaHei",sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#090614';
    ctx.strokeText(label, 200, 82);
    ctx.fillStyle = '#ffe135';
    ctx.fillText(label, 200, 82);

    if (crackLevel >= 1) {
      ctx.strokeStyle = '#38e8ff'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(95, 28); ctx.lineTo(118, 62); ctx.lineTo(104, 88); ctx.lineTo(132, 132); ctx.stroke();
    }
    if (crackLevel >= 2) {
      ctx.strokeStyle = '#ffe135'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(302, 28); ctx.lineTo(278, 68); ctx.lineTo(294, 96); ctx.lineTo(264, 132); ctx.stroke();
    }
    if (crackLevel >= 3) {
      ctx.strokeStyle = '#ff4d8d'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(196, 28); ctx.lineTo(212, 74); ctx.lineTo(188, 102); ctx.lineTo(218, 132); ctx.stroke();
    }
    ctx.restore();

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function updateWordSeal(word, crackLevel) {
    if (!monsterMesh) return;
    const tex = createWordSealTexture(word, crackLevel);
    if (!wordSealSprite) {
      const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
      wordSealSprite = new THREE.Sprite(mat);
      wordSealSprite.position.set(0, 2.75, 0.25);
      wordSealSprite.scale.set(2.15, 0.86, 1);
      wordSealSprite.renderOrder = 20;
      monsterMesh.add(wordSealSprite);
    } else {
      if (wordSealSprite.material.map) wordSealSprite.material.map.dispose();
      wordSealSprite.material.map = tex;
      wordSealSprite.material.needsUpdate = true;
    }
  }

  function attachWeakspotRing() {
    if (!monsterMesh) return;
    const grp = new THREE.Group();
    const outer = new THREE.Mesh(
      new THREE.TorusGeometry(0.95, 0.09, 10, 28),
      new THREE.MeshBasicMaterial({ color: 0xffe135, transparent: true, opacity: 0.95 })
    );
    const inner = new THREE.Mesh(
      new THREE.RingGeometry(0.55, 0.72, 24),
      new THREE.MeshBasicMaterial({ color: 0x38e8ff, side: THREE.DoubleSide, transparent: true, opacity: 0.75 })
    );
    grp.add(outer, inner);
    grp.position.set(0, 1.35, 1.12);
    grp.visible = false;
    monsterMesh.add(grp);
    weakRingMesh = grp;
  }

  // === 3D Physics Voxel Particle System ===
  const particles = [];
  const particleGeo = new THREE.BoxGeometry(1, 1, 1);
  function spawnVoxelBurst(origin, count, colors, opts = {}) {
    const speed = opts.speed || 5.2;
    const up = opts.up || 5.0;
    const size = opts.size || 0.22;
    const life = opts.life || 1.1;
    for (let i = 0; i < count; i++) {
      const col = colors[i % colors.length];
      const mat = new THREE.MeshStandardMaterial({
        color: col, roughness: 0.45,
        emissive: opts.emissive ? col : 0x000000,
        emissiveIntensity: opts.emissive ? 0.45 : 0
      });
      const m = new THREE.Mesh(particleGeo, mat);
      const s = size * (0.65 + Math.random() * 0.7);
      m.scale.setScalar(s);
      m.position.copy(origin);
      m.position.x += (Math.random() - 0.5) * 0.6;
      m.position.y += (Math.random() - 0.5) * 0.5;
      m.position.z += (Math.random() - 0.5) * 0.6;
      fx3dLayer.add(m);
      const ang = Math.random() * Math.PI * 2;
      const spd = speed * (0.35 + Math.random() * 0.85);
      particles.push({
        mesh: m,
        vx: Math.cos(ang) * spd, vy: up * (0.5 + Math.random() * 0.8), vz: Math.sin(ang) * spd,
        rx: (Math.random() - 0.5) * 12, ry: (Math.random() - 0.5) * 12,
        grav: opts.grav != null ? opts.grav : -16,
        bounce: opts.bounce != null ? opts.bounce : 0.48,
        life: 0, maxLife: life * (0.7 + Math.random() * 0.5)
      });
    }
  }

  const flyingOrbs = [];
  function launchEnergyOrbs() {
    const colors = [0xff4d8d, 0xffe135, 0x38e8ff];
    for (let i = 0; i < 3; i++) {
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 0.42, 0.42),
        new THREE.MeshStandardMaterial({ color: colors[i], emissive: colors[i], emissiveIntensity: 0.7, roughness: 0.2 })
      );
      m.position.set((i - 1) * 0.55, 1.4, 0);
      fx3dLayer.add(m);
      flyingOrbs.push({
        mesh: m, idx: i, t: -i * 0.12, dur: 0.75,
        start: m.position.clone(),
        ctrl: new THREE.Vector3(1.2, 4.6 + i * 0.3, 0.8),
        end: new THREE.Vector3(reactor.position.x, 1.75, reactor.position.z)
      });
    }
  }

  let shake = 0;
  let hitStop = 0;
  function addShake(amount) { shake = Math.min(1.2, shake + amount); }

  function worldToScreen(vec3) {
    const v = vec3.clone().project(camera);
    return { x: (v.x * 0.5 + 0.5) * window.innerWidth, y: (-v.y * 0.5 + 0.5) * window.innerHeight };
  }

  // === DOM References ===
  const elStageBadge = document.getElementById('stage-badge');
  const elRankPill = document.getElementById('rank-pill');
  const elComboPill = document.getElementById('combo-pill');
  const elMuteBtn = document.getElementById('mute-btn');
  const elHpWrap = document.getElementById('hp-wrap');
  const elHpTitle = document.getElementById('hp-title');
  const elHpFill = document.getElementById('hp-fill');
  const elWeakPill = document.getElementById('weak-pill');
  const elFormulaWrap = document.getElementById('formula-wrap');
  const elFBad = document.getElementById('f-bad');
  const elFS1 = document.getElementById('f-s1');
  const elFS2 = document.getElementById('f-s2');
  const elFRes = document.getElementById('f-res');
  const elChemHint = document.getElementById('chem-hint-bar');
  const elCoolBanner = document.getElementById('cool-banner');
  const elCoolTag = document.getElementById('cool-tag');
  const elOldWordStrike = document.getElementById('old-word-strike');
  const elCoolPhrase = document.getElementById('cool-phrase');
  const elCoolName = document.getElementById('cool-name');
  const elScenarioBubble = document.getElementById('scenario-bubble');
  const elScCardText = document.getElementById('sc-card-text');
  const elBarrageFill = document.getElementById('barrage-fill');
  const elBarrageTag = document.getElementById('barrage-tag');
  const elCenterTip = document.getElementById('center-tip');

  const panels = {
    entry: document.getElementById('panel-entry'),
    smash: document.getElementById('panel-smash'),
    pour: document.getElementById('panel-pour'),
    math: document.getElementById('panel-math'),
    reveal: document.getElementById('panel-reveal'),
    scenario: document.getElementById('panel-scenario'),
    shout: document.getElementById('panel-shout'),
    camp: document.getElementById('panel-camp')
  };

  function showPanel(name) {
    Object.keys(panels).forEach(k => panels[k].classList.toggle('show', k === name));
  }
  function setTip(txt) {
    if (txt) { elCenterTip.textContent = txt; elCenterTip.classList.add('show'); }
    else { elCenterTip.classList.remove('show'); }
  }
  function hideTopOverlays() {
    elHpWrap.classList.remove('show');
    elWeakPill.classList.remove('show');
    elFormulaWrap.classList.remove('show');
    elCoolBanner.classList.remove('show');
    elScenarioBubble.classList.remove('show');
  }
  function updateRankPill() {
    const r = getRankInfo(totalXp);
    elRankPill.textContent = r.ico + ' ' + r.title + ' · ' + totalXp + '分';
  }
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  }

  // === Entry Word-Monster Badges ===
  function renderEntryWords() {
    const row = document.getElementById('entry-word-row');
    if (!row) return;
    row.innerHTML = '';
    wordbook.forEach(w => {
      const mInfo = MONSTERS[w.monsterType] || MONSTERS.volcano;
      const mapped = getMappingForWord(w.word);
      const btn = document.createElement('button');
      btn.className = 'monster-badge ' + (w.monsterType || 'volcano');
      btn.dataset.wid = w.id;
      btn.innerHTML =
        (mapped ? '<span class="mb-done">✨已炼</span>' : '') +
        '<span class="mb-ico">' + mInfo.ico + '</span>' +
        '<span class="mb-name">改造「' + escapeHtml(w.word) + '」</span>' +
        '<span class="mb-sub">' + escapeHtml(w.scene) + '</span>';
      btn.addEventListener('click', () => summonWordMonster(w.id));
      row.appendChild(btn);
    });
  }

  // === Phase Transitions ===
  function enterEntry() {
    VFX2D.clear();
    stopMic(); stopShoutHold();
    phase = 'entry';
    labGroup.visible = true; campGroup.visible = false;
    scene.background.set(0x1b1338); scene.fog.color.set(0x1b1338);
    clearActors();
    resetReactor();
    elStageBadge.textContent = '🧪 方块炼金屋';
    elRankPill.style.display = 'inline-flex';
    elComboPill.style.display = 'none';
    hideTopOverlays();
    setTip('');
    updateRankPill();
    renderEntryWords();
    showPanel('entry');
    camGoalPos.set(0.4, 4.6, 10.6);
    camGoalTarget.set(0.3, 1.25, -0.5);
  }

  function clearActors() {
    while (actorLayer.children.length) actorLayer.remove(actorLayer.children[0]);
    monsterMesh = null; wordSealSprite = null; weakRingMesh = null; heroCreature = null; auraRing = null;
    if (pourAnim && pourAnim.bottle) fx3dLayer.remove(pourAnim.bottle);
    pourAnim = null;
  }

  function resetReactor() {
    poured = [];
    chemIsS = false;
    reactor.userData.targetLevel = 0.22;
    reactor.userData.targetColor.set(0x38e8ff);
    reactor.userData.crystals.forEach(c => c.visible = false);
    document.querySelectorAll('.reagent-btn').forEach(b => { b.classList.remove('used'); b.classList.remove('rec'); });
    updateFormulaBar();
  }

  function summonWordMonster(wordId) {
    AUDIO.unlock();
    const found = wordbook.find(w => w.id === wordId) || wordbook[0];
    if (!found) return;
    currentWordObj = found;
    const mType = found.monsterType || 'volcano';
    currentMonster = MONSTERS[mType] || MONSTERS.volcano;

    phase = 'smash';
    monsterHp = MAX_HP;
    combo = 0;
    critHits = 0;
    weakTimer = 0.45; // First golden weakspot opens quickly so 8yo sees it immediately!
    weakActive = false;
    clearActors();
    resetReactor();

    monsterMesh = VOX.buildMonster(mType);
    monsterDropY = 9.5;
    monsterMesh.position.set(0, monsterDropY, 0);
    actorLayer.add(monsterMesh);
    updateWordSeal(currentWordObj.word, 0);
    attachWeakspotRing();

    elStageBadge.textContent = '💥 弱点瞄准拆解';
    elRankPill.style.display = 'none';
    elHpTitle.textContent = currentMonster.attrName + '「' + currentWordObj.word + '」怪 闯进来了！';
    elHpFill.style.width = '100%';
    hideTopOverlays();
    elHpWrap.classList.add('show');
    elComboPill.style.display = 'none';
    // Single clean bottom prompt!
    setTip('');
    document.getElementById('smash-strip-text').textContent = '🎯 趁金色弱点亮起狂戳「' + currentWordObj.word + '」怪，打 2 倍暴击！';
    showPanel('smash');

    camGoalPos.set(0, 3.7, 9.6);
    camGoalTarget.set(0, 1.45, 0);

    AUDIO.sfxSpawn();
    const voiceId = currentWordObj.builtinKey ? ('spawn_' + currentWordObj.builtinKey) : null;
    AUDIO.playVoice(voiceId, '哇呀！' + currentWordObj.word + '怪闯进来啦！瞄准金色弱点打暴击！', { wordId: currentWordObj.id });

    setTimeout(() => {
      addShake(0.65);
      VFX2D.popWord('哐当!!', window.innerWidth * 0.74, window.innerHeight * 0.27, { size: 40, color: '#ff5722', bg: '#ffe135' });
      spawnVoxelBurst(new THREE.Vector3(0, 0.3, 0), 14, [0x64748b, 0x94a3b8, 0xffe135], { speed: 4.5, up: 3.2, size: 0.22 });
    }, 240);
  }

  function hitMonster(screenX, screenY) {
    if (phase !== 'smash' || !monsterMesh || monsterHp <= 0) return;
    AUDIO.unlock();
    const isCrit = weakActive;
    const dmg = isCrit ? 2 : 1;
    monsterHp = Math.max(0, monsterHp - dmg);
    combo += isCrit ? 2 : 1;
    if (isCrit) {
      critHits++;
      weakActive = false;
      weakTimer = 0;
      if (weakRingMesh) weakRingMesh.visible = false;
      elWeakPill.classList.remove('show');
    }

    hitStop = isCrit ? 0.052 : 0.032;
    monsterHitFlash = isCrit ? 0.13 : 0.07;
    monsterSquash = isCrit ? 1.25 : 0.95;
    addShake(isCrit ? 0.58 : 0.28);

    AUDIO.sfxSmash(combo + (isCrit ? 4 : 0));
    if (isCrit && critHits === 1) AUDIO.playVoice('crit_perfect');
    else if (monsterHp === 4) AUDIO.playVoice('smash_mid');

    const pct = Math.max(0, (monsterHp / MAX_HP) * 100);
    elHpFill.style.width = pct + '%';
    elComboPill.style.display = 'inline-flex';
    elComboPill.textContent = isCrit ? ('⚡ 暴击连击 x' + combo) : ('🔥 连击 x' + combo);

    const crackLevel = monsterHp <= 2 ? 3 : (monsterHp <= 5 ? 2 : (monsterHp <= 8 ? 1 : 0));
    updateWordSeal(currentWordObj.word, crackLevel);
    if (wordSealSprite) wordSealSprite.material.rotation = (Math.random() - 0.5) * 0.3;

    const spikes = monsterMesh.userData.spikes;
    if (spikes && spikes.length) {
      const sp = spikes.pop();
      const wp = new THREE.Vector3();
      sp.getWorldPosition(wp);
      sp.visible = false;
      spawnVoxelBurst(wp, 1, [0x181028], { speed: 6.5, up: 6.0, size: 0.36, life: 1.3 });
    }

    const hitPos = new THREE.Vector3(monsterMesh.position.x, 1.5, 0.4);
    spawnVoxelBurst(hitPos, isCrit ? 14 : 7, isCrit ? [0xffe135, 0x38e8ff, 0xffffff, 0xff4d8d] : currentMonster.debris, {
      speed: isCrit ? 6.8 : 5.2, up: isCrit ? 6.5 : 5.0, size: isCrit ? 0.26 : 0.22, emissive: isCrit
    });

    const pt = (screenX != null) ? { x: screenX, y: screenY } : worldToScreen(new THREE.Vector3(monsterMesh.position.x, 1.6, 0));
    VFX2D.popRing(pt.x, pt.y, isCrit ? '#38e8ff' : '#ffe135', isCrit ? 88 : 64);

    if (isCrit) {
      VFX2D.triggerSpeedLines(0.75, '#ffe135');
      VFX2D.triggerFlash(0.22, '#ffe135');
      VFX2D.popWord('PERFECT 暴击!! x2', window.innerWidth * 0.5, window.innerHeight * 0.31, {
        size: 32, color: '#ffe135', bg: '#ff3b7f', life: 0.78
      });
    } else {
      const word = SMASH_WORDS[(combo - 1) % SMASH_WORDS.length];
      VFX2D.popWord(word, (combo % 2 === 1 ? window.innerWidth * 0.24 : window.innerWidth * 0.76), window.innerHeight * (0.31 + (combo % 3) * 0.05), {
        size: 29, color: combo % 2 === 0 ? '#38e8ff' : '#ffe135'
      });
    }

    if (monsterHp <= 0) shatterMonster();
  }

  function shatterMonster() {
    phase = 'shatter_wait';
    setTip('');
    elWeakPill.classList.remove('show');
    addShake(0.95);
    VFX2D.triggerFlash(0.5, '#ffe135');
    VFX2D.triggerSpeedLines(1.15, '#ffffff');
    VFX2D.popWord('「' + currentWordObj.word + '」被敲碎啦!!', window.innerWidth * 0.5, window.innerHeight * 0.38, { size: 36, color: '#ffe135', bg: '#ff3b30', life: 1.15 });
    AUDIO.sfxShatter();
    const boomId = currentWordObj.builtinKey ? ('smash_boom_' + currentWordObj.builtinKey) : null;
    AUDIO.playVoice(boomId, '轰隆！太帅啦！' + currentWordObj.word + '被敲碎，变成发光能量块飞进反应釜啦！');

    spawnVoxelBurst(new THREE.Vector3(monsterMesh ? monsterMesh.position.x : 0, 1.5, 0), 34, [0xff4d8d, 0xffe135, 0x38e8ff, 0x4ade80, 0xffffff], {
      speed: 7.5, up: 7.8, size: 0.28, emissive: true, life: 1.4
    });

    if (monsterMesh) { actorLayer.remove(monsterMesh); monsterMesh = null; wordSealSprite = null; weakRingMesh = null; }
    elHpWrap.classList.remove('show');
    launchEnergyOrbs();

    setTimeout(() => enterPour(), 1150);
  }

  function updateFormulaBar() {
    if (!currentWordObj) return;
    elFBad.textContent = '💨 【' + currentWordObj.word + '】';
    if (poured[0]) {
      elFS1.textContent = REAGENTS[poured[0]].ico + ' ' + REAGENTS[poured[0]].name;
      elFS1.classList.add('filled');
    } else {
      elFS1.textContent = '试剂1';
      elFS1.classList.remove('filled');
    }
    if (poured[1]) {
      elFS2.textContent = REAGENTS[poured[1]].ico + ' ' + REAGENTS[poured[1]].name;
      elFS2.classList.add('filled');
    } else {
      elFS2.textContent = '试剂2';
      elFS2.classList.remove('filled');
    }
    if (poured.length >= 2) {
      const k = poured.slice().sort().join('_');
      chemIsS = (k === currentMonster.counterKey);
      elFRes.textContent = chemIsS ? '🏆 S级克制!' : '✨ A级合成';
    } else {
      elFRes.textContent = '✨ ???';
    }
  }

  function enterPour() {
    VFX2D.clear();
    phase = 'pour';
    elStageBadge.textContent = '⚗️ 化学克制合成';
    elComboPill.style.display = 'none';
    hideTopOverlays();
    elFormulaWrap.classList.add('show');
    elChemHint.textContent = currentMonster.chemHint;
    updateFormulaBar();

    const recs = currentWordObj.recReagents && currentWordObj.recReagents.length
      ? currentWordObj.recReagents
      : currentMonster.counterKey.split('_');
    document.querySelectorAll('.reagent-btn').forEach(b => {
      b.classList.toggle('rec', recs.includes(b.dataset.r));
    });

    setTip('👇 拖 2 瓶试剂进反应釜，配出属性克制冲 S 级！');
    showPanel('pour');
    camGoalPos.set(2.55, 3.25, 7.6);
    camGoalTarget.set(2.55, 1.35, -0.6);
    AUDIO.playVoice('pour_prompt');
  }

  function pourReagent(id) {
    if (phase !== 'pour' || poured.includes(id) || poured.length >= 2) return;
    AUDIO.unlock();
    const rg = REAGENTS[id];
    poured.push(id);
    const btn = document.querySelector('.reagent-btn[data-r="' + id + '"]');
    if (btn) btn.classList.add('used');
    updateFormulaBar();

    reactor.userData.targetLevel = poured.length === 1 ? 0.92 : 1.55;
    if (poured.length === 1) {
      reactor.userData.targetColor.set(rg.color);
    } else {
      const c1 = new THREE.Color(REAGENTS[poured[0]].color);
      const c2 = new THREE.Color(rg.color);
      reactor.userData.targetColor.copy(c1).lerp(c2, 0.5);
    }

    if (pourAnim && pourAnim.bottle) fx3dLayer.remove(pourAnim.bottle);
    const bottle = VOX.buildPourBottle(id);
    bottle.position.set(reactor.position.x + 1.05, 3.65, reactor.position.z + 0.15);
    fx3dLayer.add(bottle);
    pourAnim = { bottle, color: rg.color, t: 0, maxT: 0.95 };

    AUDIO.sfxPour();
    AUDIO.playVoice(poured.length === 1 ? rg.voice : 'pour_one');
    addShake(0.22);

    VFX2D.popWord(rg.sfxWord, window.innerWidth * 0.28, window.innerHeight * 0.32, { size: 32, color: rg.css, bg: '#141026' });

    if (poured.length >= 2) {
      setTip('');
      if (chemIsS) {
        VFX2D.popWord('🧪 S级完美克制!!', window.innerWidth * 0.5, window.innerHeight * 0.42, { size: 32, color: '#ffe135', bg: '#16a34a', life: 0.95 });
      }
      setTimeout(() => enterMath(), 950);
    }
  }

  // === Stage 4: 2nd-Grade Math Overclock Valve ===
  function enterMath() {
    phase = 'math';
    elStageBadge.textContent = '🔢 二年级超频阀';
    updateFormulaBar();
    mathOverclockLeft = 8.0;
    mathOverclockWon = false;
    mathFirstTry = true;

    const item = MATH_BANK[Math.floor(Math.random() * MATH_BANK.length)];
    mathAnswer = item.ans;
    document.getElementById('math-q').textContent = item.q;

    const opts = [item.ans, item.wrong[0], item.wrong[1]].sort(() => Math.random() - 0.5);
    const optWrap = document.getElementById('math-opts');
    optWrap.innerHTML = '';
    opts.forEach(val => {
      const bEl = document.createElement('button');
      bEl.className = 'math-opt';
      bEl.textContent = val;
      bEl.dataset.val = val;
      bEl.addEventListener('click', () => onMathPick(val, bEl));
      optWrap.appendChild(bEl);
    });
    updateOverclockUI();
    showPanel('math');
    AUDIO.playVoice('math_prompt');
  }

  function updateOverclockUI() {
    const fill = document.getElementById('overclock-fill');
    const txt = document.getElementById('overclock-txt');
    if (mathOverclockLeft > 0) {
      fill.style.width = Math.max(0, (mathOverclockLeft / 8.0) * 100) + '%';
      txt.textContent = '⚡ 8 秒极速超频奖励：' + mathOverclockLeft.toFixed(1) + 's';
    } else {
      fill.style.width = '100%';
      fill.style.background = 'linear-gradient(90deg, #38e8ff, #4ade80)';
      txt.textContent = '✨ 稳步充能中，算对就能点火！';
    }
  }

  function onMathPick(val, btn) {
    if (phase !== 'math') return;
    AUDIO.unlock();
    if (val === mathAnswer) {
      phase = 'ignite';
      mathOverclockWon = (mathOverclockLeft > 0 && mathFirstTry);
      showPanel('');
      elFormulaWrap.classList.remove('show');
      AUDIO.sfxMathOk();
      AUDIO.sfxIgnition();
      AUDIO.playVoice(mathOverclockWon ? 'math_overclock' : 'math_ok');
      addShake(mathOverclockWon ? 1.1 : 0.9);
      VFX2D.triggerSpeedLines(1.5, '#ffe135');
      VFX2D.triggerFlash(0.55, '#ffffff');
      VFX2D.popWord(mathOverclockWon ? '⚡ S级极速超频爆发!!' : '点火大爆发!!', window.innerWidth * 0.5, window.innerHeight * 0.36, {
        size: mathOverclockWon ? 36 : 40, color: '#ffe135', bg: '#ff4d8d', life: 1.15
      });

      const origin = reactor.position.clone().add(new THREE.Vector3(0, 2.1, 0));
      spawnVoxelBurst(origin, mathOverclockWon ? 58 : 44, [0xff4d8d, 0xffe135, 0x38e8ff, 0x4ade80, 0xa855f7, 0xff9800], {
        speed: 8.4, up: 9.2, size: 0.28, emissive: true, life: 1.6
      });

      setTimeout(() => enterReveal(), 1100);
    } else {
      mathFirstTry = false;
      btn.classList.remove('wrong');
      void btn.offsetWidth;
      btn.classList.add('wrong');
      AUDIO.sfxMathHint();
      AUDIO.playVoice('math_hint');
      VFX2D.popWord('再算一下，你能行~', window.innerWidth * 0.5, window.innerHeight * 0.42, { size: 26, color: '#38e8ff', bg: '#141026' });
    }
  }

  // === Stage 5: Creature Reveal + Real Chemistry Fact ===
  function enterReveal() {
    VFX2D.clear();
    phase = 'reveal';
    const key = poured.slice().sort().join('_');
    currentRecipe = RECIPES[key] || RECIPES['lemon_soda'];
    clearActors();

    heroCreature = VOX.buildCreature(currentRecipe.id);
    heroCreature.position.set(0, 0, 0);
    heroCreature.scale.setScalar(0.15);
    actorLayer.add(heroCreature);

    const ringGeo = new THREE.RingGeometry(1.15, 1.55, 24);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xffe135, side: THREE.DoubleSide, transparent: true, opacity: 0.85 });
    auraRing = new THREE.Mesh(ringGeo, ringMat);
    auraRing.rotation.x = -Math.PI / 2;
    auraRing.position.y = 0.08;
    actorLayer.add(auraRing);

    elStageBadge.textContent = '✨ 酷词神兽诞生';
    hideTopOverlays();
    elCoolTag.textContent = chemIsS ? '🏆 S 级完美化学中和 · 酷词炼成！' : '✨ A 级创意炼金 · 酷词炼成！';
    elCoolTag.className = 'cool-tag' + (chemIsS ? ' srank' : '');
    elOldWordStrike.textContent = currentWordObj.word;
    elCoolPhrase.textContent = '「' + currentRecipe.phrase + '」';
    elCoolName.textContent = currentRecipe.ico + ' ' + currentRecipe.name;
    elCoolBanner.classList.add('show');

    document.getElementById('chem-fact-card').innerHTML = currentRecipe.fact;
    setTip('');
    showPanel('reveal');

    // Generous headroom so top banner NEVER overlaps 3D rocket tip!
    camGoalPos.set(0, 2.55, 9.1);
    camGoalTarget.set(0, 1.78, 0);

    VFX2D.triggerSpeedLines(1.1, '#38e8ff');
    VFX2D.popWord('闪亮登场!!', window.innerWidth * 0.72, window.innerHeight * 0.36, { size: 32, color: '#ffe135', bg: '#ff4d8d', life: 0.9 });
    spawnVoxelBurst(new THREE.Vector3(0, 1.2, 0), 28, [0xffe135, 0x38e8ff, 0xff4d8d, 0x4ade80], { speed: 6.2, up: 6.5, size: 0.22, emissive: true });

    AUDIO.playVoice(currentRecipe.voice);
  }

  // === Stage 6: 2nd-Grade Impulse Barrage Interception + Empathy Feedback ===
  function enterScenario() {
    VFX2D.clear();
    phase = 'scenario';
    scenarioSolved = false;
    scenarioFirstTry = true;
    barragePct = 6;
    elStageBadge.textContent = '🎭 冲动弹幕拦截';
    hideTopOverlays();

    const scLead = currentWordObj.scenarioText || (currentWordObj.scene + '，嘴巴差点飙出');
    elScCardText.innerHTML =
      '<span class="sc-scene">' + escapeHtml(scLead) +
      '</span><span class="sc-bad">【' + escapeHtml(currentWordObj.word) + '】</span>！快拦住冲动！';
    elBarrageFill.style.width = '6%';
    elBarrageTag.textContent = '💨 旧词「' + currentWordObj.word + '」逼近中...';
    elScenarioBubble.classList.add('show');

    document.getElementById('empathy-card').classList.remove('show');
    const wrap = document.getElementById('scenario-choices');
    wrap.style.display = 'flex';
    wrap.innerHTML = '';

    const oldBtn = document.createElement('button');
    oldBtn.id = 'btn-choice-old';
    oldBtn.className = 'choice-btn choice-old';
    oldBtn.innerHTML = '<span>💨 旧词冲动：' + escapeHtml(currentWordObj.word) + '</span><span class="choice-tag">旧词怪</span>';
    oldBtn.addEventListener('click', () => onWrongScenarioChoice(oldBtn, '哎呀那是旧词怪！快用酷词大招拦住它！'));

    const hurtText = currentWordObj.hurtDistractor || '烦死了！再也不理你了！';
    const hurtBtn = document.createElement('button');
    hurtBtn.id = 'btn-choice-hurt';
    hurtBtn.className = 'choice-btn choice-hurt';
    hurtBtn.innerHTML = '<span>💢 伤人气话：' + escapeHtml(hurtText) + '</span><span class="choice-tag">会伤人</span>';
    hurtBtn.addEventListener('click', () => onWrongScenarioChoice(hurtBtn, '这句气话会伤到小伙伴哦，换酷词试试！'));

    const coolBtn = document.createElement('button');
    coolBtn.id = 'btn-choice-cool';
    coolBtn.className = 'choice-btn choice-cool';
    coolBtn.innerHTML = '<span>⚡ 酷词大招：' + escapeHtml(currentRecipe.phrase) + '</span><span class="choice-tag">一拳拦截</span>';
    coolBtn.addEventListener('click', () => {
      if (phase !== 'scenario' || scenarioSolved) return;
      AUDIO.unlock();
      scenarioSolved = true;
      oldBtn.classList.add('blasted');
      hurtBtn.classList.add('blasted');
      elBarrageTag.textContent = '🛡️ 冲动弹幕已被一拳击碎！';
      elBarrageFill.style.background = 'linear-gradient(90deg, #4ade80, #38e8ff)';

      addShake(0.85);
      VFX2D.triggerFlash(0.45, '#ffe135');
      VFX2D.triggerSpeedLines(1.35, '#ffe135');
      VFX2D.popWord('拦截成功!!', window.innerWidth * 0.5, window.innerHeight * 0.39, { size: 44, color: '#ffe135', bg: '#ff3b7f', life: 1.0 });
      spawnVoxelBurst(new THREE.Vector3(0, 1.4, 0), 36, [0xffe135, 0x38e8ff, 0xff4d8d, 0x4ade80, 0xffffff], {
        speed: 7.2, up: 7.5, size: 0.24, emissive: true, life: 1.3
      });
      AUDIO.sfxShatter();
      AUDIO.playVoice('scenario_empathy');

      setTimeout(() => {
        wrap.style.display = 'none';
        const empBefore = currentWordObj.empBefore || '😟 小伙伴原本会被旧词或气话吓到、觉得委屈';
        const empAfter = currentWordObj.empAfter || ('😂 小伙伴哈哈大笑：“' + currentRecipe.phrase + '太好玩啦！”');
        document.getElementById('emp-compare').innerHTML =
          '<div class="emp-before">' + escapeHtml(empBefore) + '</div>' +
          '<div class="emp-after">➔ ' + escapeHtml(empAfter) + '</div>';
        document.getElementById('empathy-card').classList.add('show');
      }, 520);
    });

    wrap.appendChild(oldBtn);
    wrap.appendChild(hurtBtn);
    wrap.appendChild(coolBtn);

    setTip('');
    showPanel('scenario');
    camGoalPos.set(0, 2.75, 9.0);
    camGoalTarget.set(0, 1.55, 0);

    const scVoice = currentWordObj.builtinKey ? ('scenario_' + currentWordObj.builtinKey) : null;
    AUDIO.playVoice(scVoice, '冲动弹幕来啦！' + scLead + currentWordObj.word + '！快用酷词大招拦住它！', { wordId: currentWordObj.id });
  }

  function onWrongScenarioChoice(btn, msg) {
    if (phase !== 'scenario' || scenarioSolved) return;
    AUDIO.unlock();
    scenarioFirstTry = false;
    btn.classList.remove('nope');
    void btn.offsetWidth;
    btn.classList.add('nope');
    AUDIO.sfxMathHint();
    AUDIO.playVoice('scenario_wrong');
    VFX2D.popWord('深呼吸，换酷词~', window.innerWidth * 0.5, window.innerHeight * 0.44, { size: 28, color: '#38e8ff', bg: '#141026' });
  }

  // === Stage 7: Shout Charge + S/A Rank Settlement ===
  function enterShout() {
    VFX2D.clear();
    phase = 'shout';
    shoutPct = 0;
    shoutDone = false;
    elStageBadge.textContent = '📣 大喊酷词充能';
    hideTopOverlays();
    elCoolBanner.classList.add('show');
    document.getElementById('rank-result-card').classList.remove('show');
    document.getElementById('shout-btn').textContent = '📣 大喊：「' + currentRecipe.phrase + '」';
    updateShoutUI();
    showPanel('shout');
    camGoalPos.set(0, 2.6, 9.1);
    camGoalTarget.set(0, 1.78, 0);
  }

  function updateShoutUI() {
    document.getElementById('charge-fill').style.width = Math.min(100, shoutPct) + '%';
    document.getElementById('charge-label').textContent = shoutDone ? '⚡ 能量 100% 满格！' : ('声浪充能 ' + Math.round(shoutPct) + '%');
    document.getElementById('shout-btn-wrap').style.display = shoutDone ? 'none' : 'flex';
    document.getElementById('to-camp-btn').style.display = shoutDone ? 'flex' : 'none';
  }

  function addShoutEnergy(amount) {
    if (phase !== 'shout' || shoutDone) return;
    AUDIO.unlock();
    shoutPct = Math.min(100, shoutPct + amount);
    updateShoutUI();
    AUDIO.sfxShoutTick(shoutPct);
    addShake(0.18);
    VFX2D.triggerSpeedLines(0.55, '#ffe135');

    if (Math.random() < 0.6) {
      spawnVoxelBurst(new THREE.Vector3(0, 1.3, 0), 5, [0xffe135, 0x38e8ff, 0xffffff], { speed: 4.8, up: 5.5, size: 0.18, emissive: true, life: 0.7 });
    }
    if (shoutPct >= 100 && !shoutDone) {
      shoutDone = true;
      stopMic();
      stopShoutHold();
      updateShoutUI();

      // Compute S / A Grade (reward-only, zero low grades!)
      const highlights = [];
      let stars = 0;
      if (critHits >= 1) { highlights.push('弱点暴击 x' + critHits); stars++; }
      if (chemIsS) { highlights.push('化学克制 S'); stars++; }
      if (mathOverclockWon) { highlights.push('极速超频'); stars++; }
      if (scenarioFirstTry) { highlights.push('一击拦截'); stars++; }

      const grade = stars >= 2 ? 'S' : 'A';
      const xpGain = grade === 'S' ? (120 + critHits * 10) : (85 + critHits * 5);
      addXp(xpGain);
      const rInfo = getRankInfo(totalXp);

      document.getElementById('rr-grade').textContent = grade;
      document.getElementById('rr-title').textContent = grade === 'S' ? '🏆 S 级传奇炼金大师！' : '⭐ A 级超帅酷词炼成！';
      document.getElementById('rr-tags').textContent = highlights.length ? highlights.join(' · ') : '顺利完成酷词大改造！';
      document.getElementById('rr-xp').textContent = '+' + xpGain + ' 炼金分 ➔ ' + rInfo.ico + ' ' + rInfo.title + '（总 ' + totalXp + ' 分）';
      document.getElementById('rank-result-card').classList.add('show');

      // Persist complete mapping!
      saveMappingRecord({
        id: 'm_' + Date.now(),
        badWord: currentWordObj.word,
        scene: currentWordObj.scene,
        coolWord: currentRecipe.phrase,
        creatureId: currentRecipe.id,
        creatureName: currentRecipe.name,
        creatureIco: currentRecipe.ico,
        voice: currentRecipe.voice,
        grade: grade,
        timestamp: Date.now()
      });

      addShake(0.8);
      VFX2D.triggerFlash(0.48, '#ffe135');
      VFX2D.triggerSpeedLines(1.4, '#ffe135');
      VFX2D.popWord(grade + '级大爆发!!', window.innerWidth * 0.5, window.innerHeight * 0.37, { size: 46, color: '#ffe135', bg: '#ff4d8d', life: 1.2 });
      spawnVoxelBurst(new THREE.Vector3(0, 1.5, 0), 42, [0xffe135, 0xff4d8d, 0x38e8ff, 0x4ade80, 0xffffff], { speed: 7.5, up: 8.5, size: 0.25, emissive: true, life: 1.5 });
      AUDIO.sfxVictory();
      AUDIO.playVoice('shout_done');
    }
  }

  function startShoutHold() {
    if (shoutHoldInterval || shoutDone) return;
    addShoutEnergy(16);
    if (!shoutDone) shoutHoldInterval = setInterval(() => addShoutEnergy(12), 140);
  }
  function stopShoutHold() {
    if (shoutHoldInterval) { clearInterval(shoutHoldInterval); shoutHoldInterval = null; }
  }

  async function toggleMic() {
    const btn = document.getElementById('mic-btn');
    if (micActive) { stopMic(); return; }
    AUDIO.unlock();
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('no mic');
      micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AC = window.AudioContext || window.webkitAudioContext;
      const mctx = new AC();
      const src = mctx.createMediaStreamSource(micStream);
      micAnalyser = mctx.createAnalyser();
      micAnalyser.fftSize = 256;
      src.connect(micAnalyser);
      micData = new Uint8Array(micAnalyser.frequencyBinCount);
      micActive = true;
      btn.classList.add('live');
      VFX2D.popWord('大声喊出来!!', window.innerWidth * 0.5, window.innerHeight * 0.48, { size: 32, color: '#38e8ff' });
    } catch {
      VFX2D.popWord('按住大按钮充能!', window.innerWidth * 0.5, window.innerHeight * 0.5, { size: 28, color: '#ffe135' });
    }
  }
  function stopMic() {
    micActive = false;
    const btn = document.getElementById('mic-btn');
    if (btn) btn.classList.remove('live');
    if (micStream) { micStream.getTracks().forEach(t => t.stop()); micStream = null; }
    micAnalyser = null;
  }

  // === Stage 8: 3D Camp Island + Rank + Replacement Mapping Card ===
  function enterCamp() {
    VFX2D.clear();
    stopMic(); stopShoutHold();
    phase = 'camp';
    labGroup.visible = false;
    campGroup.visible = true;
    clearActors();
    scene.background.set(0x28367a);
    scene.fog.color.set(0x28367a);

    const collectedIds = getCollectedIds();
    const layer = campGroup.userData.creatureLayer;
    while (layer.children.length) layer.remove(layer.children[0]);

    const slots = [
      [0, 0.26, 0], [-2.1, 0, 0.9], [2.1, 0, 0.8],
      [-1.7, 0, -1.6], [1.8, 0, -1.5], [0, 0, 2.2]
    ];
    collectedIds.forEach((cid, i) => {
      const mesh = VOX.buildCreature(cid);
      const pos = slots[i % slots.length];
      mesh.position.set(pos[0], pos[1], pos[2]);
      mesh.scale.setScalar(i === 0 ? 1.08 : 0.86);
      mesh.userData.baseY = pos[1];
      mesh.userData.hopPhase = i * 1.1;
      mesh.rotation.y = (i % 2 === 0 ? 0.25 : -0.3);
      layer.add(mesh);
    });

    selectedCampCid = collectedIds[0] || null;
    elStageBadge.textContent = '🏕️ 方块基地 (' + collectedIds.length + '/6)';
    elRankPill.style.display = 'inline-flex';
    updateRankPill();
    hideTopOverlays();
    setTip('');
    showPanel('camp');
    updateDexUI();
    updateCampMappingCard();

    campOrbitAngle = 0.22;
    AUDIO.playVoice('camp_enter_v2');
    spawnVoxelBurst(new THREE.Vector3(0, 1.5, 0), 22, [0xffe135, 0x4ade80, 0x38e8ff, 0xff4d8d], { speed: 5.5, up: 6.2, size: 0.22, emissive: true });
  }

  function updateCampMappingCard() {
    const body = document.getElementById('cm-body');
    const playBtn = document.getElementById('cm-play-btn');
    const rec = selectedCampCid ? getMappingForCreature(selectedCampCid) : mappings[0];
    if (!rec) {
      body.innerHTML = '还没有炼出酷词神兽哦，快去敲碎一只词怪吧！';
      playBtn.style.display = 'none';
      return;
    }
    playBtn.style.display = 'inline-block';
    playBtn.dataset.voice = rec.voice || '';
    playBtn.dataset.phrase = rec.coolWord || '';
    const gTag = rec.grade ? (' [' + rec.grade + '级]') : '';
    body.innerHTML =
      '以后想说 <span class="cm-bad">「' + escapeHtml(rec.badWord) + '」</span> 时' +
      '<span class="cm-scene">（' + escapeHtml(rec.scene) + '）</span><br/>' +
      '⚡➔ 喊 <span class="cm-cool">「' + escapeHtml(rec.coolWord) + '」</span> ' +
      '<span class="cm-scene">(' + rec.creatureIco + ' ' + escapeHtml(rec.creatureName) + gTag + ')</span>';
  }

  function updateDexUI() {
    const strip = document.getElementById('dex-strip');
    if (!strip) return;
    const collectedIds = getCollectedIds();
    strip.innerHTML = '';
    ALL_CREATURE_LIST.forEach(item => {
      const got = collectedIds.includes(item.id);
      const d = document.createElement('button');
      d.type = 'button';
      d.className = 'dex-slot' + (got ? ' got' : '') + (selectedCampCid === item.id ? ' active' : '');
      d.textContent = item.ico;
      d.title = item.name;
      if (got) {
        d.addEventListener('click', () => {
          AUDIO.unlock();
          selectedCampCid = item.id;
          updateDexUI();
          updateCampMappingCard();
          AUDIO.sfxMathOk();
          AUDIO.playVoice(item.voice);
        });
      }
      strip.appendChild(d);
    });
  }

  // === Parent Wordbook Modal Logic (v3: Tabs + Voice FX Recording + Online TTS Engine) ===
  const elParentModal = document.getElementById('parent-modal');
  const elPmToast = document.getElementById('pm-toast');
  const elPmWord = document.getElementById('pm-word-input');
  const elPmScene = document.getElementById('pm-scene-input');
  const elPmSubmit = document.getElementById('pm-submit-btn');
  const elPmList = document.getElementById('pm-list');

  const elFormRecBtn = document.getElementById('pm-form-rec-btn');
  const elFormRecTxt = document.getElementById('pm-form-rec-txt');
  const elFormPlayBtn = document.getElementById('pm-form-play-btn');
  const elFormDelBtn = document.getElementById('pm-form-del-btn');
  const elFormRecStatus = document.getElementById('pm-form-rec-status');

  const elTtsApiKey = document.getElementById('tts-apikey-input');
  const elTtsEndpoint = document.getElementById('tts-endpoint-input');
  const elTtsModel = document.getElementById('tts-model-input');
  const elTtsVoice = document.getElementById('tts-voice-input');
  const elTtsVoiceLabel = document.getElementById('tts-voice-label');
  const elTtsOpenAiWrap = document.getElementById('tts-openai-voices-wrap');
  const elTtsInstWrap = document.getElementById('tts-inst-wrap');
  const elTtsInst = document.getElementById('tts-inst-input');
  const elTtsTestBtn = document.getElementById('tts-test-btn');
  const elTtsClearBtn = document.getElementById('tts-clear-btn');
  const elTtsCacheCount = document.getElementById('tts-cache-count');

  let pendingFormRec = null; // { buffer, mimeType, duration }
  let activeRecTarget = null; // 'form' or wordId
  let toastTimer = null;

  function showModalToast(msg, kind = 'info') {
    if (!elPmToast) return;
    elPmToast.textContent = msg;
    elPmToast.className = 'pm-toast show' + (kind === 'ok' ? ' ok' : (kind === 'err' ? ' err' : ''));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { elPmToast.classList.remove('show'); }, 4200);
  }

  function switchModalTab(tab) {
    const isTts = tab === 'tts';
    document.getElementById('pm-tab-words').classList.toggle('active', !isTts);
    document.getElementById('pm-tab-tts').classList.toggle('active', isTts);
    document.getElementById('pm-pane-words').classList.toggle('active', !isTts);
    document.getElementById('pm-pane-tts').classList.toggle('active', isTts);
    if (isTts) {
      syncTtsFormUI();
      refreshTtsCacheCount();
    } else {
      syncFxPillsUI();
      renderModalList();
    }
  }

  function syncFxPillsUI() {
    const cur = AUDIO.getVoiceFx();
    document.querySelectorAll('#pm-fx-pills .fx-pill').forEach(b => {
      b.classList.toggle('sel', b.dataset.fx === cur);
    });
  }

  function syncFormRecUI() {
    const isRecForm = AUDIO.isRecording() && activeRecTarget === 'form';
    elFormRecBtn.classList.toggle('recording', isRecForm);
    if (!isRecForm) elFormRecTxt.textContent = pendingFormRec ? '🎙️ 重录' : '🎙️ 录一句';
    elFormPlayBtn.style.display = pendingFormRec ? '' : 'none';
    elFormDelBtn.style.display = pendingFormRec ? '' : 'none';
    elFormRecStatus.textContent = pendingFormRec
      ? ('已录 ' + (pendingFormRec.duration || 1.0) + 's · 试听将叠加当前变声')
      : '未录音（将使用在线AI语音或内置语音）';
  }

  function openParentModal(initialTab = 'words') {
    AUDIO.unlock();
    resetModalForm();
    syncFxPillsUI();
    syncTtsFormUI();
    refreshTtsCacheCount();
    switchModalTab(initialTab);
    elParentModal.classList.add('show');
  }
  function closeParentModal() {
    if (AUDIO.isRecording()) AUDIO.stopRecording();
    activeRecTarget = null;
    elParentModal.classList.remove('show');
    renderEntryWords();
  }
  function resetModalForm() {
    editingWordId = null;
    pendingFormRec = null;
    elPmWord.value = '';
    elPmScene.value = '想逗全班同学大笑时';
    modalMonsterType = 'volcano';
    syncModalSelectors();
    syncFormRecUI();
    elPmSubmit.textContent = '➕ 记进改造词库';
  }
  function syncModalSelectors() {
    document.querySelectorAll('#pm-scene-chips .pm-chip').forEach(c => {
      c.classList.toggle('sel', c.dataset.s === elPmScene.value);
    });
    document.querySelectorAll('#pm-m-row .pm-m-btn').forEach(b => {
      b.classList.toggle('sel', b.dataset.m === modalMonsterType);
    });
  }

  async function refreshTtsCacheCount() {
    const n = await AUDIO.getCacheCount();
    if (elTtsCacheCount) elTtsCacheCount.textContent = '已缓存 ' + n + ' 条';
  }

  function syncTtsFormUI() {
    const cfg = AUDIO.getTtsConfig();
    document.querySelectorAll('#tts-prov-row .tts-prov-btn').forEach(b => {
      b.classList.toggle('sel', b.dataset.prov === cfg.provider);
    });
    elTtsApiKey.value = cfg.apiKey || '';
    elTtsEndpoint.value = cfg.endpoint || '';
    elTtsModel.value = cfg.model || '';
    elTtsVoice.value = cfg.voice || '';
    elTtsInst.value = cfg.instructions || '';

    const isOpenAI = cfg.provider === 'openai';
    const isEleven = cfg.provider === 'elevenlabs';
    elTtsVoiceLabel.textContent = isEleven ? 'Voice ID' : '音色 Voice';
    elTtsOpenAiWrap.style.display = isOpenAI ? '' : 'none';
    elTtsInstWrap.style.display = isOpenAI ? '' : 'none';
    document.querySelectorAll('#tts-voice-chips .tts-vchip').forEach(c => {
      c.classList.toggle('sel', c.dataset.v === cfg.voice);
    });
  }

  function persistTtsInputs() {
    AUDIO.setTtsConfig({
      apiKey: elTtsApiKey.value.trim(),
      endpoint: elTtsEndpoint.value.trim(),
      model: elTtsModel.value.trim(),
      voice: elTtsVoice.value.trim(),
      instructions: elTtsInst.value.trim()
    });
    document.querySelectorAll('#tts-voice-chips .tts-vchip').forEach(c => {
      c.classList.toggle('sel', c.dataset.v === elTtsVoice.value.trim());
    });
  }

  async function renderModalList() {
    const recIds = new Set(await AUDIO.listRecordedWordIds());
    elPmList.innerHTML = '';
    wordbook.forEach(w => {
      const mInfo = MONSTERS[w.monsterType] || MONSTERS.volcano;
      const mapped = getMappingForWord(w.word);
      const hasRec = recIds.has(w.id);
      const isRecThis = AUDIO.isRecording() && activeRecTarget === w.id;

      const item = document.createElement('div');
      item.className = 'pm-item';
      item.dataset.wordId = w.id;
      item.innerHTML =
        '<div class="pm-item-top">' +
          '<div class="pm-item-info">' +
            '<div class="pm-item-word">' + mInfo.ico + ' 「' + escapeHtml(w.word) + '」 <span style="font-size:11px;color:#7dd3fc;">(' + mInfo.attrName + ')</span>' +
              (hasRec ? ' <span class="rec-badge">🎙️已录音</span>' : '') +
            '</div>' +
            '<div class="pm-item-scene">场景：' + escapeHtml(w.scene) + '</div>' +
            (mapped ? ('<div class="pm-item-cool">✅ 已替换 ➔ ' + escapeHtml(mapped.coolWord) + '</div>') : '') +
          '</div>' +
          '<div class="pm-item-acts">' +
            '<button type="button" class="pm-act edit" title="编辑">✏️</button>' +
            '<button type="button" class="pm-act del" title="删除">🗑️</button>' +
          '</div>' +
        '</div>' +
        '<div class="pm-item-voice-row">' +
          '<button type="button" class="rec-btn item-rec-btn' + (isRecThis ? ' recording' : '') + '"><span class="rec-dot"></span><span class="item-rec-txt">' + (isRecThis ? '⏹ 停止' : (hasRec ? '🎙️ 重录' : '🎙️ 录一句')) + '</span></button>' +
          (hasRec ? '<button type="button" class="voice-mini-btn play item-play-btn">▶ 试听</button>' : '') +
          (hasRec ? '<button type="button" class="voice-mini-btn del item-delrec-btn" title="删除录音">✕</button>' : '') +
          '<button type="button" class="voice-mini-btn ai item-ai-btn">✨ AI语音</button>' +
        '</div>';

      item.querySelector('.edit').addEventListener('click', async () => {
        editingWordId = w.id;
        elPmWord.value = w.word;
        elPmScene.value = w.scene;
        modalMonsterType = w.monsterType || 'volcano';
        const existingRec = await AUDIO.getRecording(w.id);
        pendingFormRec = existingRec ? { buffer: existingRec.buffer, mimeType: existingRec.mimeType, duration: existingRec.duration } : null;
        syncModalSelectors();
        syncFormRecUI();
        elPmSubmit.textContent = '💾 保存修改';
      });

      item.querySelector('.del').addEventListener('click', async () => {
        if (wordbook.length <= 1) return;
        wordbook = wordbook.filter(x => x.id !== w.id);
        await AUDIO.deleteRecording(w.id);
        saveWords();
        renderModalList();
        renderEntryWords();
      });

      const recBtn = item.querySelector('.item-rec-btn');
      const recTxt = item.querySelector('.item-rec-txt');
      recBtn.addEventListener('click', async () => {
        AUDIO.unlock();
        if (AUDIO.isRecording() && activeRecTarget === w.id) {
          AUDIO.stopRecording();
          return;
        }
        if (AUDIO.isRecording()) AUDIO.stopRecording();
        activeRecTarget = w.id;
        const res = await AUDIO.startRecording({
          maxSec: 5,
          onTick: (left) => {
            recBtn.classList.add('recording');
            recTxt.textContent = '⏹ ' + left.toFixed(1) + 's';
          },
          onComplete: async (r) => {
            activeRecTarget = null;
            if (r && r.ok && r.buffer) {
              await AUDIO.saveRecording(w.id, r.buffer, r.mimeType, r.duration);
              showModalToast('✅ 「' + w.word + '」录音已保存（' + r.duration + 's），点试听听听变声！', 'ok');
            } else {
              showModalToast('⚠️ ' + ((r && r.reason) || '录音未能保存'), 'err');
            }
            renderModalList();
          }
        });
        if (!res.ok) {
          activeRecTarget = null;
          showModalToast('⚠️ ' + res.reason, 'err');
          renderModalList();
        }
      });

      const playBtn = item.querySelector('.item-play-btn');
      if (playBtn) {
        playBtn.addEventListener('click', async () => {
          AUDIO.unlock();
          const ok = await AUDIO.playRecording(w.id);
          if (!ok) showModalToast('⚠️ 未找到录音数据', 'err');
        });
      }

      const delRecBtn = item.querySelector('.item-delrec-btn');
      if (delRecBtn) {
        delRecBtn.addEventListener('click', async () => {
          await AUDIO.deleteRecording(w.id);
          showModalToast('已删除「' + w.word + '」的专属录音', 'info');
          renderModalList();
        });
      }

      const aiBtn = item.querySelector('.item-ai-btn');
      aiBtn.addEventListener('click', async () => {
        AUDIO.unlock();
        if (!AUDIO.hasOnlineTtsConfigured()) {
          showModalToast('💡 请先切换到「🔊 语音引擎」填写 API Key，即可一键生成 AI 卡通语音！', 'info');
          return;
        }
        aiBtn.disabled = true;
        aiBtn.textContent = '⏳ 合成中';
        const sample = '哇呀！' + w.word + '怪闯进来啦！瞄准金色弱点打暴击！';
        const r = await AUDIO.testTts(sample);
        aiBtn.disabled = false;
        aiBtn.textContent = '✨ AI语音';
        showModalToast(r.message, r.ok ? 'ok' : 'err');
        refreshTtsCacheCount();
      });

      elPmList.appendChild(item);
    });
  }

  // Tab switch events
  document.getElementById('pm-tab-words').addEventListener('click', () => switchModalTab('words'));
  document.getElementById('pm-tab-tts').addEventListener('click', () => switchModalTab('tts'));

  // Voice FX pill events
  document.querySelectorAll('#pm-fx-pills .fx-pill').forEach(b => {
    b.addEventListener('click', () => {
      AUDIO.unlock();
      AUDIO.setVoiceFx(b.dataset.fx);
      syncFxPillsUI();
      if (pendingFormRec && pendingFormRec.buffer) {
        AUDIO.playBufferWithFx(pendingFormRec.buffer, pendingFormRec.mimeType, b.dataset.fx);
      }
    });
  });

  // Form Recording events
  elFormRecBtn.addEventListener('click', async () => {
    AUDIO.unlock();
    if (AUDIO.isRecording() && activeRecTarget === 'form') {
      AUDIO.stopRecording();
      return;
    }
    if (AUDIO.isRecording()) AUDIO.stopRecording();
    activeRecTarget = 'form';
    const res = await AUDIO.startRecording({
      maxSec: 5,
      onTick: (left) => {
        elFormRecBtn.classList.add('recording');
        elFormRecTxt.textContent = '⏹ 停止 ' + left.toFixed(1) + 's';
      },
      onComplete: (r) => {
        activeRecTarget = null;
        if (r && r.ok && r.buffer) {
          pendingFormRec = { buffer: r.buffer, mimeType: r.mimeType, duration: r.duration };
          showModalToast('✅ 录音完成（' + r.duration + 's），保存词条后立即生效！', 'ok');
        } else {
          showModalToast('⚠️ ' + ((r && r.reason) || '录音失败'), 'err');
        }
        syncFormRecUI();
      }
    });
    if (!res.ok) {
      activeRecTarget = null;
      showModalToast('⚠️ ' + res.reason, 'err');
      syncFormRecUI();
    }
  });

  elFormPlayBtn.addEventListener('click', () => {
    AUDIO.unlock();
    if (pendingFormRec && pendingFormRec.buffer) {
      AUDIO.playBufferWithFx(pendingFormRec.buffer, pendingFormRec.mimeType, AUDIO.getVoiceFx());
    }
  });

  elFormDelBtn.addEventListener('click', () => {
    pendingFormRec = null;
    syncFormRecUI();
  });

  // Online TTS Engine events
  document.querySelectorAll('#tts-prov-row .tts-prov-btn').forEach(b => {
    b.addEventListener('click', () => {
      const prov = b.dataset.prov;
      const presets = AUDIO.getPresets();
      const p = presets[prov] || presets.openai;
      AUDIO.setTtsConfig({
        provider: prov,
        endpoint: p.endpoint,
        model: p.model,
        voice: p.voice
      });
      syncTtsFormUI();
    });
  });

  [elTtsApiKey, elTtsEndpoint, elTtsModel, elTtsVoice, elTtsInst].forEach(inp => {
    inp.addEventListener('input', persistTtsInputs);
    inp.addEventListener('change', persistTtsInputs);
  });

  document.querySelectorAll('#tts-voice-chips .tts-vchip').forEach(c => {
    c.addEventListener('click', () => {
      elTtsVoice.value = c.dataset.v;
      persistTtsInputs();
    });
  });

  elTtsTestBtn.addEventListener('click', async () => {
    AUDIO.unlock();
    persistTtsInputs();
    elTtsTestBtn.disabled = true;
    elTtsTestBtn.textContent = '⏳ 合成试听中...';
    const r = await AUDIO.testTts('哈哈，自定义语音接通啦！');
    elTtsTestBtn.disabled = false;
    elTtsTestBtn.textContent = '🔊 测试试听';
    showModalToast(r.message, r.ok ? 'ok' : 'err');
    refreshTtsCacheCount();
  });

  elTtsClearBtn.addEventListener('click', async () => {
    await AUDIO.clearTtsCache();
    await refreshTtsCacheCount();
    showModalToast('🗑️ 已清空本地 IndexedDB 语音缓存', 'info');
  });

  on(document.getElementById('parent-book-btn'), 'click', () => {
    if (hooks.onParent) hooks.onParent();
    else openParentModal('words');
  });
  on(document.getElementById('quick-add-btn'), 'click', () => {
    if (hooks.onParent) hooks.onParent();
    else openParentModal('words');
  });
  document.getElementById('pm-close-btn').addEventListener('click', closeParentModal);
  elParentModal.addEventListener('click', e => { if (e.target === elParentModal) closeParentModal(); });

  document.querySelectorAll('#pm-scene-chips .pm-chip').forEach(c => {
    c.addEventListener('click', () => { elPmScene.value = c.dataset.s; syncModalSelectors(); });
  });
  document.querySelectorAll('#pm-m-row .pm-m-btn').forEach(b => {
    b.addEventListener('click', () => { modalMonsterType = b.dataset.m; syncModalSelectors(); });
  });
  elPmSubmit.addEventListener('click', async () => {
    const wText = elPmWord.value.trim();
    const sText = elPmScene.value.trim() || '想说淘气话时';
    if (!wText) { elPmWord.focus(); return; }
    let savedObj = null;
    if (editingWordId) {
      const target = wordbook.find(x => x.id === editingWordId);
      if (target) {
        target.word = wText;
        target.scene = sText;
        target.monsterType = modalMonsterType;
        target.scenarioText = sText + '，嘴巴差点飙出';
        if (target.builtinKey && !['屁屁', '小臭', '叽叽'].includes(wText)) delete target.builtinKey;
        savedObj = target;
      }
    } else {
      savedObj = {
        id: 'w_' + Date.now(),
        word: wText,
        scene: sText,
        scenarioText: sText + '，嘴巴差点飙出',
        monsterType: modalMonsterType,
        recReagents: []
      };
      wordbook.push(savedObj);
    }
    if (savedObj && pendingFormRec && pendingFormRec.buffer) {
      await AUDIO.saveRecording(savedObj.id, pendingFormRec.buffer, pendingFormRec.mimeType, pendingFormRec.duration);
    }
    saveWords();
    resetModalForm();
    await renderModalList();
    renderEntryWords();
    showModalToast('✅ 「' + wText + '」已加入改造词库！', 'ok');
    if (savedObj && !savedObj.builtinKey && AUDIO.hasOnlineTtsConfigured()) {
      AUDIO.prewarmWordLines(savedObj).then(() => refreshTtsCacheCount()).catch(() => {});
    }
  });

  // === Pointer / Touch Interactions ===
  on(glCanvas, 'pointerdown', (e) => {
    if (phase === 'smash') hitMonster(e.clientX, e.clientY);
    else if (phase === 'camp') campDragStartX = e.clientX;
  });
  on(window, 'pointermove', (e) => {
    if (phase === 'camp' && campDragStartX != null) {
      const dx = e.clientX - campDragStartX;
      campDragStartX = e.clientX;
      campOrbitAngle -= dx * 0.009;
    }
  });
  on(window, 'pointerup', () => { campDragStartX = null; });

  // Reagent Drag-and-Drop + Click-to-Pour
  const ghost = document.getElementById('drag-ghost');
  let dragState = null;

  document.querySelectorAll('.reagent-btn').forEach(btn => {
    btn.addEventListener('pointerdown', (e) => {
      const id = btn.dataset.r;
      if (phase !== 'pour' || poured.includes(id) || poured.length >= 2) return;
      AUDIO.unlock();
      e.preventDefault();
      btn.setPointerCapture(e.pointerId);
      dragState = { id, btn, startX: e.clientX, startY: e.clientY, moved: false };
      ghost.textContent = REAGENTS[id].ico;
      ghost.style.background = REAGENTS[id].css;
      ghost.style.left = e.clientX + 'px';
      ghost.style.top = e.clientY + 'px';
    });
    btn.addEventListener('pointermove', (e) => {
      if (!dragState || dragState.btn !== btn) return;
      const dist = Math.hypot(e.clientX - dragState.startX, e.clientY - dragState.startY);
      if (dist > 10) {
        dragState.moved = true;
        ghost.style.display = 'flex';
        ghost.style.left = e.clientX + 'px';
        ghost.style.top = e.clientY + 'px';
      }
    });
    btn.addEventListener('pointerup', (e) => {
      if (!dragState || dragState.btn !== btn) return;
      ghost.style.display = 'none';
      const id = dragState.id;
      const moved = dragState.moved;
      dragState = null;
      if (!moved || e.clientY < window.innerHeight * 0.72) pourReagent(id);
    });
    btn.addEventListener('pointercancel', () => { ghost.style.display = 'none'; dragState = null; });
  });

  // Buttons
  document.getElementById('to-scenario-btn').addEventListener('click', enterScenario);
  document.getElementById('to-shout-btn').addEventListener('click', enterShout);

  const shoutBtn = document.getElementById('shout-btn');
  on(shoutBtn, 'pointerdown', (e) => { e.preventDefault(); startShoutHold(); });
  on(window, 'pointerup', stopShoutHold);
  on(window, 'pointercancel', stopShoutHold);

  document.getElementById('mic-btn').addEventListener('click', toggleMic);
  document.getElementById('to-camp-btn').addEventListener('click', () => {
    if (hooks.onCamp) hooks.onCamp();
    else enterCamp();
  });
  document.getElementById('again-btn').addEventListener('click', enterEntry);
  document.getElementById('camp-quick-btn').addEventListener('click', () => {
    AUDIO.unlock();
    if (hooks.onCamp) hooks.onCamp();
    else if (phase === 'camp') enterEntry();
    else enterCamp();
  });
  const homeBtn = document.getElementById('home-btn');
  if (homeBtn) homeBtn.addEventListener('click', () => { if (hooks.onHome) hooks.onHome(); });
  document.getElementById('cm-play-btn').addEventListener('click', (e) => {
    AUDIO.unlock();
    AUDIO.playVoice(e.currentTarget.dataset.voice, e.currentTarget.dataset.phrase);
  });
  elMuteBtn.addEventListener('click', () => {
    const m = !AUDIO.isMuted();
    AUDIO.setMuted(m);
    elMuteBtn.textContent = m ? '🔇' : '🔊';
    elMuteBtn.classList.toggle('muted', m);
  });

  let introPlayed = false;
  on(window, 'pointerdown', () => {
    if (!introPlayed && phase === 'entry' && !elParentModal.classList.contains('show')) {
      introPlayed = true;
      AUDIO.unlock();
      AUDIO.playVoice('intro_v2');
    }
  }, { once: true });

  on(window, 'resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    VFX2D.resize();
  });

  // === Main 60FPS Animation Loop ===
  let lastT = performance.now();
  function animate(now) {
    if (!running) return;
    rafId = requestAnimationFrame(animate);
    let dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;

    if (hitStop > 0) {
      hitStop -= dt;
      VFX2D.tick(dt * 0.2);
      renderer.render(scene, camera);
      return;
    }

    const t = now * 0.001;

    // Monster Sway + Weakspot Golden Halo Timing + Hit Squash
    if (monsterMesh && phase === 'smash') {
      if (monsterDropY > 0) {
        monsterDropY = Math.max(0, monsterDropY - dt * 32);
        monsterMesh.position.y = monsterDropY;
      } else {
        monsterMesh.position.y = Math.abs(Math.sin(t * 5.2)) * 0.14;
        monsterMesh.position.x = Math.sin(t * 2.0) * 0.65;
      }
      monsterMesh.rotation.y = Math.sin(t * 2.4) * 0.24;

      // Weakspot cycle: 1.2s off -> 1.15s golden reticle ON!
      weakTimer += dt;
      if (!weakActive && weakTimer >= 1.2) {
        weakActive = true;
        weakTimer = 0;
        if (weakRingMesh) weakRingMesh.visible = true;
        elWeakPill.classList.add('show');
      } else if (weakActive && weakTimer >= 1.15) {
        weakActive = false;
        weakTimer = 0;
        if (weakRingMesh) weakRingMesh.visible = false;
        elWeakPill.classList.remove('show');
      }
      if (weakRingMesh && weakRingMesh.visible) {
        weakRingMesh.rotation.z += dt * 4.5;
        const sc = 1.0 + Math.sin(t * 14) * 0.12;
        weakRingMesh.scale.setScalar(sc);
      }

      if (monsterSquash > 0) {
        monsterSquash = Math.max(0, monsterSquash - dt * 6.5);
        const sq = 1 - monsterSquash * 0.24;
        const st = 1 + monsterSquash * 0.22;
        monsterMesh.scale.set(st, sq, st);
      } else {
        monsterMesh.scale.set(1, 1, 1);
      }
      if (wordSealSprite) {
        wordSealSprite.position.y = 2.75 + Math.sin(t * 4.5) * 0.08;
        wordSealSprite.material.rotation *= 0.85;
      }
      if (monsterHitFlash > 0) {
        monsterHitFlash -= dt;
        monsterMesh.traverse(ch => {
          if (ch.isMesh && ch.material && ch.material.emissive) {
            ch.material.emissiveIntensity = monsterHitFlash > 0 ? 1.4 : 0.25;
          }
        });
      }
    }

    // 2nd-Grade Math 8-Second Overclock Countdown (never punishes on timeout!)
    if (phase === 'math' && mathOverclockLeft > 0) {
      mathOverclockLeft = Math.max(0, mathOverclockLeft - dt);
      updateOverclockUI();
    }

    // Scenario Impulse Barrage Defense Bar (gently bounces back if reaches 100%, never fails!)
    if (phase === 'scenario' && !scenarioSolved) {
      barragePct += dt * 10.5;
      if (barragePct >= 100) {
        barragePct = 10;
        VFX2D.popWord('深呼吸！再拦一次！', window.innerWidth * 0.5, window.innerHeight * 0.44, { size: 26, color: '#38e8ff', bg: '#141026' });
      }
      elBarrageFill.style.width = barragePct.toFixed(1) + '%';
    }

    // Flying Energy Orbs -> Reactor
    for (let i = flyingOrbs.length - 1; i >= 0; i--) {
      const o = flyingOrbs[i];
      o.t += dt;
      if (o.t < 0) continue;
      const u = Math.min(1, o.t / o.dur);
      const inv = 1 - u;
      o.mesh.position.set(
        inv * inv * o.start.x + 2 * inv * u * o.ctrl.x + u * u * o.end.x,
        inv * inv * o.start.y + 2 * inv * u * o.ctrl.y + u * u * o.end.y,
        inv * inv * o.start.z + 2 * inv * u * o.ctrl.z + u * u * o.end.z
      );
      o.mesh.rotation.x += dt * 8; o.mesh.rotation.y += dt * 10;
      if (u >= 1) {
        fx3dLayer.remove(o.mesh);
        flyingOrbs.splice(i, 1);
        if (reactor.userData.crystals[o.idx]) reactor.userData.crystals[o.idx].visible = true;
        reactor.userData.targetLevel = Math.min(0.6, reactor.userData.targetLevel + 0.12);
        spawnVoxelBurst(o.end, 8, [0x38e8ff, 0xffe135], { speed: 3.2, up: 3.6, size: 0.15, emissive: true, life: 0.6 });
      }
    }

    // Reactor Liquid & Crystals
    const liq = reactor.userData.liquid;
    if (liq) {
      const curY = liq.scale.y;
      const nextY = curY + (reactor.userData.targetLevel - curY) * Math.min(1, dt * 5);
      liq.scale.y = Math.max(0.12, nextY);
      liq.position.y = 0.72 + liq.scale.y * 0.55;
      liq.material.color.lerp(reactor.userData.targetColor, Math.min(1, dt * 4));
      liq.material.emissive.copy(liq.material.color);
      reactorGlow.color.copy(liq.material.color);
    }
    reactor.userData.crystals.forEach((c, idx) => {
      if (!c.visible) return;
      c.rotation.y += dt * 2.5;
      c.position.y = 1.45 + Math.sin(t * 4 + idx * 2) * 0.18;
    });

    // Pouring 3D Bottle
    if (pourAnim) {
      pourAnim.t += dt;
      const u = Math.min(1, pourAnim.t / pourAnim.maxT);
      pourAnim.bottle.rotation.z = Math.sin(Math.min(1, u * 1.4) * Math.PI * 0.5) * 1.85;
      if (u > 0.18 && u < 0.82 && Math.random() < 0.65) {
        const dripPos = new THREE.Vector3(reactor.position.x + 0.2, 3.15, reactor.position.z);
        spawnVoxelBurst(dripPos, 2, [pourAnim.color, 0xffffff], { speed: 1.0, up: -2.5, size: 0.14, emissive: true, life: 0.45, bounce: 0 });
      }
      if (u >= 1) {
        fx3dLayer.remove(pourAnim.bottle);
        pourAnim = null;
      }
    }

    // Hero Creature + Mic Detection
    if (heroCreature) {
      const targetScale = phase === 'shout' ? (1.0 + shoutPct * 0.0028) : 1.0;
      const s = heroCreature.scale.x + (targetScale - heroCreature.scale.x) * Math.min(1, dt * 7);
      heroCreature.scale.setScalar(s);
      heroCreature.position.y = Math.abs(Math.sin(t * 4.5)) * 0.28;
      heroCreature.rotation.y = Math.sin(t * 1.6) * 0.55;
      if (auraRing) {
        auraRing.rotation.z += dt * (phase === 'shout' && shoutDone ? 3.5 : 1.4);
        const rs = 1.0 + Math.sin(t * 6) * 0.08 + (phase === 'shout' ? shoutPct * 0.004 : 0);
        auraRing.scale.setScalar(rs);
      }
      if (phase === 'shout' && micActive && micAnalyser && !shoutDone) {
        micAnalyser.getByteTimeDomainData(micData);
        let sum = 0;
        for (let i = 0; i < micData.length; i++) { const v = (micData[i] - 128) / 128; sum += v * v; }
        const rms = Math.sqrt(sum / micData.length);
        if (rms > 0.055) addShoutEnergy(rms * 36);
      }
    }

    // Camp Island hopping creatures & orbit
    if (phase === 'camp') {
      campOrbitAngle += dt * 0.14;
      camGoalPos.set(Math.sin(campOrbitAngle) * 12.2, 8.6, Math.cos(campOrbitAngle) * 12.2);
      camGoalTarget.set(0, 0.55, 0);
      campGroup.userData.creatureLayer.children.forEach(c => {
        c.position.y = c.userData.baseY + Math.abs(Math.sin(t * 3.8 + c.userData.hopPhase)) * 0.32;
        c.rotation.y += dt * 0.65;
      });
    }

    // 3D Physics Particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        fx3dLayer.remove(p.mesh);
        particles.splice(i, 1);
        continue;
      }
      p.vy += p.grav * dt;
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.z += p.vz * dt;
      p.mesh.rotation.x += p.rx * dt;
      p.mesh.rotation.y += p.ry * dt;
      if (p.bounce > 0 && p.mesh.position.y < 0.12) {
        p.mesh.position.y = 0.12;
        p.vy = -p.vy * p.bounce;
        p.vx *= 0.75; p.vz *= 0.75;
      }
      const fade = 1 - p.life / p.maxLife;
      if (fade < 0.35) p.mesh.scale.multiplyScalar(0.92);
    }

    camPos.lerp(camGoalPos, Math.min(1, dt * 5.2));
    camTarget.lerp(camGoalTarget, Math.min(1, dt * 5.2));
    camera.position.copy(camPos);
    if (shake > 0.005) {
      camera.position.x += (Math.random() - 0.5) * shake * 0.55;
      camera.position.y += (Math.random() - 0.5) * shake * 0.55;
      shake = Math.max(0, shake - dt * 2.8);
    }
    camera.lookAt(camTarget);

    VFX2D.tick(dt);
    renderer.render(scene, camera);
  }

  window.__GAME__ = {
    getState: () => ({
      phase,
      currentWord: currentWordObj ? currentWordObj.word : null,
      wordCount: wordbook.length,
      monsterHp,
      combo,
      critHits,
      weakActive,
      poured: poured.slice(),
      chemIsS,
      mathAnswer,
      mathOverclockLeft: +mathOverclockLeft.toFixed(2),
      mathOverclockWon,
      scenarioSolved,
      shoutPct,
      shoutDone,
      totalXp,
      rank: getRankInfo(totalXp).title,
      collected: getCollectedIds(),
      mappingsCount: mappings.length,
      voiceFx: AUDIO.getVoiceFx(),
      ttsProvider: AUDIO.getTtsConfig().provider
    }),
    audio: AUDIO,
    openParentModal,
    switchModalTab,
    renderModalList
  };

  enterEntry();
  updateDexUI();
  rafId = requestAnimationFrame(animate);

  const api = window.__GAME__;
  return {
    stop: stopAlchemyGame,
    getState: api.getState,
    audio: AUDIO,
    hooks
  };
}
