# Relatório — Upgrade HUD, arte e campo de voo (Rota 02)

## Implementado nesta revisão
- HUD de campanha reposicionado para a faixa inferior direita, em escala menor, fora da área de informações de armas desenhada no canvas.
- Botões de pausa/controles/saída da missão espacial reposicionados para a faixa inferior direita e reduzidos.
- Campo de voo espacial expandido para 960×540; nave, inimigos e projéteis passam a usar a tela inteira.
- Removidas as colunas laterais de telemetria que comprimiam a área de combate; informações essenciais permanecem em HUD overlay compacto.
- Rota ampliada de 17.400 para 30.000 unidades; segmentos e encontros escalados para preservar progressão e intervalo de boss.
- Adicionado panorama espacial gerado como camada de fundo, com scroll de textura e vinheta escura. As formas procedurais existentes permanecem como planos/objetos de ambiente.
- Adicionados atlases conceituais para direção de arte e planejamento de backgrounds, efeitos, inimigos e nave.

## Testes
- Testes Node `.mjs`: executados após atualizar expectativas de geometria, extensão e coordenadas de chefe.
- `node --check` nos módulos de renderer, data e engine.
- Não houve playtest humano nesta rodada.

## Limitações honestas
- Os atlases gerados são pranchas de direção de arte/conceito; não são spritesheets finais com células uniformes e pivôs garantidos. A nave continua usando o desenho procedural existente em runtime até a produção de uma spritesheet técnica dedicada e sua validação/corte.
- O panorama de órbita terrestre é usado como camada distante compartilhada; os outros ambientes ainda combinam arte procedural. A implementação de crossfade completo por environment e todos os backgrounds finais deve ser uma etapa própria após aprovação visual dos assets individuais.
- Criada também uma spritesheet vetorial SVG da nave em grade 4×4 (16 células uniformes e fundo transparente), como primeiro asset técnico de produção. Ela ainda não substitui o renderer procedural: a integração/corte de frames e a validação de animação no runtime ficam explicitamente como próximo passo para não introduzir uma troca visual não testada.
