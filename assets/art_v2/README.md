# Assets art_v2

- `concepts/`: conversões WebP de oito pinturas conceituais do pacote recebido. São referências.
- `runtime/`: seis fundos/vistas pré-dimensionados para desenho nativo em Canvas (1286 × 724) e a Computaflor runtime (98 × 123 RGBA).
- `checkpoints/`: master de trabalho da Computaflor (640 × 799 RGBA).
- `source/`: master PNG original da Computaflor (1122 × 1402 RGBA).
- `manifest.json`: caminhos, dimensões, funções e associação de biomas.

As imagens de fundo não definem geometria nem colisões. A Computaflor só substitui a representação visual dos checkpoints que já existem no mundo. O renderer usa carregamento sob demanda para as vistas; em erro, mantém o fundo original e o marcador procedural.
