# Brumaflor 8.0 — builder self-review

Data: 2026-12-11

## Resultado

A especificação foi dividida em cinco planos executáveis e ordenados por dependência. A revisão independente por subagente não está disponível neste ambiente; por isso, o próprio implementador realizou a leitura crítica separada dos planos e registrou essa limitação.

## Cobertura

| Requisito | Plano responsável |
|---|---|
| Auditoria, preservação do caminho 7.1 e runtime de estágios | runtime |
| Registry, lifecycle, rollback e adapter plataforma | runtime + integração |
| Input contextual/remapeável | runtime |
| Tilemaps multicamada, atlas, chunks, culling e oclusão | renderer-camera |
| Zoom, perfis, conversões tela/mundo, mira e HUD | renderer-camera |
| Grab, hold, shake, charge, throw, colisão e capacidades | interaction |
| Inimigos manipuláveis apenas sob vulnerabilidade explícita | interaction |
| Top-down, jetpack, veículos top-down/lateral, naves lateral/vertical | modes |
| Dez arquétipos, boss multipartes, fuga, puzzle e Stage Lab | modes |
| Save schema 11, retorno, recompensas e rollback de transição | integration |
| Documentação, changelog, relatórios e ZIP verificável | integration |

## Interfaces e riscos revistos

- O modo plataforma continua usando `Player`, `World` e `Renderer` legados por adapter; não há segunda implementação da física existente.
- O `main.js` só recebe o ponto mínimo de integração; as modalidades novas não serão codificadas como ramos extensos no loop principal.
- A camada visual nunca cria colisão. `collision-profiles.js` permanece autoridade dos canais físicos existentes.
- O zoom compartilha a mesma transformação para desenho e pointer input; HUD segue em espaço de tela.
- Save/Progression é a única fonte de verdade persistente. Modos e manipulação emitem snapshots JSON-safe.
- Arquétipos são independentes da modalidade; eles não escolhem física nem câmera por conta própria.
- Nenhum estágio de QA entra em `map-data.js`, no mapa de campanha ou em fast travel.
- Erros de `prepare`/`enter` precisam descartar recursos parciais e preservar estado seguro, sem dois updates por frame.
- Em colisão de alta velocidade, usar swept collision/substeps quando o modo exigir; a solução deve ser testada por modo.

## Abordagens

1. Evoluir Canvas 2D de forma aditiva: escolhida. Melhor compatibilidade e menor risco para os sistemas aprovados.
2. Migrar para WebGL/Three.js: rejeitada nesta versão porque o requisito primário é 2.5D e nenhuma medição demonstra insuficiência do renderer atual.
3. Criar uma engine independente por modalidade: rejeitada porque duplicaria input, áudio, transições, recursos, save e campanha.

## Decisões que o implementador assume

- Os novos protótipos de QA usam geometria procedural simples somente em cenários ocultos/opt-in de desenvolvimento, nunca como conteúdo substituto.
- Os modos novos precisam ser mecanicamente jogáveis nos harnesses automatizados; a ausência de sprites inéditos não impede testar a física, mas impede alegar qualidade visual final.
- Não será prometido FPS específico sem medição. Culling/cache serão validados por contagem de chamadas/desenhos e benchmarks locais simples.
- Qualquer funcionalidade que não possa ser testada ficará identificada como não validada, não concluída.

## Lacunas conhecidas

- Não há atualmente browser automation confiável neste ambiente; o relatório 7.1 já registra falha de inicialização do Chromium headless. O playtest visual deverá ser feito manualmente pelo usuário ou em ambiente browser confiável.
- A arquitetura atual não tem stage runtime nem context switching. Isso será adicionado sem tornar o runtime legado dependente dos novos serviços.
