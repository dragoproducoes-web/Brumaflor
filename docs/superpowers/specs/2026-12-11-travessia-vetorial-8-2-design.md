# Travessia Vetorial 8.2 — Design

## Intent

Preservar a versão 8.1 aprovada da Travessia Vetorial e melhorar a estabilidade visual, a leitura da nave e a jogabilidade de rota sem alterar a extensão, os setores, a câmera ou a arte de fundo já validados pelo jogador.

## Goals

- Reduzir o custo de renderização da formação de singularidade antes de Lari e impedir que ela seja desenhada duas vezes durante a sobreposição de setores.
- Manter a nave alinhada ao eixo vertical durante avanço/recuo e inclinar somente em deslocamento lateral.
- Mudar o foco preciso padrão para `KeyK`.
- Aumentar densidade e variedade de inimigos, preservando a formação de três relés necessária ao segredo existente.
- Tornar todos os asteroides obstáculos físicos em três campos da rota.
- Adicionar módulos destrutíveis em grupos de três, com loot e segredo que concede uma vida.
- Liberar um continue coletável após a vitória sobre Lari.

## Non-goals

- Não alterar o comprimento de 96.000 unidades, os 13 setores, a progressão de câmera, a arte fotográfica panorâmica, a escala visual de Lari, o Hub, os menus gerais ou o formato de save da campanha.
- Não gerar nem substituir artes.
- Não refatorar a engine geral.

## Approaches

1. **Reduzir os efeitos da singularidade e consolidar a camada:** escolhido. Ataca o trecho visual suspeito com menor impacto na arte aprovada.
2. Remover a formação inteira: rejeitado, pois eliminaria um elemento visual importante do encontro.
3. Reduzir globalmente todos os efeitos e partículas: rejeitado, pois degradaria a apresentação de toda a fase sem evidência de que o custo global seja o problema.

## Implementation decisions

- A formação da singularidade é renderizada uma vez por quadro usando o maior blend dos dois setores sobrepostos; a geometria fixa foi movida para uma constante.
- O brilho radial rosa de grande área foi substituído por um contorno elíptico discreto e o número de partículas geométricas foi reduzido de 48 para 24.
- A seleção do quadro da nave foi extraída para uma função testável; o quadro vertical neutro é o padrão.
- Asteroides surgem em janelas de mundo fixas e determinísticas: 14.000–28.000, 48.500–55.500 e 70.500–79.000.
- Módulos de suprimento aparecem entre 31.000 e 79.000, em grupos de três, com colisão, resistência, destruição, partículas e drop.
- A cápsula de continue é liberada uma única vez por `resolveBossVictory`, que já é idempotente.

## Acceptance

- O foco padrão é `KeyK`.
- Movimento vertical da nave seleciona quadro 0; movimento lateral pode selecionar os quadros de bank.
- A formação pré-Lari contém pelo menos cinco inimigos e pelo menos três tipos.
- Asteroides sem loot também causam colisão.
- Os três blocos de um cluster podem ser destruídos e concedem loot; a destruição do cluster revela o segredo de vida extra.
- A cápsula pós-Lari pode ser coletada e um continue evita derrota quando as vidas acabam.
- A suíte completa permanece verde e a simulação de rota chega a Sangue Frio em dez seeds.

## Verification limitation

A validação automatizada cobre lógica, integração, sintaxe e carga geométrica da singularidade. O Chromium headless disponível neste ambiente não inicializou o subsistema gráfico e expirou antes de renderizar a página; portanto, FPS real e percepção visual devem ser confirmados no navegador do jogador.
