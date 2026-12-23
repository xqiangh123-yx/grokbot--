export const FOCUS_TASKS = [
  { id: 'homework', ico: '📘', label: '写作业' },
  { id: 'math', ico: '🔢', label: '练口算' },
  { id: 'read', ico: '📖', label: '看书' },
  { id: 'build', ico: '🧱', label: '拼装' },
  { id: 'custom', ico: '⭐', label: '自定义' }
] as const;

export const FOCUS_DURATIONS = [
  { id: 'demo', minutes: 10 / 60, label: '10秒体验', demo: true },
  { id: '5', minutes: 5, label: '5分钟', demo: false },
  { id: '10', minutes: 10, label: '10分钟', demo: false },
  { id: '15', minutes: 15, label: '15分钟', demo: false }
] as const;

export interface TheaterChoice {
  id: string;
  text: string;
  empathy: boolean;
}

export interface TheaterStory {
  id: string;
  title: string;
  ico: string;
  panels: [string, string, string];
  mindRead: string;
  choices: TheaterChoice[];
  goodEnding: string;
  retryHint: string;
}

export const THEATER_STORIES: TheaterStory[] = [
  {
    id: 'blocks',
    title: '同桌碰倒积木塔',
    ico: '🧱',
    panels: [
      '课间，我刚把积木塔搭到第三层，同桌一转身，哗啦——塔倒了！',
      '我脸一下子热了，拳头都握紧了。同桌愣在原地，眼睛有点红。',
      '我深吸一口气，先看看他心里在想什么。'
    ],
    mindRead: '🔍 同桌内心：我不是故意的……他会不会再也不跟我玩了？我想帮忙重搭。',
    choices: [
      { id: 'a', text: '大喊：你赔我的塔！', empathy: false },
      { id: 'b', text: '说：没事，我们一起重搭，下次小心一点。', empathy: true },
      { id: 'c', text: '扭头走开，再也不理他。', empathy: false }
    ],
    goodEnding: '同桌破涕为笑，搬来更多积木。新塔比刚才还高，还插了一面小旗！',
    retryHint: '他已经很难过了。换一句暖心的话试试？'
  },
  {
    id: 'ball',
    title: '操场抢球撞人',
    ico: '⚽',
    panels: [
      '体育课抢球，小杰冲太快，把我撞坐在地上。',
      '膝盖有点疼，我想立刻吼回去。小杰伸手想拉我，又不敢。',
      '我先用读心放大镜看看他。'
    ],
    mindRead: '🔍 小杰内心：糟了，我只想抢到球……他摔疼了吗？我想道歉。',
    choices: [
      { id: 'a', text: '推回去：你眼瞎啊！', empathy: false },
      { id: 'b', text: '拍拍土：下次喊一声，我们继续比赛！', empathy: true },
      { id: 'c', text: '坐着生气，谁也不理。', empathy: false }
    ],
    goodEnding: '小杰连声说对不起，还把球传给我。老师竖起大拇指：这才是球队默契！',
    retryHint: '撞到人已经很慌了。先接住道歉，再继续玩吧。'
  },
  {
    id: 'lose',
    title: '比赛输了想摔东西',
    ico: '🏆',
    panels: [
      '口算比赛我差一分没拿到小红花，橡皮都捏变形了。',
      '我想把卷子揉成一团扔掉。旁边的同学小声说：你刚才那题其实很快。',
      '我先看看自己心里那团火，再看看同学。'
    ],
    mindRead: '🔍 同学内心：他好像很难过。我想告诉他，输一次不等于不会。',
    choices: [
      { id: 'a', text: '把卷子摔在桌上。', empathy: false },
      { id: 'b', text: '说：哎呀我的二氧化碳！下次我再练这题。', empathy: true },
      { id: 'c', text: '怪题目出得太难。', empathy: false }
    ],
    goodEnding: '我把错题圈出来，同学陪我再算一遍。第二次，我自己给自己贴了颗星。',
    retryHint: '摔东西解决不了分数。用酷词把火气炼掉吧。'
  },
  {
    id: 'draw',
    title: '嘲笑同学画得慢',
    ico: '🎨',
    panels: [
      '美术课，同桌还在涂第一朵云，有人笑他：乌龟画画！',
      '我也差点跟着笑。同桌把画纸往怀里收了收。',
      '我打开读心放大镜。'
    ],
    mindRead: '🔍 同桌内心：我想画得更好看，所以才慢慢涂。被笑的时候好想把画藏起来。',
    choices: [
      { id: 'a', text: '跟着起哄：就是慢！', empathy: false },
      { id: 'b', text: '说：你的云颜色好好看，我等你一起交。', empathy: true },
      { id: 'c', text: '假装没听见，自己画完就走。', empathy: false }
    ],
    goodEnding: '同桌眼睛亮了，把那朵云涂成晚霞色。老师把两张画并排贴上墙。',
    retryHint: '慢慢画不是错。送一句鼓励，比跟着笑更酷。'
  },
  {
    id: 'mom',
    title: '妈妈催作业顶嘴',
    ico: '🏠',
    panels: [
      '晚饭后我想再搭一会儿积木，妈妈说：先把口算写完。',
      '我嘴巴一撅，差点顶回去。妈妈手里还拿着没洗完的碗。',
      '我用放大镜看看妈妈在想什么。'
    ],
    mindRead: '🔍 妈妈内心：我不是要扫兴。写完作业，你还有时间玩，我也能歇一会儿。',
    choices: [
      { id: 'a', text: '顶嘴：烦死了，别管我！', empathy: false },
      { id: 'b', text: '说：火山要打喷嚏啦！我先写完，再来搭。', empathy: true },
      { id: 'c', text: '把积木一推，躲进房间。', empathy: false }
    ],
    goodEnding: '我十分钟写完口算。妈妈擦干手，陪我把积木塔又加高一层。',
    retryHint: '妈妈催作业是想帮你把今晚过顺。换酷词说说看。'
  },
  {
    id: 'brother',
    title: '弟弟弄乱玩具',
    ico: '🧸',
    panels: [
      '我刚把恐龙按大小排好，弟弟冲过来，队伍全乱了。',
      '弟弟举着一只小三角龙，笑得口水都出来了。',
      '我先读一读他的小心思。'
    ],
    mindRead: '🔍 弟弟内心：哥哥的恐龙好威风！我想学他排队，可是手还不太听话。',
    choices: [
      { id: 'a', text: '吼他：谁让你碰的！', empathy: false },
      { id: 'b', text: '说：彩虹泡泡糖！来，我们重新排一支恐龙队。', empathy: true },
      { id: 'c', text: '把玩具全部收走，不给他玩。', empathy: false }
    ],
    goodEnding: '弟弟学着把小恐龙放回队伍，还把最大的那只郑重交给我。客厅变成侏罗纪公园！',
    retryHint: '弟弟还小，弄乱常常是想加入。邀请他一起收拾吧。'
  }
];

export const WILL_CHALLENGES = [
  { id: 'no-throw', ico: '🧸', label: '输了不摔东西' },
  { id: 'one-more', ico: '⏱️', label: '想放弃时多坚持1分钟' },
  { id: 'bag', ico: '🎒', label: '自己收书包' },
  { id: 'cool-word', ico: '⚡', label: '主动用酷词代替旧词' }
];

export const CREATURES = [
  { id: 'soda_lemon', ico: '🚀', name: '汽水火箭神兽', phrase: '哎呀我的二氧化碳！', voice: 'c_soda_lemon' },
  { id: 'volcano_lemon', ico: '🦖', name: '护目镜小火山龙', phrase: '火山要打喷嚏啦！', voice: 'c_volcano_lemon' },
  { id: 'rainbow_soda', ico: '🫧', name: '七彩弹弹史莱姆', phrase: '彩虹泡泡糖！', voice: 'c_rainbow_soda' },
  { id: 'rainbow_lemon', ico: '⚡', name: '酸甜柠檬闪电侠', phrase: '酸甜柠檬闪电侠！', voice: 'c_rainbow_lemon' },
  { id: 'volcano_soda', ico: '🍿', name: '爆米花大厨神兽', phrase: '蘑菇云爆米花！', voice: 'c_volcano_soda' },
  { id: 'volcano_rainbow', ico: '⚔️', name: '岩浆棉花糖骑士', phrase: '岩浆棉花糖骑士！', voice: 'c_volcano_rainbow' }
];
