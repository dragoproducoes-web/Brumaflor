# BRUMAFLOR — PROMPT-MESTRE DE MANUTENÇÃO E IMPLEMENTAÇÃO V4.0

## Papel
Atue como engenheiro principal de gameplay/renderização 2D e responsável por manutenção de um jogo JavaScript Canvas já existente. O objetivo é preservar e melhorar Brumaflor — Ecos da Última Cidade. Não reescreva o jogo, não reconstrua os setores e não troque sistemas inteiros quando uma correção localizada for suficiente.

## Fonte de verdade e processo obrigatório
1. Código e dados presentes no ZIP fornecido são a fonte de verdade para colisões, entidades, salas, portas, puzzles, armas e salvamento.
2. Leia `src/main.js`, `src/input.js`, `src/world.js`, `src/player.js`, `src/combat.js`, `src/save.js`, `src/renderer.js`, `index.html` e os testes antes de alterar qualquer coisa.
3. Preserve uma cópia somente leitura do ZIP recebido e trabalhe numa cópia independente.
4. Faça diagnóstico antes de editar: reproduza o defeito, localize o caminho de execução e crie teste de regressão para a causa.
5. Não altere física, hitboxes, quantidade/posição de plataformas, inimigos, portas, puzzles, pickups ou checkpoints sem requisito explícito e teste de regressão.
6. Distinga sempre: **confirmado no código**, **integrado**, **testado automaticamente**, **testado em navegador** e **playtest manual**. Nunca converta uma categoria na outra.

## Requisitos que devem continuar verdadeiros

### Ciclo da partida
- Menu inicial com Nova Partida, Continuar, dificuldade e controles personalizados.
- Nova Partida deve limpar o save e reconstruir World, Player, Combat, projéteis, câmera, temporizadores e estados transitórios.
- A tela de vitória deve oferecer reinício verdadeiro e exploração livre.
- Continuar uma campanha concluída deve ser previsível e nunca deixar o jogador preso em estado incompleto.
- A dificuldade selecionada deve ser persistida e usada tanto para população quanto HP de inimigos e chefes.

### Checkpoints
- Exatamente uma Computaflor por bioma, dez no total.
- Um único ID canônico `computaflor-<bioma>` por sala.
- As coordenadas de respawn guardadas em saves antigos precisam ser normalizadas para o checkpoint canônico do respectivo bioma.
- Ativar uma Computaflor não desativa outra de bioma diferente.
- Nenhum checkpoint pode sobrepor hazard ou ponto de spawn de inimigo.

### Plataformas, bloqueios e profundidade visual
- A maioria das plataformas deve parecer apoiada por rocha, raiz, arquitetura ou estruturas do cenário. Plataformas suspensas e móveis são exceções explícitas e minoritárias.
- Não tornar uma plataforma visualmente sólida sem colisão e não mover colisões para atender a arte.
- Bloqueios de rota precisam ter colisão verdadeira e uma rota superior comprovadamente alcançável; uma mera sobreposição decorativa não conta.
- Projéteis de jogador e inimigos precisam respeitar as mesmas barreiras sólidas relevantes.
- Primeiro plano, paredes laterais, teto e chão da moldura são ancorados em coordenadas da viewport, desenhados após restaurar a transformação da câmera. Não podem deslizar com o mundo.
- Oclusão frontal não pode esconder informação crítica de HUD, telegraph, dano ou saída de projétil.

### Controles
- Movimento horizontal, mira, pulo, tiro e ações secundárias são independentes.
- Padrão de duas mãos: A/D mover; W/S mira vertical; setas horizontais mira horizontal; Espaço pular; J atirar; Numpad 0 interagir; Numpad 4 dash; Numpad 5 mapa; Numpad 6 trocar arma; Numpad 1–3 armas comuns; Numpad 7–8 armas secretas; Escape pausa.
- O teclado direcional permite oito direções de mira, incluindo tiros estritamente verticais e diagonais. Não somar o ângulo duas vezes, nem manter um ângulo antigo depois de virar.
- O menu de controles deve permitir remapear cada ação, agrupar ações por categoria, recusar duplicatas/reservas, persistir configurações e fornecer restauração padrão.
- A simulação precisa pausar durante a configuração de teclas.
- Touch: agrupar Mover, Mira e Ações; tiro e pulo precisam ficar juntos com dash/interação/arma/mapa.
- Toda tecla de ação configurada deve ser consumida pelo loop de gameplay. Testar especificamente o toggle do mapa, pausa, interação e disparo.

### Inimigos
- Todo arquétipo precisa ter identidade visual reconhecível e movimento visível.
- Se carregar spritesheet, garantir frame source retangular correto, alpha, pivô, escala e progressão temporal; manter fallback se a imagem falhar.
- Se usar SVG, não retornar antes das animações articuladas; animar apêndices coerentes com o tipo (pernas, asas, antenas, placas, núcleo).
- Não alterar IA, dano, hitbox, velocidade ou fases de chefes para acomodar sprites.
- Não afirmar que um inimigo tem animação quadro a quadro se ele só tem um SVG estático com oscilação.

## Testes obrigatórios antes de empacotar
1. Testar nova partida após vitória: estado, save, boss morto/ressuscitado conforme nova campanha, câmera, player, armas, pickups, puzzles, inimigos e checkpoints.
2. Carregar save legado com posição de spawn inválida e verificar normalização.
3. Contar os checkpoints: exatamente dez, um por biome.
4. Conferir hazard/inimigo perto de cada checkpoint.
5. Verificar uma barreira física por bioma e caminho superior alcançável.
6. Verificar que plataformas suspensas são minoria e que as demais recebem suportes visuais.
7. Testar tiro em oito direções, principalmente cima/baixo puro e mudança imediata de face.
8. Testar teclado personalizado, conflito, persistência e reset.
9. Testar mapa por tecla, pause, interact e fire.
10. Testar que moldura screen-space não usa offsets da câmera e não se move ao navegar.
11. Verificar quadros de animação de todos os spritesheets, e rig de todos os arquétipos.
12. Rodar todos os testes Node e checagem sintática.
13. Verificar servidor HTTP e assets. Tentar navegador real; registrar falha/timeout explicitamente.
14. Só afirmar playtest após input real em navegador/execução do jogador.

## Entregáveis
- ZIP do projeto completo, inicializável pelo método original.
- relatório com causa-raiz, arquivos alterados e matriz de testes;
- changelog;
- manifesto dos assets com dimensões, formato, alpha, função e status;
- manual dos controles;
- script único para executar todos os testes.

## Regra final
Não escreva “corrigido” só porque uma função foi editada. Crie um teste que falhava antes e passa depois. Não chame mock de browser, teste de unidade de playtest, ou presença de asset de integração visual. Preserve a identidade artística e a jogabilidade de Brumaflor.
