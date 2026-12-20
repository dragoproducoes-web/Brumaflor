# Relatório — Campanha integrada, física espacial e rota 02

**Branch:** `fix/space-route-02-iphone-density`  
**Commit final validado:** `796a6ac231bc317c6643aab5106ef26e155f162a`  
**PR:** https://github.com/dragoproducoes-web/Brumaflor/pull/4 (aberta; sem merge em `main`)  
**Node 22:** aprovado em https://github.com/dragoproducoes-web/Brumaflor/actions/runs/50599278025 (repetido com sucesso em https://github.com/dragoproducoes-web/Brumaflor/actions/runs/50599274826).  
**Pages:** deploy concluído com sucesso para o mesmo SHA em https://github.com/dragoproducoes-web/Brumaflor/actions/runs/50599274814.

## O que foi implementado

### Fase 1 → rota espacial 02
Derrotar `boss-last-signal` libera uma nave estacionada no Santuário, mas não aciona vitória. O jogador continua a pé, aproxima-se, usa Interagir e percorre uma animação curta de embarque. Só depois abre `space-route-02.html`. Save/load preserva a nave liberada; saves antigos com o chefe morto são migrados para esse estado. Não foram adicionados diálogos, lore ou cutscenes.

### Persistência da campanha
O perfil espacial herda vidas, continues, score, totais e inventário compatível; armas/munição são mapeadas nos dois sentidos. Resultado de vitória ou derrota atualiza o save comum. O score da rota acrescenta a melhora sobre o melhor score anterior daquela fase, para evitar duplicação quando o mesmo resultado é processado novamente. Os mesmos campos ficam disponíveis para fases seguintes.

### Física de asteroides
Massa proporcional à área (πr²); velocidade decresce com o raio. Cada corpo usa uma curva parabólica determinística de entrada, com duração entre 1,65 e 3,5 s; depois entra em voo inercial. Colisões 2D aplicam separação ponderada por massa e restituição 0,86, transferindo momento e limpando a trajetória de entrada. O movimento deixa de depender de orbit/steering randômico contínuo.

A densidade foi reduzida para cinco correntes de entrada (esquerda, direita, topo, base e uma espiral), com máximo de 24 asteroides ativos. O segredo 85 e os drops foram preservados.

**Limite do modelo:** esta entrega implementa curvas determinísticas e bilhar com colisões; não é uma simulação gravitacional N-corpos. Depois do arco de entrada, os asteroides seguem por inércia até uma colisão.

### Nave e cenário
O segmento `nano-diamond-corridor` desativa a dependência de quadros opcionais do spritesheet e desenha a nave vetorialmente. O renderer passa a declarar **15 planos de cenário**:

1. base-panorama
2. deep-nebula
3. far-stars
4. mid-stars
5. near-stars
6. orbital-haze
7. interstellar-dust
8. foreground-debris
9. constellation-lines
10. navigation-glyphs
11. sector-environment
12. planetary-landmark
13. singularity-landmark
14. near-field-dust
15. scanline-vignette

São 15 planos lógicos de parallax/composição, não 15 imagens pré-renderizadas. Foram adicionadas camadas sutis de nebulosa e poeira próxima. O cenário original do Data Center Esquecido e os assets aprovados foram mantidos.

### Fragmento de Lari
A batalha tem quatro etapas: braços, corpo/núcleo, núcleo instável e cabeça humanoide final. A cabeça possui hitbox própria, padrões HUMANOID-CROWN, VOID-GAZE e NEURAL-ARC e telegraph dedicado. Tiros comuns, EMP, dash e Ruptura reconhecem a cabeça como alvo. A batalha só termina depois dela. Seu desenho evita glow radial de tela inteira para preservar a correção visual anterior.

### Menus
As duas fases carregam `assets/css/campaign-interface.css`: tokens comuns, safe areas, painéis com altura máxima e rolagem interna, foco visível e alvos de toque de 44 px. A estrutura funcional específica de cada modo foi preservada.

## Pesquisa e critérios de design
A pesquisa aplicada usa os princípios de pacing (alternância de tensão e respiro), objetivos claros, padrões de ataque legíveis, transição diegética e profundidade por parallax subordinada à jogabilidade. Referência acadêmica central: *The Science of Level Design: Design Patterns and Analysis of Player Behavior in First-Person Shooter Levels* — https://escholarship.org/content/qt1m25b5j5/qt1m25b5j5.pdf. Os critérios também foram incorporados aos testes de progressão, colisão, legibilidade e boss multiestágio.

## Validação e limitações
- A suíte de arquivos `test-*.mjs` passou no Node 22; execução vinculada ao SHA listado acima.
- O deploy Pages para esse SHA foi iniciado; o link final é confirmado após a execução correspondente.
- **Não houve playtest físico em iPhone/Safari nem medição de FPS em hardware real.** Os testes do CI não substituem essa etapa.
- Canva foi acionado para gerar uma prancha original de asteroides; a geração foi bloqueada pela cota de IA da conta. Nenhum asset novo foi inventado ou enviado. A próxima etapa visual deve gerar/exportar sprites texturizados distintos e integrá-los sem alterar hitboxes.
