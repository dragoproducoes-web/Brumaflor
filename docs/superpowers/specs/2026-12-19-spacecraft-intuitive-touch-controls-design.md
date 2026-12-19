# Design — Controles intuitivos da nave por dois polegares

## Intenção
Aproximar a Travessia Vetorial da linguagem de toque da primeira fase, reduzindo os botões de movimento e combate sem alterar a simulação da nave. O jogador deve conseguir pilotar, disparar e executar ações com dois polegares, sem precisar mirar em pequenos botões.

## Estado atual observado
- A página espacial usa quatro botões direcionais no canto inferior esquerdo e seis botões de ação no direito.
- A engine já aceita movimento analógico por `moveX/moveY`, foco mantido, disparo mantido, troca de arma por evento e dash cardinal por `boost/boostDirection`.
- O dash já consome 18 de Energia Vetorial, tem cooldown de 0,82 s, concede 0,34 s de invulnerabilidade e percorre 112 unidades com colisão varrida. Esses valores e essa lógica não serão modificados.
- O perfil de teclado `ship-topdown` já mapeia WASD, J, K, Shift, B, G e L; ele deve continuar funcionando.

## Abordagens consideradas
1. **Duas zonas gestuais invisíveis (escolhida):** zona esquerda analógica com gesto de duplo flick cardinal para dash; zona direita com arrasto para disparo, gesto de foco e toque duplo para trocar arma. Bomba/EMP e Ruptura Vetorial permanecem em dois botões compactos.
2. **Joystick mais grade de botões:** mantém vários botões à direita. É mais explícito, mas conserva a sobrecarga que queremos reduzir.
3. **Direcional digital com gestos no lado direito:** mais simples de aprender para quem prefere D-pad, mas se afasta da linguagem analógica e do manejo da primeira fase.

## Comportamento proposto

### Polegar esquerdo — pilotagem e dash
- Uma zona invisível ocupa a metade esquerda da área de jogo.
- O ponto inicial do toque vira a origem do joystick; arrastar controla a nave analogicamente em qualquer direção, inclusive diagonais.
- Soltar após um flick cardinal (deslocamento mínimo de 42 CSS px e eixo dominante pelo menos 1,2× o eixo secundário) registra a direção.
- Dois flicks cardinais na mesma direção dentro de 280 ms disparam exatamente um dash nessa direção. Um flick isolado apenas pilota a nave; flicks em direções diferentes não combinam.
- A ativação ocorre uma única vez no segundo flick. O dash continua sujeito aos limites de campo, energia e cooldown já existentes.
- O dash nunca é acionado pelo polegar direito.

### Polegar direito — combate e precisão
- Arrastar para baixo pelo menos 28 CSS px inicia disparo contínuo até o dedo ser levantado ou cancelado.
- Arrastar para cima pelo menos 32 CSS px ativa foco enquanto o gesto permanece nessa direção. Se o disparo já tiver sido iniciado no mesmo contato, ele continua ativo enquanto o foco é aplicado.
- Dois toques curtos e estacionários (cada um com menos de 320 ms e movimento inferior a 18 px), separados por no máximo 330 ms e próximos entre si, trocam para a próxima arma desbloqueada uma única vez.
- Toque isolado não dispara nem troca arma. Arrastos invalidam a candidatura a toque duplo.

### Ações auxiliares
- BOMBA / EMP e RUPTURA VETORIAL continuam em botões separados, compactos e com alvos de toque confortáveis no canto inferior direito.
- Pausa, configurações e saída permanecem onde estão.
- A zona direita não cobre os botões auxiliares; um toque neles nunca inicia o gesto de combate.

## Restrições e não objetivos
- Não alterar dash na engine: direção recebida, deslocamento, custo de energia, cooldown, invulnerabilidade, colisão varrida, dano, limites do campo e efeitos permanecem como estão.
- Não alterar física de voo, aceleração, velocidade, câmera/scroll, danos, inimigos, chefes, armas, munição, progressão, saves, arte ou áudio.
- Não alterar controles de teclado/mouse nem perfis de outros modos.
- Não alterar a primeira fase nem o módulo global de entrada se a adaptação local da página espacial resolver o problema.
- Não adicionar joystick visível, overlay translúcido, novas dependências ou gestos que exijam tirar um polegar da tela.

## Implementação e validação
- Implementar um adaptador touch isolado em `src/space/`, mantendo a engine e o `Input` global fora do escopo.
- Testar RED→GREEN os eixos analógicos, flick duplo cardinal nas quatro direções, tolerância temporal, disparo contínuo, foco, troca de arma, cancelamento e independência dos dois ponteiros.
- Rodar todos os `test-*.mjs` no workflow Node 22.
- Confirmar deploy de prévia em `/preview/; ainda será necessário playtest humano no Safari do iPhone em landscape.
- Manter o PR #2 em draft; nada será mesclado sem playtest e aprovação expressa.
