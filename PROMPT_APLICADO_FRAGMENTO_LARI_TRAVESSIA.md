# Prompt refinado — Brumaflor 8.0 / Travessia Vetorial e Fragmento de Lari

## Objetivo
Trabalhe sobre o pacote integral `BRUMAFLOR_8_0_ROTA_02_REVISAO_CAMERA_ARSENAL.zip`. Esta é uma etapa de desenvolvimento da campanha existente, não um protótipo separado. Preserve a primeira fase (jornada plataforma), os dez biomas, o runtime, o save schema 12, os controles contextuais, áudio, menus, inventário e sistemas que já funcionam.

A segunda fase se chama **Travessia Vetorial**. Seu clímax é a batalha contra o **Fragmento de Lari**. A prioridade máxima é tornar essa batalha funcional, concluível, legível e satisfatória.

## Ordem obrigatória de execução

### 1. Auditar e corrigir a batalha final do Fragmento de Lari
- Investigue a causa real do problema antes de redesenhar ou simplificar.
- Garanta que a soma do dano possível nas partes destrutíveis corresponda à vida total do chefe; não pode sobrar vida inacessível depois de destruir todas as partes.
- Torne as fases dependentes das partes realmente restantes: asas, espiral e núcleo. A exposição do núcleo precisa ser alcançável.
- Alinhe hitboxes com as silhuetas renderizadas; a parte exposta precisa ser claramente indicada por contorno, luz e rótulo.
- Preserve ataques agressivos, mas sempre anunciados. Amplie as janelas de vulnerabilidade o suficiente para que o Canhão Vetorial padrão também permita progresso.
- Simplifique a estrutura se necessário, mas não remova a identidade visual do Fragmento de Lari nem torne a luta trivial.
- Garanta que derrotar o Fragmento abra a rota para Sangue Frio e só encerre a missão após a travessia final.

### 2. Refazer a apresentação da Terra e o afastamento
- Use somente a Terra fotográfica presente no panorama. Remova a Terra vetorizada/procedural que cria a impressão de dois planetas iguais.
- Comece com a Terra tão próxima que a superfície ocupa praticamente toda a tela e sua borda fica fora do quadro.
- Faça a câmera recuar continuamente até revelar o panorama espacial completo. Use uma transformação de câmera coerente sobre a mesma imagem, sem costuras, saltos, diferenças de escala ou recortes visíveis.
- Mantenha planos de estrelas e estruturas com velocidades de parallax distintas. O zoom é visual: não altera coordenadas físicas, colisões ou save.
- Durante a batalha do Fragmento, o fundo deve acompanhar a câmera e não competir com a silhueta do chefe.

### 3. Estabilizar os elementos ambientais
- Asteroides e destroços precisam ter trajetórias estáveis, derivadas de seed e posição de mundo; não podem ser recriados aleatoriamente a cada faixa ou quadro.
- Faça asteroides e estruturas entrarem pelos limites da tela, em movimento, em vez de simplesmente surgirem por fade.
- Alguns asteroides contêm loot. Esses asteroides podem causar dano por contato, devem parecer mais próximos e ser ligeiramente mais escuros, sem perder a leitura do loot.
- Destruir um asteroide com loot gera uma recompensa única, sem duplicação por tiros repetidos.
- Data centers e destroços devem ter escala, rotação, velocidade e profundidade consistentes. Corrija flicker, teleporte, piscadas, sobreposição errática e mudanças abruptas de composição.
- Preserve transições suaves entre biomas, mas use deslocamento físico dos objetos de cenário para criar a entrada visual.

### 4. Aperfeiçoar nave, Dash e Ruptura Vetorial
- Criar e integrar uma spritesheet transparente da nave, com pivô e células consistentes, contendo repouso, inclinações, aceleração, Dash, Ruptura, dano e destruição. Manter fallback seguro caso o asset falhe.
- O Dash deve deslocar a nave e causar dano real nos inimigos atravessados, usando a trajetória completa para detectar colisão.
- A Ruptura Vetorial deve exigir a barra completa, selecionar rapidamente todos os inimigos hostis visíveis, excluir criaturas neutras protegidas e partes invulneráveis de Lari, conduzir automaticamente a nave até cada alvo com thrust, atingir cada um uma vez e retornar ao ponto original da tela.
- A energia consumida não pode ser devolvida pelos inimigos eliminados pela própria habilidade. O cooldown deve ser perceptível, mas não excessivo.
- Exibir claramente a carga, a prontidão e a sequência de ataque.

### 5. Arsenal e inimigos
- Aumentar reservas e recompensas de munição para todas as armas secundárias.
- Manter caches determinísticos e feedback da arma equipada.
- Permitir evolução de cada arma até três níveis, com incremento moderado de dano e limite explícito.
- Dar aos inimigos silhuetas mais agressivas e padrões de ataque distintos, com maior pressão e velocidade quando apropriado.
- Nunca sacrificar legibilidade: telegraphs, cores dos projéteis e hitbox do jogador permanecem claros.

### 6. Hub central e menus
- Criar um Hub Central de seleção de fases, com ligação visual entre a Jornada Principal e a Travessia Vetorial, inspirado na ideia de revisitação por rotas de *Mischief Makers*, sem copiar seus assets ou layouts.
- Nesta build de desenvolvimento, manter a Travessia Vetorial completamente acessível, independentemente da conclusão da primeira fase.
- Isolar a futura trava de acesso em uma única configuração, para condicioná-la à conclusão da Jornada Principal posteriormente.
- Permitir continuar/revisitar a Jornada Principal quando houver save e entrar novamente na Travessia Vetorial.
- Reproduzir na fase espacial os menus contextuais da jornada principal: resumo, mapa/rota, arsenal, controles, ajustes, pausa, reinício e retorno ao Hub.

### 7. Eficiência, preservação e QA
- Reutilize o Canvas 2D, ES modules e os módulos existentes. Não crie uma segunda engine, não adicione frameworks e não reescreva sistemas estáveis sem necessidade demonstrável.
- Separe lógica de simulação e apresentação. Zoom, parallax, efeitos e HUD não podem modificar a física.
- Evite trabalho por quadro desnecessário, recriação aleatória de objetos, imagens duplicadas ou assets que não sejam usados.
- Escreva testes de regressão antes da implementação. Execute todos os testes da campanha terrestre e da Travessia Vetorial.
- Verifique sintaxe JavaScript, diferenças Git, integridade do ZIP e smoke HTTP.
- Não declare playtest humano, arte aprovada ou funcionamento visual sem evidência. Registre claramente qualquer validação não realizada.

## Critérios de aceite
- [ ] O Fragmento de Lari pode ser derrotado com o Canhão Vetorial; nenhuma parte destruída deixa vida residual inalcançável.
- [ ] As fases e exposições avançam de asas para espiral e núcleo.
- [ ] O dash causa dano aos inimigos que atravessa.
- [ ] A Ruptura percorre alvos hostis, não atinge criaturas neutras, consome a barra e retorna à posição original da nave.
- [ ] A Terra começa em close extremo e recua suavemente usando apenas a imagem fotográfica.
- [ ] Asteroides, data centers e destroços têm movimento determinístico, entrada lateral e nenhuma piscada causada por re-rolagem aleatória.
- [ ] Asteroides com loot podem causar dano e recompensam apenas uma vez.
- [ ] Spritesheet da nave está carregada pelo renderer e tem fallback.
- [ ] Munição e upgrades são perceptíveis no HUD.
- [ ] Hub Central expõe as duas fases; Travessia Vetorial continua livre nesta build.
- [ ] A fase espacial possui os menus de pausa equivalentes e retorna ao Hub.
- [ ] Suite, sintaxe, diff, HTTP e pacote foram verificados; limitações de playtest visual são explicitadas.

## Decisões técnicas adotadas nesta aplicação
- Reutilizar o panorama fotográfico `assets/space-route-02/earth-orbit-panorama.png` e fazer o recuo com uma única curva de câmera, em vez de empilhar várias imagens de escalas diferentes. Isso elimina costuras e desalinhamentos.
- Manter as quatro partes existentes do Fragmento e equalizar a integridade total com a soma das partes; a progressão de fase acompanha partes restantes, não percentuais que poderiam bloquear a exposição do núcleo.
- Usar seed/ID por asteroide, trajetórias em coordenadas de mundo e um caminho de thrust para a Ruptura Vetorial.
- O acesso à fase espacial permanece aberto por `DEV_UNLOCK_SPACE_PHASE`, atualmente `true`.
