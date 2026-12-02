# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Jogadores e torcedores (usuário principal):** consultam tabela de classificação, horários e placares das rodadas, artilharia, suspensões, chaveamento do mata-mata, elencos e regulamento — principalmente pelo celular antes e durante as noites de jogo (terças e quintas a partir das 20h).
- **Organizador (usuário secundário):** atualiza placares oficiais, simula cenários da tabela/mata-mata via Modo Organizador, exporta `campeonato-data.js` atualizado para publicação e gera cards visuais de rodada (`card-rodada.html`) para divulgação no WhatsApp e Instagram.

## Product Purpose

Centralizar o acompanhamento oficial do Campeonato da Associação Alto do Calhau (AAC) — torneio de Fut 7 com 6 equipes em turno único, semifinais (G4) e grande final — oferecendo consulta rápida e confiável para jogadores e torcedores, além de um fluxo simples de atualização e divulgação para a organização.

## Positioning

Portal oficial e autossuficiente do campeonato da comunidade AAC: une consulta instantânea (classificação com critérios oficiais de desempate do Art. 12º, filtro por time, artilharia, elencos com suspensos e regulamento integral) e operação sem servidor (edição ao vivo, simulação, exportação de dados e geração de cards de rodada) em um único pacote estático.

## Operating Context

- Jogos presenciais no Campo da Associação (ao lado do Beer Bar), às terças e quintas a partir das 20h, em dois tempos de 15 minutos (Fut 7).
- Consulta predominantemente móvel em contexto noturno/externo e compartilhamento de rodadas via WhatsApp e Instagram.
- Publicação estática: a organização atualiza os placares no próprio site (Modo Organizador), exporta `campeonato-data.js` e publica os arquivos estáticos.

## Capabilities and Constraints

- **Arquitetura 100% estática (HTML/CSS/JS puro, sem backend ou banco de dados):** os dados oficiais vivem em `campeonato-data.js` e a atualização ocorre por exportação/download do arquivo no Modo Organizador.
- **Modo Organizador:** deve permanecer acessível para edição rápida de placares, recálculo instantâneo de classificação/mata-mata, simulação de jogos e exportação de `campeonato-data.js`.
- **Divulgação de rodadas:** preservar `card-rodada.html` para geração de cards de rodada destinados a WhatsApp e Instagram.
- **Regulamento oficial:** preservar integralmente o texto dos Capítulos I a VI (20 artigos oficiais) e respeitar os critérios de desempate do Art. 12º nos cálculos da tabela.
- **Idioma:** Português do Brasil (`pt-BR`), mantendo a terminologia real do campeonato (rodadas, G4, mata-mata, artilharia, elencos, suspensos, W.O.).

## Brand Commitments

- **Nome oficial:** Campeonato AAC — Associação Alto do Calhau.
- **Ativo obrigatório:** mascote oficial da Associação Alto do Calhau (`assets/mascote.png`).
- **Tom de voz:** direto, claro e esportivo, sem exageros promocionais nem dados inventados.

## Evidence on Hand

- `index.html`: página principal completa com hero, destaque da rodada, tabela de classificação, artilharia, jogos por rodada, mata-mata, elencos oficiais e regulamento integral.
- `campeonato-data.js`: base oficial de equipes, elencos, rodadas, jogos, gols e cartões.
- `card-rodada.html`: gerador de cards de rodada para divulgação.
- `assets/mascote.png` e `assets/favicon.png`: ativos oficiais da Associação Alto do Calhau.
- Nenhuma métrica de audiência, depoimento ou patrocinador externo está cadastrado — futuras evoluções não devem fabricar esses elementos.

## Product Principles

1. **Resposta imediata no celular:** tabela, próximo jogo, placares e horários precisam ser legíveis e acionáveis em segundos na tela pequena.
2. **Fonte única de verdade estática:** todo cálculo de classificação, desempate, artilharia e mata-mata deriva de `campeonato-data.js`, sem dependência de servidor.
3. **Fidelidade às regras oficiais:** critérios de desempate (Art. 12º), suspensões e texto do regulamento (Capítulos I a VI) são preservados sem distorção.
4. **Operação leve para o organizador:** atualizar placares, simular cenários, exportar dados e gerar cards de rodada deve continuar rápido e sem fricção.
