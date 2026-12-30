/// <reference types="vite/client" />

export {};

declare global {
  interface Window {
    pad2ps?: {
      isDesktop: boolean;
      platform: string;
      startInBigPicture: boolean;
      setFullscreen: (enabled: boolean) => void;
      quit: () => void;
    };
  }
}
