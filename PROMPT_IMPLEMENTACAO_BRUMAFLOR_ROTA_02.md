# PROMPT MESTRE — BRUMAFLOR 8.0 / ROTA 02: TRAVESSIA VETORIAL
## Fase espacial vertical — da Terra à aproximação de Sangue Frio

Atue como uma equipe sênior integrada de engenharia de jogos, programação de engine, game design, level design, direção de arte, animação, áudio, narrativa ambiental e QA. Trabalhe diretamente sobre o pacote integral e original **BRUMAFLOR 8.0**, em uma branch/cópia isolada. Esta solicitação implementa um estágio completo da campanha; não é um protótipo descartável nem um jogo separado.

---

## 1. OBJETIVO CENTRAL

Criar um estágio vertical de nave com ritmo arcade, adrenalina, velocidade, combate contínuo, formações inimigas, armas, bombas, vidas, blindagem, segredos, relés, itens, progressão, efeitos cinematográficos e um chefe colossal.

**Nome:** BRUMAFLOR — ROTA 02: TRAVESSIA VETORIAL
**Trajeto:** Terra → Sangue Frio
**Câmera:** auto-scroll vertical contínuo. O mundo passa de cima para baixo em relação à tela; a nave avança pela rota e pode se deslocar livremente dentro dos limites do campo de combate.
**Objetivo narrativo:** deixar a órbita terrestre, atravessar o espaço entre os planetas e alcançar a aproximação de Sangue Frio. O estágio termina no corredor orbital de chegada. Não pousar nem criar o cenário de superfície de Sangue Frio.

A referência é a tradição dos vertical scrolling shooters de arcade e SNES, com referências conceituais de *Acrobat Mission* para leitura de armas, power-ups e bombas, e de *Star Fox* para escala, presença de criaturas/veículos, espetáculo, chefes e narrativa ambiental. Usar princípios mecânicos, nunca copiar sprites, personagens, layouts, música, mapas, código, efeitos distintivos ou assets protegidos.

## 2. BASE E PRESERVAÇÃO OBRIGATÓRIAS

1. Auditar o estado real da BRUMAFLOR 8.0 e o histórico da branch antes de editar.
2. Preservar integralmente a campanha plataforma, os dez biomas, chefes, inimigos, puzzles, circuitos, Computaflor, viagem rápida, checkpoints, save schema 12, inventário, arsenal, vida, blindagem, HUD, áudio, arte e remapeamento de controles.
3. Não utilizar versões anteriores como base.
4. Não reescrever o renderer, a física ou o loop principal sem necessidade técnica comprovada.
5. Reutilizar o modo contextual `ship-topdown`, o runtime, o sistema de progressão, `applyStageResult`, o save e o Canvas 2D da 8.0 sempre que possível.
6. Não criar engine paralela nem campanha desconectada.
7. Não adicionar frameworks, bundlers ou dependências de runtime.
8. Nunca substituir conteúdo original por placeholders.
9. Toda mudança deverá ser isolada, documentada e coberta por testes.
10. Antes e depois de cada bloco de trabalho, executar a bateria integral; nunca remover testes antigos para obter aprovação.

## 3. LORE E DIREÇÃO NARRATIVA

Preservar os nomes e fatos fornecidos pelo autor:
- Terra e Sangue Frio são os pontos de partida e destino desta rota.
- Lari é a grande singularidade/antagonista que começa a se manifestar.
- Suas unidades visíveis são pequenos losangos/diamantes negros que se agregam em estruturas maiores, assumindo silhuetas inesperadas de répteis, aves e outras formas.
- O enxame deve sugerir nanopartículas coordenadas, inteligência emergente, adaptação, predição e recomposição.
- A referência visual indicada pelo autor para a massa de partículas é o grande organismo negro de nanomáquinas de *O Dia em que a Terra Parou*. Recriar a ideia abstrata com design original, sem reproduzir o modelo do filme.
- A rota contém cinturões de asteroides, data centers esquecidos, destroços espaciais, robôs hostis, plantas que crescem no vácuo e baleias espaciais ciborgues.
- Relés/fragmentos de relé são recompensas narrativas e de progressão; não são apenas moedas genéricas.

Não revelar a origem, o criador, a motivação, a natureza total, a forma definitiva ou o plano de Lari. Não inventar explicações cosmológicas incompatíveis com a história que está sendo escrita em paralelo. Use transmissões fragmentadas, sinais incompletos, ruínas, comportamentos e pistas visuais.

Não atribuir nome ou identidade definitiva à nave/piloto sem confirmação na lore. O K-7 está associado a Vértice/Chronos em sequências veiculares; não renomear automaticamente esta nave como K-7.

## 4. ROTA COMPLETA — SETE SEGMENTOS AUTORAIS

Construir uma fase contínua com início, meio e clímax. A rota pode ter variação determinística por seed em detalhes de formação, mas o ritmo, os segredos e os marcos narrativos devem ser autorados e reproduzíveis.

### Segmento 1 — Órbita terrestre
- A Terra deve ocupar grande parte do horizonte, com curvatura, nuvens, atmosfera, luz solar, satélites, elevadores orbitais e estruturas planetárias.
- Apresentar visualmente uma civilização futurista de nível tecnológico equivalente a Tipo III na escala de Kardashev: megastruturas orbitais, coletores estelares, anéis de infraestrutura, tráfego automatizado, estações e feixes de energia em escala astronômica.
- Não transformar isso em texto expositivo; a escala deve ser percebida pela composição visual.
- Introduzir inimigos simples e uma formação tutorial que ensine movimento, tiro, coleta e esquiva.

### Segmento 2 — Cinturão de asteroides
- Asteroides em profundidades distintas, sombras, fragmentos, campos de poeira e rochas com núcleos energéticos.
- Grandes formações devem criar corredores de navegação legíveis; obstáculos ambientais precisam ter silhueta e comportamento previsíveis.
- Introduzir o carregador mineral secreto que libera fragmento de relé quando destruído.

### Segmento 3 — Data center esquecido
- Servidores colossais, painéis mortos, antenas, cabos, torres de relé e pacotes de dados luminosos atravessando o espaço.
- Alguns sistemas continuam ativos sem fonte de energia aparente.
- Inimigos robóticos, torretas e drones com padrões de tiro diferentes.
- Um segredo exige destruir três nós de relé em uma mesma janela de encontro, antes que saiam da tela.
- Liberar uma arma de precisão/penetração por exploração ou loot controlado.

### Segmento 4 — Cemitério de destroços
- Cargueiros, satélites, módulos de estação e naves de guerra quebradas em escala monumental.
- O jogador deve atravessar corredores e estruturas parcialmente desmontadas.
- Um compartimento de carga contém arma especial; sua trava externa é destrutível e deve ser descoberta por observação.
- Introduzir inimigos pesados, sucateiros orbitais e minas.

### Segmento 5 — Jardim de vácuo
- Plantas e raízes metálicas/orgânicas crescendo em rochas e carcaças, com folhas, filamentos, esporos e flores luminosas.
- Baleias espaciais ciborgues atravessam o cenário como criaturas neutras, grandes e majestosas.
- Parasitas robóticos e cipós hostis atacam as baleias.
- Um segredo opcional recompensa proteger uma baleia, eliminando os parasitas sem ferir a criatura.
- A baleia não deve ser tratada como inimigo comum nem receber dano acidental por explosões do jogador.

### Segmento 6 — Primeira manifestação de Lari
- Pequenos losangos negros aparecem isolados, depois em linhas, enxames, espirais, répteis e aves.
- A geometria se reorganiza em tempo real, desmonta e recompõe partes.
- A presença deve alterar a leitura do ambiente: estrelas ocultadas, partículas convergentes, ruído de sinal e estruturas que parecem observar a nave.
- Um núcleo de ancoragem do enxame pode ser destruído para liberar energia vetorial ou um segredo.
- A composição deve sugerir que Lari está aprendendo com o comportamento do jogador.

### Segmento 7 — Aproximação de Sangue Frio
- Sangue Frio aparece ao fundo como destino visível, com escala planetária e identidade própria ainda não explicada.
- A manifestação de Lari fecha o corredor de aproximação.
- Reduzir o ruído visual do ambiente antes do chefe para aumentar a leitura e a antecipação.
- Iniciar a arena final sem interromper abruptamente o fluxo vertical.
- Ao vencer, abrir a rota de aproximação e registrar a chegada; não pousar.

## 5. CAMPO DE JOGO, CÂMERA E PROFUNDIDADE

Manter a saída 16:9 e a resolução lógica atual de 960×540. Como o gênero depende de leitura vertical, adotar um corredor central de combate mais estreito do que a tela inteira (proposta inicial: aproximadamente 440 px de largura), com áreas laterais não letais dedicadas a cenário, telemetria, objetivos, sinais e escala dos planetas. Ajustar a medida por teste, não por palpite cego.

- Nave, inimigos, projéteis hostis, pickups e colisões de gameplay permanecem dentro do corredor central.
- Elementos das laterais não podem parecer projéteis, pickups ou hitboxes.
- O campo deve permanecer centralizado e proporcional em qualquer tamanho de janela.
- O mouse/clique, se usado, precisa mapear coordenadas da tela para o canvas lógico e depois para o corredor de jogo.
- O HUD não pode ser escalado, distorcido ou deslocado pelo zoom cinematográfico.
- A câmera rola verticalmente com velocidade controlada; não usar scroll horizontal como eixo principal.
- A velocidade de scroll pode variar em transições e eventos, mas não deve avançar durante pausa, game over ou vitória.
- Incluir zooms breves e controlados em revelações de planeta, estruturas gigantes e entrada do chefe; nunca sacrificar legibilidade do campo de tiro.

### Camadas visuais e parallax

Implementar múltiplos planos reais, não apenas um fundo decorativo:
1. estrelas profundas quase imóveis;
2. nebulosas e poeira com parallax lento;
3. sol, planeta e luas com deslocamento independente;
4. megastruturas orbitais e anéis de energia;
5. cinturões, estações e data centers;
6. destroços e vegetação espacial em plano médio;
7. partículas/elementos próximos em alta velocidade;
8. nave, inimigos, projéteis, loot e efeitos;
9. HUD e indicadores.

Cada segmento altera paleta, densidade, iluminação, escala, direção de partículas e velocidade relativa. Use profundidade, oclusão, sombras, gradientes, brilho, transparência e perspectiva. A sensação deve ser de atravessar um espaço tridimensional, embora a simulação de combate continue 2D.

## 6. NAVE, MOVIMENTAÇÃO E CONTROLES

A nave deve ter aceleração, inércia curta, frenagem, limite de velocidade, resposta imediata e controle preciso. A velocidade da nave e a velocidade do scroll são sistemas distintos.

Controles contextuais padrão:
- WASD: deslocamento em duas dimensões.
- J ou clique principal: disparo contínuo.
- Ctrl: foco de precisão, reduzindo a velocidade de deslocamento para manobras finas.
- Shift: dash curto.
- B: Ruptura Vetorial.
- G: bomba/EMP.
- L: alternar arma desbloqueada.
- ESC: pausa.

Todos devem usar o sistema existente de remapeamento contextual `ship-topdown`. Não alterar os controles globais da plataforma 7.1/8.0.

Implementar suporte a perda de foco, pausa, retomada, teclas presas, repetição de ESC e touch como camada suplementar. A pausa congela scroll, IA, projéteis, animações de combate, temporizadores e recursos.

## 7. ARSENAL E ECONOMIA DE COMBATE

Arma inicial: **Canhão Vetorial**, disparo frontal confiável e munição infinita.

Armas desbloqueáveis, cada uma com silhueta e comportamento próprios:
- **Matriz Dispersora:** leque de tiros para grupos e alvos próximos.
- **Lança de Fase:** tiro concentrado que atravessa alvos alinhados.
- **Míssil Guiado:** busca inimigos com curva suave, sem perseguir alvos fora da tela indefinidamente.
- **Cadeia de Relé:** arcos que saltam entre inimigos próximos, com limite e feedback de encadeamento.

Cada arma deve possuir cadência, dano, velocidade, padrão, munição e comportamento visual/som próprio. O HUD mostra arma atual e munição. Ao esgotar munição, retornar de forma clara ao Canhão Vetorial. Não permitir munição negativa nem disparos gratuitos por troca rápida.

### Bombas/EMP
- Carga limitada e reabastecida por loot.
- Limpa ou neutraliza projéteis hostis na área visível e causa dano definido aos inimigos comuns.
- Deve ter animação expansiva, pulso de luz, distorção e feedback sonoro.
- Contra o chefe, respeitar regras explícitas de vulnerabilidade e partes destrutíveis; não ignorar telegraph, invulnerabilidade ou fase.
- Não apagar pickups, recompensas, segredos ou objetos neutros.

### Dash
- Curto, com cooldown e gasto pequeno de energia vetorial.
- Dá janela curta de evasão; não pode atravessar paredes ou limites do corredor.
- Não deve ser confundido com a habilidade especial.

## 8. HABILIDADE ESPECIAL — RUPTURA VETORIAL

Esta é a habilidade de assinatura da fase.

- Consome 100% da energia vetorial.
- A energia carrega lentamente por tempo, destruição de inimigos e células especiais.
- Sua recarga é deliberadamente mais lenta que o custo do dash; o dash não deve ser a forma mais eficiente de encher a barra.
- Ao ativar, a nave entra em supervelocidade temporal: a animação e o movimento do jogador aceleram, o combate desacelera visualmente, a câmera pode fazer um pulso mínimo e a nave executa uma sequência de ataques encadeados.
- Atacar todos os inimigos elegíveis que estejam visíveis dentro do corredor no instante da ativação, em sequência fluida, sem parar num limite arbitrário de alvos.
- Cada alvo é atingido no máximo uma vez por ativação.
- Não perseguir inimigos fora da tela nem atingir alvos que ainda não entraram.
- Não deixar a simulação congelada permanentemente; IA, projéteis, duração, câmera e retorno temporal devem convergir de forma determinística.
- A habilidade não deve atravessar o chefe nem destruir automaticamente suas partes invulneráveis. Contra Lari, aplicar dano somente se a parte estiver vulnerável; se não estiver, a ruptura pode limpar projéteis ou atingir estruturas secundárias explicitamente permitidas.
- Visual: rastro vetorial, afterimages, cortes luminosos, deslocamento de partículas, linhas de trajetória e som de compressão/ruptura. A estética deve ser rápida e elegante, não uma explosão de flashes que prejudique a leitura.
- Incluir opção de reduzir flashes preservando informação de gameplay.

## 9. INIMIGOS E FORMAÇÕES

Cada inimigo tem função de gameplay e comportamento distinto. Incluir pelo menos:
- dardos de interceptação;
- alas de formação;
- drones de data center;
- torretas de relé;
- carregadores minerais;
- travas de carga;
- sucateiros orbitais;
- cipós de vácuo;
- baleias espaciais ciborgues;
- serpentes de losangos;
- aves de enxame;
- enxames de nano-losangos;
- âncoras da singularidade.

Regras:
- Cada inimigo entra em tela, executa sua função e sai ou é destruído.
- Nunca disparar de trás/fora do campo de forma injusta.
- Inimigos não surgem instantaneamente no meio do campo já atirando: usar sinal visual/telegraph e tempo de reação.
- Padrões devem ter espaços seguros e trajetórias legíveis.
- Diferenciar tiro direcionado, leque, radial, minas, linhas, varreduras e padrões de formação.
- A dificuldade cresce por combinação de comportamentos, não apenas pelo aumento de velocidade ou vida.
- Inimigos neutros devem ter regras explícitas de provocação e imunidade a dano colateral quando necessário.
- Indicar dano por flash curto, partículas, shake moderado e barra/indicador de resistência quando fizer sentido.
- Grandes inimigos devem ter hitbox menor que a silhueta visual quando isso ajudar a justiça; documentar o núcleo de colisão.

## 10. LOOT, RELÉS, SEGREDOS E RECOMPENSAS

Inimigos podem carregar loot com chance controlada e tabela ponderada:
- pontuação;
- fragmento de relé;
- núcleo;
- vida extra;
- blindagem azul;
- bomba/EMP;
- arma/munição;
- célula de energia vetorial.

As recompensas devem ser visíveis, coletáveis e ter animação/feedback. Respeitar limites de vida, armadura, bombas e munição.

Segredos autorais da rota:
1. Destruir o carregador mineral de núcleo azul no cinturão de asteroides.
2. Destruir os três nós do agrupamento de relés no data center antes que saiam de alcance.
3. Abrir o compartimento do cargueiro destruindo a trava externa no cemitério de destroços; liberar arma especial.
4. Proteger a baleia ciborgue eliminando parasitas sem atingir a criatura; liberar fragmento de relé.
5. Destruir a âncora do enxame de Lari; liberar energia vetorial/fragmento.

- Cada segredo tem ID estável, dica opcional, descoberta e conclusão separadas.
- Recompensas secretas são idempotentes e persistem após save/restore.
- Não premiar apenas por visitar a área ou matar inimigos genéricos.
- Relés coletados na missão devem ser convertidos em recompensa de campanha compatível com `player.relays`/sistema existente, sem duplicação.
- A vitória de primeira conclusão pode conceder recompensa definida e whitelisted (fragmentos de relé, núcleos, pontuação, vida ou desbloqueio de arma compatível). Rejogar atualiza recorde, mas não duplica recompensas permanentes.

## 11. CHEFE FINAL — LARI, A FORMA QUE SE RECOMPÕE

Criar um encontro colossal, visualmente memorável, composto de milhares sugeridos de nano-losangos negros. Não desenhar um bloco sólido genérico.

A silhueta alterna entre:
- serpente/reptiliano orbital;
- ave com asas segmentadas;
- massa geométrica em recomposição;
- núcleo singular cercado por partículas.

Partes destrutíveis propostas:
- asa esquerda;
- asa direita;
- espiral/coil reptiliana;
- núcleo de Lari.

Cada parte tem vida própria, janela de vulnerabilidade, reação à destruição e impacto no chefe. O núcleo só pode ser danificado quando a lógica do encontro abrir a janela correspondente.

Fases mínimas:
1. **Observação/sondagem:** formas menores, ataques espaçados, telegraphs longos.
2. **Adaptação:** forma de serpente/ave, padrões combinados, ataques laterais e linhas de losangos.
3. **Recomposição agressiva:** maior densidade, mas com corredores seguros e telegraphs claros.
4. **Exposição do núcleo:** janela de dano final, encerramento cinematográfico e dispersão da massa.

Ataques possíveis:
- HEX-WEAVE: leques e linhas geométricas;
- SERPENT-LANCE: lanças em sequência;
- AVIAN-SWEEP: varredura lateral das asas;
- anéis de pulso e enxames que fecham espaço.

Todos os ataques devem ter telegraph antes do dano. Não criar padrões impossíveis ou projéteis invisíveis. O chefe deve resumir os elementos aprendidos na fase, não apenas possuir muita vida.

Ao vencer:
- destruir a formação em camadas, não simplesmente sumir;
- tocar efeito visual/sonoro original;
- conceder recompensa uma única vez;
- concluir a missão na aproximação de Sangue Frio;
- registrar a pista de que Lari já está presente e aprendendo, sem revelar o mistério.

## 12. HUD, MAPA DE ROTA E INTERFACE

HUD sempre legível, separado do zoom:
- casco/vida;
- blindagem azul;
- vidas;
- bombas;
- arma e munição;
- energia vetorial;
- pontuação/combo;
- indicador do segmento/percentual de rota;
- barra e fase do chefe;
- fragmentos de relé e segredos descobertos.

Adicionar painel lateral com telemetria diegética e um registro compacto de objetivos/segredos. Não cobrir a área de combate.

Criar transições de segmento com nome e uma frase curta de lore, sem interromper o controle por tempo excessivo. A interface deve ensinar pelo uso.

## 13. ÁUDIO E FEEDBACK

Reutilizar o sistema de áudio de Brumaflor. Se houver assets originais disponíveis, usá-los. Caso contrário, sintetizar efeitos procedurais temporários apenas quando a arquitetura permitir; registrar quais sons são placeholders e não afirmar que há trilha final.

Criar feedback distinto para:
- tiro de cada arma;
- impacto em inimigo;
- destruição/explosão;
- coleta de relé/arma/vida/armadura/bomba;
- dash;
- Ruptura Vetorial;
- alerta de boss;
- telegraph de boss;
- parte destruída;
- vitória/derrota.

O áudio deve reforçar a escala e o ritmo, mas não encobrir alertas de perigo.

## 14. SAVE E INTEGRAÇÃO COM A CAMPANHA

- Usar o save existente schema 12 e o sistema `applyStageResult`.
- Não substituir o objeto inteiro do save por um objeto parcial.
- Preservar todos os campos desconhecidos e antigos.
- Se não existir save de campanha, manter recorde local da missão, sem criar perfil de campanha vazio.
- A vitória deve registrar `stageProgress` com ID estável, tentativas, conclusões, melhor tempo, pontuação e destino de retorno.
- Aplicar recompensa permanente apenas na primeira vitória.
- Derrota registra tentativa sem conceder prêmio de conclusão.
- Reiniciar a fase não duplica loot nem recompensas persistentes.
- A entrada da rota deve estar acessível pela campanha/menu e a saída deve retornar com segurança ao jogo principal.
- Não tornar a rota automaticamente um destino de viagem rápida da Computaflor antes da condição de descoberta adequada.

## 15. QUALIDADE, TESTES E AUDITORIA COM SUPERPOWERS

Usar as habilidades Superpowers pertinentes durante o processo: brainstorming (já resolvido pelo briefing detalhado e execução em uma tacada), writing-plans, using-git-worktrees, test-driven-development, systematic-debugging, requesting-code-review e verification-before-completion.

Antes de alterar:
- auditar branch, status, commits, módulos, assets e testes atuais;
- executar a suíte integral e registrar baseline;
- preservar todas as alterações já existentes nesta branch;
- criar plano incremental.

TDD obrigatório:
- escrever teste que falha;
- executar e observar falha correta;
- implementar a menor mudança;
- executar teste focal;
- executar suíte integral;
- registrar commit por tarefa.

Cobrir:
- scroll vertical e sincronização de coordenadas;
- corredor central, limites e resizing;
- spawn/entrada/saída de ondas;
- cada comportamento e padrão de projétil;
- hitboxes e colisão varrida;
- drops, coleta e limites de recursos;
- segredos e recompensas idempotentes;
- armas, munição e troca;
- dash e energia;
- Ruptura Vetorial contra 0, 1, muitos alvos, inimigos fora da tela, alvos repetidos e chefe;
- telegraphs, vulnerabilidade e partes do chefe;
- morte, vidas, reinício, pausa, blur e retomada;
- save antigo, save atual, save ausente, save corrompido e save de versão futura;
- remapeamento contextual sem alterar controles da plataforma;
- resolução, letterboxing, pointer mapping e zoom;
- redução de flashes e contraste de projéteis;
- retorno à campanha e progressão.

Depois:
- executar a suíte antiga e nova;
- `node --check` em todos os módulos JS;
- `git diff --check`;
- smoke test HTTP;
- abrir a fase em navegador real e realizar playtest jogável se o ambiente permitir;
- verificar ZIP extraído em pasta independente;
- gerar SHA-256;
- fazer revisão de código independente quando a ferramenta permitir; caso contrário, declarar self-review e sua limitação.

Não declarar playtest visual, arte aprovada, pacote executável ou funcionalidade concluída sem evidência.

## 16. ENTREGÁVEIS

1. Pacote integral Brumaflor 8.0 atualizado, com a campanha original preservada.
2. Código-fonte completo e módulos da rota.
3. Assets novos originais ou gerados proceduralmente, identificados em manifesto.
4. Estágio jogável da Terra à aproximação de Sangue Frio.
5. Todas as armas, drops, segredos, relés, bombas, vidas e Ruptura Vetorial.
6. Chefe final Lari em múltiplas fases.
7. Integração de progresso e save.
8. Relatório de arquitetura e decisões.
9. Changelog.
10. Manual de controles.
11. Relatório de testes e limitações.
12. Guia para criar o próximo estágio sem reescrever o motor.
13. Lista de arquivos criados/modificados.
14. ZIP integral e hash SHA-256.

## 17. PRIORIDADE FINAL

A fase deve ser visualmente grandiosa, rápida e legível. O jogador precisa sentir que atravessa um sistema solar futurista gigantesco enquanto enfrenta uma inteligência que está começando a tomar forma.

**Não basta a nave se mover e os inimigos aparecerem. O estágio precisa ter ritmo, identidade, leitura, risco, recompensa, segredos, surpresa, clímax e conexão real com Brumaflor.**

Preserve o que já funciona. Construa o novo em módulos. Teste o que afirma. Não invente a lore que ainda não foi revelada.

---

## 18. REFINAMENTOS DE DESIGN CONFIRMADOS PELA PESQUISA SHMUP

Aplicar os seguintes princípios ao estágio. Eles complementam e, quando houver conflito, especificam as decisões de jogabilidade já descritas acima.

### 18.1. Leitura e justiça do combate

- Manter o campo de combate vertical central com proporção lógica fixa. Não expandir o campo de jogo para preencher a tela widescreen; usar as laterais para telemetria, cenário e narrativa.
- Normalizar o vetor de movimento diagonal para que a velocidade resultante não exceda a velocidade cardinal.
- Oferecer modo Focus remapeável para movimentação mais lenta e precisa. O padrão inicial é ControlLeft (Ctrl), com o botão FOCO também disponível na interface de toque; o jogador deve poder remapear.
- Utilizar uma hitbox central pequena e consistente, distinta da silhueta visual da nave. Representá-la com um núcleo/cockpit central perceptível, sem criar um círculo enorme que confunda o limite de colisão.
- Manter a hitbox da nave centralizada e usar a mesma função geométrica para projéteis inimigos e contato com inimigos.
- Separar, por paleta, valor de luminância, forma e animação: projéteis hostis devem ser reconhecíveis contra explosões, pickups, inimigos e fundos.
- Desenhar projéteis hostis acima de inimigos, drops, explosões e partículas decorativas, mas abaixo do HUD.
- Inimigos fora da área visível não podem atirar. Um inimigo deve entrar, telegraphar, executar o padrão e só então sair.
- Nenhum obstáculo decorativo pode ser confundido com hitbox, projétil, inimigo ou pickup. Elementos não destrutíveis devem ter linguagem visual e feedback distintos.
- Cada padrão denso precisa preservar ao menos um corredor de esquiva verificável. Fazer testes determinísticos com posições adversas da nave.
- Ao perder uma vida, limpar projéteis hostis relevantes e conceder uma janela de invulnerabilidade suficiente para reposicionar. Evitar mortes em cadeia sem oportunidade de reação.
- A bomba precisa funcionar como defesa de emergência e como recurso ofensivo: conceder uma pequena janela de prioridade quando acionada no mesmo frame/intervalo imediato de colisão, sem conceder invulnerabilidade longa ou dano indevido ao chefe.

### 18.2. Ritmo e composição de waves

- Tratar cada wave como um pequeno problema espacial, não como uma lista aleatória de inimigos.
- Introduzir cada família de inimigos com baixa densidade, reapresentar seu padrão em variações e combiná-lo com padrões já conhecidos.
- Variar o ritmo entre trechos intensos e trechos de leitura/antecipação. Antes do chefe final, desacelerar o ritmo, abrir espaço de movimento e preparar narrativamente a ameaça.
- Não empilhar várias mecânicas inéditas em uma única wave. Cada nova família deve ser compreendida antes de ser combinada com outras.
- Usar formações, ângulos, lanes e padrões legíveis: aimed, static e random com randomização controlada; não usar aleatoriedade para criar ataques inevitáveis.
- Enemy movement pode ser scripted e determinístico, com variação estética de seed. Não fazer o comportamento errático alterar a justiça da esquiva.
- Manter hit feedback claro em inimigos e partes de chefe: sparks, fragmentos, deslocamento, brilho breve ou som; reduzir flashes em modo acessível.

### 18.3. Movimento e especial

- A nave deverá ter banking sutil de acordo com a direção horizontal, afterimages, rastros de motor e aceleração visual, sem mudar sua hitbox.
- O modo Focus reduz a velocidade para esquivas pequenas; não altera a orientação vertical ou a direção da câmera.
- A Ruptura Vetorial deve dilatar o tempo dos inimigos e projéteis, acelerar a nave e executar a cadeia de ataques com afterimages e cortes vetoriais. O scroll vertical continua avançando para preservar a travessia.
- A Ruptura consome 100% da energia vetorial. A regeneração passiva é baixa; near-miss pode conceder uma pequena quantidade limitada e uma vez por projétil.
- Abates causados pela própria Ruptura não devolvem energia vetorial. Se não houver alvo hostil elegível, a habilidade falha sem gastar energia.
- A habilidade não pode ferir baleias não provocadas, civis ou entidades protegidas. Bombas obedecem à mesma regra.
- Incluir modo de flashes reduzidos, mantendo os sinais essenciais de dano, telegraph e invulnerabilidade com menor intensidade e sem pulsações rápidas.

### 18.4. Loot e campanha

- Relé, núcleo, vida, blindagem, bomba, arma, munição e célula vetorial devem ser drops ou recompensas secretas concretamente coletadas/desbloqueadas.
- Nunca conceder recompensas permanentes genéricas apenas porque o jogador encerrou a tela. O resultado precisa refletir o que foi de fato coletado, os segredos completados e o chefe derrotado.
- O chefe entrega uma recompensa própria uma única vez ao ser derrotado. A derrota abre o corredor final; a vitória da missão só ocorre quando a nave alcança o limite de chegada de Sangue Frio.
- O cluster secreto dos três nós de relé precisa existir em uma única wave identificável, permanecer simultaneamente acessível dentro do viewport e permitir que os três sejam destruídos antes de saírem de alcance.
- O perfil de armas e munição da nave persiste no registro `spaceRouteProgress` do save da campanha, separado do arsenal de armas terrestres.
- A conclusão e a concessão de recompensas são idempotentes; replay atualiza recordes e progresso, mas não duplica recompensas de primeira conclusão.
- A rota não deve gravar o estado transitório do veículo sobre a posição/checkpoint do personagem principal.

---

## 19. REFERÊNCIAS DE PESQUISA E CRITÉRIOS DERIVADOS

Utilizar as referências como conhecimento de design, não como instrução para copiar código, arte, layout, música ou conteúdo protegido.

### Jogos e documentação oficial

- Acrobat Mission, OpenRetro: https://openretro.org/snes/acrobat-mission
- Acrobat Mission, Arcade History: https://www.arcade-history.com/?id=31&n=acrobat-mission-model-am91073&page=detail
- Star Fox 64 3D, manual oficial Nintendo: https://csassets.nintendo.com/noaext/image/private/t_KA_PDF/manual-3DS-star-fox-64-3D-en?_a=DATAg1AAZAA0#page=11
- Iwata Asks: Star Fox 64 — conversas sobre ambição cinematográfica e cenas de ficção científica interativas: https://www.nintendo.com/en-gb/Iwata-Asks/Iwata-Asks-Star-Fox-64/Vol-1-Star-Fox-64-3D/4-Star-Fox-2-that-Almost-Was/4-Star-Fox-2-that-Almost-Was-220966.html

### Comunidade, design e desenvolvimento informal

- Shmupindex — diretório de documentação e ferramentas do gênero: https://shmupindex.com/dev
- Boghog's Bullet Hell Shmup 101 — área de jogo, hitbox, movimento, bombas, visibilidade de projéteis, padrões e ritmo: https://shmups.wiki/library/Boghog%27s_bullet_hell_shmup_101
- Sparen's Danmaku Design Studio — teoria interativa de padrões de projéteis: https://sparen.github.io/ph3tutorials/danmakudesign.html
- Attilio Carotenuto, “Designing smart, meaningful SHMUPs” (Game Developer, 2015): https://www.gamedeveloper.com/design/designing-smart-meaningful-shmups
- Michael Molinari, “The Anatomy of a Shmup” (Game Developer, 2010): https://www.gamedeveloper.com/design/the-anatomy-of-a-shmup
- Comunidade r/shmups — discussão prática sobre legibilidade de nave, hitbox e contraste: https://www.reddit.com/r/shmups/comments/1vldkvq/how_readable_is_this_shmup_level_and_boss/

### Pesquisa acadêmica

- Bruno Baère Pederassi Lomba de Araujo e Bruno Feijó, “Evaluating dynamic difficulty adaptivity in shoot’em up games”, SBGames 2013, PUC-Rio: https://www.sbgames.org/sbgames2013/proceedings/comp/26-full-paper.pdf
- “Talakat: Bullet Hell Generation through Constrained Map-Elites”, GECCO 2018: https://arxiv.org/pdf/1806.04718

### Como aplicar as referências

- A pesquisa acadêmica de dificuldade adaptativa é referência para avaliar relação entre desafio e habilidade, não autorização para alterar padrões de ataque sem controle do jogador.
- Os artigos informais de design são observações e princípios práticos, não leis universais. Validar cada decisão com playtest.
- A comunidade enfatiza leitura da nave, hitbox central, contraste e feedback; manter isso como prioridade em meio à direção artística pictórica de Brumaflor.
- Star Fox serve como referência de escala, composição, câmera e espetáculo. A modalidade implementada continua sendo um vertical scrolling shooter 2D/2.5D, não um rail shooter horizontal ou 3D all-range.

## 20. CRITÉRIO DE PRONTO PARA O ESTÁGIO

A rota só está pronta para teste humano quando:
- começa visualmente na órbita da Terra e a Terra recua atrás da nave;
- o scroll e o campo de combate permanecem verticais até a chegada a Sangue Frio;
- cada segmento tem sua paleta, plano de parallax, cenário, inimigos e ritmo próprios;
- as ondas ensinam e recombinam padrões sem criar situações inevitáveis;
- o jogador consegue distinguir nave, hitbox, inimigos, projéteis, drops e cenário;
- todas as recompensas exibidas são alcançáveis e persistem corretamente;
- segredos de relé, arma e proteção de baleia podem ser descobertos;
- a Ruptura Vetorial é espetacular, cara, curta, legível e incapaz de se auto-recarregar;
- o chefe apresenta fases legíveis, partes vulneráveis e ataques anunciados;
- derrotar o chefe não termina a missão antes da travessia final;
- a página pode ser aberta, pausada, remapeada, reiniciada e encerrada sem quebrar a campanha principal.

## Refinamentos de fairness e legibilidade incorporados após a revisão

- A baleia ciborgue é uma criatura protegida enquanto neutra: não telegrapha nem dispara, não é alvo automático de mísseis, bombas ou Ruptura Vetorial. Um disparo direto do jogador pode provocá-la e invalida o segredo de proteção.
- Projéteis hostis devem ser renderizados acima de boss, explosões, partículas e pickups. A nave fica acima dos projéteis para manter a leitura do hitbox. Nenhum efeito de explosão pode cobrir uma ameaça ativa.
- Destruir inimigos, partes de Lari e o chefe deve gerar explosões localizadas com escala e cor próprias; evitar flashes de tela inteira.
- A Ruptura Vetorial pode atingir a parte atualmente exposta de Lari, mas nunca uma parte oculta ou invulnerável. A bomba segue a mesma regra.
- A última formação comum deve ser seguida por uma janela curta de antecipação antes da entrada do chefe, sem deixar a fase vazia por tempo excessivo.
- Se o save mudar em outra aba entre a leitura e a gravação, abortar a escrita e preservar o save concorrente; nunca sobrescrever dados mais novos.
