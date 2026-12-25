# PROMPT ESPECIALIZADO — CORREÇÃO E VALIDAÇÃO DA FASE 02 NO IPHONE

## Papel
Atue como engenheiro sênior de gameplay, frontend mobile Safari, renderização Canvas 2D, arquitetura de build/deploy e QA. Repositório: dragoproducoes-web/Brumaflor. Branch exclusiva: fix/space-route-02-iphone-density.

## Objetivo
Corrigir o playtest real no iPhone:
1. Menu de pausa não pode cobrir HUD/informações de armas.
2. Canvas e interface precisam caber no viewport landscape real; nave nunca pode desaparecer/cortar.
3. Bloquear zoom de página por pinch/gestos e remover zoom cinematográfico interno da rota.
4. Reduzir apenas um pouco a sensibilidade do gesto do polegar direito, preservando disparo, foco e troca de arma.
5. Aplicar a dificuldade escolhida no menu principal à Fase 02, em todas as opções.
6. Aumentar quantidade e variedade de inimigos, com progressão coerente com a dificuldade.
7. Aumentar densidade e variedade dos asteroides/cenário, mantendo corredores seguros.
8. Incorporar a arte vertical Terra → Titã gerada anteriormente, se o binário original puder ser recuperado. Não substituir por outra arte silenciosamente nem afirmar integração sem asset versionado e carregado.

## Diagnóstico obrigatório
- Verificar branch real e commit servido no preview.
- Verificar Pages: checkout do preview deve usar a branch que disparou o push; ref fixo em outra branch publica código antigo.
- Verificar workflows de teste para push e PR na branch de correção.
- Verificar Service Worker, versão de cache e estratégia de atualização; cache antigo pode servir HTML/JS desatualizados no iPhone.
- Confirmar SHA do HTML servido, scripts importados e arquivos de arte carregados. Não confundir commit, CI, deploy e cache do cliente.
- Auditar escala CSS do shell, canvas, visualViewport, safe areas, resize/orientation e transforms do renderer.
- Distinguir zoom do navegador de zoom interno. Bloquear pinch/gestos e manter escala de gameplay 1:1.
- Reservar explicitamente a área da HUD no pause; permitir scroll interno apenas no painel.
- Rastrear #difficulty do hub até waves/patrols e estado da Fase 02.
- Medir inimigos/asteroides por setor, simultâneos, projéteis e custo de renderização. Não apenas inflar números.

## Preservação
- Não alterar main nem mesclar PR automaticamente.
- Não reescrever física global, algoritmo/direção/cooldown/custo/alcance do dash, nem hitboxes/fases de Lari.
- Não alterar semântica do joystick esquerdo.
- Não mudar zona de troca de arma do polegar direito.
- Preservar checkpoints, inventário, escoltas, atalhos, recompensas e progresso.
- Manter canvas lógico 960×540, proporção 16:9 e layout landscape.
- Se Safari não permitir bloquear uma capacidade, registrar a limitação; não prometer controle absoluto sobre recursos de acessibilidade do sistema.

## Fluxo Superpowers por etapa
1. Ler código atual e comparar com o último commit servido.
2. Executar baseline direcionado.
3. Escrever teste que falhe pelo bug.
4. Executar e registrar RED.
5. Fazer a menor correção de causa-raiz.
6. Executar teste direcionado e registrar GREEN.
7. Rodar regressões de nave, armas, Lari, checkpoints, touch e rota.
8. Atualizar prompt, plano e changelog com SHA e evidência.
9. Só então avançar.
Se um teste falhar, não empilhar correções: investigar novamente. Após três tentativas sem resolver, parar e revisar arquitetura.

## Critérios de aceitação
- HUD/armas legíveis com pause aberto no iPhone landscape.
- Painel dentro da área abaixo da HUD; em telas baixas, só o conteúdo rola.
- Shell/canvas dentro do viewport após rotação e mudança das barras do Safari.
- Pinch/gestos não alteram escala da página; escala interna fica 1.0.
- Nave sempre visível em sua âncora.
- Gesto direito exige movimento ligeiramente maior, sem dificultar disparo/foco nem alterar double-tap.
- easy/normal/hard chegam à engine e alteram waves/patrols de forma mensurável e testada.
- Densidade cresce sem exceder limites nem fechar corredores.
- Arte só conta como integrada após asset versionado, caminho correto, carregamento confirmado e teste de fallback.
- Node 22, GitHub Actions e Pages verificados para o SHA final.
- Teste humano Safari iPhone landscape e aprovação continuam obrigatórios antes de merge.

## Relatório final obrigatório
Listar causa-raiz por sintoma; arquivos/etapas; SHA; testes RED/GREEN e suíte completa; CI e Pages com links; URL preview e prova de branch/commit; arte integrada ou bloqueio concreto; teste físico pendente e riscos. Nunca declarar pronto/corrigido/publicado sem evidência.
