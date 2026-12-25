# PROMPT MESTRE — BRUMAFLOR 8.0 / TRAVESSIA VETORIAL
## Correção do congelamento antes de Lari, expansão de percurso e sensação de velocidade

Atue como uma equipe sênior de engenharia de jogos, gameplay, rendering 2D, game design, level design e QA. Trabalhe diretamente sobre o projeto existente, com alterações pequenas, justificadas, testadas e reversíveis.

---

## 0. BASE OBRIGATÓRIA — NÃO NEGOCIÁVEL

**Use exclusivamente como ponto de partida o pacote `BRUMAFLOR_8_0_ROTA_02_FRAGMENTO_LARI_HUB.zip`, a versão anterior ao pacote `BRUMAFLOR_TRAVESSIA_VETORIAL_PATCH.zip`.**

- Extraia uma cópia limpa do ZIP anterior e confira sua integridade antes de editar.
- Crie uma branch/worktree isolada a partir dessa cópia.
- **Não use o conteúdo, os arquivos, as alterações ou os valores do pacote `BRUMAFLOR_TRAVESSIA_VETORIAL_PATCH.zip`.** Não faça cherry-pick nem reaproveite partes desse patch.
- Não misture arquivos de outras versões ou workspaces.
- Antes de alterar qualquer coisa, registre o hash do pacote-base, a estrutura de arquivos, a branch, os testes e os valores originais de câmera, rota, setores, waves e chefe.
- Preserve a campanha terrestre, o Hub Central, menus, controles, save schema 12, inventário, progressão, arsenal e integração existentes. Não reescreva a engine principal.
- Não adicione frameworks, bundlers ou dependências de runtime.

O usuário aprovou visualmente a versão-base anterior e rejeitou a direção visual do patch posterior. Portanto, **preservar a apresentação original da versão-base é requisito central**.

## 1. OBJETIVO E ORDEM DE PRIORIDADE

A Travessia Vetorial precisa ficar mais longa, rápida, espacial e envolvente, sem perder a identidade visual já aprovada.

Prioridades, nesta ordem:

1. Corrigir o congelamento que ocorre **antes de a batalha contra o Fragmento de Lari começar**.
2. Garantir que a sequência de inimigos pretos/poderosos possa ser enfrentada e concluída, e que a entrada do Fragmento aconteça normalmente.
3. Triplicar o percurso de viagem antes da primeira aparição de Lari e aumentar a quantidade de setores.
4. Corrigir a direção e a velocidade aparente de todos os elementos ambientais: estrelas, asteroides, data centers, destroços e baleias.
5. Manter a imagem de fundo original e desacelerar o zoom até que ele termine exatamente na chegada a Sangue Frio.
6. Aumentar o dinamismo, a variedade de encontros e a distribuição de munição/itens.
7. Remover as bordas artificiais dos jardins espaciais.

Não começar por ajustes de vida, dano ou tamanho do chefe. O primeiro problema é o congelamento anterior ao combate.

---

## 2. BUG CRÍTICO — CONGELAMENTO NA SEQUÊNCIA PRÉ-LARI

### Sintoma relatado pelo jogador
A fase avança normalmente até a sequência de inimigos mais poderosos, pretos, que aparece imediatamente antes do Fragmento de Lari. **No momento em que essa formação entra em cena, o jogo congela. A luta contra o Fragmento nem chega a começar.**

Não confundir esse defeito com a batalha do chefe travando durante o combate. O ponto de falha informado é a transição entre a última sequência de inimigos comuns/poderosos e a entrada cinematográfica do Fragmento.

### Investigação obrigatória antes de corrigir
Use o fluxo Superpowers de depuração sistemática e TDD. Não suponha que a causa seja HP, hitbox ou duração de vulnerabilidade.

1. Reproduza a fase desde o início até a sequência pré-Lari usando seeds determinísticas. Registre a seed, o setor, o ID da wave e o `worldY` exato em que o congelamento começa.
2. Compare o último estado funcional, o primeiro estado lento e o primeiro estado congelado.
3. Instrumente temporariamente as fronteiras do fluxo: entrada da wave, criação dos inimigos, atualização de inimigos, geração/atualização de projéteis, colisões, partículas, renderer, início da apresentação de Lari e criação do boss.
4. Registre, por frame, ao menos: quantidade de inimigos ativos, inimigos recém-criados, projéteis do jogador, projéteis hostis, asteroides, pickups, partículas, eventos de câmera, tempo de atualização e tempo de renderização.
5. Verifique especificamente:
   - loops que podem não terminar ou percorrer coleções que crescem durante a iteração;
   - criação duplicada da última wave ou criação repetida do Fragmento;
   - eventos/flags de apresentação que não mudam de estado;
   - atualizações recursivas ou chamadas repetidas de `spawnBossIfNeeded`;
   - crescimento sem limite de inimigos, projéteis, partículas, afterimages ou eventos;
   - ordenações, filtros, colisões ou buscas aninhadas que se tornam excessivamente caras com o enxame preto;
   - valores `NaN`, `Infinity`, coordenadas inválidas, `dt` extremo ou deltas não limitados;
   - discrepância entre coordenadas de mundo e tela na última formação;
   - renderer fazendo trabalho excessivo para a formação, partículas ou singularidade;
   - estado de pausa, intro, câmera ou progressão que bloqueie o loop;
   - dependência de uma wave anterior que nunca é marcada como concluída.
6. Compare a sequência pré-Lari com waves anteriores que funcionam. Localize a primeira divergência observável e documente a causa-raiz.
7. Só depois de encontrar a causa, escreva um teste de regressão que falhe reproduzindo o defeito. Veja esse teste falhar pelo motivo correto antes de corrigir o código.

### Fluxo de encontro exigido
Implemente uma máquina de estados explícita e idempotente para o fim da rota:

`APPROACH → LAST_PRE_BOSS_WAVE → CLEAR_PRE_BOSS_WAVE → BOSS_INTRO → BOSS_ACTIVE → BOSS_DEFEATED → BLOOD_COLD_APPROACH → VICTORY`.

- A última formação preta/poderosa deve ser uma wave comum, com início e fim claros, inimigos atacáveis e telegraphs legíveis.
- Não iniciar a apresentação de Lari enquanto a última wave ainda estiver em processo de criação ou atualização.
- A apresentação só começa depois que a condição de conclusão da wave for satisfeita. Se a regra de design exigir que a wave seja totalmente derrotada, conferir que todos os inimigos foram removidos/derrotados e que não restam projéteis perigosos associados ao encontro.
- A intro de Lari deve ser executada **uma única vez**. O estado de intro não pode ser rearmado a cada frame.
- O Fragmento deve ser instanciado uma única vez, após a intro, e o estado `BOSS_ACTIVE` deve iniciar explicitamente.
- Não deixar a câmera ultrapassar o gatilho do encontro ou avançar para a chegada de Sangue Frio antes da resolução do boss.
- A derrota do Fragmento deve abrir a aproximação de Sangue Frio; a conclusão final só acontece quando a câmera completar o percurso restante.
- Pause, retomar, reiniciar, perder vida e reiniciar a fase não podem duplicar waves, boss, recompensas ou eventos.
- Se o jogo detectar uma condição impossível, registrar diagnóstico útil; não ficar em loop silencioso.

### Critérios de aceite do bug
- Rodar a fase completa, desde o início, até a sequência pré-Lari com pelo menos 10 seeds distintas.
- A sequência preta deve entrar, agir, receber dano, ser derrotável e terminar sem congelamento.
- Lari deve surgir depois da sequência, iniciar a batalha e poder ser derrotado.
- Após vencer, o jogo deve continuar até Sangue Frio e concluir a fase.
- Medir tempos de update/render e quantidade máxima de entidades na região crítica. Não aceitar crescimento infinito nem picos que interrompam o frame loop.
- Testar também a transição com o jogador usando disparo contínuo, dash, Ruptura Vetorial, bomba, arma secundária, pausa e reinício.

**Não mascarar o defeito pulando a formação preta, removendo a manifestação de Lari, teleportando o jogador para depois do encontro ou exibindo uma tela de vitória antecipada.**

---

## 3. TRIPLICAR A VIAGEM ANTES DE LARI E AUMENTAR OS SETORES

Na versão-base, a última wave de Lari está posicionada aproximadamente em `worldY = 28140`, e a rota tem cerca de 30.000 unidades. O pedido é triplicar o percurso de viagem **antes da primeira aparição de Lari**.

### Interpretação numérica obrigatória
- Levar a distância desde o início até a primeira aparição de Lari para aproximadamente **3 vezes a distância atual** — referência inicial de cerca de `84.420` unidades, ajustável apenas para manter divisões de setor limpas.
- Isso significa triplicar o trajeto pré-Lari, não apenas adicionar 3% ou 3 setores e não reduzir o percurso existente.
- Manter uma aproximação pós-chefe suficiente para que Sangue Frio se revele gradualmente e a fase termine com a chegada ao planeta. Não encerrar a fase imediatamente ao derrotar o Fragmento.
- Recalcular `routeLength`, limites de câmera, gatilhos de wave, setores, segredos, caches, progressão, telemetria, minimapa e condição de vitória com base no novo percurso.

### Setores
- Aumentar a rota para **pelo menos 12 setores jogáveis antes da entrada de Lari**, além do trecho de aproximação pós-chefe.
- Reaproveitar e expandir os ambientes já existentes: órbita terrestre, região cislunar, cinturões de asteroides, infraestrutura orbital, data centers esquecidos, cemitério de destroços, corredores de satélites, jardins de vácuo, migração de baleias ciborgues e regiões de manifestação de nano-losangos.
- Distribuir os temas pelos 12 ou mais setores com identidade, paleta, composição, perigos, encontros e respiros próprios. Não criar 12 rótulos sobre o mesmo cenário repetido.
- Manter a progressão narrativa: o jogador percorre o espaço por bastante tempo antes de encontrar o Fragmento. As manifestações menores de Lari podem surgir gradualmente nos setores finais, mas não antecipar o combate principal.
- A sequência dos setores deve ser contínua. Não usar saltos de `worldY`, trechos vazios artificiais ou transições abruptas.
- Atualizar todos os limites e associações de segredos por ID de setor. Nenhum segredo pode continuar apontando para uma faixa antiga depois da expansão.

### Waves e ritmo
- Reposicionar e redistribuir waves ao longo do percurso expandido. Não manter todas as waves concentradas no início enquanto o mapa fica artificialmente comprido.
- Aumentar a quantidade de encontros em proporção ao novo trajeto, com variedade de formação e cadência. Manter IDs únicos e geração determinística por seed.
- Construir curvas de intensidade: aprendizado inicial, aumento gradual de densidade, encontros de risco/recompensa, momentos curtos de respiro, ondas combinadas e escalada pré-Lari.
- A última formação preta/poderosa deve ser um clímax de pré-chefe justo e legível, não uma massa simultânea de entidades que sobrecarrega a engine.
- Não deixar a fase monótona. Cada setor deve acrescentar alguma combinação nova de movimento, padrão hostil, obstáculo ou escolha de rota.
- O ritmo precisa continuar estimulante durante o aumento de duração. Priorizar variedade sobre multiplicar indiscriminadamente a quantidade de inimigos por frame.

---

## 4. MOVIMENTO AMBIENTAL — TODOS OS ELEMENTOS DEVEM FLUIR PARA BAIXO NA TELA

O jogador relata que data centers, baleias, asteroides e outros cenários intermediários parecem subir, enquanto deveriam passar para baixo junto com as estrelas. Isso destrói a sensação de deslocamento e faz o cenário parecer um oceano.

### Convenção visual obrigatória
- Adotar uma convenção única e documentada: no canvas, `screenY` cresce para baixo.
- Durante o avanço da nave, estrelas, asteroides, destroços, data centers, estruturas orbitais e baleias de cenário devem atravessar a tela **de cima para baixo**, como se a nave avançasse pelo espaço.
- Nenhuma camada ambiental deve mover-se para cima enquanto as demais avançam para baixo. Diferenças entre profundidades devem ser de velocidade, escala e paralaxe, não de sentido contraditório.
- Conferir as conversões `worldY ↔ screenY` e separar rigorosamente movimento em coordenadas de mundo de movimento de apresentação. Evitar aplicar o scroll duas vezes ou subtraí-lo em passes diferentes.
- Para cada tipo de objeto, testar a derivada da posição em tela durante vários frames: `screenY(t + dt) > screenY(t)` enquanto o objeto percorre a tela em direção ao jogador.
- Objetos grandes podem entrar pelos limites laterais ou pelo topo conforme o desenho do setor, mas sua passagem pelo campo visível deve seguir o fluxo geral para baixo.

### Parallax e sensação de velocidade
- Manter pelo menos três velocidades de profundidade coerentes: estrelas distantes lentas, estruturas/objetos médios com velocidade intermediária e asteroides/destroços próximos mais rápidos.
- Acrescentar streaks de estrelas e partículas direcionais discretas, com velocidade crescente nos momentos de aceleração e nas transições de setor.
- Objetos próximos devem ter maior escala, contraste e velocidade aparente; os distantes devem ser menores, mais suaves e mais lentos.
- Aumentar gradualmente a velocidade aparente ao longo da rota, sem alterar de forma injusta a velocidade dos projéteis hostis ou tornar a nave impossível de controlar.
- Criar acelerações breves em trechos próprios, com antecipação visual e retorno suave ao ritmo normal.
- Preservar a leitura de tiros, asteroides perigosos, pickups e hitbox da nave. Efeitos de velocidade nunca podem encobrir projéteis hostis.

### Remover a sensação de oceano
- O fundo deve continuar parecendo espaço profundo: preto/azul-noite, estrelas, profundidade, poeira cósmica e luzes pontuais.
- Evitar ondas, ondulações, faixas horizontais, gradientes claros extensos ou movimentos que pareçam correntes submarinas.
- Manter a textura/identidade do ambiente original. Não substituir o fundo por uma nova composição aquática ou por imagens inventadas.

### Ambientes intermediários
- Data centers e estruturas orbitais devem atravessar o campo de cima para baixo ou entrar pelas bordas e então seguir o fluxo da fase.
- Destroços devem ter trajetórias variadas, porém sempre coerentes com a direção geral da travessia.
- Baleias ciborgues devem cruzar o espaço de forma majestosa, com profundidade e escala perceptíveis, sem parecer que estão nadando em água. Não devem inverter o fluxo principal do cenário.
- Os jardins de vácuo não devem apresentar bordas retangulares, molduras, limites de textura, recortes evidentes ou paredes laterais. O ambiente deve preencher o campo sem uma moldura artificial.

---

## 5. ASTEROIDES — RESTAURAR E TORNAR A PASSAGEM PERCEPTÍVEL

- Restaurar uma presença frequente e visível de asteroides ao longo dos setores apropriados. O jogador deve voltar a atravessar cinturões e campos de rocha, não apenas ver estrelas vazias.
- Os asteroides devem entrar pelo topo ou pelos limites laterais e atravessar a tela de cima para baixo, em velocidades diferentes conforme a profundidade.
- Usar IDs, seed e coordenadas determinísticas para impedir teleporte, piscadas e mudança de população a cada faixa de progresso.
- Variar tamanho, rotação, velocidade, trajetória e profundidade. Asteroides próximos passam mais rapidamente e parecem maiores; os distantes deslocam-se lentamente.
- Alguns asteroides devem conter loot. Diferenciá-los pela aparência já existente, sem criar novas imagens. O loot deve ser concedido uma única vez quando o asteroide for destruído ou coletado conforme a regra atual.
- Asteroides com loot podem causar dano de contato e devem ter leitura visual suficiente para o jogador decidir se os enfrenta ou desvia.
- A colisão, o dano recebido, a destruição, a explosão e a recompensa precisam ocorrer uma única vez por asteroide.
- Não deixar asteroides presos fora da tela, reaparecendo de repente ou acumulando entidades invisíveis.

---

## 6. FUNDO ORIGINAL — ZOOM LENTO ATÉ A CHEGADA A SANGUE FRIO

**Manter exatamente a imagem de fundo aprovada na versão-base:**

`assets/space-route-02/earth-orbit-panorama.png`

- Não substituir, redesenhar, recortar em novas pranchas, dividir em novas artes, gerar imagens, importar imagens externas ou aplicar a composição visual do patch rejeitado.
- Remover somente qualquer duplicação vetorial/procedural da Terra que contradiga a imagem fotográfica, caso ainda exista na versão-base.
- Preservar a composição e o enquadramento originais da imagem.

### Interpolação do zoom
- O zoom precisa ser uma interpolação única, contínua e muito mais lenta.
- O primeiro keyframe é o primeiro quadro jogável da Travessia Vetorial.
- O último keyframe é o quadro de chegada a Sangue Frio, depois de derrotar Lari e percorrer a aproximação final.
- Distribuir toda a variação de escala pelo percurso completo da fase, não apenas pelo primeiro setor nem por um timer local que reinicia em cada bioma.
- Usar uma progressão normalizada por distância real da câmera: `progress = clamp(cameraY / routeLength, 0, 1)` ou equivalente que inclua corretamente o trecho pós-chefe.
- Manter a escala inicial e a escala final já estabelecidas na direção visual original, salvo necessidade técnica demonstrada. A mudança solicitada é principalmente a duração da interpolação, não um novo enquadramento.
- A curva deve ser suave, monotônica e sem saltos: não inverter o zoom, não reiniciar ao trocar de setor, não dar trancos quando o chefe surge e não alterar coordenadas físicas ou hitboxes.
- O zoom deve continuar durante a luta de Lari e terminar somente na chegada a Sangue Frio. A batalha não pode congelar o keyframe.
- Garantir que a Terra comece grande, recuada gradualmente durante toda a viagem e desapareça/saia naturalmente do enquadramento no momento narrativo adequado, enquanto Sangue Frio se aproxima.
- A chegada do planeta deve parecer consequência do avanço, com escala e paralaxe coerentes. Evitar revelar Sangue Frio cedo demais ou fazê-lo aparecer somente por fade repentino.

### Testes de câmera
- Verificar valores de escala no início, 25%, 50%, 75%, início da batalha, derrota do Fragmento e quadro final de chegada.
- A escala deve variar suavemente e de modo monotônico durante todo o percurso.
- Pausar, retomar, morrer e reiniciar não podem desalinhar o keyframe.

---

## 7. MUNIÇÃO, ITENS E RECOMPENSAS

- Aumentar a frequência de munição para todas as armas secundárias e distribuir pickups ao longo dos setores expandidos.
- Não concentrar munição apenas no início, nem depender exclusivamente de drops aleatórios.
- Criar pontos fixos/determinísticos de reposição em setores estratégicos, além de drops de inimigos e asteroides.
- Manter equilíbrio: armas potentes devem ter munição suficiente para serem usadas de forma perceptível, mas sem eliminar toda a necessidade de escolher alvos.
- Distribuir também blindagem, bombas/EMP, células vetoriais, vidas e fragmentos de relé em quantidades testáveis.
- Nenhum pickup pode surgir dentro de HUD, fora do campo, dentro de geometria inalcançável ou em posições que exijam dano inevitável.
- Garantir IDs únicos e recompensas idempotentes: reiniciar ou revisitar não pode duplicar recompensas persistentes.
- Atualizar HUD, minimapa e indicadores de estoque para refletir munição e armas corretamente.

---

## 8. COMBATE MAIS DINÂMICO E ADRENANTE

- Variar formações e padrões de ataque em vez de apenas aumentar HP e quantidade.
- Recombinar inimigos já existentes em ondas escalonadas, pinças, leques, ataques laterais, perseguições e padrões alternados.
- Aumentar a pressão por setor de maneira progressiva, sempre com telegraphs legíveis e janelas de esquiva reais.
- Inserir breves trechos de aceleração, campos de asteroides densos, passagens entre estações e encontros com múltiplas direções de ameaça.
- Evitar que muitos inimigos com ataques complexos entrem no mesmo frame. Escalonar spawns por pequenas janelas para manter desempenho e legibilidade.
- Manter o jogador ativo: alternar entre esquivar, mirar, interceptar alvos, destruir obstáculos, coletar munição e escolher riscos.
- Não alterar indiscriminadamente a física da nave, os controles da campanha terrestre ou o save global.
- O boss continua sendo um Fragmento secundário, não um chefe colossal. Preservar o tamanho e a concepção da versão-base. Não importar o redesign ou os valores do patch rejeitado.

---

## 9. ARQUITETURA, DESEMPENHO E QUALIDADE DO CÓDIGO

- Manter os módulos existentes e suas responsabilidades. Refatorar somente quando a causa-raiz exigir.
- Preferir dados declarativos para setores, waves, objetos ambientais e pickups.
- Evitar recomputar ou recriar arrays de entidades a cada frame sem necessidade.
- Remover projéteis, partículas, entidades e eventos expirados de forma previsível.
- Definir limites defensivos para partículas e projéteis sem ocultar ameaças importantes. Se houver pooling, mantê-lo simples e compatível com o código existente.
- Não usar `setInterval`, timers concorrentes ou loops secundários para controlar a fase.
- Não deixar o renderer alterar o estado de gameplay.
- Física, coordenadas de mundo, câmera e apresentação devem permanecer separadas.
- Não esconder erro com `try/catch` genérico nem suprimir exceções importantes.
- Remover logs temporários depois da investigação ou mantê-los atrás de um modo de diagnóstico desativado por padrão.
- Documentar valores de velocidade, escala, frequência de waves e limites em constantes/dados claros. Evitar números mágicos espalhados.

---

## 10. TDD E MATRIZ DE TESTES OBRIGATÓRIA

Escrever testes antes de cada correção ou recurso, observar as falhas esperadas e só então implementar.

### Testes do travamento e do encontro
- Reprodução determinística da formação preta/poderosa antes de Lari.
- A wave pré-chefe é criada uma única vez.
- Todos os inimigos da wave podem ser atualizados, atingidos, destruídos e removidos.
- A apresentação de Lari ocorre somente após o estado correto e uma única vez.
- O boss é instanciado uma única vez.
- A luta começa, avança por todas as fases e permite destruir as partes.
- Derrotar o boss abre a aproximação de Sangue Frio.
- A fase só declara vitória ao concluir a rota.
- Repetir, pausar, retomar e reiniciar não causa duplicação nem travamento.
- Rodar pelo menos 10 seeds distintas e registrar contagem máxima de entidades e tempo de frame na região crítica.

### Testes de extensão da fase
- O gatilho de Lari fica aproximadamente três vezes mais distante do início do que na versão-base.
- Há pelo menos 12 setores antes da primeira aparição de Lari.
- Cada setor possui limites coerentes, identidade e distribuição de waves.
- Segredos, munição, pickups, minimapa, HUD e chegada final usam as novas coordenadas.

### Testes de movimento ambiental
- Estrelas, asteroides, data centers, destroços e baleias percorrem a tela no sentido visual solicitado: de cima para baixo.
- Testar objetos distantes, médios e próximos com velocidades distintas, sem inversão de direção.
- Nenhum objeto teleporta quando a câmera cruza limites de setor.
- Não há bordas retangulares visíveis nos jardins.

### Testes de zoom
- O fundo é a imagem original `earth-orbit-panorama.png`.
- O keyframe começa no primeiro quadro e termina na chegada a Sangue Frio.
- A escala é contínua, monotônica e não reinicia ao trocar de setor ou entrar no boss.

### Testes de gameplay e regressão
- Armas, munição, pickups e recompensas continuam funcionando.
- Nave, dash, Ruptura Vetorial, bombas, colisões e projéteis não sofrem regressões.
- A campanha terrestre, os menus, Hub Central, saves e controles globais continuam funcionando.

### Verificações de release
- Executar a suíte completa existente e todos os novos testes.
- `node --check` em todos os módulos JS e MJS.
- `git diff --check`.
- Smoke HTTP de `index.html`, Hub Central e `space-route-02.html`.
- Validar `unzip -t` no pacote final.
- Fazer teste completo no navegador real, do início até a vitória, incluindo a formação preta, a batalha de Lari e a chegada a Sangue Frio.
- Não declarar playtest visual se ele não foi realmente realizado.

---

## 11. ENTREGÁVEIS

1. ZIP integral atualizado, construído exclusivamente sobre `BRUMAFLOR_8_0_ROTA_02_FRAGMENTO_LARI_HUB.zip`.
2. Código-fonte completo e assets originais preservados.
3. Relatório de causa-raiz do congelamento pré-Lari, com evidências do frame/estado que falhava.
4. Relatório de testes baseline e final, com contagens reais e seeds testadas.
5. Changelog e lista de arquivos criados/modificados.
6. Matriz de setores e waves atualizada.
7. Relatório de desempenho na sequência pré-Lari.
8. Manual/README atualizado com a duração estimada e controles.
9. SHA-256 do ZIP final.

## 12. CRITÉRIO FINAL DE PRONTO

A entrega só pode ser considerada pronta quando:

- A versão-base visual aprovada foi preservada.
- O percurso até Lari é aproximadamente três vezes maior e contém pelo menos 12 setores antes de sua aparição.
- O ambiente inteiro comunica avanço espacial: estrelas, asteroides, data centers, destroços e baleias fluem de cima para baixo, com profundidades e velocidades coerentes.
- A Terra usa a imagem original e o zoom avança lentamente durante toda a fase, terminando junto da chegada a Sangue Frio.
- A sequência preta/poderosa acontece, é jogável e termina sem congelamento.
- O Fragmento de Lari entra depois da sequência, a batalha inicia e pode ser vencida.
- Depois da vitória, o jogador atravessa a aproximação final e chega a Sangue Frio.
- O jogo não acumula entidades ou sofre picos de processamento que interrompam a partida.
- Campanha terrestre, Hub Central, saves, controles e progressão permanecem preservados.
- O relatório distingue claramente testes automatizados de playtest visual humano.

**Não entregue apenas uma promessa, um relatório ou uma alteração de números. Entregue uma fase jogável, contínua, mais extensa e mais rápida, cuja sequência pré-Lari, batalha e chegada final tenham sido realmente verificadas.**
