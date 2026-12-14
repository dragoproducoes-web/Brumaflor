# BRUMAFLOR — Etapa 3.1: aplicação das referências de design

## O que foi preservado
- Motor Canvas e módulos existentes.
- Dez biomas, cada setor com 4.800 px de extensão horizontal.
- Câmera horizontal e estrutura geral de combate/plataforma.
- Portas somente nas extremidades e acionadas deliberadamente com E.

## O que foi aplicado

### Identidade ambiental
- Dez pinturas panorâmicas próprias, uma por bioma.
- Dez camadas distantes suavizadas para parallax e dez placas de textura integradas aos materiais.
- A geometria agora tem 260 plataformas/estruturas com assinaturas distintas por setor, sem alterar o comprimento das fases.
- Materiais mantêm uma base procedural leve; as imagens entram como textura e profundidade, não como substituição da colisão.

### Ritmo e encontros
- 183 inimigos em 13 arquétipos, com dez distribuições de encontro distintas. Os setores não repetem mais a mesma lista de posições.
- Três encontros de chefe em setores separados: Forja, Torre e Câmara do Núcleo.
- Chefes anunciam ataques com telegraph e escalam para três padrões/fases conforme perdem vida.
- Checkpoints regulares e checkpoints de aproximação antes dos três chefes.
- Áreas finais dos chefes ficam livres de inimigos comuns próximos para preservar a leitura do confronto.

### Puzzles e progressão
- Cisternas: sequência de três válvulas (Jusante → Nascente → Canal Central).
- Forja: circuito com duas linhas ativas e uma linha central desligada; o console confirma a configuração.
- Arquivo: sequência de memórias (Perda → Promessa → Origem).
- Cada puzzle restaura um relé. Os três relés abrem o selo da Câmara do Núcleo.
- Nove câmaras ocultas com recompensas, reveladas após destruir paredes frágeis.
- Dash e Canhão de Pulso foram colocados em pontos alcançáveis pelo caminho principal; o dash continua condicionado à aquisição do módulo.

### Enredo e orientação
- Objetivo explícito desde a tela inicial: obter Dash e Pulso, restaurar três relés, abrir o selo e derrotar A Voz Sem Rosto.
- Dez registros ambientais contam a história da cidade, da Flor-Âncora e da inteligência que imita vozes humanas.
- O HUD indica o próximo relé e apresenta a pista quando o jogador se aproxima de um mecanismo.
- Progresso de relés, habilidades, puzzles e inimigos derrotados é salvo.

## Relação com a pesquisa

1. **Team Cherry / PC Gamer — mapa iterativo e coerência física.** A entrevista descreve salas inicialmente prototipadas com geometria simples, testadas e depois enriquecidas com arte, inimigos e interações. A aplicação aqui foi preservar a estrutura de circulação já aprovada e enriquecer cada setor por camadas visuais e encontros próprios, sem trocar o motor. A próxima etapa ainda deve testar atalhos e backtracking opcional no percurso real.
2. **Sébastien Bénard / Game Developer — picos e pausas de ritmo.** A abordagem de Dead Cells descrita no artigo usa o diretor procedural de modo contido e alterna picos dramáticos com pausas. A aplicação foi variar os pontos de encontro, reservar zonas de respiro, posicionar checkpoints e separar os três chefes dos grupos comuns.
3. **Bao et al. / PLOS ONE (2026) — nós funcionais como rede.** O estudo analisa checkpoints, teletransportes e chefes em relação à cobertura, redundância e posição na rede. A aplicação foi distribuir checkpoints ao longo dos setores, criar checkpoints de aproximação e manter os chefes em setores distintos e em áreas de confronto próprias. A conectividade estrutural de dez setores continua verificada por teste automatizado.
4. **Andriano & Caracciolo / Eludamos — ecologia ambiental.** O artigo discute como a exploração metroidvania pode apresentar o ambiente não humano como agente, não mero cenário. A aplicação narrativa foi tornar a rede, a vegetação e os cabos uma ecologia que reage, cresce e defende o Núcleo; cada bioma tem seu próprio vocabulário visual e registro narrativo.

## Limites conhecidos
- Os inimigos são desenhados e animados por formas procedurais no Canvas; ainda não são spritesheets pintados individualmente. A animação já inclui asas, pernas, oscilação, pulsação e antecipação de ataque.
- As pinturas panorâmicas são camadas de fundo; não substituem tilesets modulares pintados de bordas, cantos, paredes e transições.
- Os puzzles têm lógica e feedback, mas ainda precisam de playtest para calibrar clareza, tempo e dificuldade.
- Não foi possível concluir o Chromium headless neste ambiente. Os testes automatizados de código e renderização simulada passaram; isso não substitui playtest no Firefox/Chromium do usuário.

## Fontes
- PC Gamer, *How to design a great Metroidvania map*: https://www.pcgamer.com/how-to-design-a-great-metroidvania-map/
- Game Developer, *Building the Level Design of a procedurally generated Metroidvania: a hybrid approach*: https://www.gamedeveloper.com/design/building-the-level-design-of-a-procedurally-generated-metroidvania-a-hybrid-approach-
- Bao et al. (2026), *Functional node layout in Metroidvania game worlds: A complex network analysis*, PLOS ONE: https://doi.org/10.1371/journal.pone.0354705
- Andriano & Caracciolo, *Metroidvania ecologies*: https://doi.org/10.7557/ejcgc.v16i2.7958
