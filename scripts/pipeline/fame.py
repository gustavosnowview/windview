#!/usr/bin/env python3
"""Ranks spots by how famous they are among kitesurfers, windsurfers and wingfoilers worldwide.

Writes two fields into data/spots.json:
  rank  1..N, global order (1 = most famous)
  fame  1 = world icon, 2 = internationally known, 3 = known in its country/region, 4 = local

The order is an editorial judgement (travel guides, competition circuits such as GKA/PWA,
kite-travel volume). Edit the lists below and run again:  python3 scripts/pipeline/fame.py
"""
import json, pathlib, sys

ICONS = """
tarifa-valdevaqueros jericoacoara cabarete-kite-beach dakhla-lagoon le-morne prea cumbuco kanaha hookipa
sotavento pozo-izquierdo el-yaque bonaire-atlantis hood-river-event-site tarifa-los-lances la-ventana
mui-ne boracay-bulabog paje el-gouna blouberg-kite-beach lo-stagnone torbole aruba-fishermans-huts
el-medano langebaan alacati prasonisi sal-ponta-preta canadian-hole
""".split()

KNOWN = """
tarifa-balneario icarai-de-amontada taiba guriu atins barra-grande-pi sao-miguel-do-gostoso ilha-do-guajiru
lagoa-do-paraiso cabo-de-la-vela south-padre-island essaouira kalpitiya leucate-la-franqui brouwersdam
dakhla-speed-spot sal-santa-maria sal-kite-beach diego-emerald-sea soma-bay safaga hurghada
los-roques crissy-field sherman-island kalmus-beach lancelin geraldton-coronation exmouth st-kilda
silvaplana campione-del-garda malcesine porto-pollo vassiliki naxos-mikri-vigla paros-pounda karpathos-afiartis
kouremenos lemnos-keros gokceada-aydincik akyaka viganj bol-zlatni-rat fehmarn-gold st-peter-ording
sylt-westerland klitmoller hvide-sande podersdorf rhosneigr la-torche almanarre beauduc guincho viana-do-castelo
famara corralejo-flag-beach el-cotillo vargas el-cabezo tarifa-punta-paloma witsand big-bay moulay-bouzerktoune
sidi-kaouki pointe-desny anse-la-raie diani watamu djerba-sidi-mahrez ras-sudr dahab-lagoon masirah
pranburi hua-hin phan-rang-my-hoa pagudpud dubai-kite-beach anse-vata point-chevalier holbox isla-blanca
cayo-guillermo turks-long-bay bahia-salinas lake-arenal punta-chame union-island silver-sands buen-hombre
cabarete-bay bonaire-lac-bay rodanthe-waves cape-point-hatteras jetty-island waddell-creek pistol-river
canoa-quebrada galinhos lagoa-da-conceicao ibiraquera cuesta-del-viento matanzas salinas-del-rey paracas
lobitos mancora tatajuba flecheiras paracuru lagoinha lagoa-do-cauipe camocim pititinga rio-do-fogo
gizzeria romo-lakolk sant-pere-pescador ebro-trabucador fonte-da-telha lagoa-de-obidos penghu gnaraloo
hood-river-the-hook kitty-hawk-soundside brandon-bay tiree-balevullin chalupy workum boa-vista-sal-rei
sakalava-bay vilankulo mar-menor
""".split()

LOCAL = """
represa-guarapiranga guaiba-ipanema lago-paranoa lagoa-dos-barros tramandai cassino sao-luis-calhau
vitoria-camburi rio-barra-pepe montevideo-malvin progreso caye-caulker ocean-park crandon-park ben-t-davis
sebastian-inlet bird-island-basin cabrillo-beach kailua-beach altona adelaide-semaphore lake-illawarra
woodman-point safety-bay perth-leighton perth-pinnaroo dollymount ijmuiden scheveningen camber-sands
hayling-island poole-harbour gwithian heiligenhafen colico urnersee neusiedl-am-see apelviken nin
santa-marianita lago-calima puerto-velero adicora guarajuba cumuruxatiba lagoa-de-araruama cabo-frio-pero
bat-galim sdot-yam kugenuma hamamatsu vung-tau sanur rameswaram fuwairit al-sawadi ras-al-hadd aqaba
eilat orewa christchurch-new-brighton napier-westshore bilene somone walvis-bay
""".split()

path = pathlib.Path(__file__).resolve().parents[2] / 'data/spots.json'
spots = json.loads(path.read_text())
ids = {s['id'] for s in spots}
for name, lst in (('ICONS', ICONS), ('KNOWN', KNOWN), ('LOCAL', LOCAL)):
    unknown = [i for i in lst if i not in ids]
    dup = {i for i in lst if lst.count(i) > 1}
    if unknown: print(f'{name}: ids não encontrados (ignorados): {unknown}', file=sys.stderr)
    if dup: sys.exit(f'{name}: repetidos {dup}')
overlap = (set(ICONS) & set(KNOWN)) | (set(ICONS) & set(LOCAL)) | (set(KNOWN) & set(LOCAL))
if overlap: sys.exit(f'em mais de uma lista: {overlap}')

tier = {i: 1 for i in ICONS} | {i: 2 for i in KNOWN} | {i: 4 for i in LOCAL}
order = {i: n for n, i in enumerate(ICONS + KNOWN)}
# Within tiers 3 and 4, keep the file's order (grouped by continent and country).
pos = {s['id']: n for n, s in enumerate(spots)}
ranked = sorted(spots, key=lambda s: (tier.get(s['id'], 3), order.get(s['id'], 10_000 + pos[s['id']])))
for n, s in enumerate(ranked, 1):
    s['rank'] = n
    s['fame'] = tier.get(s['id'], 3)

# Keep the file's own order and one spot per line.
path.write_text('[\n' + ',\n'.join(json.dumps(s, ensure_ascii=False, separators=(',', ':')) for s in spots) + '\n]\n')
count = {t: sum(1 for s in spots if s['fame'] == t) for t in (1, 2, 3, 4)}
print(f'{len(spots)} spots classificados: ícones {count[1]}, conhecidos {count[2]}, regionais {count[3]}, locais {count[4]}')
print('top 15:', ', '.join(s['name'] for s in ranked[:15]))
