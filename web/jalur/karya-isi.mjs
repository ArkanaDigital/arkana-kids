// Judul dan kartu game Ruang & Bentuk (R, bagian dari Matematika). Soalnya di karya-soal-*.mjs, panggungnya di karya/.
// [judul, yang dipelajari, pesan di Tanda, pertanyaan, untuk pendamping]
const isi={
R0:['Lubang Bentuk','Memutar benda supaya pas di lubangnya, menemukan yang menggelinding, lalu menjajarkan benda menjadi grafik.',
  'Lingkaran, persegi, dan segitiga punya tepi yang berbeda. Kamu bisa membedakannya dengan melihat dan meraba.','Benda apa di dekatmu yang bisa menggelinding?',
  'Kumpulkan enam benda dari dapur. Anak menebak mana yang menggelinding, lalu mencobanya di atas talenan yang dimiringkan. Jajarkan hasilnya dalam dua baris.'],
R1:['Kota Balok Ajaib','Mengenal kubus, balok, tabung, kerucut, dan bola, lalu membangun sesuai contoh dan membuat piktogram.',
  'Gedung, menara, dan gerbang tersusun dari bentuk yang sederhana.','Bentuk apa saja yang kamu lihat di rumahmu?',
  'Cari satu kubus, satu balok, dan satu tabung di rumah. Kardus dan kaleng bekas bisa disusun menjadi menara. Mintalah anak menyebut nama bentuknya saat menyusun.'],
R2:['Taman Cermin','Melengkapi pola cermin, menghitung sisi dan sudut, lalu membaca diagram batang.',
  'Pada pola cermin, tiap petak punya pasangan yang jaraknya sama dari garis cermin.','Di mana kamu pernah melihat sesuatu yang kiri dan kanannya sama?',
  'Lipat kertas menjadi dua, gunting dari tepi lipatannya, lalu buka. Garis lipatnya adalah garis cermin. Minta anak menebak bentuknya sebelum dibuka.'],
R3:['Gerbang Putar','Memutar robot seperempat dan setengah putaran, menuntunnya lewat labirin, lalu membaca diagram batang berskala.',
  'Seperempat putaran adalah sudut siku-siku. Empat kali seperempat kembali ke arah semula.','Berapa kali kamu berbelok dari kamarmu ke dapur?',
  'Berdirilah bersama anak. Satu orang memberi perintah, maju tiga langkah, putar seperempat ke kanan. Cari sudut siku-siku pada buku dan pintu.'],
R4:['Pabrik Kotak','Melipat jaring-jaring menjadi kubus, membangun dari tampak depan, atas, dan samping, lalu membaca diagram garis.',
  'Kotak yang sama bisa terlihat berbeda dari depan, atas, dan samping.','Kalau kardus susu dibuka, seperti apa bentuk datarnya?',
  'Buka satu kardus bekas di lipatannya dan ratakan. Hitung sisinya, lalu lipat kembali. Anak boleh menggambar jaring-jaring lain dan mencobanya dengan kertas.'],
R5:['Menara Sinar','Mengukur sudut dengan busur derajat, mencari sudut pada garis lurus dan segitiga, lalu menimbang peluang.',
  'Sudut pada garis lurus berjumlah seratus delapan puluh derajat. Ketiga sudut segitiga juga sama.','Kejadian apa besok yang pasti, dan apa yang baru mungkin?',
  'Gunting segitiga dari kertas, sobek ketiga sudutnya, lalu rapatkan. Ketiganya membentuk garis lurus. Untuk peluang, pakai kancing warna di dalam kantong, tanpa taruhan.'],
R6:['Peta Empat Penjuru','Membaca koordinat empat kuadran, menggeser dan mencerminkan pulau, lalu membaca diagram lingkaran dan peluang.',
  'Dua angka cukup untuk menunjukkan satu tempat di peta.','Bagaimana caramu menjelaskan letak rumahmu kepada teman?',
  'Gambar sumbu di kertas berpetak dan main tebak letak. Sebutkan angka mendatar dulu, lalu angka tegak. Coba juga dengan bilangan negatif.']
}
export const karya=Object.fromEntries(Object.entries(isi).map(([id,[title,goal,pesan,tanya,home]])=>[id,{title,goal,pesan,tanya,home}]))
export const jenisKarya={R:'Ruang & Bentuk'}
