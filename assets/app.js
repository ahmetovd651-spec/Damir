/* Quzuqai: header, Google sign-in, favourites, catalogue pages */
{
const esc=t=>String(t).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const subj=k=>SUBJECTS.find(s=>s.k===k);
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const LOGO=`<svg width="38" height="38" viewBox="0 0 38 38" aria-hidden="true"><rect width="38" height="38" rx="11" fill="#3b2bd1"/><circle cx="18" cy="18" r="9" fill="none" stroke="#ffd43b" stroke-width="4.5"/><path d="M22 22l8 8" stroke="#ffd43b" stroke-width="4.5" stroke-linecap="round"/><circle cx="18" cy="18" r="3" fill="#fff"/></svg>`;
const card=c=>{const s=subj(c.s);return `<a class="card" href="${c.href||'sim.html?id='+c.id}"><div class="th">${THUMB(c.id,s.c)}</div><b>${c.t}</b><small>${s.n} · ${c.g}</small></a>`};

/* header and footer */
const page=document.body.dataset.page;
const params=new URLSearchParams(location.search);
document.getElementById('top').innerHTML=`<div class="wrap band">
 <a class="logo" href="./">${LOGO}Quzuqai</a>
 <form class="search" id="sform" role="search"><input id="q" type="search" placeholder="Симулятор немесе пән іздеу…" aria-label="Іздеу" autocomplete="off"></form>
 <div id="auth"></div></div>`;
document.getElementById('foot').innerHTML=`<div class="wrap band"><span><b>Quzuqai</b> · мектеп пәндеріне арналған интерактивті симуляторлар</span><span>${SUBJECTS.map(s=>`<a href="./#${s.k}">${s.n}</a>`).join(' · ')}</span><a href="office.html">Студия: агенттер кеңсесі</a></div>`;
const q=document.getElementById('q');q.value=params.get('q')||'';
document.getElementById('sform').addEventListener('submit',e=>{e.preventDefault();if(page==='home')render();else location.href='./?q='+encodeURIComponent(q.value.trim())});
if(page==='home')q.addEventListener('input',()=>render());

/* modal */
const modal=(title,text)=>{const m=document.createElement('div');m.className='modal';m.innerHTML=`<div role="dialog" aria-modal="true"><h3></h3><p></p><button class="btn pri" type="button">Жабу</button></div>`;m.querySelector('h3').textContent=title;m.querySelector('p').textContent=text;m.addEventListener('click',e=>{if(e.target===m||e.target.tagName==='BUTTON')m.remove()});document.body.append(m);m.querySelector('button').focus()};

/* auth: Firebase Google sign-in, active once assets/firebase-config.js is filled in */
const cfg=window.QZ_FIREBASE||{};let user=null,ready=false;const subs=[];
const setUser=u=>{user=u;ready=true;renderAuth();subs.forEach(f=>f(u))};
const loadScript=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.append(s)});
if(cfg.apiKey){const V='10.12.2';loadScript(`https://www.gstatic.com/firebasejs/${V}/firebase-app-compat.js`).then(()=>loadScript(`https://www.gstatic.com/firebasejs/${V}/firebase-auth-compat.js`)).then(()=>{firebase.initializeApp(cfg);firebase.auth().onAuthStateChanged(u=>setUser(u?{uid:u.uid,name:u.displayName||u.email,photo:u.photoURL,email:u.email}:null))}).catch(()=>setUser(null))}else{ready=true}
const login=()=>{if(!cfg.apiKey){modal('Google арқылы кіру әлі қосылмаған','Сайт иесі Firebase баптауын аяқтағаннан кейін Google аккаунтымен кіруге болады. Симуляторлардың бәрі кірмей-ақ жұмыс істейді.');return}
 firebase.auth().signInWithPopup(new firebase.auth.GoogleAuthProvider()).catch(e=>{if(e.code!=='auth/popup-closed-by-user')modal('Кіру сәтсіз аяқталды',e.message)})};
const renderAuth=()=>{const a=document.getElementById('auth');
 if(!user){a.innerHTML=`<button class="btn pri" type="button" id="login"><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path fill="#fff" d="M17.6 9.2c0-.6-.1-1.2-.2-1.8H9v3.4h4.8a4.1 4.1 0 0 1-1.8 2.7v2.2h2.9c1.7-1.6 2.7-3.9 2.7-6.5z"/><path fill="#fff" opacity=".8" d="M9 18c2.4 0 4.5-.8 5.9-2.2L12 13.6c-.8.5-1.8.9-3 .9-2.3 0-4.3-1.6-5-3.7H1v2.3A9 9 0 0 0 9 18z"/><path fill="#fff" opacity=".6" d="M4 10.7a5.4 5.4 0 0 1 0-3.4V5H1a9 9 0 0 0 0 8z"/><path fill="#fff" opacity=".9" d="M9 3.6c1.3 0 2.5.5 3.4 1.3L15 2.4A9 9 0 0 0 1 5l3 2.3c.7-2.1 2.7-3.7 5-3.7z"/></svg><span class="lg">Google арқылы кіру</span><span class="sm">Кіру</span></button>`;a.querySelector('#login').onclick=login;return}
 const first=esc((user.name||'').split(' ')[0]);
 a.innerHTML=`<button class="btn" type="button" id="me" aria-expanded="false">${user.photo?`<img src="${esc(user.photo)}" alt="" referrerpolicy="no-referrer">`:''}${first}</button><div class="menu" id="menu" hidden><b>${esc(user.name)}</b><small>${esc(user.email||'')}</small><a class="btn" href="./#fav">Таңдаулылар</a><button class="btn" type="button" id="out">Шығу</button></div>`;
 const me=a.querySelector('#me'),mn=a.querySelector('#menu');me.onclick=()=>{mn.hidden=!mn.hidden;me.setAttribute('aria-expanded',!mn.hidden)};
 a.querySelector('#out').onclick=()=>firebase.auth().signOut()};
renderAuth();
document.addEventListener('click',e=>{const mn=document.getElementById('menu');if(mn&&!mn.hidden&&!e.target.closest('#auth'))mn.hidden=true});

/* favourites (per Google account, kept in this browser) and recently opened */
const favKey=()=>user?'qz-fav-'+user.uid:null;
const favs=()=>favKey()?store.get(favKey(),[]):[];
const toggleFav=id=>{if(!user){login();return false}const f=favs();const i=f.indexOf(id);i<0?f.unshift(id):f.splice(i,1);store.set(favKey(),f);return i<0};
const addRecent=id=>{const r=store.get('qz-recent',[]).filter(x=>x!==id);r.unshift(id);store.set('qz-recent',r.slice(0,8))};
window.QZ={card,subj,esc,login,favs,toggleFav,addRecent,onUser:f=>{subs.push(f);if(ready)f(user)},user:()=>user};

/* home / subject / search views */
function render(){if(page!=='home')return;
 const main=document.getElementById('cat'),chips=document.getElementById('chips'),h=location.hash.slice(1),term=q.value.trim().toLowerCase();
 chips.innerHTML=`<a href="./" style="--c:var(--brand)"${!h&&!term?' aria-current="true"':''}><i></i>Барлығы</a>`+SUBJECTS.map(s=>`<a href="#${s.k}" style="--c:${s.c}"${h===s.k?' aria-current="true"':''}><i></i>${s.n}</a>`).join('');
 const sec=(title,list,c,link)=>`<section class="sec band"><div class="wrap"><h2>${c?`<span class="dot" style="--c:${c}">${title[0]}</span>`:''}${title}${link||''}</h2><div class="grid">${list.map(card).join('')}</div></div></section>`;
 if(term){const r=CATALOG.filter(c=>(c.t+' '+subj(c.s).n+' '+c.g).toLowerCase().includes(term));
  main.innerHTML=sec(`Іздеу нәтижесі: ${r.length}`,r)+(r.length?'':`<p class="band empty"><span class="wrap">«${esc(q.value)}» бойынша ештеңе табылмады. Басқа сөзбен іздеп көріңіз.</span></p>`);return}
 const s=subj(h);
 if(s){const list=CATALOG.filter(c=>c.s===s.k);
  main.innerHTML=`<section class="hero band" style="--c:${s.c}"><div class="wrap"><h1>${s.n}</h1><p>${s.d} ${list.length} симулятор.</p></div></section>`+sec('Барлық симуляторлар',list);document.title='Quzuqai · '+s.n;return}
 if(h==='fav'){const f=favs().map(id=>CATALOG.find(c=>c.id===id)).filter(Boolean);
  main.innerHTML=user?(f.length?sec('Таңдаулылар',f):`<p class="band empty"><span class="wrap">Таңдаулылар әзірге бос. Симулятор бетіндегі «Таңдаулыға қосу» батырмасын басыңыз.</span></p>`):`<p class="band empty"><span class="wrap">Таңдаулыларды көру үшін Google арқылы кіріңіз.</span></p>`;return}
 document.title='Quzuqai · Мектеп симуляторлары';
 const rec=store.get('qz-recent',[]).map(id=>CATALOG.find(c=>c.id===id)).filter(Boolean).slice(0,6);
 const f=favs().map(id=>CATALOG.find(c=>c.id===id)).filter(Boolean);
 main.innerHTML=`<section class="intro band"><div class="wrap"><h1>Мектеп пәндеріне арналған симуляторлар</h1><p>${CATALOG.length} интерактивті зертхана, ${SUBJECTS.length} пән. Параметрлерді өзгертіп, құбылысты өз көзіңізбен көріңіз.</p></div></section>`
  +(f.length?sec('Таңдаулылар',f.slice(0,6),'#e03131'):'')
  +(rec.length?sec('Жақында ашылғандар',rec,'#495057'):'')
  +SUBJECTS.map(s=>{const l=CATALOG.filter(c=>c.s===s.k);return sec(s.n,l,s.c,`<a href="#${s.k}">Барлығы ${l.length} →</a>`)}).join('');
}
if(page==='home'){window.addEventListener('hashchange',()=>{q.value='';render();window.scrollTo(0,0)});render();QZ.onUser(()=>render())}
}
