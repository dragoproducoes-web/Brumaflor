# BRUMAFLOR 6.3 — RELATÓRIO TÉCNICO REVISADO

**Base de código:** pacote original `BRUMAFLOR_ETAPA_6_2.zip`
**Data da auditoria/implementação:** 7 de dezembro de 2026
**Tecnologia:** JavaScript ES modules, Canvas 2D, HTML/CSS, `localStorage`
**Estado:** implementação substancial sobre a estrutura original; validação automatizada concluída; playtest visual/humano pendente.

## 1. Correção de escopo e método

A versão 6.3 anteriormente entregue não demonstrava o cumprimento do prompt-mestre. A revisão atual não toma os relatórios anteriores como prova. O ZIP original 6.2 foi aberto e usado como referência de comparação. Há uma divergência documental que precisa ficar explícita: o relatório anterior da 6.2 dizia “43 arquivos de teste aprovados”, mas o ZIP contém 64 arquivos `test-*.mjs` e o script `TESTAR_BRUMAFLOR.sh` executa os 64. O script foi executado no commit-base original e os 64 passaram. O relatório anterior foi usado como pista, não como fonte de verdade; cada conclusão abaixo foi confrontada com o código e os assets.

A estrutura original foi preservada: motor Canvas, módulos ES, arquivos e assets existentes, salas, biomas, armas, inimigos e testes. Foram adicionados módulos pequenos onde havia responsabilidades separáveis. Não foi introduzido framework, bundler ou dependência externa.

## 2. Auditoria da 6.2 — matriz de sistemas

| Sistema | Arquivo/módulo real na base | Comportamento confirmado na 6.2 | Lacuna confirmada | Alteração implementada na 6.3 revisada |
|---|---|---|---|---|
| Arquitetura e loop | `index.html`, `src/main.js`, `src/config.js` | Aplicação web Canvas; `requestAnimationFrame`; estado de jogo centralizado | Responsabilidades de mapa, IA e menu estavam acopladas ao loop | Mantida arquitetura; responsabilidades separadas em `map-data.js`, `enemy-ai.js`, `navigation.js`, `pause-menu.js`, `collision-profiles.js` e `weapons.js` |
| Renderização | `src/renderer.js` | Canvas 2D; cenários e entidades desenhados a partir de coordenadas do mundo | A versão anterior solicitava imagens V5 de inimigos que não existem no pacote; linhas de debug precisavam de controle explícito | Carrega os assets realmente existentes; 4 spritesheets V4 com 4 frames e SVGs V2 para os demais; F3 ativa/desativa debug, desligado por padrão |
| Física do jogador | `src/player.js`, `src/config.js`, `src/world.js` | Aceleração, gravidade, pulo, pulo duplo/triplo, dash, colisões com geometria do mundo | Geometrias não tinham classificação explícita por canal de colisão | Perfis explícitos para estrutura sólida, plataforma sólida, unidirecional, semissólida, bloqueador de projétil, decorativo e coluna atravessável; canais separados preservam as colisões horizontais |
| Biomas e salas | `src/world.js` | 10 salas públicas correspondentes aos biomas, arena final separada; 30 conexões/portas | Estado de mapa e estado estrutural do bioma eram confundíveis | `isBiome`, `discovered`, `visited` e `isFinalArena` separados; arena final oculta até descoberta da porta |
| Portas e conexões | `src/world.js`, `src/main.js`, `src/door-transition.js` | Portas pareadas, transição com fade, mudança de sala | Descoberta e conclusão de portas não eram estados independentes confiáveis | Estado por conexão/link; descoberta não implica conclusão; travessia conclui somente o par correspondente |
| Exploração e segredos | `src/world.js`, `src/save.js`, `src/main.js` | Pickups, paredes destrutíveis, habilidades e recompensas existentes | Não havia fonte estruturada única que distinguisse segredo descoberto de resolvido | 14 registros estáveis com bioma, condição de descoberta, condição de conclusão, recompensa e persistência; descoberta salva no instante da revelação |
| Puzzles e relés | `src/world.js`, `src/main.js`, `src/progression.js` | 10 puzzles distribuídos, dispositivos e relés existentes | Dicas precisavam de bloqueio por combate e persistência de nível | Três níveis de dica, só em pausa, liberados quando não há inimigos vivos no bioma/sala atual; nível salvo |
| Inimigos e combate | `src/combat.js`, `src/world.js` | 183 inimigos na construção atual; patrulhas, tiros preditivos, ataques e chefes | IA sem taxonomia unificada de seis arquétipos e estados; perseguição por coordenadas não resolvia todos os desníveis | 6 arquétipos efetivos e 8 estados; percepção com tempo de reação, memória de última posição por até 1,9 s, busca e retorno; atordoamento real por dash/pisada; papéis de flanqueador/defensor testados |
| Navegação de plataformas | `src/combat.js`, `src/world.js` | Inimigos terrestres se moviam em faixas locais | Não havia grafo com limites balísticos nem execução de salto planejado | Grafo dirigido com caminhada, quedas e saltos; validação balística da caixa do inimigo contra obstáculos; custo de rota pondera risco; cache persiste entre quadros e invalida em mudança de geometria/portas; salto executado apenas por inimigos com `canJump` |
| Chefes e acesso final | `src/world.js`, `src/combat.js`, `src/save.js` | 3 chefes, arena final separada, acesso por habilidades | Ícones e descoberta precisavam de estados independentes da derrota | Ícones distintos ◆/✦/◇; descoberta de chefe salva separadamente da derrota; requisito final preservado |
| Armas e munição | `src/player.js`, `src/combat.js` | Seis armas, seis padrões de projétil, munições finitas/infinita para rifle | Valores espalhados dificultavam auditoria comparativa | Perfis centralizados em `src/weapons.js`; disparo real consome os mesmos perfis usados no cálculo de DPS |
| Bomba/EMP | 6.2 não tinha o pulso EMP definido no prompt como mecânica própria | — | Mecânica ausente como sistema integrado | 2 cargas iniciais, máximo 4; alvos capturados no instante, mesma sala e viewport; comuns eliminados; chefes normais 50% HP máximo; chefe final 30%, nunca abaixo de 1 HP |
| Granadas | 6.2 não tinha granada física independente integrada | — | Mecânica ausente | Granadas independentes, estoque máximo 5, trajetória balística, quique/colisão, fusível, dano radial com atenuação e linha de visão, sem dano próprio |
| Pausa e informação | `src/main.js`, `index.html` | Simulação já possuía estado de pausa; HUD básico | Não havia hierarquia suficiente nem centralização de registros, inventário e dicas | Menu raiz e submenus; congelamento do update; mapa, inventário, bioma, segredos, dicas, controles, configurações e confirmação de saída |
| Entrada e controles | `src/input.js`, `src/main.js`, `index.html` | Teclado, mira, mouse e controles táteis existentes | Remapeamento incompleto e rota de emergência podia ser perdida; captura podia sobreviver a perda de foco | 25 ações remapeáveis por teclado; mouse 0–4; conflitos impedidos; Escape de emergência reservado; repetição automática de keydown não navega várias páginas nem alterna o mapa; `pointercancel` libera todos os botões; foco perdido cancela captura, limpa edges pendentes e entradas; se a pausa já estiver aberta, o submenu atual é preservado |
| Persistência | `src/save.js` | Save schema 7 na 6.2 | Sem estado completo de segredos, portas, descoberta de chefes, explosivos e dicas | Schema 10; migração de save antigo sem conceder conclusão falsa; estados de porta, sala, chefe, segredo, dicas e estoque persistidos |
| QA | `TESTAR_BRUMAFLOR.sh`, `test-*.mjs` | O relatório dizia 43; a inspeção do ZIP encontrou 64 arquivos executados pelo script | Cobertura antiga não protegia os novos contratos; alguns testes verificavam detalhes internos | 99 arquivos executados; 35 a mais que o baseline efetivo; testes de comportamento novos e asserts legados atualizados |

## 3. O que foi implementado e testado automaticamente

### Mapa e progressão

- Nova campanha apresenta o hub como sala conhecida; demais biomas aparecem como marcadores anônimos, sem nome ou planta baixa. A arena final fica escondida até a descoberta da porta.
- Descoberta, visita, acessibilidade, bloqueio e conclusão de conexão são estados diferentes.
- A posição do jogador aparece na planta da sala visitada. A legenda explica cores/formas e os símbolos de chefes, arena final, porta final, selo e passagem concluída.
- Os 14 segredos têm IDs estáveis. O catálogo registra `biome`, `room`, `discoveryCondition`, `completionCondition`, `reward`, `discovered` e `completed`.
- Revelar um segredo não o conclui. A conclusão ocorre na coleta do pickup.
- O selo de 100% só aparece quando o catálogo do bioma tem pelo menos um segredo e todos foram coletados. Biomas sem segredos não ganham selo vacuamente.
- A descoberta de um item atrás de parede destrutível é salva no mesmo ciclo de atualização; fechar o jogo antes de coletar não o torna oculto novamente.

### Pausa e dicas

- Menu em submenus com retorno; ESC volta um nível e, na raiz, retoma o jogo.
- A atualização do mundo não roda enquanto o estado de pausa está ativo.
- Inventário mostra as seis armas, munição, HP, energia, vidas, continues, habilidades, EMP e granadas.
- Progresso do bioma mostra objetivo, relés, segredos, inimigos restantes, puzzles, chefes descobertos e passagens conhecidas.
- Dicas são exibidas somente no menu de pausa. Nenhuma solução parcial é mostrada enquanto existir inimigo vivo na região atual. Após liberar, há três níveis graduais.

### Colisão, navegação e IA

- Perfis de colisão com canais independentes: estrutura sólida, plataforma sólida, plataforma unidirecional, plataforma semissólida, bloqueador de projétil, decorativo e coluna atravessável.
- Plataformas semissólidas sustentam o pouso por cima e permitem atravessamento ascendente; não bloqueiam projéteis.
- Colunas finas verticais não bloqueiam jogador, inimigos, projéteis ou linha de visão. Plataformas e barreiras horizontais permanecem bloqueadoras conforme sua classe.
- O grafo inclui plataformas de suporte e plataformas móveis disponíveis; arestas dirigidas de caminhada, queda e salto. A trajetória é amostrada como parábola considerando dimensões do corpo, impulso, gravidade, velocidade e obstáculos sólidos.
- O caminho é escolhido por custo de distância e risco. O cache é reutilizado entre quadros e invalidado quando a assinatura das passagens/colisões muda.
- Inimigos terrestres com capacidade declarada de salto executam o salto planejado; os sem essa capacidade não recebem arestas de salto. O ponto de pouso é alinhado à plataforma de destino.
- Arquétipos: patrulheiro, perseguidor, atirador, flanqueador, defensor e voador. Estados: patrulha, suspeita, perseguição, ataque, reposicionamento, recuo, retorno e atordoamento.
- Flanqueador muda de lado e busca posição lateral; defensor protege o raio de guarda e retorna à zona quando o jogador se afasta. Voador mantém navegação própria. Estado de atordoamento interrompe perseguição/ataque; dash e pisada aplicam duração de stun definida no combate.

### Arte, armas e explosivos

- Os quatro spritesheets V4 existentes têm 1536×256 px, quatro frames de 384×256 px. São usados para crawler, stalker, skitter e burrower. Os demais inimigos e chefes usam os SVGs já presentes no pacote.
- O renderer não solicita mais `assets/art_v5/enemies/`, que é apenas um slot vazio de produção futura. Não redesenha os spritesheets existentes. Debug/hitboxes ficam desligados e podem ser alternados por F3.
- Perfis das seis armas estão centralizados; valores completos no arquivo de balanceamento.
- EMP: 2 cargas iniciais, máximo 4. Comuns presentes na viewport e sala no instante da ativação são eliminados; inimigos que entram depois e inimigos de outras salas não são incluídos. Chefe normal recebe 50% da vida máxima; chefe final recebe 30% e permanece com ao menos 1 HP. Alvo é processado uma única vez por pulso. `invulnerable`, `phaseInvulnerable`, `inv > 0` ou a inclusão da fase em `empImmunePhases` protegem o alvo; uma fase só é imune quando declarada, não apenas por ter número de fase.
- Granada: estoque inicial 0, máximo 5; velocidade inicial, gravidade, fusível, raio e dano documentados; colisão com paredes e plataformas sólidas nos dois sentidos, plataformas unidirecionais apenas por cima e colunas atravessáveis; atenuação radial e linha de visão; dano próprio desligado; sem atingir outras salas.
- Um SVG próprio de granada de pulso foi adicionado em `assets/art_v6/explosives/pulse_grenade.svg`; efeitos visuais e áudio específicos são usados. O núcleo EMP no personagem tem dissipação curta e opção de reduzir flashes.

## 4. Mudanças quantitativas registradas

- Save: schema 7 → schema 10.
- Segredos estruturados: 14 registros, agrupados por bioma.
- Mapa: 10 biomas públicos + 1 arena final separada; 30 portas/conexões.
- Construção de mundo confirmada em teste: 183 inimigos, 120 itens, 301 plataformas, 10 puzzles, 3 chefes.
- EMP: 2 cargas iniciais; máximo 4.
- Granadas: 0 iniciais; máximo 5.
- Armas: apenas o dano do míssil teleguiado foi alterado: 4 → 6 por projétil. Cadência, velocidade e vida do projétil foram mantidas.

## 5. Implementado, mas não validado em sessão visual

- O Canvas renderer, HUD, mapa, pausa, sprites, animações, efeitos EMP e granada são testados programaticamente e/ou por testes de integração em Node, mas não foram inspecionados em uma sessão real de navegador nesta execução.
- O smoke test do servidor HTTP local responde 200 para `index.html`; isso confirma que o servidor e o arquivo raiz estão disponíveis, não que a experiência visual esteja correta.
- A tentativa de Chromium headless com servidor local excedeu 120 segundos e não produziu captura válida; a navegação via Playwright também havia retornado `net::ERR_BLOCKED_BY_ADMINISTRATOR`. Não foi possível controlar o jogo com mouse/teclado no navegador.

## 6. Parcialmente implementado / limites conhecidos

1. **Grafo de navegação:** cobre plataformas de suporte, plataformas móveis, caminhada, quedas e saltos balísticos. Não há arestas para escadas/rampas porque a geometria atual não contém essas estruturas. Inimigos não recebem capacidade de dash; por isso o grafo não cria rotas de dash.
2. **IA:** os seis arquétipos e estados são reais e observáveis, mas a navegação global continua limitada ao grafo de plataformas da sala atual. Não é um sistema de squad multiagente ou planejamento de caminho entre salas.
3. **Spritesheets:** quatro inimigos têm folha raster animada de quatro frames; os demais usam SVG existente. Não foram criadas folhas novas nem animações raster ausentes.
4. **Tutorial de explosivos:** granadas aparecem em pontos de progressão, incluindo uma oportunidade segura no hub; EMP começa com duas cargas e suas regras são explicadas na pausa. Não foi criada uma sequência tutorial obrigatória roteirizada para a primeira utilização.
5. **Geometria V5:** 95 slots permanecem apenas descritos no manifesto `assets/art_v5/manifest.json` e em diretórios `.gitkeep`; não são 95 artes raster entregues. O renderer só tenta carregar uma imagem V5 quando o manifesto a marca `ready`; nos demais casos mantém a arte V4/V2 existente e evita requisições 404.
6. **Fotossensibilidade:** há opção de reduzir flashes do EMP, mas não foi feita medição luminância/frequência/tamanho nem teste formal de fotossensibilidade. Não se declara conformidade com XAG 118.

## 7. Não implementado e motivo

- **Reiniciar sala no menu de pausa:** não havia uma operação segura e existente na 6.2. O prompt condiciona a opção a já existir e ser segura; inventá-la alteraria progressão/save/vidas fora do escopo seguro.
- **Reformulação ampla dos biomas e geração de artes ambientais V5:** explicitamente fora desta etapa. Os assets da 6.2 foram preservados; somente o SVG necessário à granada foi adicionado.
- **Playtest visual humano:** não realizado pela limitação de navegação Chromium descrita acima.

## 8. Testes e verificações executados

- Suíte baseline do ZIP 6.2: 64 arquivos encontrados pelo próprio `TESTAR_BRUMAFLOR.sh`; execução no commit-base original: 64/64 aprovados. O relatório anterior de 6.2 informava 43, mas não corresponde à quantidade presente no ZIP.
- Suíte final revisada: 99 arquivos, todos aprovados na pasta de trabalho e novamente na extração limpa do ZIP final. O pacote final foi extraído em diretório separado e `./TESTAR_BRUMAFLOR.sh` aprovou 99/99 nessa cópia.
- Crescimento efetivo da suíte: +35 arquivos em relação ao baseline de 64.
- Sintaxe: `node --check` em 19 módulos `src/*.js` e 99 testes `test-*.mjs`; aprovada também na cópia extraída do ZIP final.
- Higiene do diff: `git diff --check`; executada antes do ZIP.
- Pacote: `unzip -t` sem erros na entrega final; cópia extraída reexecutou 99/99 testes.
- Servidor: `python3 -m http.server` e requisição local `HTTP 200` para `index.html` da cópia extraída final.
- Playwright/Chromium: tentativa bloqueada (`ERR_BLOCKED_BY_ADMINISTRATOR`) e Chromium headless excedeu 120 s; não se declara playtest visual.

## 9. Fundamentação de arquitetura, navegação e acessibilidade

As referências abaixo orientam decisões de arquitetura e UX; não são prova empírica de que a implementação atual já produz uma experiência acessível ou divertida.

- **Navegação Metroidvania:** Hoek e Zagal propõem separar navegação em destino, roteamento e execução. Isso sustenta separar o marcador/objetivo do mapa, a escolha do grafo e a execução física do inimigo: [DiGRA 2025](https://dl.digra.org/index.php/dl/article/view/2448).
- **Pathfinding por grafo:** a documentação Apple GameplayKit modela o espaço navegável como nós e conexões; o trabalho de Wicaksana, Herumurti e Kuswardayan (EECSI 2025) trata especificamente de grafo de plataformas, velocidade, gravidade e obstáculos em jogos 2D: [Apple GameplayKit](https://developer.apple.com/library/archive/documentation/General/Conceptual/GameplayKit_Guide/Pathfinding.html) · [IEEE 2025](https://doi.org/10.1109/EECSI67060.2025.11290481).
- **Remapeamento de entrada:** a XAG 107 recomenda navegação digital e remapeamento de controles; a implementação adota teclado completo, mira em oito direções e mouse opcional: [Microsoft XAG 107](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/107).
- **Hierarquia e contexto de UI:** XAG 112 e XAG 114 destacam navegação consistente, retorno previsível e contexto claro de cada tela; isso fundamenta a pausa hierárquica, os títulos dos submenus e o retorno por ESC: [XAG 112](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/112) · [XAG 114](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/114).
- **Movimento e fotossensibilidade:** XAG 117 orienta a permitir controle de movimento/elementos visuais; XAG 118 recomenda evitar estímulos potencialmente adversos e testar o jogo inteiro. A redução de flashes do EMP é uma mitigação localizada, não uma validação de conformidade: [XAG 117](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/117) · [XAG 118](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/118).

## 10. Revisão e limitações de processo

Foi feita uma segunda leitura técnica dos módulos alterados e dos testes de integração. A revisão foi self-review: não havia ferramenta de subagentes/revisor independente disponível nesta sessão. Isso é menos forte do que uma revisão por outra pessoa/modelo e está registrado em vez de ser apresentado como revisão independente.

## 11. Roteiro de playtest necessário

1. Iniciar campanha nova e confirmar que o mapa não revela nomes/planta dos nove biomas ainda desconhecidos.
2. Jogar somente com teclado, incluindo mira em oito direções, pulo encadeado, dash, interação, mapa, EMP e granada.
3. Remapear teclado e botões de mouse; testar conflitos, cancelamento, ESC reservado e perda de foco.
4. Abrir cada submenu, navegar por teclado/mouse, voltar com ESC e confirmar que inimigos/projéteis/timers congelam.
5. Descobrir portas em salas com mais de uma conexão e confirmar que só a travessia correta fica concluída.
6. Destruir paredes secretas; deixar recompensa sem coletar; recarregar e confirmar que continua revelada e pendente.
7. Coletar segredos um a um; confirmar contagem e selo somente depois da última coleta do bioma.
8. Testar acesso ao chefe e à arena final; conferir símbolos distintos e persistência da descoberta.
9. Atravessar colunas finas, plataformas horizontais, plataformas unidirecionais e barreiras com jogador, inimigos e projéteis.
10. Observar patrulheiro, perseguidor, atirador, flanqueador, defensor e voador em situações com/sem linha de visão e desníveis.
11. Verificar legibilidade dos quatro spritesheets raster e SVGs restantes em movimento, ataque, dano e morte; confirmar debug F3 apenas quando solicitado.
12. Testar granadas no chão, em plataforma, diante de parede e perto de inimigos; confirmar fusível, quique, raio e linha de visão.
13. Usar EMP em sala com inimigos comuns, chefe normal e chefe final; confirmar snapshot da tela, consumo de carga e limites de dano.
14. Fechar/reabrir jogo e confirmar todo o save, estoques, portas, segredos e dicas.

**Conclusão:** há implementação real e testada automaticamente dos principais sistemas descritos no prompt. A entrega ainda não é homologação final: a sessão visual/jogável é a pendência principal, além dos limites de navegação/tutorial/arte V5 explicitados acima.
