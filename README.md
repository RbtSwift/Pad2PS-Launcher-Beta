# Pad2PS Launcher Beta

Reconstrução do **Pad2PS Launcher** do zero, com inspiração no [Irori](https://github.com/irori-app/irori/).

- **Gratuito e open-source** (MIT). Sem plano pago, sem anúncios e sem telemetria.
- **Dois modos de uso:** Desktop (mouse e teclado) e Big Picture (teclado ou controle).
- **Feito em fases**, sem sobrecarregar o projeto. O Pad2PS Launcher atual continua intacto em [Pad2PS-Launcher](https://github.com/RbtSwift/Pad2PS-Launcher).

As **Fases 0 a 4** estão prontas: projeto novo em `desktop/`, Modo Desktop e Modo Big Picture, troca de modo por botão, `Ctrl+Shift+B` e botão Guide, navegação espacial por teclado e controle, biblioteca local e persistência.

A tela de **Configurações** segue a organização do Irori: barra lateral em grupos, abas em cápsula, busca, destaque das opções alteradas, restaurar padrões, pré-visualização ao vivo de temas, cor de destaque, tamanho de capas, densidade, movimento, sons, layout e mapeamento de botões, teste de controle ao vivo, backup/importação das configurações e créditos.

O **núcleo da biblioteca** traz um jogo por entrada com histórico de origens, scanner de Steam, Heroic, Lutris, ROMs e pastas manuais, importação do `jogos.json` do Pad2PS 1.x, capas (Steam, SteamGridDB, libretro, URL ou arquivo), busca, filtros, ordenação, favoritos, página do jogo, adicionar/editar/remover e lançamento com registro de sessão quando o fechamento é detectado.

O **Big Picture completo** oferece cinco layouts (Cinema, Estantes, Blocos, Compacto e Dock), capas widescreen sem corte, arte de fundo configurável, proteção de tela minimalista ou slideshow que desperta com qualquer entrada e teclado na tela para navegar e preencher campos sem mouse.

A **biblioteca avançada** oferece visualizações Grade, Lista e Foco; coleções dinâmicas de Favoritos, Recentes e Instalados, além de filtros por plataforma e gênero; jogos ocultos com restauração; prioridade configurável entre Steam Store e SteamGridDB; busca de metadata com prévia no formulário; e uma paleta `Ctrl+K` para encontrar jogos, abrir telas e aplicar ajustes. As listas extensas são virtualizadas para limitar os elementos montados ao conteúdo visível.

## Como rodar

```bash
cd desktop
bun install
bun run dev          # interface em http://127.0.0.1:3000
bun run lint         # TypeScript
bun run build        # build de produção em dist/
bun run electron     # abre a janela Electron (use --big-screen para iniciar no Big Picture)
```

Na raiz também funcionam `bun run dev`, `bun run build` e `bun run lint`.

## Documentos

- [Plano em fases](docs/PLANO-FASES.md) — o que será feito em cada etapa e o que já existe.
- [Análise comparativa](docs/ANALISE-COMPARATIVA.md) — o que foi encontrado no Pad2PS Launcher 1.0.20 e no Irori 1.7.x.

## Créditos

- **Pad2PS Launcher** — base de ideias, identidade e recursos atuais.
- **Irori** — inspiração de organização, configurações, Big Screen e biblioteca. O Irori usa licença GPL-3.0-or-later; aqui nada de código dele é copiado, apenas ideias e conceitos são reimplementados em código próprio com licença MIT.

## Licença

[MIT](LICENSE) © 2026 Pad2PS (Ravi Rosa)
