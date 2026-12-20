# Brumaflor — ponte de campanha e física espacial

## Objetivo
Unificar a campanha sem apagar as diferenças de jogabilidade entre plataforma/exploração e combate espacial. Vidas, continues, armas compatíveis, pontuação e totais de jornada atravessam as fases e permanecem no mesmo save.

## Decisões de design e implementação
- Derrotar a Voz sem Rosto libera uma nave estacionada no Santuário, mas não encerra a fase. O jogador continua a pé, aproxima-se, interage e embarca; a rota espacial 02 só abre após a breve animação. Sem lore, diálogo ou cutscene nesta entrega.
- Saves antigos com o chefe final derrotado migram para o estado de nave liberada. O save de campanha continua sendo a fonte de verdade.
- Armas/munição da fase 1 são mapeadas para o arsenal espacial e o resultado da rota 02 volta ao mesmo save. Vidas, continues e totais de jornada são transportados inclusive no encerramento por derrota.
- Asteroides têm massa proporcional à área e velocidade inversamente proporcional ao tamanho. A entrada segue uma curva parabólica determinística de 1,65–3,5 s; depois, o corpo segue por inércia. Uma colisão transfere momento em 2D (restituição 0,86) e altera os vetores. Não há steering aleatório contínuo.
- Cinco correntes de entrada legíveis: esquerda, direita, topo, base e espiral. Limite de 24 asteroides ativos, mantendo o segredo 85 e seus drops.
- O Fragmento de Lari tem quatro fases: braços; núcleo/corpo; núcleo instável; cabeça humanoide final. A cabeça tem hitbox e padrões/telegraphs próprios e só pode ser destruída após o colapso do núcleo.
- No segmento `nano-diamond-corridor`, a nave usa desenho vetorial garantido, sem depender de um frame opcional do atlas.
- O renderer declara **15 planos de cenário**, enumerados no relatório de implementação. São planos lógicos de composição/parallax, não 15 imagens pré-renderizadas.
- As interfaces da fase 1 e da rota espacial compartilham tokens, dimensões responsivas, safe areas, foco e limites de altura; os comandos específicos de cada fase são preservados.

## Restrições de preservação
Não reescrever a movimentação/plataforma da fase 1, arsenal, controles, inimigos, chefes já aprovados, shortcuts, segredos, checkpoints/Computaflor ou os setores válidos da rota espacial. Manter o Data Center Esquecido e os padrões bons já existentes de Lari. Trabalhar na branch `fix/space-route-02-iphone-density`; não alterar nem mesclar a branch `main`.

## Pesquisa aplicada
- Alternar trechos de pressão e respiro, com objetivos observáveis; avaliar ritmo pela densidade real de ações e playtest.
- Usar telegraphs, padrões consistentes e contraste entre perigos e fundo. O cenário pode ser rico, mas não pode competir com nave, tiros ou HUD.
- A transição entre fases é diegética: caminhar, aproximar, interagir, embarcar e só então mudar de modo.
- A física prioriza previsibilidade e legibilidade: curva de entrada fixada por seed, inércia depois dela e mudança de vetor apenas por colisão.
- O parallax é estruturado em planos discretos para que texturas/imagens possam ser adicionadas sem alterar hitboxes ou ordem de gameplay.

## Critérios de aceite
1. O chefe final da fase 1 libera a nave e não apresenta vitória imediata.
2. A nave pode ser alcançada e embarcada; o estado sobrevive a save/load.
3. Vidas, continues, score, recordes/totais, armas e munição compatível persistem de fase em fase.
4. Asteroides repetem o arco com a mesma seed; pequenos são mais rápidos; corpos seguem por inércia depois da entrada; colisões transferem momento sem impulso repetido quando estão se afastando.
5. Cinco correntes, cap 24, segredo 85 e recompensas preservados.
6. Nave visível no corredor de losangos em todos os estados de spritesheet.
7. Inventário de 15 planos declarado e protegido por teste.
8. Menus usam tokens comuns, rolagem interna, safe areas e limites de viewport.
9. Lari só é derrotada após a cabeça final; tiros comuns, EMP, dash e Ruptura reconhecem o ponto vulnerável.
10. Suite Node 22 e deploy Pages verificados. Teste físico em iPhone deve ser informado separadamente, nunca presumido.
