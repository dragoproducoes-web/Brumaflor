# Pesquisa aplicada — controles de ação mobile para Brumaflor 8.5

**Data:** 15 dez. 2026  
**Pergunta:** como adaptar um side-scroller/ação com múltiplas mecânicas a dois polegares no iPhone, sem amputar mecânicas nem impor um controle gestual impreciso?

## Síntese

A recomendação não é substituir tudo por gestos. A evidência consultada aponta para um modelo híbrido: movimento analógico flutuante, mira por toque direto, gesto apenas para ações compatíveis com o gesto e controles explícitos para ações secundárias. O toque direto em duas mãos é plausível, mas a qualidade deve ser verificada com tarefas reais de combate e plataforma.

## Evidência acadêmica

### Seo & Hanf (2019)

Sang-Duck Seo e Sunghyun Hanf, “A Comparison Study of the Smartphone Gaming Control”, *Journal of Usability Studies*, 14(4), 201–223.  
https://oasis.library.unlv.edu/art_fac_articles/25/

O estudo compara interfaces digitais touch e entrada analógica indireta. O resumo relata 81 participantes na fase principal e diferenças por tarefa: toque direto favoreceu tarefas com duas mãos; controle físico indireto favoreceu tarefas de uma mão. A conclusão não é que touch vence universalmente, mas que o método precisa corresponder à tarefa.

**Aplicação:** usar os dois polegares como padrão, mas preservar suporte a controle físico e medir precisão/erros/tempo em movimento, mira e combate.

### Teather, Roth & MacKenzie (2017)

“Tilt-Touch synergy: Input control for ‘dual-analog’ style mobile games”, *Entertainment Computing*, 21, 33–43.  
https://doi.org/10.1016/j.entcom.2017.04.005

O estudo comparou dual-touch com variantes que transferiam movimento ou orientação para tilt. Os resultados favorecem touch; tilt para orientação alterou e em certos casos prejudicou a navegação. 

**Aplicação:** giroscópio não será controle padrão da Brumaflor. Pode ser experimento futuro, nunca requisito.

## Diretrizes de plataforma

### Apple HIG — Game Controls

https://developer.apple.com/design/human-interface-guidelines/game-controls

- Preferir joystick flutuante no lado esquerdo e touch direto para câmera/mira no lado direito.
- Usar a maior área de input possível para movimento e câmera.
- Reduzir sobreposição associando ações a gestos quando a associação for intuitiva.
- Alvos frequentes com pelo menos 44×44 pt; secundários não abaixo de 28×28 pt.
- Mostrar estado de pressionado; usar feedback visual, sonoro e háptico quando disponível.
- Mostrar/ocultar controles conforme contexto.
- Manter controles secundários fora da área central de ação.

### Apple HIG — Designing for Games

https://developer.apple.com/design/human-interface-guidelines/designing-for-games/

A experiência deve respeitar o método de interação nativo de cada plataforma, ter bons defaults e oferecer personalização. Em iPhone, touch é padrão e controle físico é alternativa.

## Canais da indústria e comunidade

### GDC 2015 — Controlling Carnage

Kayla Kinnunen, “Controlling Carnage: Effective Side-Scroller Controls on Mobile”.  
https://www.gdcvault.com/play/1021884/Controlling-Carnage-Effective-Side-Scroller

Relato de produção específico para side-scroller: gestos puros não forneceram a resposta 1:1 pretendida; botões convencionais produziram erros de toque; iterações foram orientadas a manter o jogador em fluxo. É uma fonte industrial direta, não experimento acadêmico.

### GDC 2026 — UX Mobile Porting Challenges in Prince of Persia: The Lost Crown

Alexis Denance, Ubisoft Da Nang. Sessão e slides oficiais:
https://schedule.gdconf.com/session/ux-mobile-porting-challenges-prince-of-persia-the-lost-crown-case-study/915038
https://media.gdcvault.com/gdc2026/Slides/GDC_POPTLC_UX%2BMOBILE%2BPORTING%2BCHALLENGES_PDFVERSION.pdf

Os slides mostram iteração de tipo, tamanho, posição e feedback dos controles. Nos playtests, os aprendizados incluíram: combinações direcionais difíceis de acionar, fricção na interação e necessidade de iterar posição/tamanho/feedback. O remapeamento foi considerado útil e os perfis Mobile/Casual foram diferenciados. Aplicação: double-flick de dash é atalho, não o único caminho; a bandeja também oferece botão DASH explícito. A Brumaflor precisa de playtest, não de copiar cegamente a solução do outro jogo.

### Game Accessibility Guidelines

- https://gameaccessibilityguidelines.com/ensure-interactive-elements-virtual-controls-are-large-and-well-spaced-particularly-on-small-or-touch-screens/
- https://gameaccessibilityguidelines.com/allow-interfaces-to-be-rearranged/

Recomendam áreas de toque grandes e espaçadas e a possibilidade de rearranjar interfaces. A Apple HIG especifica 44×44 pt para controles frequentes e 28×28 pt para controles menos importantes; também recomenda menus no topo, áreas amplas de input para movimento/mira e feedback visual de pressionamento. A personalização de layout deve ser uma etapa posterior se não couber no escopo do primeiro protótipo.

### Comunidade r/gamedev

https://www.reddit.com/r/gamedev/comments/1gmlemv/

Discussão qualitativa de desenvolvedores sobre joysticks flutuantes, feedback visual e reposicionamento contínuo do dedo. Não é evidência representativa nem científica; serve como sinal prático de implementação.

## Decisões para Brumaflor

1. Reutilizar joystick flutuante existente à esquerda.
2. Flick vertical curto = pulo; dois flicks horizontais rápidos na mesma direção = dash horizontal. Gestos apenas em plataforma e sujeitos aos limites já existentes.
3. Zona de toque ampla à direita = mira; auto-fire enquanto o toque estiver ativo, com toggle e botão manual alternativo.
4. Manter INTERAGIR/USAR visível no topo para portas/objetos; bandeja AÇÕES para DASH, troca de arma, granada e EMP. Isso evita acrescentar uma segunda camada à ação de interação, que o estudo de porting da GDC identificou como fonte de fricção.
5. Alvos de pelo menos 44 px, safe areas, feedback visual e encerramento seguro de cada pointer.
6. Nenhuma mudança em física, combate, IA, campanha ou input desktop.

## Métricas de playtest

Comparar esquema antigo e novo em pelo menos três tarefas: travessia de plataforma, combate com inimigos comuns e chefe com mira vertical/diagonal.

Registrar:
- mortes/erros atribuíveis a comando errado;
- tiros perdidos ou mira interrompida;
- tempo para executar pulo/dash/ação secundária;
- número de vezes que o jogador levanta/reposiciona o polegar;
- conforto percebido após 5–10 minutos;
- se o jogador consegue mover + mirar + atirar sem olhar para os controles.

Não usar apenas “parece mais fácil” como critério. A adaptação é candidata a padrão somente depois de playtest no iPhone real.
