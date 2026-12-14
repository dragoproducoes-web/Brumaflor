# Rota 02 — 30 melhorias pesquisadas e matriz de aplicação

## Critério
Status atualizado após a revisão Fragmento de Lari / Hub Central. “Aplicado” significa que há implementação em código e cobertura automatizada correspondente quando a melhoria altera comportamento; não substitui inspeção visual ou playtest humano.

## Câmera, cenário e atmosfera
1. **Transformação mundo/tela — aplicado.** Adicionados `spaceWorldToScreenY` e `spaceScreenToWorldY`, usados pelos passes principais de cenário, inimigos, projéteis, asteroides, partículas e pickups. Física e render permanecem separados.
2. **Parallax por profundidade — aplicado/reforçado.** Panorama, estrelas em velocidades distintas, estruturas e destroços têm deriva própria. O panorama fotográfico usa escala de câmera contínua.
3. **Crossfade por distância entre biomas — aplicado.** Mantida a sobreposição suave de 920 unidades antes e depois das fronteiras.
4. **Antecipação do próximo ambiente — aplicado.** O ambiente seguinte começa antes da fronteira por crossfade e os elementos de cenário entram lateralmente.
5. **Continuidade de objetos ambientais — aplicado.** Eventos de asteroides têm IDs e atributos determinísticos, world-space e seed; destroços e data centers usam posições de mundo estáveis.
6. **Escala de aproximação — aplicado.** A Terra fotográfica começa com zoom 3,2 e recua até 0,7 ao longo do trecho orbital; asteroides também variam escala por profundidade.

## Construção dos ambientes
7. **Trajetórias estáveis de asteroides — aplicado.** Asteroides são entidades móveis com velocidade, rotação, tamanho e loot derivados de seed.
8. **Densidade progressiva — aplicado.** A faixa de asteroides recebe eventos determinísticos por distância; crossfade e composição mantêm a evolução do trecho.
9. **Data centers legíveis ao longe — aplicado.** Bancos de servidores entram pelos limites laterais, em vez de depender apenas da opacidade do bioma.
10. **Destroços em profundidades distintas — aplicado parcialmente.** Escala, deriva e entrada por bordas variam por objeto; a separação em uma coleção de sprites pintados por plano ainda pode evoluir.
11. **Transições narrativas — aplicado/reforçado.** Rótulos de setor, crossfade e movimentos de entrada compõem a passagem entre ambientes.
12. **Ambiente reativo — aplicado.** Luzes do data center pulsam com fases temporais estáveis; partículas/efeitos respondem a impactos e destruição.

## Arsenal e progressão
13. **HUD da arma ativa — aplicado.** Nome, nível, munição, estado equipado e tecla de troca ficam visíveis.
14. **Feedback de troca e upgrade — aplicado.** Eventos de troca, desbloqueio e aprimoramento produzem aviso visual.
15. **Matriz Dispersora conquistável — aplicado.** Cache determinístico com 180 unidades de munição e autoequipamento.
16. **Lança de Fase conquistável — aplicado.** Cache determinístico com 72 unidades.
17. **Míssil Guiado conquistável — aplicado.** Cache determinístico com 36 unidades.
18. **Cadeia de Relé — aplicado.** O segredo dos três nós continua desbloqueando a arma e concede reserva de 90 munições.
19. **Desbloqueios no percurso — aplicado.** Caches determinísticos e drops permanecem idempotentes.
20. **Evolução de armamento — aplicado.** Recoletar uma arma já desbloqueada a aprimora; níveis 1–3, com 16% de dano adicional por nível acima do primeiro.

## Ruptura Vetorial
21. **Barra de energia — aplicado.** Mantida visível e usada como requisito real.
22. **Indicador de prontidão — aplicado.** Rótulo muda para `RUPTURA [B]` quando chega a 100%.
23. **Preparação visual — aplicado/reforçado.** Aura, sprite de thrust e invulnerabilidade temporária comunicam o estado da habilidade.
24. **Encadeamento visível — aplicado.** A nave percorre alvos em sequência automática; o traçado de thrust/afterimage conecta os pontos da investida.
25. **Finalização legível — aplicado.** Explosões localizadas, indicação de impacto e ausência de flash de tela inteira.

## Chefe e combate
26. **Entrada/manifestação de Lari — aplicado.** O Fragmento é nomeado na HUD e no encontro; a singularidade de fundo recua durante a batalha.
27. **Ataques telegrafados — aplicado.** Preparação e execução continuam anunciadas; a leitura não depende apenas de cor.
28. **Partes destrutíveis — aplicado.** Hitboxes acompanham as silhuetas das asas, espiral e núcleo, com destaque da parte exposta.
29. **Janelas de vulnerabilidade — aplicado.** Exposição ampliada para 2,05 s; a sequência de fases acompanha partes restantes, evitando bloquear o núcleo por um limiar percentual.
30. **Ritmo e clímax — aplicado em lógica; balanceamento humano pendente.** Integridade simplificada para 840, exatamente igual à soma das quatro partes (160 + 160 + 220 + 300). A conclusão da luta foi coberta por testes; duração e dificuldade final precisam de playtest humano.

## Pendências honestas
- A spritesheet da nave foi integrada e tem fallback; ainda é possível substituir os planos ambientais procedurais por fundos pintados individuais e sprites definitivos para cada bioma.
- A revisão técnica e automatizada está concluída; inspeção visual e playtest humano em navegador ainda não foram concluídos nesta sessão.
- Frequência de munição e tempo para recarga da Ruptura estão cobertos por lógica/testes, mas o balanceamento final deve ser validado jogando.

## Referências de pesquisa
- Attilio Carotenuto, “Designing smart, meaningful SHMUPs”, Game Developer: https://www.gamedeveloper.com/design/designing-smart-meaningful-shmups
- SHMUP Creator, “Gameplay best practices”: https://www.shmupcreator.com/doc/?docs=shmupcreator%2Fgetting-started%2Fgameplay-best-practices
- SLYNYRD, “Pixelblog 31 — Shmup Design Part 1”: https://www.slynyrd.com/blog/2020/12/14/pixelblog-31-shmup-sprite-design
- “Cameras, Layers & Parallax”, 2D Game Developer Pathway: https://mrscandrett.github.io/lessons/2d-design/2d-game-dev/cameras-parallax.html
- “Power-Up Systems in Shmups: Risk, Reward, and Weapon Feel”: https://flukz.org/devlog/power-up-systems-shmup-design/
- “Weapon Loadout Design in Shmups”: https://flukz.org/devlog/weapon-loadout-design-shmup/
- “Boss Fight Design for Indie Shmups: Phases, Tells, and Player Communication”: https://flukz.org/devlog/boss-fight-design-indie-shmup/

As referências são princípios práticos; a dificuldade e o ritmo precisam ser confirmados por playtest.
