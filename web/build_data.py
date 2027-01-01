"""Rebuild data.html from ../data: python web/build_data.py"""
import csv, html
from collections import Counter
from pathlib import Path
W=Path(__file__).parent; D=W.parent/'data'; e=lambda v:html.escape(str(v))
rows=lambda n:list(csv.DictReader(open(D/n,encoding='utf-8-sig')))
def table(head,body): return '<div class="scroll"><table><tr>'+''.join(f'<th>{e(h)}</th>' for h in head)+'</tr>'+''.join('<tr>'+''.join(f'<td>{e(c)}</td>' for c in r)+'</tr>' for r in body)+'</table></div>'
imp=rows('nepal_ev_imports.csv'); cat=Counter()
for r in imp: cat[r['category']]+=int(float(r['quantity']))
years=sorted({r['fiscal_year_bs'] for r in imp})
snap=rows('snapshots.csv'); keys=['snapshot_id','total_v','soc_pct','pack_max_cell_mv','pack_min_cell_mv','max_temp_c']
sec=lambda t,p,x='':f'<section class="card"><h2>{t}</h2><p>{p}</p>{x}</section>'
body=''.join([
sec('EV imports into Nepal',f'{len(imp)} rows from customs records, fiscal years {years[0]} to {years[-1]} (BS). They count vehicles and say nothing about battery health.',table(['Category','Units'],[(k,f'{v:,}') for k,v in cat.most_common()]+[('Total',f'{sum(cat.values()):,}')])),
sec('Battery management readings',f'{len(snap)} snapshots from one EV (a Sajha electric bus), with {len(rows("cell_voltages.csv"))} cell voltages and {len(rows("temperatures.csv"))} temperature readings, copied by hand from screenshots. Blank means not recorded.',table(['Snapshot','Pack V','Charge %','Max cell mV','Min cell mV','Max °C'],[[r[k] for k in keys] for r in snap])),
sec('Operator form',f'{len(rows("sajha_form.csv"))} handwritten answers about the pack, including chemistry (LFP) and cell maker (EVE). The reported 98.8% health is unverified.'),
sec('Public pulse-test data','PulseBat (MIT licence): retired cells with capacity-tested health and 5 s pulse responses. It trains our model and is downloaded by <code>src/fetch_data.py</code>. These are not cells from our EV.',table(['Chemistry','Cells','Our error (points)','Guessing the average'],[('LFP 35 Ah',56,2.89,4.04),('NMC 21 Ah',52,0.98,3.02),('NMC 2.1 Ah',67,1.43,6.13),('LMO 10 Ah',95,1.72,9.99)])),
sec('What we do not have','No capacity tests of our EV modules, no aged packs, no vehicle IDs and no fault history. So we cannot yet state the health of any EV battery we have seen. A reference manual in the repo is for a different bus model and is not used.')])
(W/'data.html').write_text(f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><title>Our data | RE:VOLT</title><link rel="stylesheet" href="css/styles.css"><link rel="stylesheet" href="css/data.css"></head><body>
<header><b>RE:VOLT</b><nav class="top"><a href="index.html">Story</a><a href="data.html" aria-current="page">Our data</a><a href="https://github.com/bishnt/ev-bus-classification">GitHub</a></nav></header>
<div class="page"><h1>What data we have.</h1><p>Everything behind our EV battery work, and what is still missing.</p>{body}</div></body></html>
''',encoding='utf-8')
