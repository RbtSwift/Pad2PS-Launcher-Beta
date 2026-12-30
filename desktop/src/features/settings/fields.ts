import type {
  AppSettings,
  ControllerLayout,
  CoverSize,
  Language,
  StartRoute,
  ThemeId,
  UiDensity,
} from '@/core/models';
import {
  CONTROLLER_BUTTON_OPTIONS,
  CONTROLLER_LAYOUT_OPTIONS,
} from '@/core/controller';

export type SectionId =
  | 'general'
  | 'appearance'
  | 'controller'
  | 'games'
  | 'library'
  | 'emulators'
  | 'data'
  | 'about';

export type FieldKind = 'segmented' | 'toggle' | 'cycle' | 'theme-gallery' | 'accent' | 'text';

export interface FieldOption {
  value: string;
  labelKey?: string;
  label?: string;
}

export type FieldValue = string | number | boolean;

export interface FieldDef {
  id: string;
  section: SectionId;
  tab: string;
  kind: FieldKind;
  labelKey: string;
  descKey: string;
  keywords: string;
  options?: FieldOption[];
  get: (settings: AppSettings) => FieldValue;
  set: (settings: AppSettings, value: FieldValue) => AppSettings;
}

const volumeOptions: FieldOption[] = [
  { value: '0', labelKey: 'option.volume.0' },
  { value: '0.25', labelKey: 'option.volume.25' },
  { value: '0.5', labelKey: 'option.volume.50' },
  { value: '0.75', labelKey: 'option.volume.75' },
  { value: '1', labelKey: 'option.volume.100' },
];

export const SETTINGS_FIELDS: FieldDef[] = [
  // Geral > Aplicativo
  {
    id: 'language',
    section: 'general',
    tab: 'app',
    kind: 'segmented',
    labelKey: 'setting.language',
    descKey: 'setting.language.desc',
    keywords: 'idioma language portugues inglês english pt en',
    options: [
      { value: 'pt-BR', label: 'Português (Brasil)' },
      { value: 'en-US', label: 'English' },
    ],
    get: (settings) => settings.language,
    set: (settings, value) => ({ ...settings, language: value as Language }),
  },

  // Geral > Biblioteca
  {
    id: 'startRoute',
    section: 'general',
    tab: 'library',
    kind: 'segmented',
    labelKey: 'setting.startRoute',
    descKey: 'setting.startRoute.desc',
    keywords: 'inicio inicial start page biblioteca favorites favoritos',
    options: [
      { value: 'library', labelKey: 'option.library' },
      { value: 'favorites', labelKey: 'option.favorites' },
    ],
    get: (settings) => settings.startRoute,
    set: (settings, value) => ({ ...settings, startRoute: value as StartRoute }),
  },
  {
    id: 'showHours',
    section: 'general',
    tab: 'library',
    kind: 'toggle',
    labelKey: 'setting.showHours',
    descKey: 'setting.showHours.desc',
    keywords: 'horas jogadas tempo playtime hours',
    get: (settings) => settings.showHours,
    set: (settings, value) => ({ ...settings, showHours: Boolean(value) }),
  },

  // Geral > Big Picture
  {
    id: 'autoFullscreen',
    section: 'general',
    tab: 'bigpicture',
    kind: 'toggle',
    labelKey: 'setting.autoFullscreen',
    descKey: 'setting.autoFullscreen.desc',
    keywords: 'tela cheia fullscreen big picture',
    get: (settings) => settings.autoFullscreen,
    set: (settings, value) => ({ ...settings, autoFullscreen: Boolean(value) }),
  },
  {
    id: 'showClock',
    section: 'general',
    tab: 'bigpicture',
    kind: 'toggle',
    labelKey: 'setting.showClock',
    descKey: 'setting.showClock.desc',
    keywords: 'relogio clock hora time',
    get: (settings) => settings.showClock,
    set: (settings, value) => ({ ...settings, showClock: Boolean(value) }),
  },
  {
    id: 'showBpHints',
    section: 'general',
    tab: 'bigpicture',
    kind: 'toggle',
    labelKey: 'setting.showBpHints',
    descKey: 'setting.showBpHints.desc',
    keywords: 'dicas botoes hints big picture rodape footer',
    get: (settings) => settings.showBpHints,
    set: (settings, value) => ({ ...settings, showBpHints: Boolean(value) }),
  },
  {
    id: 'bpLayout',
    section: 'general',
    tab: 'bigpicture',
    kind: 'segmented',
    labelKey: 'setting.bpLayout',
    descKey: 'setting.bpLayout.desc',
    keywords: 'layout big picture cinema estantes shelves blocos tiles compacto dock',
    options: [
      { value: 'cinema', labelKey: 'option.layout.cinema' },
      { value: 'shelves', labelKey: 'option.layout.shelves' },
      { value: 'tiles', labelKey: 'option.layout.tiles' },
      { value: 'compact', labelKey: 'option.layout.compact' },
      { value: 'dock', labelKey: 'option.layout.dock' },
    ],
    get: (settings) => settings.bpLayout,
    set: (settings, value) => ({ ...settings, bpLayout: value as AppSettings['bpLayout'] }),
  },
  {
    id: 'bpBackdrop',
    section: 'general',
    tab: 'bigpicture',
    kind: 'text',
    labelKey: 'setting.bpBackdrop',
    descKey: 'setting.bpBackdrop.desc',
    keywords: 'arte fundo imagem backdrop background big picture url',
    get: (settings) => settings.bpBackdrop,
    set: (settings, value) => ({ ...settings, bpBackdrop: String(value) }),
  },
  {
    id: 'screensaverEnabled',
    section: 'general',
    tab: 'bigpicture',
    kind: 'toggle',
    labelKey: 'setting.screensaverEnabled',
    descKey: 'setting.screensaverEnabled.desc',
    keywords: 'protecao tela descanso screensaver inatividade',
    get: (settings) => settings.screensaverEnabled,
    set: (settings, value) => ({ ...settings, screensaverEnabled: Boolean(value) }),
  },
  {
    id: 'screensaverStyle',
    section: 'general',
    tab: 'bigpicture',
    kind: 'segmented',
    labelKey: 'setting.screensaverStyle',
    descKey: 'setting.screensaverStyle.desc',
    keywords: 'minimalista slideshow apresentacao protecao de tela estilo',
    options: [
      { value: 'minimal', labelKey: 'option.screensaver.minimal' },
      { value: 'slideshow', labelKey: 'option.screensaver.slideshow' },
    ],
    get: (settings) => settings.screensaverStyle,
    set: (settings, value) => ({
      ...settings,
      screensaverStyle: value as AppSettings['screensaverStyle'],
    }),
  },
  {
    id: 'screensaverMinutes',
    section: 'general',
    tab: 'bigpicture',
    kind: 'segmented',
    labelKey: 'setting.screensaverMinutes',
    descKey: 'setting.screensaverMinutes.desc',
    keywords: 'minutos inatividade descanso screensaver timeout',
    options: [1, 3, 5, 10, 15, 30].map((minutes) => ({
      value: String(minutes),
      labelKey: `option.minutes.${minutes}`,
    })),
    get: (settings) => String(settings.screensaverMinutes),
    set: (settings, value) => ({ ...settings, screensaverMinutes: Number(value) }),
  },

  // Aparência > Temas
  {
    id: 'theme',
    section: 'appearance',
    tab: 'themes',
    kind: 'theme-gallery',
    labelKey: 'setting.theme',
    descKey: 'setting.theme.desc',
    keywords: 'tema theme cor colors visual aparencia appearance',
    get: (settings) => settings.theme,
    set: (settings, value) => ({ ...settings, theme: value as ThemeId }),
  },

  // Aparência > Cores
  {
    id: 'accent',
    section: 'appearance',
    tab: 'colors',
    kind: 'accent',
    labelKey: 'setting.accent',
    descKey: 'setting.accent.desc',
    keywords: 'cor destaque accent color personalizada custom',
    get: (settings) => settings.accent,
    set: (settings, value) => ({ ...settings, accent: String(value) }),
  },

  // Aparência > Capas
  {
    id: 'coverSize',
    section: 'appearance',
    tab: 'covers',
    kind: 'segmented',
    labelKey: 'setting.coverSize',
    descKey: 'setting.coverSize.desc',
    keywords: 'capa cover tamanho size pequeno medio grande biblioteca',
    options: [
      { value: 'small', labelKey: 'option.small' },
      { value: 'medium', labelKey: 'option.medium' },
      { value: 'large', labelKey: 'option.large' },
    ],
    get: (settings) => settings.coverSize,
    set: (settings, value) => ({ ...settings, coverSize: value as CoverSize }),
  },
  {
    id: 'density',
    section: 'appearance',
    tab: 'covers',
    kind: 'segmented',
    labelKey: 'setting.density',
    descKey: 'setting.density.desc',
    keywords: 'densidade espacamento compacto confortavel density compact',
    options: [
      { value: 'comfortable', labelKey: 'option.comfortable' },
      { value: 'compact', labelKey: 'option.compact' },
    ],
    get: (settings) => settings.density,
    set: (settings, value) => ({ ...settings, density: value as UiDensity }),
  },

  // Aparência > Movimento
  {
    id: 'reduceMotion',
    section: 'appearance',
    tab: 'motion',
    kind: 'toggle',
    labelKey: 'setting.reduceMotion',
    descKey: 'setting.reduceMotion.desc',
    keywords: 'movimento animacao motion reduce animacoes',
    get: (settings) => settings.reduceMotion,
    set: (settings, value) => ({ ...settings, reduceMotion: Boolean(value) }),
  },
  {
    id: 'ambientEffects',
    section: 'appearance',
    tab: 'motion',
    kind: 'toggle',
    labelKey: 'setting.ambientEffects',
    descKey: 'setting.ambientEffects.desc',
    keywords: 'ambiente efeitos fundo brilho gradiente ambient glow',
    get: (settings) => settings.ambientEffects,
    set: (settings, value) => ({ ...settings, ambientEffects: Boolean(value) }),
  },
  {
    id: 'soundEnabled',
    section: 'appearance',
    tab: 'motion',
    kind: 'toggle',
    labelKey: 'setting.soundEnabled',
    descKey: 'setting.soundEnabled.desc',
    keywords: 'som sons audio navegacao sound navigation',
    get: (settings) => settings.soundEnabled,
    set: (settings, value) => ({ ...settings, soundEnabled: Boolean(value) }),
  },
  {
    id: 'soundVolume',
    section: 'appearance',
    tab: 'motion',
    kind: 'segmented',
    labelKey: 'setting.soundVolume',
    descKey: 'setting.soundVolume.desc',
    keywords: 'volume som sons audio sound',
    options: volumeOptions,
    get: (settings) => String(settings.soundVolume),
    set: (settings, value) => ({ ...settings, soundVolume: Number(value) }),
  },

  // Controle > Visão geral
  {
    id: 'controllerLayout',
    section: 'controller',
    tab: 'overview',
    kind: 'segmented',
    labelKey: 'setting.controllerLayout',
    descKey: 'setting.controllerLayout.desc',
    keywords: 'controle controller layout botoes playstation xbox nintendo',
    options: CONTROLLER_LAYOUT_OPTIONS.map((option) => ({
      value: option.value,
      labelKey: option.labelKey,
    })),
    get: (settings) => settings.controllerLayout,
    set: (settings, value) => ({
      ...settings,
      controllerLayout: value as ControllerLayout,
    }),
  },

  // Controle > Mapeamento
  {
    id: 'buttonMap.confirm',
    section: 'controller',
    tab: 'mapping',
    kind: 'cycle',
    labelKey: 'setting.buttonConfirm',
    descKey: 'setting.buttonConfirm.desc',
    keywords: 'mapeamento botao confirmar confirm mapping',
    options: CONTROLLER_BUTTON_OPTIONS,
    get: (settings) => settings.buttonMap.confirm,
    set: (settings, value) => ({
      ...settings,
      buttonMap: { ...settings.buttonMap, confirm: Number(value) },
    }),
  },
  {
    id: 'buttonMap.back',
    section: 'controller',
    tab: 'mapping',
    kind: 'cycle',
    labelKey: 'setting.buttonBack',
    descKey: 'setting.buttonBack.desc',
    keywords: 'mapeamento botao voltar back mapping',
    options: CONTROLLER_BUTTON_OPTIONS,
    get: (settings) => settings.buttonMap.back,
    set: (settings, value) => ({
      ...settings,
      buttonMap: { ...settings.buttonMap, back: Number(value) },
    }),
  },
  {
    id: 'buttonMap.guide',
    section: 'controller',
    tab: 'mapping',
    kind: 'cycle',
    labelKey: 'setting.buttonGuide',
    descKey: 'setting.buttonGuide.desc',
    keywords: 'mapeamento botao guide home mapping big picture',
    options: CONTROLLER_BUTTON_OPTIONS,
    get: (settings) => settings.buttonMap.guide,
    set: (settings, value) => ({
      ...settings,
      buttonMap: { ...settings.buttonMap, guide: Number(value) },
    }),
  },
];

export function findFields(section: SectionId, tab: string): FieldDef[] {
  return SETTINGS_FIELDS.filter((field) => field.section === section && field.tab === tab);
}

export function fieldOptionLabel(
  option: FieldOption,
  t: (key: string) => string,
): string {
  if (option.labelKey) return t(option.labelKey);
  return option.label ?? option.value;
}
