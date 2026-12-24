// Dasbor akun pelamar & mitra: ringkasan, profil, pengisian data, dokumen, keamanan.
import {
  onAuthStateChanged, updateProfile, updatePassword, deleteUser, GoogleAuthProvider,
  reauthenticateWithPopup, reauthenticateWithCredential, EmailAuthProvider
} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';
import { doc, getDoc, setDoc, deleteDoc, serverTimestamp } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';
import { L, auth, db, salah, alat, tandai, keluar, layanan, mataSandi } from './portal-inti.js?v=4';

const MAKS_BYTE = 5 * 1024 * 1024;
const MAKS_BERKAS = 6;
const TIPE = { pdf: 'application/pdf', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' };
// Nama kolom mengikuti aturan keamanan database; jangan menambah kolom tanpa mengubah aturannya.
const KOLOM = {
  pelamar: ['nama', 'hp', 'domisili', 'posisi', 'ikatan', 'pendidikan', 'jurusan', 'pengalaman', 'skk', 'ringkasan'],
  mitra: ['jenis', 'namaUsaha', 'pic', 'jabatan', 'hp', 'kota', 'kategori', 'bidang', 'nib', 'situs', 'portofolio']
};
const WAJIB = {
  pelamar: ['nama', 'hp', 'domisili', 'posisi'],
  mitra: ['jenis', 'namaUsaha', 'pic', 'hp', 'kota', 'kategori', 'bidang']
};
const DIHITUNG = {
  pelamar: { diri: ['nama', 'hp', 'domisili', 'posisi', 'ikatan'], keahlian: ['pendidikan', 'jurusan', 'skk'], pengalaman: ['pengalaman', 'ringkasan'] },
  mitra: { usaha: ['jenis', 'namaUsaha', 'kota', 'kategori', 'bidang', 'pic', 'jabatan', 'hp'], portofolio: ['portofolio'] }
};
// Daftar berbaris disimpan sebagai teks yang tetap mudah dibaca tim di Google Sheets.
const PANJANG = { pelamar: 'ringkasan', mitra: 'portofolio' };
const PENANDA = { pelamar: 'Riwayat pengalaman:', mitra: 'Daftar pekerjaan:' };

const T = {
  id: {
    lengkapi: 'Lengkapi kolom yang wajib diisi.', setuju: 'Centang persetujuan pemrosesan data terlebih dahulu.',
    diriDulu: { pelamar: 'Isi dan simpan Data diri terlebih dahulu.', mitra: 'Isi dan simpan Data usaha terlebih dahulu.' },
    menyimpan: 'Menyimpan…', mengunggah: 'Mengunggah ', tersimpan: 'Perubahan tersimpan.', terunggah: 'Dokumen terunggah.', dihapus: 'Dokumen dihapus.',
    sebagian: 'Data tersimpan di akun Anda, tetapi salinan untuk tim perusahaan belum terkirim. Klik Simpan sekali lagi nanti.',
    kepanjangan: 'Isian terlalu panjang. Ringkas menjadi paling banyak {n} karakter.',
    hapus: 'Hapus', yakinBerkas: 'Klik lagi untuk menghapus', yakin: 'Klik sekali lagi untuk menghapus permanen',
    sandiHapus: 'Demi keamanan, tulis kata sandi Anda lalu klik Hapus sekali lagi.',
    loginUlang: 'Data Anda sudah dihapus. Untuk menghapus akun login juga, masuk kembali lalu ulangi.',
    tipe: 'Format berkas tidak didukung: ', besar: 'Berkas lebih dari 5 MB: ', banyak: 'Paling banyak 6 dokumen.',
    sandiOk: 'Kata sandi berhasil diubah.', sandiBeda: 'Ulangi kata sandi baru dengan tulisan yang sama.', sandiLama: 'Kata sandi saat ini salah.',
    peran: { pelamar: 'Pelamar / tenaga ahli', mitra: 'Calon mitra' }, kosong: 'Belum diisi', tahun: ' tahun', belumDok: 'Belum ada dokumen.',
    status: { kosong: 'Belum diisi', sebagian: 'Belum lengkap', dok: 'Menunggu dokumen', kirim: 'Terkirim ke perusahaan' },
    ket: {
      kosong: 'Mulai dengan mengisi data pokok. Data lain bisa dilengkapi bertahap.',
      dok: { pelamar: 'Data pokok sudah tersimpan. Unggah CV agar data Anda diteruskan ke tim kami.', mitra: '' },
      sebagian: 'Data Anda sudah diteruskan ke tim kami. Lengkapi bagian lain agar penilaian lebih mudah.',
      kirim: 'Data Anda sudah lengkap. Tim kami akan menghubungi Anda bila sesuai kebutuhan proyek.'
    },
    halo: 'Selamat datang, ', lihat: 'Lihat', tutup: 'Sembunyikan', dari: ' dari ', selesai: 'Lengkap', lanjutkan: 'Lengkapi', ubah: 'Ubah',
    kartu: { diri: 'Data diri', keahlian: 'Pendidikan & sertifikat', pengalaman: 'Pengalaman kerja', usaha: 'Data usaha', portofolio: 'Legalitas & portofolio', dokumen: 'Dokumen' },
    label: {
      nama: 'Nama lengkap', email: 'Email', hp: 'No. HP / WhatsApp', domisili: 'Domisili', posisi: 'Posisi / bidang yang diminati', ikatan: 'Bentuk kerja',
      pendidikan: 'Pendidikan terakhir', jurusan: 'Jurusan', skk: 'SKK / sertifikat keahlian', pengalaman: 'Lama pengalaman', ringkasan: 'Ringkasan',
      jenis: 'Jenis', namaUsaha: 'Nama perusahaan / usaha', pic: 'Penanggung jawab', jabatan: 'Jabatan', kota: 'Kota / alamat kantor', kategori: 'Kategori kemitraan',
      bidang: 'Bidang / lingkup pekerjaan', nib: 'NIB', situs: 'Situs web', portofolio: 'Ringkasan usaha', riwayat: { pelamar: 'Riwayat pengalaman', mitra: 'Daftar pekerjaan' }
    },
    belumSimpan: 'Ada perubahan yang belum disimpan.', hapusBaris: 'Hapus baris', cara: { password: 'Email dan kata sandi', 'google.com': 'Akun Google' }
  },
  en: {
    lengkapi: 'Please fill in the required fields.', setuju: 'Please tick the data processing consent first.',
    diriDulu: { pelamar: 'Fill in and save your Personal details first.', mitra: 'Fill in and save your Business details first.' },
    menyimpan: 'Saving…', mengunggah: 'Uploading ', tersimpan: 'Changes saved.', terunggah: 'Document uploaded.', dihapus: 'Document removed.',
    sebagian: 'Your details are saved to your account, but the copy for our team was not sent. Please click Save again later.',
    kepanjangan: 'Too long. Please shorten it to at most {n} characters.',
    hapus: 'Remove', yakinBerkas: 'Click again to remove', yakin: 'Click once more to delete permanently',
    sandiHapus: 'For security, type your password and click Delete again.',
    loginUlang: 'Your data has been deleted. To delete the sign-in account too, sign in again and repeat.',
    tipe: 'File type not supported: ', besar: 'File larger than 5 MB: ', banyak: 'At most 6 documents.',
    sandiOk: 'Password changed.', sandiBeda: 'Repeat the new password exactly.', sandiLama: 'Your current password is wrong.',
    peran: { pelamar: 'Applicant / expert', mitra: 'Prospective partner' }, kosong: 'Not filled in', tahun: ' years', belumDok: 'No documents yet.',
    status: { kosong: 'Not started', sebagian: 'Incomplete', dok: 'Waiting for documents', kirim: 'Sent to the company' },
    ket: {
      kosong: 'Start with the main details. You can complete the rest step by step.',
      dok: { pelamar: 'Main details saved. Upload your CV so your details reach our team.', mitra: '' },
      sebagian: 'Your details have reached our team. Complete the other sections to make the review easier.',
      kirim: 'Your details are complete. Our team will contact you if there is a match with a project.'
    },
    halo: 'Welcome, ', lihat: 'Show', tutup: 'Hide', dari: ' of ', selesai: 'Complete', lanjutkan: 'Complete it', ubah: 'Edit',
    kartu: { diri: 'Personal details', keahlian: 'Education & certificates', pengalaman: 'Work experience', usaha: 'Business details', portofolio: 'Licences & portfolio', dokumen: 'Documents' },
    label: {
      nama: 'Full name', email: 'Email', hp: 'Phone / WhatsApp', domisili: 'City of residence', posisi: 'Role / field of interest', ikatan: 'Type of work',
      pendidikan: 'Highest education', jurusan: 'Major', skk: 'SKK / professional certificates', pengalaman: 'Years of experience', ringkasan: 'Summary',
      jenis: 'Type', namaUsaha: 'Company / business name', pic: 'Person in charge', jabatan: 'Position', kota: 'City / office address', kategori: 'Partnership category',
      bidang: 'Field / scope of work', nib: 'Business ID (NIB)', situs: 'Website', portofolio: 'Business summary', riwayat: { pelamar: 'Work history', mitra: 'Past projects' }
    },
    belumSimpan: 'You have unsaved changes.', hapusBaris: 'Remove row', cara: { password: 'Email and password', 'google.com': 'Google account' }
  }
}[L];

const root = document.getElementById('akun');
const { info: pesan, sibuk } = alat(root);
let jeda = null;
const info = (teks, jenis) => { clearTimeout(jeda); pesan(teks, jenis); if (jenis === 'ok') jeda = setTimeout(() => pesan(''), 7000); };
const $ = (s, r = root) => r.querySelector(s);
const $$ = (s, r = root) => [...r.querySelectorAll(s)];
const el = (tag, kelas, teks) => { const e = document.createElement(tag); if (kelas) e.className = kelas; if (teks != null) e.textContent = teks; return e; };

let user = null, peran = null, data = {}, ada = false, kotor = false, pergi = false;
const pokok = () => (peran === 'mitra' ? 'usaha' : 'diri');
const berkas = () => (Array.isArray(data.berkas) ? data.berkas : []);
const isi = (k) => { const v = data[k]; return v != null && String(v).trim() !== ''; };

// ------------------------------------------------------------ daftar berbaris <-> teks
const bersih = (s) => String(s || '').replace(/[|\r\n]+/g, ' ').replace(/\s+/g, ' ').trim();
function urai(teks) {
  const tanda = PENANDA[peran], s = String(teks || ''), i = s.lastIndexOf(tanda);
  if (i < 0) return { ringkas: s.trim(), baris: [] };
  const baris = s.slice(i + tanda.length).split('\n').map(x => x.trim()).filter(x => x.startsWith('- ')).map(x => {
    const p = x.slice(2).split(' | ');
    return { tahun: p[0] || '', peran: p[1] || '', proyek: p[2] || '', uraian: p.slice(3).join(' ') };
  }).map(b => Object.fromEntries(Object.entries(b).map(([k, v]) => [k, v === '-' ? '' : v])));
  return { ringkas: s.slice(0, i).trim(), baris };
}
function rangkai(ringkas, baris) {
  const b = baris.map(x => ['tahun', 'peran', 'proyek', 'uraian'].map(k => bersih(x[k]))).filter(x => x.some(Boolean));
  const t = b.map(x => { const y = x[3] ? x : x.slice(0, 3); return '- ' + y.map(v => v || '-').join(' | '); }).join('\n');
  return [ringkas.trim(), t && PENANDA[peran] + '\n' + t].filter(Boolean).join('\n\n');
}
function tambahBaris(wadah, nilai) {
  const tpl = $('template', wadah.parentElement).content.firstElementChild.cloneNode(true);
  $$('[data-k]', tpl).forEach(i => { i.value = (nilai && nilai[i.dataset.k]) || ''; });
  const h = $('[data-buang]', tpl);
  h.setAttribute('aria-label', T.hapusBaris);
  h.addEventListener('click', () => { tpl.remove(); kotor = true; });
  wadah.appendChild(tpl);
  return tpl;
}
const bacaBaris = (wadah) => [...wadah.children].map(r => Object.fromEntries($$('[data-k]', r).map(i => [i.dataset.k, i.value])));

// ------------------------------------------------------------ menghitung kelengkapan
function hitung() {
  const bag = Object.entries(DIHITUNG[peran]).map(([id, ks]) => ({ id, ada: ks.filter(isi).length, total: ks.length }));
  bag.push({ id: 'dokumen', ada: Math.min(1, berkas().length), total: 1 });
  const a = bag.reduce((n, b) => n + b.ada, 0), t = bag.reduce((n, b) => n + b.total, 0);
  const siap = ada && WAJIB[peran].every(isi) && (peran === 'mitra' || berkas().length > 0);
  const persen = Math.round(a / t * 100);
  const status = !ada ? 'kosong' : !siap ? 'dok' : persen < 100 ? 'sebagian' : 'kirim';
  return { bag, persen, siap, status };
}

// ------------------------------------------------------------ menggambar halaman
function gambarAkun() {
  const nama = (peran === 'pelamar' ? data.nama : data.pic) || user.displayName || user.email;
  const huruf = nama.split(/\s+/).filter(Boolean).slice(0, 2).map(x => x[0]).join('').toUpperCase();
  $$('[data-avatar]').forEach(a => {
    a.textContent = huruf;
    if (user.photoURL && /^https:\/\/[a-z0-9.-]+\.googleusercontent\.com\//.test(user.photoURL)) {
      const g = new Image(); g.alt = ''; g.referrerPolicy = 'no-referrer';
      g.onload = () => { a.textContent = ''; a.appendChild(g); };
      g.src = user.photoURL;
    }
  });
  const isiTeks = { nama, email: user.email || '', peran: T.peran[peran], halo: T.halo + nama.split(/\s+/)[0], usaha: data.namaUsaha || data.posisi || '' };
  Object.entries(isiTeks).forEach(([k, v]) => $$(`[data-t="${k}"]`).forEach(e => { e.textContent = v; }));
  tandai(nama);
}
function gambarRingkasan() {
  const h = hitung();
  $('[data-persen]').textContent = h.persen + '%';
  const bar = $('[data-bar]');
  bar.firstElementChild.style.width = h.persen + '%';
  bar.setAttribute('aria-valuenow', h.persen);
  const st = $('[data-status]');
  st.textContent = T.status[h.status === 'sebagian' ? 'kirim' : h.status];
  st.dataset.status = h.siap ? 'ok' : 'tunggu';
  $('[data-ketstatus]').textContent = h.status === 'dok' ? T.ket.dok[peran] : T.ket[h.status];
  $('[data-waktu]').textContent = data.diubah && data.diubah.toDate ? data.diubah.toDate().toLocaleString(L === 'id' ? 'id-ID' : 'en-GB', { dateStyle: 'long', timeStyle: 'short' }) : '-';
  $('[data-jmldok]').textContent = berkas().length + T.dari + MAKS_BERKAS;
  const ul = $('[data-langkah]');
  ul.textContent = '';
  h.bag.forEach(b => {
    const li = el('li', b.ada === b.total ? 'ok' : ''), a = el('a');
    a.href = '#' + b.id;
    a.append(el('b', '', T.kartu[b.id]), el('small', '', b.ada === b.total ? T.selesai : b.ada + T.dari + b.total), el('span', 'aksi', b.ada === b.total ? T.ubah : T.lanjutkan));
    li.appendChild(a); ul.appendChild(li);
  });
  $$('[data-tanda]').forEach(s => { const b = h.bag.find(x => x.id === s.dataset.tanda); s.classList.toggle('ok', !!b && b.ada === b.total); });
}
function gambarProfil() {
  const w = $('[data-profil]');
  w.textContent = '';
  const kelompok = peran === 'pelamar'
    ? [['diri', ['nama', 'email', 'hp', 'domisili', 'posisi', 'ikatan']], ['keahlian', ['pendidikan', 'jurusan', 'skk']], ['pengalaman', ['pengalaman', 'ringkasan']]]
    : [['usaha', ['namaUsaha', 'jenis', 'kategori', 'bidang', 'kota', 'situs', 'pic', 'jabatan', 'hp', 'email']], ['portofolio', ['nib', 'portofolio']]];
  const kepala = (id) => {
    const s = el('section', 'pblok'), h = el('div', 'pkepala');
    const a = el('a', 'plink', T.ubah); a.href = '#' + id;
    h.append(el('h3', '', T.kartu[id]), a); s.appendChild(h); return s;
  };
  kelompok.forEach(([id, ks]) => {
    const s = kepala(id), dl = el('dl');
    let riwayat = [];
    ks.forEach(k => {
      let v = k === 'email' ? user.email : data[k];
      if (k === PANJANG[peran]) { const u = urai(v); v = u.ringkas; riwayat = u.baris; }
      if (k === 'pengalaman' && isi(k)) v = v + T.tahun;
      const d = el('div', k === PANJANG[peran] || k === 'skk' || k === 'bidang' ? 'lebar' : '');
      const dd = el('dd', v ? '' : 'kosong', v || T.kosong);
      d.append(el('dt', '', T.label[k]), dd); dl.appendChild(d);
    });
    s.appendChild(dl);
    if (riwayat.length) {
      const ol = el('ol', 'riwayat');
      riwayat.forEach(r => {
        const li = el('li');
        li.append(el('span', 'thn', r.tahun), el('b', '', r.peran || r.proyek));
        if (r.peran && r.proyek) li.append(el('span', '', r.proyek));
        if (r.uraian) li.append(el('p', '', r.uraian));
        ol.appendChild(li);
      });
      s.append(el('h4', '', T.label.riwayat[peran]), ol);
    }
    w.appendChild(s);
  });
  const s = kepala('dokumen'), u = el('ul', 'pdok');
  berkas().forEach(b => u.appendChild(el('li', '', b.nama)));
  s.appendChild(berkas().length ? u : el('p', 'phint', T.belumDok));
  w.appendChild(s);
}
function gambarDokumen() {
  const ul = $('[data-files]');
  ul.textContent = '';
  berkas().forEach(b => {
    const li = el('li'), t = el('button', 'plink', T.hapus);
    t.type = 'button';
    let siap = false;
    t.addEventListener('click', async () => {
      if (!siap) { siap = true; t.textContent = T.yakinBerkas; setTimeout(() => { siap = false; t.textContent = T.hapus; }, 5000); return; }
      sibuk(true);
      try {
        await layanan({ aksi: 'hapusBerkas', jenis: peran, id: b.id });
        await simpan({ berkas: berkas().filter(x => x.id !== b.id) }, T.dihapus);
      } catch (e) { info(salah(e), 'err'); }
      finally { sibuk(false); }
    });
    li.append(el('span', '', b.nama), t);
    ul.appendChild(li);
  });
  $('[data-kosongdok]').hidden = berkas().length > 0;
  $('[data-unggah]').hidden = !ada || berkas().length >= MAKS_BERKAS;
  $('[data-kunci]').hidden = ada;
  $('[data-kunci] p').textContent = T.diriDulu[peran];
}
function isiForm() {
  $$('form[data-simpan]').forEach(f => {
    [...f.elements].forEach(i => {
      if (!i.name || !KOLOM[peran].includes(i.name)) return;
      const v = data[i.name] == null ? '' : String(data[i.name]);
      if (i.name === PANJANG[peran]) { i.value = urai(v).ringkas; return; }
      if (i.tagName === 'SELECT' && v && ![...i.options].some(o => o.value === v)) i.add(new Option(v, v));
      i.value = v;
    });
    if (f.elements.persetujuan) f.elements.persetujuan.checked = ada;
  });
  const w = $('[data-riwayat]');
  if (w) { w.textContent = ''; const b = urai(data[PANJANG[peran]]).baris; (b.length ? b : [null]).forEach(x => tambahBaris(w, x)); }
  const s = $('[data-skk]');
  if (s) { s.textContent = ''; const b = String(data.skk || '').split(/\s*;\s*/).filter(Boolean); (b.length ? b : ['']).forEach(x => tambahBaris(s, { skk: x })); }
  $$('[data-hitung]').forEach(h => h.dispatchEvent(new Event('segarkan')));
  kotor = false;
}
function gambarSemua() { gambarAkun(); gambarRingkasan(); gambarProfil(); gambarDokumen(); isiForm(); }

// ------------------------------------------------------------ navigasi antarbagian
function buka(id) {
  const semua = $$('[data-bagian]');
  const s = semua.find(x => x.dataset.bagian === id) || semua[0];
  semua.forEach(x => { x.hidden = x !== s; });
  $$('.akunnav a[href^="#"]').forEach(a => { if (a.getAttribute('href') === '#' + s.dataset.bagian) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  const j = $('h1,h2', s);
  document.title = s.dataset.judul + ' | PT. Fasel Tjipta Indonesia';
  return j;
}
let kini = location.hash;
addEventListener('hashchange', () => {
  if (pergi || !peran || location.hash === kini) return;
  if (kotor && !confirm(T.belumSimpan + (L === 'id' ? ' Tinggalkan bagian ini?' : ' Leave this section?'))) { history.replaceState(null, '', kini || '#ringkasan'); return; }
  if (kotor) isiForm();
  kini = location.hash;
  info('');
  const j = buka(location.hash.slice(1));
  j.tabIndex = -1; j.focus({ preventScroll: true });
  (matchMedia('(max-width:980px)').matches ? $('.akunisi') : root).scrollIntoView({ block: 'start' });
});
addEventListener('beforeunload', (e) => { if (kotor && !pergi) e.preventDefault(); });
root.addEventListener('input', (e) => { if (e.target.closest('form[data-simpan]')) kotor = true; });

// ------------------------------------------------------------ menyimpan
async function simpan(ubahan, pesanOk) {
  const d = {};
  KOLOM[peran].forEach(k => { const v = k in ubahan ? ubahan[k] : data[k]; if (v != null && v !== '') d[k] = v; });
  const b = ubahan.berkas || berkas();
  await setDoc(doc(db, peran, user.uid), Object.assign({}, d, {
    email: user.email || '', berkas: b, persetujuan: true, bahasa: L, dibuat: data.dibuat || serverTimestamp(), diubah: serverTimestamp()
  }));
  const snap = await getDoc(doc(db, peran, user.uid));
  data = snap.data() || {}; ada = true;
  gambarSemua();
  // Salinan ke Google Sheets & notifikasi hanya dikirim bila data pokok (dan CV untuk pelamar) sudah ada.
  if (!hitung().siap) { info(pesanOk, 'ok'); return; }
  try { await layanan({ aksi: 'simpan', jenis: peran, data: Object.assign({}, d, { berkas: b }) }); info(pesanOk, 'ok'); }
  catch (e) { info(T.sebagian, 'err'); }
}
function pasangForm() {
  $$('form[data-simpan]').forEach(f => f.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    if (!f.checkValidity()) { f.reportValidity(); return info(f.elements.persetujuan && !f.elements.persetujuan.checked && WAJIB[peran].every(k => !f.elements[k] || f.elements[k].value.trim()) ? T.setuju : T.lengkapi, 'err'); }
    const id = f.closest('[data-bagian]').dataset.bagian;
    if (!ada && id !== pokok()) return info(T.diriDulu[peran], 'err');
    const u = {};
    for (const i of f.elements) {
      if (!i.name || !KOLOM[peran].includes(i.name)) continue;
      const v = i.value.trim();
      if (i.name === 'pengalaman') { const n = Math.round(Number(v)); u[i.name] = v === '' || !Number.isFinite(n) ? '' : Math.min(60, Math.max(0, n)); }
      else u[i.name] = v;
    }
    const w = $('[data-riwayat]', f), s = $('[data-skk]', f);
    if (w) { u[PANJANG[peran]] = rangkai(u[PANJANG[peran]] || '', bacaBaris(w)); if (u[PANJANG[peran]].length > 3000) return info(T.kepanjangan.replace('{n}', '3000'), 'err'); }
    if (s) { u.skk = bacaBaris(s).map(x => bersih(x.skk).replace(/;/g, ',')).filter(Boolean).join('; '); if (u.skk.length > 300) return info(T.kepanjangan.replace('{n}', '300'), 'err'); }
    sibuk(true); info(T.menyimpan);
    try {
      await simpan(u, T.tersimpan);
      const nama = peran === 'pelamar' ? u.nama : u.pic;
      if (nama && nama !== user.displayName) await updateProfile(user, { displayName: nama }).catch(() => {});
    } catch (e) { info(salah(e), 'err'); }
    finally { sibuk(false); }
  }));
  $$('[data-tambah]').forEach(b => b.addEventListener('click', () => {
    const w = $(`[data-${b.dataset.tambah}]`);
    const r = tambahBaris(w); $('input', r).focus();
  }));
  $$('[data-hitung]').forEach(h => {
    const t = h.closest('label').querySelector('textarea');
    const f = () => { h.textContent = t.value.length + ' / ' + t.maxLength; };
    t.addEventListener('input', f); h.addEventListener('segarkan', f); f();
  });
}

// ------------------------------------------------------------ dokumen
const base64 = (file) => new Promise((ok, gagal) => {
  const rd = new FileReader();
  rd.onload = () => ok(String(rd.result).split(',')[1] || '');
  rd.onerror = () => gagal(rd.error);
  rd.readAsDataURL(file);
});
function pasangDokumen() {
  const input = $('[data-file]'), jenis = $('[data-jenisdok]'), zona = $('.pdrop');
  const unggah = async (files) => {
    const tolak = [], antre = [];
    [...files].forEach(f => {
      const tipe = TIPE[(f.name.split('.').pop() || '').toLowerCase()];
      if (!tipe) tolak.push(T.tipe + f.name);
      else if (f.size > MAKS_BYTE) tolak.push(T.besar + f.name);
      else if (berkas().length + antre.length >= MAKS_BERKAS) tolak.push(T.banyak);
      else antre.push([f, tipe]);
    });
    input.value = '';
    if (!antre.length) return tolak.length && info([...new Set(tolak)].join(' '), 'err');
    sibuk(true);
    const label = jenis.value, baru = berkas().slice();
    try {
      for (const [f, tipe] of antre) {
        info(T.mengunggah + f.name + '…');
        const nama = f.name.toLowerCase().startsWith(label.toLowerCase()) ? f.name : label + ' - ' + f.name;
        const r = await layanan({ aksi: 'unggah', jenis: peran, nama, tipe, isi: await base64(f) });
        baru.push({ id: r.id, nama: r.nama });
      }
      await simpan({ berkas: baru }, T.terunggah);
      if (tolak.length) info(T.terunggah + ' ' + [...new Set(tolak)].join(' '), 'err');
    } catch (e) {
      if (baru.length > berkas().length) await simpan({ berkas: baru }, '').catch(() => {});
      info(salah(e), 'err');
    } finally { sibuk(false); }
  };
  input.addEventListener('change', () => unggah(input.files));
  ['dragover', 'dragenter'].forEach(n => zona.addEventListener(n, e => { e.preventDefault(); zona.classList.add('atas'); }));
  ['dragleave', 'drop'].forEach(n => zona.addEventListener(n, e => { e.preventDefault(); zona.classList.remove('atas'); }));
  zona.addEventListener('drop', e => { if (!input.disabled) unggah(e.dataTransfer.files); });
}

// ------------------------------------------------------------ keamanan akun
function pasangKeamanan() {
  const punya = (id) => user.providerData.some(p => p.providerId === id);
  $('[data-cara]').textContent = user.providerData.map(p => T.cara[p.providerId] || p.providerId).join(', ');
  const f = $('[data-form="sandi"]');
  f.hidden = !punya('password');
  $('[data-hanyagoogle]').hidden = punya('password');
  f.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    if (!f.checkValidity()) { f.reportValidity(); return info(T.lengkapi, 'err'); }
    const { lama, baru, ulang } = f.elements;
    if (baru.value !== ulang.value) { info(T.sandiBeda, 'err'); ulang.focus(); return; }
    sibuk(true);
    try {
      await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, lama.value));
      await updatePassword(user, baru.value);
      f.reset(); info(T.sandiOk, 'ok');
    } catch (e) { info(/invalid-credential|wrong-password/.test(e.code || '') ? T.sandiLama : salah(e), 'err'); }
    finally { sibuk(false); }
  });

  const b = $('[data-hapus]'), kotak = $('.preauth'), asli = b.textContent;
  let siap = false, timer = null;
  b.addEventListener('click', async () => {
    if (!siap) { siap = true; b.textContent = T.yakin; timer = setTimeout(() => { siap = false; b.textContent = asli; }, 6000); return; }
    clearTimeout(timer); siap = false; b.textContent = asli;
    sibuk(true);
    try {
      if (Date.now() - Date.parse(user.metadata.lastSignInTime || 0) > 270000) {
        if (punya('google.com')) await reauthenticateWithPopup(user, new GoogleAuthProvider());
        else {
          const sandi = $('input', kotak).value;
          if (kotak.hidden || !sandi) { kotak.hidden = false; info(T.sandiHapus, 'err'); return; }
          await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, sandi));
        }
      }
      pergi = true;
      await layanan({ aksi: 'hapus', jenis: peran }).catch(() => {});
      await deleteDoc(doc(db, peran, user.uid)).catch(() => {});
      await deleteDoc(doc(db, 'akun', user.uid)).catch(() => {});
      tandai('');
      try { await deleteUser(user); location.replace('../?terhapus'); }
      catch (e) { if (e.code === 'auth/requires-recent-login') { info(T.loginUlang, 'err'); await keluar(); } else throw e; }
    } catch (e) { pergi = false; info(salah(e), 'err'); }
    finally { sibuk(false); $('input', kotak).value = ''; }
  });
}
$$('[data-keluar]').forEach(b => b.addEventListener('click', async () => {
  if (kotor && !confirm(T.belumSimpan + (L === 'id' ? ' Tetap keluar?' : ' Sign out anyway?'))) return;
  pergi = true; await keluar(); location.replace('../?keluar');
}));
$('[data-cetak]').addEventListener('click', () => print());

// ------------------------------------------------------------ mulai
const keMasuk = () => { pergi = true; const h = location.hash.slice(1); location.replace('../' + (/^[a-z]{1,20}$/.test(h) ? '?lanjut=' + h : '?lanjut=ringkasan') + '#masuk'); };
let sudah = false;
onAuthStateChanged(auth, async (u) => {
  if (!u) { tandai(''); if (!pergi) keMasuk(); return; }
  if (sudah) return;
  sudah = true; user = u;
  try {
    const akun = u.emailVerified ? await getDoc(doc(db, 'akun', u.uid)) : null;
    if (!akun || !akun.exists()) { pergi = true; location.replace('../'); return; }
    peran = akun.data().peran;
    const tok = await u.getIdTokenResult();
    if (!tok.claims.email_verified) await u.getIdToken(true);
    const snap = await getDoc(doc(db, peran, u.uid));
    ada = snap.exists();
    data = ada ? snap.data() : (peran === 'pelamar' ? { nama: u.displayName || '' } : { pic: u.displayName || '' });
    $$('[data-peran]').forEach(e => { if (e.dataset.peran !== peran) e.remove(); });
    mataSandi(root, T.lihat, T.tutup);
    pasangForm(); pasangDokumen(); pasangKeamanan();
    gambarSemua();
    kini = location.hash;
    $('[data-memuat]').hidden = true; $('.akunapp').hidden = false;
    buka(location.hash.slice(1));
  } catch (e) { $('[data-memuat]').hidden = true; info(salah(e), 'err'); }
});
