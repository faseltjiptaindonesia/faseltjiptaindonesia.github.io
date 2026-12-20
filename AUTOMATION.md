# Aturan artikel otomatis PT. Fasel Tjipta Indonesia

Situs: https://faseltjiptaindonesia.github.io (GitHub Pages, terpasang otomatis dari branch `main`).
Setiap push yang mengubah `sitemap.xml` menjalankan workflow IndexNow (Bing, Yandex).

## Jadwal
- 10 artikel per minggu, bahasa Indonesia: 5 artikel setiap Senin dan 5 artikel setiap Kamis.
- Langsung terbit ke branch `main` (tanpa pratinjau).

## Sifat website (WAJIB)
Website ini **company profile, bukan situs jualan**. Artikel bersifat edukatif dan teknis.
- DILARANG: nomor HP, WhatsApp, email, ajakan membeli/menghubungi ("hubungi kami", "jasa kami", "konsultasi gratis"), harga jasa, promo/diskon, janji/jaminan ("dijamin", "pasti lolos").
- DILARANG: kata "arsitek/arsitektur", peran TPA atau Tim Profesi Ahli, nama pribadi (pemilik, direktur, tenaga ahli).
- Boleh menyebut "PT. Fasel Tjipta Indonesia" atau "tim kami" secara wajar (mis. pengalaman pengawasan saluran di Kota Bogor), tanpa menawarkan jasa.
- Nama perusahaan selalu ditulis lengkap: "PT. Fasel Tjipta Indonesia".

## Memilih topik (yang banyak dicari)
- Bidang: perencanaan & pengawasan jalan, drainase kota, pedestrian/trotoar, kanstin, pengawasan konstruksi, manajemen proyek konstruksi, design & build rumah/ruko/kantor, bangunan gedung (struktur, beton, fondasi).
- Pilih kata kunci informasional dengan permintaan pencarian tinggi di Indonesia: pola "cara menghitung …", "rumus …", "pengertian …", "jenis-jenis …", "standar/SNI …", "contoh …", "tahapan …", "spesifikasi …", "perbedaan … dan …", "kesalahan …".
- Riset dengan pencarian web sebelum memilih: lihat saran pencarian Google, bagian "Orang juga bertanya", dan hasil teratas; pilih kata kunci yang hasil teratasnya artikel edukatif (bukan toko/marketplace).
- Satu kata kunci utama per artikel. Cek `content/artikel.json`: jangan mengulang kata kunci atau topik yang sudah terbit; boleh membahas sudut lain.
- Sebar per minggu: minimal 2 kategori berbeda per hari terbit; utamakan Jalan, Drainase, Pedestrian, Pengawasan, Perencanaan; sisanya Design & Build, Bangunan Gedung, Manajemen Proyek.

## Menulis
- Bahasa Indonesia baku yang jelas dan wajar, 900-1600 kata, minimal 3 `<h2>`, boleh `<h3>`, tabel `<table>`, daftar `<ul>/<ol>`, contoh hitungan dengan angka yang benar.
- `kata_kunci` wajib muncul apa adanya di judul (atau `seo_title`), di paragraf pembuka, dan minimal satu `<h2>`.
- Riset setiap artikel. Pastikan standar/peraturan masih berlaku (SNI terbaru, Permen PUPR terbaru, Manual Desain Perkerasan Jalan 2024, dll.). Sebut nomor pasal/tabel hanya bila sudah dicek di sumbernya.
- Rujukan minimal 2, utamakan sumber resmi atau ilmiah: peraturan.bpk.go.id, jdih.pu.go.id, binamarga.pu.go.id, sni.bsn.go.id, simantu.pu.go.id, jurnal universitas (ITB, UI, UGM, ITS) atau jurnal teknik sipil internasional. Jangan memakai blog atau toko sebagai rujukan.
- Hitungan harus diperiksa ulang (jalankan dengan Python bila perlu).
- FAQ 2-5 butir bila relevan. Isi HTML tanpa `<h1>`, tanpa gaya inline, tanpa gambar dari luar.
- Tautan internal boleh ke `../../layanan/perencanaan-infrastruktur/`, `../../layanan/pengawasan-infrastruktur/`, `../../layanan/design-build/`, `../../proyek/`, `../../publikasi/`, atau artikel lain `../<slug>/`.

## Menerbitkan
1. Tulis draf JSON ke `content/drafts/<slug>.json` (format di kepala `tools/artikel.py`).
2. `python3 tools/artikel.py terbit content/drafts/<slug1>.json content/drafts/<slug2>.json ...`
   Skrip menolak draf yang melanggar aturan; perbaiki lalu ulangi. Tidak ada yang terbit bila ada satu yang ditolak.
3. Hapus folder `content/drafts/`, lalu commit dan push ke `main`: `artikel/`, `content/artikel.json`, `sitemap.xml`.
4. Laporan ringkas ke pemilik: judul, kata kunci, URL, status.
