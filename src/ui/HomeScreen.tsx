import { loadStats } from '../storage/store';

interface Props {
  onEnter: (screen: 'alchemy' | 'focus' | 'theater' | 'base') => void;
  onParent: () => void;
}

export function HomeScreen({ onEnter, onParent }: Props) {
  const stats = loadStats();
  return (
    <div className="home-screen" data-testid="home-screen">
      <div className="home-top">
        <div className="comic-pill">🧪 酷词炼金屋</div>
        <button className="parent-btn" data-testid="parent-entry" onClick={onParent}>
          👨‍👦 家长
        </button>
      </div>
      <div className="home-hero">
        <div className="home-title">生气了？把它炼成酷词！</div>
        <div className="home-sub">今晚选一座岛去冒险 · 只奖不罚</div>
        <div className="home-stats">
          <span>💎 酷词 {stats.mappings.length}</span>
          <span>⛏️ 矿石 {stats.focusOres}</span>
          <span>❤️ 红心 {stats.hearts}</span>
          <span>🔥 意志 {stats.willLitTotal}</span>
        </div>
      </div>
      <div className="home-grid">
        <button className="home-card alchemy" data-testid="mod-alchemy" onClick={() => onEnter('alchemy')}>
          <span className="hc-ico">🧪</span>
          <span className="hc-name">酷词炼金屋</span>
          <span className="hc-sub">敲碎词怪 · 炼出神兽</span>
        </button>
        <button className="home-card focus" data-testid="mod-focus" onClick={() => onEnter('focus')}>
          <span className="hc-ico">⛏️</span>
          <span className="hc-name">专注力矿井</span>
          <span className="hc-sub">一层层搭高火箭</span>
        </button>
        <button className="home-card theater" data-testid="mod-theater" onClick={() => onEnter('theater')}>
          <span className="hc-ico">💬</span>
          <span className="hc-name">读心小剧场</span>
          <span className="hc-sub">看看朋友心里话</span>
        </button>
        <button className="home-card base" data-testid="mod-base" onClick={() => onEnter('base')}>
          <span className="hc-ico">🏰</span>
          <span className="hc-name">意志力基地</span>
          <span className="hc-sub">点亮挑战 · 逛方块岛</span>
        </button>
      </div>
    </div>
  );
}
