/* Quzuqai: subjects, catalogue and card pictures */
window.SUBJECTS=[
 {k:'fizika',n:'Физика',c:'#1c46c2',d:'Қозғалыс, тербеліс, электр тогы, оптика және сұйықтағы күштер.'},
 {k:'ximiya',n:'Химия',c:'#ad1457',d:'Атом құрылысы, газ заңдары, қышқылдар мен сілтілер, реакция жылдамдығы.'},
 {k:'matematika',n:'Математика',c:'#c2410c',d:'Алгебра, геометрия, тригонометрия және ықтималдықтар теориясы.'},
 {k:'biologiya',n:'Биология',c:'#2b7a3b',d:'Экология, фотосинтез және тұқым қуалау заңдылықтары.'},
 {k:'informatika',n:'Информатика',c:'#5b21b6',d:'Санау жүйелері және сұрыптау алгоритмдері.'},
 {k:'geografiya',n:'География',c:'#0e7490',d:'Жердің Күнді айналуы, жыл мезгілдері және Ай фазалары.'}
];
window.CATALOG=[
 {id:'projectile',s:'fizika',t:'Бұрышпен лақтыру',g:'9 сынып'},
 {id:'pendulum',s:'fizika',t:'Математикалық маятник',g:'9 сынып'},
 {id:'ohm',s:'fizika',t:'Ом заңы',g:'8 сынып'},
 {id:'lens',s:'fizika',t:'Жинағыш линза',g:'8 сынып'},
 {id:'wave',s:'fizika',t:'Механикалық толқындар',g:'9 сынып'},
 {id:'archimedes',s:'fizika',t:'Архимед күші',g:'7 сынып'},
 {id:'atom',s:'ximiya',t:'Атом құрылысы',g:'8 сынып'},
 {id:'gas',s:'ximiya',t:'Идеал газ заңы',g:'8–10 сынып'},
 {id:'ph',s:'ximiya',t:'Қышқыл мен сілті: pH',g:'8 сынып'},
 {id:'rate',s:'ximiya',t:'Реакция жылдамдығы',g:'9 сынып'},
 {id:'functions',s:'matematika',t:'Функциялар графиктері',g:'7–9 сынып',href:'functions.html'},
 {id:'bolshek',s:'matematika',t:'Бөлшек саяхаты 3D',g:'5 сынып',href:'bolshek-3d.html'},
 {id:'quadratic',s:'matematika',t:'Квадраттық функция',g:'8 сынып'},
 {id:'trig',s:'matematika',t:'Бірлік шеңбер',g:'9 сынып'},
 {id:'triangle',s:'matematika',t:'Үшбұрыш',g:'7 сынып'},
 {id:'dice',s:'matematika',t:'Ықтималдық: ойын сүйегі',g:'9 сынып'},
 {id:'population',s:'biologiya',t:'Жыртқыш пен жемтік',g:'9–11 сынып'},
 {id:'photosynthesis',s:'biologiya',t:'Фотосинтез',g:'7 сынып'},
 {id:'mendel',s:'biologiya',t:'Мендель заңдары',g:'9 сынып'},
 {id:'binary',s:'informatika',t:'Екілік санау жүйесі',g:'7–8 сынып'},
 {id:'sort',s:'informatika',t:'Сұрыптау алгоритмдері',g:'9 сынып'},
 {id:'seasons',s:'geografiya',t:'Жыл мезгілдері',g:'5–7 сынып'},
 {id:'moon',s:'geografiya',t:'Ай фазалары',g:'5–6 сынып'}
];
{
const Y='#ffd43b';
const P={
projectile:c=>`<path d="M30 118 Q80 10 135 118" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="8 7"/><circle cx="104" cy="58" r="10" fill="${Y}"/><rect x="22" y="110" width="36" height="16" rx="4" fill="#fff" transform="rotate(-45 30 118)"/><circle cx="30" cy="120" r="13" fill="#fff"/>`,
pendulum:c=>`<rect x="40" y="20" width="80" height="7" rx="3" fill="#fff"/><path d="M80 27 L110 110" stroke="#fff" stroke-width="3"/><path d="M42 104 Q80 128 118 104" fill="none" stroke="#fff" stroke-dasharray="5 6" opacity=".7" stroke-width="2"/><circle cx="110" cy="110" r="16" fill="${Y}"/><circle cx="105" cy="105" r="5" fill="#fff" opacity=".6"/>`,
ohm:c=>`<rect x="28" y="40" width="104" height="80" rx="6" fill="none" stroke="#fff" stroke-width="5"/><rect x="16" y="64" width="24" height="32" fill="${c}"/><path d="M12 72h32M20 88h16" stroke="#fff" stroke-width="5"/><circle cx="132" cy="80" r="36" fill="${Y}" opacity=".35"/><circle cx="132" cy="80" r="17" fill="${Y}"/><path d="M124 83l4-7 4 7 4-7 4 7" fill="none" stroke="#7a4b00" stroke-width="2"/>`,
lens:c=>`<path d="M0 80H160" stroke="#fff" opacity=".5" stroke-width="2"/><ellipse cx="80" cy="80" rx="12" ry="56" fill="#fff" opacity=".85"/><path d="M14 46H80L150 112M14 46L150 112" stroke="${Y}" stroke-width="3" fill="none"/><path d="M14 80V46" stroke="#fff" stroke-width="4"/>`,
wave:c=>`<path d="M0 80 Q20 40 40 80 T80 80 T120 80 T160 80" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><circle cx="60" cy="100" r="9" fill="${Y}"/>`,
archimedes:c=>`<rect x="20" y="72" width="120" height="68" fill="#a5d8ff" opacity=".9"/><path d="M20 30V140H140V30" fill="none" stroke="#fff" stroke-width="5"/><rect x="56" y="50" width="48" height="40" rx="4" fill="${Y}"/><path d="M80 126V104" stroke="#fff" stroke-width="4"/><path d="M71 108l9-12 9 12z" fill="#fff"/>`,
atom:c=>`<g fill="none" stroke="#fff" stroke-width="3"><ellipse cx="80" cy="80" rx="62" ry="22"/><ellipse cx="80" cy="80" rx="62" ry="22" transform="rotate(60 80 80)"/><ellipse cx="80" cy="80" rx="62" ry="22" transform="rotate(-60 80 80)"/></g><circle cx="80" cy="80" r="13" fill="${Y}"/><circle cx="142" cy="80" r="7" fill="#fff"/><circle cx="111" cy="134" r="7" fill="#fff"/>`,
gas:c=>`<rect x="22" y="30" width="96" height="100" fill="#fff" rx="4"/><rect x="118" y="26" width="10" height="108" fill="${Y}"/>${[[40,50],[70,45],[98,60],[50,80],[86,90],[60,112],[100,114],[36,104],[76,68]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="6" fill="${i%3?'#e03131':'#1c7ed6'}"/>`).join('')}`,
ph:c=>`<path d="M62 22h36v36l30 66a10 10 0 0 1-9 14H41a10 10 0 0 1-9-14l30-66z" fill="#fff"/><path d="M45 98h70l11 26a6 6 0 0 1-5 9H39a6 6 0 0 1-5-9z" fill="#e64980"/><circle cx="72" cy="112" r="4" fill="#fff" opacity=".7"/><circle cx="88" cy="120" r="3" fill="#fff" opacity=".7"/>`,
rate:c=>`<circle cx="55" cy="72" r="24" fill="${Y}"/><circle cx="106" cy="92" r="24" fill="#fff"/><path d="M80 50l5 14 14-3-10 11 9 12-14-4-6 13-3-14-14 1 12-8z" fill="#fff" stroke="${c}" stroke-width="2"/>`,
quadratic:c=>`<path d="M20 120H140M80 20V140" stroke="#fff" stroke-width="3" opacity=".7"/><path d="M30 30 Q80 190 130 30" fill="none" stroke="${Y}" stroke-width="6"/><circle cx="80" cy="110" r="7" fill="#fff"/>`,
functions:c=>`<path d="M20 80H140M80 20V140" stroke="#fff" stroke-width="3" opacity=".7"/><path d="M24 136L136 24" stroke="#fff" stroke-width="5"/><path d="M26 28C60 120 100 120 134 28" fill="none" stroke="${Y}" stroke-width="5"/><path d="M88 22Q92 70 140 72M20 88Q68 90 72 138" fill="none" stroke="#a5d8ff" stroke-width="5"/>`,
bolshek:c=>`<g transform="rotate(-10 80 80)"><rect x="40" y="40" width="80" height="80" rx="14" fill="#fff"/><text x="80" y="76" text-anchor="middle" font-family="Rubik,sans-serif" font-weight="700" font-size="30" fill="${c}">3</text><path d="M58 84H102" stroke="${c}" stroke-width="4"/><text x="80" y="112" text-anchor="middle" font-family="Rubik,sans-serif" font-weight="700" font-size="30" fill="${c}">4</text></g><path d="M118 38l14-14M126 50h18" stroke="${Y}" stroke-width="5" stroke-linecap="round"/><circle cx="34" cy="130" r="10" fill="${Y}"/>`,
trig:c=>`<circle cx="66" cy="80" r="48" fill="none" stroke="#fff" stroke-width="4"/><path d="M18 80H114M66 32V128" stroke="#fff" opacity=".5" stroke-width="2"/><path d="M66 80L100 46" stroke="${Y}" stroke-width="5"/><path d="M100 46V80" stroke="#fff" stroke-width="3" stroke-dasharray="4 4"/><circle cx="100" cy="46" r="7" fill="${Y}"/><path d="M112 80 Q124 30 136 80 T160 80" fill="none" stroke="#fff" stroke-width="3"/>`,
triangle:c=>`<path d="M28 126L132 126L92 34Z" fill="${Y}" stroke="#fff" stroke-width="5" stroke-linejoin="round"/><circle cx="28" cy="126" r="7" fill="#fff"/><circle cx="132" cy="126" r="7" fill="#fff"/><circle cx="92" cy="34" r="7" fill="#fff"/>`,
dice:c=>`<g transform="rotate(-12 55 85)"><rect x="25" y="55" width="60" height="60" rx="12" fill="#fff"/>${[[40,70],[70,70],[55,85],[40,100],[70,100]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5.5" fill="#212529"/>`).join('')}</g><g transform="rotate(12 112 82)"><rect x="82" y="52" width="60" height="60" rx="12" fill="${Y}"/>${[[98,68],[112,82],[126,96]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5.5" fill="#212529"/>`).join('')}</g>`,
population:c=>`<path d="M8 112 C30 20 50 20 66 112 S102 20 120 112 S150 30 160 70" fill="none" stroke="#fff" stroke-width="5"/><path d="M8 124 C42 72 58 72 84 124 S122 72 142 124" fill="none" stroke="${Y}" stroke-width="5"/>`,
photosynthesis:c=>`<circle cx="40" cy="40" r="17" fill="${Y}"/><path d="M40 10v8M40 62v8M10 40h8M62 40h8M19 19l6 6M55 55l6 6M61 19l-6 6M19 61l6-6" stroke="${Y}" stroke-width="4" stroke-linecap="round"/><path d="M68 132C68 72 118 52 146 46C140 102 110 132 68 132Z" fill="#b2f2bb"/><path d="M68 132Q100 96 140 52" stroke="${c}" stroke-width="3" fill="none"/><circle cx="116" cy="38" r="5" fill="#fff"/><circle cx="126" cy="20" r="4" fill="#fff"/>`,
mendel:c=>`<g fill="#fff"><rect x="30" y="30" width="48" height="48" rx="6"/><rect x="82" y="30" width="48" height="48" rx="6"/><rect x="30" y="82" width="48" height="48" rx="6"/><rect x="82" y="82" width="48" height="48" rx="6"/></g><circle cx="54" cy="54" r="14" fill="#fcc419"/><circle cx="106" cy="54" r="14" fill="#fcc419"/><circle cx="54" cy="106" r="14" fill="#fcc419"/><circle cx="106" cy="106" r="14" fill="#69db7c"/>`,
binary:c=>[1,0,1,1].map((b,i)=>`<rect x="${14+i*34}" y="56" width="30" height="48" rx="6" fill="${b?Y:'#fff'}" opacity="${b?1:.6}"/><text x="${29+i*34}" y="91" text-anchor="middle" font-family="Rubik,sans-serif" font-weight="700" font-size="30" fill="#222">${b}</text>`).join(''),
sort:c=>[30,45,60,75,90,105].map((h,i)=>`<rect x="${22+i*20}" y="${132-h}" width="14" height="${h}" rx="3" fill="${i===2||i===3?Y:'#fff'}"/>`).join(''),
seasons:c=>`<ellipse cx="80" cy="84" rx="62" ry="24" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="5 5"/><circle cx="80" cy="84" r="17" fill="${Y}"/><circle cx="18" cy="84" r="11" fill="#74c0fc"/><path d="M13 70L23 98" stroke="#fff" stroke-width="2"/><circle cx="142" cy="84" r="11" fill="#74c0fc"/><path d="M137 70L147 98" stroke="#fff" stroke-width="2"/>`,
moon:c=>`<circle cx="78" cy="82" r="46" fill="${Y}"/><circle cx="100" cy="68" r="42" fill="${c}"/><circle cx="128" cy="120" r="3" fill="#fff"/><circle cx="34" cy="30" r="2.5" fill="#fff"/><circle cx="140" cy="26" r="2" fill="#fff"/>`
};
window.THUMB=(id,c)=>`<svg viewBox="0 0 160 160" aria-hidden="true"><rect width="160" height="160" fill="${c}"/><circle cx="130" cy="24" r="72" fill="#fff" opacity=".12"/><rect y="124" width="160" height="36" fill="#000" opacity=".1"/>${(P[id]||(()=>''))(c)}</svg>`;
}
