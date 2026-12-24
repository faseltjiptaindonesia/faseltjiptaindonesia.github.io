// Inti portal akun PT. Fasel Tjipta Indonesia, dipakai halaman masuk (portal.js) dan dasbor (akun.js).
// Login & database: Firebase (Auth + Cloud Firestore, server Jakarta).
// Berkas, salinan Google Sheets, dan email notifikasi: Google Apps Script milik akun perusahaan.
import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js';
import { getAuth, signOut } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';
import { getFirestore } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';

const CFG = {
  apiKey: 'AIzaSyBsFowIIngPeywAtVbsFvFWAegaExDt20M',
  authDomain: 'fasel-tjipta-indonesia.firebaseapp.com',
  projectId: 'fasel-tjipta-indonesia',
  storageBucket: 'fasel-tjipta-indonesia.firebasestorage.app',
  messagingSenderId: '622231198406',
  appId: '1:622231198406:web:17b98857b45d2fadbcd5c7'
};
const LAYANAN = 'https://script.google.com/macros/s/AKfycbyDLq92Es081vOQHDZHdYp-daZT6mFgStVolozLaKvUnXMD-OtceH5_oKUDADtSKcxh/exec';

export const L = document.documentElement.lang === 'en' ? 'en' : 'id';
const ERR = {
  id: {
    'auth/email-already-in-use': 'Email ini sudah terdaftar. Silakan masuk.',
    'auth/invalid-email': 'Format email tidak valid.',
    'auth/weak-password': 'Kata sandi minimal 8 karakter.',
    'auth/invalid-credential': 'Email atau kata sandi salah.',
    'auth/wrong-password': 'Email atau kata sandi salah.',
    'auth/user-not-found': 'Email atau kata sandi salah.',
    'auth/missing-password': 'Isi kata sandi.',
    'auth/too-many-requests': 'Terlalu banyak percobaan. Coba lagi beberapa menit lagi.',
    'auth/popup-closed-by-user': 'Jendela login Google ditutup sebelum selesai.',
    'auth/cancelled-popup-request': 'Jendela login Google ditutup sebelum selesai.',
    'auth/popup-blocked': 'Browser memblokir jendela login Google. Izinkan pop-up untuk situs ini.',
    'auth/network-request-failed': 'Koneksi internet bermasalah. Coba lagi.',
    'auth/requires-recent-login': 'Demi keamanan, masuk kembali lalu ulangi.',
    'permission-denied': 'Akses ditolak. Pastikan email sudah terverifikasi, lalu muat ulang halaman.',
    auth: 'Sesi tidak valid. Muat ulang halaman lalu coba lagi.',
    tipe: 'Format berkas tidak didukung.', besar: 'Berkas lebih dari 5 MB.', banyak: 'Batas jumlah berkas tercapai.', kosong: 'Berkas kosong.',
    umum: 'Terjadi kesalahan. Coba lagi beberapa saat lagi.'
  },
  en: {
    'auth/email-already-in-use': 'This email is already registered. Please sign in.',
    'auth/invalid-email': 'Invalid email format.',
    'auth/weak-password': 'Password must be at least 8 characters.',
    'auth/invalid-credential': 'Wrong email or password.',
    'auth/wrong-password': 'Wrong email or password.',
    'auth/user-not-found': 'Wrong email or password.',
    'auth/missing-password': 'Please enter your password.',
    'auth/too-many-requests': 'Too many attempts. Please try again in a few minutes.',
    'auth/popup-closed-by-user': 'The Google sign-in window was closed before finishing.',
    'auth/cancelled-popup-request': 'The Google sign-in window was closed before finishing.',
    'auth/popup-blocked': 'Your browser blocked the Google sign-in window. Allow pop-ups for this site.',
    'auth/network-request-failed': 'Network problem. Please try again.',
    'auth/requires-recent-login': 'For security, please sign in again and repeat.',
    'permission-denied': 'Access denied. Make sure your email is verified, then reload the page.',
    auth: 'Invalid session. Reload the page and try again.',
    tipe: 'File type not supported.', besar: 'File larger than 5 MB.', banyak: 'File limit reached.', kosong: 'Empty file.',
    umum: 'Something went wrong. Please try again shortly.'
  }
}[L];
export const salah = (e) => (e && (ERR[e.code] || ERR[e.message])) || ERR.umum;

const app = initializeApp(CFG);
export const auth = getAuth(app);
auth.languageCode = L;
export const db = getFirestore(app);

// Penanda ringan agar header di semua halaman tahu ada akun yang sedang masuk (tanpa memuat Firebase).
const TANDA = 'fzAkun';
export function tandai(nama) {
  try { if (nama) localStorage.setItem(TANDA, JSON.stringify({ nama: String(nama).slice(0, 60) })); else localStorage.removeItem(TANDA); } catch (e) { /* penyimpanan dimatikan */ }
}
export async function keluar() { tandai(''); await signOut(auth); }

/** Panggil Apps Script perusahaan dengan token login pengguna. */
export async function layanan(body) {
  body.idToken = await auth.currentUser.getIdToken();
  const r = await fetch(LAYANAN, { method: 'POST', body: JSON.stringify(body) });
  const j = await r.json();
  if (!j.ok) throw new Error(j.error || 'umum');
  return j;
}

/** Kotak pesan + status sibuk untuk satu wadah. */
export function alat(root) {
  const pesan = root.querySelector('.pmsg');
  return {
    info(teks, jenis) {
      pesan.textContent = teks || '';
      pesan.className = 'pmsg' + (jenis ? ' ' + jenis : '');
      if (teks && jenis === 'err') pesan.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    },
    sibuk(on) {
      root.classList.toggle('busy', on);
      root.setAttribute('aria-busy', String(on));
      root.querySelectorAll('button, input, select, textarea').forEach(el => {
        if (on) { if (!el.disabled) { el.disabled = true; el.dataset.sibuk = '1'; } }
        else if (el.dataset.sibuk) { el.disabled = false; delete el.dataset.sibuk; }
      });
    }
  };
}

/** Tombol lihat/sembunyikan kata sandi. */
export function mataSandi(root, lihat, tutup) {
  root.querySelectorAll('[data-mata]').forEach(b => b.addEventListener('click', () => {
    const i = b.parentElement.querySelector('input');
    const buka = i.type === 'password';
    i.type = buka ? 'text' : 'password';
    b.textContent = buka ? tutup : lihat;
    b.setAttribute('aria-pressed', String(buka));
  }));
}
