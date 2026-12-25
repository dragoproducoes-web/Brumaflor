# PROMPT MESTRE — BRUMAFLOR | CAMPANHA INTEGRADA

Trabalhe na branch atual da PR #4. Antes de editar, audite o código e rode todos os testes Node 22. Use Superpowers com TDD (RED → implementação mínima → GREEN). Preserve as mecânicas aprovadas.

1. **Transição:** após o chefe final da fase 1, mantenha o jogo ativo e libere a nave estacionada no Santuário. O jogador caminha até ela, interage, embarca e só então inicia a rota espacial 02. Sem cutscene, diálogo ou lore nesta etapa. Migrar saves antigos para esse estado.
2. **Campanha:** preservar vidas, continues, score/recordes e totais de jornada. Mapear armas/munição entre os dois arsenais, gravar o resultado da fase espacial no mesmo save também em derrota e evitar duplicação em replay. Preparar o mesmo contrato para fases futuras.
3. **Asteroides:** cinco entradas (esquerda, direita, topo, base, espiral), spawn mais espaçado, cap 24. Pequenos = leves/rápidos; grandes = pesados/lentos. Curva parabólica de entrada determinística; depois, inércia. Mudar vetores somente por colisão, com massa e transferência de momento 2D. Sem steering/órbitas/ruído aleatórios. Preservar segredo 85 e drops.
4. **Nave e cenário:** corrigir a nave invisível no `nano-diamond-corridor` com desenho vetorial garantido. Preservar o Data Center Esquecido e acrescentar parallax sem competir com gameplay. Manter e testar os **15 planos** declarados no renderer; prepará-los para futuras texturas renderizadas e imagens pré-produzidas.
5. **Lari:** quatro etapas — braços, corpo/núcleo, núcleo instável, cabeça humanoide final. A cabeça só surge após o núcleo; criar hitbox, ataques e telegraphs próprios. Tiros, EMP, dash e Ruptura devem atingi-la. Preservar o combate bom já existente.
6. **Menus:** compartilhar tokens, hierarquia, safe areas e comportamento responsivo entre as fases; nenhum painel cobre HUD/armas ou ultrapassa o viewport.
7. **Direção de jogo:** alternar intensidade e respiro; manter objetivos claros, padrões legíveis e recompensas compreensíveis. Não redesenhar sistemas fora do escopo. Canva pode produzir sprites/texturas originais quando a cota permitir; nunca simular asset que não foi gerado.

**Entrega:** atualizar testes, spec, plano, changelog e relatório; validar Node 22 e Pages; informar SHA, preview, contagem de camadas e limites do playtest. Manter PR #4 aberta. Não mesclar `main` sem pedido explícito.
