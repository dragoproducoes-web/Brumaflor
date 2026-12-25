# Design Spec — Rota 02 Completion Pass / Revision 2

## Estado
A revisão anterior está INCOMPLETA. Os testes passaram, mas não provaram a experiência: escoltas estavam ativas desde a partida, K×2 não estava conectado, EMP não tinha FX persistente, asteroides tinham entradas laterais e desenho simples e as formações não eram coesas.

## Interfaces
- Teclado: helper determinístico createSpaceKeyboardGestureState e registerSpaceFocusTap(state,timestamp,repeat).
- Escoltas: coletar elemental recebe posição do jogador; cria unidade fora da tela com entrySide, arrivalTimer, arrivalDuration, start/target. Atualização interpola entrada antes de órbita/tiro.
- EMP: state.specialEffects contém efeito emp-wave com x,y,age,duration,radius,maxRadius,seed.
- Asteroides: createRouteAsteroid(seed,index,worldY,options) mantém compatibilidade com assinatura antiga; options controla entryMode, cameraY, scrollSpeed, safeLane, formationId, shape e slot. Silhueta/crateras/veios são seed-based.
- IA: createEnemy preserva group metadata e usa movimento coletivo; ataque pode quebrar a formação somente após telegraph. Aimed fire antecipa moderadamente a posição pela velocidade da nave.
- Render: efeitos EMP e trilhas de chegada das escoltas usam camada transitória própria; nenhum estado global do Canvas vaza.

## Curva de jogo
- Scroll: 176 na saída da Terra, 310–320 perto do corredor/Lari, 222 após Lari na aproximação de Fäng.
- Velocidade, parallax, movimento de hazards e cadência de inimigos compartilham o perfil de progresso.
- Peças: saída terrestre → corredor cis-lunar → gate lateral de asteroides → campo vertical/espiral → ruínas e patrulhas → jardim/destroços → corredor de losangos/formaçoes → Lari → desaceleração para Fäng.
- Sempre há faixa segura legível e telegraphs humanos.

## Escoltas
- Estado inicial da missão: duas posições nulas.
- Os dois primeiros pickups ativam uma unidade por vez, com entrada da esquerda e direita, trilha e duração de 0,9–1,2s. Não disparam nem bloqueiam hits durante entrada.
- Integridade 2; pickups adicionais viram energia. Slot destruído pode ser readquirido por novo pickup.

## EMP / bolha
- B aciona a bolha. K único é foco; K duplo em 330ms aciona a mesma bolha. Repeat ignora.
- G e botão BOMBA EMP são distintos: consome bomba, limpa hostis, aplica dano de área e cria onda vetorial expansiva por 1,0–1,3s; FX limitada e reduzida em reducedFlashes.

## Asteroides
- IDs 0–190 e 1000–1190 preservam identidade/agenda; secreto 85 permanece na coordenada de mundo atual.
- Novas faixas de IDs para spawns extras com 3× população visível por janela e cap simultâneo.
- Entry modes left/right/top/bottom/spiral.
- Geração determinística de silhuetas facetadas, crateras, veios e núcleos. Gates/arcos/diagonais/espirais deixam pelo menos um corredor de pilotagem.
- Colisão transfere impulso/dano uma vez; tiros desgastam HP; destruição gera score/FX/loot único.

## IA
- Coesão usa líder/slots/offsets e fase compartilhada. Ataques chain staggered, flancos e interceptores.
- Aimed shots têm lead limitado pela velocidade atual do jogador, não mira perfeita.
- Telegraph >=0,4s e zonas seguras permanecem após anúncio.

## Cena
- Preservar atlas atual; acrescentar layers autônomos de estrelas, nebulosa, glyphs, constelações, órbitas, satélites e detrito próximo.
- Não usar fade para imagens ambientais. As camadas percorrem o horizonte com velocidades diferentes e ligadas à curva de rota.
- FX transitória não deve alterar visibilidade da nave. Manter Canvas 960×540, FPS e budgets apropriados para iPhone.

## Verificação
Testes específicos K×2, aquisição/voo das escoltas, EMP lifecycle, asteroides direcionais/formações/destruição/drop, coesão e lead aim. Suíte completa Node 22; Pages no SHA testado. Safari/iPhone real é gate manual.
