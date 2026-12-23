import { useEffect, useRef } from 'react';
import { ALCHEMY_HUD_HTML } from './alchemyHudHtml';
import { startAlchemyGame, stopAlchemyGame } from '../game/alchemyGame';
import { recordMapping, type MappingRecord } from '../storage/store';

interface Props {
  onHome: () => void;
  onParent: () => void;
  onCamp: () => void;
}

export function AlchemyScreen({ onHome, onParent, onCamp }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    host.innerHTML = ALCHEMY_HUD_HTML;
    startAlchemyGame({
      onHome,
      onParent,
      onCamp,
      onMapping: (rec: MappingRecord) => recordMapping(rec)
    });
    return () => {
      stopAlchemyGame();
      host.innerHTML = '';
    };
  }, [onHome, onParent, onCamp]);

  return <div ref={hostRef} className="alchemy-host" data-testid="alchemy-screen" />;
}
