// Portal Karir & Mitra — PT. Fasel Tjipta Indonesia
// Login & database: Firebase (Auth + Cloud Firestore, server Jakarta).
// Berkas, salinan Google Sheets, dan email notifikasi: Google Apps Script milik akun perusahaan.
import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js';
import {
  getAuth, onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword,
  signInWithPopup, GoogleAuthProvider, sendEmailVerification, sendPasswordResetEmail,
  updateProfile, signOut, deleteUser, reauthenticateWithPopup, reauthenticateWithCredential, EmailAuthProvider
} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';
import {
  getFirestore, doc, getDoc, setDoc, deleteDoc, serverTimestamp
} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';

const CFG = {
  apiKey: 'AIzaSyBsFowIIngPeywAtVbsFvFWAegaExDt20M',
  authDomain: 'fasel-tjipta-indonesia.firebaseapp.com',
  projectId: 'fasel-tjipta-indonesia',
  storageBucket: 'fasel-tjipta-indonesia.firebasestorage.app',
  messagingSenderId: '622231198406',
  appId: '1:622231198406:web:17b98857b45d2fadbcd5c7'
};
const LAYANAN = 'https://script.google.com/macros/s/AKfycbyDLq92Es081vOQHDZHdYp-daZT6mFgStVolozLaKvUnXMD-OtceH5_oKUDADtSKcxh/exec';
const MAKS_BYTE = 5 * 1024 * 1024;
const MAKS_BERKAS = 6;
const TIPE = { pdf: 'application/pdf', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' };
const KUNCI = {
  pelamar: ['nama', 'hp', 'domisili', 'posisi', 'ikatan', 'pendidikan', 'jurusan', 'pengalaman', 'skk', 'ringkasan'],
  mitra: ['jenis', 'namaUsaha', 'pic', 'jabatan', 'hp', 'kota', 'kategori', 'bidang', 'nib', 'situs', 'portofolio']
};

const root = document.getElementById('portal');
const L = root && root.dataset.lang === 'en' ? 'en' : 'id';
const T = {
  id: {
    pilihPeran: 'Pilih dulu: pelamar kerja atau calon mitra.',
    lengkapi: 'Lengkapi kolom yang wajib diisi.',
    setuju: 'Centang persetujuan pemrosesan data terlebih dahulu.',
    cvWajib: 'Unggah CV Anda (minimal satu berkas).',
    daftarOk: 'Akun dibuat. Kami sudah mengirim email verifikasi.',
    verifUlang: 'Email verifikasi sudah dikirim ulang.',
    belumVerif: 'Email belum terverifikasi. Klik tautan di email Anda, lalu coba lagi.',
    lupaIsi: 'Tulis email Anda di kolom Email, lalu klik "Lupa kata sandi?" lagi.',
    lupaOk: 'Tautan untuk mengatur ulang kata sandi sudah dikirim ke email Anda.',
    menyimpan: 'Menyimpan…', mengunggah: 'Mengunggah ', tersimpan: 'Data tersimpan. Terima kasih, tim PT. Fasel Tjipta Indonesia akan meninjau dan menghubungi Anda bila sesuai.',
    tersimpanSebagian: 'Data tersimpan di database, tetapi salinan ke tim belum terkirim. Coba klik Simpan sekali lagi nanti.',
    terakhir: 'Terakhir diperbarui: ',
    hapus: 'Hapus', antre: 'akan diunggah saat disimpan', terkirim: 'terkirim',
    yakin: 'Klik sekali lagi untuk menghapus permanen', sandiHapus: 'Demi keamanan, tulis kata sandi Anda lalu klik Hapus sekali lagi.', terhapus: 'Akun dan data Anda sudah dihapus.',
    loginUlang: 'Data Anda sudah dihapus. Untuk menghapus akun login juga, masuk kembali lalu klik Hapus akun sekali lagi.',
    tipe: 'Format berkas tidak didukung: ', besar: 'Berkas lebih dari 5 MB: ', banyak: 'Paling banyak 6 berkas.',
    err: {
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
    }
  },
  en: {
    pilihPeran: 'First choose: job applicant or prospective partner.',
    lengkapi: 'Please fill in the required fields.',
    setuju: 'Please tick the data processing consent first.',
    cvWajib: 'Please upload your CV (at least one file).',
    daftarOk: 'Account created. We have sent you a verification email.',
    verifUlang: 'Verification email sent again.',
    belumVerif: 'Your email is not verified yet. Click the link in your email, then try again.',
    lupaIsi: 'Type your email in the Email field, then click "Forgot password?" again.',
    lupaOk: 'A password reset link has been sent to your email.',
    menyimpan: 'Saving…', mengunggah: 'Uploading ', tersimpan: 'Details saved. Thank you, the PT. Fasel Tjipta Indonesia team will review them and contact you if there is a match.',
    tersimpanSebagian: 'Details saved to the database, but the copy for our team was not sent. Please click Save again later.',
    terakhir: 'Last updated: ',
    hapus: 'Remove', antre: 'will be uploaded when you save', terkirim: 'sent',
    yakin: 'Click once more to delete permanently', sandiHapus: 'For security, type your password and click Delete again.', terhapus: 'Your account and data have been deleted.',
    loginUlang: 'Your data has been deleted. To delete the sign-in account too, sign in again and click Delete account once more.',
    tipe: 'File type not supported: ', besar: 'File larger than 5 MB: ', banyak: 'At most 6 files.',
    err: {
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
  }
}[L];

if (root) mulai();

function mulai() {
  const app = initializeApp(CFG);
  const auth = getAuth(app);
  auth.languageCode = L;
  const db = getFirestore(app);
  const q = new URLSearchParams(location.search);

  const views = [...root.querySelectorAll('[data-view]')];
  const pesan = root.querySelector('.pmsg');
  const fDaftar = root.querySelector('[data-form="daftar"]');
  const fMasuk = root.querySelector('[data-form="masuk"]');
  const fPeran = root.querySelector('[data-view="peran"]');
  const forms = { pelamar: root.querySelector('[data-view="pelamar"]'), mitra: root.querySelector('[data-view="mitra"]') };

  let peran = null;      // 'pelamar' | 'mitra'
  let berkas = [];       // berkas yang sudah tersimpan: [{id, nama}]
  let antre = [];        // File yang belum diunggah
  let dibuat = null;     // stempel waktu pembuatan data
  let sedangDaftar = false;

  const tampil = (nama) => { views.forEach(v => { v.hidden = v.dataset.view !== nama; }); };
  const info = (teks, jenis) => { pesan.textContent = teks || ''; pesan.className = 'pmsg' + (jenis ? ' ' + jenis : ''); };
  const salah = (e) => (e && (T.err[e.code] || T.err[e.message])) || (e && e.pesan) || T.err.umum;
  const sibuk = (on) => {
    root.classList.toggle('busy', on);
    root.querySelectorAll('button, input, select, textarea').forEach(el => { el.disabled = on; });
  };

  // ------------------------------------------------------------ tab daftar / masuk
  const pilihTab = (t) => {
    root.querySelectorAll('[data-tab]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.tab === t)));
    fDaftar.hidden = t !== 'daftar';
    fMasuk.hidden = t !== 'masuk';
    info('');
  };
  root.querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', () => pilihTab(b.dataset.tab)));
  if (location.hash === '#masuk') pilihTab('masuk');
  const jenisAwal = q.get('jenis');
  if (jenisAwal === 'pelamar' || jenisAwal === 'mitra') {
    root.querySelectorAll(`input[name="peran"][value="${jenisAwal}"]`).forEach(r => { r.checked = true; });
  }
  const peranDipilih = (form) => {
    const r = (form || fDaftar).querySelector('input[name="peran"]:checked');
    return r ? r.value : (jenisAwal === 'pelamar' || jenisAwal === 'mitra' ? jenisAwal : '');
  };

  // ------------------------------------------------------------ layanan Apps Script
  async function layanan(body) {
    const user = auth.currentUser;
    body.idToken = await user.getIdToken();
    const r = await fetch(LAYANAN, { method: 'POST', body: JSON.stringify(body) });
    const j = await r.json();
    if (!j.ok) { const e = new Error(j.error || 'umum'); e.pesan = T.err[j.error] || T.err.umum; throw e; }
    return j;
  }
  const base64 = (file) => new Promise((ok, gagal) => {
    const rd = new FileReader();
    rd.onload = () => ok(String(rd.result).split(',')[1] || '');
    rd.onerror = () => gagal(rd.error);
    rd.readAsDataURL(file);
  });
  const tipeBerkas = (f) => {
    const ext = (f.name.split('.').pop() || '').toLowerCase();
    return TIPE[ext] || '';
  };

  // ------------------------------------------------------------ daftar berkas
  function gambarBerkas() {
    const form = forms[peran];
    if (!form) return;
    const ul = form.querySelector('[data-files]');
    ul.textContent = '';
    const baris = (nama, ket, aksi) => {
      const li = document.createElement('li');
      const s = document.createElement('span');
      s.textContent = nama;
      const k = document.createElement('small');
      k.textContent = ' · ' + ket;
      s.appendChild(k);
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'plink'; b.textContent = T.hapus;
      b.addEventListener('click', aksi);
      li.append(s, b);
      ul.appendChild(li);
    };
    berkas.forEach((x, i) => baris(x.nama, T.terkirim, async () => {
      sibuk(true);
      try {
        await layanan({ aksi: 'hapusBerkas', jenis: peran, id: x.id });
        berkas.splice(i, 1);
        await setDoc(doc(db, peran, auth.currentUser.uid), { berkas, diubah: serverTimestamp() }, { merge: true });
        info('');
      } catch (e) { info(salah(e), 'err'); }
      finally { sibuk(false); gambarBerkas(); }
    }));
    antre.forEach((f, i) => baris(f.name, T.antre, () => { antre.splice(i, 1); gambarBerkas(); }));
  }
  Object.values(forms).forEach(form => {
    const input = form.querySelector('[data-file]');
    input.addEventListener('change', () => {
      const salahList = [];
      [...input.files].forEach(f => {
        if (!tipeBerkas(f)) return salahList.push(T.tipe + f.name);
        if (f.size > MAKS_BYTE) return salahList.push(T.besar + f.name);
        if (berkas.length + antre.length >= MAKS_BERKAS) return salahList.push(T.banyak);
        antre.push(f);
      });
      input.value = '';
      gambarBerkas();
      info([...new Set(salahList)].join(' '), salahList.length ? 'err' : '');
    });
  });

  // ------------------------------------------------------------ isi & baca formulir
  function isiForm(jenis, d) {
    const form = forms[jenis];
    KUNCI[jenis].forEach(k => {
      const el = form.elements[k];
      if (!el) return;
      const v = d[k] == null ? '' : String(d[k]);
      if (el.tagName === 'SELECT' && v && ![...el.options].some(o => o.value === v || o.text === v)) {
        el.add(new Option(v, v));
      }
      el.value = v;
    });
    form.elements.persetujuan.checked = !!d.persetujuan;
    let ket = form.querySelector('.pwaktu');
    if (!ket) { ket = document.createElement('p'); ket.className = 'phint pwaktu'; form.querySelector('h2').after(ket); }
    ket.textContent = d.diubah && d.diubah.toDate ? T.terakhir + d.diubah.toDate().toLocaleString(L === 'id' ? 'id-ID' : 'en-GB') : '';
  }
  function bacaForm(jenis) {
    const form = forms[jenis];
    const d = {};
    KUNCI[jenis].forEach(k => {
      const el = form.elements[k];
      if (!el) return;
      const v = el.value.trim();
      if (k === 'pengalaman') { if (v !== '') { const n = Math.round(Number(v)); if (Number.isFinite(n)) d[k] = Math.min(60, Math.max(0, n)); } return; }
      if (v !== '') d[k] = v;
    });
    return d;
  }

  // ------------------------------------------------------------ tampilan sesuai status login
  async function render(user) {
    if (!user) { peran = null; berkas = []; antre = []; tampil('auth'); return; }
    root.querySelectorAll('[data-email]').forEach(el => { el.textContent = user.email || ''; });
    let akun = await getDoc(doc(db, 'akun', user.uid));
    if (!akun.exists()) {
      const pilih = peranDipilih();
      const google = user.providerData.some(p => p.providerId === 'google.com');
      if (pilih && google) {
        await setDoc(doc(db, 'akun', user.uid), { peran: pilih, email: user.email || '', nama: (user.displayName || '').slice(0, 120), dibuat: serverTimestamp() });
        akun = await getDoc(doc(db, 'akun', user.uid));
      } else { tampil('peran'); return; }
    }
    peran = akun.data().peran;
    if (!user.emailVerified) { tampil('verif'); return; }
    const tok = await user.getIdTokenResult();
    if (!tok.claims.email_verified) await user.getIdToken(true);
    const snap = await getDoc(doc(db, peran, user.uid));
    const d = snap.exists() ? snap.data() : (peran === 'pelamar' ? { nama: user.displayName || '' } : { pic: user.displayName || '' });
    berkas = Array.isArray(d.berkas) ? d.berkas.filter(x => x && x.id && x.nama) : [];
    antre = [];
    dibuat = d.dibuat || null;
    isiForm(peran, d);
    gambarBerkas();
    tampil(peran);
  }
  const aman = async (user) => {
    try { await render(user); } catch (e) { info(salah(e), 'err'); tampil(user ? 'peran' : 'auth'); }
  };
  onAuthStateChanged(auth, (user) => { if (!sedangDaftar) aman(user); });

  // ------------------------------------------------------------ daftar dengan email
  fDaftar.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const pilih = peranDipilih();
    if (!pilih) return info(T.pilihPeran, 'err');
    if (!fDaftar.checkValidity()) { fDaftar.reportValidity(); return info(T.lengkapi, 'err'); }
    const nama = fDaftar.elements.nama.value.trim();
    const email = fDaftar.elements.email.value.trim();
    const sandi = fDaftar.elements.sandi.value;
    sedangDaftar = true; sibuk(true); info('');
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, sandi);
      await updateProfile(cred.user, { displayName: nama });
      await setDoc(doc(db, 'akun', cred.user.uid), { peran: pilih, email, nama, dibuat: serverTimestamp() });
      await sendEmailVerification(cred.user, { url: location.origin + location.pathname });
      sedangDaftar = false; sibuk(false);
      await aman(cred.user);
      info(T.daftarOk, 'ok');
    } catch (e) {
      sedangDaftar = false; sibuk(false);
      info(salah(e), 'err');
      if (auth.currentUser) aman(auth.currentUser);
    }
  });

  // ------------------------------------------------------------ masuk
  fMasuk.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    if (!fMasuk.checkValidity()) { fMasuk.reportValidity(); return info(T.lengkapi, 'err'); }
    sibuk(true); info('');
    try { await signInWithEmailAndPassword(auth, fMasuk.elements.email.value.trim(), fMasuk.elements.sandi.value); }
    catch (e) { info(salah(e), 'err'); }
    finally { sibuk(false); }
  });
  root.querySelector('[data-lupa]').addEventListener('click', async () => {
    const email = fMasuk.elements.email.value.trim();
    if (!email) return info(T.lupaIsi, 'err');
    sibuk(true);
    try { await sendPasswordResetEmail(auth, email); info(T.lupaOk, 'ok'); }
    catch (e) { info(e.code === 'auth/user-not-found' ? T.lupaOk : salah(e), e.code === 'auth/user-not-found' ? 'ok' : 'err'); }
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
    try { await sendEmailVerification(auth.currentUser, { url: location.origin + location.pathname }); info(T.verifUlang, 'ok'); }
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
      await setDoc(doc(db, 'akun', user.uid), { peran: pilih, email: user.email || '', nama: (user.displayName || '').slice(0, 120), dibuat: serverTimestamp() });
      if (!user.emailVerified) await sendEmailVerification(user, { url: location.origin + location.pathname });
      info('');
      sibuk(false);
      await aman(user);
    } catch (e) { info(salah(e), 'err'); sibuk(false); }
  });

  // ------------------------------------------------------------ simpan data pelamar / mitra
  Object.entries(forms).forEach(([jenis, form]) => form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    if (!form.checkValidity()) {
      form.reportValidity();
      return info(form.elements.persetujuan.checked ? T.lengkapi : T.setuju, 'err');
    }
    if (jenis === 'pelamar' && berkas.length + antre.length === 0) return info(T.cvWajib, 'err');
    const user = auth.currentUser;
    sibuk(true); info(T.menyimpan);
    try {
      while (antre.length) {
        const f = antre[0];
        info(T.mengunggah + f.name + '…');
        const r = await layanan({ aksi: 'unggah', jenis, nama: f.name, tipe: tipeBerkas(f), isi: await base64(f) });
        berkas.push({ id: r.id, nama: r.nama });
        antre.shift();
        gambarBerkas();
      }
      const d = bacaForm(jenis);
      const data = Object.assign({}, d, {
        email: user.email || '', berkas, persetujuan: true, bahasa: L,
        dibuat: dibuat || serverTimestamp(), diubah: serverTimestamp()
      });
      await setDoc(doc(db, jenis, user.uid), data);
      if (!dibuat) dibuat = new Date();
      try { await layanan({ aksi: 'simpan', jenis, data: Object.assign({}, d, { berkas }) }); info(T.tersimpan, 'ok'); }
      catch (e) { info(T.tersimpanSebagian, 'err'); }
      const ket = form.querySelector('.pwaktu');
      if (ket) ket.textContent = T.terakhir + new Date().toLocaleString(L === 'id' ? 'id-ID' : 'en-GB');
    } catch (e) { info(salah(e), 'err'); }
    finally { sibuk(false); gambarBerkas(); }
  }));

  // ------------------------------------------------------------ keluar & hapus akun
  root.querySelectorAll('[data-keluar]').forEach(b => b.addEventListener('click', async () => { info(''); await signOut(auth); }));
  root.querySelectorAll('[data-hapus]').forEach(b => {
    const asli = b.textContent;
    let siap = false, timer = null;
    b.addEventListener('click', async () => {
      if (!siap) {
        siap = true; b.textContent = T.yakin;
        timer = setTimeout(() => { siap = false; b.textContent = asli; }, 6000);
        return;
      }
      clearTimeout(timer); siap = false; b.textContent = asli;
      const user = auth.currentUser;
      const kotak = b.closest('.pdanger').querySelector('.preauth');
      sibuk(true);
      try {
        const google = user.providerData.some(p => p.providerId === 'google.com');
        const lama = Date.now() - Date.parse(user.metadata.lastSignInTime || 0) > 270000;
        if (lama) {
          if (google) await reauthenticateWithPopup(user, new GoogleAuthProvider());
          else {
            const sandi = kotak.querySelector('input').value;
            if (kotak.hidden || !sandi) { kotak.hidden = false; info(T.sandiHapus, 'err'); sibuk(false); kotak.querySelector('input').focus(); return; }
            await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, sandi));
          }
        }
        if (peran) {
          await layanan({ aksi: 'hapus', jenis: peran }).catch(() => {});
          await deleteDoc(doc(db, peran, user.uid)).catch(() => {});
        }
        await deleteDoc(doc(db, 'akun', user.uid)).catch(() => {});
        try { await deleteUser(user); info(T.terhapus, 'ok'); }
        catch (e) {
          if (e.code === 'auth/requires-recent-login') { await signOut(auth); info(T.loginUlang, 'err'); }
          else throw e;
        }
      } catch (e) { info(salah(e), 'err'); }
      finally { sibuk(false); kotak.querySelector('input').value = ''; }
    });
  });
}
