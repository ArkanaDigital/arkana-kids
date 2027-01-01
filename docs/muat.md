# Bilah muat

Saat aplikasi atau satu kegiatan sedang diunduh, helikopter Kila terbang di atas bilah menuju pulau kecil. Anak yang belum bisa membaca pun tahu harus menunggu.

- Bilah maju hanya ketika satu berkas yang ditunggu selesai diunduh (`PerformanceObserver`). Tidak ada gerak pura-pura dan tidak ada angka persen. Yang terus bergerak hanya ayunan helikopternya.
- Bilah baru tampil setelah 0,3 detik, jadi layar yang cepat terbuka tidak berkedip.
- Satu penantian memakai satu bilah. Kalau layarnya berganti di tengah jalan, helikopter melanjutkan dari tempatnya.
- Di IPA dan bengkel, tombolnya tampil dulu dan sudah bisa dipakai. Bilahnya pindah ke tempat meja 3D sampai mejanya tampil. Kalau mejanya gagal diunduh, bilahnya hilang dan gambar datar dipakai.
- Di petualangan, 70% pertama mengikuti berkas. Sisanya mengikuti tahap penyusunan dunia.

| Berkas | Isi |
| --- | --- |
| [muat.mjs](../web/muat.mjs) | `muatkan(akar)` mulai menunggu, `tunggu(teks)` layar tunggunya, `akarRute(alamat)` titik masuk tiap alamat, `akarMeja(pelajaran)` meja 3D yang menyusul |
| [muat-daftar.mjs](../web/muat-daftar.mjs) | Graf impor dan bobot tiap berkas. Ditulis oleh `node src/paket.mjs`, bersama daftar `modulepreload` di `index.html` |
| [qa/muat.mjs](../qa/muat.mjs) | Uji browser di jaringan lambat |

Karena daftarnya diketahui, semua modul satu kegiatan diminta sekaligus. Jalankan `node src/paket.mjs` setiap kali impor berubah; `tests/muat.test.mjs` gagal kalau daftarnya tertinggal.

Menyimpan aplikasi untuk dipakai tanpa internet berjalan di belakang layar dan tidak menahan anak, jadi tidak memakai bilah ini.
