import { useState } from 'react';
import { THEATER_STORIES } from '../data/content';
import { loadStats, recordTheater } from '../storage/store';
import { AUDIO } from '../audio/engine';
import { WorldCanvas } from './WorldCanvas';

interface Props {
  onHome: () => void;
}

export function TheaterScreen({ onHome }: Props) {
  const [storyId, setStoryId] = useState<string | null>(null);
  const [panel, setPanel] = useState(0);
  const [mind, setMind] = useState(false);
  const [ending, setEnding] = useState<string | null>(null);
  const [hint, setHint] = useState('');
  const stats = loadStats();
  const story = THEATER_STORIES.find((s) => s.id === storyId) || null;

  function openStory(id: string) {
    AUDIO.unlock();
    setStoryId(id);
    setPanel(0);
    setMind(false);
    setEnding(null);
    setHint('');
    const s = THEATER_STORIES.find((x) => x.id === id)!;
    AUDIO.speak(s.panels[0]);
  }

  function nextPanel() {
    if (!story) return;
    const n = Math.min(2, panel + 1);
    setPanel(n);
    AUDIO.speak(story.panels[n]);
  }

  function readMind() {
    if (!story) return;
    setMind(true);
    AUDIO.speak(story.mindRead.replace('🔍 ', ''));
  }

  function pick(empathy: boolean, text: string) {
    if (!story) return;
    if (!mind) {
      setHint('先点读心放大镜，看看对方心里在想什么！');
      AUDIO.speak('先用读心放大镜看看对方心里在想什么！');
      return;
    }
    if (!empathy) {
      setHint(story.retryHint);
      AUDIO.speak(story.retryHint);
      return;
    }
    setEnding(story.goodEnding);
    recordTheater(story.id);
    AUDIO.sfxVictory();
    AUDIO.speak(story.goodEnding);
    void text;
  }

  return (
    <div className="module-screen" data-testid="theater-screen">
      <WorldCanvas mode="theater" />
      <div className="module-hud">
        <div className="home-top">
          <div className="comic-pill">💬 读心漫画小剧场</div>
          <button className="icon-btn" onClick={onHome}>
            🏠
          </button>
        </div>

        {!story && (
          <div className="sheet-card theater-list">
            <div className="sheet-title">选一个今天可能遇到的小剧场</div>
            {THEATER_STORIES.map((s) => (
              <button
                key={s.id}
                className="story-row"
                data-testid={`story-${s.id}`}
                onClick={() => openStory(s.id)}
              >
                <span>
                  {s.ico} {s.title}
                </span>
                <span>{stats.theaterCleared.includes(s.id) ? '❤️已通关' : '▶ 开演'}</span>
              </button>
            ))}
          </div>
        )}

        {story && (
          <div className="comic-stage" data-testid="theater-play">
            <div className="comic-panel">
              <div className="comic-kicker">
                {story.ico} {story.title} · 第 {panel + 1} 格
              </div>
              <div className="comic-text">{story.panels[panel]}</div>
            </div>
            {panel < 2 && (
              <button className="big-action-btn gold" data-testid="theater-next" onClick={nextPanel}>
                下一格 ▶
              </button>
            )}
            {panel === 2 && !ending && (
              <>
                <button className="big-action-btn gold" data-testid="mind-read" onClick={readMind}>
                  🔍 读心放大镜
                </button>
                {mind && <div className="mind-card">{story.mindRead}</div>}
                {hint && <div className="hint-card">{hint}</div>}
                <div className="choice-col">
                  {story.choices.map((c) => (
                    <button
                      key={c.id}
                      className={`choice-btn ${c.empathy ? 'choice-cool' : 'choice-old'}`}
                      data-testid={c.empathy ? 'choice-empathy' : `choice-${c.id}`}
                      onClick={() => pick(c.empathy, c.text)}
                    >
                      {c.text}
                    </button>
                  ))}
                </div>
              </>
            )}
            {ending && (
              <div className="mind-card" data-testid="theater-ending">
                ❤️ 同理心红心方块到手！
                <br />
                {ending}
                <button className="big-action-btn green" onClick={() => setStoryId(null)}>
                  回到剧场门口
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
