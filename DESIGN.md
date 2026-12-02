---
name: Campeonato AAC — Associação Alto do Calhau
description: Placar noturno de Fut 7 sob refletores, derivado da paleta do mascote oficial da AAC.
colors:
  azul-royal: "#165ce0"
  azul-refletor: "#4f94ff"
  verde-gramado: "#19a957"
  verde-ativo: "#34d378"
  verde-teal: "#0097a7"
  laranja-fogo: "#f05a1f"
  laranja-brasa: "#ff7b45"
  estrela-dourada: "#f5c518"
  vermelho-cartao: "#f87171"
  noite-estadio: "#060e1b"
  superficie-base: "#0b1629"
  superficie-elevada: "#10203b"
  superficie-ativa: "#15294a"
  texto-principal: "#f4f7fc"
  texto-secundario: "#b4c3dc"
  texto-discreto: "#8496b5"
  borda-sutil: "rgba(255, 255, 255, 0.09)"
  borda-forte: "rgba(255, 255, 255, 0.18)"
typography:
  display:
    fontFamily: "DM Sans, system-ui, -apple-system, sans-serif"
    fontSize: "clamp(2.6rem, 5.8vw, 4.9rem)"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "DM Sans, system-ui, -apple-system, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 800
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  title:
    fontFamily: "DM Sans, system-ui, -apple-system, sans-serif"
    fontSize: "1.35rem"
    fontWeight: 800
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Plus Jakarta Sans, system-ui, -apple-system, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "Plus Jakarta Sans, system-ui, -apple-system, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 700
    lineHeight: 1.3
rounded:
  sm: "8px"
  md: "12px"
  lg: "16px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.azul-royal}"
    textColor: "{colors.texto-principal}"
    rounded: "{rounded.sm}"
    padding: "12px 22px"
  button-ghost:
    backgroundColor: "{colors.superficie-elevada}"
    textColor: "{colors.texto-secundario}"
    rounded: "{rounded.sm}"
    padding: "8px 14px"
  round-tab-active:
    backgroundColor: "{colors.azul-royal}"
    textColor: "{colors.texto-principal}"
    rounded: "{rounded.sm}"
    padding: "8px 6px"
  surface-card:
    backgroundColor: "{colors.superficie-base}"
    textColor: "{colors.texto-principal}"
    rounded: "{rounded.lg}"
    padding: "18px 20px"
  score-input:
    backgroundColor: "{colors.superficie-elevada}"
    textColor: "{colors.texto-principal}"
    rounded: "{rounded.sm}"
    width: "44px"
    height: "36px"
---

# Design System: Campeonato AAC — Associação Alto do Calhau

## Overview

**Creative North Star: "Noite de Estádio"**

O sistema visual do Campeonato AAC traduz o ambiente de um placar noturno de Fut 7 sob refletores: contraste alto, leitura imediata no celular e energia esportiva ancorada diretamente nas cores do escudo do mascote oficial da Associação Alto do Calhau. A densidade é disciplinada para consulta rápida antes e durante as noites de jogo — tabela, horários, placares, artilharia e mata-mata aparecem sem ruído decorativo.

A interface trabalha com camadas tonais escuras escalonadas, bordas finas e elevação sutil, deixando que o azul royal, o verde ativo, o dourado da liderança e as cores individuais de cada equipe cumpram papel estritamente funcional. A sensação dos componentes é precisa e confiante: controles diretos, numerais tabulares nítidos e resposta física imediata ao toque.

**Key Characteristics:**
- Fundo noturno profundo em camadas tonais (`noite-estadio` → `superficie-base` → `superficie-elevada` → `superficie-ativa`).
- Paleta cromática derivada integralmente do mascote oficial da AAC (`assets/mascote.png`), reforçada pela faixa oficial de 6 cores no topo.
- Escala tipográfica enxuta abaixo do hero (3 degraus) com numerais tabulares (`tabular-nums`) em todos os placares, datas e estatísticas.
- Controles táteis e confiantes, com foco visível em dourado e alvos de toque de no mínimo 40–44px no mobile.

## Colors

A paleta parte de um azul-noite profundo como base de leitura e reserva os tons saturados do escudo oficial para estado ativo, liderança, classificação e sinalização esportiva.

### Primary
- **Azul Royal** (`azul-royal`): cor principal de ação, botões primários e aba de rodada selecionada.
- **Azul Refletor** (`azul-refletor`): realces interativos de foco/hover e bordas de destaque sobre superfícies escuras.

### Secondary
- **Verde Gramado** (`verde-gramado`): cor secundária esportiva derivada do escudo e da faixa oficial.
- **Verde Ativo** (`verde-ativo`): sinalização de zona de classificação (G4), ícone de localização e ponto indicador da rodada atual.
- **Verde Teal** (`verde-teal`): compõe a faixa oficial de 6 cores da AAC no topo da página.

### Tertiary
- **Estrela Dourada** (`estrela-dourada`): reservada para liderança (1º lugar), campeão, anel de foco de teclado (`:focus-visible`), seleção de texto e cursor de edição.
- **Laranja Fogo** (`laranja-fogo`) e **Laranja Brasa** (`laranja-brasa`): acentos de energia da faixa oficial e estados de destaque secundário.
- **Vermelho Cartão** (`vermelho-cartao`): exclusivamente para cartões vermelhos, atletas suspensos e ações destrutivas (como limpar placares no Modo Organizador).

### Neutral
- **Noite de Estádio** (`noite-estadio`): fundo principal da página (`canvas`).
- **Superfície Base** (`superficie-base`): cartões principais (tabela de classificação, lista de rodadas, regulamento).
- **Superfície Elevada** (`superficie-elevada`): controles segmentados, inputs de placar e botões secundários.
- **Superfície Ativa** (`superficie-ativa`): estados de hover/seleção em linhas e células interativas.
- **Texto Principal** (`texto-principal`), **Texto Secundário** (`texto-secundario`) e **Texto Discreto** (`texto-discreto`): hierarquia de leitura em alto contraste sobre fundo escuro.
- **Borda Sutil** (`borda-sutil`) e **Borda Forte** (`borda-forte`): divisórias estruturais e contornos de superfícies.

### Named Rules
**The Functional Accent Rule.** Cores saturadas (dourado, verde ativo, vermelho cartão e azul royal) nunca são usadas como decoração genérica: cada matiz comunica um estado esportivo ou interativo específico (líder, G4/rodada ativa, expulsão/suspensão ou seleção).

**The Mascot-Rooted Palette Rule.** Toda cor de marca deriva do escudo oficial da AAC; novas superfícies não introduzem matizes fora desse conjunto sem justificativa funcional (como a cor própria de uma equipe inscrita).

## Typography

**Display Font:** DM Sans (fallback: `system-ui, -apple-system, sans-serif`)
**Body Font:** Plus Jakarta Sans (fallback: `system-ui, -apple-system, sans-serif`)

**Character:** Combinação geométrica e esportiva: `DM Sans` em peso 800 com tracking negativo entrega impacto de placar nos títulos, enquanto `Plus Jakarta Sans` garante legibilidade limpa em tabelas densas, elencos e texto longo do regulamento.

### Hierarchy
- **Display** (800, `clamp(2.6rem, 5.8vw, 4.9rem)`, line-height `1`): exclusivo para o título principal do hero (`Campeonato Alto do Calhau`).
- **Headline** (800, `1.75rem`, line-height `1.15`): cabeçalhos de seção (`Classificação`, `Jogos e placares`, `Semifinais e grande final`, `Elencos oficiais`, `Regulamento oficial`).
- **Title** (800, `1.35rem`, line-height `1.2`): nome da marca na barra superior e título da faixa de destaque da rodada.
- **Body** (400–600, `0.9375rem`, line-height `1.55`): corpo de texto, nomes de times, descrições de regras e artigos do regulamento (largura controlada em até ~56–65ch em blocos corridos).
- **Label** (700, `0.8125rem`, line-height `1.3`): cabeçalhos de tabela, abas de rodada, metadados de horário, legendas e chips de filtro.

### Named Rules
**The Tabular Numerals Rule.** Todo dado numérico — pontos, jogos, saldo de gols, placares, datas de rodada e horários — usa obrigatoriamente `font-variant-numeric: tabular-nums` para manter alinhamento vertical exato.

**The Three-Step Discipline Rule.** Abaixo do hero, a página opera em três degraus tipográficos (`1.75rem`, `0.9375rem`, `0.8125rem`) sem inventar tamanhos intermediários avulsos.

## Layout

O layout usa container centralizado de largura máxima `1240px` com respiro lateral de `24px` no desktop e `16px` em telas `<= 580px`.

- **Hero de abertura:** composição em 2 colunas (`auto` para o mascote + `1fr` para título e CTA) com a faixa horizontal da rodada ancorada na base; em `<= 820px`, empilha centralizado.
- **Painel principal (`main-board`):** grid assimétrico de 2 colunas (`1.05fr` para Classificação + Artilharia, `1fr` para Jogos e Placares) com `gap: 32px`. A coluna de classificação permanece fixa (`position: sticky; top: 86px`) no desktop e volta ao fluxo normal (`static`) em `<= 1080px`.
- **Mata-mata, Elencos e Regulamento:** grades responsivas que reduzem progressivamente nos breakpoints `1080px` (2 colunas), `820px` (chaveamento empilhado e navegação mobile em faixa horizontal) e `580px` (1 coluna, ocultação de colunas secundárias `Últimos`, e em `<= 520px` ocultação de `GP`/`GC` para manter a tabela legível sem overflow).
- **Navegação ancorada:** todas as seções principais aplicam `scroll-margin-top` (`88px` no desktop, `118px` no mobile) para não ficarem sob a barra superior fixa.

## Elevation & Depth

A profundidade combina **camadas tonais escuras** com **elevação sutil**. Superfícies se separam primeiro pela progressão de luminosidade (`noite-estadio` → `superficie-base` → `superficie-elevada`) e por bordas finas (`1px solid`), com uma única sombra ambiental contida nos contêineres principais para dar sustentação sem peso excessivo.

### Shadow Vocabulary
- **Surface Ambient** (`box-shadow: 0 1px 1px rgba(0, 0, 0, 0.35), 0 10px 28px rgba(2, 7, 16, 0.44)`): aplicada em superfícies primárias de dados (tabela de classificação e lista de rodadas).
- **Mascot Drop** (`filter: drop-shadow(0 20px 32px rgba(0, 0, 0, 0.58))`): exclusiva do mascote no hero para destacar a silhueta sobre o fundo noturno.

### Named Rules
**The Tonal-First Depth Rule.** Separe hierarquias primeiro com degraus de superfície e borda de `1px`; reserve sombras apenas para contêineres estruturais de primeiro nível e nunca empilhe cartões com sombra dentro de cartões com sombra.

## Shapes

O sistema usa cantos suavemente arredondados em uma escala fechada de 3 passos:
- **Controles e chips (`8px`):** botões, abas internas, inputs de placar e tags.
- **Faixas e grupos de controle (`12px`):** barra da rodada (`matchday-strip`) e contêiner de abas segmentadas (`round-tabs`).
- **Superfícies principais (`16px`):** cartões de classificação, lista de rodadas, elencos e documento do regulamento.

A faixa oficial da AAC no topo (`4px` de altura em 6 segmentos retos) e os divisores horizontais de `1px` criam contraste geométrico nítido contra os cantos arredondados.

## Components

Os componentes priorizam resposta imediata, contraste alto e clareza em telas pequenas.

### Buttons
- **Shape:** cantos suavemente arredondados (`8px`), sem bordas pesadas.
- **Primary:** fundo `azul-royal`, texto `texto-principal`, peso `700`, altura mínima de `44px` no mobile.
- **Hover / Focus:** transição rápida (`150ms` com `cubic-bezier(0.23, 1, 0.32, 1)`), compressão tátil sutil no `:active` (`scale(0.97)`) e anel `:focus-visible` de `2px` em `estrela-dourada` com `outline-offset: 2px`.
- **Ghost / Secondary:** fundo `superficie-elevada`, borda `borda-sutil`, texto `texto-secundario` que sobe para branco no hover.

### Round Tabs (Segmented Control)
- **Style:** contêiner único em `superficie-base` com borda `borda-sutil`, `border-radius: 12px` e padding interno de `4px`.
- **State:** aba ativa preenchida em `azul-royal` com texto branco; ponto indicador (`6px`) em `verde-ativo` (ou `estrela-dourada` quando selecionada) sinaliza exclusivamente a rodada atual/ativa. No mobile, rola horizontalmente sem barra nativa visível e mantém altura mínima de `44px`.

### Cards / Containers
- **Corner Style:** `16px` (`--radius-lg`).
- **Background:** `superficie-base` (`#0b1629`).
- **Shadow Strategy:** `Surface Ambient` nos contêineres principais; sem sombras aninhadas.
- **Border:** `1px solid` em `borda-sutil`.
- **Internal Padding:** `16px` a `20px` conforme densidade da seção.

### Inputs / Score Fields
- **Style:** campos numéricos compactos (`44px × 36px` no desktop, `38px × 34px` no mobile), fundo `superficie-elevada`, borda `borda-sutil`, `border-radius: 8px`, texto centralizado com `tabular-nums`.
- **Focus:** contorno `estrela-dourada` (`2px`, offset `2px`) e cursor (`caret-color`) em `estrela-dourada`.

### Navigation
- **Desktop:** barra fixa transparente no topo sobre o hero; ao rolar, ganha superfície translúcida (`rgba(6, 14, 27, 0.88)` com `backdrop-filter: blur(14px)`) e borda inferior sutil, sempre encimada pela faixa oficial de 6 cores (`4px`).
- **Mobile (`<= 820px`):** mantém a marca na primeira linha e exibe abaixo uma faixa horizontal rolável com todas as seções (`Classificação`, `Rodadas`, `Mata-mata`, `Elencos`, `Regulamento`), sem barra de rolagem visível e com alvos de toque de `40px`.

### Matchday Strip (Signature Component)
- Faixa horizontal ancorada na base do hero (`12px` de raio, borda superior em `borda-forte`) que anuncia a rodada atual e exibe os confrontos em marquee contínuo com máscara lateral suave (`7%` / `93%`), pausável no hover e convertido em lista estática quando `prefers-reduced-motion: reduce` está ativo.

## Do's and Don'ts

### Do:
- **Do** usar `font-variant-numeric: tabular-nums` em toda tabela, placar, horário e data de rodada.
- **Do** respeitar a faixa oficial de 6 cores no topo e manter o mascote (`assets/mascote.png`) com proporção explícita onde aparecer.
- **Do** garantir alvos de toque de `40–44px` e `scroll-margin-top` compatível com a barra fixa em todas as âncoras no mobile.
- **Do** manter o texto integral do regulamento (Capítulos I a VI) e a terminologia real do campeonato em `pt-BR`.

### Don't:
- **Don't** usar o ponto verde de status em rodadas já encerradas — ele sinaliza exclusivamente a rodada atual/ativa.
- **Don't** criar regras globais em `img` que sobrescrevam largura ou sombra de ícones/logos menores (como o mascote do rodapé).
- **Don't** empilhar cartões com sombra dentro de cartões ou introduzir gradientes decorativos fora da paleta do escudo oficial.
- **Don't** truncar nomes de times com reticências no mobile quando houver espaço para quebra limpa em duas linhas.
