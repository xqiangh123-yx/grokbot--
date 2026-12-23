import { useEffect } from 'react';
import { loadStats } from '../storage/store';
import { AUDIO } from '../audio/engine';
import {
  IconFlame,
  IconFlask,
  IconMask,
  IconPickaxe,
  IconShield,
  IconTrophy,
  MascotAvatar,
  WorkshopRoom
} from './icons';

interface Props {
  onEnter: (screen: 'alchemy' | 'focus' | 'theater' | 'base') => void;
  onParent: () => void;
}

export function HomeScreen({ onEnter, onParent }: Props) {
  const stats = loadStats();
  const collected = new Set(stats.mappings.map((m) => m.creatureId)).size;

  useEffect(() => {
    AUDIO.unlock();
    const seen = localStorage.getItem('kuci_v2_intro_seen');
    AUDIO.playVoice(seen ? 'intro_v2' : 'intro', '欢迎回到酷词炼金屋，今晚把情绪原矿炼成酷词吧！');
    localStorage.setItem('kuci_v2_intro_seen', '1');
  }, []);

  return (
    <div className="app-shell s1-screen" data-testid="home-screen">
      <div className="s1-header">
        <div className="s1-badge">
          <div className="s1-badge-avatar">
            <MascotAvatar size={30} />
          </div>
          <div className="s1-badge-text">
            <span className="s1-badge-name">小宇的炼金屋</span>
            <span className="s1-badge-rank">酸碱小博士 · Lv.{Math.max(1, stats.mappings.length)}</span>
          </div>
        </div>
        <button className="s1-parent-btn" data-testid="parent-entry" onClick={onParent}>
          <IconShield size={16} />
          <span>家长舱</span>
        </button>
      </div>

      <div className="s1-speech">
        <div>
          <div className="s1-speech-text">咕噜：今晚把哪块情绪原矿炼酷？</div>
          <div className="s1-speech-sub">只奖不罚 · 进度永不清零</div>
        </div>
        <div className="s1-streak-chip">
          <IconFlame size={14} /> {Math.max(1, stats.willStreak)}天
        </div>
      </div>

      <div className="s1-room-stage">
        <div className="s1-room-svg-wrap">
          <WorkshopRoom />
        </div>
        <div className="s1-hotspots">
          <button className="tactile-btn btn-amber s1-center-cta" data-testid="mod-alchemy" onClick={() => onEnter('alchemy')}>
            <IconFlask size={22} color="#FFF3D1" />
            <span>打开主炼金炉 · 炼酷词！</span>
          </button>

          <div className="s1-sub-portals">
            <button className="portal-card mine" data-testid="mod-focus" onClick={() => onEnter('focus')}>
              <div className="portal-icon">
                <IconPickaxe size={24} />
              </div>
              <span className="portal-title">专注矿洞</span>
              <span className="portal-tag">15秒挖矿</span>
            </button>

            <button className="portal-card theater" data-testid="mod-theater" onClick={() => onEnter('theater')}>
              <div className="portal-icon">
                <IconMask size={24} />
              </div>
              <span className="portal-title">酷词小剧场</span>
              <span className="portal-tag">读心漫画</span>
            </button>

            <button className="portal-card base" data-testid="mod-base" onClick={() => onEnter('base')}>
              <div className="portal-icon">
                <IconTrophy size={24} />
              </div>
              <span className="portal-title">元素基地</span>
              <span className="portal-tag">已藏 {collected} 只</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
