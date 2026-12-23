import { useMemo, useRef, useState } from 'react';

interface Props {
  onPass: () => void;
  onCancel: () => void;
}

export function ParentGate({ onPass, onCancel }: Props) {
  const puzzle = useMemo(() => {
    const a = 12 + Math.floor(Math.random() * 6);
    const b = 6 + Math.floor(Math.random() * 4);
    const ans = a * b;
    const opts = [ans, ans + 6, ans - 8].sort(() => Math.random() - 0.5);
    return { a, b, ans, opts };
  }, []);
  const [hold, setHold] = useState(0);
  const timer = useRef<number | null>(null);

  function startHold() {
    const started = Date.now();
    timer.current = window.setInterval(() => {
      const p = Math.min(1, (Date.now() - started) / 3000);
      setHold(p);
      if (p >= 1) {
        if (timer.current) window.clearInterval(timer.current);
        onPass();
      }
    }, 50);
  }
  function stopHold() {
    if (timer.current) window.clearInterval(timer.current);
    setHold(0);
  }

  return (
    <div className="gate-screen" data-testid="parent-gate">
      <div className="sheet-card">
        <div className="sheet-title">👨‍👦 家长门控</div>
        <p>这里是给爸爸妈妈的空间。请算出下面这道题，或长按按钮 3 秒。</p>
        <div className="math-q">
          {puzzle.a} × {puzzle.b} = ?
        </div>
        <div className="math-opts">
          {puzzle.opts.map((n) => (
            <button
              key={n}
              className="math-opt"
              data-testid={`gate-opt-${n}`}
              data-answer={n === puzzle.ans ? '1' : '0'}
              onClick={() => {
                if (n === puzzle.ans) onPass();
              }}
            >
              {n}
            </button>
          ))}
        </div>
        <button
          className="big-action-btn gold"
          data-testid="gate-hold"
          onPointerDown={startHold}
          onPointerUp={stopHold}
          onPointerLeave={stopHold}
        >
          长按 3 秒进入 {hold > 0 ? `${Math.round(hold * 100)}%` : ''}
        </button>
        <button className="big-action-btn pink" onClick={onCancel}>
          返回孩子世界
        </button>
      </div>
    </div>
  );
}
