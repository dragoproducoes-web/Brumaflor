# Changelog — Rota 02: Travessia Vetorial

## Brumaflor 8.0 / Stage ID `space-route-02-earth-to-blood-cold`

### Conteúdo
- Nova missão vertical da órbita terrestre à aproximação de Sangue Frio, em sete segmentos.
- 19 formações de inimigos com padrões distintos, 13 arquétipos e chefe colossal Lari.
- Cinco armas, bombas/EMP, vidas, blindagem, núcleos, fragmentos de relé, células vetoriais e pickups de munição.
- Cinco segredos, incluindo o desbloqueio da Cadeia de Relé e a proteção da baleia ciborgue.
- Ruptura Vetorial com encadeamento de alvos, desaceleração temporal e regra de vulnerabilidade para Lari.

### Apresentação
- Corredor vertical de combate 440×470 dentro do canvas 960×540 / 16:9.
- Laterais não letais com telemetria, sinal de Lari, progresso e cenário.
- Parallax multicamada, Terra, megastruturas de civilização Tipo III, cinturão de asteroides, data center, destroços, jardim de vácuo, baleias ciborgues, enxame de losangos e Sangue Frio.
- Zooms cinematográficos em transições, revelações planetárias e chefe.
- Explosões localizadas, telegraphs, hit feedback e projéteis sempre acima de arte/partículas.
- Efeitos sonoros procedurais integrados ao `AudioFeedback` existente; controle de volume e redução de flashes compartilhados.

### Integração
- Entrada no menu principal e estado resumido de conclusão.
- Save schema 12 preservado; `stageProgress` e `spaceRouteProgress` recebem resultados sem apagar dados de campanha.
- Recompensas permanentes idempotentes e proteção contra save corrompido/futuro ou gravação concorrente.
- Controles contextuais remapeáveis em `ship-topdown`; bindings globais da plataforma preservados.

### Refinamentos desta rodada
- Corredor de combate central com limites próprios; laterais são cenário/telemetria e não aceitam movimento, disparo ou coleta.
- Normalização do movimento diagonal e perfil Focus remapeável para voo de precisão; hitbox central pequena e visualmente marcada.
- Ruptura Vetorial tem time-dilation sem congelar scroll, seleção de hostis elegíveis, custo integral e sem autorreembolso pelos próprios abates.
- Near-miss recompensa esquiva por projétil, com cooldown global para evitar farming abusivo.
- Padrões de ataque têm telegraph; inimigos fora da área visível não disparam.
- Três nós de relé permanecem simultaneamente acessíveis no encontro secreto do data center.
- Drops acompanham o scroll e podem ser coletados no corredor; armas desbloqueadas são persistidas no perfil da nave, separadas do arsenal terrestre.
- Lari abre a rota final após ser derrotada; a missão só conclui quando a nave alcança a aproximação de Sangue Frio.
- Bombas e Ruptura respeitam a janela de vulnerabilidade de Lari; baleia neutra não é alvo automático de bombas, mísseis ou especial.
- Vitória aplica recompensas de primeira conclusão via `applyStageResult`, com idempotência e merge no save schema 12.
- Adicionado perfil de redução de flashes sem remover sinais necessários à leitura dos ataques.

### QA
- Baseline do branch: 151 testes; suíte final: 154/154 arquivos de teste aprovados.
- `node --check`, `git diff --check` e smoke HTTP (página principal, missão e módulos) passaram.
- A missão abre em `space-route-02.html` e também possui entrada no menu principal.
- O teste automatizado não substitui playtest humano. Chromium/Playwright local foi bloqueado pela política do ambiente; não houve inspeção visual confiável nem playtest humano nesta sessão.

## Revisão de câmera, transições e arsenal — dezembro de 2026
- Biomas agora fazem crossfade por distância (920 unidades), com o ambiente seguinte aparecendo antes da fronteira.
- Asteroides e destroços deixaram de trocar conjuntos aleatórios por bandas curtas; suas trajetórias ambientais são contínuas e determinísticas.
- A singularidade de fundo recua durante a batalha de Lari; telegraph e parte vulnerável recebem indicação visual mais clara.
- HUD mostra arma completa, munição, posição no arsenal, tecla de troca e prontidão da Ruptura Vetorial.
- Caches determinísticos garantem Matriz Dispersora, Lança de Fase e Míssil Guiado ao longo da travessia.
- Testes adicionais cobrem crossfade e desbloqueio/troca de armas.

## Fragmento de Lari, asteroides, spritesheet e Hub Central — 11 de dezembro de 2026
- Corrigida a integridade impossível do Fragmento: quatro partes somam exatamente a vida do chefe; a fase agora avança pelas partes destruídas e sempre alcança o núcleo.
- Exposição do chefe ampliada para 2,05 s; hitboxes das asas alinhadas à arte e halo/rótulo acompanha a parte exposta.
- Dash agora causa dano aos inimigos que atravessa usando colisão varrida.
- Ruptura Vetorial passou a executar thrust automático por cada alvo elegível e retornar à posição original da nave; o traçado é visível e a energia não é reembolsada por abates próprios.
- Asteroides passaram a ser entidades móveis determinísticas que entram pelas bordas. Parte contém loot; os asteroides de loot são maiores/mais escuros e perigosos por contato.
- Data centers e destroços usam posições world-space estáveis e entram lateralmente.
- Panorama fotográfico da Terra é o único planeta terrestre; a câmera recua em zoom contínuo 3,2 → 0,7, sem montar imagens de escalas diferentes.
- Adicionada e integrada spritesheet RGBA da nave (12 células, 4×3, 128×128) com fallback procedural.
- Reforçadas silhuetas de interceptadores/alas; aumentadas as reservas de munição, com upgrade de armas até nível 3 e +16% de dano por nível acima do primeiro.
- Hub Central de fases permite Jornada Principal e Travessia Vetorial; o acesso à fase espacial fica deliberadamente livre nesta build.
- Menu da fase espacial recebeu Resumo, Mapa da Rota, Arsenal, Controles, Ajustes e retorno ao Hub.
- QA da revisão: 160/160 testes, `node --check` integral, `git diff --check` e HTTP 200. Chromium headless ficou bloqueado antes da captura; sem playtest humano declarado.


## Integração da correção de entrada e visibilidade — 24 de dezembro de 2026
- A correção de entrada lateral foi adaptada às trajetórias parabólicas da linha de densidade: o ponto inicial da curva considera raio × escala² e halo 1,6× para asteroides colossais/secretos; o ponto de controle acompanha o deslocamento, preservando a curvatura.
- O asteroide 85 recalcula o início da curva após os overrides de raio, classe e escala.
- O culling horizontal usa a extensão visual e margem de 48 unidades; a janela vertical anterior foi preservada.
- A Ruptura Vetorial rejeita centros de alvos que não comportem o corpo inteiro da nave, incluindo inimigos, braços, núcleo e cabeça de Lari; a nave permanece limitada ao playfield durante a sequência.
- A integração mantém as entradas top/bottom/spiral, colisões, formações, velocidades e sistemas mais recentes da linha de densidade.


## Estabilização de arte, asteroides e chefe — 25 de dezembro de 2026
- Personagem terrestre: pose solicitada somente após decodificação; fallback prioriza pose de repouso pronta e termina em silhueta procedural. Removido o retângulo vermelho de carregamento.
- Vistas conceituais mantêm lazy-loading: ambiente ativo e destinos diretos de portais são antecipados, sem baixar todos os biomas na inicialização. Imagens exigem decode e dimensões válidas; o fallback geométrico permanece.
- Rota 02: remoção da leitura de pixels do spritesheet da nave; frames de corpo 0/1/3 são selecionados por coordenadas fixas e desenhados somente após decode. Falhas de desenho retornam à nave procedural.
- Todos os cinco emissores do cinturão usam entrada lateral alternada, corpo e halo fora do viewport. O culling usa a mesma extensão visual e conserva a margem vertical.
- Lari mantém quatro etapas, agora com 2.060 HP totais: braços 260 cada, núcleo 720 e rosto final 820. Ataques acelerados, janelas de exposição menores e telegraphs preservados.
- A cabeça final recebe máscara/coroa procedural inspirada de modo abstrato na iconografia Anunnaki; artes finais das partes continuam fora desta etapa.
- Testes automatizados incluem carregamento de sprites, vistas, frames da nave, entradas laterais, asteroide secreto 85 e progressão/dano das quatro etapas.
- Esta rodada não substitui inspeção visual humana nem playtest no Safari/iPhone.
