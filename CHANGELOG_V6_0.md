# Changelog — Brumaflor Etapa 6.0

## Correções centrais
- Câmera sincronizada imediatamente com o jogador no boot, nova partida, continuar, transição de porta e respawn; easing preservado durante exploração normal.
- HUD reorganizada em cartões com limites não sobrepostos para vida/vidas/continues, arsenal, bioma/habilidades, missão e pista narrativa.
- Mensagens/toasts com quebra de linha e altura máxima.
- Mapa conectado às coordenadas `gx/gy` de `ROOMS`, com passagens curvas ancoradas nos extremos das portas e mini-plantas derivadas dos dados reais de plataformas e câmaras.
- Vinte volumes de câmara/galeria (dois por bioma) usados para composição visual; nenhuma colisão ou plataforma original removida/substituída.
- Dez puzzles, quatro estações distribuídas por bioma, com famílias sequence/circuit/timing e beats narrativos próprios.
- Recompensas de puzzle idempotentes; Dash, Salto Triplo e Canhão de Pulso obtidos pelos puzzles designados.
- Portas com requisitos de habilidade/puzzle mantidas apenas nas ligações previstas; entradas da Câmara do Núcleo exigem Dash e Salto Triplo.
- Fade curto entre portas, com troca de sala única no meio da transição e sincronização de câmera.
- Loot dos chefes: Míssil Guiado após chefe 1, armadura após chefe 2 e continue por chefe; migração de save sem duplicação.

## Preservado
- Dez biomas, 28 portas, 183 inimigos, 300 plataformas originais e três chefes.
- Física, colisões e movimento de base; somente a sincronização da câmera foi alterada nos pontos de ciclo de vida.
- Fallbacks de arte, carregadores de assets opcionais e prompts cumulativos anteriores.

## Testes
- 34 arquivos `test-*.mjs`.
- Suíte executada em duas extrações independentes do ZIP final: 34/34 em cada execução.
- Checagem de sintaxe, HTML/IDs, integridade ZIP e HTTP smoke test.
- Chromium headless não completou a inicialização no ambiente; nenhum playtest humano foi realizado nesta etapa.

## Sem geração de imagens
Nenhuma nova imagem foi gerada nesta etapa. Os slots de arte previamente preparados permanecem opcionais e com fallback.
