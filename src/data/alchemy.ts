export type ReagentId = 'soda' | 'lemon' | 'volcano' | 'rainbow';

export interface ReagentDef {
  id: ReagentId;
  name: string;
  chem: string;
  color: string;
  voice: string;
}

export interface RecipeDef {
  id: string;
  name: string;
  phrase: string;
  voice: string;
  fact: string;
  formula: string;
}

export interface OreWord {
  id: string;
  word: string;
  scene: string;
  elementTag: string;
  recReagents: ReagentId[];
  coolPhrase: string;
  creatureName: string;
  creatureId: string;
  chemFact: string;
  spawnVoice: string;
  boomVoice: string;
  builtinKey?: string;
  monsterType?: string;
}

export const REAGENTS: ReagentDef[] = [
  { id: 'soda', name: '小苏打', chem: 'NaHCO₃ 产气', color: '#18B89A', voice: 'pour_soda' },
  { id: 'lemon', name: '柠檬汁', chem: '柠檬酸催化', color: '#F59E0B', voice: 'pour_lemon' },
  { id: 'volcano', name: '火山粉', chem: '热能放热', color: '#FF5D5D', voice: 'pour_volcano' },
  { id: 'rainbow', name: '彩虹糖豆', chem: '蜂窝封音', color: '#845EF7', voice: 'pour_rainbow' }
];

export const RECIPES: Record<string, RecipeDef> = {
  lemon_soda: {
    id: 'soda_lemon',
    name: '汽水火箭神兽',
    phrase: '哎呀我的二氧化碳！',
    voice: 'c_soda_lemon',
    fact: '小苏打遇柠檬酸会酸碱中和，瞬间冒出大量二氧化碳气泡！',
    formula: 'NaHCO₃ + 柠檬酸'
  },
  lemon_volcano: {
    id: 'volcano_lemon',
    name: '护目镜火山龙',
    phrase: '火山要打喷嚏啦！',
    voice: 'c_volcano_lemon',
    fact: '氧化放热加酸性催化，会释放高压水蒸气，像小火山喷发！',
    formula: '火山粉 + 柠檬酸'
  },
  rainbow_soda: {
    id: 'rainbow_soda',
    name: '七彩弹弹史莱姆',
    phrase: '彩虹泡泡糖！',
    voice: 'c_rainbow_soda',
    fact: '气泡裹住糖粒形成多孔蜂窝，在科学里真的能吸收刺耳噪音！',
    formula: '糖微粒 + CO₂ 气泡'
  },
  lemon_rainbow: {
    id: 'rainbow_lemon',
    name: '酸甜柠檬闪电侠',
    phrase: '酸甜柠檬闪电侠！',
    voice: 'c_rainbow_lemon',
    fact: '柠檬酸里有自由离子，真的能做成水果小电池！',
    formula: '柠檬酸离子液'
  },
  soda_volcano: {
    id: 'volcano_soda',
    name: '爆米花大厨神兽',
    phrase: '蘑菇云爆米花！',
    voice: 'c_volcano_soda',
    fact: '小苏打受热分解出二氧化碳，像玉米粒里的水变成高压水蒸气。',
    formula: '小苏打 + 热能'
  },
  rainbow_volcano: {
    id: 'volcano_rainbow',
    name: '岩浆棉花糖骑士',
    phrase: '岩浆棉花糖骑士！',
    voice: 'c_volcano_rainbow',
    fact: '蔗糖受热焦糖化，再遇热气膨胀就会拉出香甜棉花糖丝。',
    formula: '蔗糖 + 高温气体'
  }
};

export const DEFAULT_ORE_WORDS: OreWord[] = [
  {
    id: 'w_pipi',
    word: '屁屁',
    scene: '想逗全班大笑',
    elementTag: '臭气原矿',
    recReagents: ['soda', 'lemon'],
    coolPhrase: '哎呀我的二氧化碳！',
    creatureName: '汽水火箭神兽',
    creatureId: 'soda_lemon',
    chemFact: RECIPES.lemon_soda.fact,
    spawnVoice: 'spawn_pipi',
    boomVoice: 'smash_boom_pipi',
    builtinKey: 'pipi',
    monsterType: 'volcano'
  },
  {
    id: 'w_xiaochou',
    word: '小臭',
    scene: '方块塔被碰倒',
    elementTag: '雷暴原矿',
    recReagents: ['volcano', 'lemon'],
    coolPhrase: '火山要打喷嚏啦！',
    creatureName: '护目镜火山龙',
    creatureId: 'volcano_lemon',
    chemFact: RECIPES.lemon_volcano.fact,
    spawnVoice: 'spawn_xiaochou',
    boomVoice: 'smash_boom_xiaochou',
    builtinKey: 'xiaochou',
    monsterType: 'thunder'
  },
  {
    id: 'w_jiji',
    word: '叽叽',
    scene: '游戏连输心态炸',
    elementTag: '噪音原矿',
    recReagents: ['rainbow', 'soda'],
    coolPhrase: '彩虹泡泡糖！',
    creatureName: '七彩弹弹史莱姆',
    creatureId: 'rainbow_soda',
    chemFact: RECIPES.rainbow_soda.fact,
    spawnVoice: 'spawn_jiji',
    boomVoice: 'smash_boom_jiji',
    builtinKey: 'jiji',
    monsterType: 'lion'
  }
];

export const TROPHY_SHELF = [
  { id: 'soda_lemon', name: '汽水火箭神兽', phrase: '哎呀我的二氧化碳！', formula: 'NaHCO₃ + 柠檬酸', fact: RECIPES.lemon_soda.fact, voice: 'c_soda_lemon' },
  { id: 'volcano_lemon', name: '护目镜火山龙', phrase: '火山要打喷嚏啦！', formula: '火山粉 + 柠檬酸', fact: RECIPES.lemon_volcano.fact, voice: 'c_volcano_lemon' },
  { id: 'rainbow_soda', name: '七彩弹弹史莱姆', phrase: '彩虹泡泡糖！', formula: '糖微粒 + CO₂ 气泡', fact: RECIPES.rainbow_soda.fact, voice: 'c_rainbow_soda' },
  { id: 'rainbow_lemon', name: '酸甜柠檬闪电侠', phrase: '酸甜柠檬闪电侠！', formula: '柠檬酸离子液', fact: RECIPES.lemon_rainbow.fact, voice: 'c_rainbow_lemon' },
  { id: 'volcano_soda', name: '爆米花大厨神兽', phrase: '蘑菇云爆米花！', formula: '小苏打 + 热能', fact: RECIPES.soda_volcano.fact, voice: 'c_volcano_soda' },
  { id: 'volcano_rainbow', name: '岩浆棉花糖骑士', phrase: '岩浆棉花糖骑士！', formula: '蔗糖 + 高温气体', fact: RECIPES.rainbow_volcano.fact, voice: 'c_volcano_rainbow' }
];

const WORDS_KEY = 'kuci_3d_v2_words';

export function recipeKey(a: string, b: string): string {
  const pair = [a, b].sort().join('_');
  const aliases: Record<string, string> = {
    lemon_soda: 'lemon_soda',
    lemon_volcano: 'lemon_volcano',
    rainbow_soda: 'rainbow_soda',
    lemon_rainbow: 'lemon_rainbow',
    soda_volcano: 'soda_volcano',
    rainbow_volcano: 'rainbow_volcano'
  };
  return aliases[pair] || pair;
}

export function resolveRecipe(a: ReagentId, b: ReagentId): RecipeDef {
  return RECIPES[recipeKey(a, b)] || RECIPES.lemon_soda;
}

function spawnForMonster(monsterType?: string): string {
  if (monsterType === 'thunder') return 'spawn_thunder';
  if (monsterType === 'lion') return 'spawn_lion';
  return 'spawn_volcano';
}

export function loadOreWords(): OreWord[] {
  try {
    const raw = JSON.parse(localStorage.getItem(WORDS_KEY) || 'null');
    if (Array.isArray(raw) && raw.length) {
      return raw.map((w: Record<string, string>, i: number) => {
        const builtin = DEFAULT_ORE_WORDS.find((d) => d.id === w.id || d.builtinKey === w.builtinKey);
        if (builtin) return { ...builtin, word: w.word || builtin.word, scene: shortenScene(w.scene || builtin.scene) };
        const rec = DEFAULT_ORE_WORDS[i % DEFAULT_ORE_WORDS.length];
        return {
          ...rec,
          id: w.id || `w_custom_${i}`,
          word: w.word || rec.word,
          scene: shortenScene(w.scene || rec.scene),
          spawnVoice: spawnForMonster(w.monsterType),
          boomVoice: 'smash_boom',
          builtinKey: undefined,
          monsterType: w.monsterType
        };
      });
    }
  } catch {
    /* ignore */
  }
  return DEFAULT_ORE_WORDS.map((w) => ({ ...w }));
}

export function shortenScene(scene: string): string {
  const clean = (scene || '').replace(/[时了的]/g, '').trim();
  return clean.length > 8 ? clean.slice(0, 8) : clean || '此刻心情';
}
