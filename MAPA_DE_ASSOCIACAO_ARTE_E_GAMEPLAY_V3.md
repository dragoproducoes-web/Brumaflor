# Mapa de implementação artística e gameplay — Brumaflor 3.3

| Elemento | Arquivo/código | Função | Estado |
|---|---|---|---|
| Atlas de plataformas e molduras | `assets/art_v2/platforms_foreground_atlas.png` | Superfícies orgânico-tecnológicas, bordas e elementos frontais | Integrado ao renderer; requer inspeção de navegador |
| Inimigos comuns | `assets/art_v2/enemies/*.svg` | 12 arquétipos com fallback procedural | Integrado; carregamento a validar visualmente |
| Chefes | `warden_forge.svg`, `warden_storm.svg`, `warden_core.svg` | Identidade visual dos três chefes | Integrado; carregamento a validar visualmente |
| Dispositivos de puzzle | `assets/art_v2/puzzles/resonance_node.svg` | Nós/caixas orgânico-tecnológicos | Integrado |
| Computaflor | `assets/art_v2/runtime/computaflor_98x123.webp` | Um checkpoint por bioma | 10 posições, sem duplicação |
| Portas | `src/world.js`, `src/renderer.js` | Arcos integrados a rocha e raízes; ligações secundárias | 28 portas / 14 pares |
| Mapa | `Renderer.map()` | Grafo real com salas conhecidas e desconhecidas | Integrado |
| Mira | `src/input.js`, `src/player.js` | WASD/Space independentes e disparo 360° | Teste automatizado aprovado |
| Loot e armas | `src/combat.js`, `src/main.js`, `src/player.js` | Drops probabilísticos e duas armas secretas | Teste automatizado aprovado |
| Puzzles | `src/world.js`, `src/renderer.js`, `src/main.js` | 3 principais + 3 opcionais | Teste automatizado aprovado |

**Limite:** nenhum asset de arte modifica geometria física. A inspeção de navegador e o playtest continuam pendentes.
