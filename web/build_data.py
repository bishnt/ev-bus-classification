"""Rebuild data.html, about.html and method.html: python web/build_data.py"""
import csv, html
from collections import Counter
from pathlib import Path
W=Path(__file__).parent; D=W.parent/'data'; e=lambda v:html.escape(str(v))
rows=lambda n:list(csv.DictReader(open(D/n,encoding='utf-8-sig')))
card=lambda t,x:f'<section class="card"><h2>{t}</h2><div>{x}</div></section>'
def table(data):
    return '<div class="scroll"><table><tr>'+''.join(f'<th>{e(k.replace('_',' '))}</th>' for k in data[0])+'</tr>'+''.join('<tr>'+''.join(f'<td>{e(v)}</td>' for v in r.values())+'</tr>' for r in data)+'</table></div>'
def bars(items,top=None):
    top=top or max(v for _,v in items) or 1
    return ''.join(f'<div class="bar" tabindex="0" data-t="{e(k)}: {v:,}"><span>{e(k)}</span><i><u style="width:{v/top*100:.1f}%"></u></i><b>{v:,}</b></div>' for k,v in items)
LOADER='<div id="loader" role="status" aria-label="Loading"><img src="logo.svg" alt=""><div><i></i><i></i><i></i><i></i><i></i></div></div><noscript><style>#loader{display:none}</style></noscript><script>setTimeout(()=>document.getElementById("loader").classList.add("gone"),8000)</script>'
def page(name,title,lead,body):
    nav=''.join(f'<a href="{h}"{" aria-current=page" if h==name else ""}>{t}</a>' for h,t in [('index.html','Home'),('about.html','Project'),('method.html','Method'),('data.html','Data')])
    go={'about.html':('method.html','How we grade'),'method.html':('data.html','See the data'),'data.html':('about.html','About the project')}[name]
    (W/name).write_text(f'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><title>{title} | RE:VOLT</title><link rel="icon" href="logo.svg"><link rel="stylesheet" href="css/styles.css"><link rel="stylesheet" href="css/data.css"></head><body>{LOADER}<header><a class="logo" href="index.html"><img src="logo.svg" alt=""><img class="wm" src="wordmark.svg" alt="RE:VOLT"></a><nav class="top">{nav}</nav></header><div class="page"><h1>{title}</h1><p class="lead">{lead}</p>{body}<footer><a href="https://github.com/bishnt/ev-bus-classification">Code and data on GitHub</a><a class="go" href="{go[0]}">{go[1]}<span>→</span></a></footer></div><script src="js/ui.js"></script></body></html>\n',encoding='utf-8')

# data
imp=rows('nepal_ev_imports.csv'); years=sorted({r['fiscal_year_bs'] for r in imp})
cats=[k for k,_ in Counter(r['category'] for r in imp).most_common()]
def by_year(c):
    n=Counter()
    for r in imp:
        if c in('All',r['category']): n[r['fiscal_year_bs']]+=int(float(r['quantity']))
    return [(y,n[y]) for y in years]
total=Counter()
for r in imp: total[r['category']]+=int(float(r['quantity']))
chips=''.join(f'<button data-f="{e(c)}" aria-pressed="{str(c=="All").lower()}">{e(c)}</button>' for c in ['All']+cats)
groups=''.join(f'<div data-g="{e(c)}"{"" if c=="All" else " hidden"}>{bars(by_year(c))}</div>' for c in ['All']+cats)
snap=rows('snapshots.csv'); cells=rows('cell_voltages.csv'); temps=rows('temperatures.csv')
mv=[int(r['voltage_mv']) for r in cells]; lo,hi=min(mv),max(mv)
heat=''
for s in sorted({r['snapshot_id'] for r in cells}):
    heat+=f'<h3>{e(s)}</h3><div class="cells">'+''.join(f'<button style="--l:{92-64*(int(r["voltage_mv"])-lo)/max(1,hi-lo):.0f}%" class="{"dk" if (int(r["voltage_mv"])-lo)/max(1,hi-lo)>.6 else ""}" data-t="{e(s)}, cell {e(r["cell"])}: {e(r["voltage_mv"])} mV">{e(r["cell"])}</button>' for r in cells if r['snapshot_id']==s)+'</div>'
spread=[(r['snapshot_id'],int(r['pack_max_cell_mv'])-int(r['pack_min_cell_mv'])) for r in snap]
tm=[(f"{r['snapshot_id']} sensor {r['sensor']}",float(r['temp_c'])) for r in temps]
res=[('LFP 35 Ah',56,48,8,0,2.89,4.04,84,66),('NMC 21 Ah',52,51,1,0,.98,3.02,96,0),('NMC 2.1 Ah',67,43,24,0,1.43,6.13,92,34),('LMO 10 Ah',95,65,23,7,1.72,9.99,92,0)]
pulse='<div class="chips">'+''.join(f'<button data-f="{r[0]}" aria-pressed="{str(i==0).lower()}">{r[0]}</button>' for i,r in enumerate(res))+'</div>'+''.join(f'<div data-g="{n}"{"" if n==res[0][0] else " hidden"}><h3>{c} cells</h3>'+bars([('Our error',m),('Guessing average',g)],10)+bars([('Grade A cells',a),('Grade B cells',b),('Grade C cells',x)],c)+f'<p>Right grade {ok}%. Sent to HOLD {h}%.</p></div>' for n,c,a,b,x,m,g,ok,h in res)
page('data.html','Our data','Tap any bar or cell to read its value.',''.join([
 card('EVs imported into Nepal',f'<p>{sum(total.values()):,} vehicles, fiscal years {years[0]} to {years[-1]} (BS). Customs counts say nothing about battery health.</p><div class="chips">{chips}</div>{groups}<h3>By vehicle type, all years</h3>{bars(total.most_common())}'),
 card('Every cell voltage we have',f'<p>One 32-cell unit, {lo} to {hi} mV. Darker means higher voltage; the shading magnifies small differences.</p>{heat}'),
 card('Spread across the whole pack (mV)',bars(spread)+'<p>Our working limit is 30 mV, so S1 and S3 are HOLD.</p>'),
 card('Temperatures (°C)',bars(tm)),
 card('Pack snapshots, all readings','<p>Copied by hand from BMS screenshots. Blank means not recorded.</p>'+table([{'Reading':k.replace('_',' '),**{r['snapshot_id']:r[k].replace(';','; ') or '–' for r in snap}} for k in snap[0] if k!='snapshot_id'])),
 card('Operator form',table([{**r,'item':r['item'].replace('_',' ')} for r in rows('sajha_form.csv')])+'<p>The reported 98.8% health is unverified.</p>'),
 card('Public pulse-test data',"<p>PulseBat's retired cells, not our EV cells. Errors are in health percentage points.</p>"+pulse),
 card('What is missing',f'<p>Capacity-tested modules from our EV: {len(rows("labels_template.csv"))}. We also lack aged packs, vehicle IDs and fault history. The reference manual in the repo is for a different bus and is not used.</p>')]))

page('about.html','What we’re doing','The story of a bus battery, and what could come after.',''.join(card(t,f'<p>{x}</p>') for t,x in [('A bus in Nepal', 'A Sajha Yatayat electric bus charges once a day and heads back out. It carries a 161.1 kWh battery, and that is where our story starts.'), ('The day it falls short', 'Batteries slowly lose capacity. One day this one will no longer manage the bus’s route. That does not mean every part of it is finished.'), ('A fork in the road', 'Scrap the whole pack and good cells are wasted. Reuse it without checking and a weak or damaged part could end up powering someone’s building.'), ('So we measure', 'We read the cells, watch how they answer a short pulse of current and sort each module: vehicles, storage, recycling, or hold for a closer look.'), ('The next chapter', 'A bus battery could one day store solar power or keep the lights on in a cut. We are at the start: our own modules still need capacity tests before anyone can promise that.')]))
page('method.html','How we grade a battery','Five steps. Tap one to open it.',''.join(f'<details class="step"{" open" if i==1 else ""}><summary><span>{i}</span>{t}</summary><p>{x}</p></details>' for i,(t,x) in enumerate([
 ('Read the cells','We record cell voltages, temperatures and alarms from the battery management system.'),
 ('Pulse it','A 5 second current pulse makes the voltage respond. We have not yet pulsed our own EV modules.'),
 ('Estimate health','A model trained on PulseBat estimates state of health (SOH): capacity left compared with new. On unseen LFP cells it is off by 2.89 points on average; we aimed for half the guessing error of 4.04 and missed.'),
 ('Apply safety rules','Alarms, cell spread above 30 mV, no estimate, or health too close to 80% or 60% mean HOLD. Damage means C. These limits are assumptions, not safety standards.'),
 ('Sort','A (80% or more) suits vehicles. B (60 to under 80%) suits storage. C (under 60% or damaged) goes to recycling. HOLD is inspected first.')],1)))
