import type { Language } from '@/core/models';

const MESSAGES = {
  'pt-BR': {
    tagline: 'Sua biblioteca, do jeito que você joga',
    library: 'Início',
    favorites: 'Favoritos',
    settingsSoon: 'Configurações chegam na Fase 1',
    bigPicture: 'Big Picture',
    exitBigPicture: 'Sair do Big Picture',
    play: 'Jogar',
    playNow: 'Jogar agora',
    playLaterNote:
      'Lançar jogos de verdade entra na Fase 2. Por enquanto, esta é só uma prévia da biblioteca.',
    close: 'Fechar',
    featured: 'Destaque',
    yourLibrary: 'Sua biblioteca',
    yourFavorites: 'Seus favoritos',
    gamesCount: 'jogos',
    noFavorites: 'Nenhum jogo favorito por enquanto.',
    hoursPlayed: 'horas jogadas',
    selectGameHint: 'Clique ou navegue pelo controle para escolher um jogo',
    desktopHint: 'Mouse: clique para escolher · Controle: navegue e confirme',
    bpHint: 'Setas / analógico: mover · A / Enter: abrir · B / Esc: voltar · Guide ou Ctrl+Shift+B: alternar modo',
    modeHint: 'Ctrl+Shift+B ou botão Guide alterna o modo',
    bigPictureOn: 'Modo Big Picture ativado',
    desktopOn: 'Modo Desktop ativado',
    previewTitle: 'Prévia do jogo',
    sampleData: 'Dados de exemplo · Fase 0',
    languageToggle: 'Idioma',
  },
  'en-US': {
    tagline: 'Your library, your way to play',
    library: 'Home',
    favorites: 'Favorites',
    settingsSoon: 'Settings arrive in Phase 1',
    bigPicture: 'Big Picture',
    exitBigPicture: 'Exit Big Picture',
    play: 'Play',
    playNow: 'Play now',
    playLaterNote:
      'Launching real games arrives in Phase 2. For now this is just a library preview.',
    close: 'Close',
    featured: 'Featured',
    yourLibrary: 'Your library',
    yourFavorites: 'Your favorites',
    gamesCount: 'games',
    noFavorites: 'No favorite games yet.',
    hoursPlayed: 'hours played',
    selectGameHint: 'Click or use your controller to pick a game',
    desktopHint: 'Mouse: click to pick · Controller: move and confirm',
    bpHint: 'Arrows / stick: move · A / Enter: open · B / Esc: back · Guide or Ctrl+Shift+B: switch mode',
    modeHint: 'Ctrl+Shift+B or Guide button switches the mode',
    bigPictureOn: 'Big Picture mode on',
    desktopOn: 'Desktop mode on',
    previewTitle: 'Game preview',
    sampleData: 'Sample data · Phase 0',
    languageToggle: 'Language',
  },
} as const satisfies Record<Language, Record<string, string>>;

export type MessageKey = keyof (typeof MESSAGES)['pt-BR'];

export function translate(language: Language, key: MessageKey): string {
  return MESSAGES[language][key];
}
