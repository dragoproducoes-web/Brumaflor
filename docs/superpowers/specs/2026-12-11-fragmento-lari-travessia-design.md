# Brumaflor — Fragmento de Lari e Travessia Vetorial

## Intenção
Consolidar a segunda fase como parte navegável da estrutura de fases de Brumaflor e tornar o encontro com o Fragmento de Lari funcional, legível e visualmente coerente. A campanha plataforma e o save schema 12 continuam sendo a base preservada.

## Objetivos
- Tornar a luta de Lari matematicamente concluível, com partes visualmente alinhadas às hitboxes, janelas de exposição legíveis e padrões agressivos porém anunciados.
- Fazer a Ruptura Vetorial executar uma sequência real de thrusts em alvos hostis visíveis, retornando a nave à posição de origem e consumindo a barra vetorial.
- Fazer o Dash causar dano real no trajeto.
- Inserir asteroides de profundidade e movimento determinísticos; parte deles contém loot e também causa dano por contato.
- Substituir a Terra vetorizada por uma única imagem fotográfica panorâmica, usada com zoom contínuo para simular o afastamento.
- Integrar a arte da nave via spritesheet real e aumentar os estoques de munição.
- Tornar a seleção das duas fases acessível por um hub central, mantendo acesso irrestrito à Travessia Vetorial durante esta etapa.
- Preservar os menus de pausa, controles, áudio e retorno à campanha, estendendo-os à fase espacial.
- Auditar e aplicar as 30 melhorias documentadas, sem declarar como feito o que ainda dependa de inspeção visual ou playtest humano.

## Não objetivos
- Não reescrever a engine, o loop de jogo, o renderer principal ou a campanha terrestre.
- Não alterar a lore além do nome Fragmento de Lari e da identidade já registrada.
- Não condicionar a fase espacial à conclusão da jornada principal nesta versão de desenvolvimento.
- Não acrescentar frameworks ou dependências de runtime.

## Abordagem escolhida
1. Correção incremental nos módulos existentes de engine e renderer: menor risco e reaproveita os 155 testes aprovados da base.
2. Hub de fases integrado ao menu atual, em vez de uma engine de seleção separada: mantém o fluxo existente e possibilita bloquear a fase especial mais tarde com uma única regra.
3. Panorama fotográfico único com escala/câmera contínuas, em vez de uma sequência de imagens independentes que poderia gerar costuras e descompasso de zoom.

## Decisões de implementação
- A soma dos pontos de vida efetivos das partes precisa corresponder exatamente à integridade do chefe.
- O alvo exposto precisa ter hitbox correspondente à silhueta desenhada.
- A Ruptura Vetorial usa uma sequência de interpolação de origem → alvos → origem; o tempo de combate é reduzido durante a execução e os alvos neutros protegidos são excluídos.
- O Dash usa uma região varrida entre a posição inicial e final para detectar inimigos atingidos.
- Asteroides usam IDs, posições e atributos derivados de seed e posição de mundo, sem re-sortear a população a cada quadro.
- Asteroides de loot têm tonalidade mais escura e veios claros discretos; o contato com qualquer asteroide é perigoso.
- A Terra fotográfica no panorama é a única Terra desenhada. O zoom é apresentação apenas; não altera física, coordenadas ou colisões.
- A arte da nave é carregada de atlas transparente; existe fallback procedural se o asset não carregar.
- O acesso à Travessia Vetorial fica aberto no hub de desenvolvimento; a futura regra de bloqueio será isolada e explícita.

## Restrições e chamadas do implementador
- Manter Canvas 2D, ES modules, dimensões lógicas 960×540 e ausência de dependências novas.
- Fazer alterações aditivas e localizadas.
- Manter a versão original da campanha terrestre e todos os saves existentes.
- Qualquer item sem evidência visual ou teste será relatado como pendente, não como concluído.
