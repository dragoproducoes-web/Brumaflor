# Brumaflor — art_v5: slots prontos, sem imagens novas

Esta pasta prepara a integração de imagens para a próxima sessão de geração. Nenhuma imagem nova foi gerada nesta etapa. O renderer já procura os caminhos exatos listados em `manifest.json`; enquanto um arquivo estiver ausente, a versão vetorial/procedural ou o asset da versão anterior continua ativo.

## Regras obrigatórias

- Não criar moldura fixa de viewport, vinheta de cantos ou overlay de bordas. A moldura foi removida.
- Portas devem ser massas arquitetônicas de rocha/raízes integradas ao chão e à parede de fundo, com vão central profundo e aberto, soleira e ombreiras conectadas. Não usar oval de portal nem plaqueta flutuante.
- Puzzles são dispositivos visuais sem colisão. Não desenhar hitboxes, placas de dano ou superfícies que pareçam sólidas.
- Plataformas comuns devem parecer apoiadas/ligadas ao terreno. Pontes suspensas devem permanecer minoria.
- PNG com alfa real, sem quadriculado de transparência pintado.
- Manter direção de luz, escala, perspectiva e pivô coerentes por bioma.
- Criaturas: faixa horizontal 2048x256 com oito quadros de 256x256, mesma âncora/pivô em todos os quadros.
- Plataforma: superfície 512x128, corpo 512x256, cap 128×160, suporte 128×768.
- Chão: 1024x256 tileable; teto: 1024x128 tileable. Ambos são texturas de mundo, não moldura de viewport.
- Porta: 768x704; console de puzzle: 480x512.

## Slots

`platforms/<bioma>/`: surface, body, cap, root_support.
`environment/<bioma>/`: ground, ceiling.
`doors/`: um arco por bioma.
`puzzles/`: um console por bioma.
`enemies/`: 12 arquétipos e três chefes, cada um com 8 frames.

Consulte `manifest.json` ou `MANIFESTO_ASSETS_V5.csv` para dimensões e estado de cada arquivo.
