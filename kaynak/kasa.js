// Erişim anahtarı, yönetici şifresiyle kilitlenir (PBKDF2 + AES-GCM). İki yerde durabilir:
// - bu tarayıcıda (localStorage)
// - ortak giriş dosyasında (yonetim/giris.json): her cihazda yalnızca kullanıcı adı ve şifreyle girilir.
//   Dosya herkese açıktır; güvenliği şifrenin gücüne dayanır. Kullanıcı adı dosyaya yazılmaz, kilide katılır.
const KEY = 'bozkurt-hukuk:yonetim';
const TUR = 2000000;
const b64 = u => btoa(String.fromCharCode(...u));
const un = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function derive(secret, salt, iterations) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', iterations, salt }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
let ortak = null;
export async function ortakYukle(url) {
  const r = await fetch(url + '?t=' + Date.now(), { cache: 'no-store', credentials: 'omit' });
  if (r.status === 404) { ortak = null; return; }
  if (!r.ok) throw new Error('Giriş bilgileri yüklenemedi.');
  ortak = await r.json();
}
export const ortakVar = () => !!ortak;
export const ortakYap = v => { ortak = v; };
function yerel() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { return null; } }
// En son kaydedilen geçerlidir: şifre değişince yeni dosya yayınlanana kadar bu cihazdaki kayıt kullanılır.
export function hesap() { const y = yerel(); return ortak && (!y || (y.t || 0) <= ortak.t) ? ortak : y; }
export async function kilitle(name, pass, token) {
  const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await derive(name + '\n' + pass, salt, TUR), new TextEncoder().encode(token));
  return { v: 2, t: Date.now(), n: TUR, salt: b64(salt), iv: b64(iv), data: b64(new Uint8Array(data)) };
}
export const sakla = a => localStorage.setItem(KEY, JSON.stringify(a));
// Kullanıcı adı veya şifre yanlışsa hata verir.
export async function ac(name, pass) {
  const a = hesap();
  if (a.v !== 2 && name !== a.name) throw new Error('ad');
  const k = a.v === 2 ? await derive(name + '\n' + pass, un(a.salt), a.n) : await derive(pass, un(a.salt), 600000);
  return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: un(a.iv) }, k, un(a.data)));
}
export const sil = () => localStorage.removeItem(KEY);
