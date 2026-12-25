# BRUMAFLOR — CHANGELOG 6.2

**Base:** Etapa 6.1.  
**Natureza:** revisão de combate, leitura de personagem, transições, progressão e distribuição de encontros.  
**Persistência:** versão de save incrementada para `7`; saves anteriores continuam legíveis e são carregados pelos caminhos de migração já existentes.

## 1. Personagem, arma e mira

- O bloco azul usado como placeholder visual foi removido.
- A arma passou a ser desenhada como uma camada articulada, com braço, manga, antebraço, empunhadura, corpo, cano, mira e detalhes metálicos.
- Perfis visuais diferenciam rifle, dispersor, foguete, lançador de espinhos, arco de fase e míssil.
- A camada da arma gira ao redor do ponto de empunhadura, e o cálculo do bocal do disparo permanece alinhado com essa posição.
- A mira pelo teclado mantém oito direções: cima, baixo, esquerda, direita e as quatro diagonais. Os atalhos diagonais padrão são Q, E, Z e C; combinações de direções também são possíveis.
- A mira analógica do mouse continua independente e aceita 360 graus; a troca mouse/teclado continua sendo determinada pela última fonte de mira/disparo.
- O dash continua seguindo a direção de movimento, não a direção da mira.

## 2. Portas e segurança de entrada

- A duração global da transição foi ampliada para 1,18 s.
- O personagem se aproxima do centro da passagem, reduz escala, inclina o corpo e desaparece gradualmente antes da troca de sala.
- A porta recebe um pulso luminoso transitório e partículas que convergem para a abertura durante a entrada.
- A troca de sala acontece uma única vez, no trecho central da animação.
- As faixas de dano são recortadas contra as zonas de segurança de todas as portas. A inspeção automatizada confirma que nenhum hazard atravessa a área de aproximação/interação.
- As portas continuam sendo arquitetura visual e não recebem hitboxes de colisão próprias.

## 3. HUD e informação de combate

O HUD de jogo apresenta novamente:

- HP;
- energia;
- número de vidas;
- continues;
- arma selecionada;
- munição da arma selecionada (infinito para o rifle).

Objetivos, pistas narrativas e instruções extensas permanecem fora da área de ação principal, no menu de pausa.

## 4. Relés e progressão de exploração

- Cada bioma continua contendo quatro dispositivos de relé/puzzle.
- Os dispositivos ficam em níveis variados, apoiados por plataformas existentes ou pequenas prateleiras seguras dedicadas.
- A distribuição é validada quanto à altura, separação horizontal, apoio físico e distância de zonas de dano.

## 5. IA e distribuição de inimigos

- Os encontros permanecem distribuídos ao longo dos dez biomas públicos e de diversas alturas de plataforma.
- Inimigos terrestres respeitam limites de patrulha, viram antes de cair e reagem a barreiras, portões e paredes destrutíveis.
- Inimigos voadores flanqueiam e alternam seu lado de aproximação.
- Atiradores mantêm distância de combate, antecipam o deslocamento do jogador e só disparam quando há linha de visão.
- A IA agora registra por até 1,9 s a última posição em que viu o jogador e pode procurar esse ponto depois que a linha de visão é interrompida. Ela não recebe informação perfeita da posição atual do jogador através de obstáculos.
- Burrowers, bursters, stalkers, sentinels e wardens mantêm padrões táticos próprios.

## 6. Chefes e rota da Câmara Final

- Os três chefes usam corpos lógicos de 220×230 px, cinco vezes a dimensão comum de 44×46 px.
- No modo normal, HP máximo: Colosso da Forja 150; Sentinela do Sinal 180; Voz Sem Rosto 300. As escalas easy/hard continuam aplicadas.
- A Câmara Final foi separada numa arena secreta própria (`sanctum`).
- Na Câmara do Núcleo, a aproximação final parte da plataforma inferior em x=4400, y=420. A porta fica numa plataforma elevada em x=4640, y=180, com vão horizontal e desnível suficientes para combinar dash e salto triplo.
- A plataforma e a porta final exigem as duas habilidades: `tripleJump` e `dash`. Uma plataforma normal não se sobrepõe ao ponto de aterrissagem para contornar o requisito.
- A porta final está centralizada em x=4690 e conduz à arena `sanctum`; o retorno continua disponível após a transição.

## 7. Três vidas extras secretas

Existem exatamente três vidas extras fixas:

1. **Hub:** atrás da parede destrutível `secret-hub-life-wall`.
2. **Canopy:** atrás da parede destrutível `secret-canopy-4180`.
3. **Vault:** escondida na rota elevada, revelada nas proximidades apenas após obter dash e salto triplo.

Drops aleatórios de sequência de mortes não criam vidas extras adicionais. A vida máxima persistida continua limitada a nove.

## 8. Arquivos alterados nesta etapa

- `index.html`
- `src/save.js`
- `src/renderer.js`
- `src/door-transition.js`
- `src/main.js`
- `src/world.js`
- `src/combat.js`
- `test-bosses-final-access.mjs`
- `test-door-integration.mjs`
- `test-door-transition-fade.mjs`
- `test-enemy-ai-distribution.mjs`
- novos testes: `test-door-entry-animation.mjs`, `test-door-hazard-clearance.mjs`, `test-weapon-articulation.mjs`
- documentação 6.2 adicionada à raiz do projeto.

## 9. Testes

`./TESTAR_BRUMAFLOR.sh` executa **43 arquivos de teste**, todos aprovados nesta versão. A bateria cobre controles, mira, arma, dash, colisões, portas, ausência de hazards nas entradas, HUD, IA, distribuição de inimigos, relés, vidas, chefes, arena final, persistência e renderização automatizada.

A aprovação dos testes não substitui playtest humano prolongado. O teste Chromium headless desta sessão excedeu o limite de execução e não produziu screenshot utilizável; portanto, não declaro inspeção visual manual concluída.

## 10. Preservação

- Os fundos e assets de bioma herdados da 6.1 foram preservados.
- O manifesto de assets existente não foi alterado.
- Não foram gerados assets ambientais novos nesta etapa.
- A arte das armas é uma camada Canvas procedural integrada ao renderer, não um novo arquivo de spritesheet.
