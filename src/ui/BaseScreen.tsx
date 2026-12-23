import { useMemo, useState } from 'react';
import { CREATURES, WILL_CHALLENGES } from '../data/content';
import { loadStats, recordWill, todayWillLit, updateParentSettings } from '../storage/store';
import { AUDIO } from '../audio/engine';
import { WorldCanvas } from './WorldCanvas';

interface Props {
  onHome: () => void;
}

export function BaseScreen({ onHome }: Props) {
  const [tick, setTick] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [custom, setCustom] = useState('');
  const stats = useMemo(() => loadStats(), [tick]);
  const lit = todayWillLit();
  const maps = (() => {
    try {
      return JSON.parse(localStorage.getItem('kuci_3d_v2_mappings') || '[]');
    } catch {
      return [];
    }
  })();
  const mapping = maps.find((m: { creatureId: string }) => m.creatureId === selected) || maps[0];

  function light(id: string) {
    AUDIO.unlock();
    recordWill(id);
    AUDIO.sfxMathOk();
    AUDIO.speak('意志力火焰点亮！闯关塔又叠高一层！');
    setTick((v) => v + 1);
  }

  function addCustom() {
    const text = custom.trim();
    if (!text) return;
    const next = [...stats.customWill, text].slice(0, 4);
    updateParentSettings({ customWill: next });
    setCustom('');
    setTick((v) => v + 1);
  }

  return (
    <div className="module-screen" data-testid="base-screen">
      <WorldCanvas key={tick} mode="camp" />
      <div className="module-hud base-hud">
        <div className="home-top">
          <div className="comic-pill">🏰 意志力挑战塔 & 方块基地</div>
          <button className="icon-btn" onClick={onHome}>
            🏠
          </button>
        </div>
        <div className="base-banner">
          🔥 连胜火焰 {stats.willStreak} · 塔 {Math.max(1, stats.towerLevel)} 层 · 火箭 {Math.max(1, stats.rocketLevel)} 层
          <div className="tiny-note">断签也不会清零，塔和火焰都会停在这里等你。拖拽可旋转小岛。</div>
        </div>
        <div className="sheet-card compact will-sheet">
          <div className="sheet-title">今日小小意志力挑战</div>
          <div className="will-grid">
            {WILL_CHALLENGES.map((c) => (
              <button
                key={c.id}
                className={`will-btn ${lit.includes(c.id) ? 'lit' : ''}`}
                data-testid={`will-${c.id}`}
                onClick={() => light(c.id)}
              >
                {c.ico} {c.label}
                {lit.includes(c.id) ? ' ✅' : ''}
              </button>
            ))}
            {stats.customWill.map((label, i) => (
              <button
                key={`c-${i}`}
                className={`will-btn ${lit.includes(`custom-${i}`) ? 'lit' : ''}`}
                onClick={() => light(`custom-${i}`)}
              >
                ⭐ {label}
              </button>
            ))}
          </div>
          <div className="chip-row">
            <input
              className="pm-input"
              placeholder="家长可加一条自定义挑战"
              value={custom}
              onChange={(e) => setCustom(e.target.value)}
              maxLength={12}
            />
            <button className="pm-chip sel" onClick={addCustom}>
              添加
            </button>
          </div>
        </div>
        <div className="camp-mapping-card">
          <div className="cm-top">
            <span className="cm-badge">🏆 专属替换战绩卡</span>
            {mapping && (
              <button
                className="cm-play-btn"
                onClick={() => AUDIO.playVoice(mapping.voice, mapping.coolWord)}
              >
                🔊 听酷词
              </button>
            )}
          </div>
          <div className="cm-body">
            {mapping
              ? `以后想说「${mapping.badWord}」时（${mapping.scene}）⚡➔ 喊「${mapping.coolWord}」`
              : '拖拽旋转看基地。先去炼金屋收集 6 只酷词神兽吧！'}
          </div>
          <div className="dex-strip">
            {CREATURES.map((c) => {
              const got = maps.some((m: { creatureId: string }) => m.creatureId === c.id);
              return (
                <button
                  key={c.id}
                  className={`dex-slot ${got ? 'got' : ''} ${selected === c.id ? 'active' : ''}`}
                  onClick={() => {
                    if (!got) return;
                    setSelected(c.id);
                    AUDIO.playVoice(c.voice, c.phrase);
                  }}
                >
                  {c.ico}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
