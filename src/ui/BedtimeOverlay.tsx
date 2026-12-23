import { IconMoon } from './icons';

interface Props {
  onGoodnight: () => void;
}

export function BedtimeOverlay({ onGoodnight }: Props) {
  return (
    <div className="bedtime-overlay" data-testid="bedtime-overlay">
      <div className="bedtime-card">
        <div className="bedtime-moon">
          <IconMoon size={48} />
        </div>
        <div className="sheet-title">炼金屋要睡觉啦</div>
        <p>今天的酷词和矿石都收好了。和爸爸妈妈说晚安，明天再来冒险。</p>
        <button className="tactile-btn btn-amber full-btn" data-testid="goodnight-btn" onClick={onGoodnight}>
          晚安，明天见
        </button>
      </div>
    </div>
  );
}
