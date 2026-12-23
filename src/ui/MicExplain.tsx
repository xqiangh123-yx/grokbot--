interface Props {
  onAllow: () => void;
  onSkip: () => void;
}

export function MicExplain({ onAllow, onSkip }: Props) {
  return (
    <div className="app-shell gate-screen" data-testid="mic-explain">
      <div className="parent-gate-card">
        <div className="gate-title">麦克风说明</div>
        <p>只有在家长录专属语音时，才会使用麦克风。声音只留在这台设备上，不会上传，也不会用来追踪。</p>
        <button className="tactile-btn btn-amber full-btn" onClick={onAllow}>
          我知道了，继续
        </button>
        <button className="tactile-btn btn-cream full-btn" onClick={onSkip}>
          先不用麦克风
        </button>
      </div>
    </div>
  );
}
