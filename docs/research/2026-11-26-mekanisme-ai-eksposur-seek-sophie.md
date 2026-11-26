# JVTO merebut slot Seek Sophie lewat bukti terverifikasi

Laporan ini disusun 2026-11-26. Mekanisme hanya bersumber dari dokumentasi milik atau rujukan Google dan dari riset arxiv.org. Setiap klaim diberi label: **[STATED]** berarti Google atau paper arxiv menyatakannya, **[INFERRED]** berarti kesimpulan analis, **[OBSERVED]** berarti hasil pengukuran langsung (HTML live, Search Console, sitemap, atau repo) pada 2026-11-26.

**Jawaban singkat.** Seek Sophie mendapat eksposur Jawa Timur dari **slot informasional**, bukan slot komersial. Panduan Ijen dan Bromo-nya hanya muncul di **#9** untuk "mount ijen" dan "mount bromo" (versi /id/) pada proksi SERP Indonesia. Ia tidak muncul di 9 dari 11 kueri uji, termasuk seluruh kueri "tour". Kueri komersial dikuasai OTA (Traveloka, Klook, Tiket, GetYourGuide, Viator) dan situs operator lokal **[OBSERVED]**. Seek Sophie diperlakukan sebagai rujukan berkat sinyal yang secara mekanis memang dihargai Google dan mesin jawaban. Sinyal itu adalah sinyal di tingkat domain dan merek, panduan panjang orang-pertama dengan 16–23 subjudul berbentuk pertanyaan, sekitar 45 foto, locale /id/ yang terhubung hreflang, dan pengenalan merek oleh model **[OBSERVED]**/**[STATED]**. Bukti lapangan tidak ikut menyumbang. Di 1.452 halamannya tidak ada satu pun NIB atau TDUP, operator lapangan tersebar di 8 merek host tanpa registrasi Indonesia, dan panduan Ijen-nya tidak mengutip BBKSDA, SE.35, maupun SE.1658 **[OBSERVED]**. Kelemahannya ada di sumbu yang menurut pedoman rater paling diberatkan untuk topik keselamatan: siapa yang bertanggung jawab, reputasi dari sumber independen, dan konsistensi dengan konsensus ahli **[STATED]**.

JVTO sudah menang tepat di sumbu itu. Halaman `/travel-guide/ijen-health-screening` berada di **#1** untuk "ijen medical certificate" dan di posisi GSC **1,43** untuk "ijen health certificate", sementara Seek Sophie absen **[OBSERVED]**. JVTO masih kalah pada head term: "mount ijen" posisi **31,8** dan "mount bromo" **43,2** dalam jendela enam bulan **[OBSERVED]**. Penyebabnya terutama domain dan merek yang belum dikenal, ditambah empat celah buatan sendiri:

1. `aggregateRating` Google Maps 4,9/206 dipasang di node Organization pada **344 dari 344** URL. Ini pola self-serving dan agregasi lintas situs yang dilarang Google **[OBSERVED]**/**[STATED]**.
2. `lastmod` sitemap memakai waktu request di **24 URL**, termasuk kelima pilar destinasi dan ke-17 PDP **[OBSERVED]**. Google menyatakan akan berhenti memercayai lastmod yang tidak cocok dengan kenyataan **[STATED]**.
3. Pilar destinasi tidak punya satu pun subjudul berbentuk pertanyaan **[OBSERVED]**. Padahal kecocokan prompt dengan konten adalah satu-satunya tuas halaman yang bertahan setelah efek domain dikontrol **[STATED]**.
4. Bukti JVTO hampir seluruhnya berada di domain sendiri. Pedoman rater menyuruh mempercayai sumber independen bila sumber itu bertentangan dengan klaim situs tentang dirinya **[STATED]**.

Jalan untuk menggantikan Seek Sophie: tutup keempat celah itu, lalu tempati slot informasional dan sub-kueri fan-out dengan passage mandiri yang bisa "memverifikasi" segmen jawaban AI. Bukti JVTO perlu dibawa ke web terbuka. Ukur hasilnya multi-run, bukan dengan satu tangkapan layar.

---

## Seek Sophie hanya memegang slot informasional, dan laporan sebelumnya perlu dikoreksi

### Peta eksposur terukur

Proksi SERP Firecrawl (Indonesia, Singapura, AS) memberi gambaran yang tidak sama dengan laporan sebelumnya. Mesin di balik proksi ini tidak diumumkan, jadi peringkatnya hanya indikatif **[OBSERVED]**.

| Kueri (lokasi) | seeksophie.com | javavolcano-touroperator.com | Pemegang atas |
|---|---|---|---|
| ijen crater tour (ID / US) | tidak di top 10/15 | tidak di top 10/15 | ijenvolcanotour.com, Tripadvisor; US: GetYourGuide, Viator |
| mount ijen (ID) | **#9** (panduan Ijen) | tidak di top 10 | Wikipedia, dialooghotels, AllTrails, UNESCO |
| mount ijen (SG) | tidak di top 15 | tidak di top 15 | freeastheocean, sg.trip.com, Viator |
| kawah ijen blue fire tour (ID) | — | — | Traveloka, exploreijen, Tiket (semua OTA/open-trip berbahasa Indonesia) |
| bromo sunrise tour (ID / SG) | — | — | Traveloka, bromo.co.id, Tiket; SG: Klook, Traveloka |
| mount bromo (ID) | **#9** (versi /id/) | — | id/en Wikipedia, bromo.co.id, indonesia.travel |
| tumpak sewu waterfall (ID) | — | — | id/en Wikipedia, lumajangtourism, lumajangkab.go.id |
| ijen medical certificate (ID) | — | **#1** health-screening, **#9** blog | ijenminertour, ijenexpedition, klinik aimedcare |
| bromo ijen tour from surabaya (ID) | — | — | ijenvolcanotour, Tripadvisor, Klook |

Sumber: proksi Firecrawl search, 2026-11-26. Halaman yang tampil: [panduan Ijen SS](https://www.seeksophie.com/magazine/a/everything-you-need-to-know-about-mount-ijen-indonesia), [panduan Bromo /id/ SS](https://www.seeksophie.com/id/magazine/a/mt-bromo-java-guide), [JVTO health screening](https://javavolcano-touroperator.com/travel-guide/ijen-health-screening).

**[INFERRED]** Frasa "menggantikan Seek Sophie" perlu dipecah menjadi dua sasaran yang berbeda. Pertama, slot panduan informasional ("mount ijen", "mount bromo", dan padanan Indonesianya). Di slot ini Seek Sophie memang hadir, tetapi di peringkat bawah halaman pertama. Kedua, slot komersial ("… tour"). Di slot ini lawan JVTO adalah OTA dan operator lokal, bukan Seek Sophie. Target dan tuas harus dipisah per sasaran.

### Koreksi atas laporan "Strategi JVTO gantikan Seek Sophie"

| # | Klaim sebelumnya | Bukti baru | Koreksi |
|---|---|---|---|
| K1 | Hreflang Seek Sophie dideklarasikan lewat sitemap | HTML panduan Bromo, panduan Ijen, dan /id/ Ijen memuat **7 tag alternate** (en, ms, id, zh, de, nl, x-default) dengan atribut `hrefLang` camelCase React, yang luput oleh grep case-sensitive. Sitemap punya **0** `<loc>` /id/ dari 4.209 URL; URL /id/ hanya terjangkau lewat alternate **[OBSERVED]** ([Bromo guide](https://www.seeksophie.com/magazine/a/mt-bromo-java-guide)) | Hreflang ada di HTML. Locale /id/ self-canonical, terindeks, dan sudah meranking |
| K2 | Produk Jawa Timur "nyaris semuanya dari dua host" | 21 URL experience Jawa Timur tertaut ke **8 merek host**: boyo-tour-and-travel 6, mount-bromo-travel 3, bromo-ijentrans 2, bromo-vacation 2, como-bali-tour 2, lava-tour-semeru 2, ayla-tour 1, bobobox 1 (merek hotel) **[OBSERVED]** ([sitemap](https://seeksophie.s3.amazonaws.com/sitemaps/sitemap.xml.gz)) | 8 host, bukan 2 |
| K3 | Rating Organization JVTO "di setiap halaman" (tanpa pengukuran) | **344/344** URL sitemap memuat `#organization` dengan `aggregateRating` 4,9/206, termasuk 271 permalink ulasan. Sepuluh PDP memuat node rating kedua di `#tour` **[OBSERVED]** ([sitemap](https://javavolcano-touroperator.com/sitemap.xml)) | Terkonfirmasi di seluruh situs. Emitter dan pass-through sudah dipetakan (lihat P0/OD1) |
| K4 | JVTO "memecah jawaban yang sama ke 3–9 URL" sebagai sebab struktural kekalahan | Hanya **6,8%** impresi klaster Ijen dan **6,2%** klaster Bromo jatuh ke URL sekunder. Angka 35% dan 53% "kueri multi-URL" melebih-lebihkan, karena URL primer sudah memegang sebagian besar impresi **[OBSERVED]** (GSC 2026-06-01→11-24) | Kanibalisasi ringan. Kerugian utama adalah peringkat head term di pilar (posisi 30–45). Kasus nyata yang tersisa: "bbksda ijen" (9 URL) dan kembar 3D2N |
| K5 | "tumpak sewu waterfall" posisi 20,4 | Jendela 6 bulan: **20,4** (279 impresi). Jendela 28 hari (10-27→11-24): **4,4** (10 impresi). Laporan lama juga memakai posisi tingkat halaman 8,0 untuk jendela 90 hari **[OBSERVED]** | Posisi berbeda menurut jendela dan volume. Target wajib menetapkan jendela dan ambang impresi minimum |
| K6 | Seek Sophie tampil dengan review snippet "4,8 ★ 47.512" di SERP | Tidak teramati langsung pada putaran ini; SERP Google tidak bisa diambil. Validator schema.org: **0 error, 0 warning** pada blok Product+AggregateRating. Angka 48.148 **tidak pernah tampil sebagai teks**; ia hanya ada di JSON-LD dan payload `siteReview` **[OBSERVED]** ([homepage](https://www.seeksophie.com/)) | Status bintang: belum teramati. Asal angka: jumlah ulasan on-platform per host (lihat bagian berikut) |
| K7 | Trustpilot Seek Sophie ~897 | Live: **908** ulasan, TrustScore 5. Widget situs masih menulis 843 **[OBSERVED]** ([Trustpilot](https://www.trustpilot.com/review/www.seeksophie.com)) | 908; widget basi 65 ulasan |
| K8 | "Statistik turunan korpus = tuas GEO terkuat" (GEO, arXiv:2311.09735) | C-SEO Bench: metode "Statistics" **menurunkan** peringkat di 19 dari 24 setting, dan rewrite bergaya GEO cenderung zero-sum ketika banyak pihak memakainya **[STATED]** ([arXiv:2506.11097](https://arxiv.org/abs/2506.11097)). FAQ dan structured data kehilangan efek setelah fixed effect domain dimasukkan **[STATED]** ([arXiv:2609.35077](https://arxiv.org/abs/2609.35077)) | Turunkan ke tuas sekunder. Angka berguna sebagai bukti yang bisa diekstrak ("absorption"), bukan sebagai rewrite demi mesin |
| K9 | "Harus menang ranking klasik dulu" | **29,8%** domain rujukan AIO tidak muncul di halaman pertama SERP **[STATED]** ([arXiv:2605.14021](https://arxiv.org/abs/2605.14021)) | Menang di sub-kueri sudah cukup untuk dikutip |
| K10 | `lastmod` sitemap JVTO = waktu request (umum) | Dari 345 URL, **24** memakai waktu request: /entity, 5 pilar destinasi, 17 PDP, dan 1 blog. Rute prosa lain sudah memakai tanggal tetap. Komentar `src/app/sitemap.ts` menjelaskan bahwa rute tanpa `websiteOutput` dikecualikan **[OBSERVED]** ([sitemap.ts](file:///home/user/jvto-web/src/app/sitemap.ts)) | Masalahnya presisi, tepat di halaman yang paling penting |
| K11 | 301 rijik/police-escort dan noindex permalink ulasan disajikan sebagai keputusan pemilik yang terbuka | Sudah diputuskan pemilik 2026-11-20: `ia-audit-travel-guide-keeps-eleven-guides`, `review-permalinks-stay-indexed`, `six-questions-block-stays-on-its-pages` **[OBSERVED]** ([goals.json](file:///home/user/jvto-ekosistem/state/goals.json)) | Ditutup, bukan opsi lagi |
| K12 | Jumlah URL JVTO 345, termasuk 272 permalink | Sitemap live 345 `<url>`. Indeks rute ekosistem 339 = 51 CMS + 271 ulasan + 17 tur **[OBSERVED]** | Pakai angka indeks rute untuk asersi CI |
| K13 | Lisensi TA03435 belum dibahas | Dua registri pihak ketiga mengikat TA03435 ke SEEK SOPHIE PRIVATE LIMITED, UEN 201734870N, tipe General. Register STB TRUST mengembalikan HTTP 401 **[OBSERVED]** ([RecordOwl](https://recordowl.com/company/seek-sophie-private-limited)) | Lisensi agen Singapura hampir pasti asli, tetapi tidak berlaku bagi operator di lapangan |

---

## Bagaimana sistem Google menilai seeksophie.com

### Crawl, indeks, dan ranking inti: Seek Sophie diuntungkan sinyal tingkat situs dan riwayat klik

**[STATED]** Google mengelompokkan halaman yang mirip lalu memilih satu kanonik yang "most representative of the group". Sinyal yang dikumpulkan mencakup bahasa, negara tempat konten berlaku, dan kegunaan halaman. Indeksasi tidak dijamin ([How Search works](https://developers.google.com/search/docs/fundamentals/how-search-works)). Relevansi memakai kata kunci di heading dan body serta "aggregated and anonymized interaction data". Kualitas diukur antara lain dari apakah "other prominent websites link or refer to the content". Bobot setiap faktor berbeda per jenis kueri ([Ranking results](https://www.google.com/search/howsearchworks/how-search-works/ranking-results/)). Google tidak memakai hreflang untuk mendeteksi bahasa. Versi lokal baru dianggap duplikat bila konten utamanya tetap tidak diterjemahkan ([Localized versions](https://developers.google.com/search/docs/specialty/international/localized-versions)).

**[OBSERVED]** Konten panduan Seek Sophie dirender di server, sitemapnya memuat 4.209 URL, locale /id/ self-canonical dengan judul lokal, dan halaman /id/ Bromo mengungguli versi Inggris di proksi Indonesia. Pada robots.txt-nya hanya `/guides/*` dan `/carts/*` yang diblokir, dan Google-Extended tidak diblokir ([robots.txt](https://www.seeksophie.com/robots.txt)). Halaman "bucket-list" buatan pengguna juga terindeks, salah satunya dengan deskripsi placeholder berbahasa Inggris ([contoh /id/ collection](https://www.seeksophie.com/id/collections/banyuwangi-ijen-experiences-c4k5v6n6ze)).

**[INFERRED]** Tiga sinyal tingkat situs menguntungkan Seek Sophie dan tidak bisa ditiru JVTO dalam jangka pendek: riwayat interaksi lintas negara, penyebutan oleh situs lain (pers startup, Trustpilot, kreator), dan katalog yang luas. Bagi JVTO, sinyal riwayat klik ini justru berbalik menjadi argumen. Pemenang bukan situs dengan halaman terbanyak, melainkan situs yang mendapat klik pada kueri panjang dan spesifik. Google sendiri menyebut pengguna AI kini mengajukan "longer and more specific questions" ([Search Central, Mei 2025](https://developers.google.com/search/blog/2025/05/succeeding-in-ai-search)).

### E-E-A-T dan YMYL menurut SQRG September 2025

**[STATED]** Edisi pedoman rater yang berlaku adalah 11 September 2025 (182 halaman). Pedoman itu mendefinisikan "YMYL Health or Safety" mencakup "any form of safety such as physical safety". Uji YMYL untuk nasihat adalah "Could significant harm result from poor advice?" ([QRG §2.3](https://static.googleusercontent.com/media/guidelines.raterhub.com/en//searchqualityevaluatorguidelines.pdf)). Google menegaskan pedoman ini "not a guide to ranking first" dan rating rater "don't directly influence ranking" ([gen-AI guidance](https://developers.google.com/search/docs/fundamentals/using-gen-ai-content)).

Pedoman ini tidak memuat contoh tentang gunung berapi atau tur. Karena itu, klasifikasi pendakian Kawah Ijen (gas belerang, pendakian malam, pemeriksaan kesehatan wajib) sebagai YMYL keselamatan adalah **[INFERRED]**. Inferensi ini kuat, karena contoh resmi yang dipakai pedoman bersifat sebanding, misalnya "what to do if there is an earthquake".

| Kriteria SQRG [STATED] | Seek Sophie [OBSERVED] | JVTO [OBSERVED] | Penilaian [INFERRED] |
|---|---|---|---|
| "Who is responsible" untuk situs dan konten (§2.5.2). Situs yang menangani uang wajib punya informasi kontak (§2.5.3, §4.5.1) | Badan usaha Singapura TA03435 di footer. Operator lapangan berupa 8 nama merek tanpa NIB/TDUP. Penulis hanya nama depan ("Jessica", "Lina") | PT Java Volcano Rendezvous, NIB 1102230032918, TDUP, AHU. Penulis `#agung-sambuko`. Kru bernama | Seek Sophie bertanggung jawab sebagai reseller. Untuk keselamatan di kawah, tidak ada pihak bernama yang bertanggung jawab. JVTO unggul jelas |
| Riset reputasi wajib, dan sumber independen dipercaya di atas klaim diri (§2.5, §3.3) | Branded SERP: Tripadvisor "Avoid these people!" (#3) menyebut "they're just an agent"; aperiamall "Avoid Using Seek Sophie" (#10). Tidak ada Wikidata | Tidak ada Wikidata. Ringkasan AI menulis 3 fakta salah (2016, Surabaya, NIB salah). Bukti ber-hash ada di domain sendiri | Keduanya lemah. Bukti JVTO dihitung sebagai "what the website says about itself" sampai dikonfirmasi pihak ketiga |
| Experience: pengalaman tangan pertama (§3.4) | Suara orang pertama ("we" 26–28×) dan sekitar 45 foto per panduan | Pilar Ijen: "we" 0×, 3 foto. Halaman kesehatan: 10 foto | Seek Sophie unggul tampilan pengalaman. Pengalaman kru JVTO tidak terlihat di pilar |
| Untuk YMYL: akurat dan "consistent with well-established expert consensus" (§3.2, §3.4.1) | Panduan Ijen tidak mengutip BBKSDA, SE.35, atau SE.1658. Outbound link hanya ke sosial dan hotel | Halaman kesehatan: 22 outbound link ke 13 domain (go.id, kompas, detik, liputan6); bbksda 15×, se.35 3×, se.1658 3× | JVTO unggul jelas, dan ini cocok dengan hasil #1 JVTO untuk kueri regulasi |
| Inexpert YMYL → Lowest. Deception → Lowest (§4.5.2–4.5.3) | Tidak ada bukti deception pada teks tampak. Klaim sertifikat medis tanpa sumber | — | Seek Sophie berisiko "Low", bukan "Lowest". Klaim penipuan tidak didukung bukti dan tidak dibuat di sini |
| Agregator boleh High: Orbitz "High"; pemasok tentang produknya sendiri (Marriott) "High+ to Highest" | Agregator | Pemasok, sekaligus operator produknya sendiri | Pemasok yang menjelaskan produknya sendiri diposisikan setara atau di atas agregator |
| Situs kecil tanpa informasi reputasi "not indicative of high or low quality", tetapi untuk YMYL "pay extra attention to other PQ considerations" (§3.3.5) | — | Berlaku untuk JVTO | Kelangkaan reputasi luar tidak menghukum JVTO, tetapi memindahkan beban ke kualitas halaman: tanggung jawab, akurasi, MC di atas |

Kutipan QRG pada tabel di atas bersumber dari [QRG PDF](https://static.googleusercontent.com/media/guidelines.raterhub.com/en//searchqualityevaluatorguidelines.pdf). Data observasi Seek Sophie berasal dari [Tripadvisor review](https://www.tripadvisor.com.sg/ShowUserReviews-g294265-d34365737-r1058928883-Seek_Sophie-Singapore.html) dan [Wikidata API](https://www.wikidata.org/w/api.php?action=wbsearchentities&search=Seek%20Sophie&language=en&format=json).

### Reviews system, spam, dan site reputation policy

**[STATED]** Reviews system menilai "first-party standalone content" yang berisi rekomendasi, opini, atau analisis, termasuk "ranked-lists of recommendations". Sistem ini tidak menilai ulasan pengguna, dan berlaku untuk bahasa Inggris serta **Indonesia** ([Reviews system](https://developers.google.com/search/docs/appearance/reviews-system)). Kebijakan yang kini bernama "Site reputation policy" (revisi 2026-11-23) berangkat dari praduga bahwa setiap halaman sama kualitasnya dengan domainnya. Bagian situs yang menyimpang dapat ditinjau manusia. Faktor integrasinya adalah presentasi, kualitas, kepemilikan atau tanggung jawab yang diakui, dan apakah konten "same identical or near-identical content appears on multiple other sites". Di luar EEA, hasilnya bisa berupa manual action ([Spam policies](https://developers.google.com/search/docs/essentials/spam-policies)). Kebijakan ini "not about targeting affiliate content", dan sejak November 2024 keterlibatan pihak pertama tidak lagi bisa menyembuhkan konten pihak ketiga ([Search Central Blog, 19 Nov 2024](https://developers.google.com/search/blog/2024/11/site-reputation-abuse)). Thin affiliation didefinisikan sebagai "cookie-cutter sites or templates with the same or similar content replicated … across multiple domains or languages" ([Spam policies](https://developers.google.com/search/docs/essentials/spam-policies)).

**[INFERRED]** Bagi Seek Sophie, panduan "Best for…" per produk dan halaman koleksi "Pilihan Terbaik Kami untuk Api Biru" dinilai oleh reviews system. Panduan ini mendapat nilai dari foto dan suara pengalaman, dan kehilangan nilai karena tidak ada pengukuran atau sumber. Listing marketplace kemungkinan besar dianggap produk pihak pertama sebuah OTA, bukan site reputation abuse. Risiko yang tersisa adalah teks pemasok yang beredar tanpa perubahan di banyak OTA, yang cocok dengan faktor "near-identical". Tidak ada dokumen Google yang menyebut Seek Sophie, dan pelanggaran tidak dituduhkan di sini.

**[INFERRED]** Bagi JVTO, implikasinya langsung. Deskripsi tur yang sama di situs JVTO dan di listing OTA atau GTTD akan masuk satu klaster, dan kanoniknya bisa jatuh ke domain yang sinyalnya lebih kuat. Halaman JVTO harus memuat konten yang tidak bisa disalin listing mana pun: kru, itinerary yang benar-benar dijalankan, prosedur pemeriksaan kesehatan, dan identitas operator.

### Structured data: blok 48.148 tidak eligible secara kebijakan, dan JVTO punya versi kecil dari masalah yang sama

**[OBSERVED]** Angka 48.148 berasal dari `siteReview` di payload Next.js beranda Seek Sophie. Jumlah `aggregateRating` di 1.431 halaman host adalah 43.932 ulasan dengan rata-rata tertimbang 4,830; 382 host tidak punya rating. Angka 48.148 kira-kira 35 kali total ulasan pihak ketiga yang ditampilkan situs itu sendiri (Google 522 + Trustpilot 843 = 1.365). Angka itu dipasang sebagai `Product.aggregateRating` di panduan Ijen, panduan Bromo, dan kedua versi /id/-nya. Angka yang sama tidak ditemukan di /about, /customer-reviews, maupun halaman produk Ijen dan Bromo ([Ijen guide](https://www.seeksophie.com/magazine/a/everything-you-need-to-know-about-mount-ijen-indonesia), [customer-reviews](https://www.seeksophie.com/customer-reviews)).

**[STATED]** Google mengenal manual action untuk "Structured data does not match content", untuk markup pada konten tersembunyi, untuk "Company marked as product", untuk ulasan yang ditulis penyedia layanan, dan untuk "Aggregating data from multiple items into one structured data element". Perbaikan yang hanya dilakukan di sebagian halaman tidak menghasilkan pemulihan parsial ([Manual actions report](https://support.google.com/webmasters/answer/9044175?hl=en)). Untuk LocalBusiness atau Organization, Google menyatakan "If the entity that's being reviewed controls the reviews about itself … ineligible for star review feature" dan "Don't aggregate reviews or ratings from other websites" ([review-snippet](https://developers.google.com/search/docs/appearance/structured-data/review-snippet)).

**[INFERRED]** Blok 48.148 secara kebijakan tidak eligible sebagai bintang, karena rating platform dipasang pada artikel dan mengagregasi banyak item. Bintang ini kemungkinan besar tidak menjadi sumber kekuatan ranking Seek Sophie. Tampil atau tidaknya di SERP belum teramati.

JVTO memiliki versi kecil dari pola yang sama. Rating Google Maps 4,9/206 terpasang di node Organization/LocalBusiness pada 344 URL. Emitternya `buildOrganizationNode()` di [build-organization.mjs:239,271](file:///home/user/jvto-ekosistem/scripts/lib/build-organization.mjs), dan rating itu sengaja diteruskan oleh [PageJsonLdCombined.tsx:120-141](file:///home/user/jvto-web/src/components/seo/PageJsonLdCombined.tsx), `builders.ts:260-285`, dan fallback `verify-jvto/page.tsx:640-660` **[OBSERVED]**. Alasannya hanya tercatat sebagai komentar kode di `render-web-content-sources.mjs:111-125`, yang membalik keputusan 2026-08-15. Pembalikan itu tidak tercatat di `goals.json` **[OBSERVED]**.

### AI Overviews dan AI Mode: fan-out, tema, dan segmen yang "diverifikasi"

**[STATED]** Google menyatakan AI Overviews dan AI Mode memakai query fan-out. Syarat tampilnya sama dengan syarat snippet biasa: halaman terindeks, Googlebot tidak diblokir, HTTP 200. Menurut Google, "Meeting the technical requirements covers you for search generally, including AI formats" ([AI features](https://developers.google.com/search/docs/appearance/ai-features); [Search Central, Mei 2025](https://developers.google.com/search/blog/2025/05/succeeding-in-ai-search)).

Paten milik Google LLC menggambarkan mesin yang masuk akal di balik fitur ini, tanpa konfirmasi bahwa paten tersebut dipakai di produksi:

- US20240289407A1 membuat "synthetic queries", memilih dokumen yang responsif terhadap kueri asli dan kueri sintetis, lalu "linkifying portion(s) … with link(s) to document(s) that verify the portion(s)" melalui sebuah "response confidence engine" ([US20240289407A1](https://patents.google.com/patent/US20240289407A1/en)).
- US12158907B1 menurunkan tema seperti "things to do" dan "pros and cons" dari top-X dokumen ([US12158907B1](https://patents.google.com/patent/US12158907B1/en)).
- US11663201B2 melatih model untuk menghasilkan varian kueri dari pasangan kueri yang mendapat klik pada dokumen yang sama ([US11663201B2](https://patents.google.com/patent/US11663201B2/en)).

Dokumentasi grounding Gemini menunjukkan polanya di tingkat API. Model memutuskan apakah perlu mencari, menghasilkan satu atau beberapa kueri, lalu mengembalikan `groundingSupports` per segmen dengan `confidenceScores`. Halaman yang memblokir Google-Extended tidak dipakai untuk grounding di Vertex ([Vertex grounding](https://cloud.google.com/vertex-ai/generative-ai/docs/grounding/grounding-with-google-search); [Gemini API grounding](https://ai.google.dev/gemini-api/docs/google-search)).

Riset arxiv melengkapi gambaran ini:

- Dua penelitian Google menunjukkan bahwa jumlah dan urutan bukti yang diambil memengaruhi kebenaran jawaban ([FreshLLMs, arXiv:2310.03214](https://arxiv.org/abs/2310.03214)), dan bahwa atribusi adalah inti dari pencarian informasi ([Attributed QA, arXiv:2212.08037](https://arxiv.org/abs/2212.08037)).
- **[STATED]** Dalam jejak produksi ChatGPT Web, kueri pengguna dipakai apa adanya pada **0%** run di tiga dari empat setting. Mode Thinking menerbitkan rata-rata 11,8 kueri dalam 3,2 putaran. Kandidat yang lebih sering muncul lintas run lebih mungkin dikutip ([arXiv:2610.15382](https://arxiv.org/abs/2610.15382)).
- **[STATED]** Pada 55.393 kueri trending, AIO aktif pada 13,7% kueri. Untuk kueri berbentuk pertanyaan angkanya 64,7% (84,3% untuk "how"). Kategori Travel punya median rujukan per AIO tertinggi, 12, walaupun aktivasinya hanya 8,7% ([arXiv:2605.14021](https://arxiv.org/abs/2605.14021)).
- **[STATED]** Sumber AIO dan SERP punya Jaccard < 0,2. Situs yang memblokir Google-Extended lebih jarang diambil. Tripadvisor tidak pernah dikutip Gemini ([Grossman et al., SIGIR '26, arXiv:2604.27790](https://arxiv.org/abs/2604.27790)).

**[INFERRED]** Untuk "is Ijen safe" atau "Ijen tour from Bali", tema fan-out yang masuk akal adalah gas dan keselamatan, surat sehat, jam blue fire, harga, rute dari Bali atau Surabaya, dan operator berlisensi. Dengan 16–23 H3 berbentuk pertanyaan per panduan dan pengenalan merek, Seek Sophie menyediakan banyak passage untuk tema-tema umum, dan domain yang sudah dikenal model lebih mudah menjadi target `site:` pada putaran lanjutan. Untuk segmen regulasi dan keselamatan, halaman Seek Sophie tidak punya sumber yang bisa memverifikasi segmen. JVTO punya. Kemenangan #1 JVTO pada kueri surat sehat adalah bukti kecil bahwa mekanisme ini bekerja di sisi JVTO **[OBSERVED]**.

**[OBSERVED]** Robots.txt JVTO mengizinkan Google-Extended secara eksplisit ([robots.txt](https://javavolcano-touroperator.com/robots.txt)), begitu pula robots.txt Seek Sophie (tanpa aturan khusus). Di sumbu ini tidak ada keunggulan bagi salah satunya.

---

## Teknik Seek Sophie dan mengapa teknik itu tidak bisa disalin JVTO apa adanya

| Teknik Seek Sophie [OBSERVED] | Mekanisme yang menghargainya | Batasnya | Versi JVTO yang sah [INFERRED] |
|---|---|---|---|
| Panduan 3.037–3.911 kata, 16–23 subjudul berbentuk pertanyaan, jawaban pendek di bawah setiap subjudul. Snippet #9 untuk Ijen adalah jawaban FAQ "How much is the entrance fee?" | Fan-out dan passage retrieval. Kecocokan prompt dengan konten adalah satu-satunya tuas halaman yang tahan kontrol domain, β +0,37 **[STATED]** ([arXiv:2609.35077](https://arxiv.org/abs/2609.35077)) | 0 tabel, 0 FAQPage, tanpa sitasi | Subjudul berbentuk pertanyaan di pilar, dengan jawaban mandiri yang memuat angka, sumber, dan tanggal |
| Suara orang pertama ("we've been to Bromo over 10 times") dan sekitar 45 foto | QRG Experience. Reviews system menghargai bukti tangan pertama **[STATED]** | Pengalaman tanpa nama penanggung jawab lapangan | Passage lapangan atas nama kru bernama (`#person`), foto asli dengan `creator` |
| Locale /id/ dengan hreflang lengkap, self-canonical, sudah meranking | Pemilihan locale dan "the country the content is local to" **[STATED]** | Terjemahan dengan sedikit nilai tambah berisiko scaled content **[STATED]** | Keputusan pemilik (OD4). Hanya layak bila konten utama benar-benar diterjemahkan dan diperiksa |
| Merek, pers startup, Trustpilot 908, kreator afiliasi (Lemon8 "seeksophie.com/a/y07n") | Sebutan pihak ketiga: OR masuk 1,44 dan jumlah domain peliput OR 1,23 untuk urutan **[STATED]** ([arXiv:2608.07069](https://arxiv.org/abs/2608.07069)). Konsensus lintas sumber **[STATED]** ([arXiv:2607.15771](https://arxiv.org/abs/2607.15771)) | Sebutan Jawa Timur hampir semuanya dari kanal milik sendiri dan afiliasi, bukan editorial | Liputan independen yang menyebut fakta yang bisa dicek (NIB, dokter, BBKSDA) |
| Hub-and-spoke: panduan → 3–17 tautan produk | Link analysis **[STATED]** ([ranking systems guide](https://developers.google.com/search/docs/appearance/ranking-systems-guide)) | — | Pilar Ijen saat ini hanya menautkan 2 PDP unik di `<main>`, padahal ItemList memuat 13 **[OBSERVED]** |
| Rating platform 48.148 di artikel | Tidak ada; tidak eligible **[STATED]** | Risiko manual action | Jangan ditiru. Tutup juga versi JVTO (OD1) |
| Tanggal "Last updated" tampak (21 Jan dan 15 Sep 2026), judul "(2026)" | Freshness | Panduan Ijen: `datePublished` = `dateModified` = 2026-01-21 | `dateModified` jujur dan tampak di DOM. Jangan pernah memakai tanggal palsu: Google bertanya "changing the date … when the content has not substantially changed?" **[STATED]** ([Creating helpful content](https://developers.google.com/search/docs/fundamentals/creating-helpful-content)) |

**[STATED]** Riset tentang perilaku rekomendasi wisata menjelaskan mengapa agregator lolos ke dalam jawaban. Pada sensus 4.776 venue di Bali, faktor yang menentukan masuk atau tidaknya sebuah venue adalah dokumentasi: situs sendiri OR 1,92, volume ulasan OR 1,64, harga tercantum OR 1,54, sebutan web OR 1,44. Rating tidak berpengaruh pada tahap masuk (OR 0,89) dan baru berpengaruh pada urutan (OR 1,17). Domain yang paling sering dikutip adalah **situs milik satu venue sendiri** (5,3%), di atas TripAdvisor (2,3%) ([arXiv:2608.07069](https://arxiv.org/abs/2608.07069); studi ini didanai vendor dan konflik kepentingannya diungkap). Dalam conjoint 12 model, perbedaan 2.100 vs 45 ulasan menambah +8,31 pp, operator independen tidak dihukum (chain −1,79 pp), dan framing scarcity menurunkan peluang direkomendasikan ([arXiv:2606.16344](https://arxiv.org/abs/2606.16344); [arXiv:2502.01349](https://arxiv.org/abs/2502.01349)). Merek spesialis dan regional tidak pernah muncul di 48–52% run ([arXiv:2605.27439](https://arxiv.org/abs/2605.27439)).

**[INFERRED]** Seek Sophie diperlakukan sebagai rujukan karena memenuhi syarat dokumentasi (halaman, harga, volume, sebutan) dan syarat pengenalan merek. Syarat bukti lapangan tidak berperan dalam hal ini. Mesin jawaban mengutip sumber yang paling cocok dan paling sering muncul di antara kandidat. Mesin tidak memverifikasi lisensi operator. Ruang yang tersisa bagi JVTO adalah segmen yang menuntut verifikasi, dan kegagalan atribusi mesin jawaban di topik YMYL. Rujukan AIO mengandung 11,0% klaim atomik yang tidak didukung, dengan omission sebagai mode kegagalan dominan ([arXiv:2605.14021](https://arxiv.org/abs/2605.14021)). Sekitar 30,6% sitasi mendistorsi sumbernya ([arXiv:2605.28565](https://arxiv.org/abs/2605.28565)). Klaim yang kosakatanya menjauh dari sumber lebih sering tidak didukung ([arXiv:2604.00944](https://arxiv.org/abs/2604.00944)). Kalimat JVTO yang eksplisit dan memakai istilah resmi, misalnya "pemeriksaan kesehatan wajib bagi setiap tamu" dengan dasar SE.35 yang bersumber dari media, mengurangi ruang bagi distorsi seperti itu.

---

## JVTO vs Seek Sophie: bukti JVTO lebih kuat, tetapi belum terbaca sebagai reputasi

| Dimensi | Seek Sophie [OBSERVED] | JVTO [OBSERVED] | Mekanisme yang menentukan |
|---|---|---|---|
| Entitas legal yang bertanggung jawab di lapangan | Tidak ada (8 merek host, 0 NIB/TDUP di 1.452 halaman) | PT Java Volcano Rendezvous, NIB/TDUP 1102230032918, AHU-0010187.AH.01.01.TAHUN 2023 | QRG §2.5.2, §4.5.1 **[STATED]** |
| Dasar regulasi Ijen | Tidak ada; sertifikat medis hanya muncul sebagai baris inklusi di 6 halaman produk | SE.35 (bukti media: TIMES Indonesia, detikJatim, Liputan6) terpisah dari SE.1658; pemeriksaan wajib bagi setiap tamu; tanpa masa berlaku surat sehat | QRG "expert consensus" **[STATED]** |
| Reputasi independen | Trustpilot 908 / 5; ulasan negatif di branded SERP | Google Maps 4,9/206 (satu-satunya rating publik); Trustpilot dan TripAdvisor dipisahkan di llms.txt, tidak digabung | QRG §3.3 **[STATED]** |
| Graf entitas | Tanpa Wikidata; Organization hard-coded 5/100 di /about (temuan sebelumnya) | Tanpa Wikidata; 28 node di beranda, 11 kredensial `#cred-*`, 12 DefinedTerm | KG dibentuk "when there is enough information available on the open web" **[STATED]** ([Knowledge Graph](https://support.google.com/knowledgepanel/answer/9787176?hl=en)) |
| Kecocokan dengan pertanyaan | 16–23 subjudul pertanyaan | Pilar: 0 subjudul pertanyaan; 13 Q FAQPage di accordion | [arXiv:2609.35077](https://arxiv.org/abs/2609.35077) **[STATED]** |
| Kesegaran | Ijen Jan 2026, Bromo Sep 2026, tampak di halaman | Halaman kesehatan `dateModified` 2026-11-23; pilar tanpa tanggal tampak; `datePublished` node Report = waktu render; lastmod 24 URL = waktu request | Lastmod "consistently and verifiably accurate" **[STATED]** ([build-sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)) |
| Kepatuhan rating | Product 48.148 di artikel | Org 4,9/206 di 344 URL; per-tour di 10 PDP (dari ulasan tur itu sendiri) | Review snippet policy **[STATED]** |

Sumber kolom JVTO: [ijen-crater](https://javavolcano-touroperator.com/destinations/ijen-crater), [ijen-health-screening](https://javavolcano-touroperator.com/travel-guide/ijen-health-screening), [credentials.json](file:///home/user/jvto-ekosistem/1-knowledge-and-evidence-core/credentials-and-public-evidence/credentials.json).

Telemetri JVTO dengan jendela yang dinyatakan eksplisit (GSC, properti URL-prefix) **[OBSERVED]**:

| Klaster / kueri | Jendela 6 bulan (2026-06-01→11-24) | Jendela 28 hari (10-27→11-24) |
|---|---|---|
| Klaster Ijen | 17 klik, 2.304 impresi, 244 kueri; URL sekunder 6,8% | — |
| Klaster Bromo | 3 klik, 2.432 impresi, 275 kueri; URL sekunder 6,2% | — |
| Klaster Tumpak Sewu | 5 klik, ~626 impresi | — |
| "mount ijen" | posisi 31,8 (115 impresi) | posisi 16,96 (24 impresi) |
| "mount bromo" | posisi 43,2 (235 impresi) | posisi 23,29 (14 impresi) |
| "tumpak sewu waterfall" | posisi 20,4 (279 impresi, 1 klik) | posisi 4,4 (10 impresi) |
| "kawah ijen" | posisi 7,6 (25 impresi) | — |
| "bbksda ijen" | 9 URL; health-screening 9 klik / 41 impresi, posisi 5,3 | — |
| "ijen health certificate" | 3 URL; health-screening posisi 4,0 | posisi 1,43 (7 impresi) |
| Kembar 3D2N Surabaya | ~316–320 impresi bersama untuk judul terjemahan (es/fr/de/en), posisi 22–33, 0 klik | — |

Baseline AI: domain JVTO muncul di **0 dari 30** prompt tetap (2026-10-23), dan jendela pengukuran ulang 2026-11-20→12-18 sedang berjalan ([ai-visibility README](file:///home/user/jvto-ekosistem/state/ai-visibility/README.md)) **[OBSERVED]**.

Catatan: kueri pelajar yang menempelkan soal ujian mendarat di pilar Bromo pada posisi 1–13. Kueri ini harus dikeluarkan dari baseline posisi **[OBSERVED]**.

---

## Clearly Defined Goals

Aturan pengukuran berlaku untuk semua target. **[INFERRED]**, dengan dasar [STATED] pada turnover sitasi harian 67% dan Jaccard lintas mesin 0,0079 ([arXiv:2609.22655](https://arxiv.org/abs/2609.22655)):

1. Posisi GSC adalah posisi tertimbang impresi, dihitung pada jendela bergulir 90 hari, dengan ambang minimum 50 impresi per kueri. Kueri yang tidak mencapai ambang dilaporkan "tidak cukup data", bukan dikutip.
2. Visibilitas AI memakai 30 prompt di `prompts.json`, ≥3 run per prompt, di ≥3 negara (ID, SG, US), dan dilaporkan per hostname.
3. Proksi SERP 11 kueri hanya indikator arah.
4. Kueri bermerek dan kueri soal ujian dikeluarkan.

Semua target adalah usulan analis dari baseline terukur.

| ID | Metrik | Baseline [OBSERVED] | Tahap 0: ≤2026-12-26 (higiene) | Tahap 1: ≤2027-02-24 | Tahap 2: ≤2027-05-25 | Tahap 3: ≤2027-11-26 |
|---|---|---|---|---|---|---|
| G1 | URL dengan `aggregateRating` pada Organization | 344/344 | **0** (bila OD1 disetujui) | 0 | 0 | 0 |
| G2 | URL sitemap dengan `lastmod` = waktu request | 24/345 | **0** | 0 | 0 | 0 |
| G3 | Pilar dengan `dateModified` tampak = JSON-LD = lastmod | 0/5 | 5/5 | 5/5 | 5/5 | 5/5 |
| G4 | Ulang baseline AI 30 prompt (multi-run, multi-negara) | 0/30 (satu run, 2026-10-23) | **Diukur ≤2026-12-18** | ≥5/30 | ≥10/30 | ≥15/30 |
| G5 | Fakta entitas salah di ringkasan AI (tahun, kota, NIB) | 3 | Sumber pihak ketiga diinventaris | ≤1 | 0 | 0 |
| G6 | Sub-pertanyaan Ijen dengan passage mandiri di satu rumah (8 tema: tinggi, surat sehat, buka hari ini, blue fire, tingkat kesulitan, gas/masker, operator berlisensi, dari Bali/Surabaya + harga) | ~3/8 | 8/8 tersusun di sumber | 8/8 live | + Bromo 8/8 | + Tumpak Sewu 8/8 |
| G7 | Posisi "mount ijen" (90 hari, ≥50 impresi) | 31,8 | — | ≤20 | ≤12 | ≤8 (di atas slot #9 Seek Sophie) |
| G8 | Posisi "mount bromo" | 43,2 | — | ≤30 | ≤18 | ≤9 |
| G9 | Posisi "tumpak sewu waterfall" | 20,4 (6 bln) / 4,4 (28 hari, n=10) | Ditetapkan ulang dengan aturan 90 hari | ≤10 | ≤6 | ≤3 |
| G10 | CTR klaster non-merek Ijen / Bromo / Tumpak | 0,74% / 0,12% / 0,8% | — | ≥1,0% / 0,4% / 1,2% | ≥1,8% / 0,9% / 2,0% | ≥3,0% / 1,5% / 3,0% |
| G11 | Klik klaster (per 6 bulan) Ijen / Bromo / Tumpak | 17 / 3 / 5 | — | — | ≥60 / 20 / 20 | ≥150 / 60 / 50 |
| G12 | Jumlah URL pada "bbksda ijen" | 9 | — | ≤4 | ≤3 | ≤3 |
| G13 | Porsi impresi URL sekunder per klaster | 6,8% / 6,2% | — | ≤5% | ≤4% | ≤3% |
| G14 | JVTO di top-10 proksi SERP (11 kueri) | 1/11 | — | 2/11 | 4/11 | 6/11 |
| G15 | Rujukan pihak ketiga independen yang menyebut fakta yang bisa dicek (NIB, dokter, BBKSDA, nama kru) | belum dihitung | Inventaris | +3 | +8 | +15 |
| G16 | Sesi AI Assistant per bulan (GA4) | 168 (Okt) | — | ≥220 | ≥300 | ≥450 |
| G17 | Purchase terekonsiliasi Ads / GA4 / Booking ID / Xendit | 1 / 0 / — / 14 (tidak cocok) | Satu definisi | Selisih ≤10% | ≤5% | ≤5% |

Ukuran keberhasilan primer tetap sama dengan yang dipakai repo: pertanyaan pembeli dijawab dengan fakta JVTO yang benar, kunjungan kanal AI, dan klik organik. Posisi head term (G7–G9) adalah indikator diagnostik untuk tujuan "menggantikan Seek Sophie", bukan tujuan itu sendiri.

---

## Guidance Context: hanya tuas yang signifikan

Tuas di bawah ini diurutkan menurut bobot bukti. Setiap baris menyebut apa yang dikerjakan dan kapan pekerjaan itu dianggap selesai. Tuas yang tidak lolos ambang "signifikan" dicantumkan terpisah, supaya tidak dikerjakan sebagai pengganti tuas yang sebenarnya.

| # | Tuas | Dasar | Spesifikasi yang bisa dieksekusi |
|---|---|---|---|
| L1 | **Kepatuhan structured data sebelum mengejar fitur** | Manual action structured data; review snippet tidak eligible untuk Organization yang mengontrol ulasannya; tidak ada pemulihan parsial **[STATED]** ([Manual actions](https://support.google.com/webmasters/answer/9044175?hl=en)) | Hapus `aggregateRating` dari node Organization di emitter ekosistem dan di tiga pass-through jvto-web dalam satu pass (OD1). Teks tampak "4.9 / 206 Google Maps" dan `sameAs` CID tetap dipertahankan. Rating per tur tetap mengikuti keputusan terkunci. Selesai bila G1 = 0 pada sapuan 345 URL |
| L2 | **Kejujuran tanggal** | Lastmod dipakai "if it's consistently and verifiably accurate", dan "eventually we're not going to believe you anymore" **[STATED]** ([build-sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap); [lastmod blog](https://developers.google.com/search/blog/2023/06/sitemaps-lastmod-ping)) | Lastmod 24 URL diturunkan dari perubahan signifikan di sumber (`lastReviewed` destinasi, perubahan kontrak produk), bukan dari `generated_at` atau waktu request. `datePublished` node Report = waktu laporan PVMBG. Selesai bila G2 = 0 dan G3 = 5/5 |
| L3 | **Satu passage per sub-pertanyaan nyata, di satu rumah** | Kecocokan prompt dengan konten β +0,37, satu-satunya tuas halaman yang tahan kontrol domain **[STATED]** ([arXiv:2609.35077](https://arxiv.org/abs/2609.35077)); 0% kueri pengguna dipakai apa adanya ([arXiv:2610.15382](https://arxiv.org/abs/2610.15382)); 29,8% rujukan AIO dari luar halaman pertama ([arXiv:2605.14021](https://arxiv.org/abs/2605.14021)); chunk ringkas 64–128 token untuk fakta ([arXiv:2505.21700](https://arxiv.org/abs/2505.21700)) | H2/H3 berbentuk pertanyaan di pilar. Jawaban 40–100 kata yang menyebut subjeknya secara eksplisit ("Kawah Ijen", "JVTO"), memuat angka, sumber, dan tanggal. Rincian ditautkan ke spoke. Sumber diedit di ekosistem (`meta`/`payload`), lulus `check:single-home`. Selesai bila G6 tercapai |
| L4 | **Tanggung jawab dan pengalaman tangan pertama di atas lipatan** | QRG: Who is responsible, Experience, MC yang paling membantu "near the top" **[STATED]** ([QRG §2.5, §3.4, §5.2.2](https://static.googleusercontent.com/media/guidelines.raterhub.com/en//searchqualityevaluatorguidelines.pdf)) | Blok "Who operates this trip" di pilar dan PDP: badan hukum, NIB, kru bernama (`#person`), dokter pemeriksa. Satu passage lapangan per pilar atas nama kru, dengan foto asli ber-`creator`. Ganti og:image Ijen foto 2019 |
| L5 | **Dokumentasi untuk margin masuk** | Situs sendiri OR 1,92, volume ulasan OR 1,64, harga tercantum OR 1,54 **[STATED]** ([arXiv:2608.07069](https://arxiv.org/abs/2608.07069)) | Harga "From IDR" per tur dan jumlah ulasan beserta platformnya tampil di HTML pilar dan PDP, dibaca dari SSOT dengan `{TOKEN}`. Rating tidak pernah digabung lintas platform |
| L6 | **Koroborasi independen dan entitas** | "trust the independent sources"; raters memakai `[site -site:site]` **[STATED]** ([QRG §2.5, §3.3.3](https://static.googleusercontent.com/media/guidelines.raterhub.com/en//searchqualityevaluatorguidelines.pdf)); KG dari open web dan Business Profile **[STATED]** ([Knowledge Graph](https://support.google.com/knowledgepanel/answer/9787176?hl=en)); konsensus lintas sumber ([arXiv:2607.15771](https://arxiv.org/abs/2607.15771)) | Koreksi sumber pihak ketiga yang menyebut 2016, Surabaya, dan NIB salah, tanpa menuliskan tahun inkorporasi PT. Lengkapi Business Profile. Buat Wikidata dengan referensi independen, `inception` dikosongkan. Kejar liputan media yang menyebut fakta yang bisa dicek. Selesai bila G5 dan G15 tercapai |
| L7 | **Konsolidasi rumah jawaban tanpa 301** | Klaster kanonik **[STATED]** ([How Search works](https://developers.google.com/search/docs/fundamentals/how-search-works)); keputusan pemilik 2026-11-20 | "bbksda ijen" dan surat sehat: blog 2026-06-11 diubah sudutnya menjadi narasi lapangan, dengan tautan kontekstual ke health-screening. Kembar 3D2N dibedakan lewat judul, lead, dan urutan rute, tanpa digabung. Penutupan: rijik dan weather-and-closures saling menautkan dengan cakupan masing-masing. Selesai bila G12 dan G13 tercapai |
| L8 | **Pengukuran multi-run** | Turnover harian 67%, Jaccard lintas mesin < 0,01 **[STATED]** ([arXiv:2609.22655](https://arxiv.org/abs/2609.22655)); konsistensi AIO 0,66 ([arXiv:2604.27790](https://arxiv.org/abs/2604.27790)) | Pakai ulang `state/ai-visibility/prompts.json`. Jangan membuat set 20–30 prompt baru seperti usulan dokumen Drive |

**Bukan tuas signifikan** (dikerjakan hanya untuk paritas, tidak boleh menggantikan L1–L8):

- FAQPage sebagai pengejar rich result. Fitur ini mati sejak 2026-05-07; schema tetap dipertahankan hanya bila Q&A tampil ([search updates](https://developers.google.com/search/updates)).
- `SpecialAnnouncement`.
- llms.txt untuk Google Search. Nilainya ada di asisten lain.
- Rewrite bergaya GEO, misalnya menambah "statistics" ([arXiv:2506.11097](https://arxiv.org/abs/2506.11097)).
- Menambah tipe schema tanpa konten baru. Efeknya hilang setelah kontrol domain ([arXiv:2609.35077](https://arxiv.org/abs/2609.35077)).
- Framing scarcity atau exclusivity ([arXiv:2502.01349](https://arxiv.org/abs/2502.01349)).
- Taktik manipulatif: klaim peringkat, daftar unggulan buatan sendiri, sisipan merek. Taktik ini efektif di lab ([arXiv:2607.21951](https://arxiv.org/abs/2607.21951); [arXiv:2611.04005](https://arxiv.org/abs/2611.04005)), tetapi kini terdeteksi dengan F1 0,944 dan prevalensinya 16,36% di halaman yang dimodifikasi pada 2026 ([arXiv:2608.16824](https://arxiv.org/abs/2608.16824)).
- CWV di luar ambang. Google: "When all other signals are relatively equal" ([Ranking results](https://www.google.com/search/howsearchworks/how-search-works/ranking-results/)).
- Melaporkan markup Seek Sophie ke Google.

---

## Data Structure: JSON-LD @graph dan SSOT jvto-ekosistem → jvto-web

### Alur dan kepemilikan

Prinsip yang mengikat: ekosistem adalah satu-satunya penulis (`web-renders-never-authors`), satu fakta punya satu rumah, data kosong berarti komponen tidak dirender (G3), dan nilai `{…}` dibaca dari SSOT, tidak pernah diketik.

| Field / entitas | Sumber SSOT (ekosistem) | Pembangun | Output | Konsumen jvto-web | Penjaga |
|---|---|---|---|---|---|
| Organization (tanpa `aggregateRating` setelah OD1) | `organization-identity/organization.json`, `credentials.json` | `scripts/lib/build-organization.mjs` | `json-ld/pages/*.schema-output.json` | `PageJsonLdCombined.tsx` (hapus pass-through rating), `builders.ts`, fallback `verify-jvto/page.tsx` | Test R2 baru di ekosistem + `verify-live-parity.mjs` |
| Rating publik tampak | `review-platforms.json` (Google Maps) | `{TOKEN}` di sumber | teks halaman | komponen trust | `live-numbers-not-typed-in-prose` |
| Rating per tur | `reviews.json` + `packageAttribution` | `build-tourist-trip.mjs` | `#tour.aggregateRating` (hilang bila tidak ada ulasan) | PDP | `per-tour-aggregate-rating` |
| Destinasi dan atraksi | `destination-knowledge/<slug>.content.json` | `build-destination.mjs` (baru) | `#destination`, `#attraction` | `destinations/[slug]` | R1, R7, R8 |
| Answer block per sub-pertanyaan | `answer-blocks` dalam `*.source.json` / `*.content.json` | renderer | teks + `WebPage.hasPart` | pilar/spoke | `check:single-home`, R3 |
| Matriks keselamatan dan izin | `destination-knowledge/safety-permit-matrix.json` (baru) | renderer | passage + node `Legislation` | pilar, health-screening, PDP | R5, R6 |
| Kesegaran halaman | field `freshness` di setiap sumber (baru) | renderer → `route-output-index.json` | `dateModified`, `lastSignificantChange` | `sitemap.ts` (semua rute, termasuk PDP dan destinasi) | R4 |
| Status vulkanik | MAGMA/PVMBG | builder status | `Report` bertanggal + `expires` | banner status | R9 |
| Koroborasi pihak ketiga | `corroboration-ledger.json` (baru) | renderer `citation`/`subjectOf` | node `CreativeWork` eksternal | `/verify-jvto` | test URL hidup |
| Pengukuran | `state/ai-visibility/*`, `state/seo-baseline/*.json` (baru) | skrip ukur | berkas baseline | — | jendela + ambang tercatat |

### @graph pilar destinasi (Ijen)

Graf ini memperbarui spesifikasi lama dalam empat hal: tidak ada rating di Organization; tanggal berasal dari `lastSignificantChange`; passage pertanyaan diekspos lewat `hasPart`; dan `datePublished` Report berasal dari PVMBG.

```json
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": "https://javavolcano-touroperator.com/destinations/ijen-crater#webpage",
      "url": "https://javavolcano-touroperator.com/destinations/ijen-crater",
      "name": "{meta.title}",
      "description": "{meta.description}",
      "inLanguage": "en",
      "about": { "@id": "https://javavolcano-touroperator.com/destinations/ijen-crater#destination" },
      "mainEntity": { "@id": "https://javavolcano-touroperator.com/destinations/ijen-crater#destination" },
      "publisher": { "@id": "https://javavolcano-touroperator.com/#organization" },
      "reviewedBy": { "@id": "https://javavolcano-touroperator.com/#agung-sambuko" },
      "lastReviewed": "{freshness.lastReviewed}",
      "dateModified": "{freshness.lastSignificantChange}",
      "breadcrumb": { "@id": "https://javavolcano-touroperator.com/destinations/ijen-crater#breadcrumb" },
      "primaryImageOfPage": { "@id": "https://javavolcano-touroperator.com/destinations/ijen-crater#hero" },
      "hasPart": [
        {
          "@type": "WebPageElement",
          "@id": "https://javavolcano-touroperator.com/destinations/ijen-crater#q-health-certificate",
          "name": "Do I need a health certificate for Kawah Ijen?",
          "text": "{answerBlocks['ijen.health-certificate'].answer}",
          "citation": [{ "@id": "https://javavolcano-touroperator.com/entity/#legislation-se-35" }]
        }
      ]
    },
    {
      "@type": "TouristDestination",
      "@id": "https://javavolcano-touroperator.com/destinations/ijen-crater#destination",
      "name": "Kawah Ijen",
      "alternateName": ["Ijen Crater", "Mount Ijen"],
      "description": "{answerFirst}",
      "includesAttraction": [{ "@id": "https://javavolcano-touroperator.com/destinations/ijen-crater#attraction" }],
      "sameAs": ["{wikidata_qid_verified}"]
    },
    {
      "@type": ["TouristAttraction", "Volcano"],
      "@id": "https://javavolcano-touroperator.com/destinations/ijen-crater#attraction",
      "name": "Kawah Ijen",
      "geo": { "@type": "GeoCoordinates", "latitude": "{geo.lat}", "longitude": "{geo.lng}", "elevation": "{rim_elevation_m} m" },
      "additionalProperty": [
        { "@type": "PropertyValue", "name": "Health screening", "value": "Mandatory for every guest" }
      ]
    },
    {
      "@type": "ItemList",
      "@id": "https://javavolcano-touroperator.com/destinations/ijen-crater#tours-including",
      "numberOfItems": "{count(contracts where includes ijen)}",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "item": { "@id": "https://javavolcano-touroperator.com/tours/from-surabaya/ijen-2d1n#tour" } }
      ]
    },
    {
      "@type": "Report",
      "@id": "https://javavolcano-touroperator.com/destinations/ijen-crater#status-{YYYY-MM-DD}",
      "datePublished": "{pvmbg.report_time}",
      "author": { "@id": "https://javavolcano-touroperator.com/entity/#org-pvmbg" },
      "isBasedOn": "{magma_report_url}",
      "about": { "@id": "https://javavolcano-touroperator.com/destinations/ijen-crater#attraction" },
      "expires": "{pvmbg.report_time + 48h}"
    },
    {
      "@type": "ImageObject",
      "@id": "https://javavolcano-touroperator.com/destinations/ijen-crater#hero",
      "contentUrl": "{hero.url}",
      "creator": { "@id": "https://javavolcano-touroperator.com/why-jvto/our-team/{crewSlug}#person" },
      "dateCreated": "{hero.dateCreated}"
    },
    { "@id": "https://javavolcano-touroperator.com/#organization" }
  ]
}
```

Organization hanya dirujuk lewat `@id`. Node lengkapnya (legalName, identifier NIB/TDUP/AHU, `foundingDate` 2015 sebagai era merek, tanpa tahun inkorporasi, tanpa `aggregateRating`) hanya ada di beranda dan `/verify-jvto`.

`hasPart`/`WebPageElement` tidak menghasilkan fitur Google. Gunanya membuat setiap passage beralamat di graf. Teks `text` wajib identik dengan DOM (R3). Graf PDP dan Legislation SE.35/SE.1658 tetap memakai spesifikasi laporan sebelumnya, dengan satu tambahan: setiap hari yang mengunjungi Ijen merujuk `#attraction` pilar.

### Skema SSOT baru di ekosistem

**Answer block** (field di setiap sumber halaman):

```json
{
  "id": "ijen.health-certificate",
  "route": "/destinations/ijen-crater",
  "home": "/travel-guide/ijen-health-screening",
  "role": "summary-with-link",
  "fanoutTheme": "health-requirement",
  "question": "Do I need a health certificate for Kawah Ijen?",
  "answer": "{40–100 kata, subjek eksplisit, tanpa masa berlaku surat sehat}",
  "claimRefs": ["safety-permit-matrix.ijen-crater.health-certificate"],
  "sources": [{ "entityRef": "/entity/#legislation-se-35", "evidenceStatus": "media_sourced" }],
  "lastSignificantChange": "{YYYY-MM-DD}"
}
```

Aturannya: `role` bernilai `home` hanya di satu rute untuk setiap `id`. Rute lain memakai `summary-with-link`. `check:single-home` memeriksa kalimat yang berulang.

**Kesegaran** (setiap sumber halaman dan setiap `*.product-contract.json`):

```json
{
  "freshness": {
    "lastReviewed": "2026-07-15",
    "lastSignificantChange": "2026-07-15",
    "significantFields": ["payload.sections", "answerBlocks", "itinerary", "offers", "schema"],
    "excludeFromChange": ["generated_at", "volcanic-status"]
  }
}
```

`lastSignificantChange` hanya berubah bila salah satu `significantFields` berubah. Renderer menulisnya ke `route-output-index.json` untuk semua rute, termasuk PDP dan destinasi, sehingga `sitemap.ts` tidak lagi jatuh ke waktu request. Status vulkanik harian tidak mengangkat tanggal halaman.

**Matriks keselamatan dan izin** (`destination-knowledge/safety-permit-matrix.json`):

```json
{
  "destination": "ijen-crater",
  "requirements": [
    { "key": "health-certificate", "appliesTo": "every-guest", "conditional": false,
      "legalBasis": "credentials.bbksda-se-35", "evidenceStatus": "media_sourced",
      "mediaSources": ["TIMES Indonesia", "detikJatim", "Liputan6"], "validityWindow": null },
    { "key": "crater-reopening", "legalBasis": "credentials.bbksda-se-1658" }
  ],
  "lastSignificantChange": "{YYYY-MM-DD}"
}
```

Test mengunci `conditional: false` dan `validityWindow: null` untuk Ijen. Satu-satunya pengecualian sah tetap `4-operations-core/trip-readiness/readiness-signals.json`.

**Ledger koroborasi** (`credentials-and-public-evidence/corroboration-ledger.json`):

```json
{
  "items": [
    { "id": "media-detik-2024-…", "url": "{url}", "publisher": "{nama media}", "independent": true,
      "confirms": ["org.nib", "crew.dr-ahmad-irwandanu", "regulation.se-35"],
      "observedAt": "{YYYY-MM-DD}", "httpStatus": 200 }
  ],
  "openSlots": [{ "need": "independent listicle naming JVTO", "status": null }]
}
```

Tujuan ledger ini: setiap klaim diri di `/verify-jvto` dipasangkan dengan sumber independen yang mengonfirmasinya. Inilah bentuk yang dihitung QRG §3.3. Slot terbuka tetap ada sebagai `null` dan tidak dirender. Sejalan dengan aturan `weave-all-evidence-ledger`, tidak ada bukti yang dibuang.

**Baseline SEO** (`state/seo-baseline/<YYYY-MM-DD>.json`): `window`, `minImpressions`, `excludedQueryPatterns` (merek, soal ujian), per kueri `{position, impressions, clicks, urls[]}`. Dengan berkas ini, angka seperti "tumpak sewu 20,4 vs 4,4" tidak lagi bisa diperdebatkan.

### Aturan CI (tambahan atas R1–R9 laporan sebelumnya)

| Aturan | Asersi |
|---|---|
| R2' Rating | Tidak ada `aggregateRating` pada tipe Organization/LocalBusiness/TravelAgency di 345 URL. Rating hanya ada di `#tour` dan dihitung dari `review[]` node itu |
| R4' Lastmod | Tidak ada `lastmod` sitemap dalam 1 jam dari waktu fetch. `lastmod` = `dateModified` JSON-LD = tanggal tampak |
| R10 Satu rumah | Setiap `answerBlock.id` punya tepat satu `role: home` |
| R11 Passage | Setiap `WebPageElement.text` ada di DOM tanpa `<script>`/`<style>` |
| R12 Fakta terkunci | Tidak ada tahun inkorporasi; SE.35 ≠ SE.1658; tidak ada masa berlaku surat sehat; tidak ada framing kondisional untuk Ijen; tidak ada rating gabungan lintas platform |

Setiap test baru ditambahkan manual ke rantai `&&` di `package.json`. Rute baru (OD4, OD5) mengubah asersi jumlah rute di `deploy-vps.yml`.

---

## Prioritas Goal Kanonik

Daftar ini adalah satu urutan tunggal. Gerbang tetap berlaku untuk semua item: setiap commit dan push ke `main`/`live` butuh persetujuan pemilik per kali, dan deploy kedua repo tidak boleh berdekatan.

### Prioritas eksekusi (tidak membutuhkan keputusan kebijakan baru)

| P | Item | Goal | Repo dan berkas | Verifikasi selesai |
|---|---|---|---|---|
| **P0** | Ulang baseline AI 30 prompt (multi-run, ID/SG/US), jendela 2026-11-20→12-18 | G4 | ekosistem `state/ai-visibility/` | Berkas hasil bertanggal ≤2026-12-18, per hostname |
| **P0** | Lastmod 24 URL dari `lastSignificantChange`; tanggal tampak di pilar; `datePublished` Report dari PVMBG | G2, G3 | ekosistem renderer + `route-output-index.json`; web `sitemap.ts`, `sitemap-utils` | Sapuan sitemap live: 0 lastmod = waktu fetch |
| **P0** | Simpan baseline SEO "sebelum" dari produksi (jendela 90 hari, ambang 50) | G7–G13 | `state/seo-baseline/2026-11-26.json` | Berkas ada sebelum merge apa pun |
| **P1** | Answer block 8 tema Ijen, subjudul pertanyaan, blok "Who operates this trip" | G6, G7 | ekosistem `destination-knowledge/ijen-crater.content.json`, sumber health-screening | `check:single-home` hijau; curl live memuat setiap passage |
| **P1** | Perbaikan graf `@id`: ItemList memakai `#tour`, hari tur merujuk `#attraction`, Person ganda di `/verify-jvto` | — | web `buildDestinationsSchemas.ts`; ekosistem `build-tourist-trip.mjs` | R1 hijau pada sapuan |
| **P1** | Satu rumah "bbksda ijen"/surat sehat: blog menjadi narasi lapangan dan menautkan health-screening | G12, G13 | ekosistem sumber blog | GSC 90 hari: ≤4 URL |
| **P1** | Kembar 3D2N dibedakan (judul/lead menurut urutan rute) | G13 | ekosistem `*.product-contract.json` (teks butuh persetujuan pemilik) | Kueri terjemahan berpindah ke satu PDP |
| **P2** | Harga "From" dan jumlah ulasan per platform tampak di pilar (via `{TOKEN}`) | G10 | ekosistem sumber | Paritas live |
| **P2** | Passage lapangan kru dan foto asli di tiga pilar; ganti og:image Ijen | G7–G9 | ekosistem + uploads | Tampak di DOM, `creator` = `#person` |
| **P2** | Tautkan permalink ulasan dari PDP dan profil kru (permalink tetap terindeks) | — | web/ekosistem | Permalink punya ≥1 tautan masuk dari `<main>` |
| **P3** | Ledger koroborasi dan pasangannya di `/verify-jvto` | G15 | ekosistem `corroboration-ledger.json` (baru) | Setiap kredensial punya ≥1 konfirmasi independen atau slot `null` |
| **P3** | Rekonsiliasi purchase Ads/GA4/Booking/Xendit (P0-C panduan GTTD) | G17 | GA4/Ads | Selisih ≤10% |
| **P4** | Pilar Bromo dan Tumpak Sewu, 8 tema masing-masing | G6 | ekosistem | Seperti P1 |
| **P5** | TBT homepage, CWV | — | web | Lab TBT ≤600 ms |

### Keputusan pemilik (dipisahkan)

| OD | Keputusan | Rekomendasi | Alasan awam | Risiko bila rekomendasi salah |
|---|---|---|---|---|
| OD1 | Hapus `aggregateRating` Google Maps dari node Organization di 344 URL. Teks tampak dan `sameAs` tetap | **Setuju, P0** | Google menyatakan pola ini tidak eligible untuk bintang dan termasuk kategori manual action. JVTO tidak bisa unggul di sumbu kepatuhan sambil memakai pola yang sama dengan Seek Sophie. Keputusan "rating publik Google Maps saja" tetap berlaku untuk teks | Bintang SERP, bila memang tampil, hilang. Kemungkinannya memang tidak sah |
| OD2 | Tambahkan service account sebagai pengguna Restricted di `sc-domain` GSC | **Setuju, P0** (izin, bukan kode) | Tanpa akses ini, subdomain `mail.` dan varian lain tidak terlihat | Tidak ada |
| OD3 | Program koroborasi luar: koreksi profil yang menyebut 2016, Surabaya, dan NIB salah; Business Profile; Wikidata dengan `inception` kosong; liputan media | **Setuju, P1** (tindakan pemilik) | Pedoman rater mempercayai sumber independen di atas klaim diri; Knowledge Graph dibentuk dari web terbuka | Edit Wikidata COI tanpa referensi independen bisa dihapus |
| OD4 | Locale bahasa Indonesia untuk pilar | **Tunda ke Tahap 2**, tergantung hasil G4/G7 | Seek Sophie /id/ memang meranking, tetapi kueri Indonesia dikuasai OTA domestik. Terjemahan tanpa nilai tambah berisiko scaled content. Rute baru mengubah asersi CI | Kehilangan kanal /id/ selama 6 bulan |
| OD5 | Rute things-to-do Ijen berbasis kunjungan kru | **Setuju setelah P1 selesai** | Tema "things to do" adalah contoh tema fan-out di paten Google | Duplikasi dengan pilar bila tidak berbasis kunjungan nyata |
| OD6 | Pengumpulan ulasan first-party per tur di situs | **Backlog menengah** | Rating per tur saat ini berasal dari ulasan Google Maps yang diatribusikan lewat teks. Google melarang agregasi rating dari situs lain. Keputusan `per-tour-aggregate-rating` tetap berlaku | Ketergantungan pada atribusi berlanjut |
| OD7 | Teks pembeda kembar 3D2N | **Setuju** (teks butuh persetujuan pemilik) | Dua produk nyata, jadi bukan merge | Satu siklus lagi bila teks ditolak |

### Usulan yang sudah diputuskan menolak (bukan opsi baru)

| Usulan | Sumber usulan | Keputusan yang menutupnya |
|---|---|---|
| noindex `/why-jvto/reviews/[id]` | Drive "02" WS1, "Audit Struktur Konten" | `review-permalinks-stay-indexed` (2026-11-20) |
| 301 rijik → weather-and-closures, police-escort → safety-on-tours | "02" WS3, Audit | `ia-audit-travel-guide-keeps-eleven-guides` (2026-11-20); jvto-web "no new 301s". Satu-satunya pengecualian adalah `privacy-policy-legacy-url-redirects` |
| Pindahkan atau hapus Six Questions dari /policy | Audit, "02" WS2/WS4 | `six-questions-block-stays-on-its-pages` |
| SSOT `ssot-entities-and-rules.json` di repo Next.js | "02" Guardrail 5 | `web-renders-never-authors` |
| FAQPage sebagai `requiredTypes` dan pengejar rich result | "02" WS5, EEAT Drive | Fitur dihentikan Google 2026-05-07; FAQPage hanya untuk paritas |
| Fallback rating hard-coded `?? 4.9 … ?? 204` | EEAT Drive | `live-numbers-not-typed-in-prose` |
| taxId `01.000.000.0-000.000`, deposit/cancellation dari "02" | "02" | Placeholder; direkonsiliasi hanya dari `policies/booking-payment-cancellation.source.json` |

### Higiene dokumen goal dan memori

| Dokumen (repo) | Verdict | Tindakan persis |
|---|---|---|
| `state/goals.json` (eko) | **KEEP, ledger tunggal; UPDATE** | Tambah `priorities[]` berisi daftar P0–P5 di atas. Tambah keputusan untuk rating Organization (OD1), yang kini hanya hidup sebagai komentar `render-web-content-sources.mjs:111-125`. Tambah `faq-rich-results-deprecated-2026-05-07`. Tandai `baseline` (2026-08-27, 295 rute) basi terhadap indeks 339 |
| `state/PLAN.md` (eko) | **RETIRE** (header arsip) | Baris teratas: "Digantikan oleh `goals.json` priorities dan `single-execution-order-2026-11-20`". Sesi 2–5 sudah terlampaui |
| `state/handoff-2026-11-25-web-authoring-drift-round7.md` | KEEP (sejarah) | — |
| `state/handoff-2026-11-21-open-items.md` | **MERGE** ke `priorities[]` | E8 GTTD dan "Search Console 403" (→ OD2) dipindah; W4 ditutup |
| `state/handoff-2026-11-09-eeat.md` | **UPDATE** | Baris 7 "Not pushed" salah untuk web (`c4c30e4c` ada di HEAD) |
| `state/two-repo-map.md` | **UPDATE** | §3: DEC-002 ada di `trust-claims.json` → C8 → `decisions[]` (dibuktikan `trust-claims-integrity.test.mjs:89-95`), bukan di `_comment` |
| `state/explored.md` | KEEP, UPDATE 1 baris | Baris EEAT → "web merged". Tambah baris pengukuran kanibalisasi GSC 2026-11-26 dan verifikasi Seek Sophie ini |
| `state/two-repo-session-card.md` | KEEP | Isinya proses saja |
| `state/fix-ready/web-authoring-drift-round3..7.md` | **UPDATE** | Status DIKERJAKAN → SELESAI (handoff menyatakan LIVE) |
| `state/fix-ready/README.md` | UPDATE | Bungkus contoh `Status: SIAP` dalam code fence agar hook tidak membacanya |
| `state/ai-visibility/README.md` | KEEP | Jadwalkan pengukuran ulang P0; pakai ulang `prompts.json` |
| `trust-claims.json` `_comment` | **UPDATE** | Hapus rujukan "llm-wiki compiler" (bertentangan dengan `llm-wiki-link-cut`) |
| `STATUS.yaml` (web) | KEEP, UPDATE | `GOOGLE_THINGS_TO_DO_FEED`: hapus risiko "rating 4.9/195" (feed kini 0 rating). Tambah `ORG_AGGREGATERATING_SELF_SERVING`, `GSC_SC_DOMAIN_ACCESS`, `SITEMAP_LASTMOD_REQUEST_TIME_24`. Perluas cakupan `REVIEW_SNIPPETS_SCHEMA_FIX` ke node Organization |
| `.claude/rules/GLOBAL-CONSTRAINTS.md` (web) | **UPDATE** | Baris "Google Maps saja" ditambah aturan penempatan: rating itu tidak pernah menjadi `aggregateRating` Organization/LocalBusiness (setelah OD1). Tambah catatan bahwa FAQ rich result dihentikan |
| `.claude/rules/STALE-FACTS-CHECKLIST.md` (web) | **UPDATE** (lebih baik: buang angka) | Kredensial 10 → 11, entitas eksternal 16 → 17. "41 rute" belum diverifikasi ulang. Pertahankan perintahnya saja |
| `.claude/rules/schema-and-content-layer.md` (web) | UPDATE | Catatan depresiasi FAQ dan kebijakan rating Organization |
| `.claude/rules/page-families.md` (web) | KEEP | Tidak ada konflik |
| jvto-web `CLAUDE.md` | UPDATE 2 baris | Bullet FAQ "celah belum tertutup" bertentangan dengan `FAQ_SCHEMA_UI_PARITY_7_ROUTES` DONE 2026-09-19. Jangkar Rule 6 `ed221000` sudah usang menurut dokumen itu sendiri |
| `docs/handoff/task-progress-log.md`, `2026-10-01-geo-ci-and-volcanic-handoff.md` (web) | **RETIRE** (arsip) | Sudah digantikan `STATUS.yaml` |
| Drive "02 - Panduan Eksekusi" | **RETIRE sebagai sumber fakta**, simpan tujuannya | Empat usulan sudah diputuskan menolak. Berisi placeholder taxId |
| Drive "Audit Struktur Konten" | KEEP sebagai bukti baseline | KPI-nya dipakai (≥85% impresi topik ke 1 URL ≈ G13). Usulan strukturnya ditandai "diputuskan" |
| Drive "Branch • EEAT Strategy" (2 salinan) | **MERGE** C01–C12, lalu RETIRE salinan duplikat | Angka basi (4,9/204, 337 rute). Klaim uplift SAGEO tidak terverifikasi |
| Drive "Panduan Praktis GTTD & AI Max 23-Nov" | **KEEP** (paling disiplin bukti) | P0-A/B/C dipakai (P3). Dokumen ini menolak klaim bahwa GTTD menaikkan ranking AI |
| Memori pemilik `C:/Users/JAVA VOLCANO/.claude/projects/D--jvto-ekosistem/memory/` | Tidak bisa diperiksa dari sesi ini | Audit di mesin pemilik terhadap tabel ini, terutama entri rating dan FAQ |

---

## Conclusion

Bentuk masalahnya berubah. Laporan sebelumnya menggambarkan Seek Sophie sebagai pemegang slot yang harus direbut dan kanibalisasi sebagai penyebab utama kekalahan JVTO. Pengukuran ulang menunjukkan hal lain. Seek Sophie hanya memegang dua slot informasional di peringkat #9. Pemecahan URL di klaster JVTO hanya sekitar 6–7%. Sinyal JVTO yang paling merusak adalah sinyal buatan sendiri dan murah diperbaiki: rating di node Organization di seluruh situs, dan tanggal palsu tepat di pilar dan PDP. Pada topik yang paling diberatkan pedoman rater, yaitu siapa yang bertanggung jawab atas keselamatan di kawah dan apa dasar regulasinya, JVTO sudah menang. Satu-satunya kueri tempat JVTO berada di #1 adalah kueri tempat Seek Sophie tidak punya apa pun untuk dikutip.

Implikasinya: JVTO tidak perlu meniru luas katalog agregator. Yang diperlukan adalah mengubah setiap fakta lapangan menjadi passage yang bisa "memverifikasi" satu segmen jawaban AI, lalu memasangkan setiap klaim diri dengan satu sumber independen. Mesin jawaban mengutip sumber yang cocok dan sering muncul di antara kandidat; mesin tidak memverifikasi lisensi. Karena itu, bukti JVTO baru menjadi keunggulan ranking ketika bukti itu muncul di luar domainnya dan terbaca di passage yang menjawab pertanyaan wisatawan secara harfiah. Pengukuran ulang AI sebelum 2026-12-18 dan baseline "sebelum" yang disimpan hari ini adalah satu-satunya cara membuktikan bahwa urutan ini bekerja, dan keduanya harus dikerjakan sebelum perubahan apa pun ditayangkan.
