# CHANGELOG — BRUMAFLOR 8.0

## Base preservada

- Base integral da versão 7.1; campanha plataforma permanece como entrada padrão.
- Mantidos os assets originais e as propriedades principais da campanha.
- Save schema passou de 11 para 12 com campo aditivo `stageProgress`.

## Engine e runtime

- Criado schema de estágio e validação de modalidades, arquétipos, câmera, layers, tilemaps e objetos.
- Criados registry e runtime com lifecycle, snapshots JSON-safe e transição com recuperação de falha.
- Criado adaptador de compatibilidade para a modalidade plataforma.
- Criados perfis contextuais de controles sem alterar os bindings da plataforma.
- Criado laboratório QA separado da campanha.

## Renderização e câmera

- Criado esquema de tilemaps multicamadas, atlas, parallax, culling e ordenação por papéis.
- Criado cache LRU de chunks com limites e fallback.
- Integrado pipeline de scene para desenhar background, conteúdo do modo e foreground/oclusão.
- Adicionados perfis de câmera e zoom suavizado com transform inverso para entrada por mouse.
- Adicionados eventos de zoom de estágio e persistência da transição de câmera.

## Gameplay

- Criado sistema configurável para agarrar, segurar, sacudir, carregar e arremessar objetos.
- Criadas físicas e controladores próprios para top-down, jetpack, veículos top-down/laterais e naves laterais/verticais.
- Adicionados disparos/combate embarcado a jetpack e veículos.
- Criados dez arquétipos de estágio.
- Criados dez cenários QA para cobrir as modalidades e arquétipos; testes cobrem transição e snapshot/restore de cada modalidade.
- Integrada manipulação de núcleo ressonante no cenário top-down de QA.

## Progressão e documentação

- Adicionado progresso de estágio com tentativas, recordes e recompensas de primeira conclusão idempotentes.
- Criados manual, relatório técnico, relatório de testes e guia de autoria.

## Limites conhecidos

- Nenhum novo nível definitivo foi criado; a campanha permanece inalterada por intenção.
- O Stage Lab usa geometria de QA, não os assets finais.
- Os novos estágios ainda não foram inseridos no mapa, portais ou viagem rápida da campanha.
- O renderer de atores de cada estágio de produção é fornecido por `services.renderMode`; o pipeline de camadas e câmera está disponível.
- A UI de remapeamento dos perfis novos e o Stage Lab ainda não estão conectados ao menu de controles antigo.
- A interação agarrar/sacudir/arremessar está exercitada no modo top-down QA; não foi acoplada à plataforma da campanha.
- Não foi realizado playtest visual humano nesta execução.
