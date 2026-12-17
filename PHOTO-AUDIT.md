# Evaluasi Use a photo

Evaluasi ahli mengikuti [10 heuristik Jakob Nielsen](https://www.nngroup.com/articles/ten-usability-heuristics/). Alur awal ditelusuri dari tombol beranda, editor, dan menu hingga impor serta Undo. Pada simulasi Chrome selebar 390 px, pemilih file terbuka sebelum panduan muncul. Foto uji berisi enam karakter. Setelah tiga kapital diberi label, tombol “Use 3 letters” aktif tanpa penjelasan bahwa tiga huruf kecil masih diperlukan. Ini evaluasi antarmuka dan fungsi, bukan studi pengguna.

| Heuristik | Prioritas | Temuan awal | Keputusan desain |
| --- | --- | --- | --- |
| 1. Status sistem | Tinggi | Tidak ada tanda pemrosesan. Jumlah kotak belum menjelaskan kesiapan font. | Tampilkan tahap, status pemindaian, jumlah pilihan dan kekurangan berdasarkan draft. |
| 2. Bahasa pengguna | Tinggi | Istilah boxes dan sensitivitas tidak menjelaskan tugas. | Contoh H O A n o a, keterangan kapital dan huruf kecil, serta kontrol untuk tinta lebih tipis atau lebih gelap. |
| 3. Kendali pengguna | Tinggi | Mengganti foto perlu keluar dan membuka ulang dialog. | Ganti foto dari pemeriksaan, pertahankan hasil ketika pemilihan dibatalkan, batalkan impor dengan satu Undo. |
| 4. Konsistensi | Sedang | Beberapa pintu masuk langsung memicu pemilih file. Konfirmasi penggantian memakai dialog browser terpisah. | Satukan semua pintu masuk dan tampilkan konfirmasi di panel yang sama. |
| 5. Pencegahan kesalahan | Tinggi | Label berdasarkan urutan bisa bergeser saat deteksi diubah. Sampel lama dapat tertimpa. | Cocokkan label dengan potongan yang sama, tandai duplikat dan minta persetujuan eksplisit untuk penggantian. |
| 6. Pengenalan | Tinggi | Label kecil di foto memaksa pengguna mengingat urutan dan kode garis bawah. | Letakkan input tepat di bawah potongan huruf. Kotak kosong dilewati. |
| 7. Efisiensi | Sedang | Pemberian label manual berulang dan navigasi terbatas. | Sediakan pengisian urutan contoh, dukungan lembar cetak, penempelan teks dan perpindahan keyboard. |
| 8. Minimalisme | Sedang | Pengaturan scan bersaing dengan tugas utama. | Pisahkan persiapan dan pemeriksaan. Sembunyikan penyesuaian hingga diperlukan. |
| 9. Pemulihan | Tinggi | Kesalahan file cepat hilang dan deteksi kosong kurang memberi arahan. | Tampilkan kesalahan dekat tindakan, sediakan penyesuaian atau ganti foto, tetap pertahankan draft. |
| 10. Bantuan | Tinggi | Panduan pengambilan foto terlambat. | Tampilkan contoh jarak, pencahayaan, jumlah minimum dan tautan lembar cetak sebelum memilih file. |

Prioritas tinggi berarti pengguna dapat terhenti, salah memasangkan huruf, atau kehilangan pekerjaan. Prioritas sedang berarti pengguna perlu mencari kontrol atau mengulang langkah.

## Verifikasi

Pengujian Chrome menggunakan gambar sintetis di ukuran 320 × 568, 390 × 844 dan 1360 × 844. Pemeriksaan meliputi file rusak, kertas kosong, enam karakter, label ganda, pengisian cepat dan pembatalannya, penyesuaian tinta, tempel label, drag-and-drop, konfirmasi penimpaan, Undo, impor bertahap dari dua foto, navigasi Escape, dan pembuatan pratinjau font. Tombol kamera diuji dengan file simulasi. Kualitas pemotretan kamera fisik dan akurasi pada beragam tulisan tangan belum diukur.

Deteksi memisahkan bentuk tinta. Pengguna menentukan identitas huruf. Huruf yang bersentuhan dapat terbaca sebagai satu bentuk. Untuk kasus itu, pilih foto dengan spasi lebih lebar atau tambahkan sampel secara manual di editor.

## Pengenalan otomatis

Browser memuat ocr.bin saat menemukan tinta. Model dilatih dengan EMNIST ByClass melalui tools/train_ocr.py. Pengenalan berlaku untuk huruf Latin dan angka yang ditulis terpisah. Setiap hasil bisa dikoreksi sebelum pengguna memilih Generate font. Check menandai prediksi yang berdekatan atau bentuk bulat yang sulit dibedakan dari angka nol. Jika model gagal dimuat, pengguna tetap dapat mengisi label sendiri.

Uji Chrome pada lebar 320, 390 dan 1360 piksel mencakup contoh tulisan tangan dari dialog, urutan ABCxyz, foto kosong, tiga huruf kapital, penggantian foto, dan pembuatan pratinjau dari enam sampel.
