# Relatório de auditoria — Brumaflor 8.2

## Base

Implementação incremental sobre `BRUMAFLOR_8_1_TRAVESSIA_VETORIAL_EXPANSAO.zip`. A extensão de 96.000 unidades, os 13 setores, o panorama, a câmera e a paralaxe aprovados foram preservados.

## Diagnóstico da lentidão

A inspeção do renderer encontrou a formação da singularidade desenhada separadamente em dois setores que se sobrepõem. A mesma arte continha um brilho radial rosa de grande área recalculado por quadro e 48 partículas hexagonais. Isso produzia trabalho duplicado no trecho da formação negra, justamente quando a câmera fica parada no gate pré-Lari.

A atualização consolida a singularidade em uma única passagem por quadro, seleciona o maior blend dos setores vizinhos, substitui o gradiente radial por um contorno elíptico discreto e reduz a quantidade de partículas hexagonais para 24. As silhuetas estáticas foram movidas para uma constante fora da função de renderização.

**Limite do diagnóstico:** essa é a causa de renderização mais diretamente sustentada pelo código e pelo sintoma relatado, mas não foi possível confirmar FPS em GPU real. O Chromium headless disponível no ambiente não inicializou o subsistema gráfico e expirou antes de renderizar a página. A ausência de regressão lógica e a redução de operações geométricas foram verificadas; a confirmação final de fluidez exige teste no navegador do jogador.

## Outras correções e melhorias

- A nave não seleciona mais o quadro diagonal durante movimento vertical; o bank permanece associado ao movimento lateral.
- Foco preciso padrão passa para K (`KeyK`), com remapeamento contextual preservado.
- Ondas foram adensadas e variadas; o gate final agora contém cinco inimigos e mistura três tipos.
- Asteroides sólidos colidem mesmo quando não carregam loot. Foram adicionados três campos determinísticos.
- Blocos de suprimento aparecem em grupos de três, recebem dano de projéteis, são destrutíveis e liberam loot individual.
- Destruir um cluster completo revela um segredo que concede uma vida.
- Derrotar Lari libera uma cápsula de continue. Coletá-la permite uma retomada extra ao esgotar as vidas.

## Verificações executadas

- 164 arquivos de teste `test-*.mjs`: todos passaram na última execução completa antes da etapa final de documentação.
- Teste focado 8.2: foco K, orientação da nave, densidade/variedade, custo geométrico da singularidade, asteroides, blocos, segredo, loot e continue.
- Teste de asteroides existente: geração determinística, movimento, colisão e loot.
- Teste de rota completa em dez seeds: chegada a Sangue Frio em todas; pico observado de 14 inimigos ativos; máximo de atualização da simulação medido no smoke final de 22,892 ms.
- `node --check` nos módulos alterados.
- `git diff --check`.
- Smoke HTTP de `space-route-02.html`, `index.html` e assets críticos.
- Teste de navegador headless tentado, mas inconclusivo por falha de inicialização gráfica do Chromium neste ambiente.

## Risco residual / teste humano recomendado

1. Jogar até a segunda formação negra e observar fluidez e ausência do véu rosa.
2. Derrotar Lari, coletar o continue e confirmar o HUD.
3. Esgotar as vidas após coletar o continue e confirmar a retomada.
4. Reiniciar a jornada e observar se a taxa de quadros permanece estável.
5. Colidir com asteroides sem loot, destruir blocos e completar o segredo de três caixas.

Não há afirmação de FPS real nem de validação humana nesta auditoria.
