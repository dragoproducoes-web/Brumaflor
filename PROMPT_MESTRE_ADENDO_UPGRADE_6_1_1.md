# BRUMAFLOR — ADENDO AO PROMPT-MESTRE 6.1
## Upgrade de integração entre arte, mecânica e jogabilidade — revisão 6.1.1

**Uso:** anexar este adendo junto de `Brumaflor_Etapa_6_0.zip`, do kit de referências e do prompt original `BRUMAFLOR_PROMPT_GPT_IMAGE_ARTES_V6_1.md`.  
**Regra de produção:** começar pelo Hub; produzir somente as oito artes ambientais do Hub; pedir validação explícita das oito antes de iniciar qualquer outro bioma.

Este adendo atualiza a ordem de trabalho e acrescenta requisitos de gameplay que não estavam suficientemente especificados no prompt anterior. As dimensões, categorias e caminhos técnicos do manifesto V5 continuam válidos. Para a rodada atual, o escopo de produção é **Hub apenas**; as demais nove biomas ficam bloqueadas até aprovação.

---

## 1. Hierarquia de verdade técnica

Antes de mexer no jogo ou gerar arte:

1. Leia o ZIP de código e teste a versão atual.
2. Consulte `assets/art_v5/manifest.json` para caminhos, categorias, dimensões e estados.
3. Consulte `src/renderer.js` para escala de exibição e ordem de desenho.
4. Consulte `src/player.js`, `src/input.js`, `src/combat.js`, `src/world.js`, `src/main.js` e `src/door-transition.js` para movimento, mira, colisões e transições.
5. Use os fundos atuais do Hub e seus arquivos `_far` como âncoras cromáticas. Não altere esses fundos.
6. Use os relatórios e instruções de arte anteriores como documentação subordinada ao código e ao manifesto.

Não invente dimensões, posições, colliders ou comportamento. Se o código e o manifesto divergirem, registre a diferença antes de criar arquivos.

## 2. Ordem obrigatória de trabalho

### Fase A — mecânica antes da arte

Audite e implemente os requisitos abaixo antes de aprovar qualquer asset que dependa deles. Faça os testes de regressão depois de cada módulo.

### Fase B — lote Hub

Produza apenas os oito PNGs ambientais do Hub, individualmente, com os caminhos e dimensões exatos do manifesto. Não produza os oito assets em uma prancha. Guarde os resultados aprovados e refaça somente os que falharem.

### Fase C — apresentação e validação

Entregue uma prancha de contato para revisão humana, previews em escala real de gameplay, o QA individual e o ZIP. **Não comece Metro, Cistern, Canopy ou outro bioma antes de o usuário validar as oito artes do Hub.**

### Fase D — biomas seguintes

Somente depois da validação explícita, iniciar o lote do próximo bioma. Repetir o mesmo processo de oito assets e validação.

---

## 3. Requisitos obrigatórios de gameplay

### 3.1 Mira independente do movimento

- O personagem deve movimentar o corpo de acordo com a direção de deslocamento e apontar a arma de acordo com a direção do tiro.
- A arma e o antebraço precisam ter poses/transformações legíveis em oito direções de mira: direita, diagonal inferior direita, baixo, diagonal inferior esquerda, esquerda, diagonal superior esquerda, cima e diagonal superior direita.
- Não gire o corpo inteiro para acompanhar o cursor quando isso contradisser o movimento. O overlay/parte articulada da arma deve ser capaz de apontar em direção independente.
- O tiro precisa sair da posição visual da boca do cano e seguir o ângulo lógico usado no cálculo do projétil.

### 3.2 Dash independente da mira

- O dash deve seguir a direção de movimento pressionada no instante da ativação.
- Na ausência de uma direção pressionada, deve usar a última direção de movimento válida.
- A mira do mouse ou do teclado não pode alterar o vetor do dash.
- Teste de aceitação obrigatório: deslocamento/dash para a direita enquanto a arma atira para a esquerda, e o inverso.
- Não associe direção de dash a `aimAngle`, `pointerAim` ou ao cursor.

### 3.3 Alternância entre mouse e teclado

- Movimento/click do mouse ativa a mira livre pelo cursor.
- Disparo ou comando de mira pelo teclado desativa imediatamente a mira do mouse e devolve a mira ao modo teclado/clássico.
- Um novo movimento/click do mouse reativa a mira livre.
- Não deixar `pointerActive` permanentemente travado após o primeiro movimento do mouse.
- A troca deve ser previsível e não pode criar disparos duplicados ou mudar o vetor de projéteis no meio do frame.

### 3.4 Portas integradas ao cenário

- A porta precisa existir e ser legível no cenário antes de o jogador chegar perto. Não desenhar a porta somente dentro do raio de proximidade.
- Não utilizar marcador flutuante como substituto da arquitetura. Integrar a porta à parede, raízes, pedra e solo do bioma.
- Ao interagir, executar uma sequência de entrada: personagem aproxima-se do centro do vão, animação de caminhar/entrar, fechamento visual/fade, troca de sala e saída gradual.
- Abertura central deve permanecer desobstruída e transparente quando o asset for um arco sem folha de porta.
- A arte não cria um collider por conta própria. A lógica de transição e os colliders continuam no código.
- Criar dois recursos suplementares separados dos oito assets ambientais: spritesheet/atlas da porta e tira de animação de entrada do personagem. Esses recursos de suporte não contam como parte das oito artes do Hub.

### 3.5 Plataformas e barreiras que afetam inimigos

- Identifique quais plataformas/barreiras devem deter inimigos e quais devem ser atravessáveis pelo jogador.
- A IA terrestre deve testar movimento contra barreiras, portões fechados, paredes destrutíveis e objetos explicitamente marcados como `enemyBlock`.
- Inimigos não devem atravessar paredes, raízes-bloqueio ou barreiras que bloqueiem o caminho do jogador.
- Se um elemento for atravessável pelo jogador, mantenha essa exceção em uma camada de colisão própria; não altere a lista de sólidos do jogador para forçar colisão dos inimigos.
- Elementos puramente decorativos não podem criar colisão.

### 3.6 Profundidade: fundo, plano de jogo e primeiro plano

- Organize a cena em pelo menos três planos sem misturar suas funções: fundo/parallax, plano de gameplay e foreground/oclusores.
- Elementos de primeiro plano podem passar visualmente à frente do personagem e dos inimigos, ocultando-os de modo parcial e intencional em pontos específicos.
- Oclusores não devem virar plataformas falsas, coberturas com colisão ou zonas de dano, a menos que o código as defina explicitamente.
- Use áreas de passagem e volumes de revelação para itens secretos. A proximidade do jogador pode revelar uma vida extra, recurso, atalho ou passagem escondida.
- Cada segredo deve ser alcançável por uma rota coerente com a geometria de plataformas existente. Não prometer uma passagem que não existe no código.
- O visual deve dar pistas discretas de exploração: vegetação com uma abertura, raízes com uma fresta, luz parcial, variação de silhueta ou um recuo arquitetônico.

### 3.7 HUD e informações contextuais

- Durante a ação, manter somente indicadores essenciais: HP, vidas, energia e outros medidores de estado realmente necessários, como munição.
- Retirar caixas fixas de missão, dicas, tabelas de controles e textos longos da parte superior do viewport.
- Transferir missão, objetivo atual, pista de puzzle, descrição, controles e instruções de exploração para o menu de pausa.
- Notificações temporárias devem ser breves, limitadas e posicionadas sem cobrir a área de ação principal.
- A área de antecipação de salto, inimigos, projéteis e aterrissagem deve ficar limpa.

---

## 4. Assets ambientais do Hub — exatamente oito

Esta seção mantém as categorias do manifesto original. Produzir os oito arquivos individualmente:

| Ordem | Categoria | Caminho final | Dimensão final |
|---:|---|---|---:|
| 1 | `platform_surface` | `assets/art_v5/platforms/hub/surface.png` | 512×128 |
| 2 | `platform_body` | `assets/art_v5/platforms/hub/body.png` | 512×256 |
| 3 | `platform_cap` | `assets/art_v5/platforms/hub/cap.png` | 128×160 |
| 4 | `root_support` | `assets/art_v5/platforms/hub/root_support.png` | 128×768 |
| 5 | `biome_ground` | `assets/art_v5/environment/hub/ground.png` | 1024×256 |
| 6 | `biome_ceiling` | `assets/art_v5/environment/hub/ceiling.png` | 1024×128 |
| 7 | `integrated_door_arch` | `assets/art_v5/doors/hub_arch.png` | 768×704 |
| 8 | `puzzle_console` | `assets/art_v5/puzzles/hub_console.png` | 480×512 |

### Identidade do Hub

- Bioma: Distrito das Raízes.
- Fundo: cidade subterrânea verde-azulada, ruínas urbanas, pontes e estruturas suspensas, raízes pendentes, vegetação luminescente e névoa fria.
- Paleta-base no código: céu `#101d2b`, rocha `#34434a`, brilho `#6ad6d3`.
- Materiais: pedra urbana escura, concreto antigo rachado, raízes grossas, madeira mineralizada, musgo úmido, cobre oxidado e veios discretos de luz turquesa.
- A superfície caminhável deve ser imediata e inequívoca; a textura de corpo não deve criar uma segunda borda superior.
- A abertura da porta deve ter alfa zero verdadeiro e não pode ser preenchida por preto, azul ou glow.
- O console é visual, sem pedestal adicional, sem texto e sem collider embutido.

### Regras de formato e qualidade

- PNG RGBA com canal alfa real; quadriculado de transparência pintado não é transparência.
- Tile horizontal perfeito para surface, body, ground e ceiling.
- Cap precisa suportar espelhamento horizontal.
- Root support precisa parecer suporte vertical, não escada, corda ou plataforma.
- Door arch deve manter o vão central transparente e desimpedido.
- Console deve continuar legível em 60×64 px no runtime.
- Testar em escala real de renderização, não só ampliado.
- Não usar prancha, colagem ou folha de contato como substituto dos oito arquivos.

---

## 5. Recursos suplementares — não contam entre as oito artes

### 5.1 Personagem

- Preparar spritesheet de mira direcional preservando aparência, proporções, roupa, paleta e silhueta do protagonista existente.
- Os quadros devem mostrar claramente a arma mudando de orientação. Não gerar outro personagem genérico e apresentá-lo como atualização do protagonista canônico.
- A folha de mira precisa ter fundo realmente transparente e grade sem margens ou quadros cortados.
- Não substituir o personagem do jogo sem teste de continuidade e aprovação.

### 5.2 Portas e entrada

- Preparar uma tira/atlas de portas com estados coerentes (repouso, brilho, abertura, passagem/saída) e uma sequência do protagonista entrando pelo vão.
- A animação do personagem deve ser a mesma identidade visual do personagem canônico; pode reutilizar frames existentes se a consistência for melhor.
- A lógica de transição continua no código; o atlas não deve conter fundo opaco no vão.

---

## 6. QA obrigatório e portão de validação

Para cada um dos oito assets do Hub, registrar:

`file,category,biome,expected_width,expected_height,actual_width,actual_height,format,mode,has_real_alpha,tile_test,gameplay_scale_test,background_match,status,notes`

Estados permitidos: `aprovado`, `requer revisão`, `pendente`.

A etapa do Hub só pode ser marcada como aprovada quando:

1. existem os oito arquivos nos caminhos exatos;
2. as oito dimensões são exatas;
3. todos são PNG RGBA com alfa verdadeiro;
4. tiles repetem sem emendas perceptíveis;
5. porta e console continuam legíveis na escala real;
6. arte não contradiz colisões, plataformas, portas e rotas do código;
7. os oito previews são apresentados juntos e individualmente;
8. o usuário valida o conjunto.

**Sem essa validação, não gerar Metro nem qualquer outro bioma.** Preservar os assets aprovados; corrigir somente a peça reprovada.

---

## 7. Fundamentos e limites de inferência

Use a literatura para orientar hipóteses de projeto. Não transforme correlações específicas em leis universais de design.

1. **Smith, Cha e Whitehead (2008), “A Framework for Analysis of 2D Platformer Levels”.** Analisa componentes e estrutura de níveis de plataforma 2D. Aplicação: separar superfícies, corpos, terminações, suportes e áreas de desafio em elementos com função clara. https://doi.org/10.1145/1401843.1401858
2. **Fernandez, Mikami e Kondo (2018), “Perception of Difficulty in 2D Platformers Using Graph Grammars”.** Relaciona estrutura de rotas, dificuldade estimada e experiência dos participantes em um estudo de níveis 2D. Aplicação: testar percursos alternativos e evitar que a decoração sugira uma rota que o mapa/código não oferece. https://doi.org/10.20668/adada.22.2_38
3. **Mawhorter, Russlanova e Mawhorter, “Representing Exploration in Metroidvania Games: Towards a Poetics of Topological Exploration”.** Discute a exploração de Metroidvania por conexões entre salas, backtracking e power-ups escondidos. Aplicação: portas e passagens devem expressar conexões reais e segredos devem ser incorporados à topologia do mundo. https://cs.wellesley.edu/~pmwh/mvmap/papers/reimg/reimg.html
4. **Efros e Freeman (2001), “Image Quilting for Texture Synthesis and Transfer”.** Apresenta síntese de texturas por blocos e costuras de menor erro. Aplicação: testar junções de surface, body, ground e ceiling em repetição horizontal. https://doi.org/10.1145/383259.383296
5. **Caroux, Le Bigot e Vibert (2013), “Impact of the motion and visual complexity of the background on players' performance in video game-like displays”.** Nos experimentos descritos, o aumento de complexidade do fundo prejudicou o desempenho nas tarefas estudadas, inclusive busca e tiro. Aplicação: reduzir ruído visual em torno de personagens, projéteis e áreas de salto; não significa que todo fundo deva ser simples. https://doi.org/10.1080/00140139.2013.847214
6. **Lin et al. (2024), “Effects of display technique, background complexity, and target size on visual performance evaluation”.** Em uma tarefa de “spot the difference”, a complexidade do fundo afetou a precisão e alvos maiores foram identificados com mais precisão no experimento. Aplicação: observar o contraste e o tamanho dos alvos na escala real. A tarefa do estudo não é idêntica à ação de Brumaflor; usar como evidência relacionada, não prova direta. https://doi.org/10.1016/j.ergon.2024.103555
7. **Caroux, Le Bigot e Vibert (2011), “Maximizing Players’ Anticipation by Applying the Proximity-Compatibility Principle to the Design of Video Games”.** Estuda a posição da informação de interface em relação à zona de antecipação. Aplicação: não cobrir a área em que o jogador precisa prever saltos, obstáculos e projéteis com caixas grandes de HUD. https://doi.org/10.1177/0018720811400600
8. **W3C (2025), Portable Network Graphics Specification, Third Edition.** Define PNG, representações de transparência e canal alfa. Aplicação: validar dados alfa do arquivo, não confiar em um quadriculado visual. https://www.w3.org/TR/png-3/

A separação entre direção do dash e direção da arma, assim como a troca automática entre mouse e teclado, deve ser tratada como hipótese de interação/controle derivada do objetivo de oferecer canais independentes. A lista acima não demonstra diretamente que uma implementação específica será superior. Validar com testes de tarefa: mirar para um lado e deslocar-se para o outro, alternar mouse/teclado, entrar em portas e executar saltos/dashes sob pressão.

---

## 8. Entrega final desta rodada

Entregar:

- ZIP do jogo atualizado com fontes e testes;
- ZIP de referência contendo pranchas conceituais e spritesheets suplementares claramente marcados como referências;
- ZIP separado dos oito assets do Hub apenas quando eles existirem e passarem no QA;
- relatório de testes e QA;
- previews em escala de gameplay;
- este adendo atualizado, se houver mudanças.

Não afirmar que os oito PNGs ambientais do Hub estão prontos se os slots do manifesto ainda estiverem `awaiting_art`. Não avançar para outro bioma sem validação explícita do usuário.
