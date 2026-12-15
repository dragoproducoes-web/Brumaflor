# PROMPT MESTRE — BRUMAFLOR 8.5: CONTROLES TÁTEIS DE DOIS POLEGARES

Você é o engenheiro responsável por implementar e auditar a adaptação mobile da Brumaflor no repositório `dragoproducoes-web/Brumaflor`.

## Objetivo de produto

Resolver a sobrecarga de comandos no iPhone sem amputar mecânicas, simplificar a campanha ou criar outro jogo. O jogador deve conseguir se deslocar, mirar e combater com dois polegares, sem precisar operar simultaneamente três ou quatro botões pequenos.

A experiência deve ser contínua: o dedo não deve precisar abandonar o movimento para realizar ações frequentes, e a área de combate deve permanecer desobstruída. A versão desktop deve permanecer intacta.

## Diagnóstico verificado no código 8.5

- `src/input.js` já implementa joystick flutuante à esquerda e remapeamento de teclado/mouse.
- A mira por ponteiro já converte coordenadas para o canvas lógico 960×540, mas só recebe mouse/pen; o touch não atualiza `pointerAim`.
- A interface tátil atual apresenta quatro botões direcionais de mira e oito botões de ação no lado direito.
- `src/player.js` já consome `pointerAim`, `pointerActive`, `held('fire')` e `edge('jump'|'dash'|...)`; preservar esse contrato.
- A campanha/plataforma suporta dash horizontal condicionado à habilidade desbloqueada, energia e cooldown. Não inventar dash vertical nessa modalidade.
- A nave e outros modos têm contratos de input distintos. Não alterar seus perfis.

## Pesquisa aplicada (ler e respeitar)

1. Apple Human Interface Guidelines — Game Controls:
   https://developer.apple.com/design/human-interface-guidelines/game-controls
   Recomenda touch direto para pan/aim, joystick flutuante para movimento, alvos principais de pelo menos 44×44 pt, controles secundários fora da área de ação, estados visuais claros e combinação de ações por gesto quando isso reduz sobreposição. Não é licença para esconder toda ação atrás de gestos obscuros.
2. Apple HIG — Designing for Games:
   https://developer.apple.com/design/human-interface-guidelines/designing-for-games/
   Recomenda interação nativa da plataforma, defaults úteis, controles personalizáveis e atenção a menus/áreas seguras.
3. Seo & Hanf (2019), “A Comparison Study of the Smartphone Gaming Control”, Journal of Usability Studies 14(4), pp. 201–223:
   https://oasis.library.unlv.edu/art_fac_articles/25/
   Estudo com 81 participantes na fase principal; aponta melhor desempenho de interação touch direta em tarefas com duas mãos, enquanto entrada física indireta foi melhor em tarefas de uma mão. Aplicação: dois polegares podem funcionar, mas precisam ser avaliados em tarefas reais de jogo.
4. Teather, Roth & MacKenzie (2017), “Tilt-Touch synergy: Input control for ‘dual-analog’ style mobile games”, Entertainment Computing 21, pp. 33–43:
   https://doi.org/10.1016/j.entcom.2017.04.005
   Comparou dual-touch, tilt para movimento, tilt para mira e tilt-only. Os resultados favorecem touch; tilt para orientação/mira pode prejudicar a navegação. Aplicação: não tornar giroscópio obrigatório nem usar tilt como solução padrão de mira.
5. GDC 2015 — Kayla Kinnunen, “Controlling Carnage: Effective Side-Scroller Controls on Mobile”:
   https://www.gdcvault.com/play/1021884/Controlling-Carnage-Effective-Side-Scroller
   Relata que gestos puros não entregaram a resposta 1:1 desejada e que botões tradicionais geravam erros de toque; o processo iterativo buscou manter o jogador em estado de fluxo. Aplicação: manter comandos críticos explícitos/visíveis e usar gestos só onde sejam previsíveis e testáveis.
6. Game Accessibility Guidelines — controles grandes e interfaces rearranjáveis:
   https://gameaccessibilityguidelines.com/ensure-interactive-elements-virtual-controls-are-large-and-well-spaced-particularly-on-small-or-touch-screens/
   https://gameaccessibilityguidelines.com/allow-interfaces-to-be-rearranged/
   Aplicação: área de toque generosa, espaçamento, presets e personalização de posição/tamanho como evolução; nunca depender apenas de precisão fina.

### Canais da comunidade profissional consultados

- GDC Vault, sessão específica sobre side-scroller em mobile (fonte acima).
- GDC 2026, “UX + Mobile Porting Challenges”, material sobre iteração de tamanho/posição/tipo de input e controles dinâmicos:
  https://media.gdcvault.com/gdc2026/Slides/GDC_POPTLC_UX%2BMOBILE%2BPORTING%2BCHALLENGES_PDFVERSION.pdf
- Game Accessibility Guidelines, projeto colaborativo entre estúdios e especialistas.
- Discussões de desenvolvedores em r/gamedev sobre joystick flutuante e feedback visual:
  https://www.reddit.com/r/gamedev/comments/1gmlemv/
  Usar como evidência qualitativa informal, nunca como estudo científico.

## Solução escolhida

### Polegar esquerdo — movimento e gestos de ação
- Manter o joystick flutuante existente, com a mesma física e zona de movimento.
- Um flick vertical curto para cima (limiar e janela documentados/testados) produz exatamente um `jump` somente no `pointerup`; `pointercancel` descarta o gesto sem pular.
- Dois flicks horizontais rápidos na mesma direção produzem `dash` como atalho; direções opostas não contam como sequência. O gesto apenas emite `edge('dash')`; a engine continua validando habilidade, energia e cooldown. Manter também um botão explícito DASH na bandeja como alternativa, pois testes de porting da GDC identificaram combinações direcionais difíceis de acionar.
- Não produzir pulo por manter o joystick inclinado. Não disparar dash em arrasto lento. Cancelamento nunca deve disparar gesto.
- Em modos diferentes de plataforma, não reaproveitar gestos sem verificar o perfil correspondente.

### Polegar direito — mira e tiro
- Substituir a grade de mira por uma grande zona touch de mira por arrasto.
- Mapear touch para `pointerAim` nas coordenadas lógicas 960×540, respeitando letterbox/viewport do canvas.
- Com auto-fire ligado (padrão), manter o dedo na zona significa mirar e disparar. Ao levantar, o tiro cessa imediatamente, mas a última direção de mira pode permanecer.
- Auto-fire desligável e persistido localmente. Com auto-fire desligado, oferecer botão explícito de tiro; a mira continua funcionando sem disparar.
- Joystick e mira precisam manter IDs de ponteiro independentes e operar simultaneamente.

### Ações secundárias
- Um botão grande “AÇÕES”, posicionado junto à navegação superior, abre uma bandeja compacta com quatro ações: INTERAGIR, TROCAR ARMA, GRANADA e EMP.
- A bandeja fecha após seleção, toque fora, cancelamento ou pausa. Cada ação deve produzir um único edge e nunca ficar pressionada.
- Não colocar mapa ou pausa dentro da bandeja; manter navegação no topo.
- Tamanho mínimo de alvos frequentes: 44×44 pt segundo a Apple HIG; no CSS usar alvos >=44px e validar em Safari iOS. Bandeja com espaçamento suficiente e safe-area do iPhone.

## Requisitos de implementação

- Modificar apenas `src/input.js` e `index.html` salvo necessidade demonstrada.
- Não alterar `src/player.js`, física, projéteis, dano, armas, cooldowns, energia, IA, fases, chefes, saves ou renderização.
- Preservar controles de mouse/teclado, remapeamento, contexto platformer, topdown e naves. Em contextos não-platformer, manter a antiga interface touch de mira/botões; a nova zona de mira/auto-fire só atua no platformer.
- Usar Pointer Events com captura independente por zona.
- Tratar `pointerup`, `pointercancel`, `lostpointercapture`, `blur`, `visibilitychange`, `releaseAll()`, pausa e mudança de contexto. Abrir pausa deve liberar ponteiros, dash pendente e bandeja secundária.
- Falha de localStorage não pode impedir o jogo.
- Não adicionar dependências nem usar giroscópio como controle padrão.
- Manter feedback visual de joystick ativo, mira ativa, auto-fire ligado/desligado e botões pressionados.
- Respeitar `env(safe-area-inset-*)`.
- Os controles não podem cobrir centro de ação ou bloquear botões de pausa/mapa.
- Não alterar a experiência em ponteiro fino/desktop.

## TDD obrigatório

O teste `test-mobile-two-thumb-controls.mjs` define o contrato. Antes de implementar, execute-o e confirme a falha esperada. Depois de cada alteração, rode o teste e a suíte completa:

```bash
node test-mobile-two-thumb-controls.mjs
for f in test-*.mjs; do node "$f" || exit 1; done
```

Acrescente cobertura para:
- touch aim em coordenadas 960×540;
- auto-fire default ON, OFF e persistência;
- botão de tiro manual com auto-fire OFF;
- multi-touch independente (joystick + mira);
- flick vertical gera um jump único;
- double-flick horizontal mesma direção gera dash; direção oposta e arrasto lento não;
- pointercancel/lostpointercapture/blur/visibilitychange/releaseAll liberam todos os estados;
- bandeja executa uma ação por seleção e fecha sem deixar ação presa;
- regressões de mouse/teclado/remapeamento e demais contextos.

## Auditoria Superpowers

Usar os skills Superpowers relevantes: `using-superpowers`, `brainstorming`, `writing-plans`, `test-driven-development`, `executing-plans`, `verification-before-completion`, `requesting-code-review`.

Antes de concluir, auditar:
1. Escopo: somente controles mobile; engine e game design intocados.
2. Ergonomia: dois polegares, alvos grandes, ações secundárias fora do caminho.
3. Multi-touch: ponteiros não se cancelam.
4. Segurança de input: nenhum estado fica preso.
5. Compatibilidade: desktop e perfis especiais intactos.
6. Acessibilidade: auto-fire opcional, controles explícitos, gestos documentados.
7. Testes: RED observado, GREEN observado, suíte integral verde.
8. Diff: nenhuma mudança incidental em arte, balanceamento, progressão ou saves.

Se houver ferramenta de subagentes, solicitar revisão independente do diff com o template Superpowers. Se não houver, registrar essa limitação e fazer revisão técnica explícita sem alegar revisão independente.

## Entrega e publicação

- Trabalhar em `feat/iphone-two-thumb-controls`, nunca diretamente em `main`.
- Criar commits pequenos e descritivos.
- Abrir PR para `main`; não fazer merge nem publicar automaticamente.
- CI deve executar todos os testes Node.
- Relatar separadamente: testes automatizados, revisão de código e playtest humano no Safari do iPhone em landscape.
- Não afirmar que está validado no iPhone sem teste real no aparelho.
