// Halaman Masuk / Daftar. Setelah masuk, pengguna diarahkan ke dasbor di akun/.
import {
  onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, signInWithPopup,
  GoogleAuthProvider, sendEmailVerification, sendPasswordResetEmail, updateProfile,
  setPersistence, browserLocalPersistence, browserSessionPersistence
} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';
import { doc, getDoc, setDoc, serverTimestamp } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';
import { L, auth, db, salah, alat, tandai, keluar, mataSandi } from './portal-inti.js?v=4';

const T = {
  id: {
    pilihPeran: 'Pilih dulu: pelamar kerja atau calon mitra.', lengkapi: 'Lengkapi kolom yang wajib diisi.',
    daftarOk: 'Akun dibuat. Kami sudah mengirim email verifikasi.', verifUlang: 'Email verifikasi sudah dikirim ulang.',
    belumVerif: 'Email belum terverifikasi. Klik tautan di email Anda, lalu coba lagi.',
    lupaIsi: 'Tulis email Anda di kolom Email, lalu klik "Lupa kata sandi?" lagi.',
    lupaOk: 'Bila email itu terdaftar, tautan untuk mengatur ulang kata sandi sudah dikirim.',
    keluarOk: 'Anda sudah keluar.', terhapus: 'Akun dan data Anda sudah dihapus.', perlu: 'Silakan masuk untuk membuka halaman akun.',
    lihat: 'Lihat', tutup: 'Sembunyikan'
  },
  en: {
    pilihPeran: 'First choose: job applicant or prospective partner.', lengkapi: 'Please fill in the required fields.',
    daftarOk: 'Account created. We have sent you a verification email.', verifUlang: 'Verification email sent again.',
    belumVerif: 'Your email is not verified yet. Click the link in your email, then try again.',
    lupaIsi: 'Type your email in the Email field, then click "Forgot password?" again.',
    lupaOk: 'If that email is registered, a password reset link has been sent.',
    keluarOk: 'You are signed out.', terhapus: 'Your account and data have been deleted.', perlu: 'Please sign in to open your account page.',
    lihat: 'Show', tutup: 'Hide'
  }
}[L];

const root = document.getElementById('portal');
const { info, sibuk } = alat(root);
const q = new URLSearchParams(location.search);
const views = [...root.querySelectorAll('[data-view]')];
const fDaftar = root.querySelector('[data-form="daftar"]');
const fMasuk = root.querySelector('[data-form="masuk"]');
const fPeran = root.querySelector('[data-view="peran"]');
const lanjut = /^[a-z]{1,20}$/.test(q.get('lanjut') || '') ? '#' + q.get('lanjut') : '';
const alamat = location.origin + location.pathname;
let sedangDaftar = false;

const tampil = (nama) => views.forEach(v => { v.hidden = v.dataset.view !== nama; });
mataSandi(root, T.lihat, T.tutup);

const pilihTab = (t) => {
  root.querySelectorAll('[data-tab]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.tab === t)));
  fDaftar.hidden = t !== 'daftar';
  fMasuk.hidden = t !== 'masuk';
};
root.querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', () => { pilihTab(b.dataset.tab); info(''); }));
root.querySelectorAll('[data-ke]').forEach(b => b.addEventListener('click', () => { pilihTab(b.dataset.ke); info(''); }));

const jenisAwal = ['pelamar', 'mitra'].includes(q.get('jenis')) ? q.get('jenis') : '';
if (jenisAwal) root.querySelectorAll(`input[name="peran"][value="${jenisAwal}"]`).forEach(r => { r.checked = true; });
pilihTab(location.hash === '#daftar' || (jenisAwal && location.hash !== '#masuk') ? 'daftar' : 'masuk');
addEventListener('hashchange', () => { const h = location.hash.slice(1); if (h === 'masuk' || h === 'daftar') pilihTab(h); });
const peranDipilih = (form) => {
  const r = form.querySelector('input[name="peran"]:checked');
  return r ? r.value : jenisAwal;
};
const buatAkun = (user, peran) => setDoc(doc(db, 'akun', user.uid), {
  peran, email: user.email || '', nama: (user.displayName || '').slice(0, 120), dibuat: serverTimestamp()
});

async function render(user) {
  if (!user) { tandai(''); tampil('auth'); return; }
  root.querySelectorAll('[data-email]').forEach(el => { el.textContent = user.email || ''; });
  const akun = await getDoc(doc(db, 'akun', user.uid));
  if (!akun.exists()) {
    const pilih = fDaftar.hidden ? jenisAwal : peranDipilih(fDaftar);
    if (pilih && user.emailVerified) await buatAkun(user, pilih);
    else { tampil('peran'); return; }
  }
  if (!user.emailVerified) { tampil('verif'); return; }
  tandai(user.displayName || user.email);
  tampil('loading');
  location.replace('akun/' + lanjut);
}
const aman = async (user) => {
  try { await render(user); } catch (e) { info(salah(e), 'err'); tampil(user ? 'peran' : 'auth'); }
};

(async () => {
  if (q.has('keluar')) { await auth.authStateReady(); await keluar(); info(T.keluarOk, 'ok'); history.replaceState(null, '', alamat); }
  else if (q.has('terhapus')) { info(T.terhapus, 'ok'); history.replaceState(null, '', alamat); }
  else if (q.has('lanjut')) info(T.perlu);
  onAuthStateChanged(auth, (user) => { if (!sedangDaftar) { if (user && !q.has('keluar')) info(''); aman(user); } });
})();

// ------------------------------------------------------------ daftar dengan email
fDaftar.addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const pilih = peranDipilih(fDaftar);
  if (!pilih) return info(T.pilihPeran, 'err');
  if (!fDaftar.checkValidity()) { fDaftar.reportValidity(); return info(T.lengkapi, 'err'); }
  const { nama, email, sandi } = fDaftar.elements;
  sedangDaftar = true; sibuk(true); info('');
  try {
    const cred = await createUserWithEmailAndPassword(auth, email.value.trim(), sandi.value);
    await updateProfile(cred.user, { displayName: nama.value.trim() });
    await buatAkun(cred.user, pilih);
    await sendEmailVerification(cred.user, { url: alamat });
    sedangDaftar = false; sibuk(false);
    await aman(cred.user);
    info(T.daftarOk, 'ok');
  } catch (e) {
    sedangDaftar = false; sibuk(false);
    if (auth.currentUser) await aman(auth.currentUser);
    info(salah(e), 'err');
  }
});

// ------------------------------------------------------------ masuk
fMasuk.addEventListener('submit', async (ev) => {
  ev.preventDefault();
  if (!fMasuk.checkValidity()) { fMasuk.reportValidity(); return info(T.lengkapi, 'err'); }
  const { email, sandi, ingat } = fMasuk.elements;
  sibuk(true); info('');
  try {
    await setPersistence(auth, ingat.checked ? browserLocalPersistence : browserSessionPersistence);
    await signInWithEmailAndPassword(auth, email.value.trim(), sandi.value);
  } catch (e) { info(salah(e), 'err'); }
  finally { sibuk(false); }
});
root.querySelector('[data-lupa]').addEventListener('click', async () => {
  const email = fMasuk.elements.email.value.trim();
  if (!email) { info(T.lupaIsi, 'err'); fMasuk.elements.email.focus(); return; }
  sibuk(true);
  try { await sendPasswordResetEmail(auth, email); info(T.lupaOk, 'ok'); }
  catch (e) { if (e.code === 'auth/user-not-found') info(T.lupaOk, 'ok'); else info(salah(e), 'err'); }
  finally { sibuk(false); }
});
root.querySelectorAll('[data-google]').forEach(b => b.addEventListener('click', async () => {
  sibuk(true); info('');
  try { await signInWithPopup(auth, new GoogleAuthProvider()); }
  catch (e) { info(salah(e), 'err'); }
  finally { sibuk(false); }
}));

// ------------------------------------------------------------ verifikasi email
root.querySelector('[data-cek]').addEventListener('click', async () => {
  sibuk(true);
  try {
    await auth.currentUser.reload();
    if (auth.currentUser.emailVerified) { await auth.currentUser.getIdToken(true); info(''); await aman(auth.currentUser); }
    else info(T.belumVerif, 'err');
  } catch (e) { info(salah(e), 'err'); }
  finally { sibuk(false); }
});
root.querySelector('[data-ulang]').addEventListener('click', async () => {
  sibuk(true);
  try { await sendEmailVerification(auth.currentUser, { url: alamat }); info(T.verifUlang, 'ok'); }
  catch (e) { info(salah(e), 'err'); }
  finally { sibuk(false); }
});

// ------------------------------------------------------------ pilih peran (akun Google baru)
fPeran.addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const pilih = peranDipilih(fPeran);
  if (!pilih) return info(T.pilihPeran, 'err');
  const user = auth.currentUser;
  sibuk(true);
  try {
    await buatAkun(user, pilih);
    if (!user.emailVerified) await sendEmailVerification(user, { url: alamat });
    info(''); sibuk(false);
    await aman(user);
  } catch (e) { info(salah(e), 'err'); sibuk(false); }
});
root.querySelectorAll('[data-keluar]').forEach(b => b.addEventListener('click', async () => { await keluar(); pilihTab('masuk'); info(T.keluarOk, 'ok'); }));
