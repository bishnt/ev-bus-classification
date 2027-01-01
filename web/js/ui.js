const q=s=>[...document.querySelectorAll(s)],calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const bar=document.body.appendChild(Object.assign(document.createElement('div'),{id:'progress'}));
const prog=()=>bar.style.transform=`scaleX(${scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)})`;
addEventListener('scroll',prog,{passive:true});prog();
q('main section').forEach((s,i,a)=>{if(!a[i+1])return;const b=document.createElement('button');b.className='next';b.textContent='Next';b.onclick=()=>a[i+1].scrollIntoView({behavior:calm?'auto':'smooth'});s.querySelector('article').append(b)});
const read=document.body.appendChild(Object.assign(document.createElement('output'),{id:'read'}));
const show=e=>{const t=e.target.closest?.('[data-t]');read.textContent=t?t.dataset.t:'';read.classList.toggle('on',!!t)};
['pointerover','click','focusin'].forEach(n=>addEventListener(n,show));addEventListener('scroll',()=>read.classList.remove('on'),{passive:true});
q('[data-f]').forEach(b=>b.onclick=()=>{q('[data-f]').forEach(x=>x.setAttribute('aria-pressed',x==b));q('[data-g]').forEach(g=>g.hidden=g.dataset.g!=b.dataset.f)});
