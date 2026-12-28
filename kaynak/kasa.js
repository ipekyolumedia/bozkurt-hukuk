// Cihazdaki kayıt: erişim anahtarı, yönetici şifresiyle kilitlenir (PBKDF2 + AES-GCM) ve yalnızca bu tarayıcıda durur.
const KEY = 'bozkurt-hukuk:yonetim';
const b64 = u => btoa(String.fromCharCode(...u));
const un = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function derive(pass, salt) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', iterations: 600000, salt }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
export function hesap() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { return null; } }
export async function kilitle(name, pass, token) {
  const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await derive(pass, salt), new TextEncoder().encode(token));
  localStorage.setItem(KEY, JSON.stringify({ name, salt: b64(salt), iv: b64(iv), data: b64(new Uint8Array(data)) }));
}
// Şifre yanlışsa hata verir.
export async function ac(pass) {
  const a = hesap();
  const d = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: un(a.iv) }, await derive(pass, un(a.salt)), un(a.data));
  return new TextDecoder().decode(d);
}
export const sil = () => localStorage.removeItem(KEY);
