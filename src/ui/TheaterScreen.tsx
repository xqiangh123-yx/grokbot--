import { useMemo, useState } from 'react';
import { THEATER_STORIES } from '../data/content';
import { energyStars, loadStats, recordTheater } from '../storage/store';
import { AUDIO } from '../audio/engine';
import { ComicKid, IconBack, IconLoupe, IconMask, IconStar } from './icons';

interface Props {
  onHome: () => void;
}

export function TheaterScreen({ onHome }: Props) {
  const [storyId, setStoryId] = useState(THEATER_STORIES[0].id);
  const [resolved, setResolved] = useState(false);
  const [hint, setHint] = useState('');
  const stats = loadStats();
  const story = THEATER_STORIES.find((s) => s.id === storyId) || THEATER_STORIES[0];
  const collectedCool = stats.mappings.map((m) => m.coolWord).filter(Boolean);
  const coolText = collectedCool[0] || story.defaultCool;
  const stars = energyStars(stats);

  const tabs = useMemo(() => THEATER_STORIES.slice(0, 3), []);

  function openStory(id: string) {
    AUDIO.unlock();
    setStoryId(id);
    setResolved(stats.theaterCleared.includes(id));
    setHint('');
    const s = THEATER_STORIES.find((x) => x.id === id)!;
    AUDIO.playVoice(s.openVoice, s.p1);
  }

  function readMind() {
    AUDIO.playVoice('scenario_empathy', story.mind);
  }

  function pick(empathy: boolean) {
    if (!empathy) {
      setHint(story.retryHint);
      AUDIO.playVoice('scenario_wrong', story.retryHint);
      return;
    }
    setResolved(true);
    setHint('');
    recordTheater(story.id);
    AUDIO.playVoice('scenario_win', story.goodEnding);
    AUDIO.sfxVictory();
  }

  return (
    <div className="app-shell s4-screen" data-testid="theater-screen">
      <div className="app-topbar">
        <button className="icon-circle-btn" data-testid="theater-home" onClick={onHome}>
          <IconBack />
        </button>
        <div className="topbar-title-pill">
          <IconMask size={17} /> 酷词小剧场
        </div>
        <div className="energy-pill">
          <IconStar size={15} /> {stars}
        </div>
      </div>

      <div className="s4-story-tabs">
        {tabs.map((s) => (
          <button
            key={s.id}
            className={`story-tab ${s.id === story.id ? 'active' : ''}`}
            data-testid={`story-${s.id}`}
            onClick={() => openStory(s.id)}
          >
            {s.tab}
          </button>
        ))}
      </div>
      <div className="s4-more-tabs">
        {THEATER_STORIES.slice(3).map((s) => (
          <button
            key={s.id}
            className={`story-tab compact ${s.id === story.id ? 'active' : ''}`}
            data-testid={`story-${s.id}`}
            onClick={() => openStory(s.id)}
          >
            {s.tab}
          </button>
        ))}
      </div>

      <div className="comic-board" data-testid="theater-play">
        <div className="comic-panel">
          <span className="comic-panel-tag">第 1 格 · 突然发生</span>
          <div className="comic-scene-row">
            <ComicKid mood="angry" size={54} />
            <div className="comic-bubble">{story.p1}</div>
          </div>
        </div>

        <div className="comic-panel">
          <span className="comic-panel-tag mind-tag">第 2 格 · 读心放大镜</span>
          <div className="comic-scene-row">
            <ComicKid mood="sad" size={54} />
            <button className="comic-bubble mind mind-btn" data-testid="mind-read" onClick={readMind}>
              <div className="mind-head">
                <IconLoupe size={14} /> <span>对方心里话</span>
              </div>
              {story.mind}
            </button>
          </div>
        </div>

        <div className={`comic-panel ${resolved ? 'resolved' : ''}`}>
          <span className={`comic-panel-tag ${resolved ? 'ok-tag' : 'wait-tag'}`}>
            {resolved ? '第 3 格 · 同理心大反转！' : '第 3 格 · 选一句酷词救场'}
          </span>
          <div className="comic-scene-row">
            <ComicKid mood={resolved ? 'happy' : 'angry'} size={54} />
            <div className={`comic-bubble ${resolved ? 'happy' : ''}`}>
              {resolved ? story.goodEnding : '火气快冲出来了，快挑一句酷词替换！'}
            </div>
          </div>
        </div>

        <div className="theater-reward">
          <span>
            <IconStar size={16} /> {resolved ? '酷词救场成功！伙伴好感度 +15' : '选一句酷词，看看伙伴表情变化'}
          </span>
          <span className="reward-pill">{resolved ? '已通关' : '待选择'}</span>
        </div>
        {hint && <div className="hint-card">{hint}</div>}
      </div>

      <div className="s4-choices">
        <button
          className={`choice-card-btn cool ${resolved ? 'picked-good' : ''}`}
          data-testid="choice-empathy"
          onClick={() => pick(true)}
        >
          <span>{coolText}</span>
          <span className="choice-badge">酷词替换</span>
        </button>
        <button className="choice-card-btn" data-testid="choice-impulse" onClick={() => pick(false)}>
          <span>{story.impulse}</span>
        </button>
      </div>
    </div>
  );
}
