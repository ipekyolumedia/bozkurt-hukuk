// Yönetici paneli. Sunucu yoktur: içerik doğrudan GitHub deposuna kaydedilir (depo.js),
// erişim anahtarı şifreyle kilitli durur (kasa.js).
import { oku, yazmaIzni, kaydet, girisYaz } from './depo.js';
import { hesap, kilitle, sakla, ac, sil, ortakYukle, ortakVar, ortakYap } from './kasa.js';
{
const BASE=new URL('..',import.meta.url).pathname;
const $=id=>document.getElementById(id);
const show=id=>['aLoad','aLogin','aChange','aApp'].forEach(x=>$(x).classList.toggle('hide',x!==id));
let site=null,sha='',token='',dirty=false,EL='tr',SEC='genel',me=null,saving=false;
const images=new Map(),previews=new Map(); // henüz kaydedilmemiş görseller ve ön izlemeleri
const LN={tr:'TR',en:'EN',de:'DE'};

function toast(t,err){const x=$('toast');x.textContent=t;x.classList.toggle('err',!!err);x.classList.add('on');clearTimeout(x._t);x._t=setTimeout(()=>x.classList.remove('on'),2800)}
function setDirty(v){dirty=v;$('dirty').classList.toggle('hide',!v)}
addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}});

/* ---------- auth ---------- */
const NAME=/^[A-Za-z0-9._@-]{3,40}$/;
async function boot(){
  try{await ortakYukle(BASE+'yonetim/giris.json')}catch(e){if(!hesap()){show('aLogin');$('lgMsg').textContent='Bağlantı kurulamadı. Sayfayı yenileyip tekrar deneyin.';return}}
  const a=hesap();
  if(a){show('aLogin');$('lgUser').focus()}else{show('aChange');$('chUser').focus()}
}
// Yeni anahtarı kaydetmeden önce biçimini ve bu depoya yazabildiğini doğrular.
async function sina(t){
  if(!/^github_pat_[A-Za-z0-9_]{20,}$/.test(t))throw new Error('Anahtar “github_pat_” ile başlamalı. Yalnızca bu siteye yetkili (fine-grained) anahtar kullanın.');
  await yazmaIzni(t);
}
// Ortak giriş açıksa (veya şimdi açılıyorsa) önce siteye, sonra bu cihaza yazar.
async function girisKaydet(name,pass,t,ortakAc){
  const a=await kilitle(name,pass,t);
  if(ortakAc||ortakVar()){await girisYaz(t,a);ortakYap(a)}
  sakla(a);
}
const ORTAK_SORU='Panele her cihazdan yalnızca kullanıcı adı ve şifreyle girilsin mi?\n\nErişim anahtarı, şifrenizle kilitlenmiş olarak sitenin herkese açık dosyalarına eklenir. Bu yüzden şifreniz uzun ve tahmin edilemez olmalı. Şifreniz kısa veya kolaysa şimdi İptal deyin, “Hesap & Güvenlik” bölümünden değiştirip yeniden girin.';
async function ortakSor(name,pass){
  if(ortakVar()||!site||!confirm(ORTAK_SORU))return;
  try{await girisKaydet(name,pass,token,true);renderSec();toast('Tamam. 1–2 dakika sonra her cihazdan şifreyle girilebilir.')}catch(e){toast(e.message,true)}
}
$('loginForm').addEventListener('submit',async e=>{e.preventDefault();const b=$('lgBtn'),m=$('lgMsg');b.disabled=true;m.textContent='';
  try{
    if(!hesap()){await boot();return}
    const u=$('lgUser').value.trim(),p=$('lgPass').value;let t='';try{t=await ac(u,p)}catch(x){}
    if(!t)throw new Error('Kullanıcı adı veya şifre hatalı.');
    token=t;me={username:u};$('lgPass').value='';await loadApp();await ortakSor(u,p);
  }catch(err){m.textContent=err.message}finally{b.disabled=false}});
$('lgReset').addEventListener('click',()=>{if(!confirm('Yeni şifre belirlemek için erişim anahtarı gerekir. Devam edilsin mi? Site içeriği etkilenmez.'))return;if(!ortakVar())sil();show('aChange');$('chUser').focus()});
$('chForm').addEventListener('submit',async e=>{e.preventDefault();const m=$('chMsg'),b=$('chBtn');m.textContent='';
  const u=$('chUser').value.trim(),p=$('chNew').value,k=$('chKey').value.trim();
  if(!NAME.test(u)){m.textContent='Kullanıcı adı 3–40 karakter olmalı (harf, rakam, . _ @ -).';return}
  if(p.length<10){m.textContent='Şifre en az 10 karakter olmalı.';return}
  if(p!==$('chNew2').value){m.textContent='Şifreler eşleşmiyor.';return}
  b.disabled=true;
  try{await sina(k);await girisKaydet(u,p,k);token=k;me={username:u};['chNew','chNew2','chKey'].forEach(i=>$(i).value='');await loadApp();await ortakSor(u,p)}
  catch(err){m.textContent=err.message}finally{b.disabled=false}});
$('logout').addEventListener('click',()=>{if(dirty&&!confirm('Kaydedilmemiş değişiklikler var. Yine de çıkılsın mı?'))return;setDirty(false);token='';location.reload()});

async function loadApp(){
  show('aLoad');
  try{const r=await oku(token);site=r.site;sha=r.sha}
  catch(e){
    // Anahtar geçersizse yalnızca hesap bölümü açılır; yeni anahtar girilince içerik yüklenir.
    if(e.status===401||e.status===403){toast(e.message,true);SEC='hesap';site=null;renderNav();renderSec();show('aApp');return}
    show('aLogin');$('lgMsg').textContent=e.message;return}
  setLogos();renderNav();renderSec();show('aApp');
}
function setLogos(){const l=safe(site.brand&&site.brand.logo)||BASE+'assets/logo.png';['sdLogo','lgLogo'].forEach(i=>$(i)&&($(i).src=l))}
$('save').addEventListener('click',save);
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'&&!$('aApp').classList.contains('hide')){e.preventDefault();save()}});
async function save(){if(saving||!site)return;const b=$('save');saving=true;b.disabled=true;b.textContent='Kaydediliyor…';
  const snap=JSON.stringify(site);
  try{sha=await kaydet(token,JSON.parse(snap),sha,images);
    for(const u of [...images.keys()])if(snap.includes(JSON.stringify(u)))images.delete(u);
    if(JSON.stringify(site)===snap)setDirty(false);toast('Kaydedildi. Site 1–2 dakika içinde güncellenir.')}
  catch(e){toast(e.message,true)}finally{saving=false;b.disabled=false;b.textContent='Kaydet'}}
document.querySelectorAll('#lsw [data-el]').forEach(b=>b.addEventListener('click',()=>{EL=b.dataset.el;document.querySelectorAll('#lsw [data-el]').forEach(x=>x.classList.toggle('on',x===b));renderSec()}));

/* ---------- helpers ---------- */
const safe=u=>{const v=String(u||'');return previews.get(v)||(/^https?:\/\//.test(v)?v:/^\/(?!\/)/.test(v)?BASE+v.slice(1):'')};
function h(tag,attrs={},...kids){const e=document.createElement(tag);for(const[k,v]of Object.entries(attrs||{})){if(v==null||v===false)continue;if(k==='class')e.className=v;else if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else if(k==='html')e.innerHTML=v;else e.setAttribute(k,v===true?'':v)}for(const c of kids.flat()){if(c==null||c===false)continue;e.append(c.nodeType?c:document.createTextNode(String(c)))}return e}
const get=(o,p)=>p.split('.').reduce((a,k)=>a==null?a:a[k],o);
function set(o,p,v){const ks=p.split('.');let a=o;for(let i=0;i<ks.length-1;i++){if(a[ks[i]]==null||typeof a[ks[i]]!=='object')a[ks[i]]={};a=a[ks[i]]}a[ks[ks.length-1]]=v;setDirty(true)}
const uid=p=>p+'-'+Math.random().toString(36).slice(2,8);
const lt=()=>h('span',{class:'lt'},LN[EL]);

function field(f,obj){
  const lab=(i18n)=>h('span',{},f.l,i18n?lt():null);
  const hint=f.h?h('small',{},f.h):null;
  if(f.t==='text'||f.t==='url'||f.t==='date'){
    return h('label',{class:'fld'},lab(),h('input',{class:'in',type:f.t==='date'?'date':'text',value:get(obj,f.p)??'',placeholder:f.ph||'',oninput:e=>set(obj,f.p,e.target.value)}),hint);
  }
  if(f.t==='i18n'||f.t==='i18nArea'){
    const p=f.p+'.'+EL;const v=get(obj,p)??'';
    const inp=f.t==='i18n'?h('input',{class:'in',value:v,placeholder:EL!=='tr'?(get(obj,f.p+'.tr')||''):'',oninput:e=>set(obj,p,e.target.value)}):h('textarea',{class:'in',placeholder:EL!=='tr'?(get(obj,f.p+'.tr')||''):'',oninput:e=>set(obj,p,e.target.value)},v);
    return h('label',{class:'fld'},lab(true),inp,hint);
  }
  if(f.t==='i18nParas'){
    const p=f.p+'.'+EL;const arr=get(obj,p)||[];
    return h('label',{class:'fld'},lab(true),h('textarea',{class:'in tall',oninput:e=>set(obj,p,e.target.value.split(/\n\s*\n/).map(x=>x.trim()).filter(Boolean))},arr.join('\n\n')),hint||h('small',{},'Paragrafları boş bir satırla ayırın.'));
  }
  if(f.t==='check'){
    return h('label',{class:'chk'},h('input',{type:'checkbox',checked:get(obj,f.p)!==false,onchange:e=>set(obj,f.p,e.target.checked)}),f.l);
  }
  if(f.t==='select'){
    const s=h('select',{class:'in',onchange:e=>set(obj,f.p,e.target.value)},...f.opts.map(([v,l])=>h('option',{value:v,selected:get(obj,f.p)===v},l)));
    return h('label',{class:'fld'},lab(),s,hint);
  }
  if(f.t==='image')return imageField(f,obj);
  if(f.t==='list')return listField(f,obj);
  return h('div');
}
function imageField(f,obj){
  const pv=h('div',{class:'pv'+(f.cover?' cover':'')});
  const url=h('input',{class:'in',value:get(obj,f.p)||'',placeholder:'/media/... veya https://...',oninput:e=>{set(obj,f.p,e.target.value);paint()}});
  const fileIn=h('input',{type:'file',accept:'image/jpeg,image/png,image/webp,image/gif,image/avif',class:'hide',onchange:async e=>{const fl=e.target.files[0];if(!fl)return;await upload(fl,u=>{url.value=u;set(obj,f.p,u);paint();if(f.p==='brand.logo')setLogos()});e.target.value=''}});
  function paint(){const u=safe(url.value);pv.style.backgroundImage=u?`url("${u.replace(/["\\\n\r]/g,encodeURIComponent)}")`:'';pv.textContent=u?'':'Görsel yok'}
  paint();
  return h('div',{class:'fld'},h('span',{},f.l),h('div',{class:'img'},pv,h('div',{class:'ctl'},h('div',{class:'row'},h('button',{type:'button',class:'gb',onclick:()=>fileIn.click()},'Görsel Yükle'),f.optional===false?null:h('button',{type:'button',class:'ob dz',onclick:()=>{url.value='';set(obj,f.p,'');paint()}},'Kaldır')),url,f.h?h('small',{},f.h):null,fileIn)));
}
// Görseli küçültür ve konum gibi gizli fotoğraf bilgilerini temizler.
async function shrink(file){
  if(!/^image\/(jpeg|png|webp|avif)$/.test(file.type))return file;
  let bmp;try{bmp=await createImageBitmap(file)}catch(e){throw new Error('Görsel açılamadı. Başka bir dosya deneyin.')}
  const k=Math.min(1,2400/Math.max(bmp.width,bmp.height)),c=document.createElement('canvas');c.width=Math.round(bmp.width*k);c.height=Math.round(bmp.height*k);
  c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);
  const type=file.type==='image/jpeg'?'image/jpeg':file.type==='image/png'?'image/png':'image/webp';
  const b=await new Promise(r=>c.toBlob(r,type,0.88));if(!b)throw new Error('Görsel işlenemedi.');return b;
}
const EXT={'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/gif':'gif'};
async function upload(file,done){
  try{if(file.size>10*1024*1024)throw new Error('Görsel en fazla 10 MB olabilir.');
    const b=await shrink(file),ext=EXT[b.type];if(!ext)throw new Error('Yalnızca JPG, PNG, WEBP, GIF veya AVIF görsel yüklenebilir.');
    const u='/media/u/'+Date.now().toString(36)+'-'+[...crypto.getRandomValues(new Uint8Array(8))].map(x=>x.toString(16).padStart(2,'0')).join('')+'.'+ext;
    images.set(u,b);previews.set(u,URL.createObjectURL(b));done(u);toast('Görsel hazır. Yayına almak için “Kaydet”e basın.');
  }catch(e){toast(e.message,true)}
}
function listField(f,obj){
  const wrap=h('div',{class:'fld'});
  const draw=()=>{wrap.innerHTML='';const arr=get(obj,f.p)||[];if(!Array.isArray(get(obj,f.p)))set(obj,f.p,arr);
    wrap.append(h('span',{},f.l));if(f.h)wrap.append(h('div',{class:'hint'},f.h));
    const list=h('div',{class:'list'});
    arr.forEach((it,i)=>{
      const tools=h('span',{class:'tools'},
        h('button',{type:'button',title:'Yukarı',onclick:e=>{e.preventDefault();if(i>0){[arr[i-1],arr[i]]=[arr[i],arr[i-1]];setDirty(true);draw()}}},'↑'),
        h('button',{type:'button',title:'Aşağı',onclick:e=>{e.preventDefault();if(i<arr.length-1){[arr[i+1],arr[i]]=[arr[i],arr[i+1]];setDirty(true);draw()}}},'↓'),
        h('button',{type:'button',class:'del',title:'Sil',onclick:e=>{e.preventDefault();if(confirm(`“${f.title(it)||f.item}” silinsin mi?`)){arr.splice(i,1);setDirty(true);draw()}}},'✕'));
      const d=h('details',{class:'item',open:it.__open?true:null},h('summary',{},h('span',{class:'num'},i+1),h('span',{class:'ttl'},f.title(it)||f.item),tools,h('span',{class:'chev'},'›')),
        h('div',{class:'ib'},...f.fields.map(sf=>field(sf,it))));
      d.addEventListener('toggle',()=>{Object.defineProperty(it,'__open',{value:d.open,enumerable:false,writable:true,configurable:true})});
      list.append(d);});
    wrap.append(list,h('button',{type:'button',class:'ob add',onclick:()=>{const n=f.make();Object.defineProperty(n,'__open',{value:true,enumerable:false,writable:true,configurable:true});arr.push(n);setDirty(true);draw()}},'+ '+f.item+' ekle'));
  };
  draw();return wrap;
}

/* ---------- schema ---------- */
const ICONS=[['scale','Terazi'],['rings','Arabuluculuk halkaları'],['brief','Çanta'],['doc','Belge'],['book','Kitap'],['family','Aile'],['land','Taşınmaz'],['bolt','Enerji'],['pen','Kalem']];
const i3=()=>({tr:'',en:'',de:''});
const tt=x=>(x&&(x.tr||x.en||x.de))||'';
const SECTIONS=[
 {id:'genel',t:'Genel Görünüm',ic:'<path d="M4 5h16v14H4zM4 15l5-5 4 4 3-3 4 4" fill="none" stroke="currentColor" stroke-width="1.6"/>',d:'Logo, arka plan görselleri, açılıştaki üç metin (söz, sahibi, açıklama) ve slogan.',cards:[
   ['Logo ve Görseller',[{t:'image',p:'brand.logo',l:'Logo',h:'Şeffaf arka planlı PNG önerilir. Sol üst menüde görünür.'},{t:'image',p:'brand.hero',l:'Açılış sayfası arka plan görseli',cover:1,h:'Yatay görsel, en az 1920 px genişlik önerilir.'},{t:'image',p:'brand.p2bg',l:'İkinci sayfa (Randevu & İletişim) arka plan görseli',cover:1}]],
   ['Açılış Metinleri',[{t:'i18nArea',p:'quote.text',l:'1. metin — Söz (beyaz)',h:'Boş bırakırsanız açılışta görünmez.'},{t:'text',p:'quote.by',l:'2. metin — Sözün sahibi (altın renkli)',h:'Boş bırakırsanız görünmez.'},{t:'i18nArea',p:'quote.desc',l:'3. metin — Açıklama (beyaz)',h:'Sözün altında ayrı paragraf olarak görünür. Boş bırakırsanız görünmez.'}]],
   ['Slogan',[{t:'i18n',p:'slogan.l1',l:'1. satır'},{t:'i18n',p:'slogan.l2',l:'2. satır (altın renkli)'}]]]},
 {id:'hakkimizda',t:'Hakkımızda',ic:'<circle cx="12" cy="8" r="3.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5" fill="none" stroke="currentColor" stroke-width="1.6"/>',d:'Hakkımızda metni ve “Büromuzdan Kareler” galerisi.',cards:[
   ['Hakkımızda Metni',[{t:'i18nParas',p:'about.p',l:'Metin',h:'Paragrafları boş bir satırla ayırın (en fazla 2 paragraf önerilir).'}]],
   ['Büromuzdan Kareler',[{t:'list',p:'office',l:'Fotoğraflar',item:'Fotoğraf',h:'Yayınlar bölümünde görsel eklenen yazılar da bu galeride otomatik görünür.',title:x=>tt(x.alt),make:()=>({src:'',alt:i3()}),fields:[{t:'image',p:'src',l:'Görsel',cover:1},{t:'i18n',p:'alt',l:'Açıklama'}]}]]]},
 {id:'projeler',t:'Hizmetlerimiz',ic:'<circle cx="12" cy="9" r="5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M9 13.5 8 21l4-2 4 2-1-7.5" fill="none" stroke="currentColor" stroke-width="1.6"/>',d:'Dairesel kartlar (Avukatlık, Arabuluculuk…), açıklamaları ve sertifika görselleri.',cards:[
   ['Kartlar',[{t:'list',p:'projects',l:'Hizmetler / Yetkinlikler',item:'Kart',title:x=>tt(x.t),make:()=>({id:uid('p'),icon:'scale',t:i3(),d:i3(),certificates:[]}),fields:[
     {t:'i18n',p:'t',l:'Başlık'},{t:'select',p:'icon',l:'İkon',opts:ICONS},{t:'i18nArea',p:'d',l:'Detaylı bilgi / özgeçmiş'},
     {t:'list',p:'certificates',l:'Sertifikalar',item:'Sertifika',title:x=>tt(x.t)||'Sertifika',make:()=>({src:'',t:i3()}),fields:[{t:'image',p:'src',l:'Sertifika görseli'},{t:'i18n',p:'t',l:'Sertifika adı'}]}]}]]]},
 {id:'hizmetler',t:'Çalışma Alanlarımız',ic:'<path d="M12 3v18M5 7h14M5 7l-3 7h6ZM19 7l-3 7h6Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>',d:'Dairesel çalışma alanı kartları ve her birinin altındaki bilgi düğmeleri.',cards:[
   ['Çalışma Alanı Kartları',[{t:'list',p:'services',l:'Çalışma Alanları',item:'Çalışma alanı',title:x=>tt(x.t),make:()=>({id:uid('s'),icon:'doc',t:i3(),d:i3(),items:[]}),fields:[
     {t:'i18n',p:'t',l:'Çalışma alanı adı'},{t:'select',p:'icon',l:'İkon',opts:ICONS},{t:'i18nArea',p:'d',l:'Kısa açıklama'},
     {t:'list',p:'items',l:'Alt başlıklar (tıklanınca açılan bilgiler)',item:'Alt başlık',title:x=>tt(x.t),make:()=>({t:i3(),d:i3()}),fields:[{t:'i18n',p:'t',l:'Başlık'},{t:'i18nArea',p:'d',l:'Bilgilendirme metni'}]}]}]]]},
 {id:'ekibimiz',t:'Ekibimiz',ic:'<circle cx="9" cy="8" r="3" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="17" cy="9" r="2.4" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3 19c.6-3 3-4.6 6-4.6s5.4 1.6 6 4.6M15 14.6c2.8-.3 4.9 1.1 5.5 4" fill="none" stroke="currentColor" stroke-width="1.6"/>',d:'Ekip üyeleri; dairesel fotoğraflarla gösterilir.',cards:[
   ['Ekip Üyeleri',[{t:'list',p:'team',l:'Üyeler',item:'Üye',title:x=>x.name,make:()=>({id:uid('m'),name:'',photo:'',role:i3(),bio:i3()}),fields:[
     {t:'text',p:'name',l:'Ad soyad'},{t:'image',p:'photo',l:'Fotoğraf',cover:1,h:'Kare fotoğraf önerilir.'},{t:'i18n',p:'role',l:'Unvan'},{t:'i18nArea',p:'bio',l:'Kısa özgeçmiş'}]}]]]},
 {id:'yayinlar',t:'Yayınlar',ic:'<path d="M5 4h11l3 3v13H5zM9 10h7M9 14h7M9 18h4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>',d:'Makaleler ve yazılar. Görsel eklenen yazılar “Büromuzdan Kareler”e de eklenir.',cards:[
   ['Makaleler',[{t:'list',p:'publications',l:'Yazılar',item:'Yazı',title:x=>tt(x.t),make:()=>({id:uid('y'),date:new Date().toISOString().slice(0,10),cat:i3(),img:'',gallery:true,t:i3(),x:i3(),b:{tr:[],en:[],de:[]}}),fields:[
     {t:'i18n',p:'t',l:'Başlık'},{t:'date',p:'date',l:'Tarih'},{t:'i18n',p:'cat',l:'Kategori'},{t:'i18nArea',p:'x',l:'Kısa özet'},{t:'i18nParas',p:'b',l:'Yazı metni'},
     {t:'image',p:'img',l:'Kapak görseli (isteğe bağlı)',cover:1},{t:'check',p:'gallery',l:'Bu görseli “Büromuzdan Kareler” galerisine de ekle'}]}]]]},
 {id:'iletisim',t:'Randevu & İletişim',ic:'<path d="M6.6 3.5h3l1.5 4-2 1.3a11 11 0 0 0 6.1 6.1l1.3-2 4 1.5v3a2 2 0 0 1-2.1 2A16.5 16.5 0 0 1 4.6 5.6a2 2 0 0 1 2-2.1Z" fill="none" stroke="currentColor" stroke-width="1.6"/>',d:'WhatsApp, Instagram, konum linkleri, adres ve randevu ayarları.',cards:[
   ['Bağlantılar',[{t:'text',p:'contact.whatsapp',l:'WhatsApp numarası',h:'Ülke koduyla, boşluksuz: 905321234567'},{t:'url',p:'contact.instagram',l:'Instagram linki',ph:'https://www.instagram.com/...'},{t:'url',p:'contact.maps',l:'Konum (Google Haritalar) linki',ph:'https://www.google.com/maps/...'}]],
   ['İletişim Bilgileri',[{t:'text',p:'contact.phone',l:'Telefon (arama linki)',h:'Örn. +905321234567'},{t:'text',p:'contact.phoneDisplay',l:'Telefon (alt bilgide görünen)',h:'Örn. +90 532 123 45 67'},{t:'text',p:'contact.address',l:'Adres'},{t:'i18n',p:'contact.hours',l:'Çalışma saatleri'}]],
   ['Randevu',[{t:'text',p:'randevu.whatsapp',l:'Randevu taleplerinin gideceği WhatsApp numarası',h:'Boş bırakılırsa yukarıdaki WhatsApp numarası kullanılır.'},{t:'i18n',p:'randevu.note',l:'Form altındaki not'}]]]},
 {id:'hesap',t:'Hesap & Güvenlik',ic:'<rect x="5" y="10" width="14" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="1.6"/>',d:'Kullanıcı adı, şifre ve erişim anahtarı. '}
];
function renderNav(){const n=$('sideNav');n.innerHTML='';SECTIONS.forEach(s=>n.append(h('button',{type:'button',class:'nb'+(s.id===SEC?' on':''),onclick:()=>{if(!site&&s.id!=='hesap'){toast('Önce geçerli bir erişim anahtarı girin.',true);return}SEC=s.id;renderNav();renderSec();scrollTo(0,0)}},h('span',{html:`<svg viewBox="0 0 24 24">${s.ic}</svg>`,style:'display:contents'}),s.t)))}
function renderSec(){
  const s=SECTIONS.find(x=>x.id===SEC);$('secTitle').textContent=s.t;const C=$('content');C.innerHTML='';
  $('lsw').style.visibility=s.id==='hesap'?'hidden':'visible';
  C.append(h('p',{class:'desc'},s.d));
  if(s.id==='hesap'){C.append(accountCard(),keyCard());return}
  s.cards.forEach(([title,fields])=>C.append(h('div',{class:'card'},h('h3',{},title.toLocaleUpperCase('tr-TR')),...fields.map(f=>field(f,site)))));
}
const inp=(type,ac,v)=>h('input',{class:'in',type,autocomplete:ac,value:v||''});
const lbl=(t,i,s)=>h('label',{class:'fld'},h('span',{},t),i,s?h('small',{},s):null);
async function eskiSifre(p){try{return await ac(me.username,p)}catch(e){throw new Error('Mevcut şifre hatalı.')}}
function accountCard(){
  const u=inp('text','username',me&&me.username),c=inp('password','current-password'),n=inp('password','new-password'),n2=inp('password','new-password'),m=h('p',{class:'msg'});
  return h('form',{class:'card',onsubmit:async e=>{e.preventDefault();m.className='msg';m.textContent='';const name=u.value.trim();
    if(!NAME.test(name)){m.textContent='Kullanıcı adı 3–40 karakter olmalı (harf, rakam, . _ @ -).';return}
    if(n.value!==n2.value){m.textContent='Yeni şifreler eşleşmiyor.';return}
    if(n.value.length<10){m.textContent='Yeni şifre en az 10 karakter olmalı.';return}
    try{const t=await eskiSifre(c.value);await girisKaydet(name,n.value,t);me.username=name;c.value=n.value=n2.value='';m.className='msg ok';m.textContent=ortakVar()?'Bilgileriniz güncellendi. Diğer cihazlarda 1–2 dakika içinde geçerli olur.':'Bilgileriniz bu cihazda güncellendi.'}catch(err){m.textContent=err.message}}},
    h('h3',{},'GİRİŞ BİLGİLERİ'),lbl('Kullanıcı adı',u),lbl('Mevcut şifre',c),
    h('div',{class:'grid2'},lbl('Yeni şifre',n,'En az 10 karakter.'),lbl('Yeni şifre (tekrar)',n2)),
    h('button',{class:'gb',type:'submit'},'Bilgileri Güncelle'),m,h('div',{style:'height:12px'}));
}
function keyCard(){
  const c=inp('password','current-password'),k=inp('password','off'),m=h('p',{class:'msg'});
  return h('form',{class:'card',onsubmit:async e=>{e.preventDefault();m.className='msg';m.textContent='';
    try{await eskiSifre(c.value);const t=k.value.trim();await sina(t);await girisKaydet(me.username,c.value,t);token=t;c.value=k.value='';m.className='msg ok';m.textContent='Yeni anahtar kaydedildi.';if(!site){SEC='genel';await loadApp()}}catch(err){m.textContent=err.message}}},
    h('h3',{},'ERİŞİM ANAHTARI'),lbl('Yönetici şifreniz',c),lbl('Yeni erişim anahtarı',k,'Anahtarın süresi dolunca yenisini buraya girin.'),
    h('button',{class:'gb',type:'submit'},'Anahtarı Değiştir'),m,
    h('div',{style:'height:12px'}),ortakVar()?null:h('button',{type:'button',class:'ob dz',onclick:()=>{if(confirm('Giriş bilgileri bu cihazdan silinsin mi? Site içeriği etkilenmez.')){sil();setDirty(false);location.reload()}}},'Bu cihazdan kaldır'));
}
boot();
}
