import { useEffect, useMemo, useRef, useState } from 'react';
import { FOCUS_DURATIONS, FOCUS_TASKS } from '../data/content';
import { recordFocus } from '../storage/store';
import { AUDIO } from '../audio/engine';
import { WorldCanvas } from './WorldCanvas';

interface Props {
  onHome: () => void;
}

export function FocusMine({ onHome }: Props) {
  const [task, setTask] = useState<(typeof FOCUS_TASKS)[number]['id']>('homework');
  const [custom, setCustom] = useState('练字');
  const [durationId, setDurationId] = useState<(typeof FOCUS_DURATIONS)[number]['id']>('demo');
  const [running, setRunning] = useState(false);
  const [left, setLeft] = useState(0);
  const [total, setTotal] = useState(10);
  const [nudge, setNudge] = useState(false);
  const [done, setDone] = useState(false);
  const timerRef = useRef<number | null>(null);

  const duration = useMemo(() => FOCUS_DURATIONS.find((d) => d.id === durationId)!, [durationId]);
  const progress = total > 0 ? Math.min(1, 1 - left / total) : 0;
  const taskLabel = task === 'custom' ? custom || '自定义' : FOCUS_TASKS.find((t) => t.id === task)!.label;

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, []);

  function start() {
    AUDIO.unlock();
    const seconds = duration.demo ? 10 : duration.minutes * 60;
    setTotal(seconds);
    setLeft(seconds);
    setRunning(true);
    setDone(false);
    setNudge(false);
    AUDIO.speak('专注矿井开工！一层层把火箭搭高吧！');
    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = window.setInterval(() => {
      setLeft((v) => {
        if (v <= 0.25) {
          if (timerRef.current) window.clearInterval(timerRef.current);
          finish(duration.demo ? 1 : duration.minutes);
          return 0;
        }
        return +(v - 0.25).toFixed(2);
      });
    }, 250);
  }

  function finish(minutes: number) {
    setRunning(false);
    setDone(true);
    recordFocus(minutes);
    AUDIO.sfxVictory();
    AUDIO.speak('太棒了！专注能量矿石到手，火箭又长高一层！');
  }

  function tryLeave() {
    if (running && !nudge) {
      setNudge(true);
      AUDIO.speak('再坚持三十秒，火箭马上又要长高啦！');
      return;
    }
    if (timerRef.current) window.clearInterval(timerRef.current);
    onHome();
  }

  return (
    <div className="module-screen" data-testid="focus-screen">
      <WorldCanvas mode="mine" progress={running || done ? progress : 0.08} />
      <div className="module-hud">
        <div className="home-top">
          <div className="comic-pill">⛏️ 专注力能量矿井</div>
          <button className="icon-btn" data-testid="focus-home" onClick={tryLeave}>
            🏠
          </button>
        </div>

        {!running && !done && (
          <div className="sheet-card">
            <div className="sheet-title">选一件今天要专心做的事</div>
            <div className="chip-row">
              {FOCUS_TASKS.map((t) => (
                <button
                  key={t.id}
                  className={`pm-chip ${task === t.id ? 'sel' : ''}`}
                  data-testid={`focus-task-${t.id}`}
                  onClick={() => setTask(t.id)}
                >
                  {t.ico} {t.label}
                </button>
              ))}
            </div>
            {task === 'custom' && (
              <input className="pm-input" value={custom} onChange={(e) => setCustom(e.target.value)} maxLength={10} />
            )}
            <div className="sheet-title">专注多久？</div>
            <div className="chip-row">
              {FOCUS_DURATIONS.map((d) => (
                <button
                  key={d.id}
                  className={`pm-chip ${durationId === d.id ? 'sel' : ''}`}
                  data-testid={`focus-dur-${d.id}`}
                  onClick={() => setDurationId(d.id)}
                >
                  {d.label}
                </button>
              ))}
            </div>
            <button className="big-action-btn gold" data-testid="focus-start" onClick={start}>
              🚀 开始建造专注火箭
            </button>
          </div>
        )}

        {running && (
          <div className="sheet-card">
            <div className="sheet-title">
              正在专心：{taskLabel} · {Math.ceil(left)} 秒
            </div>
            <div className="charge-outer">
              <div className="charge-fill" style={{ width: `${progress * 100}%` }} />
              <div className="charge-label">火箭建造 {Math.round(progress * 100)}%</div>
            </div>
            {nudge && (
              <div className="nudge-card" data-testid="focus-nudge">
                再坚持 30 秒！矿石正在发光，现在离开也不会扣分，只是火箭会停在这里等你。
                <button className="big-action-btn gold" onClick={() => setNudge(false)}>
                  好，我再坚持一下
                </button>
                <button className="big-action-btn pink" data-testid="focus-leave-anyway" onClick={onHome}>
                  先回家，进度保留
                </button>
              </div>
            )}
          </div>
        )}

        {done && (
          <div className="sheet-card" data-testid="focus-done">
            <div className="sheet-title">💎 专注能量矿石 +1</div>
            <p>火箭塔又长高一层！休息一下，去基地看看新建筑吧。</p>
            <button className="big-action-btn green" onClick={onHome}>
              回家看看
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
