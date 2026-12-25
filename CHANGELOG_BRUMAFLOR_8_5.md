# Brumaflor 8.5 — Changelog

## Nave da Travessia Vetorial
- A nave agora é desenhada em camada própria de coordenadas de tela, depois de restaurar o contexto de mundo com zoom e recorte.
- O desenho redefine alpha e composição para valores seguros antes de renderizar o corpo.
- O atlas só é usado quando está carregado e possui dimensões esperadas; o desenho procedural permanece como fallback.
- O corpo da nave permanece presente durante o dash; rastros direcionais são efeitos separados atrás dela.
- Coordenadas e dimensões recebem valores de segurança para evitar uma posição inválida tornar o sprite invisível.

## Dash
- Duplo toque em A/D/W/S em até 280 ms dispara dash para esquerda/direita/cima/baixo.
- Shift permanece como alternativa.
- A direção do segundo toque é transmitida ao motor; o dash cardinal percorre 112 unidades, respeita os limites do playfield e atualiza coordenadas de tela e mundo.
- Custo de energia, cooldown, invulnerabilidade, varredura de colisão e regras de dano existentes foram preservados.
- A detecção existente de duplo toque do modo plataforma foi mantida.

## Testes
- Adicionado `test-space-route-02-ship-visibility-and-directional-dash.mjs` com testes de entrada real, quatro sentidos do dash, limites, consumo de energia, ancoragem de renderização e fallback.
