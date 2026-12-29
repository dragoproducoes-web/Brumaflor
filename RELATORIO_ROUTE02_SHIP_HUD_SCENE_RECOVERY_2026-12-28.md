# Relatório de depuração — Travessia Vetorial: nave e HUD
Data: 28/12/2026

## Objetivo
Evitar que uma falha durante o desenho do cenário ou das entidades interrompa a renderização dos elementos essenciais da missão: nave do jogador, escoltas e HUD.

## O que a auditoria encontrou
A função `renderSpaceRoute02` desenhava o pano de fundo e toda a camada de mundo antes de chamar `drawShip` e `drawHud`. Não havia uma fronteira de recuperação entre essas duas etapas. Uma exceção em qualquer desenho anterior fazia a função sair pelo `finally`, sem executar nave e HUD.

O loop principal agenda o próximo `requestAnimationFrame` antes de atualizar e renderizar o quadro. Portanto, uma exceção recorrente associada a uma entidade, efeito ou setor pode interromper vários quadros seguidos; quando a condição deixa de ocorrer, nave e HUD reaparecem. Esse mecanismo é compatível com o sintoma relatado.

**Limite do diagnóstico:** não foi possível capturar o erro original no Safari/iPhone do usuário nesta sessão. O defeito estrutural de propagação de exceções foi comprovado por teste; a exceção específica que ocorre no aparelho ainda não foi observada diretamente.

## Correção
- A camada de cenário/mundo agora é isolada da camada essencial de tela.
- Se o desenho do cenário ou de uma entidade falhar, a recuperação reatribui a largura intrínseca do próprio Canvas. Isso reinicializa bitmap, transformação, recorte e pilha de estado — algo que `setTransform()` sozinho não faz.
- O quadro recebe um fundo escuro de segurança com pontos de referência, e a nave, escoltas e HUD continuam sendo desenhados.
- O erro é registrado no console com setor e posição da rota, apenas uma vez enquanto persistir a mesma falha. Isso fornece a mensagem real para identificar e corrigir a entidade ou efeito que originou o problema, sem voltar a esconder a nave e o HUD.
- A imagem enviada foi mantida como referência visual. O atlas do jogo não foi substituído, pois isso não é necessário para proteger a renderização e seria uma alteração não relacionada ao bug.

## Teste de regressão
O teste de visibilidade agora injeta uma exceção no caminho real de desenho de projéteis, dentro da camada do mundo, na posição 76.999 da rota. Antes da correção, a exceção escapava e a função não chegava a desenhar nave e HUD. Depois da correção, o teste confirma que:
- o Canvas foi efetivamente reinicializado;
- nave e HUD foram desenhados após a recuperação;
- o erro foi registrado;
- a pilha de estado do teste terminou equilibrada.

A suíte completa de Node passou no commit `4c1a2654671c6087ae436d20b781642c3f50aca8`: **251 resultados PASS, zero falhas**. As verificações focadas de nave/HUD, hitboxes de Lari, spritesheet, ondas e portão pré-Lari também passaram.

## Pendente
O teste automatizado prova a recuperação quando uma operação de desenho falha. Ainda falta observar a mensagem do console no Safari/iPhone para fechar a causa específica que dispara o problema na execução real.
