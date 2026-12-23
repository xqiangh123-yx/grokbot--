import { useMemo, useState } from 'react';
import { AUDIO } from '../audio/engine';
import {
  loadOreWords,
  REAGENTS,
  resolveRecipe,
  type OreWord,
  type ReagentId,
  type RecipeDef
} from '../data/alchemy';
import { energyStars, recordMapping } from '../storage/store';
import {
  CauldronStage,
  CreatureArt,
  IconBack,
  IconFlask,
  IconHammer,
  IconSound,
  IconStar
} from './icons';

interface Props {
  onHome: () => void;
  onParent: () => void;
  onCamp: () => void;
}

export function AlchemyScreen({ onHome, onCamp }: Props) {
  const words = useMemo(() => loadOreWords(), []);
  const [wordId, setWordId] = useState(words[0]?.id || 'w_pipi');
  const [step, setStep] = useState(1);
  const [hits, setHits] = useState(0);
  const [reagents, setReagents] = useState<ReagentId[]>([]);
  const [shake, setShake] = useState(false);
  const [recipe, setRecipe] = useState<RecipeDef | null>(null);
  const [saved, setSaved] = useState(false);
  const word: OreWord = words.find((w) => w.id === wordId) || words[0];
  const stars = energyStars();
  const maxHits = 4;
  const hitPct = Math.min(100, Math.round((hits / maxHits) * 100));
  const liquid = reagents.length === 1 ? REAGENTS.find((r) => r.id === reagents[0])?.color || '#18B89A' : '#18B89A';

  const prompt =
    step === 1
      ? '选一块此刻的情绪原矿入炉'
      : step === 2
        ? `连击敲碎「${word.word}」原矿 (${hits}/${maxHits})`
        : step === 3
          ? '投入 2 瓶化学试剂触发反应！'
          : '嘭！专属酷词神兽炼成啦！';

  function pickWord(id: string) {
    AUDIO.unlock();
    setWordId(id);
    const next = words.find((w) => w.id === id);
    if (next) AUDIO.playVoice(next.spawnVoice, `这块${next.elementTag}准备好提纯啦！`);
  }

  function startSmash() {
    AUDIO.unlock();
    AUDIO.playVoice(word.spawnVoice, `把「${word.word}」原矿放进炼金炉！`);
    setStep(2);
    setHits(0);
    setReagents([]);
    setRecipe(null);
    setSaved(false);
  }

  function smash() {
    AUDIO.unlock();
    const nextHits = hits + 1;
    setHits(nextHits);
    setShake(true);
    window.setTimeout(() => setShake(false), 220);
    if (nextHits === 2) AUDIO.playVoice('smash_mid', '继续敲，原矿正在裂开！');
    if (nextHits >= maxHits) {
      AUDIO.playVoice(word.boomVoice, '轰隆！原矿敲碎，变成发光能量块！');
      AUDIO.playVoice('crit_perfect', '完美敲碎！');
      AUDIO.playVoice('pour_prompt', '现在投入两瓶化学试剂！');
      setStep(3);
    }
  }

  function pickReagent(id: ReagentId) {
    if (reagents.includes(id) || reagents.length >= 2) return;
    AUDIO.unlock();
    const def = REAGENTS.find((r) => r.id === id)!;
    const next = [...reagents, id];
    setReagents(next);
    AUDIO.playVoice(next.length === 1 ? def.voice : 'pour_one', `投入${def.name}！`);
    if (next.length >= 2) {
      const rec = resolveRecipe(next[0], next[1]);
      setRecipe(rec);
      setStep(4);
      AUDIO.playVoice(rec.voice, rec.phrase);
    }
  }

  function speakAloud() {
    if (!recipe) return;
    AUDIO.unlock();
    AUDIO.playVoice('shout_prompt', `大声喊出：${recipe.phrase}`);
    window.setTimeout(() => AUDIO.playVoice(recipe.voice, recipe.phrase), 400);
    window.setTimeout(() => AUDIO.playVoice('shout_done', '喊得真响，酷词能量充满啦！'), 1400);
  }

  function saveWord() {
    if (!recipe || saved) {
      onCamp();
      return;
    }
    recordMapping({
      id: `${word.id}_${recipe.id}_${Date.now()}`,
      badWord: word.word,
      scene: word.scene,
      coolWord: recipe.phrase,
      creatureId: recipe.id,
      creatureName: recipe.name,
      creatureIco: recipe.id,
      voice: recipe.voice,
      timestamp: Date.now()
    });
    setSaved(true);
    AUDIO.playVoice('camp_enter_v2', '酷词已经收进词库啦！');
    onCamp();
  }

  return (
    <div className="app-shell s2-screen" data-testid="alchemy-screen">
      <div className="app-topbar">
        <button className="icon-circle-btn" data-testid="alchemy-home" onClick={onHome}>
          <IconBack />
        </button>
        <div className="topbar-title-pill">
          <IconFlask size={17} color="#FF9F1C" /> 酷词炼金炉
        </div>
        <div className="energy-pill">
          <IconStar size={15} /> {stars}
        </div>
      </div>

      <div className="step-stepper">
        <div className={`step-pill ${step === 1 ? 'active' : 'done'}`}>1 选原矿</div>
        <div className={`step-pill ${step === 2 ? 'active' : step > 2 ? 'done' : ''}`}>2 敲碎</div>
        <div className={`step-pill ${step >= 3 ? (step === 4 ? 'done' : 'active') : ''}`}>3 投试剂</div>
      </div>

      <div className="s2-stage">
        <div className="s2-stage-prompt">{prompt}</div>
        {step === 4 && recipe ? (
          <div className="s2-cauldron-box" data-testid="alchemy-reveal">
            <div className="creature-glow anim-float">
              <CreatureArt id={recipe.id} size={148} />
            </div>
            <div className="recipe-ok-chip">
              <IconFlask size={14} color="#18B89A" /> 配方成功：{recipe.formula}
            </div>
            <div className="cool-result-banner">
              <div className="cool-result-word">「{recipe.phrase}」</div>
              <div className="cool-result-sub">
                原矿「{word.word}」已提纯 · {recipe.name}
              </div>
            </div>
            <div className="chem-fact-card">
              <strong>真实化学彩蛋：</strong>
              {recipe.fact}
            </div>
          </div>
        ) : (
          <div className={`s2-cauldron-box ${shake ? 'anim-hit' : ''}`}>
            <div className="ore-word-chip">原矿：{word.word}</div>
            <div className="cauldron-shift">
              <CauldronStage step={step} hits={hits} liquidColor={liquid} />
            </div>
            {step === 2 ? (
              <div className="smash-meter">
                <div className="smash-meter-fill" style={{ width: `${hitPct}%` }} />
              </div>
            ) : (
              <div className="s2-stage-hint">{step === 1 ? `场景：${word.scene}` : `已投入 ${reagents.length}/2 瓶试剂`}</div>
            )}
          </div>
        )}
      </div>

      <div className="s2-controls">
        {step === 1 && (
          <>
            <div className="ore-pick-row">
              {words.slice(0, 3).map((w) => (
                <button
                  key={w.id}
                  className={`ore-pick-btn ${w.id === word.id ? 'selected' : ''}`}
                  data-testid={`ore-${w.id}`}
                  onClick={() => pickWord(w.id)}
                >
                  <span className="ore-pick-word">{w.word}</span>
                  <span className="ore-pick-scene">{w.scene}</span>
                </button>
              ))}
            </div>
            <button className="tactile-btn btn-amber full-btn" data-testid="alchemy-start" onClick={startSmash}>
              <IconHammer size={20} />
              <span>投入炼金炉 · 开始提纯</span>
            </button>
          </>
        )}
        {step === 2 && (
          <button className="tactile-btn btn-coral smash-btn" data-testid="alchemy-smash" onClick={smash}>
            <IconHammer size={24} />
            <span>敲碎重铸！（再敲 {maxHits - hits} 下）</span>
          </button>
        )}
        {step === 3 && (
          <div className="reagent-grid">
            {REAGENTS.map((r) => (
              <button
                key={r.id}
                className={`reagent-btn ${reagents.includes(r.id) ? 'picked' : ''}`}
                data-testid={`reagent-${r.id}`}
                onClick={() => pickReagent(r.id)}
              >
                <IconFlask size={24} color={r.color} />
                <div>
                  <div className="reagent-name">{r.name}</div>
                  <div className="reagent-chem">{r.chem}</div>
                </div>
              </button>
            ))}
          </div>
        )}
        {step === 4 && recipe && (
          <div className="dual-actions">
            <button className="tactile-btn btn-sky" data-testid="alchemy-speak" onClick={speakAloud}>
              <IconSound size={18} />
              <span>大声朗读</span>
            </button>
            <button className="tactile-btn btn-lime" data-testid="alchemy-save" onClick={saveWord}>
              <IconStar size={18} fill="#FFF8EC" />
              <span>收入词库</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
