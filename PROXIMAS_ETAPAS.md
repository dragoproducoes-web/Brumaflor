# Brumaflor — continuidade de produção

## Etapa 3.3 — arte, exploração e combate (implementada; validação de navegador pendente)
- Atlas ilustrado de plataformas e primeiro plano integrado ao renderer.
- Materiais reequilibrados para fusão de natureza e tecnologia.
- Moldura frontal com oclusão seletiva.
- 12 sprites de inimigos e três variantes de chefes em SVG, com fallback procedural.
- Controles WASD/Space independentes e mira de 360 graus.
- Teclado numérico reservado à interação, armas, dash e mapa.
- Salto triplo, duas armas secretas e loot probabilístico.
- Dash com dano único por inimigo e colisão simétrica de projéteis com plataformas.
- Uma Computaflor por bioma, sem sobreposição com perigos ou inimigos próximos.
- 28 portas em 14 pares, conexões secundárias e mapa em grafo.
- Seis puzzles: três principais e três opcionais, com sequência, circuito e sincronização temporal.
- 10 testes automatizados aprovados.

## Etapa 3.4 — validação e polimento obrigatório
- Captura e inspeção real em Chromium/Firefox, com console e rede.
- Playtest humano de todas as salas, portas, armas e puzzles.
- Ajustar alcance e sinalização das rotas secretas e do salto triplo.
- Ajustar oclusão frontal para garantir que alertas, projéteis e portas permaneçam legíveis.
- Avaliar probabilidades de loot, cadência de inimigos e economia de munição.
- Medir performance do atlas e SVGs em dispositivos de menor capacidade.
- Criar famílias adicionais de puzzles (pressão, temporização, orientação e manipulação ambiental).
- Adicionar animações completas de interação, dano, morte, abertura de portas e conclusão de puzzle.

## Regra de continuidade
Não reconstruir o motor nem encurtar os setores. A arte não cria colisões. Não declarar conclusão visual sem inspeção de navegador e playtest.
