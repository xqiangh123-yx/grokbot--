import { useEffect, useMemo, useRef, useState } from 'react';
import { FOCUS_DURATIONS, FOCUS_TASKS, MINE_ORES } from '../data/content';
import { loadStats, recordFocusMinutes, recordOreDrop } from '../storage/store';
import { AUDIO } from '../audio/engine';
import { IconBack, IconPickaxe, IconStar, MineStage } from './icons';

interface Props {
  onHome: () => void;
}

export function FocusMine({ onHome }: Props) {
  const [task, setTask] = useState<(typeof FOCUS_TASKS)[number]['id']>('homework');
  const [durationId, setDurationId] = useState<(typeof FOCUS_DURATIONS)[number]['id']>('demo');
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const [nudge, setNudge] = useState(false);
  const [beat, setBeat] = useState(0);
  const [left, setLeft] = useState(0);
  const [mined, setMined] = useState(loadStats().focusOres);
  const [oreIdx, setOreIdx] = useState(0);
  const [hint, setHint] = useState('按住节奏点，满一拍掉落元素矿！');
  const [shake, setShake] = useState(false);
  const [drops, setDrops] = useState<string[]>([]);
  const timerRef = useRef<number | null>(null);
  const beatRef = useRef(0);
  const leftRef = useRef(0);

  const duration = useMemo(() => FOCUS_DURATIONS.find((d) => d.id === durationId)!, [durationId]);
  const beatLen = duration.demo ? 10 : 15;
  const ore = MINE_ORES[oreIdx % MINE_ORES.length];
  const pct = Math.min(100, Math.round((beat / beatLen) * 100));

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, []);

  function dropOre() {
    recordOreDrop();
    setMined((v) => v + 1);
    setOreIdx((v) => v + 1);
    setDrops((prev) => [`${ore.symbol} ${ore.name}`, ...prev].slice(0, 3));
    setHint('太棒了！挖出一块闪亮元素矿石！');
    AUDIO.sfxVictory();
  }

  function start() {
    AUDIO.unlock();
    const seconds = duration.seconds;
    setLeft(seconds);
    leftRef.current = seconds;
    setBeat(0);
    beatRef.current = 0;
    setRunning(true);
    setDone(false);
    setNudge(false);
    setHint('稳稳专注中，跟着节拍开采！');
    AUDIO.speak('专注矿洞开工！每满一拍就会掉落元素矿石！');
    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = window.setInterval(() => {
      leftRef.current = +(leftRef.current - 0.25).toFixed(2);
      beatRef.current = +(beatRef.current + 0.25).toFixed(2);
      setLeft(Math.max(0, leftRef.current));
      if (beatRef.current >= beatLen) {
        beatRef.current = 0;
        setBeat(0);
        dropOre();
      } else {
        setBeat(beatRef.current);
        setHint(`稳稳专注中！还差 ${Math.ceil(beatLen - beatRef.current)} 秒掉矿！`);
      }
      if (leftRef.current <= 0) {
        if (timerRef.current) window.clearInterval(timerRef.current);
        finish();
      }
    }, 250);
  }

  function tapMine() {
    if (!running) return;
    AUDIO.unlock();
    setShake(true);
    window.setTimeout(() => setShake(false), 200);
    beatRef.current = Math.min(beatLen, beatRef.current + 1);
    setBeat(beatRef.current);
    if (beatRef.current >= beatLen) {
      beatRef.current = 0;
      setBeat(0);
      dropOre();
    }
  }

  function finish() {
    setRunning(false);
    setDone(true);
    recordFocusMinutes(duration.demo ? 1 : duration.minutes);
    AUDIO.speak('太棒了！专注能量矿石已经收进基地！');
  }

  function tryLeave() {
    if (running && !nudge) {
      setNudge(true);
      AUDIO.speak('再坚持一会儿，矿石马上掉下来！进度会保留。');
      return;
    }
    if (timerRef.current) window.clearInterval(timerRef.current);
    onHome();
  }

  return (
    <div className="app-shell s3-screen" data-testid="focus-screen">
      <div className="app-topbar light">
        <button className="icon-circle-btn" data-testid="focus-home" onClick={tryLeave}>
          <IconBack />
        </button>
        <div className="topbar-title-pill">
          <IconPickaxe size={17} /> 专注矿洞
        </div>
        <div className="energy-pill">
          <IconStar size={15} /> {mined}矿
        </div>
      </div>

      {!running && !done && (
        <div className="s3-setup">
          <div className="s3-setup-card">
            <div className="s3-setup-title">选一件今天要专心做的事</div>
            <div className="s3-top-chips wrap">
              {FOCUS_TASKS.map((t) => (
                <button
                  key={t.id}
                  className={`mine-task-chip ${task === t.id ? 'active' : ''}`}
                  data-testid={`focus-task-${t.id}`}
                  onClick={() => setTask(t.id)}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <div className="s3-setup-title">专注多久？</div>
            <div className="s3-top-chips wrap">
              {FOCUS_DURATIONS.map((d) => (
                <button
                  key={d.id}
                  className={`mine-task-chip ${durationId === d.id ? 'active' : ''}`}
                  data-testid={`focus-dur-${d.id}`}
                  onClick={() => setDurationId(d.id)}
                >
                  {d.label}
                </button>
              ))}
            </div>
            <button className="tactile-btn btn-teal full-btn tall-btn" data-testid="focus-start" onClick={start}>
              <IconPickaxe size={22} />
              <span>进入矿洞 · 开始开采</span>
            </button>
          </div>
        </div>
      )}

      {(running || done) && (
        <>
          <div className="s3-top-chips">
            {FOCUS_TASKS.map((t) => (
              <button
                key={t.id}
                className={`mine-task-chip ${task === t.id ? 'active' : ''}`}
                data-testid={`focus-task-${t.id}`}
                onClick={() => setTask(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="s3-cave-stage">
            <div className="s3-beat-block">
              <div className="s3-beat-hud">
                <div>
                  <div className="s3-beat-label">{beatLen}秒微节拍能量开采</div>
                  <div className="s3-beat-hint">{hint}</div>
                </div>
                <div className="s3-beat-timer">
                  {Math.min(beatLen, Math.floor(beat))}s / {beatLen}s
                </div>
              </div>
              <div className="s3-energy-bar">
                <div className="s3-energy-fill" style={{ width: `${pct}%` }} />
              </div>
            </div>
            <div className={shake ? 'anim-hit' : ''}>
              <MineStage progress={Math.floor(beat)} oreSymbol={ore.symbol} />
            </div>
            <div className="s3-ore-drop-row">
              <span>本轮掉落元素</span>
              <div className="s3-ore-badges">
                {(drops.length ? drops : [`${ore.symbol} ${ore.name}`]).map((d) => (
                  <span key={d} className="ore-mini-badge">
                    {d}
                  </span>
                ))}
              </div>
            </div>
          </div>
          <div className="s3-controls">
            {nudge && (
              <div className="nudge-card" data-testid="focus-nudge">
                现在离开也不会扣分，矿洞会停在这里等你。
                <button className="tactile-btn btn-amber full-btn" onClick={() => setNudge(false)}>
                  好，我再坚持一下
                </button>
                <button className="tactile-btn btn-cream full-btn" data-testid="focus-leave-anyway" onClick={onHome}>
                  先回家，进度保留
                </button>
              </div>
            )}
            {running && (
              <button className="tactile-btn btn-teal full-btn tall-btn" data-testid="focus-mine" onClick={tapMine}>
                <IconPickaxe size={22} />
                <span>按节拍开采元素矿石！</span>
              </button>
            )}
            {done && (
              <div data-testid="focus-done">
                <button className="tactile-btn btn-lime full-btn tall-btn" onClick={onHome}>
                  回家看看新矿石
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
