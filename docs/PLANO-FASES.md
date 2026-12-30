# Pad2PS Launcher Beta — Plano em fases

Última revisão: 30/12/2026

## 1. Objetivo

Reconstruir o **Pad2PS Launcher** do zero absoluto no repositório `Pad2PS-Launcher-Beta`, mantendo:

- o app **gratuito**, sem cobrança, anúncios ou telemetria;
- licença **MIT**;
- o **Pad2PS Launcher atual intacto** (versão 1.0.20) até o Beta estar pronto para substituí-lo;
- a identidade e os recursos que o Pad2PS já tem (controle, temas, capas, scanner, Discord, Android no futuro);
- as melhores ideias do **Irori**, reimplementadas em código próprio (o Irori é GPL-3.0; não copiamos código).

Decisão principal do usuário: o Beta terá **dois modos**:

1. **Modo Desktop** — navegação normal com mouse e teclado.
2. **Modo Big Picture** — navegação com teclado ou controle, estilo console, para TV/monitor.

Os dois modos usam a mesma biblioteca, as mesmas configurações e os mesmos dados. Muda só a forma de apresentar e navegar.

---

## 2. O que foi analisado

### Pad2PS Launcher (1.0.20)

- React 19 + Vite + Electron + Tailwind + TypeScript.
- Navegação por controle (Gamepad API), ícones por marca de controle, mapeamento de botões.
- 10 temas + editor de tema (cor, fundo, borda, fonte, som).
- Capas por SteamGridDB e libretro, scanner de jogos e emuladores, Steam Web API, Discord RPC.
- Configurações em 6 categorias: Aparência & Temas, Controle & Atalhos, Integrações, Biblioteca & Dados, Sobre & Legal, Energia & Web Pad2PS.
- Versão Android com RetroAchievements (API já implementada em `retroAchievements.ts`).

### Irori (1.7.x, Rust + GPUI)

A análise completa está em [ANALISE-COMPARATIVA.md](ANALISE-COMPARATIVA.md).

Pontos que queremos levar como ideia:

- **Modo Desktop e Big Screen** no mesmo app, abertura pelo botão Guide, `Ctrl+Shift+B` ou `--big-screen`.
- **Big Screen** com vários layouts de início (Cinema, Shelves, Tiles, Compact, Showcase, Dock, Crossbar, Wall), foco espacial, sons de navegação, capas largas sem corte, trailers, música de tema, proteção de tela.
- **Configurações** muito organizadas:
  - barra lateral com grupos (Preferências, Contas e ferramentas, Dados, Sistema);
  - seções: Geral, Aparência, Controle, Padrões de Jogo, Overlay de FPS, Mídia, Saves, Armazenamento, Backup, Avançado, Logs, Sobre;
  - abas horizontais dentro das seções (ex.: Geral → App, Biblioteca, Big Picture, Downloads, Integrações);
  - busca dentro das configurações e catálogo de comandos (`Ctrl+K`);
  - destaque de opções alteradas em relação ao padrão;
  - cards de cartão (bento), descrições por grupo, controles em pares e segmentos em cápsula;
  - pré-visualização ao vivo em Aparência e botão de restaurar padrão.
- **Biblioteca unificada**: coleções inteligentes, prioridade de fontes de metadata, Removidos, busca fuzzy, visualização Grade/Lista/Foco, virtualização de listas grandes.
- **Activity/Estatísticas**: tempo jogado real, heatmap, Retrospectiva, metas de backlog.
- **Página do jogo** com abas (Visão geral, Conquistas, Notícias, Detalhes).

### O que fica para depois (ou fora)

- Instalar jogos de lojas via protocolo nativo, mods com montagem de arquivos, overlay dentro do jogo: alto risco e complexidade. Só depois das fases base.
- Coisas com custo: nenhuma API paga obrigatória. Chaves grátis (SteamGridDB/IGDB/RetroAchievements) ficam opcionais.
- Android: o Beta começa no desktop (Linux e Windows). Android entra como fase futura, depois de a base estar estável.

---

## 3. Arquitetura proposta

- **Stack:** React 19 + Vite + Electron + Tailwind + TypeScript. É a stack que o Pad2PS já domina e mantém o custo zero. Todo o código é novo; nada é copiado do Pad2PS 1.x nem do Irori.
- **Estrutura de pastas (planejada):**

```
desktop/
  electron/          # processo principal do Electron (janela, IPC, scanners)
  src/
    app/             # estado global, persistência, roteador, i18n
    core/            # modelos (Game, Library, Settings), regras sem UI
    services/        # scanners, capas, metadata, Steam, RetroAchievements
    ui/              # componentes base, tokens, temas
    modes/
      desktop/       # shell e telas do modo Desktop
      bigpicture/    # shell e telas do modo Big Picture
    features/
      library/
      settings/
      game-page/
      stats/
      emulators/
```

- **Dois modos, um núcleo:** `core/` e `services/` não conhecem a UI. `modes/desktop` e `modes/bigpicture` só mudam a apresentação e a navegação.
- **Navegação:**
  - Desktop: mouse, teclado e atalhos normais.
  - Big Picture: foco espacial (setas/analógico, confirmar, voltar), com ou sem controle conectado.
  - Troca de modo: botão na interface, `Ctrl+Shift+B` e botão Guide do controle.
- **Dados:** salvos localmente. Importa o backup do Pad2PS 1.x numa fase própria.
- **Idioma:** português do Brasil e inglês desde a fundação.
- **Sem custo:** tudo funciona offline. Internet só para capas, Steam e RetroAchievements.

---

## 4. Fases

Cada fase termina com `npm run lint`, `npm run build` e um teste manual do que foi pedido. Só depois vamos para a próxima.

### Fase 0 — Fundação e os dois modos

Escopo:

- Criar o projeto do zero (Electron + React + Vite + TS + Tailwind).
- Tokens de design, fontes e temas iniciais (identidade Pad2PS).
- Estado global, persistência local e roteador.
- Janela Electron e atalhos básicos.
- Shell do **Modo Desktop** (topo, navegação por mouse/teclado).
- Shell do **Modo Big Picture** (tela cheia, foco espacial, navegação por setas/controle/teclado).
- Troca de modo por botão, `Ctrl+Shift+B` e Guide do controle.
- Dados de exemplo para testar.

Pronto quando: o app abre, alterna entre Desktop e Big Picture e navega nos dois modos com mouse, teclado e controle.

### Fase 1 — Configurações (inspiração Irori + Pad2PS)

Escopo:

- Nova tela de Configurações com barra lateral em grupos e abas horizontais em cápsula.
- Busca dentro das configurações.
- Destaque de opções alteradas e botão de restaurar padrão.
- Cards, agrupamentos, descrições e pré-visualização ao vivo.
- Categorias iniciais:
  - **Geral** — App, Biblioteca, Big Picture, Integrações.
  - **Aparência** — Temas, Cores, Capas, Movimento.
  - **Controle** — Visão geral, Mapeamento, Teste.
  - **Jogos** — Padrões de jogo, Desempenho (quando existir).
  - **Biblioteca** — Pastas, Scanner, Metadata, Removidos.
  - **Emuladores** — catálogo e BIOS (quando existir).
  - **Dados** — Backup, Saves, Armazenamento, Logs.
  - **Sobre** — versão, créditos, licenças.
- Trazer as opções úteis do Pad2PS 1.x para essa nova estrutura.
- Tudo navegável por mouse, teclado e controle.

Pronto quando: dá para mudar tema, som, controle e preferências da biblioteca nessa tela, tudo salvo e navegável nos dois modos.

### Fase 2 — Núcleo da biblioteca

Escopo:

- Modelo de jogo novo (uma entrada por jogo, com histórico de plataformas).
- Scanner: Steam, Heroic, Lutris, emuladores e pastas manuais.
- Capas: SteamGridDB e libretro; capa manual.
- Biblioteca com busca, filtros, ordenação e favoritos.
- Página do jogo (capa, informações, tempo jogado, botão jogar).
- Lançar e detectar quando o jogo fecha; registrar sessão.
- Adicionar, editar e remover jogo.

Pronto quando: a biblioteca do Pad2PS 1.x é importada ou escaneada, as capas aparecem e os jogos lançam.

Entregue em 30/12/2026:

- Modelo com uma entrada por jogo e histórico de origens; biblioteca local persistente separada das configurações.
- Scanner no processo principal: Steam, Heroic (Epic e GOG), Lutris (via `sqlite3` ou YAML), ROMs em pastas comuns de emuladores e pastas manuais; importação de `jogos.json` do Pad2PS 1.x com preservação de tempo, favoritos e capas.
- Capas: capa do CDN da Steam para jogos Steam, busca na SteamGridDB (com `STEAMGRIDDB_API_KEY`) e no libretro (jogos de emulador), URL manual e envio de imagem; arte gerada como reserva quando a imagem falha.
- Biblioteca com busca, filtro por origem, ordenação (A-Z, recentes, mais jogados, adicionados) e favoritos, com a mesma barra no Modo Desktop e no Big Picture.
- Página do jogo com capa, informações, tempo jogado, último acesso, sessões, histórico de origens, comando, favoritar, editar, trocar capa, remover com confirmação e jogar.
- Adicionar e editar jogo com plataforma, gênero, ano, descrição, comando, argumentos, pasta de trabalho, URL de lançamento e capa.
- Lançamento pelo Electron com detecção de fechamento e registro de sessão para processos diretos; aberturas por protocolo (Steam, Heroic, Lutris) registram o último acesso e avisam que o tempo não é contado. Botão para encerrar o jogo em execução.
- Configurações > Biblioteca: abas Pastas (pastas manuais) e Scanner (escanear e importar do Pad2PS 1.x) funcionais. Metadata e Removidos foram finalizados na Fase 4.

### Fase 3 — Big Picture completo

Escopo:

- Layouts Cinema, Estantes, Blocos, Compacto e Dock.
- Foco espacial estável que se recupera de mudanças de layout e filtros.
- Capas em proporção widescreen sem corte e arte de fundo configurável por URL.
- Sons de navegação e opção de desligar.
- Tela do jogo com botão Jogar em destaque.
- Proteção de tela por inatividade: modo minimalista ou slideshow da biblioteca, com despertar pelo teclado, controle ou mouse.
- Teclado na tela para edição e busca por controle.
- Botão Guide abre/fecha o Big Picture.

Pronto quando: dá para usar o app inteiro só com o controle, sem mouse.

Entregue em 30/12/2026:

- Cinco layouts selecionáveis nas configurações do Big Picture, com navegação por controle e teclado.
- Capas widescreen preservando a imagem, fundo configurável, foco restaurado quando o item atual sai da tela e teclado na tela para campos de texto.
- Proteção de tela configurável por estilo e inatividade; qualquer entrada acorda sem acionar também o controle focado.
- As opções `bpLayout`, `bpBackdrop`, `screensaverEnabled`, `screensaverStyle` e `screensaverMinutes` são persistidas junto às demais preferências.
- A mesma biblioteca e configurações continuam compartilhadas entre Desktop e Big Picture; a versão Pad2PS 1.x não é alterada.

### Fase 4 — Biblioteca avançada

Escopo:

- Visualizações Grade, Lista e Foco.
- Coleções inteligentes (Favoritos, Recentes, Instalados, por plataforma, por gênero).
- Removidos: ocultar sem apagar e restaurar depois.
- Prioridade de fontes de metadata.
- Command Palette (`Ctrl+K`) para buscar jogos, trocar de tela e mudar ajustes.
- Virtualização para bibliotecas grandes.
- Tela de adicionar jogo com busca e pré-visualização de metadata.

Pronto quando: biblioteca com mais de 500 jogos continua rápida e as coleções funcionam.

Entregue em 30/12/2026:

- Visualizações Grade, Lista e Foco com seleção navegável nos modos Desktop e Big Picture.
- Coleções de Favoritos, Recentes e Instalados, além de filtros dinâmicos por plataforma e gênero.
- Remoção reversível: jogos ocultos permanecem no armazenamento local e podem ser restaurados em Configurações > Biblioteca > Removidos.
- Prioridade ajustável entre metadata pública da Steam Store e SteamGridDB; busca e prévia de resultados no formulário de adição. SteamGridDB continua opcional e requer `STEAMGRIDDB_API_KEY`.
- Paleta de comandos `Ctrl+K` para encontrar jogos, trocar de tela e aplicar valores de configurações.
- Virtualização por janela e overscan nas grades/listas e nas faixas horizontais do Big Picture, evitando montar toda a biblioteca na interface.

### Fase 5 — Sessões, estatísticas e Retrospectiva

Escopo:

- Registro local de sessões (início, fim, tempo).
- Tempo jogado sincronizado com Steam quando disponível.
- Página Activity com heatmap e totais por semana, mês e ano.
- Retrospectiva anual.
- Tela de estatísticas no Big Picture.

Pronto quando: o tempo jogado é registrado e aparece em gráficos e na Retrospectiva.

### Fase 6 — Conquistas e RetroAchievements

Escopo:

- Portar a integração de RetroAchievements do Android do Pad2PS para o desktop.
- Conquistas na página do jogo e no Big Picture.
- Resumo de conquistas por jogo e progresso total.
- Configuração de usuário e chave na tela de Configurações.

Pronto quando: o usuário vê as conquistas RetroAchievements dos jogos compatíveis.

### Fase 7 — Emuladores e importação

Escopo:

- Catálogo de consoles e emuladores (RetroArch e emuladores avulsos).
- Verificação de BIOS e cores.
- Scanner de ROMs por sistema.
- Importar bibliotecas de Heroic, Lutris e Bottles.
- Aba Emulados agrupada por console.

Pronto quando: ROMs aparecem agrupadas por console e abrem no emulador escolhido.

### Fase 8 — Extras (depois do Beta base)

Escopo, em ordem de prioridade:

- Backup de saves (Ludusavi ou pasta local).
- Pacotes de tema, ícone e som.
- Ofertas e notícias (fontes gratuitas).
- Tradução / OCR e demais ferramentas do Pad2PS 1.x.
- Desempenho no Linux (MangoHud, Gamescope) como opção avançada.
- Importar dados do Pad2PS 1.x.
- Empacotamento Linux e Windows, atualização automática, Android no futuro.

---

## 5. Ordem de trabalho

```
Fase 0  Fundação e dois modos
Fase 1  Configurações
Fase 2  Núcleo da biblioteca
Fase 3  Big Picture completo
Fase 4  Biblioteca avançada
Fase 5  Sessões e estatísticas
Fase 6  Conquistas e RetroAchievements
Fase 7  Emuladores e importação
Fase 8  Extras e empacotamento
```

## 6. Progresso

| Fase | Status |
| --- | --- |
| 0 — Fundação e dois modos | Concluída (30/12/2026) |
| 1 — Configurações | Concluída (30/12/2026) |
| 2 — Núcleo da biblioteca | Concluída (30/12/2026) |
| 3 — Big Picture completo | Concluída (30/12/2026) |
| 4 — Biblioteca avançada | Concluída (30/12/2026) |
| 5 — Sessões e estatísticas | Não iniciada |
| 6 — Conquistas e RetroAchievements | Não iniciada |
| 7 — Emuladores e importação | Não iniciada |
| 8 — Extras e empacotamento | Não iniciada |

## 7. Regras do projeto

- Nada de cobrança. Sem plano pago, anúncios ou telemetria.
- Nenhum código do Irori é copiado.
- O Pad2PS Launcher atual não é alterado por causa do Beta.
- Cada fase é validada antes de começar a próxima.
- Toda mudança mantém o app funcionando em mouse, teclado e controle.
