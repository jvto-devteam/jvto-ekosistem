# T37: ImageObject tanpa lima bidang lisensi (diukur 2026-12-08, render lokal cabang PR-E)

Lima bidang: creator, creditText, copyrightNotice, license, acquireLicensePage.
`acquireLicensePage` kini `https://javavolcano-touroperator.com/policy/image-license` di semua node JVTO (0 file masih menunjuk `/contact`).

| Jumlah | Jenis | Halaman | Kenapa tidak diberi lisensi JVTO |
|---|---|---|---|
| 515 | ImageObject total di 339 berkas json-ld | semua | - |
| 433 | lengkap lima bidang | foto lapangan, potret kru, foto trip, hero PDP JVTO | - |
| 50 | `logo` Organization/pihak lain | hampir semua halaman | logo bukan foto yang bisa dilisensikan; dikecualikan GATE-IMG |
| 5 + 5 + 5 | kartu KTA HPWKI (Anjas, Gufron, Kiki, Rendi, Taufik) | profil kru, `/verify-jvto/police-safety`, `home` subjectOf | dokumen terbitan HPWKI, bukan foto JVTO |
| 3 + 3 | tangkapan layar pers (Detik, Radar Jember/Jawapos, BBKSDA pelatihan) | `/verify-jvto/press-recognition`, `home` | karya penerbit |
| 2 + 2 | halaman Stefan Loose | `/verify-jvto/history-artifacts`, `home` | karya penerbit buku |
| 1 + 1 | SIP dr. Ahmad Irwandanu | `/verify-jvto/police-safety`, `home` | dokumen dinas kesehatan |
| 1 + 1 + 1 | syarat tiket BBKSDA (tangkapan layar) | `/travel-guide/ijen-health-screening`, `/verify-jvto/police-safety`, `home` | karya BBKSDA |
| 2 | SPRIN POLPAR, persetujuan HPWKI (pratinjau) | `/blog/why-not-unlicensed-ijen-operator` | dokumen instansi |

Kesimpulan: tidak ada foto milik JVTO yang masih kurang bidang; sisa 82 node adalah logo atau dokumen pihak ketiga, dan memberinya `license` JVTO akan menjadi klaim palsu. `policy`, `markets__singapore` (disebut TECH_SPEC) kini hanya memuat `logo`; `travel-guide__rijik-monthly-closure` dihapus di T07.
