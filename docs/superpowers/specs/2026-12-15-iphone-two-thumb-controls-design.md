# Brumaflor 8.5 — especificação dos controles touch de dois polegares

**Data:** 15 dez. 2026  
**Base de código:** `dragoproducoes-web/Brumaflor`, versão 8.5  
**Branch:** `feat/iphone-two-thumb-controls`

## Problema

A interface mobile anterior exigia joystick de movimento, quatro botões de mira e uma grade de oito ações. O jogador precisava executar movimento, mira, tiro e ações adicionais com dois polegares, criando troca constante de dedos e toques imprecisos.

O objetivo é preservar a complexidade de Brumaflor e mudar a camada de entrada, não simplificar a campanha.

## Pesquisa que fundamenta as decisões

### Estudos acadêmicos

- **Seo & Hanf (2019)**, “A Comparison Study of the Smartphone Gaming Control”, *Journal of Usability Studies*, 14(4), 201–223. O estudo incluiu 81 participantes na fase principal; interação touch direta foi mais eficaz em tarefas com duas mãos, enquanto controle físico indireto foi mais eficaz em tarefas de uma mão.  
  https://oasis.library.unlv.edu/art_fac_articles/25/
- **Teather, Roth & MacKenzie (2017)**, “Tilt-Touch synergy: Input control for ‘dual-analog’ style mobile games”, *Entertainment Computing*, 21, 33–43. Touch+Touch teve melhor desempenho global; Tilt+Touch foi próximo em algumas medidas, mas tilt para orientação prejudicou a navegação. Não há justificativa para tornar o giroscópio obrigatório.  
  https://doi.org/10.1016/j.entcom.2017.04.005

### Diretrizes de plataforma

A Apple HIG recomenda movimento pelo lado esquerdo e toque direto para câmera/mira à direita, zonas amplas de entrada, joystick flutuante, menus secundários no topo, feedback de pressionamento e alvos frequentes de pelo menos 44×44 pt (28×28 pt para controles menos importantes).  
https://developer.apple.com/design/human-interface-guidelines/game-controls

### Prática profissional e comunidade

- **GDC 2015 — Kayla Kinnunen, “Controlling Carnage: Effective Side-Scroller Controls on Mobile”.** A sessão relata que gestos puros não deram a resposta 1:1 esperada e botões tradicionais geravam erros de toque.  
  https://www.gdcvault.com/play/1021884/Controlling-Carnage-Effective-Side-Scroller
- **GDC 2026 — Alexis Denance / Ubisoft Da Nang, “UX Mobile Porting Challenges in Prince of Persia: The Lost Crown”.** Os slides registram dificuldades com combinações direcionais, fricção na interação e necessidade de iterar posição, tamanho e feedback dos controles. O remapeamento foi considerado útil pelos participantes.  
  https://schedule.gdconf.com/session/ux-mobile-porting-challenges-prince-of-persia-the-lost-crown-case-study/915038  
  https://media.gdcvault.com/gdc2026/Slides/GDC_POPTLC_UX%2BMOBILE%2BPORTING%2BCHALLENGES_PDFVERSION.pdf
- **r/gamedev**, discussão qualitativa sobre joystick virtual flutuante. Participantes destacam reposicionamento do dedo e feedback visual como fatores úteis; evidência informal, não científica.  
  https://www.reddit.com/r/gamedev/comments/1gmlemv/

## Decisão de interação

### Polegar esquerdo — movimento

- Reutilizar o joystick flutuante existente, com a mesma física e zona.
- Flick vertical curto para cima gera um único `jump` no `pointerup`; um `pointercancel` descarta o gesto.
- Dois flicks horizontais rápidos na mesma direção geram `dash` como atalho. Cada flick tem janela máxima de 320 ms; a segunda ocorrência precisa acontecer em até 280 ms. Direções opostas não formam sequência.
- O dash é apenas um `edge('dash')`; habilidade, energia e cooldown continuam sob validação da engine.
- A direção do gesto é preservada por `axisX()` durante o frame em que o Player consome o dash.
- **Alternativa explícita:** botão DASH na bandeja secundária. O gesto não é o único caminho para uma ação importante.

### Polegar direito — mira e tiro

- Uma zona ampla no lado direito substitui os quatro botões direcionais de mira.
- Arrastar atualiza `pointerAim` no espaço lógico 960×540, usando o retângulo do canvas.
- Auto-fire começa ligado: manter o dedo na zona de mira também dispara. Soltar interrompe o tiro, mantendo a última direção de mira.
- Auto-fire pode ser desligado e a preferência persiste em localStorage; nesse caso aparece um botão explícito de tiro manual.
- IDs de ponteiro da mira e do joystick são independentes para permitir multi-touch simultâneo.

### Ações secundárias

- Botão AÇÕES no topo, junto à navegação, abre uma bandeja compacta.
- A bandeja contém DASH, INTERAGIR, TROCAR ARMA, GRANADA e EMP.
- Fecha ao selecionar, tocar fora ou abrir pausa.
- Alvos frequentes têm pelo menos 44 px de área CSS, com safe-area e espaçamento; validar medidas finais em Safari iOS.

### Compatibilidade

- No modo platformer, exibir o novo sistema.
- Nos demais contextos, manter os controles touch legados para não quebrar nave/topdown.
- Teclado, mouse e remapeamento permanecem inalterados.
- Sem mudanças em `src/player.js`, física, dano, armas, energia, cooldowns, IA, fases, saves, arte ou renderização.
- Sem dependências novas; giroscópio não é controle padrão.

## Critérios de aceitação

1. Mover, mirar e disparar simultaneamente com dois polegares.
2. Auto-fire OFF mantém mira e permite tiro manual.
3. Joystick e mira não cancelam seus ponteiros.
4. Flick para pulo só confirma no release; cancelamento não gera pulo.
5. Double-flick horizontal gera dash; gesto oposto/lento não; botão DASH também funciona.
6. Cancelamento, blur, visibilitychange, pause e releaseAll liberam estados.
7. Bandeja fecha por seleção/toque fora/pausa.
8. Outros contextos e desktop preservam seus controles.
9. Suíte Node completa verde.
10. Playtest humano no Safari do iPhone em landscape antes de merge.

## Métricas para o playtest

Comparar controle antigo e novo em travessia, combate comum e chefe. Registrar erros de toque, tiros perdidos, tempo para pulo/dash/ações, reposicionamentos de polegar e conforto após 5–10 minutos. Não promover o layout a padrão definitivo sem observação em aparelho real.
