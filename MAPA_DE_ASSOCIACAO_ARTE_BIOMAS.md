# Brumaflor — mapa de associação entre arte e biomas (v2)

## Critério

O código da Etapa 3.1 continua sendo a fonte de verdade para identidade e geometria dos setores. As pinturas novas são estudos panorâmicos: não são spritesheets, não têm transparência, não definem colisão e não cobrem automaticamente os 4.800 u de uma sala. Por isso, a integração usa apenas associações compatíveis e as imagens são desenhadas como uma única vista atmosférica distante, sem repetição horizontal. Os fundos originais continuam no projeto como fallback e como apoio discreto.

Os termos **confirmado**, **conceito**, **proposta** e **integrado** não são intercambiáveis:
- **Confirmado:** nome, função e geometria da sala conferidos em `src/config.js` e `src/world.js`.
- **Conceito:** pintura do pacote recebido, sem validação de gameplay.
- **Proposta:** associação artística julgada compatível, mas ainda sujeita a playtest.
- **Integrado:** asset ligado ao renderer e coberto por teste automatizado de renderização simulada; não significa playtest manual concluído.

## Associações aplicadas

| Arquivo conceitual | Bioma candidato | Justificativa | Risco / tratamento | Estado |
|---|---|---|---|---|
| `CENARIO_CONCEITO_01_CIDADE_RETOMADA` | `hub` — Distrito das Raízes | Ruínas urbanas retomadas por raízes, pontes e vegetação; leitura compatível com o abrigo de superfície | Algumas bordas parecem passarelas. A pintura permanece no plano de fundo, atrás da geometria real | Integrado como vista distante; proposta de associação forte |
| `CENARIO_CONCEITO_02_JARDINS_E_RUINAS_AZUIS` | `canopy` — Jardins de Vidro | Vegetação exuberante, ruínas claras, arquitetura monumental e atmosfera azul; maior correspondência com o bioma botânico | Passarelas pintadas podem sugerir plataformas; não participam da colisão | Integrado como vista distante; proposta de associação forte |
| `CENARIO_CONCEITO_04_CIDADE_ALAGADA_CONCEITUAL` | `cistern` — Cisternas | Quedas d'água, arquitetura tomada pela água e leitura de reservatório em escala monumental | A imagem parece uma cidade aberta, não uma cisterna subterrânea literal; os fundos originais e a paleta de água permanecem como apoio | Integrado como vista distante; associação média, playtest visual pendente |
| `CENARIO_CONCEITO_06_CATEDRAL_AO_CREPUSCULO` | `spire` — Torre de Sinal | Eixo vertical monumental, torre central, relógio/anel e atmosfera de crepúsculo | Não representa literalmente uma torre de transmissão; o fundo original da tempestade continua presente em baixa opacidade | Integrado como vista distante; associação média |
| `CENARIO_CONCEITO_07_RUINAS_COM_ANEL_LUMINOSO` | `reactor` — Reator Abissal | Núcleo luminoso orgânico e estrutura circular reforçam a ideia de energia viva | O cenário é mais orgânico que industrial; o fundo original púrpura tecnológico permanece como apoio | Integrado como vista distante; associação média |
| `CENARIO_CONCEITO_08_SANTUARIO_CELESTE` | `vault` — Câmara do Núcleo | Santuário monumental, luz central e escala cerimonial combinam com o encerramento do arco | A imagem tem elementos de plataformas e vegetação; renderizada estritamente atrás do mundo físico | Integrado como vista distante; proposta de associação forte |

## Biomas preservados sem nova pintura

| Bioma | Razão para preservar o fundo existente | Estado |
|---|---|---|
| `metro` — Linha Morta | O trem, o túnel e a arquitetura ferroviária são específicos e não aparecem nas novas pinturas | Fundo original preservado |
| `foundry` — Forja Subterrânea | Caldeiras, metal e calor industrial não têm correspondência convincente nas novas pinturas | Fundo original preservado |
| `archive` — Arquivo Central | Estantes e arquitetura de armazenamento de memória são mais específicos que as catedrais/ruínas genéricas | Fundo original preservado |
| `nest` — Ninho de Cabos | O ambiente de raízes/cabos vivos tem paleta e materialidade próprias; as novas pinturas são demasiado abertas e monumentais | Fundo original preservado |

## Conceitos arquivados, sem associação forçada

- `CENARIO_CONCEITO_03_VALE_PUERPURA`: panorama púrpura genérico, com ruínas e lua; sobrepõe-se conceitualmente a outros cenários sem representar uma identidade exclusiva de bioma.
- `CENARIO_CONCEITO_05_VALE_LUNAR`: vale monumental e lunar, mas sem elementos suficientes para identificar um dos dez setores reais.

## Limites da integração

As seis vistas são imagens 1286 × 724 em WebP RGB, pré-dimensionadas para o viewport lógico de 960 × 540 com margem horizontal para um deslocamento de paralaxe moderado. Elas **não** equivalem a cinco painéis contínuos nem a um panorama de 4.800 unidades. Foram usadas como planos atmosféricos não repetidos para introduzir a direção visual sem inventar cenários jogáveis. A produção de cinco painéis contínuos por setor, com bordas coerentes e camadas independentes, permanece uma tarefa de arte posterior.
