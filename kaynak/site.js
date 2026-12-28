// Sitenin davranışı: dil, paneller, galeri, randevu formu, çerez tercihi.
// İçerik sayfaya gömülü #icerik verisinden gelir (kaynağı: icerik/site.json).
{
const SITE=JSON.parse(document.getElementById('icerik').textContent);
const BASE=new URL('..',import.meta.url).pathname; // alt klasör ya da özel alan adı: kendiliğinden uyum sağlar
const PROJECTS=SITE.projects||[],SERVICES=SITE.services||[],PUBLICATIONS=SITE.publications||[],TEAM=SITE.team||[];
// Yayınlara eklenen görseller (gallery !== false) "Büromuzdan Kareler"e otomatik eklenir.
const galleryItems=()=>[...(SITE.office||[]),...PUBLICATIONS.filter(p=>p.img&&p.gallery!==false).map(p=>({src:p.img,alt:p.t}))];
const digits=x=>String(x||'').replace(/[^0-9]/g,'');
const WA=digits(SITE.contact&&SITE.contact.whatsapp)||'905324018465';
const WA_R=digits(SITE.randevu&&SITE.randevu.whatsapp)||WA;
const wa=(t,n)=>'https://wa.me/'+(n||WA)+'?text='+encodeURIComponent(t);
const safeSrc=u=>{const v=String(u||'');return /^https?:\/\//.test(v)?v:/^\/(?!\/)/.test(v)?BASE+v.slice(1):''};
const $=id=>document.getElementById(id);
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const LANGS=['tr','en','de'];
let L='tr';
const tx=o=>o?(o[L]??o.tr):'';

const ICON={
 scale:'<use href="#logo"/>',
 rings:'<g fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="9" cy="12" r="5.5"/><circle cx="15" cy="12" r="5.5"/></g>',
 brief:'<g fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="7" width="18" height="13" rx="1.5"/><path d="M9 7V5h6v2M3 12h18"/></g>',
 doc:'<g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M7 3h7l4 4v14H7Z M14 3v4h4M10 12h5M10 16h5"/></g>',
 book:'<g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M4 5.5C6.5 4.5 9.5 4.5 12 6c2.5-1.5 5.5-1.5 8-.5V19c-2.5-1-5.5-1-8 .5-2.5-1.5-5.5-1.5-8-.5Z M12 6v13.5"/></g>',
 family:'<g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/><path d="M3 20c0-3 2.2-5 5-5s5 2 5 5M13 20c.3-2.6 1.6-4 3.5-4 2.3 0 4 1.8 4 4"/></g>',
 land:'<g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M3 20h18M5 20V9l7-5 7 5v11M9 20v-6h6v6"/></g>',
 bolt:'<path d="M13 2 5 13h6l-1 9 8-11h-6Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>',
 pen:'<g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M4 20l4-1 11-11-3-3L5 16Z M14 6l3 3"/></g>'
};
const ini=n=>String(n||'').replace(/^(Av\.|Arb\.|Dr\.|Av|Arb)\s*/g,'').replace(/^(Arb\.)\s*/,'').split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0]).join('').toLocaleUpperCase('tr-TR');
const svg=(k,vb)=>`<svg viewBox="${k==='scale'?'0 0 64 64':'0 0 24 24'}">${ICON[k]||''}</svg>`;

const T={
 tr:{title:'Bozkurt Hukuk Danışmanlık & Arabuluculuk | Av. Arb. Duygu Bozkurt',more:'İncele',open:'Aç',back:'Geri',
  about:'Hakkımızda',aboutK:'Bozkurt Hukuk',projects:'Hizmetlerimiz',projectsK:'Sertifikalar ve yetkinlikler',team:'Ekibimiz',teamK:'Bozkurt Hukuk ekibi',services:'Çalışma Alanlarımız',servicesK:'Dijital hizmet kartları',pubs:'Yayınlar',pubsK:'Makaleler ve yazılar',
  frames:'Büromuzdan Kareler',certs:'Sertifikalar',noCert:'Sertifika görselleri yakında eklenecek.',pick:'Bir karta dokunun; ayrıntılar açılsın.',pickS:'Bir başlığa dokunun; kısa bilgilendirme açılsın.',
  book:'Bu konuda randevu talep et',readMore:'Devamını oku',disc:'Bu yazı genel bilgilendirme amaçlıdır; hukuki görüş niteliği taşımaz.',other:'Diğer',topicPh:'Konu seçiniz...',
  needName:'Lütfen adınızı ve soyadınızı yazın.',needKvkk:'Lütfen Aydınlatma Metni onay kutusunu işaretleyin.',fallback:'WhatsApp açılmadıysa buraya dokunun',
  msg:(n,t,w)=>`Merhaba, ben ${n}.${t?` ${t} konusunda`:''} randevu talep ediyorum.${w?`\nTercih ettiğim tarih/saat: ${w}`:''}`,locale:'tr-TR'},
 en:{title:'Bozkurt Legal Consultancy & Mediation | Attorney Duygu Bozkurt',more:'View',open:'Open',back:'Back',
  about:'About Us',aboutK:'Bozkurt Law',projects:'Services',projectsK:'Certificates and expertise',team:'Our Team',teamK:'The Bozkurt Law team',services:'Practice Areas',servicesK:'Digital service cards',pubs:'Publications',pubsK:'Articles and writings',
  frames:'Our Office',certs:'Certificates',noCert:'Certificate images will be added soon.',pick:'Select a card to see the details.',pickS:'Select a topic for a short overview.',
  book:'Request an appointment on this',readMore:'Read more',disc:'This article is general information and does not constitute legal advice.',other:'Other',topicPh:'Select a subject...',
  needName:'Please enter your full name.',needKvkk:'Please confirm you have read the Privacy Notice.',fallback:'Tap here if WhatsApp did not open',
  msg:(n,t,w)=>`Hello, my name is ${n}. I would like to request an appointment${t?` about ${t}`:''}.${w?`\nPreferred date/time: ${w}`:''}`,locale:'en-GB'},
 de:{title:'Bozkurt Rechtsberatung & Mediation | Rechtsanwältin Duygu Bozkurt',more:'Ansehen',open:'Öffnen',back:'Zurück',
  about:'Über uns',aboutK:'Kanzlei Bozkurt',projects:'Leistungen',projectsK:'Zertifikate und Kompetenzen',team:'Team',teamK:'Das Team der Kanzlei Bozkurt',services:'Tätigkeitsbereiche',servicesK:'Digitale Leistungskarten',pubs:'Publikationen',pubsK:'Artikel und Beiträge',
  frames:'Einblicke in die Kanzlei',certs:'Zertifikate',noCert:'Zertifikatsbilder werden in Kürze hinzugefügt.',pick:'Wählen Sie eine Karte für Details.',pickS:'Wählen Sie ein Thema für eine kurze Übersicht.',
  book:'Termin zu diesem Thema anfragen',readMore:'Weiterlesen',disc:'Dieser Beitrag dient der allgemeinen Information und stellt keine Rechtsberatung dar.',other:'Sonstiges',topicPh:'Thema wählen...',
  needName:'Bitte geben Sie Ihren vollständigen Namen ein.',needKvkk:'Bitte bestätigen Sie, dass Sie die Datenschutzhinweise gelesen haben.',fallback:'Hier tippen, falls WhatsApp nicht geöffnet wurde',
  msg:(n,t,w)=>`Guten Tag, mein Name ist ${n}. Ich möchte einen Termin anfragen${t?` zum Thema ${t}`:''}.${w?`\nGewünschter Termin: ${w}`:''}`,locale:'de-DE'}
};

/* ---------- language ---------- */
function applyStatic(){
 document.querySelectorAll('[data-wa-tr]').forEach(a=>{a.href=wa(a.getAttribute('data-wa-'+L)||a.getAttribute('data-wa-tr'));a.target='_blank';a.rel='noopener'});
 document.querySelectorAll('[data-ph-tr]').forEach(el=>{el.placeholder=el.getAttribute('data-ph-'+L)||el.getAttribute('data-ph-tr')});
 document.querySelectorAll('[data-setlang]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.setlang===L)));
 const hp=$('hpRail');if(hp)hp.innerHTML=PROJECTS.map(p=>circ('hp',p.id,svg(p.icon),tx(p.t))).join('');
 const hs=$('hsRail');if(hs)hs.innerHTML=SERVICES.map(s=>circ('hs',s.id,svg(s.icon),tx(s.t))).join('');
 const sel=$('fTopic'),cur=sel.value;
 sel.innerHTML=`<option value="">${esc(T[L].topicPh)}</option>`+SERVICES.map(s=>`<option value="${esc(s.id)}">${esc(tx(s.t))}</option>`).join('')+`<option value="diger">${esc(T[L].other)}</option>`;
 sel.value=cur;
}
function setLang(l,save){
 L=LANGS.includes(l)?l:'tr';const h=document.documentElement;h.lang=L;h.dataset.lang=L;document.title=T[L].title;
 if(save)store.set('bz-lang',L);
 try{const u=new URL(location.href);if(L==='tr')u.searchParams.delete('lang');else u.searchParams.set('lang',L);history.replaceState(history.state,'',u)}catch(e){}
 applyStatic();if(view)render();
}
let q=null;try{q=new URL(location.href).searchParams.get('lang')}catch(e){}
const nav0=((navigator.languages&&navigator.languages[0])||navigator.language||'tr').slice(0,2).toLowerCase();
document.addEventListener('click',e=>{const b=e.target.closest('[data-setlang]');if(b){setLang(b.dataset.setlang,true)}});

/* ---------- panels ---------- */
const pn=$('pn');let view=null;let lastFocus=null;
function openPanel(name,sub){if(!pn.classList.contains('on'))lastFocus=document.activeElement;view={name,sub:sub||null};render();pn.classList.add('on');pn.querySelector('.pin').scrollTop=0;document.body.style.overflow='hidden';closeD();$('pX').focus({preventScroll:true});
 document.querySelectorAll('.menu [data-panel]').forEach(b=>b.classList.toggle('on',b.dataset.panel===name));}
function closePanel(){pn.classList.remove('on');view=null;document.body.style.overflow='';document.querySelectorAll('.menu [data-panel]').forEach(b=>b.classList.remove('on'));lastFocus&&lastFocus.focus&&lastFocus.focus();}
function circ(kind,id,icon,title,sub){return `<button type="button" class="cc" data-${kind}="${esc(id)}"><span class="ci">${icon}</span><b>${esc(title)}</b>${sub?`<small>${esc(sub)}</small>`:''}</button>`}
function rail(inner,id){return `<div class="rail-w"><div class="rail" id="${id}">${inner}</div><div class="rnav"><button type="button" data-rail="${id}" data-dir="-1" aria-label="‹">‹</button><button type="button" data-rail="${id}" data-dir="1" aria-label="›">›</button></div></div>`}
function render(){
 const t=T[L],v=view;pn.classList.toggle('sub',!!v.sub);const B=$('pnB');
 if(v.name==='hakkimizda'){
  $('pnK').textContent=t.aboutK;$('pnT').textContent=t.about;
  const g=galleryItems();const ap=(SITE.about&&SITE.about.p)||{};
  B.innerHTML=(ap[L]&&ap[L].length?ap[L]:(ap.tr||[])).map(p=>`<p class="lead">${esc(p)}</p>`).join('')+
   `<div class="sect"><h3>${esc(t.frames)}</h3>${rail(g.map((x,i)=>`<button type="button" class="ph" data-gal="${i}"><img src="${esc(safeSrc(x.src))}" alt="${esc(tx(x.alt))}" loading="lazy"><span>${esc(tx(x.alt))}</span></button>`).join(''),'rg')}</div>`;
 }else if(v.name==='projeler'){
  $('pnK').textContent=t.projectsK;$('pnT').textContent=v.sub?tx(PROJECTS.find(p=>p.id===v.sub).t):t.projects;
  if(!v.sub){B.innerHTML=`<p class="hint">${esc(t.pick)}</p>`+rail(PROJECTS.map(p=>circ('proj',p.id,svg(p.icon),tx(p.t))).join(''),'rp');}
  else{const p=PROJECTS.find(x=>x.id===v.sub);
   B.innerHTML=`<div class="det"><span class="em">${svg(p.icon)}</span><div><p class="lead">${esc(tx(p.d))}</p><div class="sect"><h3>${esc(t.certs)}</h3><div class="certs">${p.certificates&&p.certificates.length?p.certificates.map(c=>`<button type="button" class="cert" data-img="${esc(c.src)}"><img src="${esc(safeSrc(c.src))}" alt="${esc(tx(c.t||p.t))}">${c.t&&tx(c.t)?`<span>${esc(tx(c.t))}</span>`:''}</button>`).join(''):`<div class="cert">${esc(t.noCert)}</div>`}</div></div></div></div>`;}
 }else if(v.name==='hizmetler'){
  $('pnK').textContent=t.servicesK;$('pnT').textContent=v.sub?tx(SERVICES.find(s=>s.id===v.sub).t):t.services;
  if(!v.sub){B.innerHTML=`<p class="hint">${esc(t.pick)}</p>`+rail(SERVICES.map(s=>circ('svc',s.id,svg(s.icon),tx(s.t))).join(''),'rs');}
  else{const s=SERVICES.find(x=>x.id===v.sub);
   B.innerHTML=`<p class="lead">${esc(tx(s.d))}</p><p class="hint">${esc(t.pickS)}</p><div class="subs">${(s.items||[]).map((it,i)=>`<div class="sb"><button type="button" aria-expanded="false" data-sb="${i}">${esc(tx(it.t))}</button><div class="sd">${esc(tx(it.d))}</div></div>`).join('')}</div><div class="ctaRow"><button type="button" class="gbtn" data-book="${esc(s.id)}">${esc(t.book.toLocaleUpperCase(t.locale))}</button></div>`;}
 }else if(v.name==='yayinlar'){
  $('pnK').textContent=t.pubsK;$('pnT').textContent=t.pubs;
  const fmt=d=>new Date(d+'T12:00:00').toLocaleDateString(t.locale,{day:'numeric',month:'long',year:'numeric'});
  if(!v.sub){B.innerHTML=rail(PUBLICATIONS.map(p=>`<button type="button" class="pub" data-pub="${esc(p.id)}"><span class="cv">${safeSrc(p.img)?`<img src="${esc(safeSrc(p.img))}" alt="" loading="lazy">`:svg('pen')}</span><span class="pb"><small>${esc(tx(p.cat).toLocaleUpperCase(t.locale))} · ${esc(fmt(p.date))}</small><b>${esc(tx(p.t))}</b><p>${esc(tx(p.x))}</p></span></button>`).join(''),'ry');}
  else{const p=PUBLICATIONS.find(x=>x.id===v.sub);
   B.innerHTML=`<article class="art"><small>${esc(tx(p.cat).toLocaleUpperCase(t.locale))} · ${esc(fmt(p.date))}</small><h3>${esc(tx(p.t))}</h3>${safeSrc(p.img)?`<p><img src="${esc(safeSrc(p.img))}" alt="" style="width:100%;border-radius:4px"></p>`:''}${((p.b&&(p.b[L]&&p.b[L].length?p.b[L]:p.b.tr))||[]).map(x=>`<p>${esc(x)}</p>`).join('')}<p class="disc2">${esc(t.disc)}</p></article>`;}
 }else if(v.name==='ekibimiz'){
  $('pnK').textContent=t.teamK;$('pnT').textContent=v.sub?(TEAM.find(m=>m.id===v.sub)||{}).name:t.team;
  if(!v.sub){B.innerHTML=`<p class="hint">${esc(t.pick)}</p>`+rail(TEAM.map(m=>circ('team',m.id,safeSrc(m.photo)?`<img src="${esc(safeSrc(m.photo))}" alt="">`:`<i class="ini">${esc(ini(m.name))}</i>`,m.name,tx(m.role))).join(''),'rt');}
  else{const m=TEAM.find(x=>x.id===v.sub)||{};
   B.innerHTML=`<div class="det"><span class="em ph2">${safeSrc(m.photo)?`<img src="${esc(safeSrc(m.photo))}" alt="">`:`<i class="ini">${esc(ini(m.name))}</i>`}</span><div><p class="role">${esc(tx(m.role))}</p><p class="lead">${esc(tx(m.bio))}</p></div></div>`;}
 }
 $('pBack').setAttribute('aria-label',t.back);
}
document.addEventListener('click',e=>{const r=e.target.closest('[data-rail]');if(!r)return;const el=$(r.dataset.rail);if(!el)return;const card=el.firstElementChild;el.scrollBy({left:(card?card.offsetWidth+18:300)*2*(+r.dataset.dir),behavior:'smooth'})});
pn.addEventListener('click',e=>{
 const tm=e.target.closest('[data-team]');if(tm){view.sub=tm.dataset.team;render();pn.querySelector('.pin').scrollTop=0;return}
 const pj=e.target.closest('[data-proj]');if(pj){view.sub=pj.dataset.proj;render();$('pn').querySelector('.pin').scrollTop=0;return}
 const sv=e.target.closest('[data-svc]');if(sv){view.sub=sv.dataset.svc;render();pn.querySelector('.pin').scrollTop=0;return}
 const pb=e.target.closest('[data-pub]');if(pb){view.sub=pb.dataset.pub;render();pn.querySelector('.pin').scrollTop=0;return}
 const sb=e.target.closest('[data-sb]');if(sb){const w=sb.parentElement;const on=w.classList.toggle('on');sb.setAttribute('aria-expanded',String(on));return}
 const bk=e.target.closest('[data-book]');if(bk){$('fTopic').value=bk.dataset.book;closePanel();goTo('randevu');setTimeout(()=>$('fWhen').focus({preventScroll:true}),700);return}
 const gi=e.target.closest('[data-gal]');if(gi){openLb(+gi.dataset.gal);return}
 const ci=e.target.closest('[data-img]');if(ci){lbList=[{src:ci.dataset.img}];lbI=0;showLb();return}
});
$('pX').addEventListener('click',closePanel);
$('pBack').addEventListener('click',()=>{if(view){view.sub=null;render()}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-panel]');if(b){e.preventDefault();openPanel(b.dataset.panel);return}
 const hp=e.target.closest('[data-hp]');if(hp){openPanel('projeler',hp.dataset.hp);return}
 const hs=e.target.closest('[data-hs]');if(hs){openPanel('hizmetler',hs.dataset.hs);return}});

/* ---------- lightbox ---------- */
let lbList=[],lbI=0;const lb=$('lb');
function showLb(){const x=lbList[lbI];$('lbI').src=safeSrc(x.src);$('lbI').alt=x.alt?tx(x.alt):'';lb.classList.add('on');$('lbP').style.display=$('lbN').style.display=lbList.length>1?'':'none';}
function openLb(i){lbList=galleryItems();lbI=i;showLb();}
$('lbX').addEventListener('click',()=>lb.classList.remove('on'));
$('lbP').addEventListener('click',()=>{lbI=(lbI-1+lbList.length)%lbList.length;showLb()});
$('lbN').addEventListener('click',()=>{lbI=(lbI+1)%lbList.length;showLb()});
lb.addEventListener('click',e=>{if(e.target===lb)lb.classList.remove('on')});

/* ---------- anchors ---------- */
function goTo(id){const el=$(id);if(!el)return;const y=el.getBoundingClientRect().top+scrollY-(innerWidth>900?100:80);scrollTo({top:Math.max(0,y),behavior:'smooth'})}
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;const id=a.getAttribute('href').slice(1);if(!id)return;
 if(id==='p1'){e.preventDefault();closeD();if(pn.classList.contains('on')){lastFocus=null;closePanel()}const lbx=document.getElementById('lb');if(lbx)lbx.classList.remove('on');document.querySelectorAll('.modal.on,[role="dialog"].on').forEach(m=>m.classList.remove('on'));document.body.style.overflow='';try{const u=new URL(location.href);u.hash='';history.replaceState(history.state,'',u)}catch(_){}scrollTo({top:0,behavior:'smooth'});return}
 if($(id)){e.preventDefault();closeD();if(pn.classList.contains('on'))closePanel();if(id==='p2'){$('p2').scrollIntoView({behavior:'smooth'})}else goTo(id)}});

/* ---------- drawer ---------- */
const dr=$('drawer');function closeD(){if(dr.classList.contains('on')){dr.classList.remove('on');if(!pn.classList.contains('on'))document.body.style.overflow=''}}
$('burger').addEventListener('click',()=>{dr.classList.add('on');document.body.style.overflow='hidden';$('dX').focus()});
$('dX').addEventListener('click',closeD);

/* ---------- modals ---------- */
let mFocus=null;
const openM=id=>{const m=$(id);if(!m)return;mFocus=document.activeElement;m.classList.add('on');const x=m.querySelector('[data-close]');x&&x.focus();if(id==='m-prefs')loadPrefs();};
const closeM=m=>{m.classList.remove('on');mFocus&&mFocus.focus&&mFocus.focus();};
document.addEventListener('click',e=>{
 const o=e.target.closest('[data-open]');if(o){e.preventDefault();openM(o.dataset.open);return}
 const c=e.target.closest('[data-close]');if(c){closeM(c.closest('.veil'));return}
 if(e.target.classList&&e.target.classList.contains('veil'))closeM(e.target);
});
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;
 const m=[...document.querySelectorAll('.veil.on')].pop();if(m){closeM(m);return}
 if(lb.classList.contains('on')){lb.classList.remove('on');return}
 if(pn.classList.contains('on')){if(view&&view.sub){view.sub=null;render()}else closePanel();return}
 if(dr.classList.contains('on'))closeD();});

/* ---------- form ---------- */
const fw=$('fWhen');
const toDT=()=>{if(fw.type!=='datetime-local'){fw.type='datetime-local';fw.step='900';fw.removeAttribute('inputmode');
 try{const n=new Date(Date.now()+3600e3);n.setMinutes(0,0,0);fw.min=new Date(n.getTime()-n.getTimezoneOffset()*6e4).toISOString().slice(0,16)}catch(e){}
 try{fw.showPicker&&fw.showPicker()}catch(e){}}};
fw.addEventListener('focus',toDT);fw.addEventListener('click',toDT);
fw.addEventListener('blur',()=>{if(!fw.value){fw.type='text';fw.setAttribute('inputmode','none')}});
$('bf').addEventListener('submit',e=>{e.preventDefault();const t=T[L],n=$('fName').value.trim(),m=$('fMsg');
 if(!n){m.textContent=t.needName;$('fName').focus();return}
 if(!$('fKvkk').checked){m.textContent=t.needKvkk;$('fKvkk').focus();return}
 const sel=$('fTopic');const topic=sel.value?sel.options[sel.selectedIndex].text:'';
 let when='';if(fw.value&&fw.type==='datetime-local'){const d=new Date(fw.value);when=d.toLocaleString(t.locale,{weekday:'long',day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'})}
 const u=wa(t.msg(n,topic,when),WA_R);window.open(u,'_blank','noopener');
 m.innerHTML='';const a=document.createElement('a');a.href=u;a.target='_blank';a.rel='noopener';a.className='lnk';a.textContent=t.fallback;m.append(a);});

/* ---------- header active state ---------- */
const links=[...document.querySelectorAll('.menu a')];
if('IntersectionObserver' in window){const io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting)links.forEach(l=>l.classList.toggle('on',l.getAttribute('href')==='#'+en.target.id))}),{rootMargin:'-40% 0px -50% 0px'});['randevu','iletisim','p1'].forEach(id=>$(id)&&io.observe($(id)));}

/* ---------- cookie consent ---------- */
const ck=$('ck');
const getC=()=>{try{return JSON.parse(store.get('bz-consent')||'null')}catch(e){return null}};
const applyC=c=>{window.bzConsent=c;document.dispatchEvent(new CustomEvent('bz:consent',{detail:c}))};
const saveC=(an,mk)=>{const c={necessary:true,analytics:!!an,marketing:!!mk,date:new Date().toISOString(),v:1};store.set('bz-consent',JSON.stringify(c));applyC(c);
 ck.classList.remove('on');document.body.classList.remove('ck-open');const m=$('m-prefs');if(m.classList.contains('on'))closeM(m);};
function loadPrefs(){const c=getC()||{};$('cAn').checked=!!c.analytics;$('cMk').checked=!!c.marketing;}
$('ckYes').addEventListener('click',()=>saveC(1,1));$('ckNo').addEventListener('click',()=>saveC(0,0));
$('pYes').addEventListener('click',()=>saveC(1,1));$('pNo').addEventListener('click',()=>saveC(0,0));
$('pSave').addEventListener('click',()=>saveC($('cAn').checked,$('cMk').checked));

setLang(q||store.get('bz-lang')||(LANGS.includes(nav0)?nav0:'en'),!!q);
const c0=getC();if(c0)applyC(c0);else setTimeout(()=>{ck.classList.add('on');document.body.classList.add('ck-open')},400);
// deep links: #hakkimizda, #projeler, #hizmetler, #yayinlar
const h0=location.hash.slice(1);if(['hakkimizda','projeler','hizmetler','ekibimiz','yayinlar'].includes(h0))openPanel(h0);
}
