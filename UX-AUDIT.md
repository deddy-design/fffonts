# Audit UX FFFonts

Evaluasi ini menggunakan [10 heuristik Jakob Nielsen dari Nielsen Norman Group](https://www.nngroup.com/articles/ten-usability-heuristics/). Saya menelusuri antarmuka dan kode FFFonts, lalu menguji alur utama di Chrome lokal dengan data sementara. Temuan ini berasal dari evaluasi ahli dan pengujian fungsi. Belum ada studi dengan pengguna atau pengukuran tingkat keberhasilan tugas di produksi.

## Prioritas

Risiko terbesar muncul ketika pengguna kembali ke font yang sudah disimpan. Draft dapat berisi perubahan lebih baru, sementara daftar progres tetap terlihat selesai. Pengguna juga bisa memulai versi font lain dan tanpa sengaja mengubah pengaturan draft aktif. Perbaikan memisahkan status draft dari salinan tersimpan dan menyediakan jalan kembali sebelum penggantian.

Prioritas **tinggi** berarti pekerjaan bisa hilang, pengguna bisa mengunduh versi lama, atau suatu langkah utama terhambat. Prioritas **sedang** berarti pengguna harus mencari kontrol, mengulang pekerjaan, atau menebak hasil tindakan. Prioritas **rendah** berarti ada gangguan keterbacaan atau konsistensi dengan dampak terbatas. Prioritas ini merupakan penilaian desain untuk FFFonts.

## Temuan dan perubahan

| Heuristik | Prioritas | Masalah yang terlihat | Perubahan yang diterapkan |
| --- | --- | --- | --- |
| 1. Visibilitas status sistem | Tinggi | Progres penyimpanan tetap selesai setelah revisi. Persentase pembuatan font bergerak menurut waktu. | Bandingkan huruf, nama, dan gaya draft dengan versi tersimpan. Tampilkan Update saat berbeda, indikator proses tanpa persentase rekaan, jumlah bobot yang siap, dan nama file ketika unduhan dimulai. |
| 2. Kesesuaian dengan bahasa pengguna | Sedang | Label Latin tidak menjelaskan sambungan. Panel Style menyebut font tetap walaupun bisa dikustomisasi. | Gunakan Casual, Semi-joined, dan Joined. Tawarkan Customize a copy langsung dari Style dan jelaskan efeknya pada font asli. |
| 3. Kendali dan kebebasan | Tinggi | Membuka ulang font dapat memuat salinan lama. Membatalkan satu impor foto memerlukan Undo untuk tiap huruf. | Lanjutkan draft saat memilih font yang sama. Tambahkan Cancel pada pemilih huruf. Pulihkan seluruh impor dan susunan kotak huruf dalam satu Undo. |
| 4. Konsistensi | Sedang | Tombol ponsel selalu bertuliskan Style, termasuk saat membuka panduan. Enter bisa mengaktifkan kembali dialog Save. | Label panel mengikuti mode Guide, Editor, atau Style. Samakan istilah Download dan tangani Enter sekali pada Save dan Rename. |
| 5. Pencegahan kesalahan | Tinggi | Memulai font serupa bisa memakai sampel draft lama. Nama kosong atau sama membuat hasil sulit dibedakan. | Konfirmasi sebelum mengganti draft. Mulai dengan sampel bersih. Validasi nama saat menyimpan dan mengganti nama, serta cegah pengiriman ganda saat menyimpan atau menghapus. |
| 6. Pengenalan alih-alih mengingat | Sedang | Pengguna harus mengetik ulang teks uji dan menggulir jauh untuk melihat hasil perubahan di ponsel. | Teruskan teks Test ke Customize sampai contoh kustom diedit sendiri. Pertahankan pratinjau saat menggulir kontrol pada layar yang cukup tinggi dan letakkan ringkasan pengukuran dekat grid Glyphs. |
| 7. Fleksibilitas dan efisiensi | Sedang | Navigasi keyboard melewati ratusan karakter. Fokus hilang setelah pilihan dalam panel dirender ulang. | Satu titik Tab untuk grid huruf, panah untuk berpindah, Home dan End untuk batas. Tambahkan navigasi keyboard pada tab dan menu, jaga fokus, serta lewati animasi pembuatan jika pratinjau sudah siap. |
| 8. Desain minimal dan terbaca | Sedang | Label putih di atas oranye serta huruf panduan kecil sulit dibaca. Dua kotak huruf dapat terlihat sama aktifnya. | Pertahankan warna oranye, gunakan teks gelap pada kontrol utama, perjelas huruf panduan, bedakan pilihan aktif, dan ringkas informasi Glyphs di layar kecil. |
| 9. Pemulihan dari kesalahan | Tinggi | Penghapusan dapat terlihat berhasil saat penyimpanan gagal. Satu bobot gagal memaksa pengguna membuka ulang halaman. | Pertahankan font dan dialog saat penghapusan gagal. Sediakan percobaan ulang untuk detail dan bobot. Bobot yang berhasil tetap bisa diunduh. |
| 10. Bantuan dan dokumentasi | Sedang | Panduan lebih banyak membahas istilah teknis dibanding langkah kerja. | Jelaskan enam sampel awal, sambungan huruf, pintasan, penyimpanan di browser, pembaruan, dan perbedaan unduhan OTF dan ZIP. |

## Pemeriksaan yang dapat diulang

Gunakan profil browser uji dan buka [FFFonts lokal](http://127.0.0.1:8047/).

1. **Pembuatan dan penyimpanan.** Gambar H, O, A, n, o, a. Buat pratinjau, hapus semua lalu Undo. Simpan dengan Enter, edit nama draft, dan muat ulang. Keenam sampel harus kembali, Update harus tersedia, dan perubahan tidak boleh menimpa versi tersimpan sebelum konfirmasi.
2. **Perlindungan draft.** Saat draft berisi huruf, buka font siap pakai lalu pilih Start a similar font. Batalkan. Nama dan huruf sebelumnya harus tetap ada.
3. **Foto.** Impor gambar enam huruf terpisah. Label berulang harus memberi petunjuk koreksi. Impor label yang benar lalu gunakan Undo satu kali. Periksa jumlah sampel dan kotak huruf.
4. **Navigasi.** Telusuri 12 bagian detail dari Test sampai License. Periksa penanda aktif di lebar 320, 390, dan 1200 piksel. Ubah teks uji lalu buka Customize. Pastikan perubahan pada contoh kustom tidak tertimpa saat Test diedit kembali.
5. **Keyboard.** Buka dan tutup menu dengan Escape. Di Glyphs gunakan panah, Home, dan End. Tab harus bisa meninggalkan grid tanpa melewati setiap karakter. Tutup detail dan periksa fokus kembali ke pemicu.
6. **Kesalahan.** Di profil terisolasi, simulasikan kegagalan tulis penyimpanan saat menghapus dan kegagalan satu bobot saat membangun font. Coba ulang. Font harus tetap terlihat setelah gagal hapus. ZIP harus tersedia setelah enam bobot siap.
7. **Media dan ekspor.** Periksa galeri dengan 12 foto, lalu saat satu, dua, dan seluruh gambar gagal dimuat. Periksa juga unduhan OTF reguler, OTF kustom, ZIP keluarga, lembar huruf, dan PDF panduan.

## Batas pengujian

Pengujian menggunakan Chromium lokal dengan emulasi sentuh, mode terang dan gelap, serta sejumlah skenario dengan pengurangan gerak. Belum ada verifikasi di Safari, Firefox, perangkat fisik, atau dengan pembaca layar. Pembentukan PDF masih membutuhkan akses ke pustaka jsPDF melalui CDN. Penyimpanan lokal bergantung pada browser dan perangkat. Pengujian tidak mencakup sinkronisasi akun atau situs produksi.
