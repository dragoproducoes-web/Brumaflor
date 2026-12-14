# Relatório técnico — Brumaflor 8.4

## Escopo
Correção dos glitches de visibilidade da nave e recuperação de um combate final de Lari em múltiplas etapas, sem alterar a rota, o HUD aprovado, o modo de teste ou a correção do efeito rosa da 8.3.

## Causas identificadas no código

### Nave
`getSpaceRouteShipSpriteFrame()` escolhia quadros especiais da spritesheet para dash, hit flash e Ruptura Vetorial. Esses quadros representam efeitos visuais (rastro/energia/impacto), não poses estáveis da nave. O renderer também alternava a opacidade do sprite durante invulnerabilidade. A correção limita a imagem principal às poses intactas 0, 1 e 3 e mantém os efeitos auxiliares separados, sem piscar o corpo da nave.

### Lari
O encontro da 8.3 tinha somente o núcleo como ponto vulnerável. Além disso, `hitBoss()` verificava o centro do projétil na posição final contra a caixa do núcleo, embora `updateProjectiles()` já calculasse a trajetória varrida para colisões. Disparos rápidos podiam atravessar o núcleo entre quadros sem causar dano. A correção usa a trajetória varrida para testar hitboxes de braços ou núcleo conforme a etapa.

## Novo ciclo do chefe
- Etapa 1: dois braços independentes, 190 pontos de vida cada. O núcleo permanece protegido.
- Etapa 2: ambos os braços destruídos liberam o núcleo, com 520 pontos de vida.
- Etapa 3: acionada quando o núcleo chega a 42% ou menos da reserva inicial; telegráficos mais curtos e janela de vulnerabilidade de 1,2 s.
- Derrota: somente quando a reserva do núcleo chega a zero; recompensas permanecem idempotentes.
- Vida total exibida: 900 pontos, somando braços e núcleo.

## Verificação executada
- `test-*.mjs`: 166/166 aprovados.
- O teste novo cobre os dois braços, o bloqueio do núcleo, as três etapas, colisão varrida no braço e no núcleo, e estabilidade dos quadros da nave.
- Os testes antigos de chefe, combate, rota completa, auditoria e contratos visuais foram atualizados e aprovados.
- `node --check` foi executado em todos os 73 arquivos JavaScript de `src`.
- Foi tentada uma abertura headless do HTML no Chromium, mas o processo excedeu o limite de 30 segundos e não produziu DOM; por isso, não conto essa tentativa como teste de navegador aprovado.

## Limitação
A aprovação acima é de testes automatizados e validação de renderização com contexto Canvas simulado. Não equivale a um teste humano completo da batalha em navegador. O comportamento visual final da nave e a leitura dos braços ainda devem ser confirmados no navegador do jogador.
