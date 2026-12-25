# Relatório final — Brumaflor 8.0 / Travessia Vetorial / Fragmento de Lari

## Base
- Pacote original recebido: `BRUMAFLOR_8_0_ROTA_02_REVISAO_CAMERA_ARSENAL.zip`.
- Trabalho feito em cópia isolada e branch `feature/fragmento-lari-stability`.
- Campanha terrestre, runtime, Canvas 2D, ES modules e save schema 12 foram preservados.
- Sem framework ou dependência de runtime adicionada.

## Causa-raiz da batalha impossível
A integridade inicial do chefe era 1800, mas a espiral aplicava apenas 38% do dano efetivo. Destruindo as quatro partes, o dano máximo possível era 260 + 260 + (420 × 0,38) + 860 = **1539,6**. Restavam 260,4 pontos de vida sem parte atingível: o chefe podia ficar matematicamente impossível de derrotar.

### Correção
- Integridade do Fragmento reduzida para **840**, exatamente a soma das quatro partes: asas 160 + 160, espiral 220, núcleo 300.
- Cada ponto de vida de uma parte destrutível reduz um ponto da integridade do chefe.
- A fase muda pelo estado das partes que ainda existem, e não por percentuais de HP: asas → espiral → núcleo. Isso evita que o núcleo permaneça oculto quando a vida restante fica ligeiramente acima de um limiar percentual.
- Exposição ampliada para 2,05 s.
- Hitboxes das asas foram alinhadas à arte desenhada e a parte vulnerável recebe contorno/halo e rótulo específico.
- O nome exibido é **FRAGMENTO DE LARI**.

## Nave, Dash e Ruptura Vetorial
- Dash agora usa o retângulo varrido entre a posição inicial e final, causa dano ao inimigo atravessado e emite feedback `dash-hit`.
- Ruptura seleciona hostis visíveis, exclui baleias neutras, exige 100 de energia, faz a nave avançar automaticamente até cada alvo, elimina cada host elegível no contato, um impacto por alvo, e retorna à mesma posição de tela mesmo enquanto a câmera rola.
- A Ruptura pode danificar somente a parte de Lari atualmente exposta; não ignora invulnerabilidade.
- A energia recarrega a 3 unidades por segundo; abates da própria habilidade não reembolsam energia.
- Traçado de thrust/afterimage liga a sequência visualmente.

## Asteroides e ambientes
- Asteroides são entidades móveis e determinísticas, com ID, seed, coordenadas de mundo, escala, rotação e velocidade próprias.
- Parte deles contém loot. Os asteroides de loot são mais escuros/maiores, indicam proximidade e podem causar dano por contato.
- Destruir um asteroide com loot gera uma recompensa única, protegida contra duplicação.
- Data centers e destroços têm posições world-space estáveis e entram pelos limites laterais; os objetos não são re-sortidos por faixa curta nem aparecem apenas por fade.
- As transições de bioma continuam com 920 unidades de sobreposição.

## Terra fotográfica e arte da nave
- Removida a Terra vetorizada/procedural; fica somente o planeta fotográfico do panorama existente.
- A imagem única é ancorada na posição da Terra e recua com uma curva contínua de zoom de 3,2 para 0,7 ao longo dos primeiros 3275 pontos da rota. Isso evita costuras ou desalinhamentos entre várias imagens.
- Integrada `assets/space-route-02/ship-spritesheet-v2.png`, atlas transparente 4×3 com 12 células de 128×128 e manifesto JSON.
- Há fallback procedural se o atlas não carregar.

## Arsenal, inimigos e HUD
- Caches: Matriz Dispersora 180, Lança de Fase 72, Míssil Guiado 36 munições.
- Cadeia de Relé concede reserva de 90.
- Recoletar uma arma já desbloqueada aumenta seu nível até 3, com 16% de dano adicional por nível acima do primeiro.
- HUD comunica arma, nível, munição, troca, prontidão da Ruptura e setor.
- Interceptadores e alas de formação receberam silhuetas mais agressivas; velocidade e cadência foram ajustadas mantendo telegraphs.
- Míssil Guiado comunica aquisição com tether e retículo no alvo hostil.

## Hub central e menus
- `index.html` ganhou Hub Central com duas rotas: Jornada Principal e Travessia Vetorial.
- Acesso à fase espacial permanece aberto nesta build via `DEV_UNLOCK_SPACE_PHASE = true`; o futuro bloqueio após a conclusão da primeira fase está isolado nessa constante.
- O hub permite continuar a jornada principal quando existe save e começar uma nova.
- A fase espacial recebeu navegação contextual de pausa com Resumo, Mapa da Rota, Arsenal, Controles e Ajustes, além de retomar, reiniciar e voltar ao Hub.
- O retorno ao menu usa `index.html?hub=1`.

## 30 melhorias
A matriz `MELHORIAS_30_ROTA_02.md` foi revisada item por item. A maioria dos itens tem implementação e cobertura; o item de ritmo foi implementado em lógica, mas seu balanceamento final depende de teste humano. A separação completa de todos os biomas em arte pintada por plano permanece uma evolução de direção de arte, não foi declarada concluída.

## Validação
- Baseline da pasta recebida: **155/155** testes.
- Suíte após as mudanças: **160/160** arquivos de teste aprovados.
- `node --check` em todos os arquivos `.js` e `.mjs`: passou.
- `git diff --check`: passou.
- Smoke HTTP: `index.html?hub=1` HTTP 200; `space-route-02.html` HTTP 200.
- Integridade do ZIP e SHA-256 são verificadas na etapa de empacotamento.

## Limitação de validação visual
Tentei duas execuções headless do Chromium. Ambas ficaram presas antes de gerar a captura; por isso não declaro inspeção visual em navegador nem playtest humano. A suíte automatizada cobre lógica, dados, renderer, transições, chefe, armas, save e hub, mas não substitui teste visual e de balanceamento com jogador.
