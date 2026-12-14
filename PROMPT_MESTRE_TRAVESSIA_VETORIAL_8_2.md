# PROMPT MESTRE — BRUMAFLOR 8.2
## Travessia Vetorial: estabilidade, combate, obstáculos e recompensas

Você está trabalhando no projeto existente **Brumaflor**, especificamente na fase **Travessia Vetorial · Terra → Sangue Frio**. Esta solicitação é uma atualização incremental da versão 8.1 aprovada, não uma reconstrução.

## 1. Regra absoluta de preservação

Use como base a versão 8.1 aprovada e mantenha intactos todos os elementos que já foram validados:

- extensão da fase: 96.000 unidades de mundo;
- 13 setores, com doze setores antes de Lari e a aproximação final de Sangue Frio;
- câmera vertical, zoom progressivo do panorama terrestre e paralaxe já aprovados;
- imagem panorâmica fotográfica, spritesheet da nave, artes existentes, paletas, Hub, menus, layout, HUD compacto e fluxo de campanha;
- tamanho atual do Fragmento de Lari e sequência de entrada após a formação negra;
- controles de movimento WASD, disparo J/clique, bomba G, Ruptura Vetorial B, dash Shift, troca de arma L e pausa Esc, salvo a mudança de foco descrita adiante;
- esquema de save atual e compatibilidade com o progresso da campanha.

**Não redesenhe a fase. Não substitua artes. Não encurte o percurso. Não reescreva a engine.** Não faça refatorações gerais que não sejam necessárias às funcionalidades listadas. Preserve os nomes e interfaces existentes sempre que possível.

## 2. Ordem obrigatória de trabalho

1. Ler a implementação atual, os testes, os documentos da versão 8.1 e os commits/diffs disponíveis.
2. Reproduzir ou isolar a causa da lentidão antes de alterar o código.
3. Formular uma hipótese específica para cada defeito e escrever um teste que falhe antes da correção.
4. Implementar uma mudança por vez.
5. Executar testes focados após cada mudança.
6. Executar a suíte completa, verificações de sintaxe, `git diff --check` e smoke test da rota.
7. Revisar o diff para garantir que nenhum elemento consolidado foi removido.
8. Empacotar somente depois das verificações e documentar qualquer teste que não pôde ser executado.

Não declare que um defeito visual foi corrigido apenas porque o código mudou. Separe claramente: teste lógico automatizado, teste de renderização, teste de navegador e teste humano.

## 3. Problema de desempenho antes de Lari

O jogador observou lentidão durante a segunda sequência da formação negra, imediatamente antes dos Fragmentos de Lari. Um véu rosa parecia cobrir a imagem. A lentidão persistia após derrotar Lari, alcançar Sangue Frio e reiniciar a jornada.

Investigue especialmente:

- efeitos de tela e gradientes radiais de grande área;
- duplicação da formação da singularidade durante o crossfade dos setores `lari-first-manifestation` e `nano-diamond-corridor`;
- alocações por quadro, geometrias recriadas, sombras, `shadowBlur`, `globalCompositeOperation`, filtros e partículas;
- recursos que não são limpos quando a missão reinicia;
- loops de `requestAnimationFrame` duplicados e listeners registrados repetidamente;
- estado persistente de renderer ou de missão que não seja reinicializado.

A solução preferida é eliminar trabalho duplicado e caro no trecho exato, não desligar todos os efeitos da fase. A formação negra precisa continuar reconhecível, com aparência escura e movimento sutil. Evite um gradiente rosa translúcido de tela inteira ou brilho radial de grande área redesenhado a cada quadro. Se dois setores se sobrepõem, desenhe a singularidade uma única vez por quadro, usando o blend apropriado. Geometrias fixas devem ficar fora do loop de renderização.

A reinicialização da missão deve criar um estado novo e limpar arrays de inimigos, projéteis, partículas, asteroides, blocos, pickups, eventos e flags da batalha anterior. Não crie um segundo loop de animação ao reiniciar.

## 4. Orientação da nave

A nave está girando levemente em torno do próprio eixo quando avança ou recua. Corrija a seleção de quadros da spritesheet:

- movimento vertical para frente/trás: quadro neutro, nave alinhada ao eixo vertical;
- deslocamento lateral para a direita: quadro de inclinação à direita;
- deslocamento lateral para a esquerda: quadro de inclinação à esquerda;
- dash, Ruptura Vetorial e dano: preservar seus quadros/efeitos específicos;
- não aplicar rotação contínua baseada em `vy`.

Não edite a spritesheet sem necessidade. Corrija primeiro a lógica de seleção de quadro.

## 5. Controles

Mude o padrão de foco preciso de Ctrl para **K (`KeyK`)** no perfil contextual `ship-topdown`. Atualize todas as instruções visíveis da missão, telas de ajuda, manuais e testes. O foco deve continuar remapeável e não pode alterar o perfil de controles do modo plataforma ou de outros veículos.

## 6. Inimigos e ondas

Aumente a densidade e a variedade de inimigos ao longo da rota, não apenas na última batalha. Reutilize os arquétipos já implementados e seus comportamentos reais: interceptação, formação, strafe, sentinela, deriva, investida, cipó oscilante, fauna neutra, serpente, ave, enxame e âncora.

A formação negra final antes de Lari deve ter pelo menos cinco inimigos e pelo menos três tipos diferentes. Ela precisa continuar funcionando como um gate: a câmera para, a formação permanece na área de combate e Lari só entra depois que todos os inimigos desse grupo forem derrotados. A intro de Lari deve ocorrer uma única vez.

Não destrua o segredo dos três nós de relé. Preserve três torretas de relé na onda dedicada ao segredo. Controle a quantidade de inimigos simultâneos para não produzir picos desnecessários; use o smoke test de múltiplas seeds para provar isso.

## 7. Asteroides e obstáculos móveis

Os asteroides devem ser obstáculos físicos reais, não apenas decoração:

- todos os asteroides sólidos podem colidir com a hitbox da nave, mesmo quando não carregam loot;
- o contato aplica dano respeitando blindagem, invulnerabilidade e cooldown já existentes;
- os asteroides atravessam o campo com movimento lateral e vertical, exigindo manobras e escolha de rota;
- podem ser destruídos pelo disparo, com recompensa apenas quando o asteroide realmente possui loot;
- manter geração determinística por seed e remoção dos objetos fora da área ativa.

Distribua campos de asteroides em diferentes trechos da rota, evitando que a fase inteira vire um corredor congestionado. Preserve janelas claras para esquiva. Não gere centenas de objetos ativos ao mesmo tempo.

## 8. Cenário destrutível e loot

Adicione módulos/caixas de suprimento como objetos de cenário, em grupos de três, distribuídos em trechos intermediários da fase:

- cada bloco deve ter posição de mundo, dimensões, resistência e estado de destruição;
- tiros do jogador devem acertar o bloco e reduzir sua resistência;
- ao ser destruído, o bloco gera feedback visual breve e um pickup único;
- loot possível: pontuação, blindagem, bomba, vida ou energia vetorial;
- colisão física com a nave deve causar dano respeitando o sistema existente;
- bloco destruído não pode continuar colidindo, renderizando ou concedendo loot;
- o sistema deve ser determinístico por seed e limpo ao reiniciar.

Destruir os três blocos de um mesmo cluster revela um segredo. Esse segredo concede uma vida extra. O jogador deve conseguir entender visualmente que os blocos podem ser destruídos e que pertencem ao mesmo conjunto.

## 9. Segredos, vidas e continue pós-Lari

Preserve os segredos já existentes e adicione o segredo do cluster de suprimentos. Não transforme todos os drops em recompensas garantidas.

Depois de derrotar Lari, antes da chegada a Sangue Frio, gere uma cápsula de continue identificável e coletável. A cápsula concede uma retomada extra. Se as vidas acabarem e houver continue disponível:

- consumir exatamente um continue;
- restaurar o casco conforme a regra de respawn já existente;
- reposicionar a nave em uma posição segura;
- conceder breve invulnerabilidade;
- limpar projéteis hostis próximos;
- não duplicar o continue nem permitir consumo repetido no mesmo evento.

A cápsula pós-Lari deve ser concedida uma única vez por vitória, não a cada atualização de quadro. O HUD deve mostrar a quantidade de continues. Não sobrescreva saves de campanha com estados temporários da missão.

## 10. Integração e critérios de aceitação

Considere a atualização aprovada somente quando:

1. `KeyK` for o foco padrão e os controles continuarem remapeáveis.
2. A nave permanecer vertical em movimento vertical e inclinar somente lateralmente.
3. A formação da singularidade for desenhada uma vez por quadro e não alocar o gradiente rosa caro.
4. A rota continuar com 96.000 unidades e 13 setores.
5. A formação final tiver ao menos cinco inimigos e três arquétipos, sem quebrar o gate de Lari.
6. Os três relés do segredo antigo continuarem destruíveis e contáveis.
7. Asteroides sem loot causarem colisão e os três campos aparecerem em coordenadas de rota previstas.
8. Blocos de suprimento puderem ser destruídos, liberarem loot único e revelarem o segredo de vida extra ao destruir os três.
9. A vitória sobre Lari gerar uma cápsula de continue uma única vez; coleta e consumo funcionarem.
10. A fase chegar ao estado de vitória em Sangue Frio em pelo menos dez seeds diferentes.
11. A contagem de inimigos ativos e o custo de atualização permanecerem limitados.
12. Nenhuma arte, panorama, HUD, Hub, menu, comprimento de fase ou estrutura de campanha previamente aprovada for alterada sem solicitação explícita.

## 11. Testes obrigatórios

Executar todos os arquivos `test-*.mjs` da raiz do projeto. Incluir testes específicos para:

- ausência de gradiente radial rosa no render da singularidade;
- quantidade limitada de operações geométricas no render da singularidade;
- quadro da nave em movimento vertical e lateral;
- default `KeyK` e isolamento do perfil `ship-topdown`;
- densidade/variedade de ondas e gate pré-Lari;
- asteroide sólido sem loot causando dano;
- asteroides em cada campo de rota;
- destruição de blocos, drops únicos e segredo do cluster;
- coleta do continue e uso após esgotar as vidas;
- reinício com estado limpo;
- simulação de rota completa em múltiplas seeds.

Executar também `node --check` para os módulos JavaScript/MJS, `git diff --check`, HTTP smoke para `space-route-02.html`, `index.html` e os assets críticos, além de validar o ZIP com `unzip -t`.

## 12. Entrega

Entregar:

- ZIP completo da fase/projeto, com todos os assets necessários;
- checksum SHA-256;
- relatório de auditoria com causa investigada, alterações, testes e limitações;
- changelog;
- este prompt mestre atualizado.

Se o navegador real ou o hardware gráfico não estiver disponível, declarar isso explicitamente. Não inventar FPS, não afirmar que a lentidão foi eliminada em GPU real sem teste humano. Solicitar que o jogador teste especialmente a segunda formação negra, o pós-Lari e o reinício da jornada.
