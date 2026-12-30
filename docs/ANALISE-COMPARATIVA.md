# Análise comparativa — Pad2PS Launcher 1.0.20 x Irori 1.7.x

Última revisão: 30/12/2026

Esta análise foi feita lendo o código do Pad2PS Launcher local, o app Irori instalado (1.7.0), o repositório oficial do Irori (tag `v1.7.1`, branch `main`) e os arquivos de configuração do Irori do usuário. Serve de base para o [plano em fases](PLANO-FASES.md).

## 1. Pad2PS Launcher 1.0.20 (atual, licença MIT)

**Stack:** React 19, Vite 8, Electron 45, Tailwind 4, TypeScript 7, `motion`, `lucide-react`. O Android usa a mesma interface com Capacitor. Os scanners de jogos no desktop usam scripts Python (`scanner_jogos.py` e `pad2ps_launcher.py`).

**Estrutura atual (desktop):**

- `src/App.tsx` — 1.827 linhas; junta estado, persistência, navegação, capas, scanner e telas.
- `src/components/SystemView.tsx` — 3.095 linhas; contém toda a tela de Configurações.
- 3 páginas: **Favoritos**, **Biblioteca** e **Sistema**.
- Modais: boas-vindas, busca rápida, tradutor, adicionar/editar jogo, opções do jogo, buscador de capas, teste de controle.
- Persistência em `localStorage` (`pad2ps_launcher_games_v1`, `pad2ps_launcher_settings_v1`, `pad2ps_launcher_onboarded_v1`, `pad2ps_launcher_hidden_game_ids_v1`).
- `electron-main.cjs` — 1.532 linhas; janela, execução de jogos e integrações do sistema.

**Recursos que devem continuar no Beta:**

| Área | O que existe hoje |
| --- | --- |
| Controle | Navegação pela Gamepad API, ícones por marca (PlayStation, Xbox, Nintendo), banco `gamecontrollerdb.txt`, remapeamento de confirmar/voltar/opções/favorito/aba anterior/aba seguinte/tradutor, teste de controle |
| Temas | 9 temas prontos (Pad2PS Neon, Futuristic, Horror, Cute, Pixel, PS2 Classic, Synthwave, Clean Light, Emerald Matrix) + tema personalizado (cor, fundo, borda, fonte, som) |
| Capas e metadata | SteamGridDB (capa e banner), libretro, IGDB, Steam Web API, capa manual |
| Biblioteca | Scanner de Steam, Heroic, Lutris, PCSX2, DuckStation e discos montados; ocultar jogo; favoritar; tempo jogado; recentes; busca |
| Descanso | Proteção de tela por inatividade: minimalista, slideshow da biblioteca ou imagem personalizada |
| Integrações | Discord Rich Presence, RetroAchievements, tradução por URL configurável, sincronização de saves local/WebDAV |
| Sistema | Iniciar com o sistema, atualização automática, sair, exportar logo |
| Configurações | 6 categorias: Aparência & Temas, Controle & Atalhos, Integrações, Biblioteca & Dados, Sobre & Legal, Energia & Web Pad2PS |

**Problemas do código atual que o Beta resolve:**

- Componentes gigantes (App e SystemView) e lógica de UI misturada com regras.
- Dois frontends separados (desktop e Android) que precisam de mudanças repetidas.
- Tudo em `localStorage`, sem modelo de dados versionado.

## 2. Irori 1.7.x (inspiração, licença GPL-3.0-or-later)

**Stack:** Rust com GPUI (interface nativa). Cerca de 4.900 arquivos, organizados em um crate por recurso (`feature-bigpicture`, `feature-settings`, `feature-library`, `feature-stats`, `settings-registry`, `settings-schema` etc.). Licença GPL-3.0-or-later: **nada do código será copiado**, só ideias e conceitos, reescritos em código próprio sob MIT.

**Dois modos no mesmo app:**

- **Desktop** — janela normal, mouse e teclado.
- **Big Screen** — tela cheia para TV e controle, aberta pelo botão Guide, por atalho ou pela opção de iniciar direto nele.

**Big Screen — o que o código tem:**

- Layouts de início: **Cinema**, **Prateleiras** (Shelves), **Vitrine** (Showcase), **Compacto**, **Dock**, **Crossbar**, além de Spotlight, Wall e Tiles no código.
- Página do jogo com abas: Visão geral, Detalhes, Conquistas, Notícias, Opções, Cheats, Texturas.
- Trailer na capa em foco, arte de fundo/ambiente, tela de abertura do jogo, introdução, menu de energia, teclado na tela, dicas de botões do controle.
- Quick Access (acesso rápido dentro do jogo) com abas: Sessão, Desempenho, Áudio, Controles e Sistema.
- Sons de navegação, proteção de tela por inatividade, boas-vindas do Big Screen.

**Configurações — estrutura real (barra lateral em 4 grupos):**

| Grupo | Seções | Abas internas |
| --- | --- | --- |
| Preferências | Geral | Aplicativo, Biblioteca e lojas, Big Screen, Downloads, Integrações |
| | Aparência e acessibilidade | Tema, cores, densidade, pré-visualização |
| | Controle | Dispositivos, Atalhos, Nos jogos, Teste |
| | Padrões de Jogo | Inicialização, Tela e desempenho, Replay, Compatibilidade |
| | Overlay de FPS | Layout, Métricas, Aparência |
| | Mídia | Artes, fundo, animações |
| Contas e ferramentas | (depende da máquina: lojas, Wine, prefixos, emuladores...) | |
| Dados | Saves, Armazenamento, Backup | Armazenamento: Jogos, Liberar espaço. Backup: Biblioteca, Saves, Sincronização |
| Sistema | Avançado, Logs, Sobre | |

**Detalhes de interface das Configurações que queremos levar:**

- Separação por grupos na barra lateral e abas em cápsula dentro da seção.
- Campo de busca de configurações e catálogo de comandos (`Ctrl+K`).
- Destaque das opções alteradas em relação ao padrão e botão de restaurar padrão.
- Cartões no estilo bento, descrições por grupo, controles em pares, botão para abrir a pasta de configurações.
- Pré-visualização ao vivo em Aparência.
- Muitas opções de personalização: tema, cores de destaque, densidade, planos de fundo, animações, tamanho de capas, fontes, sons, daltonismo/acessibilidade.

**Outros recursos do Irori (ideias para depois):**

- Biblioteca: visões Grade, Lista e Foco; coleções inteligentes por regras; Removidos; prioridade de fontes de metadata; busca aproximada; virtualização de listas grandes.
- Estatísticas: tempo jogado real, mapa de calor, diário, Retrospectiva anual, metas de backlog.
- Conquistas (inclusive RetroAchievements), emuladores com verificação de BIOS, ROMs agrupadas por console, capas de cartucho/disco.
- Extensões, pacotes de tema e layout, mods, sincronização em nuvem, backup de saves com Ludusavi, recomp, lojas.
- Ajustes de compatibilidade no Linux (Wine, Proton, Gamescope, DXVK, MangoHud, FSR, gerador de quadros). São específicos de PC e muito complexos — ficam fora do Beta base.

## 3. O que vai para o Beta e de onde vem

| Recurso do Beta | Origem da ideia | Observação |
| --- | --- | --- |
| Modo Desktop e Modo Big Picture | Irori | Mesma biblioteca e mesmos dados; muda só a apresentação |
| Navegação Big Picture por teclado e controle | Irori + Pad2PS | Foco espacial, sons, dicas de botões; a base de controle e remapeamento vem do Pad2PS |
| Estrutura das Configurações (grupos, abas, busca, destaque de alteradas, restaurar padrão) | Irori | Reimplementada em React |
| Opções de aparência e personalização | Irori + Pad2PS | Temas e editor do Pad2PS + densidade, cores, animações, acessibilidade do Irori |
| Layouts do Big Screen (Cinema, Prateleiras, ...) | Irori | Começa por dois layouts na Fase 3 |
| Tempo jogado, mapa de calor e Retrospectiva | Irori | Junta com o registro de sessões do Beta |
| Biblioteca (Grade/Lista/Foco, coleções inteligentes, Removidos) | Irori | Sobre o modelo de dados novo |
| Capas, scanner, temas, Discord, RetroAchievements, descanso, tradutor | Pad2PS | Mantidos e melhorados |
| Compatibilidade Linux (Wine, Gamescope, etc.), mods, lojas | Irori | Fora do Beta base (Fase 8 ou nunca) |
| Android | Pad2PS | Fase futura, depois da base desktop estável |

## 4. Decisões que orientam as fases

1. **Stack igual à do Pad2PS (React + Vite + Electron + Tailwind + TS):** zero custo de aprendizado, build multiplataforma conhecido e reaproveitamento do conhecimento da equipe. O código é todo novo.
2. **Núcleo separado da interface:** `core/` e `services/` não dependem de React; `modes/desktop` e `modes/bigpicture` só cuidam de apresentação e navegação.
3. **Tudo em fases verificáveis:** cada fase termina com `npm run lint`, `npm run build` e teste manual. O Pad2PS 1.x não é tocado até o Beta o substituir.
4. **Dados do usuário:** salvos localmente em arquivo versionado; a importação do backup do Pad2PS 1.x entra na Fase 8.
5. **Idiomas:** português do Brasil e inglês desde a fundação.
6. **Sem custo e sem telemetria:** rede só para capas, Steam, RetroAchievements e atualização.
