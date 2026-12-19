# PROMPT MESTRE — TUNING DA TRAVESSIA VETORIAL (BRUMAFLOR / FASE 02)

Você é um engenheiro sênior de gameplay, sistemas, rendering 2D, game feel, UI e QA. Trabalhe no repositório `dragoproducoes-web/Brumaflor`, na branch `feat/space-route-02-tuning`, criada a partir de `feat/iphone-two-thumb-controls`. A especificação de design vinculante está em `docs/superpowers/specs/2026-12-19-space-route-02-tuning-design.md`. Leia-a integralmente antes de alterar qualquer arquivo.

## Missão

Transformar a Fase 02 — Travessia Vetorial, jornada Terra → Sangue Frio (Titã, nome provisório) — em uma fase de nave muito mais divertida, densa, explorável e visualmente profunda, sem destruir as mecânicas que já funcionam.

## Regra número um: preservar o que funciona

A nave e seus controles de dois polegares estão aprovados como base. O dash atual é intocável. Não alterar algoritmo, direção, cooldown, custo de energia, distância, invulnerabilidade, reconhecimento do duplo flick, mapeamento touch nem física global. Não editar `src/physics/spacecraft-physics.js`, `src/space/spacecraft-touch-controls.js` ou controles da primeira fase. Não reescrever engine, não remover funcionalidades, não mexer em Lari, não usar `main`, não fazer merge sem teste humano e aprovação expressa.

Antes de cada alteração:
1. Auditar o estado real da branch e o arquivo que será modificado.
2. Executar os testes de baseline relevantes.
3. Escrever um teste que falhe para o comportamento novo.
4. Confirmar o erro esperado.
5. Implementar o mínimo para passar.
6. Rodar testes direcionados e, ao final da fase, toda a suíte `test-*.mjs`.
7. Registrar os resultados com evidências reais; jamais declarar teste ou deploy que não foi executado.

## Sistemas de gameplay obrigatórios

### A. Escoltas elementais (duas unidades)

- Capturar elementais espaciais distribuídos em locais de risco/recompensa na rota.
- O primeiro elemental ativa a Escolta 1; o segundo ativa a Escolta 2.
- As unidades orbitam a nave principal com uma formação energética, responsiva e estável.
- Cada uma possui exatamente 2 pontos de integridade. Um impacto que atingiria a nave deve ser interceptado por uma escolta viva e reduzir a integridade em 1, antes de consumir blindagem/casco. Com ambas completas, absorvem exatamente 4 impactos.
- Não permitir integridade negativa, absorção dupla do mesmo impacto, regeneração gratuita nem reaparecimento após destruição durante a mesma tentativa.
- Cada escolta atira automaticamente em inimigos hostis visíveis, com cadência/alcance/dano balanceados. Não dispara em alvos neutros, destruídos, fora da área válida ou chefes invulneráveis.
- Capturas além da segunda convertem-se em recurso secundário definido na especificação, sem criar terceira unidade.
- Apresentar visualmente órbita, disparo, impacto e perda de cada ponto de integridade; mostrar estado na HUD e menu.

### B. Asteroides físicos, destruição e exploração

- Expandir os campos de asteroides para que a fase não pareça vazia entre os grandes encontros.
- Introduzir classes de tamanho/massa e trajetórias legíveis, com variação por seed.
- Colisão empurra a nave por impulso lateral/vertical amortecido, com limites seguros. O movimento tem que ser percebido, mas não pode aprisionar o jogador nas bordas.
- O impacto usa a rotina de dano já existente, respeita invulnerabilidade e não causa múltiplos hits pelo mesmo contato.
- Asteroides podem ser destruídos por projéteis ou evitados. Diferenciar minério comum, rochas pesadas, núcleos e portadores de segredos.
- Loot possível: vidas extras, armas/munição, armadura, bombas, células vetoriais, elementais e chaves de mecanismos.
- Mecanismos/atalhos podem alterar uma rota intermediária e revelar salas/corredores, mas nunca saltar chefe, gate final ou objetivos essenciais.
- Nunca misturar visualmente obstáculo de cenário com projétil hostil; telegraph, contraste e espaço de fuga são obrigatórios.

### C. Densidade e coreografia dos encontros

- Rever os 13 setores e as ondas existentes com progressão em camadas: introdução, variação, pressão, pausa/recompensa, clímax.
- Adicionar formações e inimigos de preenchimento onde os espaços estejam realmente mortos; não aumentar números sem medir.
- Diversificar geometria de spawn, movimento e padrões, preservando a legibilidade no canvas 960×540.
- Manter limites para inimigos, projéteis, asteroides, pickups, partículas e custo de renderização.
- Não alterar dano/IA/fases/hitboxes de Lari sem uma especificação e testes separados.

### D. Checkpoints persistentes

- Adicionar marcos seguros entre setores e depois de objetivos/arenas importantes.
- Gravar snapshot versionado e validado no armazenamento local.
- Preservar recursos, armas, munição, escoltas, score, segredos e caches já coletados.
- Ao retomar, restaurar no início do próximo trecho seguro; limpar partículas/projéteis/ameaças transitórias; impedir duplicação de saques ou reativação de ondas vencidas.
- Save corrompido, versão desconhecida ou storage ausente devem iniciar a missão normal sem apagar dados inválidos.
- Não permitir checkpoint durante a batalha final ou qualquer contorno do boss gate.

## Arte, parallax e movimento planetário

- Integrar o plate vertical gerado para esta fase quando o arquivo estiver disponível. Validar dimensão, alpha, composição e licença/origem do arquivo antes de referenciar.
- Não achatar todo o cenário em um único bitmap se for possível separar os planos. Criar planos distintos para estrelas/nebula, poeira/estruturas, planeta, rochas intermediárias e fragmentos próximos.
- A Terra deve recuar e sair pela borda inferior; Titã deve aproximar-se e entrar pelo topo. A transição deve durar a rota inteira, ancorada por `cameraY / routeLength`, com easing e overscan.
- Cada camada recebe deslocamento/parallax diferente. O plano distante quase não se move; camadas intermediárias deslocam-se em velocidade relativa; objetos próximos têm maior deslocamento e paralaxe.
- Se o gerador entregar apenas um plate achatado, criar separações por máscaras/recortes ou complementar com elementos procedurais. Não alegar profundidade de camadas que não existem.
- Titã: globo alaranjado com névoa principal âmbar e halo superior azul/violeta, inspirado em material de cor natural da missão Cassini. Não representar como planeta terrestre azul.
- A arte nunca deve ocupar o corredor central em que a nave e projéteis precisam ser lidos. Deve existir fallback se imagem falhar ou demorar.

## Menus e identidade

- Reformular intro, pausa, ajustes e encerramento em sistema visual coeso.
- Criar botões com hierarquia: principal, secundário, perigo e navegação; estados hover/focus/pressed/disabled nítidos.
- Construir navegação de pausa por seções com painel de resumo, mapa, arsenal, escoltas, controles e ajustes.
- Adicionar ilustração/silhueta da nave e personagem/figura de menu original coerente com Brumaflor. Não usar personagens protegidos de outra franquia.
- Animações curtas e funcionais: entrada de painel, seleção de abas, feedback de desbloqueio, brilho/energia das escoltas e microinterações nos botões.
- `prefers-reduced-motion` deve desativar movimentos decorativos; manter opção de reduzir flashes. Garantir contraste e foco de teclado.
- Não mostrar todos os comandos/tutoriais o tempo todo: a ajuda detalhada fica em um painel dedicado. A interface principal deve respirar.
- Preservar layout landscape e responsividade touch de iPhone/Safari.

## Referências de design que devem orientar as decisões

- Gradius Options: pods energéticos orbitais, auto-fire e escolhas iteradas em playtests; cuidado para não desenhar as escoltas como objetos materiais se elas não tiverem colisão física.
- SHMUP level design: organizar ondas como sequência de padrões e puzzles, alternando apresentação, variação, clímax e respiro, em vez de despejar inimigos aleatoriamente.
- SBGames 2013: relação entre habilidade e dificuldade em shoot’em ups; usar telemetria de sobrevivência/tempo de vida/impactos para avaliar densidade.
- Pesquisa CHI PLAY 2023 sobre checkpoints: checkpoints ajudam progresso sem dispensar prática/skill; posicioná-los como marcos seguros.
- Parallax 2D: camadas distantes deslocam-se mais devagar que as próximas para simular profundidade.
- NASA/Cassini: Titã tem névoa hidrocarboneto alaranjada e camada superior azulada.

Referências completas e links estão na especificação de design.

## Estrutura de execução em fases

1. Fundação: branch, invariantes, mapa técnico, testes baseline.
2. Escoltas elementais: módulo independente, testes unitários e integração.
3. Asteroides físicos: módulo/rotina de impulso e classes de massa, com testes de colisão e saída dos limites.
4. Checkpoints: módulo versionado e testes de save/restore/anti-duplicação.
5. Densidade de rota: ondas, formações, limites de entidades e testes de smoke.
6. Arte: plates/camadas, parallax por progresso de rota, fallback.
7. Menus: layout, identidade visual e motion com acessibilidade.
8. Polimento: balanceamento, telemetria, suíte integral, Pages preview e playtest humano em iPhone Safari landscape.

Cada fase deve terminar com código testado, registro de alterações e decisão explícita de prosseguir. Um plano aprovado não autoriza pular os gates de teste.

## Critérios de conclusão

A fase só está pronta quando:
- escoltas funcionam com 2 danos cada e absorção total de 4 impactos;
- asteroides empurram, podem ser destruídos ou desviados e revelam recompensas;
- checkpoints restauram sem duplicar itens nem pular o chefe;
- densidade é maior sem tornar a tela ilegível nem exceder limites de performance;
- a transição Terra → Titã tem camadas/interpolação coerentes;
- menus são mais convidativos e acessíveis em mobile;
- todos os testes passam;
- preview deployment está confirmado;
- o usuário testou no Safari do iPhone em landscape e aprovou expressamente antes de qualquer merge.

**Saída obrigatória de cada fase:** resumo de arquivos, decisões, testes executados (com número real), CI, link de preview quando houver, o que falta e qual risco permanece.