const T=window.THREE,$=s=>document.querySelector(s),secs=[...document.querySelectorAll('section')],canvas=$('#c'),PI=Math.PI,V=T&&T.Vector3;
let R;try{R=new T.WebGLRenderer({canvas,antialias:true})}catch(e){canvas.remove()}
if(R){
T.ColorManagement.legacyMode=false;
R.setPixelRatio(Math.min(devicePixelRatio,innerWidth<=800?1.5:2));R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.08;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
const S=new T.Scene(),cam=new T.PerspectiveCamera(28,1,.1,300);S.background=new T.Color(0xffffff);
// photo studio: strip softboxes make the reflections
const env=new T.Scene();env.background=new T.Color(0x8d9297);
[[0,9,0,14,1.4,7],[0,9,4,14,.5,8],[0,9,-4,14,.5,8],[0,4,11,18,1.5,3],[0,4,-11,18,1.5,3],[12,4,0,2,8,4],[-12,4,0,2,8,4],[8,3,9,.8,7,6],[-8,3,-9,.8,7,6],[8,3,-9,.8,7,6],[0,-5,0,50,50,.18]].forEach(([x,y,z,w,h,i])=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(i,i,i),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);env.add(m)});
S.environment=new T.PMREMGenerator(R).fromScene(env,.01).texture;
const sun=new T.DirectionalLight(0xfff4e6,1.3);sun.position.set(5,12,-6);sun.castShadow=true;sun.shadow.mapSize.setScalar(innerWidth<=800?1024:2048);sun.shadow.bias=-.0004;sun.shadow.radius=5;Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9});S.add(sun);
const M=(color,o={})=>new T.MeshPhysicalMaterial({color,roughness:.4,...o}),gloss={roughness:.28,clearcoat:1,clearcoatRoughness:.03};
const G='#46b035',green=M(G,gloss),white=M(0xf4f5f4,gloss),black=M(0x0b0d10,{roughness:.18,clearcoat:1}),matte=M(0x16181b,{roughness:.8}),rubber=M(0x0c0c0d,{roughness:.88}),
glass=M(0x24363d,{metalness:.85,roughness:.02,transparent:true,opacity:.48,envMapIntensity:2}),alloy=M(0xd5d8dc,{metalness:1,roughness:.2}),blue=M(0x1b55ae,{roughness:.75}),yellow=M(0xf2b90c,{roughness:.35}),
lamp=M(0xffffff,{emissive:0xffffff,emissiveIntensity:.45,clearcoat:1}),amber=M(0xff8a00,{emissive:0x803800,clearcoat:1}),red=M(0x9c0b0b,{emissive:0x4a0000,clearcoat:1});
const bus=new T.Group();S.add(bus);const shell=[],picks=[],redraw=[];
const part=(x,y,z)=>{const g=new T.Group();g.userData.d=[x,y,z];bus.add(g);return g};
const roof=part(0,2.4,0),right=part(0,.2,2.3),left=part(0,.2,-2.3),front=part(2,0,0),rear=part(-2,0,0),inside=part(0,1,0),base=part(0,0,0);
function mesh(g,m,x,y,z,p,name){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);if(name){o.userData.name=name;picks.push(o)}return o}
function sh(g,m,x,y,z,p,n){const a=[].concat(m).map(q=>{const c=q.clone();c.userData={op:q.opacity};return c});const o=mesh(g,a.length>1?a:a[0],x,y,z,p,n);shell.push(o);return o}
function rr(x0,y0,x1,y1,r,s=new T.Path()){s.moveTo(x0+r,y0);s.lineTo(x1-r,y0);s.quadraticCurveTo(x1,y0,x1,y0+r);s.lineTo(x1,y1-r);s.quadraticCurveTo(x1,y1,x1-r,y1);s.lineTo(x0+r,y1);s.quadraticCurveTo(x0,y1,x0,y1-r);s.lineTo(x0,y0+r);s.quadraticCurveTo(x0,y0,x0+r,y0);return s}
const ext=(s,d,b=.012)=>new T.ExtrudeGeometry(s,{depth:d,bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:4,curveSegments:24});
function box(w,h,d,r){r=Math.min(r,w/3,h/3,d/3);const g=ext(rr(-w/2,-h/2,w/2,h/2,r*1.5,new T.Shape()),d-2*r,r);g.center();return g}
const tube=(pts,r,m,p)=>sh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>new V(...a))),24,r,10),m,0,0,0,p);
// livery painted in metres
function livery(w,flip,paint){const c=document.createElement('canvas');c.width=w*236;c.height=3.1*236;const k=c.getContext('2d'),t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=8;t.repeat.set((flip?-1:1)/w,1/3.1);t.offset.x=.5;const draw=()=>{k.setTransform(236,0,0,-236,0,c.height);k.fillStyle=G;k.fillRect(0,0,w,3.1);paint(k);t.needsUpdate=true};draw();redraw.push(draw);return M(0xffffff,{map:t,...gloss})}
function write(k,s,x,y,h,col){k.save();k.translate(x,y);k.scale(.01,-.01);k.font=`800 ${h*100}px Mukta,sans-serif`;k.fillStyle=col;k.textAlign='center';k.fillText(s,0,0);k.restore()}
const fill=(k,col,x,y,w,h)=>{k.fillStyle=col;k.fillRect(x,y,w,h)},dot=(k,col,x,y,r)=>{k.fillStyle=col;k.beginPath();k.arc(x,y,r,0,7);k.fill()};
const L=8.545;
for(const s of[1,-1]){const door=s<0,p=door?left:right,X=d=>door?d:L-d;
 const mat=livery(L,door,k=>{k.save();if(!door){k.translate(L,0);k.scale(-1,1)}
  k.fillStyle='#f4f6f2';k.beginPath();k.moveTo(2.4,.3);k.bezierCurveTo(2.7,.95,3.4,.68,4.6,.66);k.lineTo(5.9,.66);k.bezierCurveTo(6.5,1.14,7.4,1.08,8.15,.3);k.fill();
  k.strokeStyle='#f4f6f2';k.lineWidth=.045;k.beginPath();k.moveTo(2.2,.62);k.bezierCurveTo(2.8,1.12,3.8,.74,5.4,.8);k.bezierCurveTo(6.6,1.35,7.6,1.1,8.5,.55);k.stroke();
  [.36,.44,.52].forEach(y=>fill(k,G,0,y,L,.022));k.restore();
  fill(k,'#0a0c0f',.1,1.18,L-.2,1.62);
  write(k,'साझा यातायात',X(3.3),.93,.23,'#fff');
  const e=X(3.15);dot(k,'#fff',e,.57,.27);dot(k,G,e,.57,.21);dot(k,'#fff',e,.57,.17);
  write(k,'म त ⚡ बिजुली',X(7.75),.86,.15,'#fff');
  if(!door){write(k,'SAJHA YATAYAT',X(5),.38,.14,'#17602a');for(let i=0;i<7;i++)fill(k,'#16251a',X(7.8+i*.065),.5,.03,.34)}
 });
 const o=rr(0,0,1,1,.1,new T.Shape());o.curves=[];o.currentPoint.set(0,0);o.moveTo(-4.27,.3);
 for(const x of[-2.24,2.36]){o.lineTo(x-.48,.3);o.lineTo(x-.48,.39);o.absarc(x,.39,.48,PI,0,true);o.lineTo(x+.48,.3)}
 o.lineTo(4.16,.3);o.quadraticCurveTo(4.27,.3,4.27,.45);o.lineTo(4.27,2.72);o.quadraticCurveTo(4.27,3,3.98,3);o.lineTo(-4.08,3);o.quadraticCurveTo(-4.27,3,-4.27,2.8);o.lineTo(-4.27,.3);
 const win=door?[[1.5,2.88],[.03,1.38],[-2.85,-1.66],[-4.12,-2.96]]:[[-4.08,-3.02],[-2.9,-1.66],[-1.54,-.2],[-.08,1.22],[1.36,2.64],[2.78,4.06]],doors=door?[[3.04,4.06],[-1.52,-.18]]:[];
 for(const[a,b]of win)for(const[y0,y1]of[[1.27,2.2],[2.31,2.66]]){o.holes.push(rr(a,y0,b,y1,.05));sh(box(b-a,y1-y0,.018,.005),glass,(a+b)/2,(y0+y1)/2,s*1.205,p,'Window');sh(box(.022,y1-y0,.03,.005),black,(a+b)/2,(y0+y1)/2,s*1.215,p)}
 for(const[a,b]of doors){o.holes.push(rr(a,.36,b,2.68,.06));const w=(b-a)/2;
  for(const i of[0,1]){const x=a+w*i+w/2,f=rr(-w/2+.008,.37,w/2-.008,2.67,.06,new T.Shape());f.holes.push(rr(-w/2+.07,.5,w/2-.07,2.58,.08));sh(ext(f,.035),black,x,0,-1.23,p,'Passenger door');sh(box(w-.12,2.1,.012,.003),glass,x,1.54,-1.21,p,'Door glass');tube([[x+(i?-1:1)*.13,.9,-1.17],[x+(i?-1:1)*.13,1.9,-1.17]],.018,yellow,p)}}
 sh(ext(o,.04),[mat,green],0,0,s*1.2-.02,p,'Side panel');
 for(const x of[-2.24,2.36])sh(new T.TorusGeometry(.495,.028,10,48,PI),matte,x,.39,s*1.228,p);
 for(const x of[-3.9,-1.7,.3,1.75,4])sh(box(.1,.045,.025,.01),amber,x,.72,s*1.232,p,'Side marker');
}
// front and rear
for(const[p,s]of[[front,1],[rear,-1]]){const f=s>0;
 const mat=livery(2.46,false,k=>{k.translate(1.23,0);fill(k,'#0a0c0f',-1.17,f?1.24:1.6,2.34,f?1.64:1.15);
  if(f){write(k,'साझा  इलेक्ट्रिक',0,2.76,.13,'#ffb733');write(k,'साझा यातायात',0,1,.18,'#fff');fill(k,'#0d0f11',-.82,.66,1.64,.22);for(let i=0;i<10;i++){fill(k,'#ddd',-.55+i%5*.04,.72+(i%2)*.05,.035,.04);fill(k,'#ddd',.35+i%5*.04,.72+(i%2)*.05,.035,.04)}dot(k,'#fff',0,.78,.09);dot(k,'#1c5fb8',0,.78,.065);fill(k,'#111',-.25,.43,.5,.17);
   for(const a of[-1,1])for(let i=0;i<3;i++)fill(k,'#fff',a*.75-.14,1.06+i*.045,.28,.014)}
  else{for(let i=0;i<9;i++)fill(k,'#123d18',-.55,.55+i*.06,1.1,.025);write(k,'साझा यातायात',0,1.35,.18,'#fff')}});
 const o=rr(-1.23,.3,1.23,3,.2,new T.Shape());o.holes.push(rr(-1.1,f?1.34:1.72,1.1,f?2.62:2.68,.14));
 const g=ext(o,.1,.06),face=sh(g,[mat,green],s*4.17,0,0,p,f?'Front panel':'Rear panel');face.rotation.y=s*PI/2;
 sh(box(.02,f?1.28:.96,2.2,.006),glass,s*4.275,f?1.98:2.2,0,p,'Windscreen');
 sh(box(.12,.2,2.44,.05),black,s*4.24,.38,0,p,'Bumper');
 for(const z of[-1,1]){sh(box(.07,.56,.25,.03),black,s*4.28,.85,z,p,f?'Headlight':'Tail light');
  if(f){sh(box(.03,.2,.11,.015),lamp,4.325,.78,z,p,'Headlight');sh(box(.03,.4,.03,.01),lamp,4.325,.86,z*1.085,p);sh(box(.03,.08,.11,.015),amber,4.325,1.02,z,p,'Indicator')}else sh(box(.03,.44,.13,.015),red,-4.325,.85,z,p,'Tail light')}
}
for(const z of[-1,1]){tube([[4.18,2.85,z*1.16],[4.6,2.84,z*1.3],[4.66,2.55,z*1.38],[4.66,2.35,z*1.38]],.028,black,front);sh(box(.13,.46,.24,.06),black,4.66,2.15,z*1.38,front,'Mirror');tube([[4.31,1.36,z*.75],[4.31,1.75,z*.2]],.012,matte,front)}
sh(box(8.36,.1,2.38,.045),green,0,3,0,roof,'Roof');sh(box(2.8,.18,1.75,.08),white,.5,3.12,0,roof,'Roof unit');sh(box(1.1,.12,1.5,.05),white,-2.9,3.1,0,roof,'Roof unit');
for(let i=0;i<12;i++)sh(box(.06,.02,1.3,.008),matte,-.5+i*.18,3.22,0,roof);
// cabin
sh(box(8.3,.08,2.32,.02),matte,0,.46,0,inside,'Floor');
const seat=(x,z,m)=>{sh(box(.46,.12,.44,.05),m,x,.9,z,inside,'Seat');sh(box(.11,.66,.44,.05),m,x-.22,1.25,z,inside,'Seat');sh(box(.13,.14,.4,.05),m==blue?yellow:m,x-.22,1.65,z,inside,'Seat')};
for(const z of[.45,.9]){for(let i=0;i<7;i++)seat(-3.5+i*.86,z,blue);for(const x of[-3.5,-2.65,.35,1.2,2.05])seat(x,-z,blue)}
seat(3.35,.7,matte);sh(box(.4,.45,2.1,.1),matte,3.95,1.05,0,inside,'Dashboard');sh(new T.TorusGeometry(.22,.025,10,40),matte,3.72,1.35,.7,inside).rotation.y=PI/2;
for(const z of[-.25,.25]){tube([[-3.6,2.5,z],[2.6,2.5,z]],.017,yellow,inside);for(const x of[-3,-1.6,-.1,1.4,2.6])tube([[x,.5,z],[x,2.8,z]],.019,yellow,inside)}
// wheels, 215/75R17.5
const lathe=a=>new T.LatheGeometry(a.map(p=>new T.Vector2(...p)),64).rotateX(PI/2),
tyre=lathe([[.23,-.1],[.31,-.125],[.365,-.115],[.384,-.08],[.384,-.05],[.37,-.045],[.37,-.035],[.384,-.03],[.384,.03],[.37,.035],[.37,.045],[.384,.05],[.384,.08],[.365,.115],[.31,.125],[.23,.1]]),
rim=lathe([[.232,-.08],[.232,.105],[.21,.11],[.19,.05],[.15,.03],[.1,.06],[.08,.13],[0,.14]]),disc=new T.CircleGeometry(.032,20),nut=new T.CylinderGeometry(.015,.015,.03,6).rotateX(PI/2);
for(const x of[-2.24,2.36])for(const s of[-1,1]){const w=part(0,0,s*1.2),q=new T.Group();q.position.set(x,.385,s*1.08);q.rotation.y=s<0?PI:0;w.add(q);
 sh(tyre,rubber,0,0,0,q,'Tyre 215/75R17.5');sh(rim,alloy,0,0,0,q,'Wheel rim');
 for(let i=0;i<8;i++){const a=i*PI/4;sh(disc,matte,Math.cos(a)*.17,Math.sin(a)*.17,.075,q);sh(nut,alloy,Math.cos(a+.4)*.105,Math.sin(a+.4)*.105,.09,q)}}
const mirror=bus.clone();mirror.scale.y=-1;S.add(mirror);
const ground=(m,y,o)=>{const g=new T.Mesh(new T.PlaneGeometry(200,200),m);g.rotation.x=-PI/2;g.position.y=y;g.renderOrder=o;S.add(g);return g};
ground(new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.87,depthWrite:false,toneMapped:false}),-.002,1);ground(new T.ShadowMaterial({opacity:.17}),.002,2).receiveShadow=true;
const sc=document.createElement('canvas');sc.width=512;sc.height=192;const sk=sc.getContext('2d');sk.shadowColor='rgba(0,0,0,.6)';sk.shadowBlur=28;sk.shadowOffsetX=600;sk.fillRect(-552,50,416,92);
const contact=new T.Mesh(new T.PlaneGeometry(10.5,3.9),new T.MeshBasicMaterial({map:new T.CanvasTexture(sc),transparent:true,depthWrite:false}));contact.rotation.x=-PI/2;contact.position.y=.005;contact.renderOrder=3;S.add(contact);
// battery: 5 units of 32 prismatic LFP cells, series busbars and a sense board
const readings=[..."34444444334545444654544847384373"].map(n=>3330+ +n),units=[],cells=[],lids=[],
canG=box(.106,.34,.272,.012),wrapG=box(.11,.3,.276,.014),topG=new T.BoxGeometry(.096,.012,.255),termG=new T.CylinderGeometry(.021,.021,.026,20),ventG=new T.CylinderGeometry(.014,.014,.004,16),barG=box(.158,.012,.046,.004),linkG=box(.046,.012,.2,.004),
caseM=M(0x59636d,{metalness:.9,roughness:.28}),alu=M(0xc9ced3,{metalness:.95,roughness:.34}),copper=M(0xc9743a,{metalness:1,roughness:.3}),pcb=M(0x0f5a38),wireM=new T.LineBasicMaterial({color:0xff7a1a}),edgeM=new T.LineBasicMaterial({color:0x0071e3,transparent:true});
const bit=(g,m,x,y,z,p)=>{const o=mesh(g,m,x,y,z,p);o.castShadow=false;return o};
for(let u=0;u<5;u++){const g=new T.Group(),w=[];S.add(g);units.push(g);const n='Battery unit '+(u+1);
 mesh(box(1.04,.08,1.3,.03),caseM,0,-.22,0,g,n);for(const z of[-.65,.65])mesh(box(1.04,.24,.04,.01),caseM,0,-.08,z,g);
 for(const x of[-.505,.505])mesh(box(.03,.34,1.22,.01),alu,x,0,0,g,'End plate');for(const z of[-.6,.6])bit(box(1.04,.04,.012,.004),alloy,0,.06,z,g);
 const lid=mesh(box(1.04,.14,1.32,.04),caseM.clone(),0,.24,0,g,n+' lid');lid.material.transparent=true;lids.push(lid);
 g.add(new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(1.08,.54,1.36)),edgeM));
 for(let i=0;i<32;i++){const r=i/8|0,k=i%8,x=-.427+k*.122,z=-.45+r*.3;
  bit(canG,alu,x,0,z,g);const c=mesh(wrapG,M(0x2563a8,{clearcoat:.6}),x,-.018,z,g,u?`Unit ${u+1}, cell ${i+1}: reading not shown`:`Unit 1, cell ${i+1}: ${readings[i]} mV (snapshot S1)`);
  bit(topG,matte,x,.176,z,g);bit(termG,alu,x,.194,z-.07,g);bit(termG,copper,x,.194,z+.07,g);bit(ventG,alloy,x,.184,z,g);
  if(k<7){const b=z+(k%2?.07:-.07),m=x+.061;bit(barG,copper,m,.213,b,g);w.push(m,.22,b,m,.252,z,m,.252,z,.475,.252,z)}else if(r<3)bit(linkG,copper,x,.213,z+.15,g);
  if(!u)cells.push(c)}
 bit(box(.05,.012,1.1,.003),pcb,.475,.25,0,g);for(const z of[-.3,0,.3])bit(box(.03,.012,.07,.003),matte,.475,.262,z,g);
 const wg=new T.BufferGeometry();wg.setAttribute('position',new T.Float32BufferAttribute(w,3));g.add(new T.LineSegments(wg,wireM))}
const bins=new T.Group();S.add(bins);
[['A  vehicles','#34a853'],['B  storage','#0071e3'],['C  recycle','#d93025'],['HOLD','#e08600']].forEach(([t,col],i)=>{const x=-2.85+i*1.9,m=M(col,gloss);
 mesh(box(1.5,.08,1.7,.03),m,x,.05,5,bins,t);for(const d of[-.73,.73])mesh(box(.04,.3,1.7,.015),m,x+d,.2,5,bins,t);mesh(box(1.5,.3,.04,.015),m,x,.2,5.85,bins,t);
 const k=document.createElement('canvas');k.width=384;k.height=96;const q=k.getContext('2d');q.fillStyle=col;q.fillRect(0,0,384,96);q.fillStyle='#fff';q.font='600 50px -apple-system,Inter,sans-serif';q.textAlign='center';q.fillText(t,192,66);
 const tx=new T.CanvasTexture(k);tx.encoding=T.sRGBEncoding;mesh(new T.PlaneGeometry(1.4,.35),new T.MeshBasicMaterial({map:tx,toneMapped:false}),x,.42,5.9,bins).rotation.x=-.6});
// roller conveyor, inspection gate, pulse tester, cell scanner
const rollers=[],rollG=new T.CylinderGeometry(.09,.09,1.3,24).rotateX(PI/2);
for(let i=0;i<23;i++){const r=mesh(rollG,alloy,-3.7+i*.31,.2,3.6,bins);mesh(box(.02,.012,1.2,.003),matte,0,.09,0,r);rollers.push(r)}
for(const z of[2.9,4.3]){mesh(box(7.3,.14,.08,.02),caseM,-.3,.18,z,bins);for(const x of[-3.7,-1.5,.8,3])mesh(box(.08,.18,.08,.02),matte,x,.09,z,bins)}
const gateM=new T.MeshBasicMaterial({color:0x0a84ff,toneMapped:false});
for(const z of[2.8,4.4])mesh(box(.14,1.4,.12,.03),matte,.2,.7,z,bins,'Inspection gate');mesh(box(.24,.16,1.72,.04),matte,.2,1.45,3.6,bins);mesh(box(.06,.02,1.4,.006),gateM,.2,1.36,3.6,bins);
const rig=new T.Group();S.add(rig);
for(const[z,m]of[[-.38,red],[.52,rubber]]){mesh(new T.CylinderGeometry(.01,.01,.16,12),alloy,-3.427,2.3,z,rig,'Test probe');mesh(new T.CylinderGeometry(.035,.035,.2,16),m,-3.427,2.47,z,rig,'Test probe');
 mesh(new T.TubeGeometry(new T.CatmullRomCurve3([new V(-3.427,2.57,z),new V(-3.7,3.05,z),new V(-4.35,2.75,3.6),new V(-4.5,2.3,3.6)]),32,.018,8),m,0,0,0,rig)}
mesh(box(.55,.4,.8,.06),matte,-4.6,2.1,3.6,rig,'Pulse tester');
const scan=new T.Mesh(new T.BoxGeometry(.015,.5,1.34),new T.MeshBasicMaterial({color:0x0a84ff,transparent:true,opacity:.3,depthWrite:false}));S.add(scan);
const st=$('#station'),li=[...st.querySelectorAll('li')],wv=$('#wave').getContext('2d'),vd=$('#verdict');
const says=['Reading Unit 1: 32 cells, 3333 to 3338 mV.','Short current pulse; voltage response is recorded. Illustrative.','The model estimates health. No value is claimed for this module.','Pack spread 88 mV is above the 30 mV limit.','HOLD: inspect or capacity-test before any reuse.'];
function station(s){const on=s>4.5&&s<7.5;st.classList.toggle('on',on);if(!on)return;const n=s<5.4?0:s<5.9?1:s<6.25?2:s<6.6?3:4;li.forEach((e,j)=>e.className=j<n?'done':j==n?'now':'');if(vd.textContent!=says[n])vd.textContent=says[n];
 const end=5*Math.min(1,Math.max(0,(s-5.3)/.6));wv.clearRect(0,0,300,80);wv.strokeStyle=wv.fillStyle='#111';wv.lineWidth=2;wv.beginPath();
 const y=t=>t<1?58:t<3.5?30-14*(1-Math.exp(1-t)):58-12*Math.exp((3.5-t)*1.6);for(let t=0;t<=end;t+=.03)wv.lineTo(t*59+2,y(t));wv.stroke();for(let t=0;t<=end;t+=.25)wv.fillRect(t*59,y(t)-2,4,4)}
document.fonts&&document.fonts.load('800 40px Mukta','साझा').then(()=>redraw.forEach(f=>f()));
// camera per step: azimuth, elevation, distance, target
const K=[[2.42,.13,20,0,1.4,0],[PI,.04,23,0,1.5,0],[2.5,.38,30,0,1.9,0],[.5,.42,20,0,1.1,1.8],[.2,.8,17,0,1,3.2],[0,1.1,6,-3,2,3.6],[.5,.7,7,-3,2,3.6],[0,.72,17,0,.6,4.4],[.72,.13,20,0,1.4,0]];
const ss=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)},mix=T.MathUtils.lerp,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
let s=0,goal=0,az=0,el=0,W,H,drag,last=0,vel=0,ax=0,ey=0;
const tabs=[['EV',1],['Battery',3],['Cells',5],['Grade',7]].map(([t,i])=>{const b=document.createElement('button');b.textContent=t;b.onclick=()=>secs[i].scrollIntoView({behavior:still?'auto':'smooth',block:'start'});$('nav:not(.top)').append(b);return[b,i]});
const tip=$('#tip');
function scroll(){tip.style.display='none';const mid=innerHeight/2,c=secs.map(q=>{const r=q.getBoundingClientRect();return r.top+r.height/2});let i=0;while(i<c.length-2&&c[i+1]<mid)i++;goal=i+Math.min(1,Math.max(0,(mid-c[i])/(c[i+1]-c[i])));tabs.forEach(([b,j])=>b.setAttribute('aria-current',Math.abs(goal-j)<1))}
function size(){W=innerWidth;H=canvas.clientHeight;R.setSize(W,H,false);cam.aspect=W/H;W<=800&&innerHeight>W?cam.setViewOffset(W,H,0,0,W,H):cam.setViewOffset(W,H,-W*.18,0,W,H);scroll()}
addEventListener('scroll',scroll,{passive:true});addEventListener('resize',size);size();
const ray=new T.Raycaster();
function pick(e){ray.setFromCamera({x:e.clientX/W*2-1,y:1-(e.clientY-canvas.offsetTop)/H*2},cam);const h=ray.intersectObjects(picks).find(h=>[].concat(h.object.material)[0].opacity>.3);tip.style.display=h?'block':'none';if(h){tip.textContent=h.object.userData.name;tip.style.left=Math.min(e.clientX+12,W-225)+'px';tip.style.top=e.clientY+14+'px'}}
canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId);pick(e)};
canvas.onpointermove=e=>{if(drag){az-=(e.clientX-drag[0])*.006;el=Math.max(-.3,Math.min(.6,el+(e.clientY-drag[1])*.004));drag=[e.clientX,e.clientY]}else pick(e)};
canvas.onpointerup=canvas.onpointercancel=()=>drag=null;
const lo=new T.Color(0x30d158),hi=new T.Color(0xff9f0a),plain=new T.Color(0x2563a8),tone=new T.Color(),spot=new V(),seg=(p,a,b)=>ss((p-a)/(b-a));
// compile every shader variant behind the loading screen, so nothing stutters mid-scroll
const warm=on=>{shell.forEach(o=>[].concat(o.material).forEach(m=>{m.transparent=on||m.userData.op<.99;m.needsUpdate=true}));R.compile(S,cam)};warm(true);warm(false);
R.setAnimationLoop(t=>{
 const dt=Math.min(.05,(t-last)/1000);last=t;if(still)s=goal;else{vel+=(49*(goal-s)-14*vel)*dt;s=Math.max(0,Math.min(8,s+vel*dt))}
 const ease=1-Math.exp(-14*dt);ax+=(az-ax)*ease;ey+=(el-ey)*ease;
 const back=1-ss(s-7),apart=ss(s-1)*back,out=ss(s-2)*back,split=ss(s-3)*back,focus=ss(s-4)*back,p=ss((s-6.3)/.7),sort=p*back;
 bus.children.forEach((g,i)=>{g.position.fromArray(g.userData.d).multiplyScalar(apart);mirror.children[i].position.copy(g.position)});
 for(const o of shell){let a;for(const m of[].concat(o.material)){a=m.userData.op*(1-out*.93);const tr=a<.99;if(m.transparent!=tr){m.transparent=tr;m.needsUpdate=true}m.opacity=a;m.depthWrite=a>.5}o.castShadow=a>.5}
 contact.material.opacity=1-out;
 units.forEach((g,u)=>{g.position.set((u-2)*mix(mix(.7,1.08,out),1.5,split),mix(.62,1,out),out*3.2);g.scale.setScalar(mix(.64,1,out));
  if(u)g.position.z-=sort*1.8;else{g.position.y+=focus;g.position.z+=focus*.4;
   if(p>0){const a=seg(p,.7,1);spot.set(mix(-3,2.85,seg(p,.25,.7)),mix(2,.55,seg(p,0,.25))+Math.sin(a*PI)*.35-a*.19,mix(3.6,5,a));g.position.lerp(spot,back)}}
  g.visible=s>1.2&&s<7.9;lids[u].position.y=.24+split*.9;lids[u].material.opacity=1-split;lids[u].visible=split<.98});
 edgeM.opacity=out*(1-split);bins.visible=sort>.01;bins.position.y=(ss(sort*5)-1)*1.5;
 rollers.forEach(r=>r.rotation.z=-p*40);gateM.color.set(p>.38&&p<.72?0xff9f0a:0x0a84ff);
 const pulse=ss((s-5.4)*2.5)*(1-ss((s-6.25)*5));rig.visible=pulse>.01;rig.position.y=(1-pulse)*1.2;
 scan.visible=focus>.02&&focus<.98&&s<5.2;scan.position.copy(units[0].position);scan.position.x+=mix(-.54,.54,focus);
 cells.forEach((c,i)=>{const m=c.material;m.color.copy(plain).lerp(tone.copy(lo).lerp(hi,(readings[i]-3333)/5),Math.min(1,Math.max(0,(focus*38-i)/6)));m.emissive.set(0x0a84ff);m.emissiveIntensity=pulse*(still?.2:Math.max(0,Math.sin(t*.005-(i%8)*.7))*.4)});
 station(s);
 const i=Math.min(7,Math.floor(s)),f=ss(s-i),k=K[i].map((v,j)=>mix(v,K[i+1][j],f));
 const a=k[0]+ax,e=Math.max(.03,Math.min(1.45,k[1]+ey)),d=k[2]*Math.max(1,1.25/cam.aspect),tg=new V(k[3],k[4],k[5]);
 cam.position.set(Math.cos(e)*Math.sin(a),Math.sin(e),Math.cos(e)*Math.cos(a)).multiplyScalar(d).add(tg);cam.lookAt(tg);
 R.render(S,cam);
 if(!window.ready3d){window.ready3d=true;dispatchEvent(new Event('ready3d'))}
});
}
