// @ts-nocheck
import * as THREE from 'three';

// Procedural Pixel-Art Texture Factory (Minecraft NearestFilter crispness)
export const TEX = (() => {
  const cache = {};
  function makeCanvas(w, h, drawFn) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    drawFn(g, w, h);
    const t = new THREE.CanvasTexture(c);
    t.magFilter = THREE.NearestFilter;
    t.minFilter = THREE.NearestFilter;
    t.generateMipmaps = false;
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }
  function seeded(seed) {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return () => (s = s * 16807 % 2147483647) / 2147483647;
  }
  function px(g, x, y, w, h, col) { g.fillStyle = col; g.fillRect(x, y, w, h); }

  function get(key, fn) {
    if (!cache[key]) cache[key] = fn();
    return cache[key];
  }

  return {
    stoneTile() {
      return get('stoneTile', () => makeCanvas(16, 16, (g) => {
        const r = seeded(101);
        px(g, 0, 0, 16, 16, '#484a63');
        const cols = ['#565878', '#4e506e', '#62658a', '#3f4159'];
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
          px(g, x, y, 1, 1, cols[Math.floor(r() * cols.length)]);
        }
        // Brick mortar lines
        px(g, 0, 0, 16, 1, '#2b2c40');
        px(g, 0, 8, 16, 1, '#2b2c40');
        px(g, 0, 0, 1, 8, '#2b2c40');
        px(g, 8, 8, 1, 8, '#2b2c40');
        // Subtle bevel highlight
        px(g, 1, 1, 14, 1, 'rgba(255,255,255,0.14)');
        px(g, 1, 9, 14, 1, 'rgba(255,255,255,0.12)');
      }));
    },
    labWall() {
      return get('labWall', () => makeCanvas(16, 16, (g) => {
        const r = seeded(202);
        px(g, 0, 0, 16, 16, '#352f54');
        const cols = ['#3f3863', '#363057', '#4a4273', '#2c2647'];
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
          px(g, x, y, 1, 1, cols[Math.floor(r() * cols.length)]);
        }
        px(g, 0, 7, 16, 1, '#1e1936');
        px(g, 0, 15, 16, 1, '#1e1936');
        px(g, 7, 0, 1, 8, '#1e1936');
        px(g, 15, 8, 1, 8, '#1e1936');
      }));
    },
    obsidianLava() {
      return get('obsidianLava', () => makeCanvas(16, 16, (g) => {
        const r = seeded(303);
        px(g, 0, 0, 16, 16, '#1c152e');
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
          const v = r();
          px(g, x, y, 1, 1, v > 0.7 ? '#2c2147' : v > 0.35 ? '#1e1633' : '#130d24');
        }
        // Glowing magma cracks
        const lava = [[2,3],[3,3],[3,4],[4,4],[5,4],[5,5],[10,2],[10,3],[11,3],[11,4],[12,4],[6,11],[7,11],[8,11],[8,12],[9,12],[10,12]];
        lava.forEach(([x,y], i) => px(g, x, y, 1, 1, i % 3 === 0 ? '#ffe135' : '#ff5722'));
      }));
    },
    woodPlank() {
      return get('woodPlank', () => makeCanvas(16, 16, (g) => {
        const r = seeded(404);
        const cols = ['#b57b42', '#a86e37', '#c2884e', '#99622e'];
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
          px(g, x, y, 1, 1, cols[Math.floor(r() * cols.length)]);
        }
        for (let y of [0, 4, 8, 12]) px(g, 0, y, 16, 1, '#6e431c');
        px(g, 7, 0, 1, 4, '#6e431c');
        px(g, 13, 4, 1, 4, '#6e431c');
        px(g, 4, 8, 1, 4, '#6e431c');
        px(g, 10, 12, 1, 4, '#6e431c');
      }));
    },
    grassTop() {
      return get('grassTop', () => makeCanvas(16, 16, (g) => {
        const r = seeded(505);
        const cols = ['#56c74a', '#48b53e', '#65d656', '#3fa336'];
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
          px(g, x, y, 1, 1, cols[Math.floor(r() * cols.length)]);
        }
      }));
    },
    grassSide() {
      return get('grassSide', () => makeCanvas(16, 16, (g) => {
        const r = seeded(506);
        const dirt = ['#8b5a36', '#7a4d2c', '#9c6840', '#6d4324'];
        const gr = ['#56c74a', '#48b53e', '#65d656'];
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
          const grassDepth = 4 + Math.floor(Math.sin(x * 1.4) * 1.3 + 1.3);
          px(g, x, y, 1, 1, y < grassDepth ? gr[Math.floor(r() * gr.length)] : dirt[Math.floor(r() * dirt.length)]);
        }
      }));
    },
    oakBark() {
      return get('oakBark', () => makeCanvas(16, 16, (g) => {
        const r = seeded(507);
        const cols = ['#6d4829', '#5e3c20', '#7a5230', '#4f3119'];
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
          px(g, x, y, 1, 1, cols[Math.floor(r() * cols.length)]);
        }
      }));
    },
    leafBlock() {
      return get('leafBlock', () => makeCanvas(16, 16, (g) => {
        const r = seeded(508);
        const cols = ['#3ca832', '#2e8f27', '#4dc441', '#24751e'];
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
          px(g, x, y, 1, 1, cols[Math.floor(r() * cols.length)]);
        }
      }));
    },
    glassFrame() {
      return get('glassFrame', () => makeCanvas(16, 16, (g) => {
        g.clearRect(0, 0, 16, 16);
        px(g, 0, 0, 16, 16, 'rgba(140, 235, 255, 0.22)');
        px(g, 0, 0, 16, 1, '#a5f3fc'); px(g, 0, 15, 16, 1, '#67e8f9');
        px(g, 0, 0, 1, 16, '#a5f3fc'); px(g, 15, 0, 1, 16, '#67e8f9');
        // Pixel shine diagonal
        px(g, 2, 2, 2, 1, '#ffffff'); px(g, 2, 3, 1, 2, '#ffffff');
        px(g, 11, 12, 2, 1, 'rgba(255,255,255,0.7)');
      }));
    },
    noiseBlock(key, palette, seed) {
      return get('nb_' + key, () => makeCanvas(16, 16, (g) => {
        const r = seeded(seed);
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
          px(g, x, y, 1, 1, palette[Math.floor(r() * palette.length)]);
        }
        // Subtle voxel edge
        px(g, 0, 0, 16, 1, 'rgba(255,255,255,0.16)');
        px(g, 0, 15, 16, 1, 'rgba(0,0,0,0.22)');
      }));
    },
    monsterFace(type) {
      return get('mface_' + type, () => makeCanvas(16, 16, (g) => {
        const r = seeded(type === 'volcano' ? 701 : type === 'thunder' ? 702 : 703);
        const bg = type === 'volcano' ? ['#991b1b','#b91c1c','#7f1d1d']
                 : type === 'thunder' ? ['#4c1d95','#5b21b6','#3b0764']
                 : ['#c2410c','#ea580c','#9a3412'];
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) px(g, x, y, 1, 1, bg[Math.floor(r()*bg.length)]);
        // Angry V eyebrows
        px(g, 2, 3, 3, 1, '#141026'); px(g, 4, 4, 2, 1, '#141026');
        px(g, 11, 3, 3, 1, '#141026'); px(g, 10, 4, 2, 1, '#141026');
        // Glowing eyes
        const eyeCol = type === 'thunder' ? '#38e8ff' : '#ffe135';
        px(g, 2, 5, 4, 3, '#141026'); px(g, 3, 5, 2, 2, eyeCol);
        px(g, 10, 5, 4, 3, '#141026'); px(g, 11, 5, 2, 2, eyeCol);
        // Jagged roaring mouth
        px(g, 3, 10, 10, 4, '#141026');
        px(g, 4, 10, 2, 1, '#ffffff'); px(g, 7, 10, 2, 1, '#ffffff'); px(g, 10, 10, 2, 1, '#ffffff');
        px(g, 5, 13, 2, 1, '#ffffff'); px(g, 9, 13, 2, 1, '#ffffff');
        px(g, 5, 11, 6, 2, type === 'thunder' ? '#c084fc' : '#ff4d4d');
      }));
    },
    creatureFace(id) {
      return get('cface_' + id, () => makeCanvas(16, 16, (g) => {
        const bgMap = {
          soda_lemon: '#38bdf8',
          volcano_lemon: '#fb7185',
          rainbow_soda: '#f472b6',
          rainbow_lemon: '#facc15',
          volcano_soda: '#fde68a',
          volcano_rainbow: '#fb923c'
        };
        px(g, 0, 0, 16, 16, bgMap[id] || '#38e8ff');
        px(g, 0, 0, 16, 1, 'rgba(255,255,255,0.35)');
        px(g, 0, 15, 16, 1, 'rgba(0,0,0,0.18)');
        if (id === 'rainbow_lemon') {
          // Cool superhero red visor
          px(g, 1, 4, 14, 4, '#ef4444');
          px(g, 3, 5, 3, 2, '#ffffff'); px(g, 10, 5, 3, 2, '#ffffff');
          px(g, 4, 6, 1, 1, '#141026'); px(g, 11, 6, 1, 1, '#141026');
          // Hero grin
          px(g, 5, 10, 6, 2, '#141026'); px(g, 6, 10, 4, 1, '#ffffff');
        } else if (id === 'volcano_rainbow') {
          // Knight visor
          px(g, 2, 4, 12, 4, '#1e1b4b');
          px(g, 4, 5, 2, 2, '#38e8ff'); px(g, 10, 5, 2, 2, '#38e8ff');
          px(g, 6, 10, 4, 1, '#ffffff');
        } else {
          // Kawaii sparkly pixel eyes + rosy cheeks + happy smile
          px(g, 3, 5, 3, 3, '#141026'); px(g, 3, 5, 1, 1, '#ffffff');
          px(g, 10, 5, 3, 3, '#141026'); px(g, 10, 5, 1, 1, '#ffffff');
          px(g, 1, 8, 2, 1, '#ff5ca8'); px(g, 13, 8, 2, 1, '#ff5ca8');
          px(g, 5, 10, 1, 1, '#141026'); px(g, 10, 10, 1, 1, '#141026');
          px(g, 6, 11, 4, 1, '#141026');
          px(g, 7, 10, 2, 1, '#ff4d8d');
        }
      }));
    },
    popcornStripe() {
      return get('popcornStripe', () => makeCanvas(16, 16, (g) => {
        for (let x = 0; x < 16; x++) {
          px(g, x, 0, 1, 16, Math.floor(x / 4) % 2 === 0 ? '#ef4444' : '#ffffff');
        }
        px(g, 0, 0, 16, 2, '#facc15');
      }));
    },
    starSky() {
      return get('starSky', () => {
        const c = document.createElement('canvas');
        c.width = 512; c.height = 256;
        const g = c.getContext('2d');
        const grad = g.createLinearGradient(0, 0, 0, 256);
        grad.addColorStop(0, '#130d2e');
        grad.addColorStop(0.55, '#251a57');
        grad.addColorStop(1, '#3b2478');
        g.fillStyle = grad; g.fillRect(0, 0, 512, 256);
        const r = seeded(909);
        for (let i = 0; i < 140; i++) {
          const x = Math.floor(r() * 512), y = Math.floor(r() * 190);
          const s = r() > 0.8 ? 4 : 2;
          g.fillStyle = r() > 0.6 ? '#ffe135' : '#e0f2fe';
          g.fillRect(x, y, s, s);
        }
        // Pixel moon
        g.fillStyle = '#fff59d'; g.fillRect(380, 32, 26, 26);
        g.fillStyle = '#fde047'; g.fillRect(386, 38, 6, 6); g.fillRect(396, 46, 5, 5);
        const t = new THREE.CanvasTexture(c);
        t.colorSpace = THREE.SRGBColorSpace;
        return t;
      });
    }
  };
})();
