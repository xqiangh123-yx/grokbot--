import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const failures = [];

function assert(cond, msg) {
  if (!cond) failures.push(msg);
}

const VOICES = [
  'c_rainbow_lemon','c_rainbow_soda','c_soda_lemon','c_volcano_lemon','c_volcano_rainbow','c_volcano_soda',
  'camp_enter','camp_enter_v2','crit_perfect','intro','intro_v2','math_hint','math_ok','math_overclock','math_prompt',
  'pour_lemon','pour_one','pour_prompt','pour_rainbow','pour_soda','pour_volcano',
  'scenario_empathy','scenario_generic','scenario_jiji','scenario_pipi','scenario_win','scenario_wrong','scenario_xiaochou',
  'shout_done','shout_prompt','smash_boom','smash_boom_jiji','smash_boom_pipi','smash_boom_xiaochou','smash_mid',
  'spawn_jiji','spawn_lion','spawn_pipi','spawn_thunder','spawn_volcano','spawn_xiaochou'
];

assert(VOICES.length === 41, `voice catalog should have 41 ids, got ${VOICES.length}`);

const voiceDir = path.join(root, 'public/voices');
const files = fs.readdirSync(voiceDir).filter((f) => f.endsWith('.mp3'));
assert(files.length === 41, `expected 41 mp3 files, got ${files.length}`);
for (const id of VOICES) {
  const fp = path.join(voiceDir, `${id}.mp3`);
  assert(fs.existsSync(fp), `missing voice file ${id}.mp3`);
  if (fs.existsSync(fp)) assert(fs.statSync(fp).size > 1000, `voice file too small: ${id}.mp3`);
}

const srcBlob = [
  'src/data/voices.ts',
  'src/data/alchemy.ts',
  'src/data/content.ts',
  'src/ui/HomeScreen.tsx',
  'src/ui/AlchemyScreen.tsx',
  'src/ui/FocusMine.tsx',
  'src/ui/TheaterScreen.tsx',
  'src/ui/BaseScreen.tsx',
  'src/ui/ParentGate.tsx',
  'src/audio/engine.ts'
].map((rel) => fs.readFileSync(path.join(root, rel), 'utf8')).join('\n');

for (const id of VOICES) {
  assert(srcBlob.includes(`'${id}'`) || srcBlob.includes(`"${id}"`), `voice id not referenced in 2.0 source: ${id}`);
}

const iosKeep = [
  'capacitor.config.ts',
  '.github/workflows/ios-build.yml',
  'ios-template/App/App/Info.plist',
  'ios-template/App/App/Assets.xcassets/AppIcon.appiconset/Contents.json',
  'ios-template/App/App/Assets.xcassets/AppIcon.appiconset/Icon-1024.png',
  'app-store/SUBMISSION_GUIDE.md',
  'app-store/metadata_zh-Hans.md',
  'app-store/privacy-policy.html',
  'app-store/AppIcon-1024.png'
];
for (const rel of iosKeep) {
  assert(fs.existsSync(path.join(root, rel)), `missing iOS/App Store file: ${rel}`);
}

const store = fs.readFileSync(path.join(root, 'src/storage/store.ts'), 'utf8');
assert(store.includes("kuci_v1_stats"), 'store must keep kuci_v1_stats');
assert(store.includes("kuci_3d_v2_mappings"), 'store must keep kuci_3d_v2_mappings');

const emojiRe = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
const uiFiles = [
  'src/App.tsx',
  'src/data/content.ts',
  'src/data/alchemy.ts',
  'src/ui/HomeScreen.tsx',
  'src/ui/AlchemyScreen.tsx',
  'src/ui/FocusMine.tsx',
  'src/ui/TheaterScreen.tsx',
  'src/ui/BaseScreen.tsx',
  'src/ui/ParentGate.tsx',
  'src/ui/ParentSpace.tsx',
  'src/ui/BedtimeOverlay.tsx',
  'src/ui/MicExplain.tsx',
  'src/ui/icons.tsx'
];
for (const rel of uiFiles) {
  const text = fs.readFileSync(path.join(root, rel), 'utf8');
  const m = text.match(emojiRe);
  assert(!m, `system emoji found in ${rel}: ${m && m[0]}`);
}

const alchemy = fs.readFileSync(path.join(root, 'src/data/alchemy.ts'), 'utf8');
assert(alchemy.includes("lemon_soda"), 'recipe lemon_soda missing');
assert(alchemy.includes('哎呀我的二氧化碳'), 'default cool phrase missing');

if (failures.length) {
  console.error(failures.join('\n'));
  process.exit(1);
}
console.log('UNIT_OK', { voices: VOICES.length, files: files.length });
