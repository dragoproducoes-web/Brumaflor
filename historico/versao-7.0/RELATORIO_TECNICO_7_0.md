# Relatório técnico — Brumaflor 7.0

## Base e método
A versão 7.0 foi implementada em cópia de trabalho da base 6.4. A suíte original foi executada antes das mudanças: 102 testes aprovados. As mudanças foram acompanhadas por ajustes de testes e novos testes automatizados.

## Mecânica de blindagem
`Player` agora mantém `hp`/`maxHp` separados de `armorHp`/`maxArmorHp`. `Combat.hurt()` consome `armorHp` primeiro e só reduz `hp` quando a proteção azul chega a zero. `applyProgressionPickup()` restaura a blindagem a seis, sem aumentar `maxHp`. `save.js` persiste a carga azul; saves anteriores com a antiga propriedade `armor` são normalizados para vida máxima seis.

Caches adicionados:
- `armor-cache-foundry`
- `armor-cache-spire`
- `armor-cache-sanctum`

Os três estão marcados como `preBoss` e posicionados próximos ao início da região. A antiga recompensa de armadura após o chefe da Spire foi removida. O prêmio de míssil guiado do Colosso foi preservado.

## Chefes
- Colosso da Forja: 264×276, 220 HP base; leque frontal e projéteis laterais nas fases avançadas.
- Sentinela do Sinal: 264×276, 255 HP base; leque mais aberto e projéteis oblíquos adicionais.
- Voz Sem Rosto: 286×298, 420 HP base; leque frontal e descarga radial a partir da segunda fase.
- Os ataques mantêm tempo de preparação/telegraph antes da emissão.

## Interface
- HUD fixo em clusters: integridade/vidas/continues; nome da região; arma/munição/EMP/granadas; minimapa.
- Inventário com símbolos para seis armas e dois explosivos.
- Navegação de dicas/segredos entre regiões conhecidas; segredos não revelados permanecem ocultos.
- QWERTY representa as associações atuais dos controles remapeáveis.
- Totais agregados a partir dos estados reais do mundo/save.
- Menu de pausa em composição vertical.
- Mapa mantém a regra de descoberta das portas reais; a decoração de raízes é apenas textura visual e não representa conexão adicional.

## Validação
- `node --check`: módulos principais aprovados.
- `node --test test-*.mjs`: 104 testes aprovados, 0 falhas.
- Captura visual com Chromium headless não foi concluída neste ambiente por travamento de inicialização/encerramento do processo. Não foi realizado playtest humano. A dificuldade dos chefes precisa de validação prática.
