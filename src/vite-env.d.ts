/// <reference types="vite/client" />

interface Window {
  __GAME__?: {
    getState: () => Record<string, unknown>;
    audio: unknown;
  };
  __KUCI__?: {
    screen: string;
    go: (screen: string) => void;
    getStats: () => unknown;
  };
}
