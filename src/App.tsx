import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlchemyScreen } from './ui/AlchemyScreen';
import { BaseScreen } from './ui/BaseScreen';
import { BedtimeOverlay } from './ui/BedtimeOverlay';
import { FocusMine } from './ui/FocusMine';
import { HomeScreen } from './ui/HomeScreen';
import { ParentGate } from './ui/ParentGate';
import { ParentSpace } from './ui/ParentSpace';
import { TheaterScreen } from './ui/TheaterScreen';
import { WorldCanvas } from './ui/WorldCanvas';
import { loadStats, type ScreenId } from './storage/store';

export default function App() {
  const [screen, setScreen] = useState<ScreenId>('home');
  const [gatedFrom, setGatedFrom] = useState<ScreenId>('home');
  const [bedtime, setBedtime] = useState(false);

  const go = useCallback((next: ScreenId) => setScreen(next), []);
  const goHome = useCallback(() => setScreen('home'), []);
  const requestParent = useCallback(() => {
    setGatedFrom(screen);
    setScreen('parent-gate');
  }, [screen]);

  useEffect(() => {
    window.__KUCI__ = {
      screen,
      go: (s: string) => setScreen(s as ScreenId),
      getStats: () => loadStats()
    };
  }, [screen]);

  useEffect(() => {
    const stats = loadStats();
    if (!stats.bedtimeEnabled) return;
    const ms = stats.bedtimeMinutes * 60 * 1000;
    const id = window.setTimeout(() => setBedtime(true), ms);
    return () => window.clearTimeout(id);
  }, [screen]);

  const body = useMemo(() => {
    if (screen === 'alchemy') {
      return <AlchemyScreen onHome={goHome} onParent={requestParent} onCamp={() => setScreen('base')} />;
    }
    if (screen === 'focus') return <FocusMine onHome={goHome} />;
    if (screen === 'theater') return <TheaterScreen onHome={goHome} />;
    if (screen === 'base') return <BaseScreen onHome={goHome} />;
    if (screen === 'parent-gate') {
      return <ParentGate onPass={() => setScreen('parent')} onCancel={() => setScreen(gatedFrom === 'parent-gate' ? 'home' : gatedFrom)} />;
    }
    if (screen === 'parent') return <ParentSpace onClose={goHome} />;
    return (
      <div className="module-screen">
        <WorldCanvas mode="home" />
        <HomeScreen onEnter={(s) => setScreen(s)} onParent={requestParent} />
      </div>
    );
  }, [screen, goHome, requestParent, gatedFrom]);

  return (
    <div className="app-root">
      {body}
      {bedtime && <BedtimeOverlay onGoodnight={() => setBedtime(false)} />}
    </div>
  );
}
