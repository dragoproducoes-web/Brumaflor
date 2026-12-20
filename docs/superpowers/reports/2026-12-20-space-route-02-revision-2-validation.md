# Relatório de Validação — Rota 02 · Completion Pass / Revisão 2

**Estado:** implementação da revisão 2 concluída na branch de prévia; validação automatizada e publicação em andamento para o SHA deste commit documental. A revisão anterior permanece formalmente **INCOMPLETA** e foi preservada como histórico.

## Causa-raiz da entrega anterior
O relatório anterior confundiu presença de estruturas no estado com experiência jogável. As escoltas eram criadas no início, o app não reconhecia K×2, a EMP não tinha animação persistente, os asteroides tinham entradas e desenho limitados e as formações tinham metadados sem coesão suficiente. Essa revisão corrige os fluxos ponta a ponta.

## Implementado nesta revisão
- **Escoltas:** estado inicial `[null,null]`; primeiro elemental cria a nave fora da borda esquerda, segundo fora da borda direita. Entrada com easing por 1,05 s e trilha visível; não disparam nem interceptam durante a chegada. Integridade de duas unidades, overflow em energia e reaquisição cobertos.
- **K/B:** K único continua foco; dois keydown físicos distintos em até 330 ms acionam a bolha; auto-repeat não conta. B permanece acionador direto da mesma bolha.
- **EMP:** G/botão BOMBA limpam projéteis e mantêm o dano existente, com onda expansiva de 1,14 s, anéis, raios e cleanup. O centro permanece preso à posição de tela da nave durante o scroll. Efeitos limitados a quatro e reduzidos com reducedFlashes.
- **Asteroides:** seis streams por índice (3× as duas faixas originais), entradas left/right/top/bottom/spiral, formações gate/arc/diagonal/spiral/pinch, safe lanes e teto de 36 objetos simultâneos. Rochas com silhuetas seed-based de 12–16 vértices, facetas, crateras, veios, núcleo, trail e barra de integridade. Colisão, dano por tiros, destruição, partículas e loot usam o ciclo existente. A escolha lateral do segredo 85 voltou ao sorteio seed-based original; sua coordenada de mundo e identidade permanecem preservadas.
- **IA:** seis formações geométricas com líder/slot/fase e movimento coeso; cadeia de tiros escalonada, flancos/pinças, interceptação e mira antecipada limitada. Telegraph mínimo de 0,44 s. Gate pré-Lari mantém a formação parada até ser eliminada.
- **Ritmo:** scroll 176 → ~316 junto ao corredor/Lari → 222 pós-Lari/Fäng. Parallax e camadas de objetos acompanham a mesma progressão.
- **Cena:** panorama vertical anterior preservado e enriquecido com constelações, glifos e anéis orbitais em camadas autônomas. Sem fade ambiental.
- **PWA:** service worker atualizado para cache v6 nesta revisão, removendo caches Brumaflor anteriores na ativação.

## Evidências automatizadas
- Testes novos foram adicionados antes da implementação e executados em RED para provar as falhas anteriores.
- Suíte Node 22 passou no commit de código `33f159a7999839d1ccbd63d480c2d095b4393a28`: [execução push](https://github.com/dragoproducoes-web/Brumaflor/actions/runs/50590626903) e [execução adicional](https://github.com/dragoproducoes-web/Brumaflor/actions/runs/50590631523).
- GitHub Pages publicou o mesmo commit de código: [deploy](https://github.com/dragoproducoes-web/Brumaflor/actions/runs/50590626897).
- A revisão de cache v6 e os documentos deste relatório disparam nova validação; o SHA final deve ser confirmado nos Actions vinculados a este relatório antes de recomendar instalação.
- A suíte contém guardrails para o listener real K×2, desenho dos asteroides/EMP/escoltas, 3× objetos materializados, 36 objetos simultâneos, coordenada do segredo 85 e preservação do gate de Lari.

## Limitações honestas
- **Não foi realizado playtest num iPhone físico.** FPS real, resposta dos polegares, leitura de colisão em tela pequena e equilíbrio de dificuldade ainda dependem desse teste.
- Não foi gerada uma nova pintura de fundo por IA. O cenário é a arte original já aprovada, com composição vertical anterior e novas camadas vetoriais de profundidade/símbolos.
- Os limites de entidade foram testados por código; não foi feito profiling de frame-time em hardware iOS.

## Git / publicação
- Branch: `fix/space-route-02-iphone-density`.
- PR #4 permanece aberto/draft.
- `main` não foi alterada nem mesclada.
- A URL de prévia recomendada deve usar o SHA do último Pages deploy que corresponda à suíte verde desta revisão.
