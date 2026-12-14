# Referências usadas na concepção técnica — Brumaflor 7.1

As fontes abaixo foram consultadas como apoio à implementação. Elas não determinam uma única solução universal; foram usadas para orientar decisões sobre HUD, feedback, menus, topologia de deslocamento e comportamento de plataformas.

## Pesquisa acadêmica

1. Caroux, L.; Isbister, K. (2016). “Influence of head-up displays’ characteristics on user experience in video games.” *International Journal of Human-Computer Studies*, 87, 65–79. DOI: https://doi.org/10.1016/j.ijhcs.2015.11.001
   - Usado para orientar composição, permanência e organização espacial das informações do HUD.

2. Peacocke, M.; Teather, R. J.; Carette, J.; MacKenzie, I. S.; McArthur, V. (2018). “An empirical comparison of first-person shooter information displays: HUDs, diegetic displays, and spatial representations.” *Entertainment Computing*, 26, 41–58. DOI: https://doi.org/10.1016/j.entcom.2018.01.003
   - Usado para pensar a apresentação de saúde, munição, arma e navegação de acordo com a tarefa informacional.

3. Kao, D. et al. (2024). “How does Juicy Game Feedback Motivate? Testing Curiosity, Competence, and Effectance.” *Proceedings of the CHI Conference on Human Factors in Computing Systems*. DOI: https://doi.org/10.1145/3613904.3642656
   - Usado como apoio ao feedback audiovisual imediato, proporcional e coerente dos estados do puzzle.

4. Theisen, K. (2023). “The UX of settings menus in video games.” Dissertação de Mestrado em Digital Media, Drexel University. DOI: https://doi.org/10.17918/00001612
   - Usada como referência de usabilidade, clareza de navegação e heurísticas de design universal em menus.

5. Schmalzer, M. (2020). “Play While Paused: Time and Space in Videogame Pause Menus.” *Journal of Games Criticism*. Publicado originalmente em agosto de 2020.
   - Usado como referência teórica para tratar o menu de pausa como parte da experiência e não apenas como uma lista de comandos.
   - Página do artigo: https://gamescriticism.org/2023/07/25/play-while-paused-time-and-space-in-videogame-pause-menus/

6. Bao, G.; Weng, B.; Ding, L.; Du, Q.; Zang, Y.; Wang, J.; Yan, F. (2026). “Functional node layout in Metroidvania game worlds: A complex network analysis.” *PLOS ONE*, 21(7), e0354705. Publicado em 31 de julho de 2026. DOI: https://doi.org/10.1371/journal.pone.0354705
   - Usado para orientar a relação entre checkpoints, pontos de teletransporte, chefes e a rede de conexões dos biomas.

## Documentação técnica

7. Unity Manual — One-Way platforms / Platform Effector 2D.
   - Referência conceitual para superfícies que sustentam o ator por cima, mas permitem atravessamento em outras direções. A implementação da Brumaflor foi feita no motor próprio e não depende de Unity.

## Como essas fontes foram aplicadas

- **HUD:** informação vital reduzida mas persistente; arma e munição em grupo compacto; minimapa transparente e opcional.
- **Feedback de puzzle:** arco, marcador, pétalas e pulso compartilham a mesma fase lógica para evitar divergência entre o que o jogo mostra e o momento em que aceita a interação.
- **Menu:** uma única ação contextual de retorno nas páginas internas; a saída ao título permanece separada por ter consequência diferente.
- **Computaflor:** a viagem rápida obedece à rede real de biomas visitados; a escolha de retorno foi separada da viagem.
- **Plataformas:** sustentação superior permanece ativa; o atravessamento é restrito ao canal de colisão do jogador.
