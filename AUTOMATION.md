# Aturan artikel otomatis PT. Fasel Tjipta Indonesia

Situs: https://faseltjiptaindonesia.github.io (GitHub Pages, terpasang otomatis dari branch `main`).
Setiap push yang mengubah `sitemap.xml` menjalankan workflow IndexNow (Bing, Yandex).

## Jadwal
- 10 artikel setiap 2 hari (tanggal ganjil, WIB), bahasa Indonesia, sampai total 2000 artikel di `content/artikel.json`.
- Langsung terbit ke branch `main` (tanpa pratinjau).

## Sifat website (WAJIB)
Website ini **company profile, bukan situs jualan**. Artikel bersifat edukatif dan teknis.
- DILARANG: nomor HP, WhatsApp, email, ajakan membeli/menghubungi ("hubungi kami", "jasa kami", "konsultasi gratis"), harga jasa, promo/diskon, janji/jaminan ("dijamin", "pasti lolos").
- DILARANG: kata "arsitek/arsitektur", peran TPA atau Tim Profesi Ahli, nama pribadi (pemilik, direktur, tenaga ahli).
- Boleh menyebut "PT. Fasel Tjipta Indonesia" atau "tim kami" secara wajar (mis. pengalaman pengawasan saluran di Kota Bogor), tanpa menawarkan jasa.
- Nama perusahaan selalu ditulis lengkap: "PT. Fasel Tjipta Indonesia".

## Memilih kata kunci
1. **Prioritas pertama:** `plan/kata-kunci.json` berisi 31 kata kunci utama pilihan pemilik. Ambil yang berstatus `planned` SESUAI URUTAN, satu artikel per kata kunci. Setelah terbit, ubah `status` menjadi `published` dan isi `slug`.
   - Kelompok `Perusahaan` (mis. "pt fasel tjipta indonesia", "konsultan perencanaan jalan", "konsultan pengawas drainase kota bogor"): tulis sebagai artikel informatif atau studi kasus (profil dan pengalaman perusahaan, apa yang dikerjakan konsultan perencanaan/pengawas, contoh proyek di Kota Bogor dari halaman `proyek/`), BUKAN penawaran jasa.
   - Kelompok `Karir`: arahkan pembaca ke halaman `../../karir/` dan `../../mitra/`.
2. **Setelah 31 kata kunci utama habis:** cari kata kunci turunan (long-tail) yang banyak dicari dari kelompok yang sama dengan riset web (saran pencarian Google, "Orang juga bertanya", hasil teratas). Catat di `plan/kata-kunci.json` dengan status `published` setelah terbit.
3. Satu kata kunci utama per artikel. Cek `content/artikel.json`: jangan mengulang kata kunci atau sudut pembahasan yang sudah terbit. Lebih baik melewatkan topik daripada menerbitkan artikel yang isinya hampir sama dengan artikel lain (Google menurunkan situs yang memproduksi konten berulang secara massal).
4. Bidang yang boleh: perencanaan & pengawasan jalan, drainase kota, pedestrian/trotoar/kanstin, pengadaan jasa konsultansi konstruksi, tenaga ahli & SKK/SBU, manajemen proyek, design & build bangunan non-rumah, bangunan gedung. Hindari topik rumah tinggal (itu ranah bumitjipta.id).
5. Satu gelombang memakai minimal 3 kategori berbeda.

## Menulis
- Bahasa Indonesia baku yang jelas dan wajar, 1000-2500 kata (target 1200-1800), minimal 4 `<h2>`, boleh `<h3>`, tabel `<table>`, daftar `<ul>/<ol>`, contoh hitungan dengan angka yang benar.
- `kata_kunci` wajib muncul apa adanya di judul (atau `seo_title`), di paragraf pembuka, dan minimal satu `<h2>`.
- Riset setiap artikel. Pastikan standar/peraturan masih berlaku (SNI terbaru, Permen PUPR terbaru, Manual Desain Perkerasan Jalan 2024, dll.). Sebut nomor pasal/tabel hanya bila sudah dicek di sumbernya.
- Rujukan minimal 2, utamakan sumber resmi atau ilmiah: peraturan.bpk.go.id, jdih.pu.go.id, binamarga.pu.go.id, sni.bsn.go.id, simantu.pu.go.id, jurnal universitas (ITB, UI, UGM, ITS) atau jurnal teknik sipil internasional. Jangan memakai blog atau toko sebagai rujukan.
- Artikel harus detail dan berilmu: definisi yang tepat, dasar standar/peraturan, langkah atau rumus, contoh nyata atau contoh hitungan dengan angka, kesalahan umum, dan tabel bila membantu. Hindari kalimat pengisi.
- Hitungan harus diperiksa ulang (jalankan dengan Python).
- FAQ 2-5 butir bila relevan. Isi HTML tanpa `<h1>`, tanpa gaya inline, tanpa gambar dari luar.
- Tautan internal boleh ke `../../layanan/perencanaan-infrastruktur/`, `../../layanan/pengawasan-infrastruktur/`, `../../layanan/design-build/`, `../../proyek/`, `../../publikasi/`, atau artikel lain `../<slug>/`.

## Menerbitkan
1. Tulis draf JSON ke `content/drafts/<slug>.json` (format di kepala `tools/artikel.py`).
2. `python3 tools/artikel.py terbit content/drafts/<slug1>.json content/drafts/<slug2>.json ...`
   Skrip menolak draf yang melanggar aturan; perbaiki lalu ulangi. Tidak ada yang terbit bila ada satu yang ditolak.
3. Hapus folder `content/drafts/`, lalu commit dan push ke `main`: `artikel/`, `content/artikel.json`, `sitemap.xml`, `plan/kata-kunci.json`.
4. Laporan ringkas ke pemilik: judul, kata kunci, URL, status.
