# Changelog — Brumaflor 6.2 → 6.3 revisada

## Base preservada

O pacote foi montado a partir do ZIP 6.2 original. Permanecem o motor Canvas, os módulos e assets existentes, os 10 biomas públicos, a arena final, portas, puzzles, inimigos, chefes, armas, progressão, HUD e testes anteriores.

## Implementações

### Mapa, portas e segredos
- Estados de sala separados: desconhecida, descoberta, visitada, acessível e bloqueada.
- Descoberta e conclusão são estados independentes por conexão/porta.
- Arena final permanece oculta até descoberta do acesso; ícones de chefe comum, arena final e porta final são distintos.
- 14 segredos passam a ter IDs estáveis, bioma, condições declaradas de descoberta/conclusão, recompensa e estado persistente.
- Selo de 100% exige que todos os segredos cadastrados tenham sido coletados.
- Descoberta de segredo em parede destrutível é salva imediatamente, mesmo antes da coleta.

### Pausa e controles
- Pausa em submenus com retorno hierárquico e simulação congelada.
- Informações de missão, arsenal, recursos, segredos, chefes, interações e progresso reunidas nos submenus.
- Dicas graduais desbloqueadas após eliminar inimigos vivos da região atual; progresso salvo.
- Controles de 25 ações por teclado e cinco botões de mouse; conflitos bloqueados, persistência, restauração de padrão e captura cancelável.
- Escape de emergência preservado; repetição automática não alterna a pausa em cascata nem fecha o mapa; perda de foco limpa entradas/edges pendentes e preserva o submenu atual; `pointercancel` libera todos os botões de mouse.

### Colisão e IA
- Classes explícitas de geometria e canais de colisão separados.
- Colunas verticais finas atravessáveis; plataformas sólidas e unidirecionais continuam colidindo; nova classe semissólida sustenta pouso por cima, permite atravessar de baixo para cima e deixa projéteis passarem.
- Grafo de plataformas com caminhada, queda e salto calculado por parâmetros físicos e caixa real do agente; rota pondera risco; cache distingue largura/altura dos inimigos, persiste entre quadros e invalida ao mudar portas/geometria; inimigos capazes executam saltos.
- Seis arquétipos e oito estados de IA; memória de última posição, linha de visão, reação e retorno; stun é efetivo e aplicado por dash/pisada.
- Flanqueador e defensor têm comportamentos próprios testados.

### Arte e combate
- Renderer usa quatro spritesheets V4 presentes e os SVGs V2 presentes; deixa de pedir folhas V5 inexistentes para inimigos.
- Debug de colisão/hitbox desligado por padrão; F3 alterna o modo de desenvolvimento.
- Perfis das seis armas centralizados em `src/weapons.js`.
- Míssil teleguiado: dano por projétil 4 → 6; demais parâmetros mantidos.
- EMP: 2 cargas iniciais, máximo 4, snapshot da viewport/sala, dano de chefes em 50%/30%, chefe final não pode morrer por uma única ativação.
- Granadas independentes: máximo 5, balística, fusível, quique, raio/dano com queda e bloqueio por linha de visão; plataformas sólidas bloqueiam também por baixo, enquanto plataformas unidirecionais são top-only.
- Novo SVG de granada, efeitos sonoros/visuais próprios e opção de reduzir flashes.

### Persistência e QA
- Save schema 7 → 10, com migração para novos estados.
- A inspeção do ZIP 6.2 encontrou 64 testes executados pelo script (embora o relatório 6.2 citasse 43); o baseline foi reexecutado e aprovou 64/64. A versão revisada executa 99 arquivos: +35 em relação ao pacote-base. Testes legados foram atualizados quando verificavam detalhes internos obsoletos, mantendo os arquivos e cobrindo comportamento equivalente ou mais forte.

## Valores alterados

| Parâmetro | 6.2 | 6.3 revisada | Motivo |
|---|---:|---:|---|
| Dano por projétil do míssil teleguiado | 4 | 6 | Recompensar aquisição tardia; preservar cooldown/velocidade/vida do projétil |
| Cargas EMP iniciais | — | 2 | Nova mecânica |
| Limite de cargas EMP | — | 4 | Evitar estoque infinito |
| Granadas iniciais | — | 0 | Nova mecânica independente |
| Limite de granadas | — | 5 | Recurso tático finito |
| Save schema | 7 | 10 | Persistir segredos/portas/descobertas/dicas/explosivos |

## Limitações preservadas no changelog

- Nenhuma reformulação ambiental ampla foi feita.
- Os 95 slots V5 continuam planejados, sem imagens raster produzidas nesta etapa.
- Reinício de sala não foi criado porque não havia operação segura preexistente.
- Playtest visual/humano não foi realizado; ver relatório técnico.
