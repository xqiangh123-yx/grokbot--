import { useEffect, useMemo, useState } from 'react';
import { WILL_CHALLENGES } from '../data/content';
import { TROPHY_SHELF } from '../data/alchemy';
import { energyStars, loadStats, recordWill, todayWillLit } from '../storage/store';
import { AUDIO } from '../audio/engine';
import { CreatureArt, IconBack, IconCheck, IconStar, IconTrophy } from './icons';

interface Props {
  onHome: () => void;
}

export function BaseScreen({ onHome }: Props) {
  const [tick, setTick] = useState(0);
  const [flipped, setFlipped] = useState<string[]>([]);
  const stats = useMemo(() => loadStats(), [tick]);
  const lit = todayWillLit();
  const owned = new Set(stats.mappings.map((m) => m.creatureId));
  const stars = energyStars(stats);

  useEffect(() => {
    AUDIO.unlock();
    AUDIO.playVoice('camp_enter', '欢迎来到元素荣誉架，点一点神兽就能看到化学秘密！');
  }, []);

  function light(id: string) {
    AUDIO.unlock();
    recordWill(id);
    AUDIO.sfxMathOk();
    AUDIO.speak('意志力挑战完成！进度会一直保留。');
    setTick((v) => v + 1);
  }

  function flip(id: string) {
    AUDIO.unlock();
    setFlipped((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    const item = TROPHY_SHELF.find((c) => c.id === id);
    if (item && owned.has(id)) AUDIO.playVoice(item.voice, item.phrase);
  }

  return (
    <div className="app-shell s5-screen" data-testid="base-screen">
      <div className="app-topbar">
        <button className="icon-circle-btn" data-testid="base-home" onClick={onHome}>
          <IconBack />
        </button>
        <div className="topbar-title-pill">
          <IconTrophy size={17} /> 炼金基地
        </div>
        <div className="energy-pill">
          <IconStar size={15} /> {stars}
        </div>
      </div>

      <div className="s5-body">
        <div className="shelf-banner">
          <div>
            <div className="shelf-title">元素与酷词荣誉架</div>
            <div className="shelf-sub">点击神兽卡片，翻转看真实化学科普</div>
          </div>
          <div className="s1-streak-chip">
            <IconTrophy size={15} /> {owned.size}/6
          </div>
        </div>

        <div className="shelf-grid">
          {TROPHY_SHELF.map((item) => {
            const got = owned.has(item.id);
            const isFlipped = flipped.includes(item.id);
            return (
              <button
                key={item.id}
                className={`trophy-card ${isFlipped ? 'flipped' : ''} ${got ? 'got' : 'locked'}`}
                data-testid={`trophy-${item.id}`}
                onClick={() => got && flip(item.id)}
              >
                {isFlipped && got ? (
                  <>
                    <span className="trophy-phrase">{item.formula}</span>
                    <div className="trophy-name">{item.name}</div>
                    <div className="trophy-fact">{item.fact}</div>
                  </>
                ) : (
                  <>
                    <CreatureArt id={item.id} size={66} />
                    <div className="trophy-name">{got ? item.name : '尚未炼成'}</div>
                    <span className="trophy-phrase">{got ? item.phrase : '去炼金炉收集'}</span>
                  </>
                )}
              </button>
            );
          })}
        </div>

        <div className="will-strip">
          <div className="will-strip-title">
            <span>今日小小意志力挑战</span>
            <span className="will-note">只奖不罚</span>
          </div>
          <div className="will-chips">
            {WILL_CHALLENGES.map((c) => (
              <button
                key={c.id}
                className={`will-chip ${lit.includes(c.id) ? 'done' : ''}`}
                data-testid={`will-${c.id}`}
                onClick={() => light(c.id)}
              >
                {lit.includes(c.id) ? <IconCheck size={15} /> : <IconStar size={14} fill="#E0C8A0" />}
                <span>{c.label}</span>
              </button>
            ))}
            {stats.customWill.map((label, i) => (
              <button
                key={`c-${i}`}
                className={`will-chip ${lit.includes(`custom-${i}`) ? 'done' : ''}`}
                data-testid={`will-custom-${i}`}
                onClick={() => light(`custom-${i}`)}
              >
                {lit.includes(`custom-${i}`) ? <IconCheck size={15} /> : <IconStar size={14} fill="#E0C8A0" />}
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
