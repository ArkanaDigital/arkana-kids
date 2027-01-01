// Judul dan isi kartu game Ibadah & Akidah. Naskahnya di ibadah-naskah.mjs, dalilnya di tauhid-dalil.mjs. Urutannya mengikuti buku tauhid dan fikih sekolah dasar Arab Saudi.

// [judul, pesan, pertanyaan, untuk pendamping]
const isi={
I0:['Siapa Tuhanku?','Allah Tuhanku. Islam agamaku. Muhammad ﷺ nabiku.','Siapa yang menciptakan kamu?',
  'Tiga landasan ini dipelajari sejak kelas awal di Arab Saudi. Tanyakan bergantian: siapa Tuhanmu, apa agamamu, siapa nabimu. Saat makan, contohkan bismillah dan tangan kanan. Kalau anak lupa di awal, Nabi ﷺ mengajarkan: Bismillahi fi awwalihi wa akhirihi.'],
I1:['Ayo Berwudu','Sebelum salat kita berwudu, berurutan dan hemat air.','Bagian mana yang dibasuh sesudah wajah?',
  'Temani anak berwudu sungguhan dan perhatikan lantai yang licin. Peragaan ini mengikuti buku sekolah Saudi: seluruh kepala diusap satu kali, sekalian dengan telinga. Dalam mazhab Syafi‘i yang umum di Indonesia, mengusap sebagian kepala sudah cukup. Ulama juga berbeda pendapat apakah bismillah di awal wudu wajib atau sunah. Ikuti guru anak, tanpa menyalahkan yang lain.'],
I2:['Lima Tiang','Islam dibangun di atas lima: syahadat, salat, zakat, puasa dan haji.','Apa arti La ilaha illallah?',
  'Hafalkan urutannya dengan lima jari. Tekankan arti syahadat: tidak ada yang berhak disembah selain Allah. Zakat, puasa dan haji punya syarat wajibnya masing-masing. Anak yang belum balig dilatih sedikit demi sedikit, tanpa dipaksa.'],
I3:['Urutan Salat','Salat dikerjakan berurutan dan tenang, menghadap kiblat, karena Allah.','Gerakan apa yang datang sesudah rukuk?',
  'Robot hanya memperagakan gerakan. Belajarlah salat dengan mengikuti orang tua atau guru. Letak tangan saat berdiri, cara turun ke sujud, bentuk duduk terakhir dan qunut Subuh memang dibahas berbeda oleh para ulama. Ikuti guru anak. Game ini hanya menilai urutannya.'],
I4:['Enam Rukun Iman','Kita beriman kepada Allah, malaikat, kitab, rasul, hari akhir dan takdir.','Rukun iman mana yang ingin kamu pelajari lebih dulu?',
  'Kalau anak ingin menggambar malaikat, jelaskan bahwa kita percaya tanpa membayangkan rupanya. Tiga macam tauhid adalah cara para ulama merangkum isi Al-Qur’an dan Sunnah. Ketiganya ada dalam Al-Fatihah: Rabb semesta alam, hanya kepada-Mu kami menyembah, serta nama Ar-Rahman dan Ar-Rahim.'],
I5:['Azan dan Saf','Azan mengajak kita salat. Dalam salat berjemaah, saf lurus dan makmum mengikuti imam.','Apa jawabanmu saat mendengar azan?',
  'Dengarkan azan sungguhan dari masjid terdekat, lalu jawab bersama. Game ini tidak membunyikan azan. Doa sesudah azan ada di hadis Jabir di bawah. Dalam hadis Anas, Ummu Sulaim salat di belakang anak-anak. Jadi kalau Ibu atau anak perempuan ikut, mereka berada di saf belakang.'],
I6:['Cabang Iman','Iman punya banyak cabang. Yang tertinggi La ilaha illallah, dan yang terendah menyingkirkan gangguan dari jalan.','Cabang iman mana yang kamu kerjakan hari ini?',
  'Pilih satu cabang untuk dikerjakan hari ini. Bicarakan jimat tanpa mengejek siapa pun. Taat kepada orang tua berlaku dalam kebaikan. Kalau ada orang dewasa yang menyakiti anak, ia boleh bercerita kepada orang dewasa lain yang ia percaya.']
}
export const ibadahIsi=Object.fromEntries(Object.entries(isi).map(([id,[title,pesan,tanya,home]])=>[id,{title,pesan,tanya,home,goal:pesan}]))
