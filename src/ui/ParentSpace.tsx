import { useEffect, useState } from 'react';
import { AUDIO } from '../audio/engine';
import { last7Days, loadStats, updateParentSettings, weekTotals } from '../storage/store';
import { IconClose } from './icons';

interface WordItem {
  id: string;
  word: string;
  scene: string;
  monsterType: string;
  builtinKey?: string;
}

const WORDS_KEY = 'kuci_3d_v2_words';

function loadWords(): WordItem[] {
  try {
    const raw = JSON.parse(localStorage.getItem(WORDS_KEY) || 'null');
    if (Array.isArray(raw) && raw.length) return raw;
  } catch {
    /* ignore */
  }
  return [
    { id: 'w_pipi', word: '屁屁', scene: '想逗全班同学大笑时', monsterType: 'volcano', builtinKey: 'pipi' },
    { id: 'w_xiaochou', word: '小臭', scene: '课间搭的方块塔被碰倒气炸时', monsterType: 'thunder', builtinKey: 'xiaochou' },
    { id: 'w_jiji', word: '叽叽', scene: '游戏连输两把心态炸了时', monsterType: 'lion', builtinKey: 'jiji' }
  ];
}

interface Props {
  onClose: () => void;
}

export function ParentSpace({ onClose }: Props) {
  const [tab, setTab] = useState<'words' | 'tts' | 'report' | 'bed'>('report');
  const [words, setWords] = useState<WordItem[]>(loadWords);
  const [word, setWord] = useState('');
  const [scene, setScene] = useState('想逗全班同学大笑时');
  const [monster, setMonster] = useState('volcano');
  const [fx, setFx] = useState(AUDIO.getVoiceFx());
  const [cfg, setCfg] = useState(AUDIO.getTtsConfig());
  const [cacheCount, setCacheCount] = useState(0);
  const [toast, setToast] = useState('');
  const [stats, setStats] = useState(loadStats());
  const [customWill, setCustomWill] = useState('');
  const days = last7Days();
  const totals = weekTotals();
  const maxBar = Math.max(1, ...days.map((d) => d.stats.words + d.stats.focusMin / 5 + d.stats.theater + d.stats.will));

  useEffect(() => {
    AUDIO.getCacheCount().then(setCacheCount);
  }, [tab]);

  function persist(next: WordItem[]) {
    setWords(next);
    localStorage.setItem(WORDS_KEY, JSON.stringify(next));
  }

  async function recordFor(id: string) {
    AUDIO.unlock();
    const res = await AUDIO.startRecording({
      maxSec: 5,
      onComplete: async (r: { ok: boolean; buffer?: ArrayBuffer; mimeType?: string; duration?: number; reason?: string }) => {
        if (r.ok && r.buffer) {
          await AUDIO.saveRecording(id, r.buffer, r.mimeType, r.duration);
          setToast('录音已保存，试听会叠加当前变声');
        } else {
          setToast(r.reason || '录音未能保存');
        }
      }
    });
    if (!res.ok) setToast(res.reason || '无法开始录音');
  }

  function addCustomWill() {
    const text = customWill.trim();
    if (!text) return;
    const next = [...stats.customWill, text].slice(0, 4);
    setStats(updateParentSettings({ customWill: next }));
    setCustomWill('');
    setToast('已加入孩子的今日挑战');
  }

  return (
    <div className="app-shell parent-screen" data-testid="parent-space">
      <div className="parent-full">
        <div className="pm-head">
          <span className="pm-title">家长护航舱</span>
          <button className="icon-circle-btn" data-testid="parent-close" onClick={onClose}>
            <IconClose />
          </button>
        </div>
        <div className="pm-tabs four">
          <button className={`pm-tab ${tab === 'report' ? 'active' : ''}`} data-testid="tab-report" onClick={() => setTab('report')}>
            周报
          </button>
          <button className={`pm-tab ${tab === 'words' ? 'active' : ''}`} data-testid="tab-words" onClick={() => setTab('words')}>
            词库
          </button>
          <button className={`pm-tab ${tab === 'tts' ? 'active' : ''}`} data-testid="tab-tts" onClick={() => setTab('tts')}>
            语音
          </button>
          <button className={`pm-tab ${tab === 'bed' ? 'active' : ''}`} data-testid="tab-bed" onClick={() => setTab('bed')}>
            下坡道
          </button>
        </div>
        <div className="pm-body">
          {toast && <div className="pm-toast show">{toast}</div>}

          {tab === 'report' && (
            <div data-testid="weekly-report">
              <div className="parent-kpi-grid">
                <div className="parent-kpi">
                  <div className="parent-kpi-num">{totals.words}</div>
                  <div className="parent-kpi-lbl">本周炼成酷词</div>
                </div>
                <div className="parent-kpi">
                  <div className="parent-kpi-num">{totals.focusMin}m</div>
                  <div className="parent-kpi-lbl">累计矿洞专注</div>
                </div>
                <div className="parent-kpi">
                  <div className="parent-kpi-num">{totals.theater}关</div>
                  <div className="parent-kpi-lbl">同理心剧场</div>
                </div>
              </div>
              <div className="parent-chart-card">
                <div className="chart-head">
                  <span>7 日情绪转化活跃度</span>
                  <span>意志力 {totals.will}</span>
                </div>
                <div className="bar-chart-row">
                  {days.map((d) => {
                    const v = d.stats.words + d.stats.focusMin / 5 + d.stats.theater + d.stats.will;
                    return (
                      <div key={d.key} className="bar-col">
                        <div className="bar-fill" style={{ height: `${Math.max(8, (v / maxBar) * 100)}%` }} />
                        <span className="bar-day">{d.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="parent-word-list">
                <div className="chart-head">
                  <span>情绪转化记录</span>
                  <span>本地保存</span>
                </div>
                {(stats.mappings.length ? stats.mappings : JSON.parse(localStorage.getItem('kuci_3d_v2_mappings') || '[]')).map(
                  (m: { id: string; badWord: string; coolWord: string; scene: string }) => (
                    <div key={m.id} className="parent-word-item">
                      <span>
                        「{m.badWord}」变成「{m.coolWord}」
                      </span>
                      <span className="ok-text">已炼成</span>
                    </div>
                  )
                )}
                {!stats.mappings.length && <div className="tts-note">这周还没有新的转化记录，孩子炼成后会出现在这里。</div>}
              </div>
              <div className="parent-word-list">
                <div className="chart-head">
                  <span>家长加一条意志力挑战</span>
                </div>
                <input className="pm-input" value={customWill} maxLength={12} onChange={(e) => setCustomWill(e.target.value)} placeholder="例如：睡前自己刷牙" />
                <button className="tactile-btn btn-lime full-btn" data-testid="parent-add-will" onClick={addCustomWill}>
                  加入孩子今日挑战
                </button>
              </div>
            </div>
          )}

          {tab === 'words' && (
            <>
              <div className="pm-form">
                <div className="pm-label">孩子最近说过的词</div>
                <input className="pm-input" data-testid="word-input" value={word} maxLength={10} onChange={(e) => setWord(e.target.value)} />
                <div className="pm-label">发生场景</div>
                <input className="pm-input" value={scene} maxLength={26} onChange={(e) => setScene(e.target.value)} />
                <div className="pm-m-row">
                  {[
                    ['volcano', '臭气原矿'],
                    ['thunder', '雷暴原矿'],
                    ['lion', '噪音原矿']
                  ].map(([id, label]) => (
                    <button key={id} className={`pm-m-btn ${monster === id ? 'sel' : ''}`} onClick={() => setMonster(id)}>
                      {label}
                    </button>
                  ))}
                </div>
                <button
                  className="tactile-btn btn-amber full-btn"
                  data-testid="word-add"
                  onClick={() => {
                    if (!word.trim()) return;
                    persist([...words, { id: 'w_' + Date.now(), word: word.trim(), scene: scene.trim() || '日常冲动时刻', monsterType: monster }]);
                    setWord('');
                    setToast('已记进情绪转化词库');
                  }}
                >
                  记进转化词库
                </button>
              </div>
              <div className="fx-bar">
                <div className="fx-bar-head">录音变声（离线可用）</div>
                <div className="fx-pills">
                  {[
                    ['normal', '原声'],
                    ['monster', '小怪兽'],
                    ['robot', '机器人']
                  ].map(([id, label]) => (
                    <button
                      key={id}
                      className={`fx-pill ${fx === id ? 'sel' : ''}`}
                      onClick={() => {
                        AUDIO.setVoiceFx(id);
                        setFx(id);
                      }}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="pm-list">
                {words.map((w) => (
                  <div key={w.id} className="pm-item">
                    <div className="pm-item-top">
                      <div>
                        <div className="pm-item-word">「{w.word}」</div>
                        <div className="pm-item-scene">{w.scene}</div>
                      </div>
                      <button className="pm-act del" onClick={() => persist(words.filter((x) => x.id !== w.id || words.length <= 1))}>
                        删除
                      </button>
                    </div>
                    <div className="pm-item-voice-row">
                      <button className="tactile-btn btn-cream" onClick={() => recordFor(w.id)}>
                        录一句
                      </button>
                      <button className="tactile-btn btn-sky" onClick={() => AUDIO.playRecording(w.id, AUDIO.getVoiceFx())}>
                        试听
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {tab === 'tts' && (
            <div className="pm-form">
              <div className="tts-provider-row">
                {(['openai', 'elevenlabs', 'custom'] as const).map((p) => (
                  <button key={p} className={`tts-prov-btn ${cfg.provider === p ? 'sel' : ''}`} onClick={() => setCfg(AUDIO.setTtsConfig({ provider: p }))}>
                    {p}
                  </button>
                ))}
              </div>
              <input
                className="pm-input"
                type="password"
                placeholder="API Key（仅保存在本机）"
                value={cfg.apiKey}
                onChange={(e) => setCfg(AUDIO.setTtsConfig({ apiKey: e.target.value }))}
              />
              <input className="pm-input" value={cfg.endpoint} onChange={(e) => setCfg(AUDIO.setTtsConfig({ endpoint: e.target.value }))} />
              <div className="tts-grid-2">
                <input className="pm-input" value={cfg.model} onChange={(e) => setCfg(AUDIO.setTtsConfig({ model: e.target.value }))} />
                <input className="pm-input" value={cfg.voice} onChange={(e) => setCfg(AUDIO.setTtsConfig({ voice: e.target.value }))} />
              </div>
              <div className="tts-act-row">
                <button
                  className="tactile-btn btn-sky"
                  onClick={async () => {
                    const r = await AUDIO.testTts('哈哈，自定义语音接通啦！');
                    setToast(r.message);
                    setCacheCount(await AUDIO.getCacheCount());
                  }}
                >
                  测试试听
                </button>
                <button
                  className="tactile-btn btn-cream"
                  onClick={async () => {
                    await AUDIO.clearTtsCache();
                    setCacheCount(0);
                    setToast('已清理语音缓存');
                  }}
                >
                  清缓存
                </button>
              </div>
              <div className="tts-cache-bar">
                <span>本机缓存</span>
                <span>已缓存 {cacheCount} 条</span>
              </div>
              <div className="tts-priority-card">
                播报优先级：家长录音，然后本机缓存或在线语音，再然后内置 41 条离线神经语音，最后系统朗读。无网也能玩。
                <div className="privacy-link">
                  <a href="./privacy-policy.html" target="_blank" rel="noreferrer">
                    阅读隐私政策
                  </a>
                </div>
              </div>
            </div>
          )}

          {tab === 'bed' && (
            <div className="pm-form" data-testid="bedtime-settings">
              <div className="pm-label">睡前柔光下坡道</div>
              <p className="tts-note">到点后自动切到星空暖光和晚安告别，帮孩子把屏幕节奏慢下来。不会突然黑屏责备。</p>
              <div className="chip-row">
                {[15, 20, 30].map((m) => (
                  <button
                    key={m}
                    className={`mine-task-chip ${stats.bedtimeMinutes === m ? 'active' : ''}`}
                    onClick={() => setStats(updateParentSettings({ bedtimeMinutes: m as 15 | 20 | 30 }))}
                  >
                    {m} 分钟
                  </button>
                ))}
              </div>
              <button
                className="tactile-btn btn-amber full-btn"
                data-testid="bedtime-toggle"
                onClick={() => setStats(updateParentSettings({ bedtimeEnabled: !stats.bedtimeEnabled }))}
              >
                {stats.bedtimeEnabled ? '已开启今晚下坡道' : '开启今晚下坡道'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
