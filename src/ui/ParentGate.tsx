import { useEffect, useMemo, useRef, useState } from 'react';
import { AUDIO } from '../audio/engine';
import { IconShield } from './icons';

interface Props {
  onPass: () => void;
  onCancel: () => void;
}

export function ParentGate({ onPass, onCancel }: Props) {
  const puzzle = useMemo(() => {
    const a = 6 + Math.floor(Math.random() * 3);
    const b = 6 + Math.floor(Math.random() * 3);
    const ans = a * b;
    const opts = [ans, ans + b, Math.max(1, ans - a)].sort(() => Math.random() - 0.5);
    return { a, b, ans, opts };
  }, []);
  const [hold, setHold] = useState(0);
  const [misses, setMisses] = useState(0);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    AUDIO.unlock();
    AUDIO.playVoice('math_prompt', `请算出 ${puzzle.a} 乘 ${puzzle.b}`);
  }, [puzzle.a, puzzle.b]);

  function startHold() {
    const started = Date.now();
    timer.current = window.setInterval(() => {
      const p = Math.min(1, (Date.now() - started) / 3000);
      setHold(p);
      if (p >= 1) {
        if (timer.current) window.clearInterval(timer.current);
        AUDIO.playVoice('math_ok', '门控通过，欢迎进入家长护航舱。');
        onPass();
      }
    }, 50);
  }
  function stopHold() {
    if (timer.current) window.clearInterval(timer.current);
    setHold(0);
  }

  function answer(n: number) {
    if (n === puzzle.ans) {
      AUDIO.playVoice(misses === 0 ? 'math_overclock' : 'math_ok', '答对了，欢迎进入家长护航舱。');
      onPass();
      return;
    }
    setMisses((v) => v + 1);
    AUDIO.playVoice('math_hint', '再想一想，这是二年级乘法题。');
  }

  return (
    <div className="app-shell gate-screen" data-testid="parent-gate">
      <div className="parent-gate-card">
        <IconShield size={42} />
        <div className="gate-title">家长护航门控</div>
        <div className="gate-sub">防止孩子误触 · 请完成二年级乘法题解锁</div>
        <div className="math-q">
          {puzzle.a} × {puzzle.b} = ?
        </div>
        <div className="math-opts">
          {puzzle.opts.map((n) => (
            <button
              key={n}
              className="tactile-btn btn-cream math-opt"
              data-testid={`gate-opt-${n}`}
              data-answer={n === puzzle.ans ? '1' : '0'}
              onClick={() => answer(n)}
            >
              {n}
            </button>
          ))}
        </div>
        <button
          className="tactile-btn btn-amber full-btn"
          data-testid="gate-hold"
          onPointerDown={startHold}
          onPointerUp={stopHold}
          onPointerLeave={stopHold}
        >
          长按 3 秒进入 {hold > 0 ? `${Math.round(hold * 100)}%` : ''}
        </button>
        <button className="tactile-btn btn-cream full-btn" onClick={onCancel}>
          返回孩子世界
        </button>
      </div>
    </div>
  );
}
