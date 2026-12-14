# Verificação dos modelos contra medições (gerado por scripts/verify/verify-models.mjs)

Período: 2026-10-14 a 2026-12-13 (60 dias). Velocidades em nós. Viés = previsão − medição (positivo = o modelo exagera).
d0 = rodada mais recente antes da hora (0–24 h de antecedência), d1 = rodada do dia anterior (24–48 h), d2 = dois dias antes.
Direção só nas horas com pelo menos 5 nós medidos. Rajadas só onde a estação mede rajada em todas as horas (não METAR).

## Todas as estações juntas, d0

| série | horas | viés vel. | erro abs. vel. | RMSE vel. | viés rajada | erro abs. rajada | erro direção | dir. ≤45° | sessão ≥12 kn: acerto / perdida / alarme falso |
|---|---|---|---|---|---|---|---|---|---|
| ECMWF | 53924 | +0.2 | 3.4 | 4.5 | +0.9 | 4.3 | 24° | 87% | 4470 / 2712 / 1489 |
| GFS | 53924 | +0.4 | 3.1 | 4.1 | -1.6 | 4.2 | 21° | 90% | 4864 / 2318 / 1708 |
| UKMO | 53924 | -0.8 | 3.1 | 4.2 | -1.2 | 3.8 | 22° | 90% | 3825 / 3357 / 946 |
| Météo-France | 53924 | +0.5 | 3.3 | 4.4 | -0.2 | 4.3 | 22° | 89% | 4732 / 2450 / 1889 |
| WindView (mediana) | 53924 | 0.0 | 2.8 | 3.7 | -0.5 | 3.3 | 19° | 92% | 4591 / 2591 / 1233 |
| média dos 4 | 53924 | +0.1 | 2.7 | 3.6 | -0.5 | 3.2 | 19° | 92% | 4540 / 2642 / 1191 |

Medição dentro da faixa entre os modelos (±1 nó): 67.8% das horas.

## Todas as estações juntas, d1

| série | horas | viés vel. | erro abs. vel. | RMSE vel. | viés rajada | erro abs. rajada | erro direção | dir. ≤45° | sessão ≥12 kn: acerto / perdida / alarme falso |
|---|---|---|---|---|---|---|---|---|---|
| ECMWF | 53924 | +0.1 | 3.4 | 4.6 | – | – | 26° | 85% | 4356 / 2826 / 1524 |
| GFS | 53924 | +0.6 | 3.3 | 4.4 | -0.9 | 5.0 | 25° | 86% | 4737 / 2445 / 1918 |
| UKMO | 53924 | -0.6 | 3.2 | 4.3 | -0.9 | 3.9 | 24° | 87% | 3759 / 3423 / 1141 |
| Météo-France | 53924 | +0.6 | 3.5 | 4.6 | +0.1 | 4.6 | 24° | 86% | 4690 / 2492 / 2219 |
| WindView (mediana) | 53924 | +0.1 | 2.9 | 3.9 | -0.9 | 3.9 | 21° | 89% | 4460 / 2722 / 1354 |
| média dos 4 | 53924 | +0.2 | 2.9 | 3.8 | -0.6 | 3.6 | 21° | 89% | 4422 / 2760 / 1299 |

Medição dentro da faixa entre os modelos (±1 nó): 67.1% das horas.

## Todas as estações juntas, d2

| série | horas | viés vel. | erro abs. vel. | RMSE vel. | viés rajada | erro abs. rajada | erro direção | dir. ≤45° | sessão ≥12 kn: acerto / perdida / alarme falso |
|---|---|---|---|---|---|---|---|---|---|
| ECMWF | 53924 | +0.1 | 3.5 | 4.8 | – | – | 27° | 84% | 4289 / 2893 / 1599 |
| GFS | 53924 | +0.6 | 3.5 | 4.6 | -2.3 | 5.2 | 27° | 84% | 4671 / 2511 / 2112 |
| UKMO | 53924 | -0.5 | 3.4 | 4.5 | -1.2 | 4.2 | 26° | 85% | 3727 / 3455 / 1348 |
| Météo-France | 53924 | +0.6 | 3.6 | 4.8 | -0.2 | 4.6 | 26° | 84% | 4665 / 2517 / 2282 |
| WindView (mediana) | 53924 | +0.2 | 3.0 | 4.0 | -1.3 | 4.1 | 23° | 88% | 4437 / 2745 / 1439 |
| média dos 4 | 53924 | +0.2 | 3.0 | 4.0 | -1.2 | 3.9 | 23° | 88% | 4340 / 2842 / 1385 |

Medição dentro da faixa entre os modelos (±1 nó): 65.4% das horas.

## Só de dia (9h–18h hora solar), d0

| série | horas | viés vel. | erro abs. vel. | RMSE vel. | viés rajada | erro abs. rajada | erro direção | dir. ≤45° | sessão ≥12 kn: acerto / perdida / alarme falso |
|---|---|---|---|---|---|---|---|---|---|
| ECMWF | 21656 | -0.6 | 3.3 | 4.5 | +1.5 | 4.2 | 24° | 87% | 4470 / 2712 / 1489 |
| GFS | 21656 | -0.1 | 3.1 | 4.2 | -2.5 | 4.3 | 22° | 90% | 4864 / 2318 / 1708 |
| UKMO | 21656 | -1.2 | 3.1 | 4.2 | -0.9 | 3.7 | 23° | 89% | 3825 / 3357 / 946 |
| Météo-France | 21656 | -0.2 | 3.2 | 4.4 | 0.0 | 4.1 | 22° | 89% | 4732 / 2450 / 1889 |
| WindView (mediana) | 21656 | -0.5 | 2.7 | 3.7 | -0.4 | 3.2 | 19° | 92% | 4591 / 2591 / 1233 |
| média dos 4 | 21656 | -0.5 | 2.7 | 3.7 | -0.5 | 3.1 | 19° | 92% | 4540 / 2642 / 1191 |

Medição dentro da faixa entre os modelos (±1 nó): 67.6% das horas.

## Só de dia (9h–18h hora solar), d1

| série | horas | viés vel. | erro abs. vel. | RMSE vel. | viés rajada | erro abs. rajada | erro direção | dir. ≤45° | sessão ≥12 kn: acerto / perdida / alarme falso |
|---|---|---|---|---|---|---|---|---|---|
| ECMWF | 21656 | -0.6 | 3.4 | 4.6 | – | – | 26° | 84% | 4356 / 2826 / 1524 |
| GFS | 21656 | +0.1 | 3.4 | 4.5 | -1.8 | 4.8 | 25° | 86% | 4737 / 2445 / 1918 |
| UKMO | 21656 | -1.1 | 3.3 | 4.4 | -0.6 | 4.0 | 26° | 86% | 3759 / 3423 / 1141 |
| Météo-France | 21656 | -0.1 | 3.4 | 4.6 | +0.1 | 4.4 | 25° | 86% | 4690 / 2492 / 2219 |
| WindView (mediana) | 21656 | -0.5 | 2.9 | 3.9 | -1.0 | 3.8 | 22° | 89% | 4460 / 2722 / 1354 |
| média dos 4 | 21656 | -0.5 | 2.9 | 3.9 | -0.8 | 3.5 | 22° | 89% | 4422 / 2760 / 1299 |

Medição dentro da faixa entre os modelos (±1 nó): 66.7% das horas.

## Só de dia (9h–18h hora solar), d2

| série | horas | viés vel. | erro abs. vel. | RMSE vel. | viés rajada | erro abs. rajada | erro direção | dir. ≤45° | sessão ≥12 kn: acerto / perdida / alarme falso |
|---|---|---|---|---|---|---|---|---|---|
| ECMWF | 21656 | -0.6 | 3.5 | 4.7 | – | – | 28° | 83% | 4289 / 2893 / 1599 |
| GFS | 21656 | +0.1 | 3.5 | 4.6 | -3.2 | 5.3 | 27° | 84% | 4671 / 2511 / 2112 |
| UKMO | 21656 | -1.0 | 3.4 | 4.6 | -1.1 | 4.2 | 28° | 84% | 3727 / 3455 / 1348 |
| Météo-France | 21656 | -0.1 | 3.5 | 4.7 | 0.0 | 4.3 | 26° | 84% | 4665 / 2517 / 2282 |
| WindView (mediana) | 21656 | -0.4 | 3.0 | 4.0 | -1.4 | 4.0 | 23° | 88% | 4437 / 2745 / 1439 |
| média dos 4 | 21656 | -0.4 | 3.0 | 4.0 | -1.4 | 3.8 | 23° | 88% | 4340 / 2842 / 1385 |

Medição dentro da faixa entre os modelos (±1 nó): 65.9% das horas.

Totais com uma estação por spot (a mais próxima com dados), sem as estações suspeitas (⚠︎).

## Por estação (d1, todas as horas): erro absoluto da velocidade e viés por modelo

| spot | estação | km | horas | vento médio medido | ECMWF | GFS | UKMO | Météo-France | WindView | melhor | dentro da faixa |
|---|---|---|---|---|---|---|---|---|---|---|---|
| vitoria-camburi | metar:SBVT | 1.34 | 1462 | 7.1 | 2.6 (+0.2) | 2.5 (-1.0) | 3.4 (+2.0) | 3.7 (-3.2) | 2.3 (-0.4) | WindView (mediana) | 79.1% |
| rio-barra-pepe | metar:SBJR | 4.89 | 912 | 5.2 | 2.5 (+0.9) | 2.6 (-2.0) | 2.5 (+0.1) | 4.6 (+3.8) | 2.2 (+0.5) | WindView (mediana) | 89% |
| tramandai ⚠︎ | meteostat:86990 | 3.62 | 180 | 1.6 | 7.9 (+7.9) | 6.0 (+5.9) | 10.0 (+10.0) | 13.2 (+13.1) | 8.8 (+8.8) | GFS | 11.1% |
| jabberwock-beach | metar:TAPA | 2.05 | 1456 | 7.8 | 6.1 (+6.0) | 4.8 (+4.7) | 2.5 (+1.9) | 5.2 (+5.1) | 4.8 (+4.7) | UKMO | 35.5% |
| silver-sands | metar:TBPB | 4.74 | 1447 | 14.2 | 2.2 (-0.6) | 2.8 (-1.7) | 4.9 (-4.7) | 2.3 (-0.7) | 2.5 (-1.6) | ECMWF | 63.7% |
| ocean-park | metar:TJIG | 3.38 | 776 | 8.1 | 4.0 (-3.0) | 2.3 (+0.1) | 2.8 (0.0) | 3.5 (+2.6) | 2.4 (0.0) | GFS | 80.4% |
| ocean-park | ndbc:41053 | 4.39 | 1102 | 9.2 | 5.3 (-5.1) | 2.9 (-2.3) | 2.7 (-1.6) | 2.3 (+0.7) | 2.7 (-2.0) | Météo-France | 73.4% |
| anse-de-sables | metar:TLPL | 1.45 | 1348 | 14.8 | 3.2 (-2.5) | 3.6 (-3.0) | 6.4 (-6.3) | 6.0 (-5.7) | 4.7 (-4.3) | ECMWF | 28% |
| hood-river-event-site | metar:K4S2 | 4.34 | 1452 | 1.6 | 1.9 (+0.6) | 2.5 (+1.5) | 2.1 (+0.7) | 1.7 (-0.4) | 1.9 (+0.4) | Météo-France | 71.8% |
| hood-river-the-hook | metar:K4S2 | 4.43 | 1452 | 1.6 | 1.9 (+0.6) | 3.0 (+2.1) | 2.1 (+0.7) | 1.7 (-0.4) | 1.9 (+0.5) | Météo-France | 72.2% |
| crissy-field | coops:9414290 | 1.26 | 1439 | 5.5 | 3.1 (-1.2) | 3.3 (+0.9) | 2.7 (-1.7) | 2.6 (-1.1) | 2.6 (-1.0) | Météo-France | 65% |
| crissy-field | ndbc:FTPC1 | 1.28 | 1098 | 5.6 | 3.3 (-1.2) | 3.5 (+0.7) | 2.9 (-1.8) | 2.7 (-0.9) | 2.8 (-1.0) | Météo-France | 60.7% |
| cabrillo-beach | coops:9410647 | 3.45 | 1184 | 6.6 | 2.9 (-2.4) | 2.4 (-0.9) | 3.7 (-3.3) | 3.8 (-3.5) | 3.1 (-2.7) | GFS | 59.4% |
| cabrillo-beach | ndbc:AGXC1 | 3.47 | 731 | 6.3 | 2.6 (-2.1) | 2.2 (-0.9) | 3.5 (-3.1) | 3.6 (-3.4) | 2.9 (-2.5) | GFS | 59.2% |
| kalmus-beach | metar:KHYA | 3.86 | 1461 | 7.4 | 2.5 (+0.5) | 2.7 (+1.0) | 2.5 (+0.8) | 6.5 (+6.2) | 2.5 (+1.2) | ECMWF | 65.2% |
| crandon-park | ndbc:VAKF1 | 2.79 | 1102 | 7.1 | 2.7 (-1.6) | 2.7 (+1.0) | 2.2 (-0.4) | 2.4 (-1.1) | 2.2 (-0.7) | UKMO | 69% |
| crandon-park | coops:8723214 | 2.82 | 1441 | 7.2 | 2.6 (-1.2) | 3.0 (+1.4) | 2.3 (0.0) | 2.5 (-0.4) | 2.3 (-0.2) | UKMO | 67.8% |
| sebastian-inlet | ndbc:SIPF1 | 0.56 | 1097 | 9.4 | 4.1 (-3.4) | 4.1 (+2.0) | 2.9 (-1.4) | 4.1 (-3.6) | 3.2 (-2.2) | UKMO | 72.2% |
| ben-t-davis | metar:KTPA | 3.79 | 1461 | 5.8 | 1.9 (+0.2) | 2.0 (+0.7) | 1.8 (0.0) | 2.6 (+1.5) | 1.8 (+0.5) | UKMO | 70.2% |
| bird-island-basin | ndbc:IRDT2 | 1.71 | 1100 | 9.6 | 3.6 (-3.1) | 2.9 (+0.9) | 2.4 (-0.3) | 3.0 (+0.9) | 2.4 (-0.2) | UKMO | 78.9% |
| bird-island-basin | coops:8776139 | 1.79 | 1441 | 9.8 | 3.5 (-3.0) | 2.9 (+0.8) | 2.3 (-0.2) | 3.0 (+0.9) | 2.3 (-0.2) | UKMO | 79.6% |
| kanaha | metar:PHOG | 1.08 | 1461 | 12.5 | 3.8 (+1.5) | 3.0 (-1.2) | 3.7 (-2.5) | 3.6 (+0.7) | 2.9 (-0.2) | WindView (mediana) | 68.7% |
| kanaha | ndbc:KLIH1 | 3.02 | 1102 | 12.6 | 3.8 (+2.5) | 3.2 (-0.8) | 3.7 (-2.2) | 3.3 (+1.4) | 2.8 (+0.3) | WindView (mediana) | 72.1% |
| ladys-mile | metar:LCRA | 2.29 | 1462 | 6.5 | 3.1 (-2.6) | 2.6 (-1.5) | 2.6 (-1.7) | 3.1 (-0.4) | 2.5 (-1.7) | WindView (mediana) | 67.2% |
| leucate-la-franqui | meteostat:07666 | 2.33 | 1113 | 5.8 | 5.5 (+4.0) | 4.6 (+1.6) | 5.6 (+4.4) | 5.5 (+3.9) | 5.1 (+3.6) | GFS | 46.1% |
| leucate-la-franqui | owm:1538 | 2.49 | 1441 | 6.3 | 4.1 (+3.8) | 2.5 (+1.5) | 4.4 (+4.2) | 4.1 (+3.8) | 3.7 (+3.5) | GFS | 54.1% |
| gruissan | owm:602 | 2.32 | 1441 | 7.8 | 3.3 (+2.4) | 3.1 (+1.3) | 2.6 (-1.2) | 4.3 (+3.8) | 2.7 (+1.7) | UKMO | 79.7% |
| almanarre | owm:2133 | 1.82 | 1441 | 6.4 | 6.5 (+6.2) | 2.9 (+0.4) | 2.3 (0.0) | 5.9 (+5.4) | 3.4 (+2.8) | UKMO | 75.1% |
| almanarre | metar:LFTH | 4.13 | 1454 | 7.0 | 6.3 (+5.6) | 2.7 (-0.2) | 2.6 (-0.6) | 5.7 (+4.8) | 3.5 (+2.2) | UKMO | 77.4% |
| st-peter-ording | meteostat:10028 | 1.19 | 1416 | 10.1 | 5.1 (+4.9) | 3.2 (+2.6) | 3.6 (+3.1) | 3.6 (+3.1) | 3.6 (+3.4) | GFS | 48.9% |
| sylt-westerland | metar:EDXW | 2.58 | 1462 | 11.1 | 2.4 (+1.0) | 5.3 (+5.0) | 3.2 (+2.2) | 2.3 (+0.5) | 2.7 (+1.9) | Météo-France | 70.5% |
| naxos-agios-georgios | metar:LGNX | 1.4 | 609 | 11.6 | 2.9 (-1.5) | 4.7 (+3.3) | 2.4 (-0.4) | 2.9 (+1.2) | 2.4 (+0.3) | UKMO | 77.3% |
| paros-pounda | metar:LGPA | 1.83 | 1446 | 10.7 | 4.0 (+3.3) | 4.4 (+3.0) | 3.7 (-1.7) | 2.6 (+1.0) | 2.7 (+1.5) | Météo-France | 77.3% |
| karpathos-afiartis | metar:LGKP | 1.06 | 737 | 12.6 | 2.9 (+0.1) | 4.7 (-4.0) | 3.0 (-0.8) | 4.2 (-3.3) | 3.2 (-2.0) | ECMWF | 65.4% |
| ijmuiden | meteostat:06225 | 1.75 | 1077 | 13.3 | 6.0 (-5.9) | 5.4 (-5.1) | 4.9 (-4.7) | 2.7 (0.0) | 4.9 (-4.8) | Météo-France | 65.6% |
| ijmuiden ⚠︎ | meteostat:06209 | 2.91 | 1052 | 8.1 | 7.1 (-0.6) | 7.1 (+0.3) | 6.9 (+0.6) | 7.2 (+5.4) | 6.9 (+0.6) | UKMO | 31% |
| mar-menor | metar:LELC | 1.76 | 1461 | 5.1 | 1.9 (-0.6) | 2.2 (+0.6) | 2.4 (+1.5) | 2.6 (+1.6) | 1.9 (+0.8) | ECMWF | 77.9% |
| vargas | metar:GCLP | 3.67 | 1462 | 9.7 | 6.9 (-6.8) | 2.4 (-0.2) | 2.2 (-0.9) | 2.4 (+0.5) | 2.1 (-1.1) | WindView (mediana) | 83.7% |
| el-medano | metar:GCTS | 2.37 | 1461 | 10.3 | 3.7 (+2.5) | 3.5 (+1.4) | 4.6 (-4.3) | 3.2 (-1.0) | 2.5 (-0.2) | WindView (mediana) | 87.4% |
| el-cabezo | metar:GCTS | 2.92 | 1461 | 10.3 | 3.7 (+2.5) | 3.5 (+1.4) | 4.6 (-4.3) | 3.2 (-1.0) | 2.5 (-0.2) | WindView (mediana) | 87.4% |
| urnersee | owm:1709 | 2.44 | 1441 | 4.8 | 3.9 (-3.5) | 3.4 (-1.9) | 3.2 (-1.6) | 3.7 (-2.7) | 3.4 (-2.6) | UKMO | 62.7% |
| rhosneigr | metar:EGOV | 2.66 | 1462 | 11.7 | 2.6 (-0.7) | 2.8 (-0.6) | 2.9 (-2.1) | 2.4 (+0.4) | 2.3 (-0.8) | WindView (mediana) | 76.3% |
| tiree-balevullin | metar:EGPU | 4.83 | 1263 | 14.8 | 3.0 (+1.4) | 4.7 (+3.9) | 3.6 (-2.4) | 3.3 (+2.1) | 2.9 (+1.5) | WindView (mediana) | 81.6% |
| boa-vista-sal-rei | metar:GVBA | 3.68 | 783 | 10.5 | 2.8 (+1.2) | 2.4 (+0.4) | 2.2 (+0.6) | 2.9 (+1.1) | 2.3 (+0.8) | UKMO | 65.6% |
| pointe-desny | metar:FIMP | 4.59 | 1458 | 8.4 | 2.5 (-1.3) | 2.0 (-0.6) | 2.2 (-1.2) | 3.6 (+2.9) | 2.0 (-0.6) | GFS | 77.8% |
| essaouira | meteostat:60220 | 2.09 | 1349 | 5.1 | 2.5 (+1.5) | 3.5 (+2.8) | 1.9 (+0.7) | 2.2 (+1.1) | 2.2 (+1.4) | UKMO | 71.9% |
| vilankulo | metar:FQVL | 1.52 | 853 | 7.8 | 2.3 (+1.1) | 3.1 (+2.5) | 3.1 (+2.5) | 3.2 (+2.6) | 2.8 (+2.2) | ECMWF | 50.2% |
| penghu | meteostat:46734 | 4.76 | 1448 | 12.6 | 5.2 (+4.8) | 6.3 (+6.2) | 4.8 (+4.0) | 4.7 (+4.2) | 5.1 (+4.9) | Météo-France | 34.9% |
| hua-hin | meteostat:48475 | 3.41 | 1178 | 4.7 | 1.8 (-0.7) | 2.1 (+0.9) | 4.0 (+2.8) | 3.1 (+2.3) | 2.4 (+1.3) | ECMWF | 72.8% |
| phuket-nai-yang | metar:VTSP | 2.2 | 1462 | 4.2 | 2.4 (+0.6) | 2.2 (-0.4) | 2.6 (+1.2) | 3.0 (+1.8) | 2.3 (+0.8) | GFS | 64.4% |
| fiji-nadi | metar:NFFN | 3.52 | 1462 | 7.8 | 4.7 (-4.1) | 4.0 (-3.4) | 4.9 (-4.3) | 5.5 (-5.2) | 4.8 (-4.3) | GFS | 24.5% |
| napier-westshore | meteostat:93373 | 3.79 | 1106 | 8.9 | 3.0 (-1.4) | 4.1 (-3.7) | 3.7 (-2.0) | 3.6 (-1.0) | 3.2 (-2.2) | ECMWF | 67.4% |

## Correções testadas fora da amostra (aprendidas nos primeiros 2/3 das horas, medidas no último 1/3, d1)

Média de 50 estações (sem as suspeitas), erro absoluto da velocidade no período de teste:

| correção | erro abs. médio | estações que melhoram | que pioram |
|---|---|---|---|
| nenhuma (WindView hoje) | 3.0 | – | – |
| mediana sem o pior modelo do spot | 2.9 | 20 | 14 |
| WindView × fator do spot | 2.4 | 32 | 6 |
| só o melhor modelo do spot | 2.7 | 24 | 17 |
| pesos por spot | 2.7 | 36 | 1 |
| pesos × fator | 2.4 | 31 | 4 |

| spot | estação | horas teste | WindView hoje | sem o pior modelo | modelo tirado | WindView × fator | fator | melhor modelo só | pesos por spot | pesos × fator | pesos (ECMWF/GFS/UKMO/MF) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| vitoria-camburi | metar:SBVT | 488 | 2.6 | 2.8 | UKMO | 2.6 | 1.01 | 2.8 (GFS) | 2.7 | 2.6 | 0.31 / 0.35 / 0.16 / 0.18 |
| rio-barra-pepe | metar:SBJR | 304 | 2.2 | 2.1 | Météo-France | 2.0 | 0.92 | 2.6 (ECMWF) | 1.8 | 1.8 | 0.32 / 0.3 / 0.3 / 0.09 |
| tramandai ⚠︎ | meteostat:86990 | 60 | 7.0 | 6.0 | Météo-France | 1.5 | 0.13 | 4.7 (GFS) | 6.1 | 1.5 | 0.26 / 0.47 / 0.18 / 0.1 |
| jabberwock-beach | metar:TAPA | 486 | 4.9 | 4.9 | – | 2.3 | 0.58 | 2.0 (UKMO) | 3.4 | 2.0 | 0.12 / 0.17 / 0.56 / 0.15 |
| silver-sands | metar:TBPB | 483 | 2.8 | 2.4 | UKMO | 1.9 | 1.11 | 2.2 (ECMWF) | 2.6 | 1.9 | 0.33 / 0.24 / 0.09 / 0.33 |
| ocean-park | metar:TJIG | 259 | 2.3 | 2.4 | ECMWF | 2.4 | 0.99 | 2.1 (GFS) | 2.3 | 2.3 | 0.16 / 0.36 / 0.29 / 0.19 |
| ocean-park | ndbc:41053 | 368 | 3.6 | 3.2 | ECMWF | 2.5 | 1.23 | 2.7 (Météo-France) | 3.1 | 2.5 | 0.09 / 0.28 / 0.29 / 0.34 |
| anse-de-sables | metar:TLPL | 450 | 5.4 | 4.3 | UKMO | 2.0 | 1.4 | 3.5 (ECMWF) | 4.5 | 2.0 | 0.42 / 0.34 / 0.11 / 0.13 |
| hood-river-event-site | metar:K4S2 | 484 | 2.1 | 2.0 | GFS | 2.0 | 0.71 | 2.1 (Météo-France) | 2.1 | 2.1 | 0.26 / 0.14 / 0.23 / 0.36 |
| hood-river-the-hook | metar:K4S2 | 484 | 2.1 | 2.0 | GFS | 2.0 | 0.66 | 2.1 (Météo-France) | 2.1 | 2.1 | 0.28 / 0.1 / 0.24 / 0.37 |
| crissy-field | coops:9414290 | 480 | 3.5 | 3.7 | GFS | 3.4 | 1.13 | 3.8 (UKMO) | 3.5 | 3.5 | 0.26 / 0.17 / 0.31 / 0.26 |
| crissy-field | ndbc:FTPC1 | 366 | 3.4 | 3.4 | – | 3.4 | 1.15 | 3.1 (Météo-France) | 3.4 | 3.4 | 0.21 / 0.19 / 0.29 / 0.3 |
| cabrillo-beach | coops:9410647 | 395 | 3.5 | 3.5 | – | 2.6 | 1.7 | 2.7 (GFS) | 3.1 | 2.3 | 0.27 / 0.4 / 0.18 / 0.16 |
| cabrillo-beach | ndbc:AGXC1 | 244 | 3.6 | 3.6 | – | 2.4 | 1.55 | 2.5 (GFS) | 3.2 | 2.2 | 0.3 / 0.37 / 0.18 / 0.16 |
| kalmus-beach | metar:KHYA | 487 | 2.8 | 2.6 | Météo-France | 2.6 | 0.86 | 2.8 (UKMO) | 2.6 | 2.5 | 0.32 / 0.29 / 0.35 / 0.05 |
| crandon-park | ndbc:VAKF1 | 368 | 1.7 | 1.7 | – | 1.6 | 1.11 | 1.7 (UKMO) | 1.7 | 1.5 | 0.21 / 0.2 / 0.31 / 0.27 |
| crandon-park | coops:8723214 | 481 | 1.8 | 1.9 | GFS | 1.8 | 1.01 | 1.9 (UKMO) | 1.8 | 1.8 | 0.24 / 0.18 / 0.31 / 0.27 |
| sebastian-inlet | ndbc:SIPF1 | 366 | 2.7 | 3.0 | GFS | 2.3 | 1.31 | 2.6 (UKMO) | 2.5 | 2.3 | 0.2 / 0.19 / 0.41 / 0.2 |
| ben-t-davis | metar:KTPA | 487 | 1.8 | 1.8 | Météo-France | 1.8 | 0.9 | 1.9 (UKMO) | 1.7 | 1.8 | 0.29 / 0.26 / 0.32 / 0.13 |
| bird-island-basin | ndbc:IRDT2 | 367 | 2.6 | 2.8 | ECMWF | 2.6 | 1.04 | 2.6 (UKMO) | 2.6 | 2.6 | 0.13 / 0.26 / 0.37 / 0.23 |
| bird-island-basin | coops:8776139 | 481 | 2.5 | 2.6 | ECMWF | 2.5 | 1.03 | 2.5 (UKMO) | 2.5 | 2.5 | 0.15 / 0.26 / 0.37 / 0.22 |
| kanaha | metar:PHOG | 487 | 2.9 | 3.0 | ECMWF | 2.9 | 1.02 | 3.1 (GFS) | 2.8 | 2.8 | 0.21 / 0.33 / 0.24 / 0.23 |
| kanaha | ndbc:KLIH1 | 368 | 2.7 | 2.9 | ECMWF | 2.7 | 0.98 | 3.1 (GFS) | 2.7 | 2.7 | 0.21 / 0.3 / 0.23 / 0.26 |
| ladys-mile | metar:LCRA | 488 | 3.4 | 3.4 | Météo-France | 3.2 | 1.31 | 3.5 (GFS) | 3.3 | 3.1 | 0.2 / 0.31 / 0.31 / 0.19 |
| leucate-la-franqui | meteostat:07666 | 371 | 5.2 | 5.2 | – | 3.4 | 0.66 | 3.9 (GFS) | 5.0 | 3.3 | 0.24 / 0.29 / 0.22 / 0.25 |
| leucate-la-franqui | owm:1538 | 481 | 3.9 | 3.9 | – | 2.4 | 0.63 | 2.6 (GFS) | 3.2 | 2.3 | 0.18 / 0.47 / 0.15 / 0.19 |
| gruissan | owm:602 | 481 | 2.8 | 2.9 | Météo-France | 2.6 | 0.8 | 3.3 (UKMO) | 2.5 | 2.6 | 0.2 / 0.24 / 0.42 / 0.14 |
| almanarre | owm:2133 | 481 | 2.7 | 2.1 | ECMWF | 1.7 | 0.71 | 2.0 (UKMO) | 2.0 | 1.8 | 0.07 / 0.31 / 0.55 / 0.08 |
| almanarre | metar:LFTH | 485 | 2.3 | 2.1 | ECMWF | 2.3 | 0.72 | 2.3 (UKMO) | 2.1 | 2.2 | 0.06 / 0.42 / 0.44 / 0.07 |
| st-peter-ording | meteostat:10028 | 472 | 3.6 | 3.2 | ECMWF | 1.4 | 0.77 | 3.3 (GFS) | 3.5 | 1.5 | 0.13 / 0.36 / 0.25 / 0.27 |
| sylt-westerland | metar:EDXW | 488 | 2.7 | 2.4 | GFS | 1.9 | 0.85 | 2.6 (ECMWF) | 2.3 | 1.9 | 0.38 / 0.07 / 0.18 / 0.37 |
| naxos-agios-georgios | metar:LGNX | 203 | 2.3 | 2.5 | GFS | 2.3 | 0.97 | 2.4 (UKMO) | 2.3 | 2.3 | 0.29 / 0.11 / 0.34 / 0.27 |
| paros-pounda | metar:LGPA | 482 | 2.7 | 2.5 | GFS | 2.5 | 0.86 | 2.6 (Météo-France) | 2.4 | 2.6 | 0.17 / 0.17 / 0.24 / 0.42 |
| karpathos-afiartis | metar:LGKP | 246 | 2.8 | 2.5 | GFS | 3.6 | 1.26 | 2.9 (ECMWF) | 2.6 | 3.2 | 0.37 / 0.13 / 0.32 / 0.18 |
| ijmuiden | meteostat:06225 | 359 | 4.2 | 4.2 | – | 2.3 | 1.57 | 2.3 (Météo-France) | 2.5 | 2.3 | 0.11 / 0.14 / 0.17 / 0.59 |
| ijmuiden ⚠︎ | meteostat:06209 | 351 | 7.8 | 7.8 | – | 10.3 | 1.32 | 12.1 (Météo-France) | 9.3 | 10.4 | 0.18 / 0.19 / 0.22 / 0.41 |
| mar-menor | metar:LELC | 487 | 2.0 | 1.9 | Météo-France | 1.8 | 0.89 | 2.0 (ECMWF) | 1.9 | 1.8 | 0.34 / 0.23 / 0.23 / 0.2 |
| vargas | metar:GCLP | 488 | 1.8 | 1.7 | ECMWF | 1.9 | 1.17 | 1.9 (UKMO) | 1.7 | 1.8 | 0.04 / 0.3 / 0.34 / 0.32 |
| el-medano | metar:GCTS | 487 | 2.4 | 3.0 | UKMO | 2.5 | 1.05 | 3.1 (Météo-France) | 2.3 | 2.4 | 0.26 / 0.27 / 0.17 / 0.31 |
| el-cabezo | metar:GCTS | 487 | 2.4 | 3.0 | UKMO | 2.5 | 1.05 | 3.1 (Météo-France) | 2.3 | 2.4 | 0.26 / 0.27 / 0.17 / 0.31 |
| urnersee | owm:1709 | 481 | 2.4 | 2.4 | – | 2.9 | 2.39 | 2.5 (UKMO) | 2.4 | 3.1 | 0.19 / 0.27 / 0.3 / 0.24 |
| rhosneigr | metar:EGOV | 488 | 2.3 | 2.3 | – | 2.1 | 1.06 | 2.3 (Météo-France) | 2.2 | 2.1 | 0.26 / 0.22 / 0.21 / 0.31 |
| tiree-balevullin | metar:EGPU | 421 | 3.0 | 2.9 | GFS | 3.0 | 0.9 | 3.2 (ECMWF) | 2.8 | 3.1 | 0.31 / 0.13 / 0.28 / 0.28 |
| boa-vista-sal-rei | metar:GVBA | 261 | 2.7 | 2.7 | – | 2.6 | 0.97 | 2.3 (UKMO) | 2.5 | 2.5 | 0.22 / 0.28 / 0.3 / 0.2 |
| pointe-desny | metar:FIMP | 486 | 2.0 | 2.1 | Météo-France | 2.0 | 1.11 | 2.1 (GFS) | 2.0 | 2.1 | 0.23 / 0.37 / 0.29 / 0.11 |
| essaouira | meteostat:60220 | 450 | 2.2 | 2.1 | GFS | 1.6 | 0.79 | 1.9 (UKMO) | 2.0 | 1.6 | 0.23 / 0.12 / 0.39 / 0.27 |
| vilankulo | metar:FQVL | 285 | 2.7 | 2.7 | – | 1.9 | 0.77 | 2.4 (ECMWF) | 2.5 | 1.9 | 0.4 / 0.2 / 0.2 / 0.19 |
| penghu | meteostat:46734 | 483 | 5.8 | 5.4 | GFS | 2.5 | 0.75 | 5.4 (Météo-France) | 5.6 | 2.5 | 0.25 / 0.15 / 0.27 / 0.32 |
| hua-hin | meteostat:48475 | 393 | 2.6 | 2.1 | UKMO | 1.9 | 0.81 | 1.7 (ECMWF) | 2.0 | 1.8 | 0.41 / 0.32 / 0.1 / 0.17 |
| phuket-nai-yang | metar:VTSP | 488 | 2.5 | 2.5 | – | 2.3 | 0.9 | 2.1 (GFS) | 2.4 | 2.2 | 0.28 / 0.29 / 0.25 / 0.18 |
| fiji-nadi | metar:NFFN | 488 | 5.0 | 5.0 | – | 2.8 | 2.18 | 4.1 (GFS) | 4.8 | 2.6 | 0.25 / 0.34 / 0.22 / 0.18 |
| napier-westshore | meteostat:93373 | 369 | 4.1 | 4.0 | GFS | 3.6 | 1.27 | 3.4 (ECMWF) | 3.8 | 3.4 | 0.31 / 0.18 / 0.25 / 0.26 |

⚠︎ = estação suspeita (poucas horas ou medição incoerente), fora das médias.
