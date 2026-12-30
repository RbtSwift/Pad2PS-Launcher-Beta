import type { ThemeConfig, ThemeId } from './models';

export const THEMES: ThemeConfig[] = [
  {
    id: 'pad2ps-default',
    name: 'Pad2PS Padrão',
    subtitle: 'Neon Pink & Vidro Escuro',
    hex: '#FF2E93',
    rgb: '255, 46, 147',
    secondaryHex: '#FF8A3D',
    bgDeep: '#0B0B0F',
    bgSurface: '#121218',
  },
  {
    id: 'futuristic',
    name: 'Futurista Cyber',
    subtitle: 'Grade HUD & Cyber Cyan',
    hex: '#00F0FF',
    rgb: '0, 240, 255',
    secondaryHex: '#7C5CFF',
    bgDeep: '#040A12',
    bgSurface: '#091422',
  },
  {
    id: 'horror',
    name: 'Terror / Survival',
    subtitle: 'Vinheta Sombria & Carmesim',
    hex: '#DC2626',
    rgb: '220, 38, 38',
    secondaryHex: '#F97316',
    bgDeep: '#070607',
    bgSurface: '#120D0E',
  },
  {
    id: 'cute',
    name: 'Fofo / Cozy',
    subtitle: 'Rosa Pastel & Lilás Suave',
    hex: '#F472B6',
    rgb: '244, 114, 182',
    secondaryHex: '#C084FC',
    bgDeep: '#191326',
    bgSurface: '#241B35',
  },
  {
    id: 'pixel',
    name: 'Pixel Art 16-Bit',
    subtitle: 'Retrô Arcade & Chiptune',
    hex: '#FF8906',
    rgb: '255, 137, 6',
    secondaryHex: '#FF4D6D',
    bgDeep: '#0F0E17',
    bgSurface: '#1A1828',
  },
  {
    id: 'ps2-classic',
    name: 'PS2 Nostalgia',
    subtitle: 'Azul Elétrico & Brilho Cristalino',
    hex: '#0070D1',
    rgb: '0, 112, 209',
    secondaryHex: '#38BDF8',
    bgDeep: '#050914',
    bgSurface: '#0C1428',
  },
  {
    id: 'synthwave',
    name: 'Synthwave 80s',
    subtitle: 'Laranja Neon & Magenta Analógico',
    hex: '#FF6B00',
    rgb: '255, 107, 0',
    secondaryHex: '#FF2E93',
    bgDeep: '#12071F',
    bgSurface: '#1C0D30',
  },
  {
    id: 'clean-light',
    name: 'Console Claro / Dia',
    subtitle: 'Branco Puro & Azul Cobalto',
    hex: '#2563EB',
    rgb: '37, 99, 235',
    secondaryHex: '#06B6D4',
    bgDeep: '#EEF2F6',
    bgSurface: '#FFFFFF',
    isLight: true,
  },
  {
    id: 'emerald-matrix',
    name: 'Terminal Esmeralda',
    subtitle: 'Verde Neon & JetBrains Mono',
    hex: '#00FF88',
    rgb: '0, 255, 136',
    secondaryHex: '#22D3EE',
    bgDeep: '#040D08',
    bgSurface: '#091A11',
  },
];

export const DEFAULT_THEME_ID: ThemeId = 'pad2ps-default';

export function getTheme(id: ThemeId): ThemeConfig {
  return THEMES.find((theme) => theme.id === id) ?? THEMES[0];
}

export function isThemeId(value: unknown): value is ThemeId {
  return typeof value === 'string' && THEMES.some((theme) => theme.id === value);
}
