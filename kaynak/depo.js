// Panelin GitHub bağlantısı. Kaydetme = depoya tek commit; siteyi GitHub Actions yeniden yayınlar.
// Erişim anahtarı yalnızca bellekte tutulur; koda, depoya veya adrese yazılmaz.
const REPO = 'https://api.github.com/repos/{{repo}}';
const BRANCH = '{{branch}}';
const FILE = 'icerik/site.json';
const KEYS = ['v', 'brand', 'quote', 'slogan', 'contact', 'randevu', 'about', 'office', 'projects', 'services', 'team', 'publications'];

export class DepoHata extends Error { constructor(status, msg) { super(msg); this.status = status; } }

async function call(token, path, init = {}) {
  let r;
  try {
    r = await fetch(REPO + path, {
      method: init.method || 'GET', cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer',
      headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' },
      body: init.body ? JSON.stringify(init.body) : undefined,
    });
  } catch { throw new DepoHata(0, 'İnternet bağlantısı kurulamadı. Biraz sonra tekrar deneyin.'); }
  if (r.ok) return r.json();
  if (r.status === 401) throw new DepoHata(401, 'Erişim anahtarı geçersiz veya süresi dolmuş. Yeni anahtar girin.');
  if (r.status === 403 && r.headers.get('x-ratelimit-remaining') === '0') throw new DepoHata(429, 'Çok sık işlem yapıldı. Biraz sonra tekrar deneyin.');
  if (r.status === 403 || r.status === 404) throw new DepoHata(r.status, 'Bu anahtarın siteyi düzenleme izni yok. Anahtarın “Contents: Read and write” yetkisini kontrol edin.');
  if (r.status === 409 || r.status === 422) throw new DepoHata(409, 'Site bu sırada başka bir yerden güncellendi. Tekrar kaydedin.');
  throw new DepoHata(r.status, 'GitHub şu an yanıt vermiyor. Biraz sonra tekrar deneyin.');
}

const fromB64 = b => new TextDecoder().decode(Uint8Array.from(atob(b.replace(/\s/g, '')), c => c.charCodeAt(0)));
const toB64 = blob => new Promise((ok, no) => { const f = new FileReader(); f.onload = () => ok(String(f.result).split(',')[1]); f.onerror = no; f.readAsDataURL(blob); });

export async function oku(token) {
  const j = await call(token, `/contents/${FILE}?ref=${BRANCH}`);
  return { site: JSON.parse(fromB64(j.content)), sha: j.sha };
}

// Yazma iznini, siteyi değiştirmeyen boş bir kayıtla sınar.
export const yazmaIzni = token => call(token, '/git/blobs', { method: 'POST', body: { content: '', encoding: 'utf-8' } });

// images: Map('/media/u/dosya.jpg' → Blob). Yalnızca içerikte kullanılan yeni görseller yüklenir.
export async function kaydet(token, site, baseSha, images) {
  const live = await call(token, `/contents/${FILE}?ref=${BRANCH}`);
  if (live.sha !== baseSha) throw new DepoHata(412, 'Site, siz düzenlerken başka bir yerden güncellenmiş. Yazdıklarınızı kopyalayıp sayfayı yenileyin.');
  const clean = {}; for (const k of KEYS) if (k in site) clean[k] = site[k];
  const text = JSON.stringify(clean, null, 2) + '\n';
  if (text.length > 900000) throw new DepoHata(413, 'İçerik çok büyük.');
  const head = await call(token, `/git/ref/heads/${BRANCH}`);
  const parent = await call(token, `/git/commits/${head.object.sha}`);
  const tree = [];
  for (const [url, blob] of images) {
    if (!text.includes(JSON.stringify(url))) continue;
    const b = await call(token, '/git/blobs', { method: 'POST', body: { content: await toB64(blob), encoding: 'base64' } });
    tree.push({ path: 'public' + url, mode: '100644', type: 'blob', sha: b.sha });
  }
  const file = await call(token, '/git/blobs', { method: 'POST', body: { content: text, encoding: 'utf-8' } });
  tree.push({ path: FILE, mode: '100644', type: 'blob', sha: file.sha });
  const t = await call(token, '/git/trees', { method: 'POST', body: { base_tree: parent.tree.sha, tree } });
  const c = await call(token, '/git/commits', { method: 'POST', body: { message: 'Site içeriği panelden güncellendi', tree: t.sha, parents: [head.object.sha], author: { name: 'Site yönetimi', email: 'ipekyolumedia@users.noreply.github.com' } } });
  await call(token, `/git/refs/heads/${BRANCH}`, { method: 'PATCH', body: { sha: c.sha, force: false } });
  return file.sha;
}

// Şifreyle kilitli ortak giriş dosyasını yazar (kasa.js). Anahtarın açık hali buraya hiç gelmez.
const GIRIS = 'public/yonetim/giris.json';
export async function girisYaz(token, kasa) {
  let sha;
  try { sha = (await call(token, `/contents/${GIRIS}?ref=${BRANCH}`)).sha; } catch (e) { if (e.status !== 404) throw e; }
  await call(token, `/contents/${GIRIS}`, { method: 'PUT', body: { message: 'Panel giriş bilgileri güncellendi', branch: BRANCH, sha, content: btoa(JSON.stringify(kasa) + '\n'), author: { name: 'Site yönetimi', email: 'ipekyolumedia@users.noreply.github.com' } } });
}
