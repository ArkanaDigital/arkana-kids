// Tauhid: tiap jenjang satu tema dengan satu game (A), satu kisah nabi (N) dan satu kisah sahabat (H), ditambah satu game Ibadah & Akidah (I).
// Di sini hanya judul dan isi kartu. Naskahnya di tauhid-naskah.mjs, dalilnya di tauhid-sumber.mjs.
import {ibadahIsi} from './ibadah-isi.mjs'

export const jenisTauhid={A:'Game Tauhid',N:'Kisah para nabi',H:'Kisah para sahabat',I:'Ibadah & akidah'}
export const temaTauhid=[
  ['Semua nikmat dari Allah','Allah menurunkan hujan, menumbuhkan tanaman dan memberi kita makan.'],
  ['Allah yang menciptakan','Allah satu-satunya Pencipta. Karena itu hanya Allah yang kita sembah.'],
  ['Bersyukur kepada Allah','Nikmat Allah tidak bisa dihitung. Kita mensyukurinya dengan hati, ucapan dan perbuatan.'],
  ['Berdoa hanya kepada Allah','Doa adalah ibadah. Kita memintanya langsung kepada Allah.'],
  ['Mengenal nama dan sifat Allah','Kita mengenal Allah dari Al-Qur’an dan Sunnah, tanpa menyerupakan-Nya dengan makhluk.'],
  ['Ikhlas karena Allah','Kebaikan dikerjakan karena Allah, juga saat tidak ada orang yang melihat.'],
  ['Bertawakal kepada Allah','Kita berusaha sebaik mungkin, lalu menyerahkan hasilnya kepada Allah.']
]
// [judul, pesan, pertanyaan, untuk pendamping]
const isi={
A0:['Hujan yang Ditunggu','Allah yang menurunkan hujan dan menumbuhkan tanaman. Kita menanam, berdoa, lalu bersyukur.','Nikmat apa yang kamu dapat dari Allah hari ini?',
  'Tanam satu biji di gelas bekas. Saat menyiram, sebutkan bahwa Allah yang menumbuhkannya. Ketika hujan turun, bacakan doa singkat dari Nabi ﷺ: Allahumma shayyiban nafi‘an.'],
N0:['Kapal Besar Nabi Nuh','Nabi Nuh taat walaupun diejek. Allah yang menjaga kapalnya di tengah ombak.','Kapan kamu mengucapkan bismillah hari ini?',
  'Ajak anak mengucapkan bismillah sebelum naik kendaraan. Kisah ini diambil dari Al-Qur’an: Hud 36–44, Al-Qamar 9–15 dan Nuh 5–7. Bagian tentang putra Nabi Nuh sengaja tidak diceritakan untuk usia ini.'],
H0:['Wahai Anak, Sebutlah Nama Allah','Rasulullah ﷺ mengajari anak kecil menyebut nama Allah, makan dengan tangan kanan, dan mengambil yang dekat.','Apa yang kamu ucapkan sebelum makan?',
  'Praktikkan di meja makan. Kalau anak lupa di awal, Nabi ﷺ mengajarkan: Bismillahi fi awwalihi wa akhirihi. Sesudah makan, ucapkan Alhamdulillah.'],
A1:['Siapa yang Menciptakan?','Tukang merakit dari bahan yang sudah ada. Allah menciptakan segala sesuatu, maka hanya Allah yang kita sembah.','Ambil satu benda di dekatmu. Dari mana bahannya?',
  'Telusuri satu benda sampai ke asalnya, misalnya kaus, kapas, tanaman, lalu Allah yang menciptakannya. Tegaskan bahwa buatan manusia pun terjadi dengan izin dan ciptaan Allah.'],
N1:['Bintang, Bulan, dan Matahari','Yang terbit lalu terbenam bukan Tuhan. Kita menyembah Allah yang menciptakan semuanya.','Kalau melihat bulan yang indah, apa yang kamu ingat?',
  'Dalam Al-An‘am 76–78 ada ucapan “Inilah Tuhanku”. Para ulama seperti Ibnu Katsir menjelaskan bahwa Nabi Ibrahim sedang berdialog untuk membuktikan kesalahan kaumnya. Ia tidak pernah ragu kepada Allah.'],
H1:['Ahad, Ahad','Bilal tetap berkata Ahad, Allah Maha Esa, walaupun disakiti. Yakin kepada Allah membuat hati kuat.','Apa arti kata Ahad?',
  'Baca surah Al-Ikhlas bersama. Penderitaan Bilal diceritakan singkat supaya tidak menakutkan. Bicarakan bahwa tidak seorang pun boleh menyakiti atau merendahkan orang lain.'],
A2:['Stoples Nikmat','Nikmat Allah terlalu banyak untuk dihitung. Bersyukur itu dengan hati, ucapan dan perbuatan.','Nikmat mana yang ingin kamu pakai untuk menolong orang lain?',
  'Buat stoples nikmat di rumah. Setiap malam, masukkan satu catatan. Bersyukur dilakukan dengan mengakui dalam hati bahwa nikmat itu dari Allah, memuji-Nya, dan memakainya untuk ketaatan.'],
N2:['Allah Tidak Menyia-nyiakan Kami','Hajar yakin kepada Allah, lalu terus berusaha. Allah memancarkan air Zamzam.','Apa yang kamu lakukan ketika sesuatu terasa sulit?',
  'Kisah ini dari hadis panjang Ibnu Abbas dalam Sahih Al-Bukhari 3364. Tekankan urutannya: yakin, berusaha, lalu Allah menolong dengan cara yang tidak disangka.'],
H2:['Sumur untuk Semua','Utsman membeli sumur dengan hartanya, lalu semua orang boleh minum. Ia mengharap balasan dari Allah.','Apa milikmu yang bisa dipakai bersama?',
  'Pilih satu barang untuk dibagi atau dipinjamkan minggu ini. Berbagi adalah syukur dengan perbuatan. Jangan tuntut anak bercerita kepada orang lain tentang sedekahnya.'],
A3:['Minta Tolong ke Siapa?','Teman boleh membantu yang ia mampu. Doa hanya untuk Allah. Benda tidak bisa menolong.','Apa yang ingin kamu minta kepada Allah malam ini?',
  'Bedakan dua hal. Meminta bantuan kepada orang yang hidup, hadir dan mampu itu boleh. Berdoa hanya kepada Allah, tanpa meminta kepada orang yang sudah wafat, kuburan, jin, jimat atau benda keramat. Jelaskan tanpa mengejek siapa pun.'],
N3:['Doa dari Tempat yang Gelap','Nabi Yunus berdoa dalam gelap yang berlapis-lapis, dan Allah mendengarnya. Allah selalu mendengar doa kita.','Kapan kamu merasa sendirian? Apa doamu waktu itu?',
  'Hafalkan doa Nabi Yunus bersama: La ilaha illa anta, subhanaka, inni kuntu minazh zhalimin. Kalau anak sering merasa takut atau sedih, dengarkan ia, lalu temani mencari bantuan.'],
H3:['Nasihat di Atas Tunggangan','Jagalah Allah, niscaya Allah menjagamu. Jika meminta, mintalah kepada Allah.','Perintah Allah yang mana yang ingin kamu jaga minggu ini?',
  'Hafalkan satu kalimat dalam satu minggu. Arti “jagalah Allah” adalah menjaga perintah dan larangan-Nya. Arti “engkau mendapati-Nya di hadapanmu” adalah Allah menolong dan membimbingmu.'],
A4:['Kenali Nama-Nya','Allah Maha Mendengar, Maha Melihat dan Maha Mengetahui. Tidak ada yang serupa dengan-Nya.','Nama Allah yang mana yang paling kamu ingat hari ini?',
  'Tetapkan nama dan sifat Allah seperti yang ada dalam Al-Qur’an dan hadis sahih, tanpa mengubah maknanya, menolaknya, menanyakan bagaimana hakikatnya, atau menyerupakannya dengan makhluk. Istiwa artinya Allah tinggi di atas ‘Arsy sesuai kebesaran-Nya.'],
N4:['Laut Terbelah','Nabi Musa yakin Allah bersamanya. Allah mendengar, melihat dan menolong hamba-Nya.','Apa yang ingin kamu katakan kepada dirimu saat takut?',
  'Allah berfirman kepada Musa dan Harun bahwa Dia mendengar dan melihat (Ta-Ha 46). Kebersamaan Allah di sini berarti pertolongan dan penjagaan-Nya, sedangkan Allah tetap Maha Tinggi di atas makhluk-Nya.'],
H4:['Suara yang Paling Pelan','Aisyah di rumah yang sama tidak mendengar semuanya. Allah mendengar setiap katanya.','Doa apa yang ingin kamu bisikkan kepada Allah?',
  'Ajak anak berdoa dengan suara pelan. Khaulah mengadukan suaminya. Untuk anak cukup dikatakan bahwa ia punya masalah di rumah. Kalau anak punya masalah, pastikan ia tahu orang dewasa yang bisa diajak bicara.'],
A5:['Kebaikan di Malam Hari','Ikhlas berarti beramal karena Allah. Allah melihat kebaikan yang tidak dilihat orang.','Kebaikan apa yang bisa kamu lakukan diam-diam?',
  'Pilih satu kebaikan rahasia untuk minggu ini. Jangan menagih ceritanya. Sedekah yang terlihat juga baik kalau niatnya karena Allah (Al-Baqarah 271). Kita memeriksa niat sendiri, bukan menebak niat orang lain.'],
N5:['Nabi Yusuf Memaafkan','Nabi Yusuf sabar dan bertakwa. Ketika mampu membalas, ia memilih memaafkan karena Allah.','Siapa yang ingin kamu maafkan?',
  'Kisah ini dari surah Yusuf. Memaafkan tidak berarti membiarkan orang terus menyakiti. Kalau ada yang menyakiti anak, ia perlu bercerita kepada orang dewasa yang ia percaya.'],
H5:['Lampu yang Dipadamkan','Keluarga Anshar mendahulukan tamunya secara diam-diam. Orang tidak tahu, Allah mengetahuinya.','Kapan kamu mendahulukan orang lain?',
  'Imam An-Nawawi menjelaskan bahwa anak-anak di rumah itu tidak sedang kelaparan berat. Kebutuhan anak tetap wajib dipenuhi. Allah tertawa atau takjub adalah sifat yang kita tetapkan sesuai kebesaran-Nya, tidak seperti makhluk.'],
A6:['Ikat, Lalu Bertawakal','Siapkan yang bisa disiapkan, bermusyawarah, berdoa, lalu serahkan hasilnya kepada Allah.','Usaha apa yang sudah kamu lakukan, dan hasil apa yang kamu serahkan kepada Allah?',
  'Buat dua daftar sebelum ujian atau perjalanan: yang bisa kita kerjakan, dan yang kita serahkan kepada Allah. Kalau hasilnya berbeda, ajarkan ucapan Qadarullah wa ma sya’a fa‘al.'],
N6:['Allah Bersama Kita','Rasulullah ﷺ menyiapkan hijrah dengan teliti, lalu yakin sepenuhnya kepada Allah.','Persiapan apa yang kamu lakukan sebelum bertawakal?',
  'Cerita laba-laba dan burung di mulut gua tidak dipakai karena riwayatnya lemah. “Allah bersama kita” berarti Allah menolong dan menjaga, seperti dijelaskan para ulama.'],
H6:['Mencari Kebenaran Sejauh Itu','Salman mencari kebenaran bertahun-tahun dan tidak menyerah. Allah menunjukkan jalannya.','Pertanyaan apa yang ingin kamu cari jawabannya dari guru?',
  'Kisah ini diceritakan Salman sendiri dalam Musnad Ahmad 23737. Beri contoh bertanya kepada orang berilmu dan memeriksa dalil. Hargai anak yang berani bertanya.']
}
export const tauhid={...Object.fromEntries(Object.entries(isi).map(([id,[title,pesan,tanya,home]])=>[id,{title,pesan,tanya,home,goal:pesan}])),...ibadahIsi}
