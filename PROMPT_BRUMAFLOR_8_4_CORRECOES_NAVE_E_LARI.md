# PROMPT DE IMPLEMENTAÇÃO — BRUMAFLOR 8.4
## Estabilidade da nave e combate em múltiplas etapas do Fragmento de Lari

### Base obrigatória

Trabalhar exclusivamente sobre `BRUMAFLOR_8_3_AUDITORIA_BATALHA_FINAL.zip`. Preservar a campanha, os biomas, a sequência real de ondas, o modo de teste da última formação, a vida infinita de teste, o HUD aprovado e a remoção do efeito rosa. Não reverter correções da 8.3.

### Problemas observados no teste humano

1. Durante a fase, a nave do jogador desaparece e reaparece de maneira abrupta.
2. Ao chegar ao chefe, Lari recebe pouco ou nenhum dano de disparos convencionais.
3. O chefe precisa recuperar os dois braços como partes visíveis e alvos independentes, com mais caixas de dano e etapas claras de derrota.

### 1. Diagnóstico obrigatório antes de alterar

Inspecionar, no mínimo:

- `src/space/space-route-02-renderer.js`: `getSpaceRouteShipSpriteFrame()`, `drawShip()` e `drawBoss()`.
- `src/space/space-route-02-engine.js`: `createBoss()`, `updateBoss()`, `hitBoss()`, `updateProjectiles()`, `damageBossCore()`, `activateVectorRupture()` e `applyVectorTarget()`.
- `assets/space-route-02/ship-spritesheet-v2.png` e seu manifesto.
- Testes `test-space-route-02-boss.mjs`, `test-space-route-02-lari-combat.mjs`, `test-space-route-02-renderer.mjs` e `test-space-route-02-final-audit.mjs`.

Rastrear a origem de cada troca de quadro da nave e comparar a caixa de colisão percorrida pelo projétil com a caixa vulnerável do chefe. Não corrigir apenas o sintoma visual nem aumentar arbitrariamente o dano.

### 2. Nave: sprite estável, efeitos separados

- A imagem principal da nave deve permanecer visível durante movimento, dash, dano e Ruptura Vetorial.
- Usar somente poses intactas da spritesheet para a nave principal. Quadros de explosão, rastro, escudo ou efeito não podem substituir o corpo da nave.
- Manter inclinação lateral somente quando houver movimento horizontal.
- Renderizar dash, invulnerabilidade, dano e Ruptura como efeitos auxiliares separados, sem piscar a nave por alternância de `globalAlpha` e sem reduzir sua opacidade a ponto de fazê-la sumir.
- Manter `save()`/`restore()` e restaurar os estados do Canvas.
- Não alterar controles, hitbox do jogador, velocidade ou física da nave.

### 3. Lari: três etapas e três alvos espaciais

Restaurar os dois braços do Fragmento de Lari como partes visíveis e independentes, além do núcleo central.

**Etapa 1 — Braços**
- Criar hitboxes próprias para braço esquerdo e braço direito.
- Cada braço possui vida individual, indicador visual e estado destruído.
- Os braços só recebem dano nas janelas de vulnerabilidade anunciadas pelo chefe.
- Destruir um braço não destrói o outro.
- Enquanto qualquer braço estiver ativo, o núcleo permanece protegido.
- A destruição dos dois braços libera a etapa seguinte.

**Etapa 2 — Núcleo exposto**
- O núcleo passa a ser o alvo principal, com hitbox alinhada à arte.
- Manter telegráficos legíveis antes dos ataques.
- O núcleo só recebe dano durante sua janela de vulnerabilidade.
- A barra geral deve refletir o total de vida restante do chefe.

**Etapa 3 — Núcleo instável**
- Acionar ao atingir o limiar de vida definido no código e documentado no changelog.
- Aumentar a pressão ofensiva e reduzir moderadamente o intervalo de preparação dos ataques.
- Preservar janelas de vulnerabilidade curtas, mas suficientes para contra-ataque.
- A derrota só ocorre quando a reserva final do núcleo chega a zero.

A batalha deve continuar legível, sem filtros de tela inteira ou partículas excessivas. A silhueta orgânica, escura, reptiliana/aviana e o núcleo luminoso devem permanecer coerentes com a arte existente.

### 4. Colisão: não perder disparos rápidos

- Construir o retângulo varrido do projétil entre posição anterior e posição atual.
- Testar esse retângulo contra as hitboxes ativas dos braços na etapa 1 e contra o núcleo nas etapas 2 e 3.
- Aplicar o dano real do projétil, respeitando o limite por impacto já usado pelo combate.
- Um projétil que atravessa completamente uma hitbox entre dois quadros ainda precisa acertar.
- Um tiro fora da janela de vulnerabilidade não pode causar dano.
- Evitar que um mesmo projétil cause dano duplicado no braço e no núcleo no mesmo quadro.

### 5. Integração com habilidades

- Dash, bomba/EMP e Ruptura Vetorial devem respeitar a etapa atual e as mesmas hitboxes vulneráveis.
- Na etapa dos braços, a Ruptura pode selecionar braços ativos visíveis; nas etapas do núcleo, seleciona o núcleo.
- Não permitir que bomba ou dash ignorem a proteção do núcleo.
- Recompensas, abertura da rota e eventos de derrota devem ocorrer uma única vez.

### 6. HUD e leitura da batalha

- Manter o HUD em três regiões aprovado na 8.3.
- A região central deve identificar claramente `FASE 1 · BRAÇOS`, `FASE 2 · NÚCLEO` ou `FASE 3 · NÚCLEO INSTÁVEL`.
- Na etapa 1, mostrar a vida dos dois braços separadamente e marcar visualmente o braço destruído.
- Nas etapas 2 e 3, indicar se o núcleo está protegido ou exposto.
- Manter uma barra geral de vida do chefe coerente com a soma das reservas restantes.
- Não sobrepor vida do jogador, energia vetorial, nome da fase ou armamento.

### 7. Testes obrigatórios antes da entrega

Criar testes de regressão antes das correções e comprovar que falham pelo motivo esperado. Depois implementar e executar:

1. A nave usa apenas quadros de pose íntegra em movimento, dash, dano e Ruptura.
2. A opacidade do sprite principal permanece estável; não existe piscada que o esconda.
3. Cada braço pode receber dano independentemente durante a vulnerabilidade.
4. Destruir apenas um braço não libera o núcleo.
5. Destruir os dois braços libera a etapa 2.
6. O núcleo não recebe dano antes da etapa 2.
7. A redução de vida do núcleo aciona a etapa 3 no limiar configurado.
8. A etapa 3 continua jogável e termina somente ao zerar o núcleo.
9. Projéteis rápidos que cruzam braços ou núcleo entre quadros causam dano.
10. Projéteis fora das janelas de vulnerabilidade não causam dano.
11. Dash, EMP e Ruptura respeitam as caixas e fases corretas.
12. A vitória e as recompensas continuam idempotentes.
13. A sequência completa da campanha e o modo de teste da última formação continuam funcionais.
14. Renderização do chefe mantém o Canvas balanceado (`save()`/`restore()`) e não reintroduz o filtro rosa.

Executar a suíte completa `for f in test-*.mjs; do node "$f"; done`, além de `node --check` em todos os arquivos JavaScript de `src`. Fazer teste em navegador quando o ambiente permitir; declarar separadamente o que foi testado em navegador e o que foi validado apenas por teste automatizado.

### Restrições

- Não redesenhar a fase, não alterar os ambientes, não mexer na progressão global e não reintroduzir o halo rosa.
- Não reduzir a dificuldade por meio de dano exagerado.
- Não remover os braços para simplificar novamente o chefe.
- Não afirmar que a batalha está corrigida sem evidência de colisão real nos três alvos.
- Entregar o projeto completo em ZIP, preservando os assets e arquivos não relacionados.
