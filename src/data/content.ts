export const FOCUS_TASKS = [
  { id: 'homework', label: '写作业' },
  { id: 'math', label: '练口算' },
  { id: 'read', label: '看漫画' },
  { id: 'build', label: '搭积木' }
] as const;

export const FOCUS_DURATIONS = [
  { id: 'demo', minutes: 10 / 60, seconds: 10, label: '10秒体验', demo: true },
  { id: '5', minutes: 5, seconds: 5 * 60, label: '5分钟', demo: false },
  { id: '10', minutes: 10, seconds: 10 * 60, label: '10分钟', demo: false },
  { id: '15', minutes: 15, seconds: 15 * 60, label: '15分钟', demo: false }
] as const;

export const MINE_ORES = [
  { id: 'co2', symbol: 'CO₂', name: '汽水矿', color: '#2E9AFE' },
  { id: 'fe', symbol: 'Fe', name: '磁铁矿', color: '#FF9F1C' },
  { id: 'cu', symbol: 'Cu', name: '绿松矿', color: '#18B89A' },
  { id: 'au', symbol: 'Au', name: '星光金', color: '#F59E0B' }
] as const;

export interface TheaterChoice {
  id: string;
  text: string;
  empathy: boolean;
  cool?: boolean;
}

export interface TheaterStory {
  id: string;
  tab: string;
  title: string;
  p1: string;
  p2: string;
  mind: string;
  goodEnding: string;
  retryHint: string;
  openVoice: string;
  defaultCool: string;
  impulse: string;
}

export const THEATER_STORIES: TheaterStory[] = [
  {
    id: 'blocks',
    tab: '积木塔倒了',
    title: '同桌碰倒积木塔',
    p1: '同桌转身一碰，三层塔塌啦！',
    p2: '他眼眶红红的：我不是故意的…',
    mind: '他心里好怕我不跟他玩，想帮我重搭！',
    goodEnding: '同桌破涕为笑，两人搭出五层高塔！',
    retryHint: '他已经很难过了。换一句酷词试试？',
    openVoice: 'scenario_xiaochou',
    defaultCool: '火山要打喷嚏啦！咱俩一起重搭！',
    impulse: '大喊：你赔我的积木塔！'
  },
  {
    id: 'lose',
    tab: '比赛差一分',
    title: '比赛输了想摔东西',
    p1: '口算差一分没拿花，火气直冒！',
    p2: '同学小声说：你刚才算得超快。',
    mind: '同学看我难过，想给我加油打气！',
    goodEnding: '我笑着圈出错题，下把稳拿星星！',
    retryHint: '摔东西解决不了分数。用酷词把火气炼掉吧。',
    openVoice: 'scenario_pipi',
    defaultCool: '哎呀我的二氧化碳！下把赢回来！',
    impulse: '把卷子揉成团摔在桌上！'
  },
  {
    id: 'queue',
    tab: '排队被插队',
    title: '排队被插队',
    p1: '滑梯排队，后面同学突然挤前面！',
    p2: '他回头眨眨眼：我以为空着呢…',
    mind: '他太想玩滑梯没看清，不是故意欺负我！',
    goodEnding: '他不好意思退回后面，还邀我一起滑！',
    retryHint: '先看懂他着急，再用酷词提醒排队。',
    openVoice: 'scenario_jiji',
    defaultCool: '彩虹泡泡糖！请排我后面哟！',
    impulse: '用力推开：你眼瞎插什么队！'
  },
  {
    id: 'ball',
    tab: '操场撞人',
    title: '操场抢球撞人',
    p1: '体育课抢球，小杰把我撞坐下。',
    p2: '膝盖有点疼，小杰伸手又不敢。',
    mind: '他只想抢到球，慌着要跟我道歉！',
    goodEnding: '小杰连声道歉，还把球传给我。',
    retryHint: '撞到人已经很慌了。先接住道歉吧。',
    openVoice: 'scenario_generic',
    defaultCool: '哎呀我的二氧化碳！下次喊一声！',
    impulse: '推回去：你眼瞎啊！'
  },
  {
    id: 'draw',
    tab: '画画被笑',
    title: '嘲笑同学画得慢',
    p1: '有人笑同桌：乌龟画画！',
    p2: '同桌把画纸往怀里收了收。',
    mind: '他想画好看才慢慢涂，被笑好想藏起来。',
    goodEnding: '同桌眼睛亮了，把云涂成晚霞色。',
    retryHint: '慢慢画不是错。送一句鼓励更酷。',
    openVoice: 'scenario_generic',
    defaultCool: '彩虹泡泡糖！你的云颜色好好看！',
    impulse: '跟着起哄：就是慢！'
  },
  {
    id: 'mom',
    tab: '妈妈催作业',
    title: '妈妈催作业顶嘴',
    p1: '我想再搭积木，妈妈喊先写口算。',
    p2: '我嘴巴一撅，妈妈还拿着碗。',
    mind: '她不是扫兴，写完我还能玩，她也能歇。',
    goodEnding: '我十分钟写完，妈妈陪我把塔加高。',
    retryHint: '妈妈催作业是想帮今晚过顺。',
    openVoice: 'scenario_generic',
    defaultCool: '火山要打喷嚏啦！我先写完再搭。',
    impulse: '顶嘴：烦死了，别管我！'
  }
];

export const WILL_CHALLENGES = [
  { id: 'no-throw', label: '输了不摔东西' },
  { id: 'one-more', label: '多坚持 1 分钟' },
  { id: 'bag', label: '自己收好书包' },
  { id: 'cool-word', label: '主动用酷词' }
];

export { TROPHY_SHELF as CREATURES } from './alchemy';
