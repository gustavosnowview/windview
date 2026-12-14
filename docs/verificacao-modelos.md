# Medições locais para checar os modelos de vento

Levantamento de estações de vento reais até 5 km de cada spot, comparação dos 4 modelos que o WindView usa
(ECMWF, GFS, UK Met Office e Météo-France) e da mediana do WindView com essas medições, e uma proposta de
melhoria. **Nada aqui muda a previsão do site**: os scripts só leem e escrevem arquivos de análise.

- Levantamento completo: [`data/stations.json`](../data/stations.json), gerado por `scripts/verify/stations-survey.mjs`
- Números da verificação: [`data/verification.json`](../data/verification.json) e as tabelas completas em
  [`verificacao-resultados.md`](verificacao-resultados.md), gerados por `scripts/verify/verify-models.mjs`

```bash
export PATH=~/.local/node/bin:$PATH
node scripts/verify/stations-survey.mjs     # refaz o levantamento (cerca de 1 min)
node scripts/verify/verify-models.mjs       # baixa 60 dias e compara (cerca de 10 min; DAYS=, ONLY=spot1,spot2)
```

## Resumo

- **78 dos 277 spots** têm alguma estação até 5 km; **55** têm uma estação com dados abertos e **42** tiveram dados
  suficientes nos últimos 60 dias (14/out a 13/dez/2026), com 50 estações aproveitáveis.
- **A mediana do WindView acerta mais do que qualquer modelo sozinho.** Com 1 dia de antecedência, o erro médio da
  velocidade é de 2,9 nós, contra 3,3 a 3,5 nós de cada modelo. O erro médio de direção é de 21°, contra 24° a 26°. O
  viés geral é quase zero (+0,1 nó). A decisão de usar a mediana está confirmada.
- **Nenhum modelo é o melhor em todo lugar.** Entre as 50 estações, o mais preciso foi o UKMO em 14, o GFS em 9, o
  Météo-France em 9 e o ECMWF em 8; a própria mediana venceu em 10. Trocar a mediana por um modelo único pioraria.
- **Em alguns spots, um modelo erra sempre para o mesmo lado** (ponto de grade em cima de terra ou de morro). Exemplos:
  o ECMWF prevê 6 nós a mais em L'Almanarre e 7 nós a menos em Vargas; o Météo-France prevê 6 nós a mais em Hyannis.
- **Testamos correções fora da amostra.** Elas foram aprendidas nos primeiros 40 dias e medidas nos 20 dias seguintes.
  Os **pesos por spot** reduzem o erro de 3,0 para 2,7 nós e melhoram 36 de 50 estações, piorando só 1. O **fator de
  escala por spot** reduz o erro para 2,4 nós, mas depende de a estação representar a praia (ver a proposta, item 3).
- **A faixa entre os modelos** contém o vento medido em 67% das horas: um terço das vezes o vento real fica fora dela.

## 1. Levantamento: estações até 5 km

### Fontes pesquisadas

| fonte | o que é | API / histórico | termos de uso | situação |
|---|---|---|---|---|
| METAR (aviationweather.gov + Iowa Environmental Mesonet) | aeroportos, a cada 30–60 min | sim / sim, mundial | domínio público | **usada** |
| NOAA NDBC | boias e estações costeiras C-MAN (EUA, Caribe) | sim / 45 dias recentes + arquivo | domínio público | **usada** |
| NOAA CO-OPS (Tides & Currents) | estações de maré com anemômetro, a cada 6 min | sim / sim | domínio público | **usada** |
| Meteostat | redes nacionais, SYNOP e METAR por hora | sim (arquivos diários) / sim | CC BY-NC 4.0: uso não comercial, com atribuição | **usada**, só nas horas medidas |
| OpenWindMap / Pioupiou | anemômetros comunitários em spots de kite e parapente, a cada 4 min | sim / sim | Community License: grátis, inclusive comercial, com atribuição e regra de compartilhamento* | **usada** |
| Holfuy | estações em escolas de kite, clubes e rampas (1 min) | só com chave / só com chave | a chave é dada pela Holfuy ou pelo dono da estação | listada; **pedir acesso** |
| INMET | estações automáticas do Brasil | sim (apitempo.inmet.gov.br) | dados públicos | não respondeu a partir desta máquina (conexão recusada); testar de uma rede no Brasil |
| Ogimet / SYNOP | mensagens SYNOP | só páginas web, com limite de consultas | sem API para uso automático | coberta indiretamente pelo Meteostat |
| Windguru, iWindsurf/WindAlert, Weather Underground | estações próprias ou de parceiros | sem lista pública nem API aberta | os termos proíbem coleta automática; só com parceria | não pesquisadas |

\* Se o site um dia **exibir** dados do OpenWindMap junto com dados de fontes não abertas (por exemplo Meteostat, que
é não comercial), a Community License deixa de valer e seria preciso a licença estendida. Para a verificação interna
isso não importa.

Atenção ao Meteostat: em 2026, muitas estações têm horas **preenchidas por modelo** (marcadas `metno_forecast`,
`dwd_mosmix`). O script descarta essas horas. Por isso 9 estações do Meteostat ficaram "sem dados" (Las Grutas, Atins,
São Luís, Eilat, Naxos, La Torche, Altona e outras): no período, elas só tinham modelo.

### Cobertura

| raio | spots com alguma estação | com dados abertos |
|---|---|---|
| 5 km | 78 | 55 |
| 10 km | 112 | 89 |
| 25 km | 164 | 145 |

Spots com dados abertos até 5 km, por região: América do Sul 7/57, América do Norte e Caribe 15/52, Europa 19/84,
África 4/34, Ásia 5/25, Oceania 5/25. **O Brasil é o ponto fraco**: só Vitória (SBVT), Barra da Tijuca (SBJR) e
Tramandaí, esta última com dados suspeitos. Nenhum spot do Ceará tem estação aberta até 5 km. Taíba e Tatajuba
têm Holfuy, que precisa de chave.

**23 spots só têm Holfuy até 5 km**, quase sempre a estação da própria escola de kite: Tatajuba, Taíba, Lac Bay,
Cabarete (2), Prasonisi, Vassiliki, Malcesine (Garda), Lo Stagnone, Gizzeria, Scheveningen, Chałupy, Jastarnia,
Apelviken, Alaçatı, Bloubergstrand (3 spots), Bat Galim, Kugenuma, Aqaba, Kalpitiya e Lake Illawarra. São as
melhores estações possíveis, porque ficam na praia.

### Spot → estações até 5 km

✓ = usada na verificação · ⚠︎ = dados suspeitos, fora dos totais · sem dados = nenhuma hora medida no período ·
precisa de chave = Holfuy. Distância, frequência, termos e links de cada estação estão em `data/stations.json`.

| spot | estações (fonte, id, nome, distância) |
|---|---|
| Las Grutas (AR) | Meteostat 87784 San Antonio Oeste Aerodrom, 3.41 km (sem dados) |
| Tatajuba (BR) | Holfuy 1517 La Ventana @KWW, 0.34 km (precisa de chave) |
| Taíba (BR) | Holfuy 1079 Pousada Blauset, 0.92 km (precisa de chave) |
| Atins (Lençóis Maranhenses) (BR) | Meteostat 81717 Preguicas / Mandacaru, 4.7 km (sem dados) |
| São Luís – Praia do Calhau (BR) | Meteostat 81715 Sao Luis / Anil, 4.86 km (sem dados) |
| Vitória – Praia de Camburi (BR) | METAR SBVT Vitória/Salles Arpt, 1.34 km (✓) |
| Rio – Barra da Tijuca (Pepê) (BR) | METAR SBJR Jacarepagua Arpt, 4.89 km (✓) |
| Tramandaí / Imbé (BR) | Meteostat 86990 Tramandai / Tramandaí, 3.62 km (⚠︎) |
| El Yaque (VE) | METAR SVMG Margarita/Manno Intl, 1.39 km (sem dados) |
| Jabberwock Beach (AG) | METAR TAPA Antigua/Bird Intl, 2.05 km (✓) |
| Silver Sands (BB) | METAR TBPB Bridgetown/Adams Intl, 4.74 km (✓) |
| Lac Bay (Sorobon) (BQ) | Holfuy 1364 Dunkerbeck-Procenter, 0.09 km (precisa de chave) |
| Cabarete Bay (DO) | Holfuy 841 GoKite Kite Beach, 1.53 km (precisa de chave) |
| Kite Beach Cabarete (DO) | Holfuy 841 GoKite Kite Beach, 0.98 km (precisa de chave) |
| Ocean Park (San Juan) (PR) | METAR TJIG San Juan/Dominicci Arpt, 3.38 km (✓); NDBC 41053 San Juan, PR, 4.39 km (✓) |
| Anse de Sables (Vieux Fort) (LC) | METAR TLPL St Lucia/Hewanorra Intl, 1.45 km (✓) |
| Union Island – Clifton (VC) | Meteostat TVSU0 Union Island / Clifton, 0.46 km (sem dados) |
| Hood River – Event Site (US) | METAR K4S2 Hood River/Jernstedt Arfld, 4.34 km (✓) |
| Hood River – The Hook (US) | METAR K4S2 Hood River/Jernstedt Arfld, 4.43 km (✓) |
| Crissy Field (US) | Holfuy 1117 SailGP Bleachers, 0.63 km (precisa de chave); CO-OPS 9414290 San Francisco, 1.26 km (✓); NDBC FPXC1 Fort Point, CA, 1.27 km (sem dados); NDBC FTPC1 9414290 - San Francisco, C, 1.28 km (✓); CO-OPS 9414296 Pier 17 Visibility, San Fr, 4.79 km (não testada); NDBC PXSC1 9414296 - Pier 17, San Fra, 4.8 km (não testada) |
| Cabrillo Beach (US) | Holfuy 1166 SGP Tech Area, 1.02 km (precisa de chave); NDBC OHBC1 9410660 - Los Angeles, CA, 1.36 km (sem dados); CO-OPS 9410660 Los Angeles, 1.43 km (sem dados); CO-OPS 9410647 Angels Gate, 3.45 km (✓); NDBC AGXC1 9410647 - Angels Gate, CA, 3.47 km (✓); CO-OPS 9410666 Los Angeles Pier 400, 4.7 km (não testada); NDBC PFDC1 9410666 - Los Angeles Pier, 4.71 km (não testada) |
| Kalmus Beach (Hyannis) (US) | METAR KHYA Hyannis/Barnstable Muni, 3.86 km (✓) |
| Crandon Park (Key Biscayne) (US) | NDBC VAKF1 8723214 - Virginia Key, FL, 2.79 km (✓); CO-OPS 8723214 Virginia Key, 2.82 km (✓) |
| Sebastian Inlet (US) | NDBC SIPF1 Sebastian Inlet State Park, 0.56 km (✓) |
| Ben T. Davis Beach (Tampa) (US) | METAR KTPA Tampa Intl Arpt, 3.79 km (✓) |
| Bird Island Basin (US) | NDBC IRDT2 8776139 - South Bird Islan, 1.71 km (✓); CO-OPS 8776139 S. Bird Island, 1.79 km (✓) |
| Kanaha Beach Park (US) | METAR PHOG Kahului Arpt, 1.08 km (✓); NDBC KLIH1 1615680 - Kahului, Kahului, 3.02 km (✓); CO-OPS 1615680 Kahului, Kahului Harbor, 3.02 km (não testada) |
| Bol – Zlatni Rat (HR) | METAR LDSB Brac/Bol Arpt, 5 km (sem dados) |
| Lady's Mile (CY) | METAR LCRA Akrotiri Arpt, 2.29 km (✓) |
| Leucate – La Franqui (FR) | Meteostat 07666 Leucate / Leucate-Plage, 2.33 km (✓); OpenWindMap 1538 Aéromodélisme Leucatois, 2.49 km (✓) |
| Gruissan – Étang (FR) | Holfuy 1135 GRUISSAN-VieilleNouv, 2.15 km (precisa de chave); OpenWindMap 602 Akila Gruissan Etang de Ma, 2.32 km (✓) |
| L'Almanarre (Hyères) (FR) | OpenWindMap 2133 CAPT'ain NAUTIC - Bateau é, 1.82 km (✓); METAR LFTH Toulon/Hyères Arpt, 4.13 km (✓) |
| La Torche (FR) | Meteostat 07200 Penmarch, 4.34 km (sem dados) |
| St. Peter-Ording (DE) | Meteostat 10028 St Peter Ording  / St. Pet, 1.19 km (✓) |
| Sylt – Westerland (DE) | METAR EDXW Westerland/Sylt Arpt, 2.58 km (✓) |
| Agios Georgios (Naxos Town) (GR) | Meteostat 16732 Naxos, 1.17 km (sem dados); METAR LGNX Naxos Arpt, 1.4 km (✓) |
| Pounda (GR) | METAR LGPA Paros/Kratikos Arpt, 1.83 km (✓) |
| Prasonisi (GR) | Holfuy 1021 Wind4Fun Prasonisi, 0.53 km (precisa de chave) |
| Afiartis (Gun Bay) (GR) | METAR LGKP Karpathos Isl Arpt, 1.06 km (✓) |
| Vassiliki (GR) | Holfuy 1049 Club Vass, 0.99 km (precisa de chave) |
| Malcesine (Lake Garda) (IT) | Holfuy 1000 Decollo Malcesine, 4.24 km (precisa de chave) |
| Lo Stagnone (IT) | Holfuy 930 Kite Club MarsalaRRD, 2.35 km (precisa de chave) |
| Gizzeria (Hang Loose Beach) (IT) | Holfuy 1178 Hang Loose Beach, 4.07 km (precisa de chave) |
| Scheveningen (NL) | Holfuy 104 HKZV, 2.41 km (precisa de chave) |
| IJmuiden (NL) | Meteostat 06225 Ijmuiden, 1.75 km (✓); Meteostat 06209 Ijmond / Wijk aan Zee, 2.91 km (⚠︎) |
| Chałupy (PL) | Holfuy 1468 EASY SURF Chałupy, 2.56 km (precisa de chave); Holfuy 1478 SURF PEOPLE Chałupy3, 3.26 km (precisa de chave) |
| Jastarnia (PL) | Holfuy 1250 EASY SURF Jastarnia, 1.22 km (precisa de chave) |
| Mar Menor – Los Narejos (ES) | METAR LELC San Javier Arpt, 1.76 km (✓) |
| Vargas (ES) | METAR GCLP Grand Canaria Arpt, 3.67 km (✓) |
| El Médano (ES) | METAR GCTS Tenerife/South Arpt, 2.37 km (✓) |
| El Cabezo (ES) | METAR GCTS Tenerife/South Arpt, 2.92 km (✓) |
| Apelviken (Varberg) (SE) | Holfuy 926 Varberg F:e Surfare, 3.18 km (precisa de chave) |
| Urnersee (Flüelen) (CH) | OpenWindMap 1709 Startplatz Eggberge (Nord/, 2.44 km (✓); Holfuy 1399 Isleten Bachdelta, 2.52 km (precisa de chave) |
| Alaçatı (TR) | Holfuy 1198 ASPC Sports Center, 0.76 km (precisa de chave) |
| Rhosneigr (GB) | METAR EGOV Valley, 2.66 km (✓) |
| Tiree – Balevullin (GB) | METAR EGPU Tiree Island Arpt, 4.83 km (✓) |
| Sal Rei (CV) | METAR GVBA Rabil Arpt, 3.68 km (✓) |
| Pointe d'Esny (MU) | METAR FIMP Mauritius Intl, 4.59 km (✓) |
| Essaouira (MA) | Meteostat 60220 Essaouira, 2.09 km (✓) |
| Vilankulo (MZ) | METAR FQVL Vilankulo Arpt, 1.52 km (✓) |
| Kite Beach (Bloubergstrand) (ZA) | Holfuy 102 KOTA, 2.11 km (precisa de chave); Holfuy 1070 1070, 2.35 km (precisa de chave) |
| Sunset Beach (ZA) | Holfuy 1070 1070, 3.58 km (precisa de chave); Holfuy 102 KOTA, 3.81 km (precisa de chave) |
| Big Bay (ZA) | Holfuy 102 KOTA, 3.66 km (precisa de chave); Holfuy 1070 1070, 3.9 km (precisa de chave) |
| Bat Galim (Haifa) (IL) | Holfuy 1113 BAT GALIM, 1.66 km (precisa de chave) |
| Eilat – North Beach (IL) | Meteostat 40199 Eilat, 1.21 km (sem dados) |
| Kugenuma (Shonan) (JP) | Holfuy 1290 1290, 1.22 km (precisa de chave) |
| Aqaba – South Beach (JO) | Holfuy 910 910-H&S Watersports, 0.42 km (precisa de chave) |
| Kalpitiya Lagoon (LK) | Holfuy 621 Kitesurfinglanka, 0.94 km (precisa de chave) |
| Penghu (TW) | Meteostat 46734 Makung Ab, 4.76 km (✓) |
| Hua Hin (TH) | Meteostat 48475 Hua Hin, 3.41 km (✓) |
| Pak Nam Pran (Pranburi) (TH) | Meteostat KQFN0 Taphao / Ban Khlong Kao, 4.48 km (sem dados) |
| Nai Yang (TH) | METAR VTSP Phuket Intl, 2.2 km (✓) |
| Altona (AU) | Meteostat 94865 Point Cook, 4.08 km (sem dados) |
| Lake Illawarra (AU) | Holfuy 366 Lake Illawarra, 1.88 km (precisa de chave) |
| Nadi – Wailoaloa Beach (FJ) | METAR NFFN Nadi Intl, 3.52 km (✓) |
| Rangiroa – Avatoru (PF) | METAR NTTG Rangiroa/Tuamoto Isl, 3.41 km (sem dados) |
| Anse Vata (Nouméa) (NC) | METAR NWWN Noumea Nlle-Cal, 2.98 km (sem dados) |
| Napier – Westshore (NZ) | Meteostat 93373 Napier Aerodrome Aws, 3.79 km (✓) |

## 2. Método da verificação

- **Previsões passadas**: Open-Meteo Previous Runs API, com os mesmos 4 modelos "seamless" e no mesmo ponto de grade
  que `scripts/update-weather.mjs` usa para o spot. Foram verificadas três antecedências: **d0** (rodada mais recente,
  de 0 a 24 h antes), **d1** (rodada do dia anterior, de 24 a 48 h antes, como quem olha "amanhã") e **d2**.
- **Valor do WindView**: recalculado exatamente como no site. A velocidade e a rajada são a mediana dos modelos; a
  direção é a média vetorial ponderada pela velocidade.
- **Medição por hora**: a média das leituras até 10 min da hora cheia (ou, se não houver, a leitura mais próxima até
  30 min). A rajada é a máxima da hora anterior, que é o que a rajada dos modelos significa. A direção só é comparada
  com pelo menos 5 nós medidos.
- **Rajadas** só onde a estação informa rajada em todas as horas (NDBC, CO-OPS, OpenWindMap, parte do Meteostat). O
  METAR só informa rajada quando ela é bem maior que o vento médio, o que distorceria a comparação. Em d1 e d2 o
  arquivo do Open-Meteo não guarda a rajada do ECMWF, então a mediana usa 3 modelos (no site ao vivo são 4).
- **Totais** com uma estação por spot (a mais próxima com dados), excluindo as suspeitas (menos de 300 horas, medição
  abaixo da metade ou acima do dobro de todos os modelos, ou erro médio acima de 6 nós): Tramandaí (Meteostat, 180 h,
  médias de 1,6 nó, provável problema de unidade) e IJmuiden 06209.
- **Correções testadas fora da amostra**: aprendidas nos primeiros 2/3 das horas (cerca de 40 dias) e medidas no último
  1/3 (cerca de 20 dias), em d1.

## 3. Resultados

### Todas as estações (42 spots, cerca de 54 mil horas)

| antecedência | ECMWF | GFS | UKMO | Météo-France | **WindView** | média dos 4 |
|---|---|---|---|---|---|---|
| d0: erro abs. vel. (viés) | 3,4 (+0,2) | 3,1 (+0,4) | 3,1 (−0,7) | 3,4 (+0,6) | **2,8 (+0,1)** | 2,8 (+0,1) |
| d1: erro abs. vel. (viés) | 3,5 (+0,2) | 3,3 (+0,6) | 3,3 (−0,6) | 3,5 (+0,7) | **2,9 (+0,1)** | 2,9 (+0,2) |
| d2: erro abs. vel. (viés) | 3,6 (+0,2) | 3,5 (+0,6) | 3,4 (−0,4) | 3,6 (+0,7) | **3,0 (+0,2)** | 3,0 (+0,2) |
| d1: erro de direção | 26° | 25° | 24° | 24° | **21°** | 21° |
| d0: erro abs. rajada (viés) | 4,3 (+0,9) | 4,2 (−1,6) | 3,8 (−1,2) | 4,3 (−0,2) | **3,3 (−0,5)** | 3,2 (−0,5) |

Em nós. Viés = previsão − medição (positivo = o modelo exagera).

- O erro cresce pouco com a antecedência: o WindView vai de 2,8 para 3,0 nós entre d0 e d2.
- **De dia** (9h–18h hora solar, d1), a mediana fica 0,5 nó abaixo do medido (o UKMO, 1,1 nó abaixo). Nas horas
  diurnas com 12 nós ou mais medidos, o WindView previu 12 nós ou mais em 62% delas. Quando previu 12 nós ou mais,
  o vento não chegou a 12 nós em 23% dos casos. Os dias bons perdidos são o dobro dos alarmes falsos: a mediana
  suaviza os picos.
- **Rajadas**: o WindView fica de 0,5 a 0,9 nó abaixo do medido. O UKMO é o modelo que mais acerta a rajada.
- **Faixa entre os modelos**: o vento medido fica dentro dela (com 1 nó de tolerância) em 67% das horas de d1.

### Por estação: onde cada modelo erra

Destaques (d1, erro absoluto da velocidade e viés; tabela completa em `verificacao-resultados.md`):

| spot | estação | ECMWF | GFS | UKMO | Météo-France | WindView |
|---|---|---|---|---|---|---|
| L'Almanarre | OpenWindMap 2133, 1,8 km | 6,5 (+6,2) | 2,9 | **2,3** | 5,9 (+5,4) | 3,4 (+2,8) |
| Vargas | METAR GCLP, 3,7 km | 6,9 (−6,8) | 2,4 | 2,2 | 2,4 | **2,1** |
| Kalmus Beach | METAR KHYA, 3,9 km | 2,5 | 2,7 | 2,5 | 6,5 (+6,2) | 2,5 |
| Sylt | METAR EDXW, 2,6 km | 2,4 | 5,3 (+5,0) | 3,2 | **2,3** | 2,7 |
| Barra da Tijuca (Rio) | METAR SBJR, 4,9 km | 2,5 | 2,6 | 2,5 | 4,6 (+3,8) | **2,2** |
| Vitória | METAR SBVT, 1,3 km | 2,6 | 2,5 | 3,4 | 3,7 (−3,2) | **2,3** |
| Anse de Sables | METAR TLPL, 1,5 km | **3,2** | 3,6 | 6,4 (−6,3) | 6,0 (−5,7) | 4,7 (−4,3) |
| Leucate | OpenWindMap 1538, 2,5 km | 4,1 (+3,8) | **2,5** | 4,4 (+4,2) | 4,1 (+3,8) | 3,7 (+3,5) |
| Cabrillo Beach | CO-OPS 9410647, 3,5 km | 2,9 | **2,4** | 3,7 (−3,3) | 3,8 (−3,5) | 3,1 (−2,7) |
| Fiji – Nadi | METAR NFFN, 3,5 km | 4,7 | 4,0 | 4,9 | 5,5 | 4,8 (−4,3) |
| Penghu | Meteostat 46734, 4,8 km | 5,2 | 6,3 | 4,8 | 4,7 | 5,1 (+4,9) |
| Kanaha | METAR PHOG, 1,1 km | 3,8 | 3,0 | 3,7 | 3,6 | **2,9 (−0,2)** |
| El Médano | METAR GCTS, 2,4 km | 3,7 | 3,5 | 4,6 (−4,3) | 3,2 | **2,5 (−0,2)** |

Quando um modelo se perde (Vargas, El Médano, Vitória, Rio), a mediana corta o erro dele. Quando dois ou três
modelos erram para o mesmo lado (Almanarre, Leucate, Anse de Sables, Fiji, Penghu), a mediana herda o erro. É aí que
uma correção por spot ajuda.

### Correções testadas (fora da amostra, d1, 50 estações)

| correção | erro abs. médio | estações que melhoram | que pioram |
|---|---|---|---|
| nenhuma (WindView hoje) | 3,0 | – | – |
| mediana sem o pior modelo do spot | 2,9 | 20 | 14 |
| só o melhor modelo do spot | 2,7 | 24 | 17 |
| **pesos por modelo, por spot** (1/erro², média ponderada) | **2,7** | **36** | **1** |
| WindView × fator do spot (vento medido / previsto) | 2,4 | 32 | 6 |
| pesos × fator | 2,4 | 31 | 4 |

Os números deste teste diferem um pouco dos da seção anterior (3,0 contra 2,9) porque o período de teste são só os
últimos 20 dias.

## 4. Proposta

Em ordem de segurança. **O item 2 (pesos por spot) foi aplicado** em `scripts/update-weather.mjs` (ainda não
publicado). Os outros itens continuam como proposta.

1. **Manter a mediana** como base. Os números confirmam que ela é melhor que qualquer modelo isolado em velocidade,
   direção e rajada, nas três antecedências.

2. **Pesos por modelo nos 42 spots com estação** (o passo mais seguro). Um arquivo `data/model-weights.json`
   (spot → peso de ECMWF/GFS/UKMO/MF, calculado pelo script a partir do erro de cada modelo naquele spot). Nos spots
   que estão nele, o valor central passa a ser a média ponderada. Nos outros, continua a mediana. No teste fora da
   amostra, isso melhorou 36 de 50 estações e piorou 1 (erro de 3,0 para 2,7 nós). Os pesos não dependem do nível do
   anemômetro: só dizem qual modelo acompanha melhor as variações do vento naquele lugar. A faixa mostrada
   (wl/wh) não muda.

   **Como ficou:** `verify-models.mjs` grava `data/model-weights.json` com **41 spots** (todos os que têm estação
   boa, menos Vitória, onde os pesos pioraram o teste: de 2,6 para 2,7 nós). Os pesos são calculados com os 60 dias
   inteiros. `update-weather.mjs` lê o arquivo. Nesses spots, a velocidade é a média ponderada dos modelos que têm
   valor naquela hora (com menos de dois, volta à mediana), e a rajada nunca fica abaixo da velocidade. A rajada, a
   direção, a faixa, a chuva e todo o resto continuam iguais. Os spots fora do arquivo não mudam nada. Para voltar
   atrás, basta apagar o arquivo. Para recalcular (com o tempo, de preferência todo mês), rode
   `node scripts/verify/verify-models.mjs`; com `NO_WEIGHTS=1` ele só gera o relatório, sem tocar nos pesos.
   Maiores mudanças esperadas (teste fora da amostra, nós): IJmuiden 4,2 → 2,5, Jabberwock 4,9 → 3,4,
   L'Almanarre 2,7 → 2,0, Hua Hin 2,6 → 2,0, Anse de Sables 5,4 → 4,5.

3. **Fator de escala por spot só onde a estação representa a água.** É o maior ganho (3,0 para 2,4 nós), mas o fator
   aprende a exposição da *estação*: um aeroporto 3 km para dentro, atrás de prédios, mede menos vento que a praia.
   Proposta: aplicar só com estação na água ou na praia (boias NDBC, CO-OPS, OpenWindMap e Holfuy de escola de kite),
   com o fator limitado entre 0,8 e 1,25, pelo menos 30 dias de dados, e recalculado todo mês. Hoje isso daria fator
   em 15 estações. Exemplos: Cabrillo Beach ×1,25 (fator medido 1,55–1,7), Sebastian Inlet ×1,25 (1,31), L'Almanarre
   ×0,8 (0,71), Leucate ×0,8 (0,63), Gruissan ×0,8. Nos aeroportos, o fator só entra se o usuário confirmar que a
   estação é representativa: por exemplo SBVT (Vitória, fator 1,01, não muda nada) e FIMP (Pointe d'Esny, 1,11).

4. **Aumentar a cobertura**, sobretudo no Brasil:
   - **Holfuy**: pedir acesso à API (para 23 spots é a única estação, sempre na praia, incluindo Taíba e Tatajuba).
     Começar pelo pedido à Holfuy; os donos das estações (escolas) também podem autorizar uma a uma.
   - **INMET**: testar `apitempo.inmet.gov.br` de uma rede no Brasil (daqui a conexão foi recusada). Há estações
     automáticas no litoral do Ceará, do Piauí e do Maranhão a mais de 5 km dos spots que valem um teste com raio de
     10 a 25 km.
   - **Escolas de kite parceiras**: um anemômetro barato com envio para o OpenWindMap (Pioupiou) em Jericoacoara, Preá,
     Cumbuco ou Barra Grande daria dados abertos onde o app mais tem usuários.
   - Windguru e iWindsurf só com parceria formal: os termos não permitem coleta.

5. **Rodar a verificação todo mês** (GitHub Action, sem tocar na previsão) e guardar o histórico. Hoje são 60 dias,
   de outubro a dezembro, que pegam a temporada do Nordeste mas não o verão europeu. Com 6 a 12 meses os pesos e
   fatores ficam estáveis e dá para separá-los por estação do ano.

6. **Menores**: a rajada do WindView fica cerca de 0,7 nó abaixo do medido, e um ajuste global de +5% na rajada é
   barato de testar. A faixa entre os modelos deixa fora um terço das horas; se a ideia é mostrar "o vento deve ficar
   entre X e Y", vale alargá-la 1 a 2 nós.

### Limitações

- A estação não é o spot: até 5 km pode haver morro, prédio ou outra exposição. Boias NDBC medem a cerca de 4 m de
  altura (lê cerca de 10% abaixo dos 10 m dos modelos). Aeroportos medem em terra.
- São 60 dias numa só época do ano, e o teste fora da amostra usa só 20 dias.
- Em d1 e d2 a rajada do ECMWF não está no arquivo do Open-Meteo.
- A verificação custa cerca de 750 chamadas ponderadas na Previous Runs API do Open-Meteo (cota gratuita de 10 mil por
  dia, separada da cota da Action de produção por ser outro IP).
