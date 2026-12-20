# PROMPT MESTRE — BRUMAFLOR | CAMPANHA INTEGRADA + ROTA ESPACIAL 02

Trabalhe somente sobre a versão atual da branch da PR #4. Antes de editar, audite o estado real e rode a suite Node 22. Use Superpowers com TDD: teste RED, implementação mínima, regressão GREEN. Preserve tudo que já funciona.

**Objetivo:** unir as fases como uma única jornada, mantendo as mecânicas próprias de cada uma e o mesmo inventário/meta-progresso.

1. **Ponte fase 1 → fase 2:** derrotar o último chefe não encerra a fase. Continue o controle, libere uma nave estacionada no Santuário, permita encontrá-la a pé e embarcar por interação. Só depois da animação curta inicie a rota espacial 02. Sem diálogos/lore/cutscene nesta etapa. Persistir a nave liberada para saves antigos e novos.
2. **Campanha persistente:** levar vidas, continues, armas, munição compatível, pontuação e totais de jornada entre fases e futuras fases. O mesmo save é a fonte de verdade. Resultado da fase espacial atualiza o save também quando houver derrota.
3. **Asteroides bilhar:** spawn mais espaçado; pequenos rápidos e leves, grandes lentos e pesados; entrada em parábola determinística; depois, movimento inercial constante. Só alterar o vetor ao colidir. Resolver colisões 2D com massa e transferência de momento, sem steering, ruído ou órbita aleatória por frame. Manter o segredo 85 e as recompensas.
4. **Visibilidade e cenário:** corrigir a nave no corredor de losangos com desenho procedural garantido. Ampliar o parallax e declarar sua contagem exata; mínimo 14 planos de fundo, mantendo contraste de gameplay e desempenho móvel. Preservar e aprofundar o Data Center Esquecido.
5. **Fragmento de Lari:** quatro estágios legíveis — braços, corpo/núcleo, núcleo instável e cabeça humanoide final. A cabeça só surge depois da destruição das partes anteriores; ataques próprios com aviso, hitbox e feedback. Manter EMP, Ruptura e arsenal funcionando.
6. **Menus:** unificar identidade, tokens, hierarquia e comportamento responsivo das duas fases; nenhum painel pode cobrir HUD/armas ou exceder o viewport/safe area.
7. **Direção de design:** alternar combate intenso e respiros, objetivos claros, padrões previsíveis e contraste alto para perigos. Não redesenhar sistemas aprovados nem substituir o que já funciona. Canva pode fornecer texturas/sprites originais; se a ferramenta não gerar/exportar, registrar a limitação e não simular asset pronto.

**Entrega obrigatória:** atualizar testes, spec/plan/prompt/changelog/relatório; validar todos os `test-*.mjs` com Node 22 e GitHub Actions; verificar deploy do GitHub Pages; informar SHA, preview, número exato de camadas e limitações de playtest. Atualizar a branch da PR #4. Nunca mesclar `main` sem pedido explícito.
