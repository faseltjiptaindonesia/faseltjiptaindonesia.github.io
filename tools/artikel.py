#!/usr/bin/env python3
"""Penerbit artikel SEO PT. Fasel Tjipta Indonesia.

Pemakaian (dari folder akar repo):
    python3 tools/artikel.py terbit content/drafts/<slug>.json [lainnya.json ...]
    python3 tools/artikel.py bangun      # bangun ulang artikel/index.html dan sitemap

Format draf JSON:
{
  "slug": "cara-menghitung-dimensi-saluran-drainase",      # huruf kecil, angka, tanda hubung
  "judul": "Cara Menghitung Dimensi Saluran Drainase ...",  # H1, 40-90 karakter
  "seo_title": "... | PT. Fasel Tjipta Indonesia",          # opsional, <= 70 karakter sebelum " | ..."
  "deskripsi": "Meta description 120-160 karakter.",
  "kata_kunci": "dimensi saluran drainase",                 # wajib muncul di judul/seo_title, paragraf pembuka, dan satu <h2>
  "kategori": "Drainase",                                   # Jalan | Drainase | Pedestrian | Pengawasan | Perencanaan | Design & Build | Bangunan Gedung | Manajemen Proyek
  "isi_html": "<p>...</p><h2>...</h2>...",                  # tanpa <h1>; minimal 4 <h2>; 1000-2500 kata
  "faq": [{"q": "...", "a": "..."}],                       # opsional, 2-5 butir
  "rujukan": [{"judul": "...", "url": "https://..."}]      # minimal 2 sumber resmi/jurnal
}
"""
import datetime, html, json, os, re, sys

AKAR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
B = "https://faseltjiptaindonesia.github.io/"
DATA = os.path.join(AKAR, "content", "artikel.json")
BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus",
         "September", "Oktober", "November", "Desember"]
KATEGORI = {"Jalan", "Drainase", "Pedestrian", "Pengawasan", "Perencanaan", "Design & Build",
            "Bangunan Gedung", "Manajemen Proyek"}

# Website ini company profile: tidak berjualan, tanpa kontak.
LARANGAN = [
    (r"(\+62|\b08)\d[\d\s.-]{7,}", "nomor telepon"),
    (r"wa\.me|whatsapp", "WhatsApp"),
    (r"[\w.+-]+@[\w-]+\.[\w.]+", "alamat email"),
    (r"hubungi kami|konsultasi gratis|pesan sekarang|harga jasa|tarif jasa|biaya jasa kami|jasa kami|kami menawarkan|dapatkan penawaran|diskon|promo", "kalimat berjualan"),
    (r"\barsitek", "kata arsitek/arsitektur"),
    (r"\bTPA\b|Tim Profesi Ahli", "peran TPA"),
    (r"dijamin|pasti lolos|pasti terbit|100% aman", "janji/jaminan"),
    (r"Fachrizal|Selfin", "nama pribadi"),
]


def esc(s):
    return html.escape(s, quote=True)


def tanggal_id(iso):
    d = datetime.date.fromisoformat(iso)
    return f"{d.day} {BULAN[d.month - 1]} {d.year}"


def muat():
    if os.path.exists(DATA):
        return json.load(open(DATA, encoding="utf-8"))
    return []


def simpan(daftar):
    os.makedirs(os.path.dirname(DATA), exist_ok=True)
    json.dump(daftar, open(DATA, "w", encoding="utf-8"), ensure_ascii=False, indent=1)


def teks(h):
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", h)).strip()


def periksa(a, daftar):
    s = []
    if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", a.get("slug", "")):
        s.append("slug harus huruf kecil, angka, dan tanda hubung")
    if any(x["slug"] == a.get("slug") for x in daftar):
        s.append("slug sudah dipakai: " + a.get("slug", ""))
    for k in ("judul", "deskripsi", "kata_kunci", "kategori", "isi_html"):
        if not a.get(k):
            s.append("kolom wajib kosong: " + k)
    if s:
        return s
    if a["kategori"] not in KATEGORI:
        s.append("kategori tidak dikenal: " + a["kategori"])
    if not 40 <= len(a["judul"]) <= 95:
        s.append(f"judul {len(a['judul'])} karakter (40-95)")
    if not 110 <= len(a["deskripsi"]) <= 165:
        s.append(f"deskripsi {len(a['deskripsi'])} karakter (110-165)")
    if "<h1" in a["isi_html"].lower():
        s.append("isi_html tidak boleh memuat <h1>")
    h2 = re.findall(r"<h2[^>]*>(.*?)</h2>", a["isi_html"], re.S | re.I)
    if len(h2) < 4:
        s.append(f"minimal 4 <h2> (ada {len(h2)})")
    kata = len(teks(a["isi_html"]).split())
    if not 1000 <= kata <= 2500:
        s.append(f"isi {kata} kata (1000-2500)")
    kk = a["kata_kunci"].lower()
    judul_all = (a["judul"] + " " + a.get("seo_title", "")).lower()
    if kk not in judul_all:
        s.append("kata_kunci tidak ada di judul/seo_title")
    p1 = re.search(r"<p[^>]*>(.*?)</p>", a["isi_html"], re.S | re.I)
    if not p1 or kk not in teks(p1.group(1)).lower():
        s.append("kata_kunci tidak ada di paragraf pembuka")
    if not any(kk in teks(x).lower() for x in h2):
        s.append("kata_kunci tidak ada di <h2> mana pun")
    if len(a.get("rujukan", [])) < 2:
        s.append("rujukan minimal 2")
    for r in a.get("rujukan", []):
        if not str(r.get("url", "")).startswith("https://"):
            s.append("url rujukan harus https: " + str(r.get("url")))
    semua = " ".join([a["judul"], a.get("seo_title", ""), a["deskripsi"], teks(a["isi_html"])]
                     + [f["q"] + " " + f["a"] for f in a.get("faq", [])])
    for pola, nama in LARANGAN:
        m = re.search(pola, semua, re.I)
        if m:
            s.append(f"dilarang ({nama}): '{m.group(0)}'")
    return s


def kerangka(prefix, judul_tab, deskripsi, canonical, crumb, h1, lead, isi, jsonld):
    """Ambil header/footer dari publikasi/index.html, sesuaikan kedalaman folder."""
    t = open(os.path.join(AKAR, "publikasi", "index.html"), encoding="utf-8").read()
    head_end = t.index("</head>")
    main_s, main_e = t.index("<main>"), t.index("</main>") + len("</main>")
    kepala = t[:head_end]
    kepala = re.sub(r"<title>.*?</title>", f"<title>{esc(judul_tab)}</title>", kepala)
    kepala = re.sub(r'(<meta name="description" content=")[^"]*', lambda m: m.group(1) + esc(deskripsi), kepala)
    kepala = re.sub(r'(<meta property="og:description" content=")[^"]*', lambda m: m.group(1) + esc(deskripsi), kepala)
    kepala = re.sub(r'(<meta property="og:title" content=")[^"]*', lambda m: m.group(1) + esc(judul_tab), kepala)
    for pola in (r'(<link rel="canonical" href=")[^"]*', r'(<meta property="og:url" content=")[^"]*',
                 r'(<link rel="alternate" hreflang="id" href=")[^"]*',
                 r'(<link rel="alternate" hreflang="x-default" href=")[^"]*'):
        kepala = re.sub(pola, lambda m: m.group(1) + canonical, kepala)
    kepala = re.sub(r'\n<link rel="alternate" hreflang="en"[^>]*>', "", kepala)
    kepala = re.sub(r'<script type="application/ld\+json">.*?</script>',
                    lambda m: '<script type="application/ld+json">' + json.dumps(jsonld, ensure_ascii=False) + "</script>",
                    kepala, flags=re.S)
    tengah = t[head_end:main_s]
    tengah = tengah.replace('href="../en/publications/"', 'href="../en/"')
    tengah = tengah.replace(' aria-current="page"', "")
    tengah = tengah.replace('<a class="top" href="../artikel/">', '<a class="top" href="../artikel/" aria-current="page">')
    ekor = t[main_e:]
    badan = (f'<main>\n<section class="banner">\n  <div class="in">\n    <nav class="crumb" aria-label="Breadcrumb">{crumb}</nav>\n'
             f'    <h1>{esc(h1)}</h1>\n    <p class="lead">{lead}</p>\n  </div>\n</section>\n\n'
             f'<section class="sec">\n  <div class="in narrow">\n{isi}\n  </div>\n</section>\n</main>')
    if prefix != "../":
        geser = lambda s: re.sub(r'((?:href|src)=")\.\./', lambda m: m.group(1) + prefix, s)
        kepala, tengah, ekor = geser(kepala), geser(tengah), geser(ekor)
    return kepala + tengah + badan + ekor


def org():
    return {"@type": "Organization", "@id": B + "#org", "name": "PT. Fasel Tjipta Indonesia",
            "url": B, "logo": {"@type": "ImageObject", "url": B + "assets/logo-square.png"}}


def halaman_artikel(a):
    url = B + "artikel/" + a["slug"] + "/"
    tab = a.get("seo_title") or a["judul"]
    if "Fasel" not in tab:
        tab += " | PT. Fasel Tjipta Indonesia"
    graf = [org(), {"@type": "Article", "headline": a["judul"], "description": a["deskripsi"],
                    "datePublished": a["tanggal"], "dateModified": a["tanggal"], "inLanguage": "id-ID",
                    "mainEntityOfPage": url, "image": B + "assets/og.png",
                    "author": {"@id": B + "#org"}, "publisher": {"@id": B + "#org"},
                    "articleSection": a["kategori"], "keywords": a["kata_kunci"]},
            {"@type": "BreadcrumbList", "itemListElement": [
                {"@type": "ListItem", "position": 1, "name": "Beranda", "item": B},
                {"@type": "ListItem", "position": 2, "name": "Artikel", "item": B + "artikel/"},
                {"@type": "ListItem", "position": 3, "name": a["judul"], "item": url}]}]
    faq = a.get("faq") or []
    if faq:
        graf.append({"@type": "FAQPage", "mainEntity": [
            {"@type": "Question", "name": f["q"], "acceptedAnswer": {"@type": "Answer", "text": f["a"]}} for f in faq]})
    isi = f'<p class="note">{tanggal_id(a["tanggal"])} · {esc(a["kategori"])}</p>\n<article class="prose">\n{a["isi_html"]}\n'
    if faq:
        isi += "<h2>Pertanyaan yang sering diajukan</h2>\n</article>\n<div class=\"faq\">" + "".join(
            f"<details><summary>{esc(f['q'])}</summary><p>{esc(f['a'])}</p></details>" for f in faq) + "</div>\n<article class=\"prose\">\n"
    isi += "<h2>Rujukan</h2>\n<ul>" + "".join(
        f'<li><a href="{esc(r["url"])}" rel="noopener">{esc(r["judul"])}</a></li>' for r in a["rujukan"]) + "</ul>\n"
    terkait = [x for x in muat() if x["slug"] != a["slug"] and x["kategori"] == a["kategori"]][-3:]
    if terkait:
        isi += "<h2>Artikel terkait</h2>\n<ul>" + "".join(
            f'<li><a href="../{x["slug"]}/">{esc(x["judul"])}</a></li>' for x in reversed(terkait)) + "</ul>\n"
    isi += '<p><a href="../">← Semua artikel</a></p>\n</article>'
    crumb = f'<a href="../../">Beranda</a><span>/</span><a href="../">Artikel</a><span>/</span><span>{esc(a["kategori"])}</span>'
    return kerangka("../../", tab, a["deskripsi"], url, crumb, a["judul"], esc(a["deskripsi"]), isi,
                    {"@context": "https://schema.org", "@graph": graf})


def bangun_indeks(daftar):
    url = B + "artikel/"
    urut = sorted(daftar, key=lambda x: x["tanggal"], reverse=True)
    kartu = "".join(
        f'<a class="news" href="{x["slug"]}/"><span class="date">{tanggal_id(x["tanggal"])}</span>'
        f'<h3>{esc(x["judul"])}</h3><span class="tag">{esc(x["kategori"])}</span></a>' for x in urut)
    isi = f'<div class="newsgrid">{kartu}</div>' if urut else '<p>Artikel pertama segera terbit.</p>'
    desk = ("Artikel teknik sipil dari tim PT. Fasel Tjipta Indonesia: perencanaan dan pengawasan jalan, "
            "drainase kota, pedestrian, serta bangunan gedung.")
    graf = [org(), {"@type": "CollectionPage", "url": url, "name": "Artikel", "inLanguage": "id-ID",
                    "isPartOf": {"@id": B + "#website"}}]
    h = kerangka("../", "Artikel Teknik Sipil | PT. Fasel Tjipta Indonesia", desk, url,
                 '<a href="../">Beranda</a><span>/</span><span>Artikel</span>', "Artikel",
                 "Catatan teknis tim kami tentang jalan, drainase kota, pedestrian, pengawasan konstruksi, dan bangunan gedung.",
                 isi, {"@context": "https://schema.org", "@graph": graf})
    h = h.replace('<div class="in narrow">', '<div class="in">')
    os.makedirs(os.path.join(AKAR, "artikel"), exist_ok=True)
    open(os.path.join(AKAR, "artikel", "index.html"), "w", encoding="utf-8").write(h)


def perbarui_sitemap(daftar):
    p = os.path.join(AKAR, "sitemap.xml")
    x = open(p, encoding="utf-8").read()
    hari = max([a["tanggal"] for a in daftar] or [datetime.date.today().isoformat()])
    tambah = []
    if f"<loc>{B}artikel/</loc>" not in x:
        tambah.append(f"  <url><loc>{B}artikel/</loc><lastmod>{hari}</lastmod><priority>0.7</priority></url>\n")
    else:
        x = re.sub(rf"(<loc>{re.escape(B)}artikel/</loc><lastmod>)[^<]*", lambda m: m.group(1) + hari, x)
    for a in daftar:
        loc = f"{B}artikel/{a['slug']}/"
        if f"<loc>{loc}</loc>" not in x:
            tambah.append(f"  <url><loc>{loc}</loc><lastmod>{a['tanggal']}</lastmod><priority>0.6</priority></url>\n")
    if tambah:
        x = x.replace("</urlset>", "".join(tambah) + "</urlset>")
    open(p, "w", encoding="utf-8").write(x)
    return len(tambah)


def main():
    if len(sys.argv) < 2 or sys.argv[1] not in ("terbit", "bangun"):
        print(__doc__)
        sys.exit(1)
    daftar = muat()
    if sys.argv[1] == "terbit":
        hari = datetime.date.today().isoformat()
        baru, gagal = [], False
        for f in sys.argv[2:]:
            a = json.load(open(f, encoding="utf-8"))
            salah = periksa(a, daftar + baru)
            if salah:
                gagal = True
                print("DITOLAK", f)
                for s in salah:
                    print("  -", s)
                continue
            a["tanggal"] = hari
            baru.append(a)
        if gagal:
            print("Perbaiki draf yang ditolak lalu jalankan ulang. Tidak ada yang diterbitkan.")
            sys.exit(2)
        for a in baru:
            daftar.append({k: a[k] for k in ("slug", "judul", "deskripsi", "kata_kunci", "kategori", "tanggal")})
            simpan(daftar)
            d = os.path.join(AKAR, "artikel", a["slug"])
            os.makedirs(d, exist_ok=True)
            open(os.path.join(d, "index.html"), "w", encoding="utf-8").write(halaman_artikel(a))
            print("TERBIT", B + "artikel/" + a["slug"] + "/")
    bangun_indeks(daftar)
    n = perbarui_sitemap(daftar)
    print(len(daftar), "artikel;", n, "URL baru di sitemap")


if __name__ == "__main__":
    main()
