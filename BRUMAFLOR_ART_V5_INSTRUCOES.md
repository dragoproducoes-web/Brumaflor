# Brumaflor — especificação para geração de artes V5

**Status:** preparar geração futura. Nenhuma imagem nova foi produzida na Etapa 5.0.

## Princípios de integração
- Não criar moldura, vinheta nem decoração fixa à viewport. Chão, teto e plataformas são partes do mundo em coordenadas de mundo.
- Não mudar física, colisão, posicionamento, escala de gameplay, câmera, IA ou duração de fase para acomodar imagens.
- Portas precisam ser arquitetura de cenário: parede de rocha/raízes, vão central transparente, profundidade, ombreiras enraizadas e soleira integrada ao piso. Não incluir portal oval, anel de energia, placa ou texto flutuante.
- Consoles de puzzle são objetos decorativos/interativos sem hitbox, sem sombra que pareça uma plataforma e sem hazard.
- Superfícies de plataforma precisam sugerir sustentação no terreno; corpo e raízes conectam a plataformas inferiores ou chão. Plataformas suspensas são exceções.
- Criaturas devem ter silhueta consistente, pivô fixo e quadros de animação sem mudança de escala.
- Todos os PNGs usam alfa real. Nunca pintar quadriculado como transparência.

## Especificações por asset
- Plataformas: 512×128 superfície; 512×256 corpo; 128×160 terminação; 128×768 suporte de raiz.
- Chão: 1024×256, tile horizontal sem emenda.
- Teto: 1024×128, tile horizontal sem emenda.
- Portas: 768×704 por bioma; abertura arquitetônica transparente central.
- Consoles: 480×512 por bioma; dispositivo vertical e independente.
- Inimigos: 12 faixas de 2048×256; oito quadros de 256×256 por faixa.
- Chefes: três faixas de 2048×256; oito quadros de 256×256 por faixa.

## Convenção de nomes
Os caminhos exatos estão em `assets/art_v5/manifest.json`. Não renomear. Substituir somente arquivos `awaiting_art` com imagens validadas, mantendo os demais fallbacks.

## Controle de qualidade antes de integrar
1. Verificar alfa real, dimensões e modo RGBA.
2. Verificar continuidade de tile em chão, teto, superfície e corpo.
3. Verificar pivô e âncora em cada frame de animação.
4. Fazer preview a 1× e em screenshot de gameplay.
5. Validar que os PNGs não criam falsa leitura de colisão nem escondem projéteis/ameaças.
6. Atualizar manifesto para `integrated` somente depois de testar no jogo.
