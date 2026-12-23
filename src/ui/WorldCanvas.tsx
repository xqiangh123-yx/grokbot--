import { useEffect, useRef } from 'react';
import { mountWorld, type WorldHandle, type WorldMode } from '../three/world3d';

interface Props {
  mode: WorldMode;
  progress?: number;
}

export function WorldCanvas({ mode, progress = 0 }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const worldRef = useRef<WorldHandle | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const world = mountWorld(canvas, mode);
    worldRef.current = world;
    return () => {
      world.dispose();
      worldRef.current = null;
    };
  }, [mode]);

  useEffect(() => {
    worldRef.current?.setMineProgress(progress);
  }, [progress]);

  return <canvas ref={canvasRef} className="world-canvas" />;
}
