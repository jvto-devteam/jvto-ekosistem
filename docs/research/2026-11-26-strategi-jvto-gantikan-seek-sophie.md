# JVTO merebut slot Seek Sophie lewat bukti

JVTO bisa menggantikan Seek Sophie di SERP dan sitasi AI untuk Ijen, Bromo dan Tumpak Sewu. Caranya bukan menyaingi luas katalog Seek Sophie, tetapi membuat bukti lapangan JVTO bisa ditemukan dan diverifikasi pihak ketiga. Bukti itu sudah ada: NIB, TDUP, otoritas Polisi Pariwisata, dokter pemeriksa Ijen, dan kru bernama. Saat ini bukti tersebut masih tersimpan sebagai klaim di domain JVTO sendiri. Telemetri per 2026-11-26 menunjukkan ketiga halaman pilar terindeks dan lolos uji rich result. Masalahnya, JVTO tidak terlihat pada head term: "mount ijen" berada di posisi rata-rata **31,8**, "mount bromo" **43,2**, dan "tumpak sewu waterfall" **20,4**. CTR pilar sekitar **0,45%**. Domain JVTO juga muncul di **0 dari 30** kueri dalam baseline visibilitas AI 2026-10-23.

Seek Sophie menang karena empat hal. Panduannya panjang (2,7–4 ribu kata), dirender di server, ditulis sebagai orang pertama, dan memakai subjudul berbentuk pertanyaan. Mereknya punya jejak di pers dan Trustpilot. Panduan dan produknya saling terhubung dalam pola hub-and-spoke. Domainnya juga punya sinyal di tingkat situs. Namun struktur datanya melanggar kebijakan Google secara sistematis. Artikel panduan diberi tipe `Product` dengan rating seluruh situs **48.148 ulasan / 4,8**. Rating di halaman produk sebenarnya adalah rating host. Ulasan di halaman produk bercampur dengan ulasan produk lain. Tidak ada operator lokal berlisensi yang disebut untuk aktivitas YMYL seperti kawah gas beracun.

Rekomendasi intinya ada empat. Perbaiki sambungan graf entitas destinasi ↔ tur. Pecah kanibalisasi tanpa melanggar aturan repo. Pindahkan bukti ke web terbuka: pers, Wikidata, dan profil pihak ketiga yang konsisten. Tutup celah kepatuhan JVTO sendiri sebelum mengeksploitasi celah kepatuhan Seek Sophie. Celah yang paling penting ditutup adalah `aggregateRating` Google Maps 4,9/206 yang saat ini ditempel pada node Organization JVTO.

## Google menilai trust dari web terbuka, bukan dari hash lokal

### Indeks, ranking inti, dan cara E-E-A-T menjadi sinyal

Google menyatakan bahwa ranking bekerja di tingkat halaman. Google juga memakai "site-wide signals and classifiers" ([Google ranking systems guide](https://developers.google.com/search/docs/appearance/ranking-systems-guide)). Sistem yang aktif antara lain BERT, deduplication, freshness, **link analysis & PageRank**, neural matching, original content, **passage ranking**, RankBrain, reliable information, **reviews system**, site diversity, dan SpamBrain. Helpful content sudah menjadi bagian dari core ranking sejak Maret 2024 ([ranking systems guide](https://developers.google.com/search/docs/appearance/ranking-systems-guide)).

E-E-A-T **bukan ranking factor tunggal**. Google memakai "a mix of factors" yang diselaraskan dengan E-E-A-T, dan memberi bobot lebih untuk topik YMYL: kesehatan, keselamatan, finansial ([Creating helpful content](https://developers.google.com/search/docs/fundamentals/creating-helpful-content)). Data rater tidak dipakai langsung dalam algoritma ranking. Data itu dipakai untuk benchmark dan eksperimen. Pada 2023, Google menjalankan 719.326 search quality test dan 4.781 launch ([How Search Works](https://www.google.com/search/howsearchworks/how-search-works/rigorous-testing/)).

Artinya, pedoman Search Quality Evaluator Guidelines adalah *target* yang ingin dicapai sistem otomatis, bukan checklist yang dibaca mesin. Tur kawah Ijen, yang melibatkan gas belerang dan persyaratan kesehatan, hampir pasti masuk wilayah YMYL "safety". Di wilayah ini, trust dinyatakan sebagai unsur paling penting ("Trust is most important").

Kanonikalisasi punya hierarki yang jelas. Redirect dan `rel="canonical"` adalah sinyal kuat. Sitemap adalah sinyal lemah. Sinyal-sinyal ini bisa saling menumpuk ([Consolidate duplicate URLs](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls)). Site diversity umumnya membatasi satu domain pada dua listing di hasil teratas, dan deduplication menyembunyikan halaman yang mirip ([ranking systems guide](https://developers.google.com/search/docs/appearance/ranking-systems-guide)).

Untuk pencarian lokal, Google menyebut tiga faktor: relevance, distance, prominence. Prominence dipengaruhi jumlah situs yang menautkan bisnis dan jumlah ulasannya ([Business Profile Help](https://support.google.com/business/answer/7091?hl=en)).

### Batas algoritma memvalidasi bukti offline

Ini mata rantai yang paling menentukan bagi JVTO. Dokumentasi Google hanya menyatakan bahwa PDF diindeks lewat ekstraksi teks ([Indexable file types](https://developers.google.com/search/docs/crawling-indexing/indexable-file-types)). Tidak ada dokumen Google yang menyebut verifikasi hash SHA-256, verifikasi dokumen offline, atau OCR atas pindaian.

Knowledge Panel dibuat otomatis "when there is enough information available on the open web". Faktanya bersumber dari sumber publik, data berlisensi, dan klaim pemilik panel ([Knowledge Panel Help](https://support.google.com/knowledgepanel/answer/9787176?hl=en)). "Legal documents" disebut hanya sebagai bukti dalam proses *koreksi atau penghapusan*, bukan sebagai input ranking.

Kesimpulannya, bukti ber-hash JVTO bernilai bagi pembaca manusia dan agen AI yang membaca halaman. Bagi Google, bukti itu baru "terhitung" bila memenuhi tiga syarat: teksnya bisa diekstrak, disebut atau ditautkan pihak ketiga, dan konsisten dengan entitas di Business Profile/Knowledge Graph. Bagian ini adalah inferensi dari dokumen Google, bukan pernyataan Google.

### Retrieval dan sintesis AI Overviews / AI Mode

Google menyatakan AI Overviews dan AI Mode memakai **query fan-out**: beberapa pencarian terkait diterbitkan lintas subtopik. Syarat tampil sama dengan syarat snippet biasa. Halaman harus terindeks dan eligible ditampilkan dengan snippet. Tidak ada optimasi khusus dan tidak ada schema khusus yang diperlukan ([AI features and your website](https://developers.google.com/search/docs/appearance/ai-features)).

AI Mode memecah pertanyaan menjadi subtopik dan menerbitkan "a multitude of queries simultaneously". Deep Search bisa menerbitkan ratusan pencarian ([Google blog, Mei 2025](https://blog.google/products/search/google-search-ai-mode-update/)). AI Overviews terintegrasi dengan "core web ranking systems" dan dirancang "backed up by top web results" ([Google blog, Mei 2024](https://blog.google/products/search/ai-overviews-update-may-2024/)).

Panduan Google terbaru bahkan menyuruh mengabaikan taktik "chunking" dan file seperti **llms.txt** *untuk Google Search*. Panduan yang sama menekankan Business Profile dan konten "non-commodity" ([AI optimization guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)).

Detail hybrid sparse/dense retrieval, neural reranker produksi, dan peran grounding Knowledge Graph di AI Overviews **tidak dipublikasikan Google**. Riset ini juga tidak menemukan paper Google di arxiv yang menjelaskannya. Mekanisme yang terdokumentasi hanya neural matching, RankBrain, BERT, passage ranking, dan integrasi dengan ranking inti. Semua klaim lebih jauh tentang arsitektur internal adalah spekulasi.

### Temuan arxiv yang relevan bagi penantang kecil

| Temuan | Angka | Implikasi bagi JVTO | Sumber |
|---|---|---|---|
| Teknik GEO dalam konteks tetap | Quotation +41%, Statistics +31%, Cite Sources +27%; keyword stuffing −8% | Kutipan, statistik turunan korpus, dan sitasi sumber primer adalah tuas terbaik | [arXiv:2311.09735](https://arxiv.org/abs/2311.09735) |
| Efek menurut peringkat asal | Rank 5: Cite Sources +115%, Quotation +99,7%; rank 1: −20 s.d. −30% | GEO paling menguntungkan penantang, *asalkan* sudah masuk set retrieval | [arXiv:2311.09735](https://arxiv.org/abs/2311.09735) |
| Survei kritis atas 45 studi | Tidak ada teknik dengan efek kausal longitudinal lintas platform | Jangan menjanjikan efek GEO; relevansi topikal dan posisi adalah tuas yang bisa direproduksi | [arXiv:2607.14035](https://arxiv.org/abs/2607.14035) |
| Determinan sitasi ChatGPT | Retrieval sub-query menjelaskan 32% varians, properti halaman hanya 2,8% | Cakupan fan-out lebih penting daripada menulis ulang | [arXiv:2610.15033](https://arxiv.org/abs/2610.15033) |
| 252 ribu trial RAG | Relevansi dan posisi dominan; harga eksplisit dan timestamp baru membantu | Tampilkan harga "From" dan tanggal tinjauan yang jujur | [arXiv:2605.25517](https://arxiv.org/abs/2605.25517) |
| Bias earned media | AI Search bias "overwhelming" ke sumber pihak ketiga | Pers dan listicle independen > konten milik sendiri | [arXiv:2509.08919](https://arxiv.org/abs/2509.08919) |
| Hambatan parametrik | Brand global 73%, menengah 44%, niche 11% kemunculan | JVTO memulai dari kelas niche | [arXiv:2606.20065](https://arxiv.org/abs/2606.20065) |
| Brand + fan-out bermerek | Tanpa domain sendiri 2,8–3,8%; dengan sitasi domain + fan-out bermerek 91–100% | Pencarian bermerek ("JVTO ijen") adalah pengungkit | [arXiv:2609.23162](https://arxiv.org/abs/2609.23162) |
| Bias recency reranker | Tanggal artifisial menggeser top-10 hingga 4,78 tahun | `dateModified` jujur penting; tanggal palsu adalah manipulasi | [arXiv:2509.11353](https://arxiv.org/abs/2509.11353) |
| AIO kesehatan | Hanya 44,4% top-5 organik dikutip; penerbit komersial diutamakan | Agregator besar diuntungkan di domain YMYL | [arXiv:2610.39339](https://arxiv.org/abs/2610.39339) |
| Lokasi jaringan | Gemini mengganti sumber mengikuti negara jaringan pengguna | Audit visibilitas AI harus multi-negara (SG, MY, EU, US) | [arXiv:2610.24081](https://arxiv.org/abs/2610.24081) |

Dari tabel ini, urutan kerja yang masuk akal adalah: (1) menang retrieval sub-query, (2) menjadi entitas yang dikenal sumber pihak ketiga, (3) baru mengoptimalkan isi passage. Taktik manipulatif memang terbukti efektif di lab, misalnya strategic text sequence dan CORE dengan promotion success 91,4% @Top-5 ([arXiv:2602.03608](https://arxiv.org/abs/2602.03608)). Taktik itu bertentangan dengan spam policy Google tentang scaled content abuse dan site reputation abuse ([Spam policies](https://developers.google.com/search/docs/essentials/spam-policies)). Bagi operator yang menjual trust, taktik itu tidak layak dipakai.

## Seek Sophie unggul di retrieval tetapi rapuh di kepatuhan

### Arsitektur yang membuatnya terambil

Seek Sophie berjalan di Next.js Pages Router di atas Vercel (edge `sin1`). Teks penuh panduan dan itinerary produk sudah ada di HTML awal ([Ijen guide](https://www.seeksophie.com/magazine/a/everything-you-need-to-know-about-mount-ijen-indonesia)).

Sitemapnya disimpan di S3 dan memuat **4.209 URL unik**: 1.431 host, 1.233 experiences, 931 collections, 290 artikel magazine, dan 245 kota. Sitemap juga memuat hreflang untuk id, zh, ms, de, dan nl ([sitemap](https://seeksophie.s3.amazonaws.com/sitemaps/sitemap.xml.gz)). Jejak Jawa Timur jauh lebih tipis: sekitar **19 URL produk**, nyaris semuanya dari dua host, ditambah 5 artikel panduan.

| Panduan | Kata | "Last updated" tampak | Pola | Tautan produk |
|---|---|---|---|---|
| [Ijen](https://www.seeksophie.com/magazine/a/everything-you-need-to-know-about-mount-ijen-indonesia) | ~3.079 | 21 Jan 2026 | H3 pertanyaan ("Who Should Not Do It?", "How Hard is the Hike?") + 2 blok FAQ | 3 |
| [Bromo](https://www.seeksophie.com/magazine/a/mt-bromo-java-guide) | ~3.974 | 15 Sep 2026; judul "(2026)" | "At a Glance", "Best for…" per produk, 15 FAQ | 6 |
| [Tumpak Sewu](https://www.seeksophie.com/magazine/a/tumpak-sewu-waterfall-everything-you-need-to-know) | ~3.269 | 23 Jan 2026 | Spot sekitar (Goa Tetes, Kapas Biru) + itinerary | 6 |
| [East Java hub](https://www.seeksophie.com/magazine/a/everything-you-need-to-know-about-east-java) | ~2.738 | 23 Jan 2026 | Daftar bernomor 18 atraksi | 8 |

Kekuatan utamanya adalah **passage orang pertama yang berdiri sendiri**. Contohnya: "We've been to Bromo over 10 times to find better options…" ([Bromo guide](https://www.seeksophie.com/magazine/a/mt-bromo-java-guide)). Ada juga keterangan foto bernada pengalaman langsung. Pola ini cocok dengan passage ranking, reviews system (analisis tangan pertama), dan temuan arxiv bahwa kecocokan judul dan paragraf dengan pertanyaan adalah satu-satunya properti halaman yang berpengaruh di dalam satu situs.

Di SERP mobile untuk "ijen", panduan Seek Sophie tampil setelah Wikipedia dan modul "Things to do". Tampilannya memakai thumbnail 3 foto, tanggal 21 Jan 2026, dan review snippet **4,8 ★ 47.512** ([Riset & Strategi SERP JVTO, Drive](https://docs.google.com/document/d/1I2SpaTlhK4NNaxGmBIGTyWfBOjNW8OTVAFxSSgfm4z0/edit)).

Di luar situs, Seek Sophie punya pers startup (Vulcan Post, TravHQ), profil Crunchbase, dan Trustpilot sekitar 897 ulasan bernilai 5 ([Trustpilot](https://www.trustpilot.com/review/www.seeksophie.com)). Seek Sophie **tidak punya entitas Wikidata maupun Wikipedia** ([Wikidata API](https://www.wikidata.org/w/api.php?action=wbsearchentities&search=Seek%20Sophie&language=en&format=json)). Ada thread Reddit berjudul "East Java with family… Seek Sophie legit?", yang menunjukkan calon pembeli Jawa Timur memeriksa legitimasinya ([Reddit](https://www.reddit.com/r/southeastasia/comments/1tnoytt/east_java_with_family_july_2027_seek_sophie_legit/)).

### Struktur data yang melanggar kebijakan Google

| Temuan | Bukti | Aturan Google yang dilanggar |
|---|---|---|
| Artikel diberi tipe `Product` dengan rating seluruh situs 48.148 / 4,8 | Sama di panduan Ijen, Bromo, Tumpak Sewu, East Java, dan halaman kota ([Ijen guide](https://www.seeksophie.com/magazine/a/everything-you-need-to-know-about-mount-ijen-indonesia)) | "Provide review information about a specific item, not about a category or a list of items" ([review-snippet](https://developers.google.com/search/docs/appearance/structured-data/review-snippet)) |
| Rating produk = total host (255 / 4,7 di dua produk berbeda, sama dengan halaman host) | [Bromo product](https://www.seeksophie.com/experiences/surabaya-bromo-sunrise-tour-o7mzxmkm5o), [3D2N](https://www.seeksophie.com/experiences/surabaya-3d2n-bromo-tumpak-sewu-ovmj1oyn57), [host](https://www.seeksophie.com/hosts/boyo-tour-and-travel) | Rating harus tentang item spesifik |
| `review[]` bercampur: hanya 6 dari 20 ulasan di halaman 3D2N yang tentang produk itu | [3D2N product](https://www.seeksophie.com/experiences/surabaya-3d2n-bromo-tumpak-sewu-ovmj1oyn57) | "true representation of the page content" ([sd-policies](https://developers.google.com/search/docs/appearance/structured-data/sd-policies)) |
| `/customer-reviews` me-markup 1.365 ulasan Google + Trustpilot sebagai milik sendiri | [customer-reviews](https://www.seeksophie.com/customer-reviews) | "Don't aggregate reviews or ratings from other websites" ([review-snippet](https://developers.google.com/search/docs/appearance/structured-data/review-snippet)) |
| Rating Organization hard-coded 5 / 100 tanpa padanan yang tampak | [about](https://www.seeksophie.com/about) | Aturan self-serving + "Don't mark up content that is not visible" |
| FAQ tampak tanpa FAQPage, author page bertipe `Organization`, tidak ada `publisher`, `provider`, atau `organizer` | [author/lina](https://www.seeksophie.com/magazine/author/lina) | Bukan pelanggaran, tetapi melemahkan "Who" |

Pada sisi YMYL, FAQ Ijen Seek Sophie menyatakan sertifikat medis "required since January 2024" **tanpa menyebut regulasi atau sumber resmi** ([Ijen guide](https://www.seeksophie.com/magazine/a/everything-you-need-to-know-about-mount-ijen-indonesia)). Host produk Ijen adalah operator Bali yang menyebut "5 years" dan "12 years" pengalaman di halaman yang sama. Satu ulasan publik di produk itu menggambarkan pemeriksaan medis informal di sebuah rumah ("people sleeping on the floor… a blood pressure check and a few questions") ([Ijen product](https://www.seeksophie.com/experiences/banyuwangi-ijen-blue-flame-trek-return-transport-from-bali-o035rod159)). Tidak ada NIB, TDUP, asuransi, atau sertifikasi pemandu yang tampil di halaman host. Satu-satunya lisensi yang tampil adalah "Travel Agent Licence TA03435" milik Seek Sophie sendiri.

Core Web Vitals Seek Sophie lemah di lab, tetapi kecil dampaknya sebagai faktor ranking. LCP lab mobile 12,6–14,7 detik pada panduan dan produk, dan tidak ada CrUX tingkat halaman. Di field data origin, homepage lolos LCP (2.278 ms) dan INP (170 ms) tetapi gagal CLS (0,22) ([cwv_check / PSI](https://www.googleapis.com/pagespeedonline/v5/runPagespeed)). Karena Google memakai data origin bila data halaman kosong, kelemahan ini nyata bagi pengguna tetapi bukan tuas utama untuk mengalahkannya.

## JVTO sudah punya lapisan trust, tetapi graf tempat-tur terputus

### Telemetri: menang long-tail regulasi, kalah head term

| Halaman (2026-08-26 → 11-24) | Klik | Impresi | CTR | Posisi | Sesi organik GA4 | Durasi rata-rata |
|---|---|---|---|---|---|---|
| /destinations/ijen-crater | 18 | 3.960 | 0,45% | 9,8 | 24 | 60 s |
| /destinations/mount-bromo | 12 | 2.584 | 0,46% | 10,7 | 15 | 195 s |
| /destinations/tumpak-sewu-waterfall | 13 | 1.077 | 1,21% | 8,0 | 15 | 176 s |
| /travel-guide/ijen-health-screening | 38 | 1.674 | 2,27% | 5,5 | 43 | 220 s |
| /blog/2026-06-11-ijen-medical-checkup-requirement | 15 | 862 | 1,74% | 5,2 | 17 | 242 s |
| /tours/from-surabaya/tumpak-sewu-bromo-ijen-4d3n | 22 | 271 | 8,1% | 4,2 | 35 | 429 s |
| / (homepage) | 414 | 5.216 | 7,9% | 7,1 | 470 | 436 s |

Sumber: GSC dan GA4 yang digabung per path oleh alat `jvto_landing_pages` ([Search Console](https://search.google.com/search-console?resource_id=https://javavolcano-touroperator.com/); [GA4 523722555](https://analytics.google.com/analytics/web/#/p523722555/)).

Pada tingkat kueri, polanya jelas. "ijen height", "ijen altitude", dan "kawah ijen" ada di posisi **7,4–8,3**. "bbksda ijen" ada di **5,3** dengan 9 klik, dan "ijen health certificate" di **4,0**. Head entity term tertinggal jauh: "mount ijen" 31,8, "ijen crater" 31,4, "ijen volcano" 38,4, "mount bromo" 43,2, dan "bromo sunrise" 49,7 ([GSC Search Analytics](https://search.google.com/search-console?resource_id=https://javavolcano-touroperator.com/)).

Impresi kueri "ijen" naik dari 221 (Mei) menjadi 478 (Oktober). Impresi "tumpak" jatuh dari 219 (Juli) menjadi 29 (1–24 November), dan penyebabnya belum diketahui. Trafik organik JVTO didominasi brand. "java volcano tour operator", "jvto", dan "java volcano tour" menyumbang **557 klik** ke homepage.

Ketiga pilar berstatus "Submitted and indexed", self-canonical, dan lolos rich result Breadcrumbs serta Review snippets. Nama item breadcrumb terbaca "Unnamed item" ([inspeksi Ijen](https://search.google.com/search-console/inspect?resource_id=https://javavolcano-touroperator.com/&id=3NOa6RviC_gNqr1Fe-anog)).

Di GA4, sesi Organic Search turun dari 642 (Juli) ke 421 (Oktober). Sesi AI Assistant naik dari 68 (Juni) ke **168 (Oktober)**, dan hampir semuanya dari chatgpt.com. Seluruh metrik key event dan engagement rate **tidak layak dipakai sebagai baseline konversi**. Engagement rate tercatat 1,0, dan key event 3–7× lebih banyak dari sesi, karena pemicu otomatis di `/my-booking/[hash]` ([Laporan Audit 4-Pilar, Drive](https://docs.google.com/document/d/1Qwfu2-TYPQI-XongXrQB0FlO_YobjxpqlynudhTJZ4E/edit)).

Baseline visibilitas AI 2026-10-23 mencatat `ownDomainInResults: 0` dari 30 prompt. Trustpilot dan TripAdvisor tentang JVTO memimpin di beberapa kueri. Ringkasan AI untuk "java volcano tour operator" menyebut "founded in 2016", "based in Surabaya", dan NIB 0220001393513. Ketiganya salah terhadap SSOT: foundingDate 2015 (era brand), kantor Bondowoso, NIB 1102230032918 ([web-search-baseline, Drive](https://drive.google.com/file/d/1rHvAnIhITHNDtZk_eA3VPjBBrk_cuR0X/view)). Jendela ulang 4–8 minggu (2026-11-20 s.d. 12-18) sedang berjalan, dan belum ada hasil ulangan.

### HTML, schema, dan CWV yang ter-render

Lapisan trust JVTO sudah matang. Homepage memancarkan 28 node. Di antaranya `Organization+TravelAgency+LocalBusiness`, 15 EducationalOccupationalCredential, 12 DigitalDocument ber-SHA-256, 12 DefinedTerm (termasuk `se1658` dan `se35` sebagai istilah terpisah), founder `#agung-sambuko`, dan `#dr-ahmad-irwandanu` ([home](https://javavolcano-touroperator.com/)). `/verify-jvto` memuat 34 node dengan 11 kredensial `#cred-*` ([verify-jvto](https://javavolcano-touroperator.com/verify-jvto)). PDP memakai `TouristTrip+Product …#tour` dengan itinerary per hari dan `aggregateRating` per tur dari ulasan tur itu sendiri. Contohnya 5/9 pada tumpak-sewu-bromo-ijen-4d3n dan 5/1 pada ijen-2d1n. Ini sesuai keputusan terkunci ([ijen-2d1n](https://javavolcano-touroperator.com/tours/from-surabaya/ijen-2d1n)).

Kelemahan teknis yang ditemukan:

| # | Masalah | Lokasi | Dampak mekanisme |
|---|---|---|---|
| 1 | ItemList destinasi merujuk `@id` URL polos, padahal PDP mendefinisikan `…#tour`; 13 trip di halaman Ijen menjadi entitas hantu | [buildDestinationsSchemas.ts:225-226](file:///home/user/jvto-web/src/lib/schemas/buildDestinationsSchemas.ts) vs [build-tourist-trip.mjs:184](file:///home/user/jvto-ekosistem/scripts/lib/build-tourist-trip.mjs) | Relasi destinasi → tur hilang dari graf |
| 2 | Itinerary PDP memakai `TouristAttraction` anonim, tanpa rujukan ke `/destinations/ijen-crater#attraction` | live JSON-LD [ijen-2d1n](https://javavolcano-touroperator.com/tours/from-surabaya/ijen-2d1n) | Tur dan tempat tidak tersambung |
| 3 | Tautan destinasi di PDP hanya navigasi/footer; pilar Ijen hanya menautkan 3 PDP di body padahal ItemList memuat 13 | live HTML | Aliran PageRank internal lemah |
| 4 | Tidak ada `TouristDestination` di kode kedua repo; Ijen punya tiga nama (Kawah Ijen / Ijen Crater / Mount Ijen) | [schema-route-groups.json:135-141](file:///home/user/jvto-ekosistem/5-experience-engine/contracts/schema-route-groups.json) | Ambiguitas resolusi entitas |
| 5 | Halaman destinasi tanpa `dateModified`, padahal sumber punya `lastReviewed: 2026-07-15`; `lastmod` sitemap = waktu request | [ijen-crater.content.json](file:///home/user/jvto-ekosistem/1-knowledge-and-evidence-core/destination-knowledge/ijen-crater.content.json); [sitemap](https://javavolcano-touroperator.com/sitemap.xml) | Sinyal freshness palsu/kosong |
| 6 | Person kru ganda di `/verify-jvto` (URL polos vs `#person`, jobTitle berbeda) | [verify-jvto/page.tsx:551-583](file:///home/user/jvto-web/src/app/(website)/verify-jvto/page.tsx) | Dua entitas untuk satu orang |
| 7 | `TouristAttraction.subjectOf → #organization` dan `WebPage.isPartOf → #attraction` salah range | [buildDestinationsSchemas.ts:136,254](file:///home/user/jvto-web/src/lib/schemas/buildDestinationsSchemas.ts) | Semantik lemah |
| 8 | og:image pilar Ijen adalah unggahan WhatsApp 2019; LCP lab 3,0 s | live `og:image` | Rich thumbnail kalah dari grid 3 foto Seek Sophie |
| 9 | H2 pertama destinasi berupa kalimat dengan spasi sebelum titik ("…Indonesia .") | live HTML | Passage heading tidak berbentuk pertanyaan |
| 10 | Teks status Ijen "Do not descend… within 500 m" vs "rim-only… crater floor closed (SE.2047)" | [volcanic-status.json](https://javavolcano-touroperator.com/ops/volcanic-status.json) | Dua pernyataan keselamatan berbeda |
| 11 | llms.txt menulis Tumpak Sewu "400 m" (elevasi), judul halaman "(120m)" (tinggi air terjun), tanpa label | [llms.txt](https://javavolcano-touroperator.com/llms.txt) | AI bisa salah kutip |

Core Web Vitals (PSI mobile, 2026-11-26): homepage skor 0,67 dengan **TBT 3.040 ms**. Pilar Ijen skor 0,89 dengan LCP 3,0 s. PDP skor 0,86 dengan TBT 450 ms. `/verify-jvto` skor 0,85 dengan TBT 580 ms. CLS 0 di semua halaman. **CrUX kosong untuk origin JVTO**. HTML homepage 620 KB, 75 KB di antaranya JSON-LD ([PSI API](https://www.googleapis.com/pagespeedonline/v5/runPagespeed)).

robots.txt mengizinkan 26 crawler search dan AI secara eksplisit ([robots.txt](https://javavolcano-touroperator.com/robots.txt)). llms.txt (79 KB) memisahkan rating Google Maps 4,9/206 sebagai "the single public aggregate" dari Trustpilot 4,8/63 dan TripAdvisor 4,95/21. llms.txt tidak relevan untuk Google Search. Nilainya ada pada asisten lain, yaitu kanal yang kini menyumbang ~5% sesi.

Koreksi satu baris: `STALE-FACTS-CHECKLIST.md` masih menulis 10 kredensial dan 16 entitas eksternal. Repo sekarang memuat **11** kredensial dan **17** entitas eksternal ([credentials.json](file:///home/user/jvto-ekosistem/1-knowledge-and-evidence-core/credentials-and-public-evidence/credentials.json); [external-entities.json](file:///home/user/jvto-ekosistem/1-knowledge-and-evidence-core/organization-identity/external-entities.json)).

### Blueprint versus kenyataan

| Rencana (Blueprint EEAT & YMYL / Riset SERP / Audit 4-Pilar) | Status live 2026-11-26 |
|---|---|
| Pilar "Everything You Need to Know" + lead answer-first 40–60 kata | Lead answer-first **ada** di ketiga pilar; panjang 1,2–1,8 ribu kata, separuh panjang panduan Seek Sophie dan jauh di bawah PDP JVTO sendiri (4,3–5,2 ribu) |
| Schema TouristDestination + FAQ + AggregateRating | TouristDestination **belum ada**; FAQPage ada (13–17 Q) tetapi tidak lagi memberi rich result sejak 2026-05-07; AggregateRating di destinasi = rating Organization (lihat risiko di bawah) |
| `dateModified` rutin | **Tidak ada** di destinasi |
| 4–6 foto orisinal di atas | Belum; og:image Ijen masih foto 2019 |
| Halaman things-to-do-in-{ijen,bromo,tumpak-sewu} | **Belum ada** |
| Matriks YMYL per sirkuit (SE.1658, SE.35, dr. Irwandanu) | Ada di `/travel-guide/ijen-health-screening` dan graf kredensial |
| Fact density /verify ≥1,20, /travel-guide ≥1,00, /tours ≥0,80 | Baseline 2026-08-27: travel-guide 0,27, pdp 0,59, trust 0,88 ([goals.json](file:///home/user/jvto-ekosistem/state/goals.json)); target belum tercapai |
| TBT < 200 ms | Home 3.040 ms |
| Rating di blueprint "4.9/5 from 191–192", Trustpilot 4.7/61 | **Basi**; live 4,9/206 dan 4,8/63 |

Sumber: [Blueprint](https://docs.google.com/document/d/1y-oqpSAv-zQKJuRKcqof-z1PSaYfFR4WCGxT5SPZbcg/edit), [Riset SERP](https://docs.google.com/document/d/1I2SpaTlhK4NNaxGmBIGTyWfBOjNW8OTVAFxSSgfm4z0/edit), [Audit 4-Pilar](https://docs.google.com/document/d/1Qwfu2-TYPQI-XongXrQB0FlO_YobjxpqlynudhTJZ4E/edit).

## Head-to-head: Seek Sophie menang di tiga tahap pipeline, JVTO bisa menang di dua lainnya

### Mengapa Seek Sophie diprioritaskan saat ini

| Tahap mekanisme | Seek Sophie | JVTO | Sumber mekanisme |
|---|---|---|---|
| Retrieval sub-query (fan-out) | 15–25 H3 berbentuk pertanyaan per panduan; setiap H3 adalah "pintu masuk" | Template destinasi 8 H2 deklaratif; pertanyaan dipisah ke travel guide dan blog | [AI features](https://developers.google.com/search/docs/appearance/ai-features); [arXiv:2610.15033](https://arxiv.org/abs/2610.15033) |
| Ranking inti, site-level | 4.209 URL di 24 negara, hreflang 6 bahasa, link graph lintas destinasi | 345 URL, 272 di antaranya permalink ulasan; DR 5 (Ahrefs); 38 dari top-50 referring domain berlabel spam | [ranking systems guide](https://developers.google.com/search/docs/appearance/ranking-systems-guide); [handoff 2026-11-17](file:///home/user/jvto-ekosistem/state/handoff-2026-11-17.md) |
| Passage ranking + reviews system | Passage orang pertama, foto dengan caption | Fakta padat tetapi bersuara korporat; tidak ada narasi lapangan kru | [ranking systems guide](https://developers.google.com/search/docs/appearance/ranking-systems-guide) |
| Pemilihan sitasi AI (bias earned media/brand) | Pers startup, Trustpilot ~897, brand dikenal | Pihak ketiga yang menyebut JVTO sedikit dan profilnya tidak konsisten (2016/Surabaya/NIB salah) | [arXiv:2509.08919](https://arxiv.org/abs/2509.08919); [arXiv:2611.07614](https://arxiv.org/abs/2611.07614) |
| Trust YMYL (reliable information, E-E-A-T) | Lemah: tidak ada operator berlisensi, regulasi tidak dikutip | **Kuat** tetapi terkonsentrasi di domain sendiri | [Creating helpful content](https://developers.google.com/search/docs/fundamentals/creating-helpful-content) |
| Local ranking (distance/prominence) | Tidak punya kehadiran lokal Jawa Timur | GBP Bondowoso, 206 ulasan Google Maps | [Business Profile Help](https://support.google.com/business/answer/7091?hl=en) |

Bukti forensik JVTO kalah di tiga tahap pertama karena sebab struktural, bukan karena bukti itu lemah. Retrieval fan-out mengambil passage yang paling cocok dengan sub-pertanyaan. Seek Sophie menyediakan lebih banyak passage seperti itu dalam satu URL. JVTO memecah jawaban yang sama ke 3–9 URL, sehingga sinyal tersebar (lihat kanibalisasi di bawah).

Sitasi AI bias ke earned media dan merek yang dikenal model. Hash SHA-256 dan PDF di domain JVTO adalah *brand-owned content* dan tidak dihitung sebagai konsensus pihak ketiga. Knowledge Graph hanya membentuk entitas bila "open web" cukup bicara. Saat ini web terbuka bahkan menyebut fakta JVTO yang salah.

### Kerentanan Seek Sophie yang sah dimanfaatkan JVTO

Memanfaatkan kerentanan ini tidak berarti menyerang Seek Sophie di halaman JVTO. Caranya adalah menempati setiap celah dengan sinyal yang lebih patuh dan lebih bisa diverifikasi:

| Kerentanan Seek Sophie | Mekanisme Google | Gerakan JVTO yang sah |
|---|---|---|
| Rating 48k di artikel, rating host di produk, ulasan bercampur | Review snippet: item spesifik, bukan kategori; manual action atau rich result diabaikan ([review-snippet](https://developers.google.com/search/docs/appearance/structured-data/review-snippet); [sd-policies](https://developers.google.com/search/docs/appearance/structured-data/sd-policies)) | Pertahankan rating per tur dari ulasan tur itu sendiri, dihilangkan bila tidak ada. **Bersihkan dulu rating Organization JVTO** (risiko di bawah) agar JVTO sendiri tidak terkena aturan yang sama |
| Tidak ada operator lokal berlisensi; host Bali dengan klaim pengalaman kontradiktif | SQRG "Who is responsible", trust paling penting untuk YMYL ([Creating helpful content](https://developers.google.com/search/docs/fundamentals/creating-helpful-content)) | Satu blok "Who operates this trip" di setiap PDP dan pilar: badan hukum PT Java Volcano Rendezvous, NIB 1102230032918, kru bernama dengan foto, dan tautan ke `/verify-jvto` |
| Klaim sertifikat medis tanpa regulasi; ulasan publik tentang pemeriksaan informal | Reliable information system; YMYL kesehatan | Passage mandiri: pemeriksaan kesehatan **wajib untuk setiap tamu**, dasar SE.35 yang dikutip dari TIMES Indonesia, detikJatim dan Liputan6, nama dokter + STR, lokasi pemeriksaan di hotel. Tidak menyebut masa berlaku surat sehat |
| Panduan Ijen tidak diubah sejak Jan 2026; `lastmod` sitemap dicap ulang harian | Freshness system, bias recency reranker ([arXiv:2509.11353](https://arxiv.org/abs/2509.11353)) | `dateModified` dari `lastReviewed` yang jujur, terlihat di DOM, plus status PVMBG harian yang bertanggal |
| Produk tidak menautkan balik ke panduan | Link analysis | Loop pilar ↔ PDP yang kontekstual di `<main>` |
| Tidak ada Wikidata/Wikipedia | Knowledge Graph dari open web | JVTO menjadi entitas Wikidata lebih dulu (kriteria notability 2) |
| Panduan "Things to do" belum ada untuk Ijen; slot organik #1 dipegang Tripadvisor | Listicle "best-of" adalah format paling dikutip, ~21% ([arXiv:2606.20065](https://arxiv.org/abs/2606.20065)) | Halaman things-to-do berbasis pengalaman kru, bila pemilik menyetujui rute baru |
| LCP lab 12–15 s | Page experience (sinyal kecil) | Pertahankan LCP < 2,5 s dan tekan TBT |

Melaporkan markup Seek Sophie lewat formulir spam Google adalah hak setiap pengguna. Namun langkah itu bukan strategi. Dampaknya tidak bisa diprediksi, dan tidak membangun sinyal JVTO.

### Celah kepatuhan JVTO sendiri yang harus ditutup lebih dulu

Ada tiga risiko yang harus diputuskan pemilik. Ketiganya menyangkut kebijakan Google, bukan fakta konten.

**Pertama**, node Organization di setiap halaman memuat `aggregateRating 4.9/206`, yaitu rating Google Maps. GSC melaporkan "Review snippets" pada halaman destinasi dengan nama item "Java Volcano Tour Operator" ([inspeksi Ijen](https://search.google.com/search-console/inspect?resource_id=https://javavolcano-touroperator.com/&id=3NOa6RviC_gNqr1Fe-anog)). Pola ini terkena dua aturan sekaligus. Aturan self-serving menyatakan entitas yang mengontrol ulasannya sendiri pada halaman Organization/LocalBusiness tidak eligible, *termasuk lewat widget Google Business*. Aturan kedua: "Don't aggregate reviews or ratings from other websites" ([review-snippet](https://developers.google.com/search/docs/appearance/structured-data/review-snippet)).

Keputusan terkunci "rating publik Google Maps saja" tetap berlaku untuk *teks yang tampil*. Rekomendasi saya: hapus `aggregateRating` dari node Organization. Pertahankan teks tampak "4.9 / 206 Google Maps" dengan tautan, dan pertahankan `sameAs` ke CID Maps. Alasannya: JVTO tidak bisa menuduh Seek Sophie menyalahgunakan rating sambil memakai pola yang sama. Risikonya bila rekomendasi ini salah: kehilangan bintang di SERP. Kemungkinan bintang itu memang tidak sah dan bisa dicabut kapan saja.

**Kedua**, ulasan per tur bersumber dari `reviews.json`, yang disinkronkan dari Google Business Profile API ([CLAUDE.md ekosistem](file:///home/user/jvto-ekosistem/CLAUDE.md)), lalu diatribusikan ke tur lewat teks. Ini zona abu-abu terhadap aturan "ratings must be sourced directly from users" dan larangan agregasi lintas situs. Keputusan 2026-08-26 tetap berlaku. Saya merekomendasikan backlog jangka menengah: kumpulkan ulasan first-party per tur di situs JVTO (nama + komentar, sesuai rekomendasi Google Jan 2025), agar rating produk punya basis yang tidak bisa diperdebatkan.

**Ketiga**, `SpecialAnnouncement` untuk status vulkanik sudah tidak dipakai Google sejak 2025-07-31, dan FAQ rich result mati sejak 2026-05-07 ([search/updates](https://developers.google.com/search/updates)). Keduanya tetap sah sebagai semantik, tetapi bukan pengungkit SERP. Pengungkitnya adalah notice bertanggal yang terlihat, plus `dateModified` dan `citation` ke MAGMA/PVMBG.

## Target bertahap dan pengungkit yang benar-benar menggeser posisi

### Target kuantitatif

Ukuran keberhasilan utama tetap mengikuti repo: pertanyaan pembeli yang dijawab dengan fakta JVTO yang tepat, kunjungan kanal AI, dan klik organik. Repo menyatakan "Bukan peringkat kata kunci" ([handoff 2026-11-17](file:///home/user/jvto-ekosistem/state/handoff-2026-11-17.md)). Posisi head term dipakai sebagai indikator diagnostik "menggantikan Seek Sophie".

Semua target di bawah adalah usulan saya dari baseline terukur, bukan fakta. Semuanya diukur dengan jendela 90 hari yang sama dengan baseline.

| Metrik | Baseline (sumber) | Tahap 0: 0–30 hari (higiene) | Tahap 1: ≤90 hari | Tahap 2: ≤180 hari | Tahap 3: ≤12 bulan |
|---|---|---|---|---|---|
| Error JSON-LD kritis (`@id` hantu, Person ganda, rating Organization) | 3 kelas terukur | **0** | 0 | 0 | 0 |
| GA4 key event `purchase ≤ begin_checkout` | Rusak (344 > 291) | Diperbaiki; baseline konversi baru dimulai | Stabil | — | — |
| Posisi "mount ijen" / "ijen crater" | 31,8 / 31,4 | — | ≤20 | ≤12 | ≤5 (di atas Seek Sophie) |
| Posisi "mount bromo" | 43,2 | — | ≤30 | ≤18 | ≤10 |
| Posisi "tumpak sewu waterfall" | 20,4 | — | ≤12 | ≤6 | ≤3 |
| CTR pilar Ijen / Bromo / Tumpak Sewu | 0,45% / 0,46% / 1,21% | — | ≥1,0% / 1,0% / 2,0% | ≥2,0% / 2,0% / 3,0% | ≥3,5% |
| Klik non-brand klaster Ijen+Bromo+Tumpak (per 90 hari, query-attributed) | ±25 klik/7 bulan (batas bawah) | — | ≥60 | ≥150 | ≥400 |
| Sesi organik landing di 3 pilar (per 90 hari) | 24 + 15 + 15 = 54 | — | ≥120 | ≥250 | ≥600 |
| Visibilitas AI: domain sendiri di 30 prompt tetap | 0/30 | Ulang baseline (jatuh tempo ≤2026-12-18) | ≥5/30 | ≥10/30 | ≥15/30, diukur di ≥3 negara |
| Akurasi fakta entitas di ringkasan AI (tahun, kota, NIB) | Salah di 3 fakta | Profil pihak ketiga dikoreksi | 0 fakta salah di sampel ulangan | 0 | 0 |
| Sesi AI Assistant / bulan | 168 (Okt) | — | ≥220 | ≥300 | ≥450 |
| TBT homepage (lab) | 3.040 ms | — | ≤600 ms | ≤200 ms | ≤200 ms |
| LCP pilar Ijen (lab) | 3,0 s | ≤2,5 s (ganti hero) | ≤2,0 s | — | — |
| CrUX origin tersedia | Tidak ada | — | — | Terukur (bergantung trafik) | LCP/INP/CLS hijau |
| Rujukan pihak ketiga independen yang menyebut NIB/nama kru | belum dihitung | Inventaris | +3 | +8 | +15 |

Sumber baseline: [GSC](https://search.google.com/search-console?resource_id=https://javavolcano-touroperator.com/), [GA4](https://analytics.google.com/analytics/web/#/p523722555/), [web-search-baseline](https://drive.google.com/file/d/1rHvAnIhITHNDtZk_eA3VPjBBrk_cuR0X/view), [PSI](https://www.googleapis.com/pagespeedonline/v5/runPagespeed).

### Konsolidasi pilar vs klaster tanpa melanggar guardrail

Kanibalisasi terukur di GSC. "bbksda ijen" tersebar di **9 URL**. "ijen health certificate" tersebar di 3 URL: travel guide p4,0, blog p8,1, pilar p7,2. "3 days private tour in bromo and ijen from surabaya" dibagi antara `ijen-bromo-madakaripura-3d2n` (p28,3) dan `bromo-madakaripura-ijen-3d2n` (p32,7). "best time to visit mount bromo" dibagi antara best-time-to-visit (p19,8) dan pilar Bromo (p26,5).

Answer-first di travel guide dan blog tentang sertifikat kesehatan nyaris identik ([travel-guide](https://javavolcano-touroperator.com/travel-guide/ijen-health-screening); [blog](https://javavolcano-touroperator.com/blog/2026-06-11-ijen-medical-checkup-requirement)). Deduplication Google akan memilih satu wakil, dan sinyal kanonik akan terbelah.

Peran halaman yang direkomendasikan, satu rumah per fakta:

| Peran | Rute | Menjawab | Tidak menjawab (menautkan) |
|---|---|---|---|
| Pilar entitas | /destinations/ijen-crater | Apa itu Ijen, ketinggian, trail, blue fire, status hari ini, siapa operator, tur yang mencakup Ijen | Detail prosedur surat sehat → travel guide |
| Spoke regulasi | /travel-guide/ijen-health-screening | Pemeriksaan kesehatan wajib setiap tamu, dasar SE.35, dokter, alur | Fakta umum Ijen → pilar |
| Spoke penutupan | /travel-guide/rijik-monthly-closure, weather-and-closures | Jadwal penutupan, SE.1658 (pembukaan kembali), SE.2047 | — |
| Narasi lapangan | /blog/2026-06-11-* | Cerita orang pertama kru dan tamu (pengalaman, bukan definisi) | Definisi dan aturan → pilar/spoke |
| Komersial | 13 PDP | Itinerary, harga, inklusi, siapa yang bertanggung jawab | Fakta destinasi → pilar `#attraction` |

Ada tiga opsi konsolidasi untuk blog yang menduplikasi travel guide. Opsi yang direkomendasikan: **ubah sudut blog menjadi narasi lapangan, dan tambahkan tautan kontekstual ke rumah jawabannya**. Ini sejalan dengan aturan ekosistem "jangan buang bukti" dan aturan `check:single-home`.

Dua opsi lain bertabrakan dengan aturan tetap repo, jadi disajikan sebagai keputusan pemilik:

| Usulan internal | Konflik | Rekomendasi |
|---|---|---|
| 301 rijik-monthly-closure → weather-and-closures; police-escort → safety-on-tours; blog 2026-06-11 → ijen-health-screening ([Audit 4-Pilar](https://docs.google.com/document/d/1Qwfu2-TYPQI-XongXrQB0FlO_YobjxpqlynudhTJZ4E/edit)) | jvto-web: "No legacy-route deletion, no new 301s" ([CLAUDE.md](file:///home/user/jvto-web/CLAUDE.md)) | **Tolak untuk sekarang.** Pakai diferensiasi + tautan. Bila kanibalisasi tetap terukur setelah 90 hari, opsi lanjutan yang lebih lunak adalah `rel="canonical"` lintas halaman dari blog ke travel guide (sinyal kuat, tanpa menghapus rute) |
| noindex 271 permalink ulasan | Ulasan adalah bukti; aturan ekosistem melarang membuang bukti; sd-policies melarang memblokir halaman structured data dengan noindex ([sd-policies](https://developers.google.com/search/docs/appearance/structured-data/sd-policies)) | **Pertahankan index.** Masalah sebenarnya adalah yatim-piatu (160 dari 171 URL tanpa klik). Tautkan setiap permalink dari PDP dan profil kru yang dirujuknya |
| Gabung 11 profil tim ke /why-jvto#our-team | Profil kru adalah node `#person` yang dirujuk Review | **Pertahankan**; profil per orang adalah bukti "Who" yang tidak dimiliki Seek Sophie |
| Halaman baru things-to-do-in-{ijen,bromo,tumpak-sewu} | Menambah rute CMS → asersi jumlah rute CI (51 CMS) harus diperbarui; `check:single-home` | **Setujui bertahap**, mulai dari Ijen. Setiap item harus berbasis kunjungan kru (Jagir, Kalibendo, Kawah Wurung), bukan salinan pilar |
| Dua PDP 3D2N Surabaya yang mirip | Produk berbeda urutan, legitimate | Bedakan judul/lead dengan urutan rute dan alasan memilih; jangan digabung |

### Rekayasa passage dan cakupan fan-out

Kueri GSC JVTO sudah memperlihatkan bentuk fan-out yang nyata: ketinggian, otoritas BBKSDA, sertifikat kesehatan, waktu terbaik, "from Singapore", dan harga tur. Setiap pilar perlu satu passage mandiri per sub-pertanyaan. Formatnya: H2/H3 berbentuk pertanyaan, jawaban 40–60 kata yang memuat angka, sumber, dan tanggal, lalu tabel HTML biasa bila ada perbandingan.

Google menyatakan "chunking" artifisial tidak diperlukan ([AI optimization guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)). Jadi tujuannya adalah keterbacaan manusia yang kebetulan juga bisa diekstrak, bukan memecah teks demi mesin.

| Sub-kueri fan-out (Ijen) | Bukti GSC | Passage target | Fakta dan sumber |
|---|---|---|---|
| How high is Mount Ijen? | "ijen height" p7,5, 103 impr | "How high is Kawah Ijen?" | Bibir kawah 2.386 m; Paltuding 1.800 m |
| Do I need a health certificate for Ijen? | "ijen health certificate" p4,0 | Ringkas + tautan ke spoke | Wajib setiap tamu; SE.35 (media); dokter + STR |
| Is Ijen open today? | — (data void) | "Is Ijen open today?" bertanggal | Level PVMBG, `last_verified`, SE.2047 rim-only |
| When to see blue fire? | "blue fire mount ijen" #1–11 | Waktu dan jam mulai pendakian | Dari `destination-activity-profiles.json` |
| How hard is the hike? | — | Jarak ~3 km, ±90 menit naik | `route_length_m`, `route_elev_gain_m` |
| Is it safe / gas mask? | — | Gas belerang, masker, insiden | `ijen-incidents.json` (7 dilaporkan, 5 terkonfirmasi) |
| Who is a licensed Ijen operator? | "bbksda ijen" p5,3 | "Who operates this trip" | NIB, TDUP, SPRIN POLPAR, kru |
| Ijen tour from Bali / Surabaya, price | "3 days private tour…" p28 | Daftar tur kontekstual | Harga "From IDR" dari kontrak produk |

Statistik turunan korpus juga perlu dipakai, karena merupakan tuas GEO terkuat di [arXiv:2311.09735](https://arxiv.org/abs/2311.09735). Contohnya jumlah ulasan yang menyebut kru tertentu, jumlah tamu yang diperiksa dokter (bila backoffice mencatatnya), dan jumlah hari status PVMBG yang terverifikasi. Kutipan langsung kru dan tamu juga termasuk.

### Koroborasi entitas di luar situs

Karena bias earned media dan hambatan parametrik adalah temuan arxiv yang paling konsisten, pekerjaan ini berdampak lebih besar daripada markup apa pun.

| Langkah | Detail | Siapa |
|---|---|---|
| Koreksi profil pihak ketiga yang menyebut "2016", "Surabaya", NIB 0220001393513 | Cari sumbernya (direktori, OTA, agregator) dan samakan dengan SSOT: nama hukum, NIB 1102230032918, Bondowoso, foundingDate 2015 sebagai era brand. **Jangan tulis tahun inkorporasi PT** | Pemilik |
| Wikidata | Kriteria 2 "serious and publicly available references" ([Wikidata:Notability](https://www.wikidata.org/wiki/Wikidata:Notability)): instance of tour operator, country, located in Bondowoso, official website, referensi pers independen (detik, Radar Jember, Stefan Loose). **Jangan isi inception dengan tahun inkorporasi**; 2015 hanya bila bersumber sebagai era brand. Edit dengan COI berisiko dihapus bila tanpa referensi independen | Pemilik / editor independen |
| Google Business Profile | Kategori primer "Tour operator", layanan per kota penjemputan, foto kru; GBP disebut Google membantu visibilitas AI ([AI optimization guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)) | Pemilik |
| Registri resmi | OSS/AHU tidak memberi URL publik permanen ([oss.go.id](https://oss.go.id/id/panduan/6538d83a048d98beaf2c508e)) → jadikan `identifier`, bukan `sameAs`; arahkan pembaca ke [INSW Penelusuran NIB](https://www.insw.go.id/nib) | Kode |
| Earned media dan listicle independen | Liputan detik/Radar Jember/BBKSDA sudah ada; kejar listicle "best Ijen tour operators" yang asli. Google melarang "inauthentic mentions" | Pemilik |
| YouTube 3–6 menit dengan chapter | YouTube adalah sumber non-korporat paling dikutip ([arXiv:2606.20065](https://arxiv.org/abs/2606.20065)) | Pemilik |
| Reputasi teknis | Label Gridinsoft "Suspicious 35/100" dan halaman ScamAdviser ([handoff 2026-11-17](file:///home/user/jvto-ekosistem/state/handoff-2026-11-17.md)) → ajukan peninjauan dengan bukti NIB | Pemilik |
| Pencarian bermerek | Dorong "JVTO Ijen" di materi offline, WhatsApp, dan email konfirmasi; fan-out bermerek menaikkan penyebutan ke 91–100% ([arXiv:2609.23162](https://arxiv.org/abs/2609.23162)) | Pemilik |

## Spesifikasi data siap implementasi

### Registri @id kanonik

Satu entitas punya satu `@id`. Registri ini menjadi dasar asersi CI.

| Entitas | @id | Pemilik builder |
|---|---|---|
| Organisasi | `https://javavolcano-touroperator.com/#organization` | ekosistem `build-organization.mjs` |
| Founder | `/#agung-sambuko` | `entityGraph.ts` `AGUNG_ID` |
| Dokter pemeriksa | `/#dr-ahmad-irwandanu` | `entityGraph.ts` `DOCTOR_ID` |
| Kru | `/why-jvto/our-team/<slug>#person` (bukan URL polos) | `build-crew-graph.mjs` |
| Destinasi (area) | `/destinations/<slug>#destination` (**baru**) | `build-destination.mjs` (**baru**, ekosistem) |
| Atraksi utama | `/destinations/<slug>#attraction` (pertahankan) | sama |
| Tur | `/tours/<origin>/<slug>#tour` | `build-tourist-trip.mjs` |
| Hari tur | `/tours/<origin>/<slug>#day-N` | sama |
| Kredensial | `/verify-jvto#cred-<key>` | `buildVerifySchemas` |
| Organisasi eksternal | `/entity/#org-<key>` | `external-entities.json` |
| Regulasi | `/entity/#legislation-<se-key>` (**baru**) | `credentials.json` |
| Status vulkanik | `/destinations/<slug>#status-<YYYY-MM-DD>` | `buildVolcanoStatusSchemas` |

### JSON-LD pilar destinasi (Ijen)

Prinsipnya: `TouristDestination` untuk area wisata, `TouristAttraction+Volcano` untuk kawah (`@id` lama dipertahankan), ItemList tur memakai `#tour`, dan `dateModified` sama dengan tanggal yang tampak. Tidak ada `aggregateRating` di Organization. Nilai dalam `{…}` dibaca dari SSOT, jangan diketik.

```json
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": "https://javavolcano-touroperator.com/destinations/ijen-crater#webpage",
      "url": "https://javavolcano-touroperator.com/destinations/ijen-crater",
      "name": "{meta_title_override}",
      "about": { "@id": "https://javavolcano-touroperator.com/destinations/ijen-crater#destination" },
      "mainEntity": { "@id": "https://javavolcano-touroperator.com/destinations/ijen-crater#destination" },
      "publisher": { "@id": "https://javavolcano-touroperator.com/#organization" },
      "reviewedBy": { "@id": "https://javavolcano-touroperator.com/#agung-sambuko" },
      "lastReviewed": "{lastReviewed}",
      "dateModified": "{lastReviewed}",
      "breadcrumb": { "@id": "https://javavolcano-touroperator.com/destinations/ijen-crater#breadcrumb" },
      "primaryImageOfPage": { "@id": "https://javavolcano-touroperator.com/destinations/ijen-crater#hero" }
    },
    {
      "@type": "BreadcrumbList",
      "@id": "https://javavolcano-touroperator.com/destinations/ijen-crater#breadcrumb",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Destinations", "item": "https://javavolcano-touroperator.com/destinations" },
        { "@type": "ListItem", "position": 2, "name": "Kawah Ijen", "item": "https://javavolcano-touroperator.com/destinations/ijen-crater" }
      ]
    },
    {
      "@type": "TouristDestination",
      "@id": "https://javavolcano-touroperator.com/destinations/ijen-crater#destination",
      "name": "Kawah Ijen",
      "alternateName": ["Ijen Crater", "Mount Ijen"],
      "description": "{answerFirst}",
      "containedInPlace": { "@id": "https://javavolcano-touroperator.com/entity/#place-east-java" },
      "includesAttraction": [
        { "@id": "https://javavolcano-touroperator.com/destinations/ijen-crater#attraction" }
      ],
      "touristType": "{schema_json.touristType}",
      "sameAs": ["https://www.wikidata.org/wiki/Q744653", "{wikipedia_url}"],
      "subjectOf": [
        { "@id": "https://javavolcano-touroperator.com/destinations/ijen-crater#webpage" },
        { "@id": "https://javavolcano-touroperator.com/travel-guide/ijen-health-screening#webpage" }
      ]
    },
    {
      "@type": ["TouristAttraction", "Volcano"],
      "@id": "https://javavolcano-touroperator.com/destinations/ijen-crater#attraction",
      "name": "Kawah Ijen",
      "geo": { "@type": "GeoCoordinates", "latitude": -8.0635, "longitude": 114.2362, "elevation": "2386 m" },
      "additionalProperty": [
        { "@type": "PropertyValue", "name": "Crater rim elevation", "value": 2386, "unitCode": "MTR" },
        { "@type": "PropertyValue", "name": "Paltuding trailhead elevation", "value": 1800, "unitCode": "MTR" },
        { "@type": "PropertyValue", "name": "Health screening", "value": "Mandatory for every guest", "description": "Basis: BBKSDA SE.35 (media-sourced)" }
      ],
      "publicAccess": true,
      "sameAs": "https://www.wikidata.org/wiki/Q744653"
    },
    {
      "@type": "AdministrativeArea",
      "@id": "https://javavolcano-touroperator.com/entity/#place-east-java",
      "name": "East Java",
      "sameAs": "{wikidata_qid_jawa_timur}"
    },
    {
      "@type": "ItemList",
      "@id": "https://javavolcano-touroperator.com/destinations/ijen-crater#tours-including",
      "name": "Private tours that include Kawah Ijen",
      "numberOfItems": 13,
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "item": { "@id": "https://javavolcano-touroperator.com/tours/from-surabaya/ijen-2d1n#tour" } }
      ]
    },
    {
      "@type": "Report",
      "@id": "https://javavolcano-touroperator.com/destinations/ijen-crater#status-{YYYY-MM-DD}",
      "name": "Ijen volcanic status {YYYY-MM-DD}",
      "datePublished": "{updated_at}",
      "author": { "@id": "https://javavolcano-touroperator.com/entity/#org-pvmbg" },
      "isBasedOn": "{magma_report_url}",
      "about": { "@id": "https://javavolcano-touroperator.com/destinations/ijen-crater#attraction" },
      "expires": "{updated_at + 48h}"
    },
    {
      "@type": "ImageObject",
      "@id": "https://javavolcano-touroperator.com/destinations/ijen-crater#hero",
      "contentUrl": "{hero_original_photo_url}",
      "creator": { "@id": "https://javavolcano-touroperator.com/why-jvto/our-team/{crew}#person" },
      "creditText": "JVTO",
      "width": 1600, "height": 900
    }
  ]
}
```

Catatan: `SpecialAnnouncement` boleh dipertahankan untuk semantik, tetapi tidak menghasilkan fitur Google sejak 2025-07-31. `FAQPage` dipertahankan hanya bila Q&A-nya tampil, dari satu array yang sama ([search/updates](https://developers.google.com/search/updates)). Node `#place-east-java` dan `#org-pvmbg` baru boleh dipakai setelah dibuat di `external-entities.json`, dengan QID yang dicek, bukan ditebak.

### JSON-LD daftar aktivitas (things-to-do, bila disetujui)

```json
{
  "@type": "ItemList",
  "@id": "https://javavolcano-touroperator.com/travel-guide/things-to-do-in-ijen#list",
  "name": "{judul tampak}",
  "itemListOrder": "https://schema.org/ItemListOrderAscending",
  "numberOfItems": "{N}",
  "itemListElement": [
    {
      "@type": "ListItem", "position": 1,
      "item": {
        "@type": "TouristAttraction",
        "@id": "https://javavolcano-touroperator.com/travel-guide/things-to-do-in-ijen#jagir-waterfall",
        "name": "Jagir Waterfall",
        "geo": { "@type": "GeoCoordinates", "latitude": "{lat}", "longitude": "{lng}" },
        "containedInPlace": { "@id": "https://javavolcano-touroperator.com/destinations/ijen-crater#destination" },
        "description": "{passage 40–60 kata dari kunjungan kru, tampak di DOM}"
      }
    }
  ]
}
```

Setiap item yang terlihat di ItemList harus muncul di DOM dengan urutan yang sama. Destinasi pilar menautkan halaman ini, dan sebaliknya.

### JSON-LD paket tur (PDP)

```json
{
  "@type": ["TouristTrip", "Product"],
  "@id": "https://javavolcano-touroperator.com/tours/from-surabaya/ijen-2d1n#tour",
  "name": "{contract.name}",
  "sku": "{contract.sku}",
  "brand": { "@id": "https://javavolcano-touroperator.com/#organization" },
  "provider": { "@id": "https://javavolcano-touroperator.com/#organization" },
  "tripOrigin": { "@type": "Place", "name": "Surabaya" },
  "touristType": "{contract.touristType}",
  "itinerary": {
    "@type": "ItemList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "item": { "@id": "https://javavolcano-touroperator.com/tours/from-surabaya/ijen-2d1n#day-1" } }
    ]
  },
  "subTrip": [
    {
      "@type": "TouristTrip",
      "@id": "https://javavolcano-touroperator.com/tours/from-surabaya/ijen-2d1n#day-2",
      "name": "{day title tampak}",
      "partOfTrip": { "@id": "https://javavolcano-touroperator.com/tours/from-surabaya/ijen-2d1n#tour" },
      "itinerary": [
        { "@id": "https://javavolcano-touroperator.com/destinations/ijen-crater#attraction" }
      ]
    }
  ],
  "offers": { "@id": "https://javavolcano-touroperator.com/tours/from-surabaya/ijen-2d1n#aggregateOffer" },
  "review": ["{hanya ulasan yang diatribusikan ke tur ini, tampak di DOM}"],
  "aggregateRating": "{dihitung dari review[] tur ini; HILANGKAN node bila review[] kosong; tidak pernah 0}",
  "subjectOf": [{ "@id": "https://javavolcano-touroperator.com/verify-jvto#cred-tdup-license" }],
  "dateModified": "{contract.lastReviewed}"
}
```

Perubahan dibanding live ada dua. (1) Hari yang mengunjungi Ijen merujuk `#attraction` pilar, bukan `TouristAttraction` anonim. (2) Blok "Who is responsible across the journey?" harus menyebut kru bernama yang juga ada sebagai `#person`.

### JSON-LD halaman verifikasi

```json
[
  {
    "@type": ["Organization", "TravelAgency", "LocalBusiness"],
    "@id": "https://javavolcano-touroperator.com/#organization",
    "legalName": "PT Java Volcano Rendezvous",
    "name": "Java Volcano Tour Operator",
    "alternateName": "JVTO",
    "foundingDate": "2015",
    "founder": { "@id": "https://javavolcano-touroperator.com/#agung-sambuko" },
    "identifier": [
      { "@type": "PropertyValue", "propertyID": "NIB", "value": "1102230032918" },
      { "@type": "PropertyValue", "propertyID": "TDUP", "value": "1102230032918" },
      { "@type": "PropertyValue", "propertyID": "AHU", "value": "AHU-0010187.AH.01.01.TAHUN 2023" }
    ],
    "taxID": "{npwp bila publik}",
    "hasCredential": [{ "@id": "https://javavolcano-touroperator.com/verify-jvto#cred-legal-entity" }],
    "memberOf": [{ "@id": "https://javavolcano-touroperator.com/entity/#org-indecon" }],
    "sameAs": ["{Google Maps CID}", "{TripAdvisor}", "{Trustpilot}", "{Facebook}", "{Instagram}", "{Wikidata bila ada}"]
  },
  {
    "@type": "EducationalOccupationalCredential",
    "@id": "https://javavolcano-touroperator.com/verify-jvto#cred-tdup-license",
    "name": "TDUP",
    "credentialCategory": "license",
    "recognizedBy": { "@id": "https://javavolcano-touroperator.com/entity/#org-oss-indonesia" },
    "dateCreated": "{credentials.json dateIssued}",
    "about": { "@id": "https://javavolcano-touroperator.com/#organization" },
    "isBasedOn": {
      "@type": ["DigitalDocument", "MediaObject"],
      "contentUrl": "{documentUrl}",
      "encodingFormat": "application/pdf",
      "sha256": "{sha256}"
    }
  },
  {
    "@type": "Legislation",
    "@id": "https://javavolcano-touroperator.com/entity/#legislation-se-35",
    "legislationIdentifier": "SE.35/K2/BIDTEK.1/KSA/1/2024",
    "legislationPassedBy": { "@id": "https://javavolcano-touroperator.com/entity/#org-bbksda-jatim" },
    "description": "Basis of the mandatory health certificate for every Ijen visitor",
    "citation": ["{TIMES Indonesia url}", "{detikJatim url}", "{Liputan6 url}"]
  },
  {
    "@type": "Legislation",
    "@id": "https://javavolcano-touroperator.com/entity/#legislation-se-1658",
    "legislationIdentifier": "SE.1658/KSA.9/2024",
    "description": "Reopening of the Ijen crater"
  },
  {
    "@type": "GovernmentService",
    "@id": "https://javavolcano-touroperator.com/#ijen-health-certificate-regulation",
    "name": "Ijen crater entry health-certificate requirement",
    "serviceOperator": { "@id": "https://javavolcano-touroperator.com/entity/#org-bbksda-jatim" },
    "isRelatedTo": { "@id": "https://javavolcano-touroperator.com/#ijen-screening-service" }
  },
  {
    "@type": "Service",
    "@id": "https://javavolcano-touroperator.com/#ijen-screening-service",
    "name": "Ijen health screening at the hotel",
    "provider": { "@id": "https://javavolcano-touroperator.com/#dr-ahmad-irwandanu" },
    "broker": { "@id": "https://javavolcano-touroperator.com/#organization" },
    "audience": "Every Ijen guest"
  }
]
```

Aturan tipe yang perlu dicatat:

| Tipe | Pakai? | Alasan |
|---|---|---|
| `MedicalProcedure` | **Tidak** | Surat sehat adalah syarat regulasi masuk kawasan, bukan prosedur klinis; Google meminta "the most specific applicable type" yang benar-benar mewakili isi ([sd-policies](https://developers.google.com/search/docs/appearance/structured-data/sd-policies)) |
| `GovernmentService` | Hanya dengan `serviceOperator` = BBKSDA | JVTO tidak boleh tampil sebagai penyelenggara layanan pemerintah; sd-policies melarang "misrepresent… affiliation" ([sd-policies](https://developers.google.com/search/docs/appearance/structured-data/sd-policies)) |
| `MedicalBusiness` / `Service` + Physician | Ya, untuk pemeriksaan oleh dokter bernama | Mencerminkan siapa yang memeriksa |
| `Legislation` SE.35 | Ya, **tanpa** `documentUrl`/`sha256` | Keputusan `se-35-document-not-chased`; sumbernya media |
| `aggregateRating` di Organization | **Tidak** (rekomendasi, keputusan pemilik) | Aturan self-serving dan larangan agregasi lintas situs |
| `Event` untuk tur | Tidak | Hanya untuk acara bertanggal tetap yang bisa dipesan publik ([search/updates](https://developers.google.com/search/updates)) |
| `sameAs` ke OSS/AHU | Tidak | Tidak ada URL publik yang stabil; pakai `identifier` |

`hasCredential` dan `memberOf` tidak ada dalam daftar properti Organization yang dipakai Google ([organization](https://developers.google.com/search/docs/appearance/structured-data/organization)). Keduanya sah, murah, dan membantu pemahaman agen. Keduanya bukan pengungkit rich result.

### Skema SSOT operasional di jvto-ekosistem

**Answer block**, yang akan menjadi berkas baru atau field di `*.source.json` dan `destination-knowledge/*.content.json`:

```json
{
  "id": "ijen.height",
  "route": "/destinations/ijen-crater",
  "question": "How high is Kawah Ijen?",
  "answer": "40–60 words, self-contained, numbers + source in text",
  "facts": [
    { "claimRef": "destination.ijen.rim_elevation_m", "value": 2386 },
    { "claimRef": "destination.ijen.trailhead_elevation_m", "value": 1800 }
  ],
  "sources": [{ "type": "external", "entityRef": "/entity/#org-pvmbg", "url": "{url}" }],
  "fanoutTags": ["height", "altitude", "elevation"],
  "lastReviewed": "2026-07-15",
  "scope": { "answers": ["height"], "notHere": ["health-certificate → /travel-guide/ijen-health-screening"] }
}
```

**Matriks keselamatan/medis/perizinan**, satu per destinasi, di `destination-knowledge/safety-permit-matrix.json`:

```json
{
  "destination": "ijen-crater",
  "requirements": [
    {
      "key": "health-certificate",
      "appliesTo": "every-guest",
      "conditional": false,
      "legalBasis": "credentials.bbksda-se-35",
      "evidenceStatus": "media_sourced",
      "validityWindow": null,
      "performedBy": "people.medicalPartner",
      "where": "guest hotel, evening before"
    },
    { "key": "crater-access", "legalBasis": "credentials.bbksda-se-2047", "value": "rim-only" },
    { "key": "crater-reopening", "legalBasis": "credentials.bbksda-se-1658" }
  ],
  "lastReviewed": "{date}"
}
```

`validityWindow` dikunci `null` oleh test, karena tidak ada sumber yang menyatakannya. `conditional: false` dikunci untuk Ijen. Satu-satunya pengecualian yang sah tetap `4-operations-core/trip-readiness/readiness-signals.json`.

**Relasi bukti kru** memperluas `people.json` yang sudah ada:

```json
{
  "personId": "/why-jvto/our-team/gufron#person",
  "published": true,
  "jobTitle": "{satu nilai kanonik}",
  "credentials": [{ "slot": "ktaIssuedDate", "value": null }, { "slot": "training", "value": "BBKSDA SAR+PPGD May 2024", "sourceRef": "{doc}" }],
  "reviewRefs": ["{review id}"],
  "toursLed": ["{product-contract id}"],
  "mediaCredits": ["{image id}"]
}
```

Kru unpublished tidak pernah masuk render, feed, atau JSON-LD (G2). Slot yang bernilai null tidak dirender (G3), tetapi tetap ada sebagai slot terbuka untuk dokumen yang belum ada.

**Kesegaran data dinamis.** Status vulkanik saat ini dihasilkan di jvto-web. Kontrak datanya: `updated_at`, `last_verified`, `alert_level` (PVMBG), `tours_operating` (terpisah dari level), `source_url` (MAGMA), `expires = updated_at + 48h`, dan `staleAfterHours: 48`. Bila sudah melewati `expires`, halaman menampilkan "status belum terverifikasi hari ini", bukan status lama. Teks status harus dirujuk ke matriks `crater-access` agar tidak lagi bertentangan dengan SE.2047.

Untuk `dateModified` halaman, gunakan `max(lastReviewed sumber, tanggal perubahan fakta)`. Nilai ini juga dipakai untuk `lastmod` sitemap. Jangan memakai waktu request. Tanggal status harian tidak boleh mengangkat `dateModified` halaman, karena itu sama dengan menyesatkan sinyal freshness.

### Aturan CI paritas DOM ↔ markup

| Aturan | Asersi | Tempat |
|---|---|---|
| R1 Resolusi @id | Setiap `{"@id": …}` yang dirujuk terdefinisi di graf yang sama atau ada di registri @id kanonik; URL polos untuk Trip/Person ditolak | test baru ekosistem + `validate schema` jvto-web |
| R2 Rating | `aggregateRating` hanya pada node Product/TouristTrip; `reviewCount ≥ 1`, `ratingValue > 0`, sama dengan rata-rata `review[]` node itu dan angka yang tampak; tidak ada di Organization (setelah keputusan pemilik) | `verify-live-parity.mjs` (diperluas) |
| R3 Teks | Setiap `FAQPage.acceptedAnswer.text`, `Offer.price`, nama tur, judul hari, `answerFirst`, nama Person harus muncul di DOM tanpa `<script>`/`<style>` | `verify-live-parity.mjs` |
| R4 Tanggal | `dateModified` JSON-LD = `<time datetime>` yang tampak = `lastmod` sitemap | test baru |
| R5 Bahasa YMYL | Regex melarang "when required", "where applicable", "if thresholds apply" untuk Ijen, dan melarang angka masa berlaku untuk surat sehat | test ekosistem yang ada diperluas |
| R6 Fakta terkunci | Tidak ada tahun di slot inkorporasi; `legal_incorporation_year` null; SE.35 ≠ SE.1658 | `trust-claims-integrity.test.mjs` |
| R7 Tipe | `TouristDestination` wajib di grup `destinations/detail`; `MedicalProcedure` dilarang | `schema-route-groups.json` |
| R8 Satu nama | `name` destinasi = H1 kanonik; varian lain hanya di `alternateName` | test baru |
| R9 Kesegaran status | `expires` ≥ sekarang, atau halaman menampilkan banner basi | `verify:live` |

Semua test baru harus ditambahkan manual ke rantai `&&` di `package.json`. Memindahkan schema destinasi ke ekosistem akan mendaftarkan 5 rute ke `route-output-index.json`. Itu mengubah asersi jumlah rute di `deploy-vps.yml`, dan perubahan workflow deploy adalah gerbang keputusan pemilik ([CLAUDE.md ekosistem](file:///home/user/jvto-ekosistem/CLAUDE.md)).

### Keputusan pemilik yang dibutuhkan

| # | Keputusan | Rekomendasi | Risiko bila rekomendasi salah |
|---|---|---|---|
| 1 | Hapus `aggregateRating` Google Maps dari node Organization (teks tampak tetap) | Setuju | Bintang SERP hilang, padahal bintang itu kemungkinan memang tidak eligible |
| 2 | 301 usulan Audit 4-Pilar | Tolak untuk sekarang; diferensiasi + tautan, evaluasi lagi setelah 90 hari | Kanibalisasi bertahan lebih lama |
| 3 | noindex permalink ulasan | Tolak; perbaiki internal linking | Crawl budget sedikit terbuang |
| 4 | Pindahkan schema destinasi ke ekosistem (route count berubah) | Setuju, satu commit dan satu deploy, tidak berdekatan dengan deploy jvto-web | Deploy merah sampai angka asersi diperbarui |
| 5 | Rute things-to-do baru | Setuju, mulai dari Ijen | Duplikasi dengan pilar bila tidak berbasis kunjungan kru |
| 6 | Ulasan first-party per tur di situs | Backlog menengah | Ketergantungan berlanjut pada ulasan Google yang diatribusikan |
| 7 | Wikidata `inception` | Kosongkan, atau isi 2015 hanya dengan sumber era brand | Item ditandai COI |
| 8 | ID crew URL polos di `/verify-jvto` (dulu sengaja demi wording) | Ganti ke `#person`, wording tetap | Tidak ada; teks tampak tidak berubah |

Semua commit dan push ke `main` atau `live` tetap butuh persetujuan pemilik per kali. Satu commit ekosistem memicu deploy penuh ditambah revalidasi seluruh rute.

## Conclusion

Persaingan dengan Seek Sophie tidak dimenangkan di dimensi yang paling terlihat, yaitu jumlah halaman, rating puluhan ribu, atau panjang panduan. Pemenangnya akan ditentukan di persimpangan dua mekanisme yang sering dipisahkan. Retrieval sub-query fan-out menghargai passage yang menjawab pertanyaan spesifik. Bias earned media menghargai entitas yang dikonfirmasi sumber di luar domainnya. JVTO punya bahan yang lebih kuat untuk keduanya, dalam bentuk regulasi yang dikutip, dokter bernama, kru berfoto, dan status PVMBG harian. Saat ini bahan itu masih diikat ke dalam domain sendiri dan dipecah ke terlalu banyak URL.

Temuan paling tidak nyaman dari audit ini adalah bahwa celah kepatuhan yang paling mudah dieksploitasi dari Seek Sophie, yaitu rating yang bukan tentang item halaman, juga ada dalam versi kecil di JVTO. Membereskannya lebih dulu bukan soal kehati-hatian. Itulah yang membuat keunggulan trust JVTO bisa dipertahankan ketika Google menegakkan kebijakannya.

Urutan yang paling murah dan paling berdampak dimulai dari perbaikan `@id`, kejujuran `dateModified`, dan rating Organization dalam 30 hari. Setelah itu menyusul diferensiasi spoke, koreksi profil pihak ketiga, dan Wikidata dalam 90 hari. Rute things-to-do dan video menyusul sesudahnya. Pengukur keberhasilannya adalah ulangan baseline 30 prompt multi-negara, bukan sekadar posisi kata kunci. Ulangan itu sudah jatuh tempo sebelum 2026-12-18.
