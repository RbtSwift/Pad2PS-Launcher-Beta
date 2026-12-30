/// <reference types="vite/client" />

export {};

import type {
  CoverSearchResponse,
  GameExitEvent,
  LaunchResult,
  LaunchSpec,
  ScanResult,
} from '@/core/models';

declare global {
  interface Window {
    pad2ps?: {
      isDesktop: boolean;
      platform: string;
      startInBigPicture: boolean;
      setFullscreen: (enabled: boolean) => void;
      quit: () => void;
      openExternal: (url: string) => Promise<{ ok: boolean }>;
      scanLibrary: (folders: string[]) => Promise<ScanResult>;
      searchCovers: (query: string, consoleSystem?: string) => Promise<CoverSearchResponse>;
      chooseFolder: () => Promise<{ path: string }>;
      chooseImage: () => Promise<{ dataUrl: string; error?: string }>;
      launchGame: (spec: LaunchSpec) => Promise<LaunchResult>;
      stopGame: (gameId: string) => Promise<{ ok: boolean; error?: string }>;
      onGameExit: (callback: (payload: GameExitEvent) => void) => () => void;
    };
  }
}
