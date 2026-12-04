/* Quzuqai: simulator engine and all simulators */
(()=>{
const D2R=Math.PI/180,TAU=Math.PI*2;
const fmt=(x,d=1)=>Number.isFinite(x)?x.toFixed(d).replace('.',',').replace('-','−'):'—';
const nice=r=>{const e=10**Math.floor(Math.log10(r));const f=r/e;return (f<1.5?1:f<3.5?2:f<7.5?5:10)*e};
const gauss=()=>{let u=0,v=0;while(!u)u=Math.random();while(!v)v=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(TAU*v)};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const label=(c,t,x,y,k,al='left',base='alphabetic',size=14,col)=>{c.font=`${size}px "PT Sans",sans-serif`;c.textAlign=al;c.textBaseline=base;c.lineWidth=4;c.lineJoin='round';c.strokeStyle=k.bg;c.strokeText(t,x,y);c.fillStyle=col||k.ink;c.fillText(t,x,y)};
const arrow=(c,x1,y1,x2,y2,col,w=3)=>{const a=Math.atan2(y2-y1,x2-x1),L=Math.hypot(x2-x1,y2-y1);if(L<2)return;c.strokeStyle=col;c.fillStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2-Math.cos(a)*8,y2-Math.sin(a)*8);c.stroke();c.beginPath();c.moveTo(x2,y2);c.lineTo(x2-Math.cos(a-0.45)*13,y2-Math.sin(a-0.45)*13);c.lineTo(x2-Math.cos(a+0.45)*13,y2-Math.sin(a+0.45)*13);c.closePath();c.fill()};
const disc=(c,x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()};
const SUP={'0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹','-':'⁻'};
const sup=n=>String(n).split('').map(ch=>SUP[ch]||ch).join('');
const gcd=(a,b)=>b?gcd(b,a%b):a;
const FOX='#e8590c';

const DEF={
/* ================= ФИЗИКА ================= */
projectile:{
 lead:'Бастапқы жылдамдық, бұрыш және ауырлық үдеуін өзгертіп, «Ату» батырмасын басыңыз. Алдыңғы траекториялар салыстыру үшін сақталады.',
 params:[{k:'v',l:'Бастапқы жылдамдық v₀',min:5,max:50,step:1,val:22,u:'м/с',d:0},{k:'a',l:'Лақтыру бұрышы α',min:5,max:85,step:1,val:45,u:'°',d:0},{k:'g',l:'Ауырлық үдеуі g',min:1,max:25,step:0.01,val:9.81,u:'м/с²',d:2}],
 btns:[{l:'Ату',f:s=>s.fire()},{l:'Жер',f:s=>s.set('g',9.81)},{l:'Ай',f:s=>s.set('g',1.62)},{l:'Марс',f:s=>s.set('g',3.71)},{l:'Тазалау',f:s=>{s.shots=[]}}],
 reads:[{k:'T',l:'Ұшу уақыты'},{k:'H',l:'Ең үлкен биіктік'},{k:'L',l:'Ұшу қашықтығы'},{k:'n',l:'Атулар саны'}],
 about:`<div><h2>Формулалар</h2><p class="f">T = 2v₀·sin α / g</p><p class="f">H = v₀²·sin²α / 2g</p><p class="f">L = v₀²·sin 2α / g</p><p>Ауа кедергісі ескерілмейді. Көлденең бағытта дене бірқалыпты, тік бағытта бірқалыпты үдемелі қозғалады.</p></div>
 <div><h2>Тапсырмалар</h2><ol><li>Қай бұрышта ұшу қашықтығы ең үлкен болады?</li><li>30° және 60° бұрыштарымен атып көріңіз. Қашықтықтары неге бірдей?</li><li>Жылдамдықты 2 есе арттырсаңыз, қашықтық неше есе өседі?</li><li>Айда дене Жерге қарағанда неше есе алысқа ұшады?</li></ol></div>`,
 init(){this.shots=[];this.fire()},
 flight(p){const r=p.a*D2R;return{T:2*p.v*Math.sin(r)/p.g,H:(p.v*Math.sin(r))**2/(2*p.g),L:p.v**2*Math.sin(2*r)/p.g}},
 fire(){const p={v:this.v.v,a:this.v.a,g:this.v.g,t:0};p.f=this.flight(p);this.shots.push(p);if(this.shots.length>6)this.shots.shift()},
 step(dt){for(const s of this.shots){if(s.t<s.f.T)s.t=Math.min(s.f.T,s.t+dt*Math.max(1,s.f.T/2.5))}},
 draw(c,W,H,k){
  const m={l:52,r:18,t:22,b:38};const cur=this.flight(this.v);
  let X=10,Y=5;for(const f of [...this.shots.map(s=>s.f),cur]){X=Math.max(X,f.L);Y=Math.max(Y,f.H)}
  X*=1.06;Y*=1.18;const sc=Math.min((W-m.l-m.r)/X,(H-m.t-m.b)/Y);const ox=m.l,oy=H-m.b;
  const vx=(W-m.l-m.r)/sc,vy=(H-m.t-m.b)/sc;const st=nice(Math.max(vx,vy)/(W<520?4:7));
  c.lineWidth=1;c.strokeStyle=k.grid;c.beginPath();
  for(let x=st;x<=vx;x+=st){c.moveTo(ox+x*sc,oy);c.lineTo(ox+x*sc,m.t)}
  for(let y=st;y<=vy;y+=st){c.moveTo(ox,oy-y*sc);c.lineTo(W-m.r,oy-y*sc)}c.stroke();
  c.fillStyle=k.mute;c.font='13px "PT Sans",sans-serif';c.textAlign='center';c.textBaseline='top';
  for(let x=0;x<=vx;x+=st)c.fillText(+x.toFixed(2)+'',ox+x*sc,oy+8);
  c.textAlign='right';c.textBaseline='middle';for(let y=st;y<=vy;y+=st)c.fillText(+y.toFixed(2)+'',ox-8,oy-y*sc);
  c.textAlign='left';c.textBaseline='top';c.fillText('y, м',ox+6,4);c.textAlign='right';c.textBaseline='bottom';c.fillText('x, м',W-m.r,oy-4);
  c.strokeStyle=k.ink;c.lineWidth=2;c.beginPath();c.moveTo(ox,oy);c.lineTo(W-m.r,oy);c.moveTo(ox,oy);c.lineTo(ox,m.t);c.stroke();
  const path=(p,tEnd)=>{const r=p.a*D2R;c.beginPath();const n=80;for(let i=0;i<=n;i++){const t=tEnd*i/n;const x=p.v*Math.cos(r)*t,y=p.v*Math.sin(r)*t-p.g*t*t/2;i?c.lineTo(ox+x*sc,oy-y*sc):c.moveTo(ox+x*sc,oy-y*sc)}c.stroke()};
  c.setLineDash([6,6]);c.strokeStyle=k.mute;c.lineWidth=1.5;path(this.v,cur.T);c.setLineDash([]);
  this.shots.forEach((s,i)=>{const last=i===this.shots.length-1;c.globalAlpha=last?1:0.35+0.1*i;c.strokeStyle=k.acc;c.lineWidth=last?3:2;path(s,s.t);
   const r=s.a*D2R,x=s.v*Math.cos(r)*s.t,y=s.v*Math.sin(r)*s.t-s.g*s.t*s.t/2;disc(c,ox+x*sc,oy-y*sc,last?7:5,k.acc);
   if(last&&s.t>=s.f.T){c.globalAlpha=1;label(c,fmt(s.f.L,1)+' м',ox+x*sc,oy-12,k,x*sc>W-m.l-90?'right':'center')}});
  c.globalAlpha=1;
  const r=this.v.a*D2R;c.save();c.translate(ox,oy);c.rotate(-r);c.fillStyle=k.ink;c.fillRect(-4,-7,38,14);c.restore();
  c.fillStyle=k.ink;c.beginPath();c.arc(ox,oy,11,Math.PI,0);c.fill();
 },
 read(){const f=this.flight(this.v);return{T:fmt(f.T,2)+' с',H:fmt(f.H,1)+' м',L:fmt(f.L,1)+' м',n:this.shots.length+''}}
},
pendulum:{
 lead:'Жіптің ұзындығы, бастапқы бұрыш және үйкеліс тербеліске қалай әсер етеді? Төмендегі график бұрыштың уақытқа тәуелділігін көрсетеді.',
 params:[{k:'L',l:'Жіп ұзындығы L',min:0.2,max:3,step:0.05,val:1.5,u:'м',d:2},{k:'th',l:'Бастапқы бұрыш',min:5,max:80,step:1,val:30,u:'°',d:0},{k:'g',l:'Ауырлық үдеуі g',min:1,max:25,step:0.01,val:9.81,u:'м/с²',d:2},{k:'b',l:'Үйкеліс (өшу)',min:0,max:0.5,step:0.01,val:0.05,u:'1/с',d:2}],
 btns:[{l:'Қайта бастау',f:s=>s.reset()},{l:'Кідірту / жалғастыру',f:s=>{s.paused=!s.paused}}],
 reads:[{k:'T',l:'Период (кіші бұрыш)'},{k:'th',l:'Қазіргі бұрыш'},{k:'v',l:'Жылдамдық'},{k:'n',l:'Толық тербеліс'}],
 about:`<div><h2>Формулалар</h2><p class="f">T = 2π·√(L / g)</p><p class="f">ν = 1 / T</p><p>Кіші бұрыштарда (шамамен 15°-қа дейін) период амплитудаға да, жүктің массасына да тәуелді емес. Үлкен бұрыштарда нақты период сәл ұзарады.</p></div>
 <div><h2>Тапсырмалар</h2><ol><li>Ұзындықты 4 есе арттырыңыз. Период қалай өзгерді?</li><li>Үйкелісті 0-ге қойыңыз. Тербеліс қашан тоқтайды?</li><li>Айдағы (g = 1,62) маятниктің периодын есептеп, симулятормен тексеріңіз.</li><li>10 толық тербеліс уақытын өлшеп, периодты табыңыз.</li></ol></div>`,
 init(){this.paused=false;this.reset()},
 reset(){this.th=this.v.th*D2R;this.w=0;this.t=0;this.hist=[];this.cross=0},
 onParam(k){if(k==='L'||k==='th')this.reset()},
 step(dt){if(this.paused)return;const n=20,h=dt/n,{L,g,b}=this.v;for(let i=0;i<n;i++){const prev=this.th;this.w+=(-(g/L)*Math.sin(this.th)-b*this.w)*h;this.th+=this.w*h;this.t+=h;if(prev*this.th<0)this.cross++}
  this.hist.push([this.t,this.th]);while(this.hist.length&&this.hist[0][0]<this.t-10)this.hist.shift()},
 draw(c,W,H,k){
  const h1=H*0.6,px=W/2,py=24,sc=(h1-py-26)/3;const L=this.v.L*sc;
  c.strokeStyle=k.ink;c.lineWidth=3;c.beginPath();c.moveTo(px-70,py);c.lineTo(px+70,py);c.stroke();
  c.lineWidth=1.5;c.beginPath();for(let x=-66;x<70;x+=10){c.moveTo(px+x,py);c.lineTo(px+x+8,py-8)}c.stroke();
  c.setLineDash([4,6]);c.strokeStyle=k.mute;c.lineWidth=1;c.beginPath();c.moveTo(px,py);c.lineTo(px,py+L+20);c.stroke();
  const a0=this.v.th*D2R;c.beginPath();c.arc(px,py,L,Math.PI/2-a0,Math.PI/2+a0);c.stroke();c.setLineDash([]);
  const bx=px+L*Math.sin(this.th),by=py+L*Math.cos(this.th);
  c.strokeStyle=k.ink;c.lineWidth=2;c.beginPath();c.moveTo(px,py);c.lineTo(bx,by);c.stroke();
  disc(c,px,py,5,k.ink);disc(c,bx,by,16,k.acc);disc(c,bx-5,by-5,5,'rgba(255,255,255,.45)');
  label(c,'L = '+fmt(this.v.L,2)+' м',px+10,py+L*0.45,k);
  const gx=48,gy=h1+20,gw=W-gx-16,gh=H-gy-30,mid=gy+gh/2,amp=Math.max(this.v.th,5)*D2R;
  c.strokeStyle=k.line;c.lineWidth=1;c.strokeRect(gx,gy,gw,gh);c.strokeStyle=k.grid;c.beginPath();c.moveTo(gx,mid);c.lineTo(gx+gw,mid);c.stroke();
  c.fillStyle=k.mute;c.font='13px "PT Sans",sans-serif';c.textAlign='right';c.textBaseline='middle';c.fillText('+'+this.v.th+'°',gx-6,gy+6);c.fillText('0',gx-6,mid);c.fillText('−'+this.v.th+'°',gx-6,gy+gh-6);
  c.textAlign='left';c.textBaseline='top';c.fillText('θ(t), соңғы 10 с',gx+8,gy+gh+6);
  c.strokeStyle=k.acc;c.lineWidth=2.5;c.beginPath();const t0=this.t-10;
  this.hist.forEach(([t,th],i)=>{const x=gx+(t-t0)/10*gw,y=mid-th/amp*(gh/2-6);i?c.lineTo(x,y):c.moveTo(x,y)});c.stroke();
  if(this.paused)label(c,'Кідіртілді',W-16,20,k,'right');
 },
 read(){const{L,g}=this.v;return{T:fmt(TAU*Math.sqrt(L/g),2)+' с',th:fmt(this.th/D2R,1)+'°',v:fmt(Math.abs(this.w)*L,2)+' м/с',n:Math.floor(this.cross/2)+''}}
},
ohm:{
 lead:'Ток көзінің кернеуі мен резистордың кедергісін өзгертіңіз. Электрондардың жылдамдығы, амперметр көрсеткіші және шамның жарықтығы бірден өзгереді.',
 params:[{k:'U',l:'Кернеу U',min:1.5,max:24,step:0.5,val:6,u:'В',d:1},{k:'R',l:'Кедергі R',min:2,max:100,step:1,val:12,u:'Ом',d:0}],
 btns:[{l:'Батарейка 4,5 В',f:s=>s.set('U',4.5)},{l:'Аккумулятор 12 В',f:s=>s.set('U',12)},{l:'R екі есе',f:s=>s.set('R',s.v.R*2)}],
 reads:[{k:'I',l:'Ток күші I'},{k:'P',l:'Қуат P'},{k:'Q',l:'1 минуттағы жылу'},{k:'G',l:'Өткізгіштік 1/R'}],
 about:`<div><h2>Формулалар</h2><p class="f">I = U / R</p><p class="f">P = U·I = I²·R</p><p class="f">Q = I²·R·t</p><p>Ом заңы: тізбек бөлігіндегі ток күші кернеуге тура, кедергіге кері пропорционал. Шамның жарықтығы бөлінетін қуатқа байланысты.</p></div>
 <div><h2>Тапсырмалар</h2><ol><li>Кернеуді 2 есе арттырыңыз. Ток күші қалай өзгерді?</li><li>Кедергіні 2 есе арттырсаңыз, қуат неше есе азаяды?</li><li>12 В кернеуде 2 А ток алу үшін кедергі қандай болуы керек?</li><li>Неліктен электрондар баяу қозғалса да шам бірден жанады?</li></ol></div>`,
 init(){this.ph=0},
 step(dt){const I=this.v.U/this.v.R;this.ph=(this.ph+dt*Math.min(0.5,I*0.06+0.005))%1},
 draw(c,W,H,k){const x0=Math.max(70,W*0.14),y0=H*0.18,w=W-2*x0,h=H*0.62,by=y0+h/2,P=2*(w+h),I=this.v.U/this.v.R,Pw=this.v.U*I;
  c.strokeStyle=k.ink;c.lineWidth=3;c.strokeRect(x0,y0,w,h);
  const pt=d=>{d=((d%P)+P)%P;if(d<w)return[x0+d,y0];d-=w;if(d<h)return[x0+w,y0+d];d-=h;if(d<w)return[x0+w-d,y0+h];d-=w;return[x0,y0+h-d]};
  for(let i=0;i<36;i++){const[x,y]=pt((i/36-this.ph)*P);disc(c,x,y,3.5,'#1c7ed6')}
  /* battery */
  c.fillStyle=k.bg;c.fillRect(x0-22,by-16,44,32);c.strokeStyle=k.ink;c.lineWidth=3;c.beginPath();c.moveTo(x0-22,by-8);c.lineTo(x0+22,by-8);c.stroke();c.lineWidth=7;c.beginPath();c.moveTo(x0-11,by+8);c.lineTo(x0+11,by+8);c.stroke();
  label(c,'+',x0+28,by-10,k);label(c,'−',x0+28,by+16,k);label(c,'U = '+fmt(this.v.U,1)+' В',x0-30,by+4,k,'right','middle');
  /* resistor */
  const rw=Math.min(120,w*0.3);c.fillStyle=k.bg;c.fillRect(x0+w/2-rw/2,y0-14,rw,28);c.strokeStyle=k.ink;c.lineWidth=3;c.strokeRect(x0+w/2-rw/2,y0-14,rw,28);
  label(c,'R = '+fmt(this.v.R,0)+' Ом',x0+w/2,y0-24,k,'center');
  /* bulb */
  const bx=x0+w,b=clamp(Pw/24,0,1);const gr=c.createRadialGradient(bx,by,4,bx,by,30+90*b);gr.addColorStop(0,`rgba(255,212,59,${0.2+0.8*b})`);gr.addColorStop(1,'rgba(255,212,59,0)');c.fillStyle=gr;c.beginPath();c.arc(bx,by,30+90*b,0,TAU);c.fill();
  disc(c,bx,by,24,`rgb(255,${Math.round(240-60*(1-b))},${Math.round(150-130*b)})`);c.strokeStyle=k.ink;c.lineWidth=3;c.beginPath();c.arc(bx,by,24,0,TAU);c.stroke();
  c.lineWidth=2;c.beginPath();c.moveTo(bx-10,by+4);for(let i=0;i<5;i++)c.lineTo(bx-10+i*5+2.5,by+(i%2?4:-6));c.lineTo(bx+10,by+4);c.stroke();
  label(c,'P = '+fmt(Pw,1)+' Вт',bx-34,by+44,k,'right');
  /* ammeter */
  const ax=x0+w/2,ay=y0+h;disc(c,ax,ay,26,k.bg);c.strokeStyle=k.ink;c.lineWidth=3;c.beginPath();c.arc(ax,ay,26,0,TAU);c.stroke();
  c.font='700 20px Rubik,sans-serif';c.fillStyle=k.ink;c.textAlign='center';c.textBaseline='middle';c.fillText('A',ax,ay+1);
  label(c,'I = '+fmt(I,2)+' А',ax,ay+46,k,'center','alphabetic',16);
  label(c,'Көк нүктелер: электрондар',16,H-14,k,'left','alphabetic',13,k.mute);
 },
 read(){const I=this.v.U/this.v.R,P=this.v.U*I;return{I:fmt(I,2)+' А',P:fmt(P,1)+' Вт',Q:fmt(P*60,0)+' Дж',G:fmt(1/this.v.R,3)+' См'}}
},
lens:{
 lead:'Затты линзаға жақындатып, алыстатып көріңіз. Сәулелер жолы кескіннің қайда пайда болатынын және оның түрін көрсетеді.',
 params:[{k:'F',l:'Фокус аралығы F',min:2,max:6,step:0.5,val:3,u:'см',d:1},{k:'d',l:'Заттың линзадан қашықтығы d',min:0.5,max:15,step:0.5,val:7,u:'см',d:1},{k:'h',l:'Заттың биіктігі h',min:1,max:3,step:0.5,val:2,u:'см',d:1}],
 btns:[{l:'d > 2F',f:s=>s.set('d',s.v.F*2.6)},{l:'d = 2F',f:s=>s.set('d',s.v.F*2)},{l:'F < d < 2F',f:s=>s.set('d',s.v.F*1.5)},{l:'d < F (лупа)',f:s=>s.set('d',s.v.F*0.5)}],
 reads:[{k:'f',l:'Кескін қашықтығы f'},{k:'G',l:'Ұлғайту Γ'},{k:'D',l:'Оптикалық күш D'},{k:'t',l:'Кескін түрі'}],
 about:`<div><h2>Формулалар</h2><p class="f">1/F = 1/d + 1/f</p><p class="f">Γ = H / h = f / d</p><p class="f">D = 1 / F (дптр, F метрмен)</p><p>Сары сәуле оптикалық оське параллель түсіп, сынғаннан кейін фокус арқылы өтеді. Жасыл сәуле линзаның оптикалық центрі арқылы сынбай өтеді.</p></div>
 <div><h2>Тапсырмалар</h2><ol><li>Қай жағдайда кескін заттың өзімен бірдей болады?</li><li>Фотоаппаратта зат линзадан қандай қашықтықта тұрады?</li><li>d &lt; F болғанда кескін неге жалған (ойша) болады?</li><li>Зат фокуста тұрғанда кескін неге пайда болмайды?</li></ol></div>`,
 init(){},
 img(){const{F,d,h}=this.v;if(Math.abs(d-F)<1e-6)return null;const f=d*F/(d-F);return{f,H:-h*f/d}},
 draw(c,W,H,k){const{F,d,h}=this.v,s=Math.min((W-20)/32,(H-40)/12),cx=W/2,cy=H/2,X=u=>cx+u*s,Y=u=>cy-u*s,im=this.img();
  c.strokeStyle=k.mute;c.lineWidth=1;c.beginPath();c.moveTo(0,cy);c.lineTo(W,cy);c.stroke();
  c.fillStyle=k.acc;c.globalAlpha=.18;c.beginPath();c.ellipse(cx,cy,10,5.6*s,0,0,TAU);c.fill();c.globalAlpha=1;c.strokeStyle=k.acc;c.lineWidth=2;c.stroke();
  arrow(c,cx,cy,cx,cy-5.8*s,k.acc,2);arrow(c,cx,cy,cx,cy+5.8*s,k.acc,2);
  for(const m of[-2,-1,1,2]){const x=X(m*F);disc(c,x,cy,4,k.ink);label(c,(Math.abs(m)===2?'2F':'F'),x,cy+20,k,'center')}
  arrow(c,X(-d),cy,X(-d),Y(h),k.ink,4);
  const R1='#f59f00',R2='#2f9e44';c.lineWidth=2;
  c.strokeStyle=R1;c.beginPath();c.moveTo(X(-d),Y(h));c.lineTo(X(0),Y(h));c.lineTo(X(17),Y(h-h/F*17));c.stroke();
  c.strokeStyle=R2;c.beginPath();c.moveTo(X(-d),Y(h));c.lineTo(X(17),Y(-h/d*17));c.stroke();
  if(im&&Math.abs(im.f)<40){if(im.f<0){c.setLineDash([5,5]);c.strokeStyle=R1;c.beginPath();c.moveTo(X(0),Y(h));c.lineTo(X(im.f),Y(im.H));c.stroke();c.strokeStyle=R2;c.beginPath();c.moveTo(X(-d),Y(h));c.lineTo(X(im.f),Y(im.H));c.stroke();c.setLineDash([])}
   if(im.f<0)c.setLineDash([6,4]);arrow(c,X(im.f),cy,X(im.f),Y(im.H),k.acc,4);c.setLineDash([]);
   label(c,im.f<0?'жалған кескін':'кескін',X(im.f),im.H>0?Y(im.H)-10:Y(im.H)+20,k,'center')}
  else label(c,'Кескін жоқ: сәулелер параллель кетеді',W/2,26,k,'center');
  label(c,'зат',X(-d),Y(h)-10,k,'center');
 },
 read(){const im=this.img(),{d}=this.v;let t='Кескін жоқ';if(im&&Math.abs(im.f)<1e4){const G=Math.abs(im.H/this.v.h);t=(im.f>0?'Нақты, төңкерілген':'Жалған, тура')+', '+(Math.abs(G-1)<0.02?'тең':G>1?'үлкейтілген':'кішірейтілген')}
  return{f:im?fmt(im.f,1)+' см':'∞',G:im?fmt(Math.abs(im.H/this.v.h),2):'—',D:fmt(100/this.v.F,1)+' дптр',t}}
},
wave:{
 lead:'Көлденең толқын: бөлшектер жоғары-төмен тербеледі, ал толқын оңға қарай жүреді. Қызыл нүктеге назар аударыңыз, ол алға жылжымайды.',
 params:[{k:'A',l:'Амплитуда A',min:0.5,max:3,step:0.1,val:2,u:'см',d:1},{k:'f',l:'Жиілік ν',min:0.2,max:2,step:0.1,val:0.5,u:'Гц',d:1},{k:'v',l:'Таралу жылдамдығы v',min:1,max:8,step:0.5,val:4,u:'м/с',d:1}],
 btns:[{l:'Кідірту / жалғастыру',f:s=>{s.paused=!s.paused}}],
 reads:[{k:'L',l:'Толқын ұзындығы λ'},{k:'T',l:'Период T'},{k:'y',l:'Қызыл нүкте ығысуы'},{k:'n',l:'Экрандағы толқындар'}],
 about:`<div><h2>Формулалар</h2><p class="f">λ = v / ν = v·T</p><p class="f">T = 1 / ν</p><p class="f">y = A·sin 2π(νt − x/λ)</p><p>Толқын энергияны тасымалдайды, бірақ заттың бөлшектерін алып кетпейді. Әр бөлшек өз орнында тербеледі.</p></div>
 <div><h2>Тапсырмалар</h2><ol><li>Жиілікті 2 есе арттырыңыз. Толқын ұзындығы қалай өзгерді?</li><li>Амплитуда толқын ұзындығына әсер ете ме?</li><li>v = 4 м/с, ν = 0,5 Гц болса, λ неге тең? Экраннан тексеріңіз.</li><li>Дыбыс толқыны көлденең бе, әлде бойлық па?</li></ol></div>`,
 init(){this.t=0;this.paused=false},
 step(dt){if(!this.paused)this.t+=dt},
 draw(c,W,H,k){const{A,f,v}=this.v,L=v/f,m=30,sx=(W-2*m)/20,sy=H*0.32/3,cy=H*0.5,Y=x=>A*Math.sin(TAU*(f*this.t-x/L));
  c.strokeStyle=k.grid;c.lineWidth=1;c.beginPath();for(let x=0;x<=20;x+=2){c.moveTo(m+x*sx,cy-3.4*sy);c.lineTo(m+x*sx,cy+3.4*sy)}c.stroke();
  c.strokeStyle=k.mute;c.beginPath();c.moveTo(m,cy);c.lineTo(W-m,cy);c.stroke();
  c.fillStyle=k.mute;c.font='13px "PT Sans",sans-serif';c.textAlign='center';c.textBaseline='top';for(let x=0;x<=20;x+=W<520?5:2)c.fillText(x+' м',m+x*sx,cy+3.4*sy+6);
  c.strokeStyle=k.acc;c.lineWidth=3;c.beginPath();for(let i=0;i<=300;i++){const x=20*i/300;i?c.lineTo(m+x*sx,cy-Y(x)*sy):c.moveTo(m+x*sx,cy-Y(x)*sy)}c.stroke();
  for(let x=0;x<=20;x+=0.5)disc(c,m+x*sx,cy-Y(x)*sy,3,k.ink);
  const rx=m+5*sx,ry=cy-Y(5)*sy;c.setLineDash([3,4]);c.strokeStyle='#e03131';c.lineWidth=1.5;c.beginPath();c.moveTo(rx,cy-A*sy);c.lineTo(rx,cy+A*sy);c.stroke();c.setLineDash([]);disc(c,rx,ry,8,'#e03131');
  if(L<19){let mm=Math.ceil(f*this.t-0.25-(20-L)/L);let xc=L*(f*this.t-0.25-mm);while(xc<0.5)xc+=L;while(xc>20-L)xc-=L;
   if(xc>=0){const y0=cy-A*sy-22;c.strokeStyle=k.ink;c.lineWidth=1.5;c.beginPath();c.moveTo(m+xc*sx,y0+8);c.lineTo(m+xc*sx,y0);c.lineTo(m+(xc+L)*sx,y0);c.lineTo(m+(xc+L)*sx,y0+8);c.stroke();label(c,'λ = '+fmt(L,1)+' м',m+(xc+L/2)*sx,y0-6,k,'center')}}
  arrow(c,W-m-80,H-24,W-m,H-24,k.mute,2);label(c,'толқын бағыты',W-m-88,H-19,k,'right','alphabetic',13,k.mute);
 },
 read(){const{A,f,v}=this.v,L=v/f;return{L:fmt(L,1)+' м',T:fmt(1/f,1)+' с',y:fmt(A*Math.sin(TAU*(f*this.t-5/L)),2)+' см',n:fmt(20/L,1)}}
},
archimedes:{
 lead:'Денені сұйыққа батырыңыз. Дененің тығыздығы сұйықтың тығыздығынан аз болса, ол қалқып шығады. Көп болса, түбіне батады.',
 params:[{k:'rb',l:'Дененің тығыздығы ρ',min:100,max:3000,step:50,val:600,u:'кг/м³',d:0},{k:'liq',l:'Сұйық',min:0,max:3,step:1,val:0,opts:['Су, 1000 кг/м³','Теңіз суы, 1030 кг/м³','Керосин, 800 кг/м³','Сынап, 13600 кг/м³']},{k:'V',l:'Дене көлемі V',min:1,max:10,step:0.5,val:4,u:'л',d:1}],
 btns:[{l:'Қайта тастау',f:s=>{s.y=null}},{l:'Ағаш (600)',f:s=>s.set('rb',600)},{l:'Мұз (900)',f:s=>s.set('rb',900)},{l:'Алюминий (2700)',f:s=>s.set('rb',2700)}],
 reads:[{k:'m',l:'Масса m'},{k:'mg',l:'Ауырлық күші mg'},{k:'FA',l:'Архимед күші (қазір)'},{k:'st',l:'Күйі'}],
 about:`<div><h2>Формулалар</h2><p class="f">F_A = ρ_с · g · V_б</p><p class="f">m = ρ · V</p><p class="f">Жүзу шарты: ρ_дене &lt; ρ_сұйық</p><p>V_б — дененің сұйыққа батқан бөлігінің көлемі. Қалқып тұрған дене үшін F_A = mg, ал батқан бөлігінің үлесі ρ_дене / ρ_сұйық тең.</p></div>
 <div><h2>Тапсырмалар</h2><ol><li>Мұздың қанша бөлігі суға батады? Айсбергтер неге қауіпті?</li><li>Неліктен теңіз суында жүзу оңайырақ?</li><li>Болат (7800 кг/м³) сынапта бата ма?</li><li>Ағаш керосинде қалай жүзеді, суда ше? Салыстырыңыз.</li></ol></div>`,
 LIQ:[[1000,'rgba(77,171,247,.45)'],[1030,'rgba(25,113,194,.45)'],[800,'rgba(252,196,25,.35)'],[13600,'rgba(173,181,189,.85)']],
 init(){this.y=null},
 geo(W,H){const tx=W*0.2,tw=W*0.6,top=H*0.1,bot=H-34,surf=top+(bot-top)*0.34,side=Math.min(tw*0.36,(bot-surf)*0.6,34+Math.cbrt(this.v.V)*30);return{tx,tw,top,bot,surf,side}},
 target(g){const rl=this.LIQ[this.v.liq][0],fr=this.v.rb/rl;if(Math.abs(fr-1)<0.01)return g.surf+30;return fr<1?g.surf-(1-fr)*g.side:g.bot-g.side},
 step(dt){if(this.G&&this.y!=null)this.y+=(this.target(this.G)-this.y)*Math.min(1,dt*2.2)},
 sub(){const g=this.G;if(!g||this.y==null)return 0;return clamp((this.y+g.side-g.surf)/g.side,0,1)},
 draw(c,W,H,k){const g=this.G=this.geo(W,H);if(this.y==null)this.y=g.top-g.side*0.2;
  const[rl,col]=this.LIQ[this.v.liq];c.fillStyle=col;c.fillRect(g.tx,g.surf,g.tw,g.bot-g.surf);
  c.strokeStyle=k.ink;c.lineWidth=4;c.beginPath();c.moveTo(g.tx,g.top);c.lineTo(g.tx,g.bot);c.lineTo(g.tx+g.tw,g.bot);c.lineTo(g.tx+g.tw,g.top);c.stroke();
  const bx=g.tx+g.tw/2-g.side/2,L=clamp(70-this.v.rb/60,25,65);c.fillStyle=`hsl(28 45% ${L}%)`;c.fillRect(bx,this.y,g.side,g.side);c.strokeStyle=k.ink;c.lineWidth=2;c.strokeRect(bx,this.y,g.side,g.side);
  c.fillStyle=col;c.fillRect(bx,Math.max(this.y,g.surf),g.side,Math.max(0,this.y+g.side-Math.max(this.y,g.surf)));
  const V=this.v.V/1000,mg=this.v.rb*V*9.81,FAmax=rl*V*9.81,FA=FAmax*this.sub(),ref=Math.max(mg,FAmax),cx=bx+g.side/2,cy=this.y+g.side/2,len=f=>Math.max(6,95*f/ref);
  arrow(c,cx+10,cy,cx+10,cy+len(mg),'#e03131',4);label(c,'mg = '+fmt(mg,1)+' Н',cx+20,cy+len(mg),k,'left','middle');
  if(FA>0.01){arrow(c,cx-10,cy,cx-10,cy-len(FA),'#1c7ed6',4);label(c,'F_A = '+fmt(FA,1)+' Н',cx-20,cy-len(FA),k,'right','middle')}
  label(c,this.LIQ[this.v.liq]&&['Су','Теңіз суы','Керосин','Сынап'][this.v.liq],g.tx+10,g.bot-10,k);
 },
 read(){const rl=this.LIQ[this.v.liq][0],V=this.v.V/1000,fr=this.v.rb/rl;return{m:fmt(this.v.rb*V,2)+' кг',mg:fmt(this.v.rb*V*9.81,1)+' Н',FA:fmt(rl*V*9.81*this.sub(),1)+' Н',st:Math.abs(fr-1)<0.01?'Сұйық ішінде қалқиды':fr<1?'Жүзеді ('+fmt(fr*100,0)+'% батқан)':'Батады'}}
},
/* ================= ХИМИЯ ================= */
atom:{
 lead:'Протондар, нейтрондар және электрондар санын өзгертіп, атом немесе ион құрастырыңыз. Протондар саны химиялық элементті анықтайды.',
 params:[{k:'p',l:'Протондар p⁺',min:1,max:20,step:1,val:6,u:'',d:0},{k:'n',l:'Нейтрондар n⁰',min:0,max:24,step:1,val:6,u:'',d:0},{k:'e',l:'Электрондар e⁻',min:0,max:22,step:1,val:6,u:'',d:0}],
 btns:[{l:'Бейтарап атом',f:s=>{s.set('e',s.v.p);s.set('n',s.EL[s.v.p-1][3])}},{l:'Көміртек',f:s=>s.setAll({p:6,n:6,e:6})},{l:'Натрий ионы Na⁺',f:s=>s.setAll({p:11,n:12,e:10})},{l:'Хлор ионы Cl⁻',f:s=>s.setAll({p:17,n:18,e:18})}],
 reads:[{k:'el',l:'Элемент'},{k:'A',l:'Массалық сан A'},{k:'q',l:'Заряд'},{k:'iso',l:'Изотоп'}],
 about:`<div><h2>Атом құрылысы</h2><p class="f">A = Z + N</p><p class="f">Заряд = p⁺ − e⁻</p><p>Z — протондар саны (реттік нөмір), N — нейтрондар саны. Электрондар қабаттарға орналасады: бірінші қабатта ең көбі 2, екіншіде 8, үшіншіде (алғашқы 20 элементте) 8 электрон.</p></div>
 <div><h2>Тапсырмалар</h2><ol><li>Оттек атомын құрастырыңыз. Сыртқы қабатта неше электрон бар?</li><li>Көміртек-12 мен көміртек-14 изотоптарының айырмашылығы неде?</li><li>Натрий неге бір электронын оңай береді?</li><li>Неон атомының сыртқы қабаты неге толық?</li></ol></div>`,
 EL:[['Сутек','H',1,0],['Гелий','He',4,2],['Литий','Li',7,4],['Бериллий','Be',9,5],['Бор','B',11,6],['Көміртек','C',12,6],['Азот','N',14,7],['Оттек','O',16,8],['Фтор','F',19,10],['Неон','Ne',20,10],['Натрий','Na',23,12],['Магний','Mg',24,12],['Алюминий','Al',27,14],['Кремний','Si',28,14],['Фосфор','P',31,16],['Күкірт','S',32,16],['Хлор','Cl',35,18],['Аргон','Ar',40,22],['Калий','K',39,20],['Кальций','Ca',40,20]],
 init(){this.t=0},
 step(dt){this.t+=dt},
 shells(){let e=this.v.e;const out=[];for(const cap of[2,8,8,8]){const x=Math.min(cap,e);if(x>0)out.push(x);e-=x}return out},
 draw(c,W,H,k){const wide=W>=560,cx=wide?W*0.42:W/2,cy=wide?H/2:H*0.56,N=this.v.p+this.v.n,Rmax=Math.min(wide?W*0.38:W/2-10,cy-12,H-cy-12);
  const rn=Math.max(10,4.2*Math.sqrt(N)+6);
  const sh=this.shells(),sp=(Rmax-rn-16)/4;
  sh.forEach((cnt,i)=>{const r=rn+16+sp*(i+0.7);c.strokeStyle=k.line;c.lineWidth=1.5;c.beginPath();c.arc(cx,cy,r,0,TAU);c.stroke();
   for(let j=0;j<cnt;j++){const a=this.t*(0.9/(i+1))+j*TAU/cnt;disc(c,cx+r*Math.cos(a),cy+r*Math.sin(a),6,'#1c7ed6')}});
  let placed=0;for(let i=0;i<N;i++){const r=4.2*Math.sqrt(i),a=i*2.4;const isP=placed<this.v.p*(i+1)/N;if(isP)placed++;disc(c,cx+r*Math.cos(a),cy+r*Math.sin(a),5.5,isP?'#e03131':'#868e96')}
  const el=this.EL[this.v.p-1],tw=wide?128:96,th=wide?140:106,tx=W-tw-14,ty=14;
  c.fillStyle=k.bg;c.strokeStyle=k.acc;c.lineWidth=3;c.beginPath();c.roundRect(tx,ty,tw,th,12);c.fill();c.stroke();
  c.fillStyle=k.ink;c.textAlign='left';c.textBaseline='top';c.font=`500 ${wide?16:13}px Rubik,sans-serif`;c.fillText(this.v.p,tx+10,ty+8);c.textAlign='right';c.fillText(this.v.p+this.v.n,tx+tw-10,ty+8);
  c.textAlign='center';c.font=`700 ${wide?50:38}px Rubik,sans-serif`;c.fillText(el[1],tx+tw/2,ty+th*0.24);c.font=`${wide?15:13}px "PT Sans",sans-serif`;c.fillText(el[0],tx+tw/2,ty+th-24);
  const q=this.v.p-this.v.e;if(q)label(c,(q>0?'+':'−')+(Math.abs(q)>1?Math.abs(q):''),tx-6,ty+16,k,'right','middle',22);
  label(c,'● протон   ● нейтрон   ● электрон',14,H-14,k,'left','alphabetic',13,k.mute);
  c.font='13px "PT Sans",sans-serif';const w1=c.measureText('● протон   ').width,w2=c.measureText('● нейтрон   ').width;disc(c,18,H-18,5,'#e03131');disc(c,18+w1,H-18,5,'#868e96');disc(c,18+w1+w2,H-18,5,'#1c7ed6');
 },
 read(){const el=this.EL[this.v.p-1],q=this.v.p-this.v.e,A=this.v.p+this.v.n;return{el:el[0]+' ('+el[1]+')',A:A+'',q:q===0?'0, бейтарап':(q>0?'+'+q+', катион':'−'+(-q)+', анион'),iso:(this.v.n===el[3]?'Кең тараған: ':'Сирек немесе тұрақсыз: ')+sup(A)+el[1]}}
},
gas:{
 lead:'Ыдыстағы бөлшектер саны, температура және көлем газдың қысымын қалай өзгертеді? Бөлшектердің түсі жылдамдығын білдіреді: көк баяу, қызыл жылдам.',
 params:[{k:'N',l:'Бөлшектер саны',min:10,max:300,step:10,val:120,u:'',d:0},{k:'T',l:'Температура T',min:100,max:800,step:10,val:300,u:'K',d:0},{k:'V',l:'Көлем V (поршень)',min:5,max:20,step:0.5,val:12,u:'л',d:1}],
 btns:[{l:'Қыздыру +50 K',f:s=>s.set('T',s.v.T+50)},{l:'Салқындату −50 K',f:s=>s.set('T',s.v.T-50)},{l:'Сығу −2 л',f:s=>s.set('V',s.v.V-2)}],
 reads:[{k:'n',l:'Зат мөлшері n'},{k:'P',l:'Қысым P'},{k:'u',l:'Орташа жылдамдық (N₂)'},{k:'r',l:'PV / T'}],
 about:`<div><h2>Формулалар</h2><p class="f">P·V = n·R·T</p><p class="f">R = 8,314 Дж/(моль·К)</p><p class="f">v = √(3RT / M)</p><p>Әр нүкте 0,01 моль газды бейнелейді. Жылдамдық азот (M = 0,028 кг/моль) үшін есептелген. PV/T шамасы n өзгермесе тұрақты қалады.</p></div>
 <div><h2>Тапсырмалар</h2><ol><li>Температураны тұрақты ұстап, көлемді 2 есе азайтыңыз (Бойль–Мариотт заңы).</li><li>Көлемді тұрақты ұстап, газды қыздырыңыз. Қысым қалай өзгереді (Шарль заңы)?</li><li>Бөлшектер санын 2 есе арттырсаңыз не болады?</li><li>Неліктен қыздырғанда бөлшектер қызарады?</li></ol></div>`,
 init(){this.p=[];this.T0=this.v.T;this.sync()},
 sig(){return 0.22*Math.sqrt(this.v.T/300)},
 sync(){const N=this.v.N,wv=this.v.V/10,s=this.sig();while(this.p.length<N)this.p.push({x:Math.random()*wv,y:Math.random(),vx:gauss()*s,vy:gauss()*s});this.p.length=N},
 onParam(k){if(k==='N')this.sync();if(k==='T'){const f=Math.sqrt(this.v.T/this.T0);for(const q of this.p){q.vx*=f;q.vy*=f}this.T0=this.v.T}if(k==='V'){const wv=this.v.V/10;for(const q of this.p)if(q.x>wv)q.x=Math.random()*wv}},
 step(dt){const wv=this.v.V/10;for(const q of this.p){q.x+=q.vx*dt;q.y+=q.vy*dt;if(q.x<0){q.x=-q.x;q.vx=-q.vx}if(q.x>wv){q.x=2*wv-q.x;q.vx=-Math.abs(q.vx)}if(q.y<0){q.y=-q.y;q.vy=-q.vy}if(q.y>1){q.y=2-q.y;q.vy=-q.vy}}},
 P(){return this.v.N/100*8.314*this.v.T/this.v.V},
 draw(c,W,H,k){
  const wide=W>=560,gw=wide?170:0,sc=Math.min((W-40-gw)/2,H-70),bx=20,by=(H-sc-22)/2,wv=this.v.V/10,bw=wv*sc;
  c.fillStyle=k.grid;c.fillRect(bx,by,2*sc,sc);c.fillStyle=k.bg;c.fillRect(bx,by,bw,sc);
  c.strokeStyle=k.ink;c.lineWidth=3;c.beginPath();c.moveTo(bx+bw,by);c.lineTo(bx,by);c.lineTo(bx,by+sc);c.lineTo(bx+bw,by+sc);c.stroke();
  c.fillStyle=k.ink;c.fillRect(bx+bw,by-4,10,sc+8);c.fillRect(bx+bw+10,by+sc/2-4,Math.max(0,2*sc-bw+6),8);
  const s=this.sig();for(const q of this.p){const t=Math.min(1,Math.hypot(q.vx,q.vy)/(2.2*s));disc(c,bx+q.x*sc,by+q.y*sc,Math.max(3,sc/90),`hsl(${220-220*t} 80% ${52-6*t}%)`)}
  const ht=(this.v.T-100)/700;c.fillStyle=`hsl(${210-200*ht} 85% 52%)`;c.fillRect(bx,by+sc+8,bw,10);
  label(c,fmt(this.v.V,1)+' л',bx+bw/2,by+sc+34,k,'center');
  if(wide){const cx=W-gw/2-10,cy=H/2,R=62,a0=Math.PI*0.75,a1=Math.PI*2.25,fr=Math.min(1,this.P()/4000);
   c.lineWidth=12;c.lineCap='round';c.strokeStyle=k.grid;c.beginPath();c.arc(cx,cy,R,a0,a1);c.stroke();c.strokeStyle=k.acc;c.beginPath();c.arc(cx,cy,R,a0,a0+(a1-a0)*fr);c.stroke();c.lineCap='butt';
   const an=a0+(a1-a0)*fr;c.strokeStyle=k.ink;c.lineWidth=3;c.beginPath();c.moveTo(cx,cy);c.lineTo(cx+Math.cos(an)*(R-18),cy+Math.sin(an)*(R-18));c.stroke();disc(c,cx,cy,5,k.ink);
   c.font='700 20px Rubik,sans-serif';c.fillStyle=k.ink;c.textAlign='center';c.textBaseline='top';c.fillText(fmt(this.P(),0),cx,cy+R-6);label(c,'кПа',cx,cy+R+30,k,'center');label(c,'Манометр',cx,cy-R-26,k,'center')}
 },
 read(){const n=this.v.N/100,P=this.P();return{n:fmt(n,2)+' моль',P:fmt(P,0)+' кПа',u:fmt(Math.sqrt(3*8.314*this.v.T/0.028),0)+' м/с',r:fmt(P*this.v.V/this.v.T,2)+' Дж/К'}}
},
ph:{
 lead:'Стақанда 50 мл су бар. Оған тұз қышқылын (HCl) және натрий гидроксидін (NaOH) қосып, ерітіндінің ортасын индикатормен анықтаңыз.',
 params:[{k:'a',l:'HCl, 0,1 моль/л',min:0,max:50,step:1,val:20,u:'мл',d:0},{k:'b',l:'NaOH, 0,1 моль/л',min:0,max:50,step:1,val:10,u:'мл',d:0},{k:'ind',l:'Индикатор',min:0,max:2,step:1,val:0,opts:['Әмбебап индикатор','Лакмус','Фенолфталеин']}],
 btns:[{l:'Бейтараптау',f:s=>s.set('b',s.v.a)},{l:'Тек қышқыл',f:s=>s.setAll({a:20,b:0})},{l:'Тек сілті',f:s=>s.setAll({a:0,b:20})},{l:'Таза су',f:s=>s.setAll({a:0,b:0})}],
 reads:[{k:'ph',l:'pH'},{k:'env',l:'Орта'},{k:'H',l:'[H⁺] концентрациясы'},{k:'V',l:'Ерітінді көлемі'}],
 about:`<div><h2>Формулалар</h2><p class="f">pH = −lg [H⁺]</p><p class="f">HCl + NaOH → NaCl + H₂O</p><p>pH &lt; 7 — қышқылдық орта, pH = 7 — бейтарап, pH &gt; 7 — сілтілік орта. Лакмус қышқылда қызарады, сілтіде көгереді. Фенолфталеин тек сілтілік ортада таңқурай түске боялады.</p></div>
 <div><h2>Тапсырмалар</h2><ol><li>20 мл HCl-ды бейтараптау үшін неше мл NaOH керек?</li><li>Бейтараптау нүктесінің маңында pH неге күрт өзгереді?</li><li>Фенолфталеин қышқылдық ортада қандай түсті?</li><li>Қышқылды 10 есе сұйылтсаңыз, pH қаншаға өзгереді?</li></ol></div>`,
 init(){},
 pH(){const{a,b}=this.v,Vt=50+a+b,x=(0.1*a-0.1*b)/Vt,Hc=x/2+Math.sqrt(x*x/4+1e-14);return{pH:-Math.log10(Hc),Hc,Vt}},
 uni(p){const h=p<7?p/7*120:120+(p-7)/7*160;return`hsl(${h} 75% 50%)`},
 col(p){const i=this.v.ind;if(i===0)return this.uni(p);if(i===1)return p<5?'#e03131':p>8?'#1c7ed6':'#9c36b5';return p<8.2?'rgba(210,225,240,.55)':`rgba(230,73,128,${0.35+0.6*clamp((p-8.2)/1.8,0,1)})`},
 draw(c,W,H,k){const{pH:p,Vt}=this.pH(),bw=Math.min(W*0.38,220),bh=Math.min(H*0.58,260),bx=W/2-bw/2,by=24,bot=by+bh;
  const lv=bh*0.92*Vt/150;c.fillStyle=this.col(p);c.fillRect(bx+4,bot-lv,bw-8,lv);
  c.strokeStyle=k.ink;c.lineWidth=4;c.beginPath();c.moveTo(bx-8,by);c.lineTo(bx,by+8);c.lineTo(bx,bot);c.lineTo(bx+bw,bot);c.lineTo(bx+bw,by);c.stroke();
  c.lineWidth=1.5;c.fillStyle=k.mute;c.font='13px "PT Sans",sans-serif';c.textAlign='left';c.textBaseline='middle';for(let v=50;v<=150;v+=50){const y=bot-bh*0.92*v/150;c.beginPath();c.moveTo(bx+bw-18,y);c.lineTo(bx+bw,y);c.stroke();c.fillText(v+' мл',bx+bw+8,y)}
  label(c,'pH = '+fmt(p,2),W/2,bot-lv/2,k,'center','middle',20);
  const sx=30,sw=W-60,sy=bot+40,sh=22;for(let i=0;i<sw;i++){c.fillStyle=this.uni(i/sw*14);c.fillRect(sx+i,sy,1.5,sh)}
  c.fillStyle=k.mute;c.textAlign='center';c.textBaseline='top';for(let v=0;v<=14;v+=W<520?2:1)c.fillText(v,sx+v/14*sw,sy+sh+6);
  const mx=sx+clamp(p,0,14)/14*sw;c.fillStyle=k.ink;c.beginPath();c.moveTo(mx,sy-2);c.lineTo(mx-9,sy-16);c.lineTo(mx+9,sy-16);c.closePath();c.fill();
  label(c,'қышқылдық',sx,sy+sh+40,k,'left','alphabetic',13,k.mute);label(c,'бейтарап',sx+sw/2,sy+sh+40,k,'center','alphabetic',13,k.mute);label(c,'сілтілік',sx+sw,sy+sh+40,k,'right','alphabetic',13,k.mute);
 },
 read(){const{pH:p,Hc,Vt}=this.pH(),e=Math.floor(Math.log10(Hc)),m=Hc/10**e;return{ph:fmt(p,2),env:p<6.9?'Қышқылдық':p>7.1?'Сілтілік':'Бейтарап',H:fmt(m,1)+'·10'+sup(e)+' моль/л',V:fmt(Vt,0)+' мл'}}
},
rate:{
 lead:'A және B бөлшектері соқтығысқанда AB өнімі түзілуі мүмкін. Температура, концентрация және катализатор реакцияның жылдамдығын қалай өзгертеді?',
 params:[{k:'T',l:'Температура T',min:200,max:600,step:10,val:350,u:'K',d:0},{k:'N',l:'Әр заттың бөлшектері',min:20,max:120,step:10,val:60,u:'',d:0},{k:'cat',l:'Катализатор',min:0,max:1,step:1,val:0,opts:['Жоқ','Бар']}],
 btns:[{l:'Қайта бастау',f:s=>s.reset()}],
 reads:[{k:'pr',l:'AB өнімі'},{k:'left',l:'Қалған A'},{k:'r',l:'Жылдамдық'},{k:'p',l:'Соқтығыстың тиімділігі'}],
 about:`<div><h2>Заңдылықтар</h2><p class="f">A + B → AB</p><p class="f">v = Δc / Δt</p><p>Реакция жүру үшін бөлшектер жеткілікті энергиямен соқтығысуы керек (активтену энергиясы). Температура жоғарылағанда тиімді соқтығыстар көбейеді. Катализатор активтену энергиясын төмендетеді, бірақ өзі жұмсалмайды.</p></div>
 <div><h2>Тапсырмалар</h2><ol><li>Температураны 100 K-ге арттырыңыз. Жылдамдық неше есе өсті?</li><li>Концентрацияны 2 есе арттырсаңыз не болады?</li><li>Катализатор өнімнің соңғы мөлшерін өзгерте ме, әлде тек жылдамдықты ма?</li><li>Неліктен реакция уақыт өте келе баяулайды?</li></ol></div>`,
 init(){this.reset()},
 reset(){this.p=[];this.t=0;this.hist=[[0,0]];this.T0=this.v.T;const s=this.sig();for(let i=0;i<this.v.N*2;i++)this.p.push({x:Math.random()*2,y:Math.random(),vx:gauss()*s,vy:gauss()*s,t:i%2});this.pr=0},
 sig(){return 0.25*Math.sqrt(this.v.T/300)},
 prob(){return Math.min(1,0.15*Math.exp(-(this.v.cat?700:1500)*(1/this.v.T-1/400)))},
 onParam(k){if(k==='N')this.reset();if(k==='T'){const f=Math.sqrt(this.v.T/this.T0);for(const q of this.p){q.vx*=f;q.vy*=f}this.T0=this.v.T}},
 step(dt){const P=this.p,rr=this.rr||0.03,pr=this.prob();for(const q of P){q.x+=q.vx*dt;q.y+=q.vy*dt;if(q.x<0){q.x=-q.x;q.vx=-q.vx}if(q.x>2){q.x=4-q.x;q.vx=-q.vx}if(q.y<0){q.y=-q.y;q.vy=-q.vy}if(q.y>1){q.y=2-q.y;q.vy=-q.vy}}
  for(let i=0;i<P.length;i++){const a=P[i];if(a.t!==0||a.dead)continue;for(let j=0;j<P.length;j++){const b=P[j];if(b.t!==1||b.dead)continue;if(Math.abs(a.x-b.x)<rr&&Math.abs(a.y-b.y)<rr&&Math.random()<pr){a.t=2;a.vx=(a.vx+b.vx)/2;a.vy=(a.vy+b.vy)/2;b.dead=true;this.pr++;break}}}
  if(P.some(q=>q.dead))this.p=P.filter(q=>!q.dead);this.t+=dt;if(this.t-this.hist[this.hist.length-1][0]>0.25)this.hist.push([this.t,this.pr]);if(this.hist.length>400)this.hist.shift()},
 draw(c,W,H,k){const bh=H*0.6,sc=Math.min((W-40)/2,bh-20),bx=(W-2*sc)/2,by=12;this.rr=9/sc;
  c.strokeStyle=k.ink;c.lineWidth=3;c.strokeRect(bx,by,2*sc,sc);const col=['#1c7ed6','#f59f00','#ad1457'];
  for(const q of this.p)disc(c,bx+q.x*sc,by+q.y*sc,q.t===2?6.5:4.5,col[q.t]);
  const gx=46,gy=by+sc+30,gw=W-gx-20,gh=H-gy-30,N=this.v.N,t1=Math.max(30,this.t),t0=t1-30;
  c.strokeStyle=k.line;c.lineWidth=1;c.strokeRect(gx,gy,gw,gh);c.fillStyle=k.mute;c.font='13px "PT Sans",sans-serif';c.textAlign='right';c.textBaseline='middle';c.fillText(N,gx-6,gy+6);c.fillText('0',gx-6,gy+gh);
  c.textAlign='left';c.textBaseline='top';c.fillText('AB өнімі, соңғы 30 с',gx+8,gy+gh+6);
  c.strokeStyle=col[2];c.lineWidth=2.5;c.beginPath();let st=false;for(const[t,v]of this.hist){if(t<t0)continue;const x=gx+(t-t0)/30*gw,y=gy+gh-v/N*gh;st?c.lineTo(x,y):c.moveTo(x,y);st=true}c.stroke();
  label(c,'● A   ● B   ● AB',bx,by+sc+18,k,'left','alphabetic',13,k.mute);c.font='13px "PT Sans",sans-serif';const w1=c.measureText('● A   ').width,w2=c.measureText('● B   ').width;disc(c,bx+4,by+sc+13,5,col[0]);disc(c,bx+4+w1,by+sc+13,5,col[1]);disc(c,bx+4+w1+w2,by+sc+13,5,col[2]);
 },
 read(){const h=this.hist,last=h[h.length-1];let prev=h[0];for(const p of h)if(p[0]<=last[0]-3)prev=p;const r=(last[1]-prev[1])/Math.max(0.5,last[0]-prev[0]);
  return{pr:this.pr+'',left:this.p.filter(q=>q.t===0).length+'',r:fmt(r,1)+' бөлш./с',p:fmt(this.prob()*100,1)+'%'}}
},
/* ================= МАТЕМАТИКА ================= */
quadratic:{
 lead:'a, b, c коэффициенттерін өзгертіп, параболаның пішінін, төбесін және түбірлерін бақылаңыз.',
 params:[{k:'a',l:'Коэффициент a',min:-3,max:3,step:0.1,val:1,u:'',d:1},{k:'b',l:'Коэффициент b',min:-8,max:8,step:0.5,val:-2,u:'',d:1},{k:'c',l:'Коэффициент c',min:-10,max:10,step:0.5,val:-3,u:'',d:1}],
 btns:[{l:'Екі түбір',f:s=>s.setAll({a:1,b:-2,c:-3})},{l:'Бір түбір',f:s=>s.setAll({a:1,b:-4,c:4})},{l:'Түбір жоқ',f:s=>s.setAll({a:0.5,b:1,c:3})},{l:'Тармақ төмен',f:s=>s.setAll({a:-1,b:2,c:3})}],
 reads:[{k:'f',l:'Функция'},{k:'D',l:'Дискриминант D'},{k:'r',l:'Түбірлер'},{k:'v',l:'Төбесі'}],
 about:`<div><h2>Формулалар</h2><p class="f">y = ax² + bx + c</p><p class="f">D = b² − 4ac</p><p class="f">x₁,₂ = (−b ± √D) / 2a</p><p>Төбесі: x₀ = −b / 2a. D &gt; 0 болса екі түбір, D = 0 болса бір түбір, D &lt; 0 болса нақты түбір жоқ. a &gt; 0 болса тармақтар жоғары, a &lt; 0 болса төмен бағытталған.</p></div>
 <div><h2>Тапсырмалар</h2><ol><li>c коэффициентін өзгерткенде парабола қалай жылжиды?</li><li>a = 0 болғанда график қандай сызыққа айналады?</li><li>D = 0 болатын b мәнін табыңыз (a = 1, c = 4).</li><li>Төбесі (2; −1) нүктесінде болатын парабола құрастырыңыз.</li></ol></div>`,
 init(){},
 calc(){const{a,b,c}=this.v;if(Math.abs(a)<1e-9){return{lin:true,r:Math.abs(b)<1e-9?[]:[-c/b],vx:NaN,vy:NaN,D:NaN}}const D=b*b-4*a*c,vx=-b/(2*a),vy=a*vx*vx+b*vx+c;const r=D>1e-9?[(-b-Math.sqrt(D))/(2*a),(-b+Math.sqrt(D))/(2*a)].sort((p,q)=>p-q):Math.abs(D)<=1e-9?[vx]:[];return{D,vx,vy,r}},
 draw(c,W,H,k){
  const q=this.calc(),sc=(W-40)/20,yr=(H-40)/2/sc;let cy=0;if(q.vy<-yr*0.8)cy=q.vy+yr*0.6;if(q.vy>yr*0.8)cy=q.vy-yr*0.6;
  const X=x=>W/2+x*sc,Y=y=>H/2-(y-cy)*sc,st=sc>=24?1:2,ls=sc>=40?1:sc>=20?2:5;
  c.lineWidth=1;c.strokeStyle=k.grid;c.beginPath();for(let x=-10;x<=10;x+=st){c.moveTo(X(x),0);c.lineTo(X(x),H)}
  for(let y=Math.ceil((cy-yr)/st)*st;y<=cy+yr;y+=st){c.moveTo(0,Y(y));c.lineTo(W,Y(y))}c.stroke();
  c.strokeStyle=k.ink;c.lineWidth=1.5;c.beginPath();c.moveTo(0,Y(0));c.lineTo(W,Y(0));c.moveTo(X(0),0);c.lineTo(X(0),H);c.stroke();
  c.fillStyle=k.mute;c.font='13px "PT Sans",sans-serif';c.textAlign='center';c.textBaseline='top';const ay=Math.min(H-18,Math.max(4,Y(0)+5));
  for(let x=-10;x<=10;x+=ls)if(x)c.fillText(x<0?'−'+(-x):x+'',X(x),ay);
  c.textAlign='right';c.textBaseline='middle';for(let y=Math.ceil((cy-yr)/ls)*ls;y<=cy+yr;y+=ls)if(y)c.fillText(y<0?'−'+(-y):y+'',X(0)-6,Y(y));
  if(!q.lin){c.setLineDash([5,6]);c.strokeStyle=k.mute;c.beginPath();c.moveTo(X(q.vx),0);c.lineTo(X(q.vx),H);c.stroke();c.setLineDash([])}
  const{a,b}=this.v,cc=this.v.c;c.strokeStyle=k.acc;c.lineWidth=3.5;c.beginPath();for(let i=0;i<=400;i++){const x=-10.5+21*i/400,y=a*x*x+b*x+cc;const py=clamp(Y(y),-50,H+50);i?c.lineTo(X(x),py):c.moveTo(X(x),py)}c.stroke();
  for(const r of q.r){c.fillStyle=k.bg;c.strokeStyle=k.ink;c.lineWidth=2.5;c.beginPath();c.arc(X(r),Y(0),6,0,TAU);c.fill();c.stroke();label(c,'x = '+fmt(r,2),X(r)+(r<q.vx||q.lin?-8:8),Y(0)+(a>=0?-12:22),k,r<q.vx||q.lin?'right':'left')}
  if(!q.lin){disc(c,X(q.vx),Y(q.vy),7,k.acc);label(c,'('+fmt(q.vx,2)+'; '+fmt(q.vy,2)+')',X(q.vx)+12,Y(q.vy)+(a>0?20:-12),k)}
 },
 read(){const{a,b,c}=this.v,q=this.calc();const t=(v,sym,first)=>{if(Math.abs(v)<1e-9)return'';const s=v<0?(first?'−':' − '):(first?'':' + ');const m=Math.abs(v);return s+(sym&&m===1?'':fmt(m,m%1?1:0))+sym};
  let f=t(a,'x²',true);f+=t(b,'x',!f);f+=t(c,'',!f);return{f:'y = '+(f||'0'),D:q.lin?'—':fmt(q.D,2),r:q.r.length?q.r.map(r=>fmt(r,2)).join('; '):'жоқ',v:q.lin?'—':'('+fmt(q.vx,2)+'; '+fmt(q.vy,2)+')'}}
},
trig:{
 lead:'Бұрышты өзгертіңіз немесе «Айналдыру» батырмасын басыңыз. Нүктенің биіктігі синус, ал көлденең ығысуы косинус болады.',
 params:[{k:'a',l:'Бұрыш α',min:0,max:360,step:1,val:30,u:'°',d:0}],
 btns:[{l:'Айналдыру',f:s=>{s.spin=!s.spin}},{l:'30°',f:s=>s.set('a',30)},{l:'45°',f:s=>s.set('a',45)},{l:'60°',f:s=>s.set('a',60)},{l:'90°',f:s=>s.set('a',90)},{l:'180°',f:s=>s.set('a',180)}],
 reads:[{k:'r',l:'Радианмен'},{k:'s',l:'sin α'},{k:'c',l:'cos α'},{k:'t',l:'tg α'}],
 about:`<div><h2>Формулалар</h2><p class="f">sin²α + cos²α = 1</p><p class="f">tg α = sin α / cos α</p><p class="f">π рад = 180°</p><p>Бірлік шеңбердегі нүктенің координаттары (cos α; sin α). Нүкте шеңбер бойымен айналғанда синус графигі — синусоида сызылады.</p></div>
 <div><h2>Тапсырмалар</h2><ol><li>Қай бұрыштарда sin α = cos α болады?</li><li>II ширекте синус пен косинустың таңбалары қандай?</li><li>sin 30° мәнін есте сақтаңыз. Ол cos 60°-қа неге тең?</li><li>tg 90° неге анықталмаған?</li></ol></div>`,
 init(){this.spin=false},
 step(dt){if(this.spin)this.set('a',(this.v.a+dt*40)%360)},
 draw(c,W,H,k){const wide=W>=560,a=this.v.a*D2R,S='#e03131',C='#1c7ed6';
  let cx,cy,R,gx0,gx1,gy;if(wide){const sz=Math.min(H-40,W*0.42);R=sz/2-26;cx=20+sz/2;cy=H/2;gx0=cx+R+50;gx1=W-20;gy=cy}else{R=Math.min(W/2-30,H*0.25);cx=W/2;cy=R+26;gx0=40;gx1=W-20;gy=H-R*0.6-30}
  c.strokeStyle=k.grid;c.lineWidth=1;c.beginPath();c.moveTo(cx-R-16,cy);c.lineTo(cx+R+16,cy);c.moveTo(cx,cy-R-16);c.lineTo(cx,cy+R+16);c.stroke();
  c.strokeStyle=k.ink;c.lineWidth=2;c.beginPath();c.arc(cx,cy,R,0,TAU);c.stroke();
  const px=cx+R*Math.cos(a),py=cy-R*Math.sin(a);
  c.strokeStyle=k.acc;c.lineWidth=2;c.beginPath();c.arc(cx,cy,26,0,-a,true);c.stroke();label(c,'α',cx+36*Math.cos(a/2),cy-36*Math.sin(a/2),k,'center','middle');
  c.strokeStyle=C;c.lineWidth=5;c.beginPath();c.moveTo(cx,cy);c.lineTo(px,cy);c.stroke();c.strokeStyle=S;c.beginPath();c.moveTo(px,cy);c.lineTo(px,py);c.stroke();
  c.strokeStyle=k.ink;c.lineWidth=2;c.beginPath();c.moveTo(cx,cy);c.lineTo(px,py);c.stroke();disc(c,px,py,8,k.acc);
  label(c,'cos α',(cx+px)/2,cy+(Math.sin(a)>=0?20:-10),k,'center','alphabetic',14,C);label(c,'sin α',px+(Math.cos(a)>=0?8:-8),(cy+py)/2,k,Math.cos(a)>=0?'left':'right','middle',14,S);
  const gw=gx1-gx0,GX=d=>gx0+d/360*gw,amp=wide?R:R*0.6;
  c.strokeStyle=k.grid;c.lineWidth=1;c.beginPath();c.moveTo(gx0,gy);c.lineTo(gx1,gy);c.stroke();
  c.fillStyle=k.mute;c.font='13px "PT Sans",sans-serif';c.textAlign='center';c.textBaseline='top';for(const d of[90,180,270,360])c.fillText(d+'°',GX(d),gy+amp+8);
  c.strokeStyle=S;c.globalAlpha=.3;c.lineWidth=2;c.beginPath();for(let d=0;d<=360;d+=3){const y=gy-amp*Math.sin(d*D2R);d?c.lineTo(GX(d),y):c.moveTo(GX(d),y)}c.stroke();c.globalAlpha=1;
  c.lineWidth=3.5;c.beginPath();for(let d=0;d<=this.v.a;d+=1){const y=gy-amp*Math.sin(d*D2R);d?c.lineTo(GX(d),y):c.moveTo(GX(d),y)}c.stroke();
  const qy=gy-amp*Math.sin(a);disc(c,GX(this.v.a),qy,7,S);
  if(wide){c.setLineDash([4,5]);c.strokeStyle=k.mute;c.lineWidth=1;c.beginPath();c.moveTo(px,py);c.lineTo(GX(this.v.a),qy);c.stroke();c.setLineDash([])}
  label(c,'y = sin x',gx1,wide?gy-amp-12:gy-amp-10,k,'right','alphabetic',14,S);
 },
 read(){const a=this.v.a,r=a*D2R,s=Math.sin(r),co=Math.cos(r),N={0:'0',30:'π/6',45:'π/4',60:'π/3',90:'π/2',180:'π',270:'3π/2',360:'2π'};
  return{r:(N[a]?N[a]+' ≈ ':'')+fmt(r,3),s:fmt(Math.abs(s)<1e-9?0:s,3),c:fmt(Math.abs(co)<1e-9?0:co,3),t:Math.abs(co)<1e-9?'анықталмаған':fmt(Math.abs(s)<1e-9?0:s/co,3)}}
},
triangle:{
 lead:'Үшбұрыштың төбелерін тінтуірмен немесе саусақпен сүйреңіз. Бұрыштар, қабырғалар, периметр мен аудан бірден есептеледі.',
 params:[],
 btns:[{l:'Тікбұрышты',f:s=>{s.P=[[-4,-3],[4,-3],[-4,3]]}},{l:'Теңбүйірлі',f:s=>{s.P=[[-4,-3],[4,-3],[0,3.93]]}},{l:'Тең қабырғалы',f:s=>{s.P=[[-3,-3],[3,-3],[0,4]]}},{l:'Доғал бұрышты',f:s=>{s.P=[[-5,-2],[5,-2],[-2,1]]}}],
 reads:[{k:'A',l:'∠A'},{k:'B',l:'∠B'},{k:'C',l:'∠C'},{k:'sum',l:'Бұрыштар қосындысы'},{k:'P',l:'Периметр'},{k:'S',l:'Аудан'},{k:'type',l:'Түрі'}],
 about:`<div><h2>Формулалар</h2><p class="f">∠A + ∠B + ∠C = 180°</p><p class="f">S = ½·a·h</p><p class="f">c² = a² + b² (тікбұрышты үшбұрыш)</p><p>Бір тор көзі — 1 бірлік. Үшбұрыштың кез келген қабырғасы қалған екеуінің қосындысынан кіші болады.</p></div>
 <div><h2>Тапсырмалар</h2><ol><li>Төбелерді қалай сүйресеңіз де, бұрыштар қосындысы өзгере ме?</li><li>Катеттері 3 және 4 болатын тікбұрышты үшбұрыш салыңыз. Гипотенузасы неге тең?</li><li>Ауданы 12 болатын үшбұрыш құрастырыңыз.</li><li>Үш нүкте бір түзуде жатса не болады?</li></ol></div>`,
 init(){this.P=[[-4,-3],[4,-3],[1,3]];this.drag=-1},
 map(W,H){const u=Math.min(W,H)/14;return{u,X:x=>W/2+x*u,Y:y=>H/2-y*u,ix:x=>(x-W/2)/u,iy:y=>(H/2-y)/u}},
 pointer(t,x,y,W,H){const m=this.map(W,H);if(t==='down'){this.drag=this.P.findIndex(p=>Math.hypot(m.X(p[0])-x,m.Y(p[1])-y)<26)}
  else if(t==='move'&&this.drag>=0){const r=v=>Math.round(v*2)/2;this.P[this.drag]=[clamp(r(m.ix(x)),-W/2/m.u+0.5,W/2/m.u-0.5),clamp(r(m.iy(y)),-H/2/m.u+0.5,H/2/m.u-0.5)]}
  else if(t==='up')this.drag=-1;return this.drag>=0},
 geo(){const P=this.P,d=(i,j)=>Math.hypot(P[i][0]-P[j][0],P[i][1]-P[j][1]),a=d(1,2),b=d(2,0),cc=d(0,1);
  const ang=i=>{const p=P[i],q=P[(i+1)%3],r=P[(i+2)%3],v1=[q[0]-p[0],q[1]-p[1]],v2=[r[0]-p[0],r[1]-p[1]],den=Math.hypot(...v1)*Math.hypot(...v2);return den?Math.acos(clamp((v1[0]*v2[0]+v1[1]*v2[1])/den,-1,1))/D2R:0};
  const S=Math.abs((P[1][0]-P[0][0])*(P[2][1]-P[0][1])-(P[2][0]-P[0][0])*(P[1][1]-P[0][1]))/2;return{a,b,c:cc,A:ang(0),B:ang(1),C:ang(2),S}},
 draw(c,W,H,k){const m=this.map(W,H),P=this.P,g=this.geo();
  c.strokeStyle=k.grid;c.lineWidth=1;c.beginPath();for(let x=Math.ceil(m.ix(0));x<=m.ix(W);x++){c.moveTo(m.X(x),0);c.lineTo(m.X(x),H)}for(let y=Math.ceil(m.iy(H));y<=m.iy(0);y++){c.moveTo(0,m.Y(y));c.lineTo(W,m.Y(y))}c.stroke();
  const pts=P.map(p=>[m.X(p[0]),m.Y(p[1])]),gx=(pts[0][0]+pts[1][0]+pts[2][0])/3,gy=(pts[0][1]+pts[1][1]+pts[2][1])/3;
  c.fillStyle=k.acc;c.globalAlpha=.14;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();c.globalAlpha=1;c.strokeStyle=k.acc;c.lineWidth=3;c.stroke();
  const angs=[g.A,g.B,g.C],names=['A','B','C'],sides=[[1,2,g.a,'a'],[2,0,g.b,'b'],[0,1,g.c,'c']];
  pts.forEach(([x,y],i)=>{const q=pts[(i+1)%3],r=pts[(i+2)%3],a1=Math.atan2(q[1]-y,q[0]-x),a2=Math.atan2(r[1]-y,r[0]-x);
   if(Math.abs(angs[i]-90)<0.5){const u1=[Math.cos(a1)*16,Math.sin(a1)*16],u2=[Math.cos(a2)*16,Math.sin(a2)*16];c.strokeStyle=k.ink;c.lineWidth=1.5;c.beginPath();c.moveTo(x+u1[0],y+u1[1]);c.lineTo(x+u1[0]+u2[0],y+u1[1]+u2[1]);c.lineTo(x+u2[0],y+u2[1]);c.stroke()}
   else{let d=((a2-a1)%TAU+TAU)%TAU;c.strokeStyle=k.ink;c.lineWidth=1.5;c.beginPath();d<=Math.PI?c.arc(x,y,22,a1,a2):c.arc(x,y,22,a2,a1);c.stroke()}
   let bis=Math.atan2(Math.sin(a1)+Math.sin(a2),Math.cos(a1)+Math.cos(a2));label(c,fmt(angs[i],1)+'°',x+Math.cos(bis)*46,y+Math.sin(bis)*46,k,'center','middle',13);
   const ox=x-gx,oy=y-gy,L=Math.hypot(ox,oy)||1;label(c,names[i],x+ox/L*24,y+oy/L*24,k,'center','middle',18)});
  for(const[i,j,len,nm]of sides){const mx=(pts[i][0]+pts[j][0])/2,my=(pts[i][1]+pts[j][1])/2,ox=mx-gx,oy=my-gy,L=Math.hypot(ox,oy)||1;label(c,nm+' = '+fmt(len,2),mx+ox/L*18,my+oy/L*18,k,'center','middle',13,k.mute)}
  pts.forEach(([x,y],i)=>{disc(c,x,y,10,this.drag===i?k.acc:k.bg);c.strokeStyle=k.ink;c.lineWidth=2.5;c.beginPath();c.arc(x,y,10,0,TAU);c.stroke()});
  label(c,'Төбелерді сүйреңіз',12,22,k,'left','alphabetic',13,k.mute);
 },
 read(){const g=this.geo();let t;if(g.S<1e-6)t='Үшбұрыш емес: нүктелер бір түзуде';else{const e=(x,y)=>Math.abs(x-y)<0.02,mx=Math.max(g.A,g.B,g.C);const byA=Math.abs(mx-90)<0.5?'Тікбұрышты':mx>90?'Доғал бұрышты':'Сүйір бұрышты';
  const byS=e(g.a,g.b)&&e(g.b,g.c)?', теңқабырғалы':(e(g.a,g.b)||e(g.b,g.c)||e(g.a,g.c))?', теңбүйірлі':'';t=byA+byS}
  return{A:fmt(g.A,1)+'°',B:fmt(g.B,1)+'°',C:fmt(g.C,1)+'°',sum:fmt(g.A+g.B+g.C,1)+'°',P:fmt(g.a+g.b+g.c,2),S:fmt(g.S,2),type:t}}
},
dice:{
 lead:'Ойын сүйегін лақтырыңыз. Лақтыру саны көбейген сайын тәжірибедегі жиілік теориялық ықтималдыққа жақындайды (үлкен сандар заңы).',
 params:[{k:'n',l:'Сүйектер саны',min:1,max:2,step:1,val:2,opts:{1:'1 сүйек',2:'2 сүйек (қосынды)'}}],
 btns:[{l:'1 рет',f:s=>s.roll(1)},{l:'10 рет',f:s=>s.roll(10)},{l:'100 рет',f:s=>s.roll(100)},{l:'1000 рет',f:s=>s.roll(1000)},{l:'Автоматты',f:s=>{s.auto=!s.auto}},{l:'Тазалау',f:s=>s.reset()}],
 reads:[{k:'N',l:'Лақтыру саны'},{k:'last',l:'Соңғы нәтиже'},{k:'avg',l:'Орташа мән'},{k:'top',l:'Ең жиі шыққаны'}],
 about:`<div><h2>Формулалар</h2><p class="f">P(A) = m / n</p><p class="f">Бір сүйек: P = 1/6 ≈ 0,167</p><p class="f">Екі сүйек: P(7) = 6/36 = 1/6</p><p>Бағаналар — тәжірибедегі салыстырмалы жиілік, қара сызықшалар — теориялық ықтималдық. Екі сүйектің қосындысы 7 болу жолдары ең көп: 1+6, 2+5, 3+4, 4+3, 5+2, 6+1.</p></div>
 <div><h2>Тапсырмалар</h2><ol><li>10 рет лақтырғанда жиіліктер теорияға сәйкес келе ме? 1000 рет ше?</li><li>Екі сүйектің қосындысы 2 болу ықтималдығы қандай?</li><li>Неліктен 7 саны 12-ден 6 есе жиі шығады?</li><li>Бір сүйектің орташа мәні неге 3,5 болады?</li></ol></div>`,
 init(){this.auto=false;this.reset();this.roll(100)},
 onParam(){this.reset();this.roll(100)},
 reset(){this.cnt=Array(13).fill(0);this.N=0;this.sum=0;this.last=[]},
 roll(m){for(let i=0;i<m;i++){const d=Array.from({length:this.v.n},()=>1+Math.floor(Math.random()*6));const s=d.reduce((a,b)=>a+b,0);this.cnt[s]++;this.N++;this.sum+=s;this.last=d}this.tilt=this.last.map(()=>(Math.random()-0.5)*0.5)},
 step(dt){if(this.auto)this.roll(3)},
 theory(s){return this.v.n===1?1/6:(6-Math.abs(s-7))/36},
 draw(c,W,H,k){const n=this.v.n,lo=n,hi=6*n,top=Math.min(110,H*0.26),ds=Math.min(80,top-16);
  const PIPS={1:[[.5,.5]],2:[[.25,.25],[.75,.75]],3:[[.25,.25],[.5,.5],[.75,.75]],4:[[.25,.25],[.75,.25],[.25,.75],[.75,.75]],5:[[.25,.25],[.75,.25],[.5,.5],[.25,.75],[.75,.75]],6:[[.25,.25],[.75,.25],[.25,.5],[.75,.5],[.25,.75],[.75,.75]]};
  this.last.forEach((v,i)=>{const x=W/2+(i-(this.last.length-1)/2)*(ds+30),y=top/2+8;c.save();c.translate(x,y);c.rotate(this.tilt?.[i]||0);c.fillStyle=i?'#ffd43b':k.bg;c.strokeStyle=k.ink;c.lineWidth=3;c.beginPath();c.roundRect(-ds/2,-ds/2,ds,ds,ds*0.18);c.fill();c.stroke();
   for(const[px,py]of PIPS[v])disc(c,-ds/2+px*ds,-ds/2+py*ds,ds*0.085,'#212529');c.restore()});
  const gx=44,gy=top+30,gw=W-gx-16,gh=H-gy-34,K=hi-lo+1,bw=gw/K;let ymax=0;for(let s=lo;s<=hi;s++)ymax=Math.max(ymax,this.theory(s)*1.35,this.N?this.cnt[s]/this.N:0);
  const st=nice(ymax/4);c.strokeStyle=k.grid;c.lineWidth=1;c.fillStyle=k.mute;c.font='13px "PT Sans",sans-serif';c.textAlign='right';c.textBaseline='middle';c.beginPath();for(let v=0;v<=ymax+1e-9;v+=st){const y=gy+gh-v/ymax*gh;c.moveTo(gx,y);c.lineTo(gx+gw,y);c.fillText(fmt(v,2),gx-6,y)}c.stroke();
  for(let s=lo;s<=hi;s++){const i=s-lo,x=gx+i*bw,f=this.N?this.cnt[s]/this.N:0,h=f/ymax*gh;c.fillStyle=k.acc;c.fillRect(x+bw*0.15,gy+gh-h,bw*0.7,h);
   const ty=gy+gh-this.theory(s)/ymax*gh;c.strokeStyle=k.ink;c.lineWidth=3;c.beginPath();c.moveTo(x+bw*0.08,ty);c.lineTo(x+bw*0.92,ty);c.stroke();
   c.fillStyle=k.ink;c.textAlign='center';c.textBaseline='top';c.fillText(s,x+bw/2,gy+gh+6)}
  label(c,'Бағана: тәжірибе · сызықша: теория',gx+6,gy-8,k,'left','alphabetic',13,k.mute);
 },
 read(){let top=0;for(let s=1;s<13;s++)if(this.cnt[s]>this.cnt[top])top=s;return{N:this.N+'',last:this.last.join(' + ')+(this.last.length>1?' = '+this.last.reduce((a,b)=>a+b,0):''),avg:fmt(this.N?this.sum/this.N:0,2)+' (теория '+fmt(3.5*this.v.n,1)+')',top:this.N?top+' ('+this.cnt[top]+' рет)':'—'}}
},
/* ================= БИОЛОГИЯ ================= */
population:{
 lead:'Қоян мен түлкі популяцияларының Лотка–Вольтерра моделі бойынша өзгеруі. Параметрлерді өзгертіп, циклдердің қалай ауысатынын көріңіз.',
 params:[{k:'al',l:'Қоянның көбеюі α',min:0.2,max:2,step:0.05,val:1.1,u:'',d:2},{k:'be',l:'Аулау жиілігі β',min:0.05,max:1,step:0.05,val:0.4,u:'',d:2},{k:'de',l:'Түлкінің өсуі δ',min:0.02,max:0.5,step:0.01,val:0.1,u:'',d:2},{k:'ga',l:'Түлкінің өлімі γ',min:0.1,max:1.5,step:0.05,val:0.4,u:'',d:2},{k:'x0',l:'Қояндар (басында)',min:1,max:40,step:1,val:10,u:'',d:0},{k:'y0',l:'Түлкілер (басында)',min:1,max:40,step:1,val:10,u:'',d:0}],
 btns:[{l:'Қайта ойнату',f:s=>{s.head=0;s.hold=0}},{l:'Кідірту / жалғастыру',f:s=>{s.paused=!s.paused}},{l:'Тепе-теңдік',f:s=>s.setAll({x0:Math.round(s.v.ga/s.v.de),y0:Math.round(s.v.al/s.v.be)})}],
 reads:[{k:'t',l:'Уақыт'},{k:'x',l:'Қояндар'},{k:'y',l:'Түлкілер'},{k:'m',l:'Қоянның ең көп саны'}],
 about:`<div><h2>Модель</h2><p class="f">dx/dt = αx − βxy</p><p class="f">dy/dt = δxy − γy</p><p>x — қояндар, y — түлкілер (жүздеген дарамен). Түлкілер көбейгенде қояндар азаяды, сосын түлкілерге азық жетпей, олар да азаяды. Қояндар қайта көбейеді де, цикл қайталанады.</p></div>
 <div><h2>Тапсырмалар</h2><ol><li>Түлкі популяциясының шыңы қоянның шыңынан кейін келе ме, бұрын ба? Неге?</li><li>«Тепе-теңдік» батырмасын басыңыз (x* = γ/δ, y* = α/β). Графиктер неге түзу болып қалады?</li><li>α-ны арттырсаңыз цикл жиілей ме?</li><li>Табиғаттағы осындай мысалдар келтіріңіз (сілеусін мен ақ қоян).</li></ol></div>`,
 init(){this.paused=false;this.calc()},
 onParam(){this.calc()},
 calc(){const{al,be,de,ga,x0,y0}=this.v,h=0.01,Tm=60;const F=(x,y)=>[al*x-be*x*y,de*x*y-ga*y];let x=x0,y=y0;this.ser=[[0,x,y]];
  for(let i=1;i<=Tm/h;i++){const k1=F(x,y),k2=F(x+h/2*k1[0],y+h/2*k1[1]),k3=F(x+h/2*k2[0],y+h/2*k2[1]),k4=F(x+h*k3[0],y+h*k3[1]);x+=h/6*(k1[0]+2*k2[0]+2*k3[0]+k4[0]);y+=h/6*(k1[1]+2*k2[1]+2*k3[1]+k4[1]);if(i%5===0)this.ser.push([i*h,x,y])}
  this.Tm=Tm;this.max=Math.max(...this.ser.map(p=>Math.max(p[1],p[2])));this.mx=Math.max(...this.ser.map(p=>p[1]));this.head=0;this.hold=0},
 step(dt){if(this.paused)return;if(this.head<this.Tm)this.head=Math.min(this.Tm,this.head+dt*6);else if((this.hold+=dt)>2){this.head=0;this.hold=0}},
 at(){return this.ser[Math.min(this.ser.length-1,Math.round(this.head/0.05))]},
 draw(c,W,H,k){
  const m={l:46,r:W<520?60:80,t:20,b:34},gw=W-m.l-m.r,gh=H-m.t-m.b,Ym=nice(this.max/4)*Math.ceil(this.max/nice(this.max/4)),X=t=>m.l+t/this.Tm*gw,Y=v=>m.t+gh-v/Ym*gh;
  const st=nice(Ym/5);c.lineWidth=1;c.strokeStyle=k.grid;c.fillStyle=k.mute;c.font='13px "PT Sans",sans-serif';c.textAlign='right';c.textBaseline='middle';
  c.beginPath();for(let v=0;v<=Ym+1e-9;v+=st){c.moveTo(m.l,Y(v));c.lineTo(m.l+gw,Y(v));c.fillText(+v.toFixed(1)+'',m.l-8,Y(v))}c.stroke();
  c.textAlign='center';c.textBaseline='top';const ts=W<520?20:10;for(let t=0;t<=this.Tm;t+=ts)c.fillText(t+'',X(t),m.t+gh+8);c.textAlign='right';c.textBaseline='bottom';c.fillText('уақыт',m.l+gw,m.t+gh-4);
  const line=(idx,col,end,w,al)=>{c.globalAlpha=al;c.strokeStyle=col;c.lineWidth=w;c.beginPath();const n=Math.min(this.ser.length-1,Math.round(end/0.05));for(let i=0;i<=n;i++){const p=this.ser[i];i?c.lineTo(X(p[0]),Y(p[idx])):c.moveTo(X(p[0]),Y(p[idx]))}c.stroke();c.globalAlpha=1};
  line(1,k.acc,this.Tm,2,0.2);line(2,FOX,this.Tm,2,0.2);line(1,k.acc,this.head,3.5,1);line(2,FOX,this.head,3.5,1);
  const p=this.at();c.strokeStyle=k.mute;c.lineWidth=1;c.beginPath();c.moveTo(X(p[0]),m.t);c.lineTo(X(p[0]),m.t+gh);c.stroke();
  disc(c,X(p[0]),Y(p[1]),6,k.acc);disc(c,X(p[0]),Y(p[2]),6,FOX);
  let ly1=Y(p[1]),ly2=Y(p[2]);if(Math.abs(ly1-ly2)<18){const mid=(ly1+ly2)/2,s=ly1<ly2?-1:1;ly1=mid+9*s;ly2=mid-9*s}
  const lx=X(p[0])+10,al=lx>W-70?'right':'left',lx2=al==='right'?X(p[0])-10:lx;
  label(c,'қоян',lx2,ly1,k,al,'middle');label(c,'түлкі',lx2,ly2,k,al,'middle');
 },
 read(){const p=this.at();return{t:fmt(p[0],1),x:fmt(p[1],1),y:fmt(p[2],1),m:fmt(this.mx,1)}}
},
photosynthesis:{
 lead:'Судағы элодея өсімдігі жарықта оттек бөледі. Жарық, көмірқышқыл газы және температура фотосинтез жылдамдығына қалай әсер етеді?',
 params:[{k:'L',l:'Жарық қарқындылығы',min:0,max:100,step:1,val:70,u:'%',d:0},{k:'C',l:'CO₂ концентрациясы',min:0.01,max:0.1,step:0.01,val:0.04,u:'%',d:2},{k:'T',l:'Температура',min:0,max:45,step:1,val:25,u:'°C',d:0}],
 btns:[{l:'Шамды өшіру',f:s=>s.set('L',0)},{l:'Күн сәулесі',f:s=>s.set('L',100)},{l:'Ауадағы CO₂',f:s=>s.set('C',0.04)},{l:'Ыстық су 40 °C',f:s=>s.set('T',40)}],
 reads:[{k:'r',l:'Фотосинтез жылдамдығы'},{k:'b',l:'O₂ көпіршіктері'},{k:'lim',l:'Шектеуші фактор'},{k:'n',l:'Барлық көпіршік'}],
 about:`<div><h2>Теңдеу</h2><p class="f">6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂</p><p>Реакция жарықта, хлорофилл қатысуымен жүреді. Жылдамдықты ең аз жеткілікті фактор шектейді (шектеуші фактор). Ферменттер 25 °C шамасында жақсы жұмыс істейді, тым ыстықта бұзылады.</p><p>Бұл оқу моделі: сандар шамамен алынған.</p></div>
 <div><h2>Тапсырмалар</h2><ol><li>Жарықты өшірсеңіз көпіршіктер неге тоқтайды?</li><li>Жарық 100% болғанда CO₂ арттыру жылдамдықты өзгерте ме?</li><li>Қай температурада фотосинтез ең жылдам жүреді?</li><li>Жылыжайларда CO₂ мөлшерін неге арттырады?</li></ol></div>`,
 init(){this.b=[];this.acc=0;this.n=0;this.t=0},
 f(){const l=this.v.L/100,co=this.v.C/0.1,tf=Math.exp(-(((this.v.T-25)/10)**2));return{l,co,tf,r:Math.min(l,co)*tf}},
 step(dt){this.t+=dt;const{r}=this.f();this.acc+=dt*r*2;while(this.acc>=1){this.acc--;this.n++;const lv=this.leaves||[[0,0]];const p=lv[Math.floor(Math.random()*lv.length)];this.b.push({x:p[0],y:p[1],ph:Math.random()*6,r:3+Math.random()*3})}
  for(const q of this.b){q.y-=dt*70;q.x+=Math.sin(this.t*3+q.ph)*0.4}this.b=this.b.filter(q=>q.y>(this.surf||0))},
 draw(c,W,H,k){const{l}=this.f(),bx=W*0.38,bw=Math.min(W*0.5,300),top=H*0.12,bot=H-26,surf=top+20;this.surf=surf;
  /* lamp */
  const lx=Math.max(50,bx-90),ly=H*0.42;c.strokeStyle=k.ink;c.lineWidth=5;c.beginPath();c.moveTo(lx-20,bot);c.lineTo(lx-20,ly-40);c.lineTo(lx,ly-20);c.stroke();
  c.fillStyle=k.ink;c.beginPath();c.moveTo(lx-6,ly-34);c.lineTo(lx+26,ly-10);c.lineTo(lx+10,ly+14);c.lineTo(lx-22,ly-10);c.closePath();c.fill();
  if(l>0){const g=c.createRadialGradient(lx+22,ly+6,4,lx+22,ly+6,bw*0.9);g.addColorStop(0,`rgba(255,212,59,${0.85*l})`);g.addColorStop(1,'rgba(255,212,59,0)');c.fillStyle=g;c.beginPath();c.moveTo(lx+18,ly+2);c.lineTo(bx+bw,top);c.lineTo(bx+bw,bot);c.closePath();c.fill()}
  disc(c,lx+16,ly+6,9,l>0?'#ffd43b':k.mute);
  /* beaker */
  c.fillStyle='rgba(116,192,252,.28)';c.fillRect(bx,surf,bw,bot-surf);c.strokeStyle=k.ink;c.lineWidth=3;c.beginPath();c.moveTo(bx,top);c.lineTo(bx,bot);c.lineTo(bx+bw,bot);c.lineTo(bx+bw,top);c.stroke();
  /* plant */
  const px=bx+bw*0.45,ph=(bot-surf)*0.8,lv=[];c.strokeStyle='#2b8a3e';c.lineWidth=5;c.beginPath();c.moveTo(px,bot);for(let i=0;i<=20;i++){const y=bot-ph*i/20;c.lineTo(px+Math.sin(i*0.6)*8,y)}c.stroke();
  for(let i=2;i<=19;i+=1.5){const y=bot-ph*i/20,x=px+Math.sin(i*0.6)*8,s=i%3<1.5?1:-1;c.save();c.translate(x,y);c.rotate(s*0.9);c.fillStyle=i%2?'#40c057':'#2f9e44';c.beginPath();c.ellipse(s*12,0,14,5,0,0,TAU);c.fill();c.restore();lv.push([x+s*20,y-8])}
  this.leaves=lv;
  for(const q of this.b){c.strokeStyle=k.ink;c.lineWidth=1.2;c.fillStyle='rgba(255,255,255,.75)';c.beginPath();c.arc(q.x,q.y,q.r,0,TAU);c.fill();c.stroke()}
  /* thermometer */
  const tx=bx+bw-24,th=(bot-surf)*0.7,ty=bot-16;c.fillStyle=k.bg;c.strokeStyle=k.ink;c.lineWidth=2;c.beginPath();c.roundRect(tx-6,ty-th,12,th,6);c.fill();c.stroke();
  const fl=th*clamp(this.v.T/50,0.05,1);c.fillStyle='#e03131';c.fillRect(tx-3,ty-fl,6,fl);disc(c,tx,ty+2,9,'#e03131');label(c,this.v.T+' °C',tx-12,ty-th+10,k,'right','middle',13);
  label(c,'O₂',px+34,surf+20,k,'left','middle',16);
 },
 read(){const f=this.f(),names=[[f.l,'Жарық'],[f.co,'CO₂ мөлшері'],[f.tf,'Температура']].sort((a,b)=>a[0]-b[0]);return{r:fmt(f.r*100,0)+'%',b:'≈ '+Math.round(f.r*120)+' / мин',lim:f.r<0.98?names[0][1]:'Жоқ (максимум)',n:this.n+''}}
},
mendel:{
 lead:'Бұршақ дәнінің түсі: сары (A) — доминантты, жасыл (a) — рецессивті белгі. Ата-аналардың генотипін таңдап, Пеннет торы бойынша ұрпақты болжаңыз.',
 params:[{k:'p1',l:'Аналық өсімдік',min:0,max:2,step:1,val:1,opts:['AA (сары)','Aa (сары)','aa (жасыл)']},{k:'p2',l:'Аталық өсімдік',min:0,max:2,step:1,val:1,opts:['AA (сары)','Aa (сары)','aa (жасыл)']}],
 btns:[{l:'100 ұрпақ өсіру',f:s=>s.grow()},{l:'I заң: AA × aa',f:s=>s.setAll({p1:0,p2:2})},{l:'II заң: Aa × Aa',f:s=>s.setAll({p1:1,p2:1})},{l:'Талдаушы: Aa × aa',f:s=>s.setAll({p1:1,p2:2})}],
 reads:[{k:'g',l:'Генотип бойынша'},{k:'f',l:'Фенотип бойынша'},{k:'e',l:'Тәжірибе (100 ұрпақ)'},{k:'p',l:'Сары болу ықтималдығы'}],
 about:`<div><h2>Мендель заңдары</h2><p class="f">I заң: AA × aa → барлығы Aa</p><p class="f">II заң: Aa × Aa → 3 : 1</p><p>Әр ата-ана ұрпаққа бір аллельден береді (гамета). Доминантты аллель (A) бар болса, белгі сары болады. Тек aa генотипінде жасыл белгі көрінеді.</p></div>
 <div><h2>Тапсырмалар</h2><ol><li>AA × aa будандастырғанда неге жасыл ұрпақ болмайды?</li><li>Aa × Aa кезінде 100 ұрпақтың шамамен нешеуі жасыл болады?</li><li>Сары өсімдіктің генотипін қалай анықтауға болады (талдаушы будандастыру)?</li><li>Тәжірибе нәтижесі неге 75 : 25 болып дәл шықпайды?</li></ol></div>`,
 G:['AA','Aa','aa'],
 init(){this.grow()},
 onParam(){this.grow()},
 cells(){const a=this.G[this.v.p1],b=this.G[this.v.p2],out=[];for(const x of a)for(const y of b)out.push([x,y].sort().join(''));return{a,b,out}},
 grow(){const a=this.G[this.v.p1],b=this.G[this.v.p2];this.kids=Array.from({length:100},()=>[a[Math.random()*2|0],b[Math.random()*2|0]].sort().join(''))},
 draw(c,W,H,k){const{a,b,out}=this.cells(),wide=W>=600,S=wide?Math.min(H-60,W*0.46):Math.min(W-40,H*0.5),cs=S/3,ox=wide?20:(W-S)/2,oy=wide?(H-S)/2+10:14;
  const Yc='#fcc419',Gc='#51cf66';
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){const x=ox+j*cs,y=oy+i*cs;if(i===0&&j===0)continue;const head=i===0||j===0;c.fillStyle=head?k.grid:k.bg;c.strokeStyle=k.line;c.lineWidth=2;c.fillRect(x+3,y+3,cs-6,cs-6);c.strokeRect(x+3,y+3,cs-6,cs-6);
   if(head){const g=i===0?b[j-1]:a[i-1];label(c,g,x+cs/2,y+cs/2,k,'center','middle',Math.round(cs*0.28))}
   else{const gt=out[(i-1)*2+(j-1)];disc(c,x+cs/2,y+cs*0.42,cs*0.2,gt.includes('A')?Yc:Gc);label(c,gt,x+cs/2,y+cs*0.82,k,'center','middle',Math.round(cs*0.17))}}
  label(c,'♀ \\ ♂',ox+cs/2,oy+cs/2,k,'center','middle',Math.round(cs*0.18),k.mute);
  const n=this.kids.length,gx=wide?ox+S+40:20,gy=wide?oy:oy+S+24,gw=wide?W-gx-20:W-40,gh=wide?S:H-gy-30,cell=Math.min(gw/10,gh/10.8);
  label(c,'100 ұрпақ',gx,gy-6,k,'left','alphabetic',14,k.mute);
  this.kids.forEach((g,i)=>disc(c,gx+(i%10+0.5)*cell,gy+(Math.floor(i/10)+0.5)*cell+4,cell*0.38,g.includes('A')?Yc:Gc));
 },
 ratio(cnts){const v=cnts.filter(x=>x>0),g=v.reduce((p,q)=>gcd(p,q));return v.map(x=>x/g)},
 read(){const{out}=this.cells(),order=['AA','Aa','aa'],gc=order.map(g=>out.filter(x=>x===g).length),gr=this.ratio(gc),names=order.filter((g,i)=>gc[i]>0);
  const ye=out.filter(x=>x.includes('A')).length,ph=[[ye,'сары'],[4-ye,'жасыл']].filter(x=>x[0]>0),pr=this.ratio(ph.map(x=>x[0])),ky=this.kids.filter(x=>x.includes('A')).length;
  return{g:names.map((g,i)=>gr[i]+' '+g).join(' : '),f:ph.map((x,i)=>pr[i]+' '+x[1]).join(' : '),e:ky+' сары : '+(100-ky)+' жасыл',p:fmt(ye/4*100,0)+'%'}}
},
/* ================= ИНФОРМАТИКА ================= */
binary:{
 lead:'Әр шамды басып, битті қосыңыз немесе өшіріңіз. Екілік сан ондық, он алтылық санға және таңбаға қалай айналатынын көріңіз.',
 params:[{k:'n',l:'Ондық сан',min:0,max:255,step:1,val:77,u:'',d:0}],
 btns:[{l:'0',f:s=>s.set('n',0)},{l:'+1',f:s=>s.set('n',(s.v.n+1)%256)},{l:'255',f:s=>s.set('n',255)},{l:'Кездейсоқ',f:s=>s.set('n',Math.floor(Math.random()*256))},{l:'«A» әрпі',f:s=>s.set('n',65)}],
 reads:[{k:'d',l:'Ондық (10)'},{k:'b',l:'Екілік (2)'},{k:'h',l:'Он алтылық (16)'},{k:'ch',l:'ASCII таңбасы'}],
 about:`<div><h2>Екілік санау жүйесі</h2><p class="f">1001101₂ = 64 + 8 + 4 + 1 = 77₁₀</p><p class="f">1 байт = 8 бит, 2⁸ = 256 мән</p><p>Әр разряд екінің дәрежесіне тең: оңнан солға қарай 1, 2, 4, 8, 16, 32, 64, 128. Компьютер барлық деректі — сандарды, мәтінді, суретті — нөлдер мен бірліктер түрінде сақтайды.</p></div>
 <div><h2>Тапсырмалар</h2><ol><li>25 санын екілік жүйеде жазыңыз.</li><li>Бір байтқа сиятын ең үлкен сан қандай?</li><li>Санға 1 қосқанда биттер қалай өзгереді? «+1» батырмасын бірнеше рет басыңыз.</li><li>«A» әрпінің коды 65. «B» әрпінің екілік коды қандай?</li></ol></div>`,
 init(){},
 lay(W,H){const cw=Math.min(84,(W-32)/8),x0=(W-cw*8)/2,y0=H*0.3;return{cw,x0,y0}},
 pointer(t,x,y,W,H){if(t!=='down')return false;const{cw,x0,y0}=this.lay(W,H);if(y<y0-30||y>y0+cw+40)return false;const i=Math.floor((x-x0)/cw);if(i<0||i>7)return false;this.set('n',this.v.n^(1<<(7-i)));return false},
 draw(c,W,H,k){const{cw,x0,y0}=this.lay(W,H),n=this.v.n,r=cw*0.34;
  for(let i=0;i<8;i++){const bit=(n>>(7-i))&1,cx=x0+i*cw+cw/2,cy=y0+cw/2;
   label(c,String(2**(7-i)),cx,y0-16,k,'center','alphabetic',Math.min(16,cw*0.24),k.mute);
   if(bit){const g=c.createRadialGradient(cx,cy,2,cx,cy,r*1.9);g.addColorStop(0,'rgba(255,212,59,.7)');g.addColorStop(1,'rgba(255,212,59,0)');c.fillStyle=g;c.beginPath();c.arc(cx,cy,r*1.9,0,TAU);c.fill()}
   disc(c,cx,cy,r,bit?'#ffd43b':k.grid);c.strokeStyle=k.ink;c.lineWidth=2.5;c.beginPath();c.arc(cx,cy,r,0,TAU);c.stroke();
   c.font=`700 ${Math.round(cw*0.36)}px Rubik,sans-serif`;c.fillStyle=k.ink;c.textAlign='center';c.textBaseline='middle';c.fillText(bit,cx,cy+cw*0.62)}
  const parts=[];for(let i=7;i>=0;i--)if((n>>i)&1)parts.push(2**i);
  const expr=(parts.length?parts.join(' + '):'0')+' = '+n;label(c,expr,W/2,y0+cw*1.85,k,'center','middle',Math.min(22,W/(expr.length*0.6)));
  label(c,'Шамды басып, битті өзгертіңіз',W/2,H-18,k,'center','alphabetic',13,k.mute);
 },
 read(){const n=this.v.n;return{d:n+'',b:n.toString(2).padStart(8,'0'),h:n.toString(16).toUpperCase().padStart(2,'0'),ch:n>=32&&n<127?'«'+String.fromCharCode(n)+'»':'басылмайтын таңба'}}
},
sort:{
 lead:'Алгоритм бағаналарды қадам сайын салыстырып, орындарын ауыстырады. Әр алгоритмнің салыстырулар санын салыстырыңыз.',
 params:[{k:'alg',l:'Алгоритм',min:0,max:2,step:1,val:0,opts:['Көпіршікті сұрыптау','Таңдау арқылы сұрыптау','Кірістіру арқылы сұрыптау']},{k:'n',l:'Элементтер саны',min:6,max:40,step:1,val:16,u:'',d:0},{k:'sp',l:'Жылдамдық',min:1,max:40,step:1,val:8,u:'қадам/с',d:0}],
 btns:[{l:'Бастау / кідірту',f:s=>{if(s.done)s.shuffle();s.run=!s.run}},{l:'Бір қадам',f:s=>{s.run=false;s.next()}},{l:'Араластыру',f:s=>s.shuffle()}],
 reads:[{k:'c',l:'Салыстыру'},{k:'s',l:'Алмастыру'},{k:'st',l:'Күйі'},{k:'w',l:'Ең нашар жағдай'}],
 about:`<div><h2>Алгоритмдер</h2><p class="f">Көпіршікті: көрші элементтерді салыстырады</p><p class="f">Таңдау: ең кішісін тауып, басына қояды</p><p class="f">Кірістіру: әр элементті өз орнына енгізеді</p><p>Үшеуінің де ең нашар жағдайдағы күрделілігі O(n²): n элемент үшін шамамен n(n−1)/2 салыстыру. Қызғылт сары — қазір салыстырылып жатқан элементтер.</p></div>
 <div><h2>Тапсырмалар</h2><ol><li>16 элементке қай алгоритм ең аз алмастыру жасайды?</li><li>Элементтер санын 2 есе арттырсаңыз, салыстыру неше есе өседі?</li><li>Сұрыпталған тізімге кірістіру алгоритмі неше салыстыру жасайды?</li><li>Көпіршікті сұрыптау неге осылай аталған?</li></ol></div>`,
 init(){this.shuffle()},
 onParam(k){if(k!=='sp')this.shuffle()},
 shuffle(){const n=this.v.n;this.a=Array.from({length:n},(_,i)=>i+1);for(let i=n-1;i>0;i--){const j=Math.random()*(i+1)|0;[this.a[i],this.a[j]]=[this.a[j],this.a[i]]}
  this.cmp=0;this.swp=0;this.hi=[];this.done=false;this.run=false;this.acc=0;this.gen=[this.bubble,this.select,this.insert][this.v.alg].call(this,this.a)},
 *bubble(a){for(let i=0;i<a.length-1;i++){let sw=false;for(let j=0;j<a.length-1-i;j++){yield['c',j,j+1];if(a[j]>a[j+1]){[a[j],a[j+1]]=[a[j+1],a[j]];sw=true;yield['s',j,j+1]}}if(!sw)return}},
 *select(a){for(let i=0;i<a.length-1;i++){let m=i;for(let j=i+1;j<a.length;j++){yield['c',m,j];if(a[j]<a[m])m=j}if(m!==i){[a[i],a[m]]=[a[m],a[i]];yield['s',i,m]}}},
 *insert(a){for(let i=1;i<a.length;i++){let j=i;while(j>0){yield['c',j-1,j];if(a[j-1]>a[j]){[a[j-1],a[j]]=[a[j],a[j-1]];yield['s',j-1,j];j--}else break}}},
 next(){if(this.done)return;const r=this.gen.next();if(r.done){this.done=true;this.run=false;this.hi=[];return}const[t,i,j]=r.value;this.hi=[i,j,t];t==='c'?this.cmp++:this.swp++},
 step(dt){if(!this.run)return;this.acc+=dt*this.v.sp;while(this.acc>=1&&!this.done){this.acc--;this.next()}},
 draw(c,W,H,k){const n=this.a.length,m=20,bw=(W-2*m)/n,gh=H-70;
  this.a.forEach((v,i)=>{const h=v/n*gh,x=m+i*bw,hl=this.hi[0]===i||this.hi[1]===i;c.fillStyle=this.done?'#2f9e44':hl?(this.hi[2]==='s'?'#e03131':'#f59f00'):k.acc;c.fillRect(x+bw*0.1,H-36-h,bw*0.8,h);
   if(n<=20)label(c,String(v),x+bw/2,H-36-h-6,k,'center','alphabetic',13)});
  c.strokeStyle=k.ink;c.lineWidth=2;c.beginPath();c.moveTo(m,H-35);c.lineTo(W-m,H-35);c.stroke();
  label(c,this.done?'Сұрыпталды!':this.hi[2]==='s'?'Орындарын ауыстыру':this.hi[2]==='c'?'Салыстыру':'«Бастау» батырмасын басыңыз',m,24,k,'left','alphabetic',15);
 },
 read(){const n=this.a.length;return{c:this.cmp+'',s:this.swp+'',st:this.done?'Аяқталды':this.run?'Жұмыс істеп тұр':'Тоқтап тұр',w:fmt(n*(n-1)/2,0)+' салыстыру'}}
},
/* ================= ГЕОГРАФИЯ ================= */
seasons:{
 lead:'Жер осі орбита жазықтығына 66,5° көлбеу (тікке қарағанда 23,5°). Сондықтан жыл бойы Күннің биіктігі мен күннің ұзақтығы өзгереді. Күн мен ендікті таңдаңыз.',
 params:[{k:'day',l:'Жылдың күні',min:1,max:365,step:1,val:172,u:'',d:0,fmt:v=>null},{k:'lat',l:'Ендік φ',min:0,max:80,step:0.5,val:51,u:'° с.е.',d:1}],
 btns:[{l:'Жыл бойы айналдыру',f:s=>{s.spin=!s.spin}},{l:'Астана 51°',f:s=>s.set('lat',51)},{l:'Алматы 43°',f:s=>s.set('lat',43)},{l:'Экватор',f:s=>s.set('lat',0)},{l:'Полярлық шеңбер',f:s=>s.set('lat',66.5)}],
 reads:[{k:'date',l:'Күні'},{k:'len',l:'Күн ұзақтығы'},{k:'alt',l:'Түскі Күн биіктігі'},{k:'sea',l:'Жыл мезгілі (Солт. жарты шар)'}],
 about:`<div><h2>Формулалар</h2><p class="f">h = 90° − φ + δ</p><p class="f">δ ≈ −23,44°·cos(360°·(N+10)/365)</p><p>h — түскі Күн биіктігі, φ — ендік, δ — Күннің еңісі (күн мен түннің теңелуінде 0°, жазғы күн тоқырауда +23,44°). Күн ұзақтығы cos ω = −tg φ·tg δ формуласымен есептеледі.</p></div>
 <div><h2>Тапсырмалар</h2><ol><li>Астанада 22 желтоқсанда күн неше сағатқа созылады? 22 маусымда ше?</li><li>Экваторда күн ұзақтығы жыл бойы неге өзгермейді?</li><li>Полярлық шеңберден солтүстікте маусымда не болады?</li><li>Жер Күнге жақындағанда (қаңтар) неге бізде қыс?</li></ol></div>`,
 M:['қаңтар','ақпан','наурыз','сәуір','мамыр','маусым','шілде','тамыз','қыркүйек','қазан','қараша','желтоқсан'],ML:[31,28,31,30,31,30,31,31,30,31,30,31],
 init(){this.spin=false;const d=new Date(),s=new Date(d.getFullYear(),0,0);this.set('day',clamp(Math.floor((d-s)/864e5),1,365))},
 step(dt){if(this.spin)this.set('day',(this.v.day+dt*30-1)%365+1)},
 date(N){N=Math.round(N);let m=0;while(m<11&&N>this.ML[m]){N-=this.ML[m];m++}return N+' '+this.M[m]},
 dec(){return-23.44*Math.cos(TAU*(this.v.day+10)/365)},
 len(){const x=-Math.tan(this.v.lat*D2R)*Math.tan(this.dec()*D2R);if(x<=-1)return 24;if(x>=1)return 0;return 2*Math.acos(x)/D2R/15},
 draw(c,W,H,k){const wide=W>=600,ow=wide?W*0.6:W,oh=wide?H:H*0.55,cx=ow/2,cy=oh/2,rx=ow/2-50,ry=Math.min(oh/2-40,rx*0.38);
  c.setLineDash([5,6]);c.strokeStyle=k.mute;c.lineWidth=1.5;c.beginPath();c.ellipse(cx,cy,rx,ry,0,0,TAU);c.stroke();c.setLineDash([]);
  const g=c.createRadialGradient(cx,cy,4,cx,cy,46);g.addColorStop(0,'#fff3bf');g.addColorStop(0.5,'#ffd43b');g.addColorStop(1,'rgba(255,212,59,0)');c.fillStyle=g;c.beginPath();c.arc(cx,cy,46,0,TAU);c.fill();disc(c,cx,cy,22,'#fcc419');
  for(const[d,t]of[[172,'22 маусым'],[355,'22 желтоқсан'],[80,'21 наурыз'],[266,'23 қыркүйек']]){const a=Math.PI+TAU*(d-172)/365,x=cx+rx*Math.cos(a),y=cy+ry*Math.sin(a);disc(c,x,y,3,k.mute);label(c,t,x,y+(Math.sin(a)>0.5?26:Math.sin(a)<-0.5?-14:-18),k,'center','alphabetic',13,k.mute)}
  const a=Math.PI+TAU*(this.v.day-172)/365,ex=cx+rx*Math.cos(a),ey=cy+ry*Math.sin(a),R=Math.max(14,Math.min(26,ry*0.45)),sa=Math.atan2(cy-ey,cx-ex);
  disc(c,ex,ey,R,'#4dabf7');c.fillStyle='rgba(10,20,40,.6)';c.beginPath();c.arc(ex,ey,R,sa+Math.PI/2,sa+Math.PI*1.5);c.closePath();c.fill();
  const tl=23.44*D2R;c.strokeStyle=k.ink;c.lineWidth=2;c.beginPath();c.moveTo(ex-Math.sin(tl)*(R+10),ey+Math.cos(tl)*(R+10));c.lineTo(ex+Math.sin(tl)*(R+10),ey-Math.cos(tl)*(R+10));c.stroke();label(c,'С',ex+Math.sin(tl)*(R+18),ey-Math.cos(tl)*(R+18),k,'center','middle',12);
  /* sun altitude panel */
  const px=wide?ow+10:20,pw=wide?W-ow-30:W-40,py=wide?40:oh+10,ph=wide?H*0.5:H-oh-60,gx=px+pw*0.2,gy=py+ph,alt=clamp(90-this.v.lat+this.dec(),-10,90),L=Math.min(pw*0.7,ph*0.95);
  c.strokeStyle=k.ink;c.lineWidth=2;c.beginPath();c.moveTo(px,gy);c.lineTo(px+pw,gy);c.stroke();label(c,'көкжиек',px+pw,gy+16,k,'right','alphabetic',13,k.mute);
  c.fillStyle=k.ink;c.fillRect(gx-3,gy-16,6,16);disc(c,gx,gy-20,5,k.ink);
  if(alt>0){const sx=gx+L*Math.cos(alt*D2R),sy=gy-L*Math.sin(alt*D2R);c.setLineDash([4,4]);c.strokeStyle='#f59f00';c.beginPath();c.moveTo(gx,gy);c.lineTo(sx,sy);c.stroke();c.setLineDash([]);disc(c,sx,sy,12,'#fcc419');
   c.strokeStyle=k.acc;c.lineWidth=2;c.beginPath();c.arc(gx,gy,40,-alt*D2R,0);c.stroke();label(c,'h = '+fmt(alt,1)+'°',gx+48,gy-12,k)}
  else label(c,'Күн көкжиектен шықпайды',px+pw/2,gy-30,k,'center');
  const bl=this.len(),by=wide?gy+50:H-30,bw=pw;c.fillStyle='#1b2b4b';c.fillRect(px,by,bw,16);c.fillStyle='#ffd43b';c.fillRect(px+bw*(0.5-bl/48),by,bw*bl/24,16);
  label(c,'00:00',px,by+32,k,'left','alphabetic',12,k.mute);label(c,'12:00',px+bw/2,by+32,k,'center','alphabetic',12,k.mute);label(c,'24:00',px+bw,by+32,k,'right','alphabetic',12,k.mute);
 },
 read(){const L=this.len(),h=Math.floor(L),m=Math.round((L-h)*60),d=Math.round(this.v.day);const mo=this.date(d).split(' ')[1],i=this.M.indexOf(mo);
  return{date:this.date(d),len:L>=24?'24 сағ (полярлық күн)':L<=0?'0 (полярлық түн)':h+' сағ '+m+' мин',alt:fmt(Math.max(0,90-this.v.lat+this.dec()),1)+'°',sea:['Қыс','Қыс','Көктем','Көктем','Көктем','Жаз','Жаз','Жаз','Күз','Күз','Күз','Қыс'][i]}}
},
moon:{
 lead:'Ай Жерді шамамен 29,5 күнде айналып шығады. Айдың Күн жарықтандырған жартысы әрқашан Күнге қарайды, ал біз оның әр түрлі бөлігін көреміз.',
 params:[{k:'d',l:'Ай жасы (жаңа айдан бері)',min:0,max:29.5,step:0.5,val:7.5,u:'күн',d:1}],
 btns:[{l:'Айналдыру',f:s=>{s.spin=!s.spin}},{l:'Жаңа ай',f:s=>s.set('d',0)},{l:'Бірінші ширек',f:s=>s.set('d',7.5)},{l:'Толған ай',f:s=>s.set('d',14.5)},{l:'Соңғы ширек',f:s=>s.set('d',22)}],
 reads:[{k:'ph',l:'Фаза'},{k:'il',l:'Жарықтанған бөлігі'},{k:'next',l:'Толған айға дейін'},{k:'vis',l:'Қашан көрінеді'}],
 about:`<div><h2>Ай фазалары</h2><p class="f">Синодтық ай ≈ 29,53 күн</p><p class="f">Жарықтанған үлес = (1 − cos θ) / 2</p><p>Жаңа айда Ай Күн мен Жердің арасында тұрады, біз оның қараңғы жағын көреміз. Толған айда Жер Күн мен Айдың арасында болады. Солтүстік жарты шарда өсіп келе жатқан Ай оң жағынан жарықтанады.</p></div>
 <div><h2>Тапсырмалар</h2><ol><li>Толған ай кешке қай жақтан шығады?</li><li>Ай тұтылуы қай фазада болуы мүмкін? Күн тұтылуы ше?</li><li>Неліктен біз Айдың тек бір жағын ғана көреміз?</li><li>Бірінші ширектен толған айға дейін неше күн өтеді?</li></ol></div>`,
 init(){this.spin=false},
 step(dt){if(this.spin)this.set('d',(this.v.d+dt*2)%29.5)},
 th(){return TAU*this.v.d/29.53},
 draw(c,W,H,k){const wide=W>=600,th=this.th(),lit='#ffe8a3',dark='#2b3040';
  const ow=wide?W*0.55:W,oh=wide?H:H*0.5,ex=ow/2,ey=oh/2,R=Math.min(ow,oh)/2-50;
  for(let i=0;i<5;i++){const y=ey-R+i*R/2;arrow(c,ow-6,y,ow-46,y,'#f59f00',2)}label(c,'Күн сәулесі',ow-8,ey-R-14,k,'right','alphabetic',13,k.mute);
  c.setLineDash([4,6]);c.strokeStyle=k.mute;c.lineWidth=1.5;c.beginPath();c.arc(ex,ey,R,0,TAU);c.stroke();c.setLineDash([]);
  disc(c,ex,ey,22,'#4dabf7');c.fillStyle='rgba(10,20,40,.6)';c.beginPath();c.arc(ex,ey,22,Math.PI/2,Math.PI*1.5);c.closePath();c.fill();label(c,'Жер',ex,ey+40,k,'center');
  const mx=ex+R*Math.cos(th),my=ey-R*Math.sin(th);disc(c,mx,my,13,dark);c.fillStyle=lit;c.beginPath();c.arc(mx,my,13,-Math.PI/2,Math.PI/2);c.closePath();c.fill();c.strokeStyle=k.ink;c.lineWidth=1.5;c.beginPath();c.arc(mx,my,13,0,TAU);c.stroke();
  c.setLineDash([3,4]);c.strokeStyle=k.mute;c.beginPath();c.moveTo(ex,ey);c.lineTo(mx,my);c.stroke();c.setLineDash([]);
  /* view from Earth */
  const vx=wide?ow+(W-ow)/2:W/2,vy=wide?H/2:oh+(H-oh)/2,VR=Math.min(wide?(W-ow)/2-24:W/2-30,wide?H/2-50:(H-oh)/2-30),c0=Math.cos(th),wax=th<Math.PI;
  c.fillStyle='#0b1020';c.beginPath();c.roundRect(vx-VR-16,vy-VR-16,2*VR+32,2*VR+32,16);c.fill();
  c.save();c.beginPath();c.arc(vx,vy,VR,0,TAU);c.clip();c.fillStyle=dark;c.fillRect(vx-VR,vy-VR,2*VR,2*VR);
  c.fillStyle=lit;c.beginPath();wax?c.arc(vx,vy,VR,-Math.PI/2,Math.PI/2):c.arc(vx,vy,VR,Math.PI/2,Math.PI*1.5);c.closePath();c.fill();
  c.fillStyle=c0>0?dark:lit;c.beginPath();c.ellipse(vx,vy,Math.max(0.5,VR*Math.abs(c0)),VR,0,0,TAU);c.fill();
  c.fillStyle='rgba(0,0,0,.08)';for(const[a,b,r]of[[-.3,-.2,.18],[.25,.3,.12],[.1,-.45,.09],[-.4,.35,.1]]){c.beginPath();c.arc(vx+a*VR,vy+b*VR,r*VR,0,TAU);c.fill()}c.restore();
  label(c,'Жерден көрінісі',vx,vy-VR-24<14?vy+VR+36:vy-VR-24,k,'center');
 },
 name(){const d=this.v.d;return d<1?'Жаңа ай':d<6.5?'Өсіп келе жатқан орақ':d<8.5?'Бірінші ширек':d<14?'Өсіп келе жатқан ай':d<16?'Толған ай':d<21?'Кеміп келе жатқан ай':d<23?'Соңғы ширек':d<28.5?'Кеміп келе жатқан орақ':'Жаңа ай'},
 read(){const d=this.v.d,f=(1-Math.cos(this.th()))/2;let nx=14.77-d;if(nx<0)nx+=29.53;const v=d<1||d>28.5?'Көрінбейді':d<6.5?'Кешке, батыста':d<8.5?'Түстен кейін және кешке':d<14?'Кешке және түнде':d<16?'Түні бойы':d<23?'Түн ортасынан кейін, таңертең':'Таңертең, шығыста';
  return{ph:this.name(),il:fmt(f*100,0)+'%',next:nx<0.3?'Бүгін':fmt(nx,1)+' күн',vis:v}}
}
};

/* ================= ENGINE ================= */
const ID=new URLSearchParams(location.search).get('id');
const hit=CATALOG.find(c=>c.id===ID);if(hit&&hit.href){location.replace(hit.href);return}
const meta=(hit&&DEF[hit.id]?hit:CATALOG[0]),S=QZ.subj(meta.s),s=Object.assign({id:meta.id,v:{}},DEF[meta.id]);
document.body.style.setProperty('--bar',S.c);document.body.style.setProperty('--acc',`light-dark(${S.c}, color-mix(in srgb, ${S.c} 50%, white))`);
document.title='Quzuqai · '+meta.t;
const app=document.getElementById('app');
const optLabel=(p,v)=>p.opts?(p.opts[v]??''):'';
app.innerHTML=`<section class="head band"><div class="wrap">
 <div class="crumbs"><a href="./">Басты бет</a><span>/</span><a href="./#${S.k}">${S.n}</a><span>/</span><span>${meta.g}</span></div>
 <div class="titlerow"><h1>${meta.t}</h1><button class="btn fav" type="button" id="fav" aria-pressed="false">♡ Таңдаулыға қосу</button></div>
 <p class="lead">${s.lead}</p></div></section>
<section class="stage band"><div class="wrap">
 <div class="fig"><canvas id="cv" role="img" aria-label="${meta.t}"></canvas></div>
 <aside class="panel">
  ${s.params.map(p=>`<label class="ctl" for="i-${p.k}"><span class="row"><span>${p.l}</span><output id="o-${p.k}"></output></span><input type="range" id="i-${p.k}" min="${p.min}" max="${p.max}" step="${p.step}" value="${p.val}"></label>`).join('')}
  <div class="btns">${s.btns.map((b,i)=>`<button type="button" data-b="${i}"${i?'':' class="pri"'}>${b.l}</button>`).join('')}</div>
  <dl class="reads">${s.reads.map(r=>`<div><dt>${r.l}</dt><dd id="r-${r.k}"></dd></div>`).join('')}</dl>
 </aside></div></section>
<section class="about band"><div class="wrap">${s.about}</div></section>`;
s.cv=document.getElementById('cv');
const show=p=>{const o=document.getElementById('o-'+p.k);o.textContent=p.opts?optLabel(p,s.v[p.k]):p.k==='day'&&s.date?s.date(s.v[p.k]):fmt(s.v[p.k],p.d)+(p.u?' '+p.u:'')};
s.set=(k,val)=>{const p=s.params.find(p=>p.k===k);if(!p)return;val=clamp(val,p.min,p.max);s.v[k]=val;document.getElementById('i-'+k).value=val;show(p);s.onParam&&s.onParam(k)};
s.setAll=o=>{for(const k in o)s.set(k,o[k])};
for(const p of s.params){s.v[p.k]=p.val;show(p);document.getElementById('i-'+p.k).addEventListener('input',e=>{s.v[p.k]=+e.target.value;show(p);s.onParam&&s.onParam(p.k)})}
app.querySelectorAll('button[data-b]').forEach(b=>b.addEventListener('click',()=>s.btns[+b.dataset.b].f(s)));
s.init();
if(s.pointer){const pos=e=>{const r=s.cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top,r.width,r.height]};
 s.cv.addEventListener('pointerdown',e=>{if(s.pointer('down',...pos(e)))s.cv.setPointerCapture(e.pointerId)});
 s.cv.addEventListener('pointermove',e=>{const h=s.pointer('move',...pos(e));s.cv.style.cursor=h?'grabbing':'pointer'});
 s.cv.addEventListener('pointerup',e=>s.pointer('up',...pos(e)));s.cv.addEventListener('pointercancel',e=>s.pointer('up',...pos(e)))}

/* favourites, recent, more */
QZ.addRecent(meta.id);
const fav=document.getElementById('fav');
const favState=()=>{const on=QZ.favs().includes(meta.id);fav.setAttribute('aria-pressed',on);fav.textContent=on?'♥ Таңдаулыда':'♡ Таңдаулыға қосу'};
fav.addEventListener('click',()=>{QZ.toggleFav(meta.id);favState()});QZ.onUser(favState);
const others=CATALOG.filter(c=>c.s===meta.s&&c.id!==meta.id);
document.getElementById('moreT').textContent=others.length?S.n+': басқа симуляторлар':'Басқа пәндер';
document.getElementById('more').innerHTML=(others.length?others:CATALOG.filter(c=>c.s!==meta.s).slice(0,6)).map(QZ.card).join('');

/* loop */
const pal={};const keys=['ink','mute','grid','line','acc','bg'];
const colors=()=>{for(const n of keys)pal[n]=getComputedStyle(document.getElementById('k-'+n)).color;return pal};
let last=performance.now();
const frame=now=>{const dt=clamp((now-last)/1000,0,0.05);last=now;
 try{s.step&&s.step(dt)}catch(e){console.error(e)}
 const cv=s.cv,r=cv.getBoundingClientRect(),d=window.devicePixelRatio||1,w=Math.round(r.width*d),h=Math.round(r.height*d);
 if(w&&h){if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}const c=cv.getContext('2d');c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,r.width,r.height);
  try{s.draw(c,r.width,r.height,colors())}catch(e){console.error(e)}
  const o=s.read();for(const k in o){const e=document.getElementById('r-'+k);if(e&&e.textContent!==o[k])e.textContent=o[k]}}
 requestAnimationFrame(frame)};
requestAnimationFrame(frame);
})();
