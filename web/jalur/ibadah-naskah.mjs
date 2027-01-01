// Naskah game Ibadah & Akidah (I0–I6). Formatnya sama dengan tauhid-naskah.mjs, ditambah:
//   + benda x z besar putar     hadap benda dalam derajat
//   ^ robot sikap [detik]       robot peraga berganti sikap
//   ? urut a,b,c [alat] | ajakan | K umpan    sentuh sesuai urutan, atau geser alatnya ke sana; umpan dibacakan saat belum urut
// Robot hanya alat peraga gerakan. Robot tidak mewakili nabi, sahabat atau malaikat, dan tidak tampil saat kisah mereka diceritakan.
// Azan, doa dan ayat tidak dibacakan oleh suara buatan. Guru hanya menerangkan artinya.
export const ibadah={
I0:`@ halaman pagi
& KT
# Siapa Tuhanku?
K Assalamu’alaikum! Hari ini kita belajar tiga hal yang penting.
+ palem -.8 -.6 .9
+ tunas:1 .1 .6
+ tunas:2 .95 .7
! tunas:1 1 .1
! tunas:2 1 .1
K Lihat tamanku. Ada pohon, ada tomat.
? ketuk palem 1 | Ketuk pohonnya
? ketuk tunas:1 1 | Ketuk tomatnya
T Siapa yang menciptakan semua ini?
G Allah yang menciptakannya. Allah juga yang menciptakan kita.
? pilih Siapa Tuhanku?
= Allah | G Betul. Allah Tuhanku. Hanya Allah yang aku sembah.
x Matahari | G Matahari memang terang. Tetapi matahari ciptaan Allah.
x Pohon yang besar | G Pohon memang besar. Tetapi pohon ciptaan Allah.
# Apa agamaku?
G Agamaku Islam. Artinya, aku berserah diri kepada Allah dan menaati-Nya.
K Jadi, aku salat karena Allah yang menyuruh.
G Ya. Itulah Islam.
? pilih Apa agamaku?
= Islam | G Betul. Islam agamaku.
x Menanam | K Menanam itu pekerjaan yang baik. Tetapi agamaku Islam.
# Siapa nabiku?
G Nabiku Muhammad ﷺ. Allah mengutusnya untuk mengajari kita.
T Apakah kita menyembah Nabi?
G Tidak. Kita menyembah Allah saja. Nabi ﷺ kita cintai dan kita ikuti.
? susun Allah Tuhanku. | Islam agamaku. | Muhammad nabiku.
# Makan seperti ajaran Nabi
- palem
- tunas:1
- tunas:2
+ alas 0 .5
+ mangkuk:sup 0 .6
+ roti:1 -1.3 1.5
+ robot:1 0 -.35 .9
K Ini robot mainanku. Ia membantu menunjukkan caranya.
? antar roti:1 mangkuk:sup | Antar rotinya ke mangkuk
? pilih Apa yang kita ucapkan sebelum makan?
= Bismillah | G Betul. Artinya, dengan nama Allah.
x Alhamdulillah | T Itu kita ucapkan sesudah makan.
? pilih Kita makan dengan tangan yang mana?
= Tangan kanan | G Betul. Nabi ﷺ mengajarkan makan dengan tangan kanan.
x Tangan kiri | G Yang diajarkan Nabi ﷺ tangan kanan. Ayo angkat tangan kananmu.
^ robot:1 suap 1
K Alhamdulillah. Sekarang aku tahu Tuhanku, agamaku, dan nabiku.`,

I1:`@ halaman pagi
& KT
# Sebelum salat
K Sebentar lagi waktu salat. Tanganku kotor kena tanah.
G Sebelum salat kita berwudu. Salat tidak diterima tanpa bersuci.
+ robot:1 0 .1 1.3
^ robot:1 siapwudu .2
+ kendi -1.5 1.1
K Robotku tahan air. Ia akan menunjukkan bagian yang dibasuh.
G Niatnya di dalam hati. Lalu ucapkan bismillah.
# Basuh satu per satu
+ bagian:tangan 0 .1 1.3
G Mulai dari kedua telapak tangan. Basuh tiga kali.
? tuju kendi bagian:tangan | Siram telapak tangannya
- bagian:tangan
+ bagian:mulut 0 .1 1.3
G Lalu berkumur, dan hirup sedikit air ke hidung. Keluarkan lagi.
? ketuk bagian:mulut 3 | Ketuk tiga kali
- bagian:mulut
+ bagian:wajah 0 .1 1.3
G Basuh seluruh wajah, tiga kali.
? ketuk bagian:wajah 3 | Ketuk tiga kali
- bagian:wajah
+ bagian:sikukanan 0 .1 1.3
+ bagian:sikukiri 0 .1 1.3
G Sekarang tangan sampai siku. Yang kanan lebih dulu.
? urut bagian:sikukanan,bagian:sikukiri kendi | Siram yang kanan dulu | T Kanannya robot, ya. Coba sisi yang satu lagi.
- bagian:sikukanan
- bagian:sikukiri
+ bagian:kepala 0 .1 1.3
G Kepala tidak dibasuh, tetapi diusap. Satu kali, sekalian dengan telinga.
? ketuk bagian:kepala 1 | Usap kepalanya
- bagian:kepala
+ bagian:kakikanan 0 .1 1.3
+ bagian:kakikiri 0 .1 1.3
G Terakhir, basuh kaki sampai mata kaki. Kanan dulu, lalu kiri.
? urut bagian:kakikanan,bagian:kakikiri kendi | Siram yang kanan dulu | T Mulai dari kanan, seperti tangan tadi.
- bagian:kakikanan
- bagian:kakikiri
K Bersih! Terima kasih, Robot.
# Ingat urutannya
+ bagian:tangan 0 .1 1.3
+ bagian:wajah 0 .1 1.3
+ bagian:kepala 0 .1 1.3
+ bagian:kakikanan 0 .1 1.3
T Apa urutannya masih ingat?
? urut bagian:tangan,bagian:wajah,bagian:kepala,bagian:kakikanan | Ketuk sesuai urutan wudu | K Kita mulai dari telapak tangan, lalu ke wajah.
G Hebat. Urutannya memang begitu.
# Hemat air
- bagian:tangan
- bagian:wajah
- bagian:kepala
- bagian:kakikanan
+ keran 1.05 .5
T Kerannya masih mengalir!
? ketuk keran 1 | Tutup kerannya
G Nabi ﷺ berwudu dengan air yang sangat sedikit, kira-kira sepenuh dua telapak tangan orang dewasa.
? pilih Kapan kita berwudu?
= Sebelum salat | G Betul. Kalau wudunya belum batal, kita tidak perlu mengulang.
x Sesudah salat | T Kalau sesudah salat, terlambat. Wudu itu sebelum salat.
K Ayo, sekarang berwudu sungguhan bersama Ayah atau Ibu!`,

I2:`@ halaman pagi
& KT
# Islam dibangun di atas lima
K Aku mau membangun rumah kecil. Aku butuh tiang yang kuat.
G Nabi ﷺ bersabda, Islam dibangun di atas lima perkara.
T Seperti lima tiang?
G Ya. Ayo kita pasang satu per satu.
+ umpak 0 -.3
+ tiang:1 -1.5 1.3
? antar tiang:1 umpak | Pasang tiang yang pertama
G Yang pertama, dua kalimat syahadat.
# Arti syahadat
G La ilaha illallah. Artinya, tidak ada yang berhak disembah selain Allah.
G Muhammadur rasulullah. Artinya, Muhammad utusan Allah.
? pilih Apa arti La ilaha illallah?
= Tidak ada yang berhak disembah selain Allah | G Betul. Semua ibadah kita hanya untuk Allah.
x Allah pencipta langit saja | G Allah menciptakan semuanya. Dan kalimat ini berarti hanya Allah yang berhak disembah.
T Kalau aku percaya Muhammad utusan Allah, apa yang aku lakukan?
G Kita menaati perintahnya, membenarkan beritanya, menjauhi larangannya, dan beribadah sesuai ajarannya.
# Empat tiang berikutnya
+ tiang:2 1.5 1.3
? antar tiang:2 umpak | Pasang tiang yang kedua
G Yang kedua, salat. Lima kali sehari semalam.
+ tiang:3 -1.5 1.3
? antar tiang:3 umpak | Pasang tiang yang ketiga
G Yang ketiga, zakat. Orang yang hartanya sudah mencapai batas tertentu memberikan sebagian kepada yang berhak.
+ tiang:4 1.5 1.3
? antar tiang:4 umpak | Pasang tiang yang keempat
G Yang keempat, puasa Ramadan. Tidak makan dan minum dari fajar sampai matahari terbenam.
+ tiang:5 -1.5 1.3
? antar tiang:5 umpak | Pasang tiang yang kelima
G Yang kelima, haji ke Baitullah di Makkah, bagi yang mampu.
+ atap 1.3 1.3 .6
? antar atap umpak | Pasang atapnya
K Rumahnya berdiri! Semua tiangnya kupakai.
# Coba ingat
? pilih Ibu memberikan sebagian harta kepada yang berhak. Itu namanya apa?
= Zakat | G Betul. Zakat membersihkan harta dan menolong orang.
x Haji | T Haji itu pergi ke Baitullah di Makkah.
? pilih Kita tidak makan dari fajar sampai magrib di bulan Ramadan. Itu apa?
= Puasa | G Betul. Kita menahan diri karena Allah.
x Salat | T Salat itu lima waktu setiap hari.
? pilih Tiang mana yang kita kerjakan lima kali sehari?
= Salat | G Betul. Karena itu, kita belajar salat sejak kecil.
x Zakat | T Zakat tidak setiap hari.
G Semoga Allah menolong kita menjaga kelimanya.`,

I3:`@ halaman pagi
& KT
# Siap-siap salat
K Waktu Zuhur sudah masuk! Apa saja yang perlu kusiapkan?
G Kita sudah berwudu. Badan, baju, dan tempatnya juga bersih.
+ sajadah -1.2 1.3 1.4 90
+ panahkiblat .55 -1.4 1.1
T Panah itu menunjuk ke arah kiblat, yaitu Ka’bah di Makkah.
? geser sajadah 0 .4 | Geser sajadahnya ke tengah
G Salat menghadap kiblat. Pakaiannya menutup aurat. Niatnya di dalam hati.
? pilih Mana yang kita perlukan sebelum salat?
= Berwudu dan menghadap kiblat | G Betul. Waktunya juga harus sudah masuk.
x Sajadah yang mahal | T Sajadah tidak harus ada. Yang penting tempatnya bersih.
# Gerakan salat
+ robot:1 0 .4 1.45 90
K Robotku hanya mainan. Ia tidak salat. Ia menunjukkan gerakannya saja.
^ robot:1 takbir 1
G Kita mulai dengan Allahu akbar. Kedua tangan diangkat.
^ robot:1 sedekap 1
G Lalu berdiri. Tangan kanan di atas tangan kiri. Kita membaca Al-Fatihah.
? ketuk robot:1 1 | Ketuk untuk rukuk
^ robot:1 rukuk 1
G Rukuk. Punggung lurus, tangan di lutut. Diam sebentar sampai tenang.
^ robot:1 berdiri 1
G Bangun dari rukuk, berdiri tegak lagi.
? ketuk robot:1 1 | Ketuk untuk sujud
^ robot:1 sujud 1.2
G Sujud. Tujuh anggota badan menyentuh tempat salat.
G Dahi bersama hidung, dua tangan, dua lutut, dan dua ujung kaki.
^ robot:1 duduksalat 1.2
G Duduk sebentar, lalu sujud sekali lagi.
^ robot:1 sujud 1.2
K Dalam sujud aku boleh banyak berdoa kepada Allah.
^ robot:1 duduksalat 1.2
G Di akhir salat kita duduk membaca tasyahud.
^ robot:1 salamkanan 1
^ robot:1 salamkiri 1.4
G Lalu salam, ke kanan dan ke kiri. Selesai.
# Susun gerakannya
- robot:1
- sajadah
+ robot:2 -1.4 .9 .95 90
+ robot:3 -.45 .9 .95 90
+ robot:4 .35 .9 .95 90
+ robot:5 1.1 .9 .95 90
^ robot:2 sujud .1
^ robot:3 takbir .1
^ robot:4 salamkanan .1
^ robot:5 rukuk .1
? urut robot:3,robot:5,robot:2,robot:4 | Ketuk dari gerakan yang pertama | T Kita mulai dengan takbir. Sesudah itu rukuk, lalu sujud.
G Urutannya tepat.
# Jangan terburu-buru
? pilih Temanmu rukuk dan sujud cepat sekali. Apa yang kamu katakan?
= Pelan saja, sampai tenang | G Betul. Nabi ﷺ menyuruh orang yang salatnya terburu-buru mengulang salatnya.
x Ayo lebih cepat | T Kalau terburu-buru, salatnya tidak sempurna.
G Nabi ﷺ bersabda, salatlah seperti kalian melihat aku salat.
K Nanti aku mau salat bersama Ayah dan Ibu.`,

I4:`@ halaman malam
& KT
# Enam lentera
T Halamannya gelap. Ada enam lentera yang belum menyala.
+ lentera:1 -1.6 .75
+ lentera:2 -1.05 .3
+ lentera:3 -.38 .05
+ lentera:4 .38 .05
+ lentera:5 1.05 .3
+ lentera:6 1.6 .75
G Rukun iman ada enam. Nyalakan satu lentera untuk tiap rukun.
? ketuk lentera:1 1 lentera:1 | Nyalakan lentera pertama
G Iman kepada Allah. Dia ada, Dia satu-satunya Tuhan, dan hanya Dia yang berhak disembah.
? ketuk lentera:2 1 lentera:2 | Nyalakan lentera kedua
G Iman kepada malaikat. Allah menciptakan mereka dari cahaya. Mereka selalu taat.
K Aku belum pernah melihat malaikat.
G Kita tidak melihatnya, jadi kita tidak menggambarnya. Kita percaya karena Allah memberi tahu.
? ketuk lentera:3 1 lentera:3 | Nyalakan lentera ketiga
G Iman kepada kitab-kitab Allah. Yang terakhir Al-Qur’an, dan Allah menjaganya.
? ketuk lentera:4 1 lentera:4 | Nyalakan lentera keempat
G Iman kepada para rasul. Yang terakhir Nabi Muhammad ﷺ.
? ketuk lentera:5 1 lentera:5 | Nyalakan lentera kelima
G Iman kepada hari akhir. Semua orang dibangkitkan, lalu amalnya dihitung dengan adil.
? ketuk lentera:6 1 lentera:6 | Nyalakan lentera keenam
G Iman kepada takdir, yang baik dan yang buruk. Allah mengetahui dan menetapkan semuanya.
# Takdir dan usaha
T Kalau semua sudah ditakdirkan, untuk apa aku belajar?
? pilih Apa jawaban untuk Tera?
= Tetap berusaha dan berdoa | G Betul. Kita tidak tahu takdir kita. Allah menyuruh kita berusaha, lalu kita rida.
x Tidak perlu belajar | G Kita tetap disuruh berusaha. Takdir bukan alasan untuk malas.
# Tiga macam tauhid
~ pagi 2
K Sudah pagi. Sekarang kita pilah tiga kalimat.
G Kita mengesakan Allah dalam perbuatan-Nya, dalam ibadah kita, dan dalam nama serta sifat-Nya.
? pilah cipta:Perbuatan Allah | ibadah:Ibadah kita | nama:Nama dan sifat Allah
= tunas:1 K Allah yang menurunkan hujan dan menumbuhkan tanaman.
. cipta ya G Betul. Mencipta dan memberi rezeki adalah perbuatan Allah. Ini tauhid rububiyah.
. ibadah tidak G Ibadah itu yang kita kerjakan. Menurunkan hujan hanya Allah yang mampu.
. nama tidak G Kalimat ini tentang yang Allah perbuat.
= sajadah:kecil K Aku berdoa dan salat hanya untuk Allah.
. cipta tidak G Berdoa dan salat itu perbuatan kita.
. ibadah ya G Betul. Semua ibadah hanya untuk Allah. Ini tauhid uluhiyah.
. nama tidak G Kalimat ini tentang yang kita kerjakan untuk Allah.
= gulungan K Allah Maha Mendengar dan Maha Melihat.
. cipta tidak G Kalimat ini menyebut nama dan sifat Allah.
. ibadah tidak G Yang disebut di sini sifat Allah, bukan perbuatan kita.
. nama ya G Betul. Kita menetapkannya seperti dalam Al-Qur’an, tanpa menyerupakan. Ini tauhid asma wa sifat.
K Enam rukun iman, tiga macam tauhid. Semuanya tentang mengenal Allah.`,

I5:`@ halaman fajar
& KT
# Arti azan
K Dengar, di masjid sudah azan Subuh.
G Azan memberi tahu bahwa waktu salat sudah masuk. Ayo pahami artinya.
+ gulungan:1 -1.2 .6
+ gulungan:2 0 .3
+ gulungan:3 1.2 .6
? ketuk gulungan:1 1 | Buka gulungan pertama
G Allahu akbar. Allah Mahabesar, lebih besar dari semua yang membuat kita sibuk.
? ketuk gulungan:2 1 | Buka gulungan kedua
G Hayya ‘alash-shalah. Mari kita salat.
? ketuk gulungan:3 1 | Buka gulungan ketiga
G Hayya ‘alal-falah. Mari menuju kemenangan.
T Waktu Subuh ada tambahannya, salat lebih baik daripada tidur.
# Menjawab azan
G Saat mendengar azan, kita mengucapkan seperti yang diucapkan muazin.
? pilih Apa jawaban kita saat muazin berkata, Mari kita salat?
= La haula wa la quwwata illa billah | G Betul. Artinya, tidak ada daya dan kekuatan kecuali dengan pertolongan Allah.
x Diam dan bermain lagi | K Kita jawab dulu, lalu bersiap.
G Sesudah azan kita berselawat kepada Nabi ﷺ, lalu membaca doa sesudah azan.
# Satu imam, satu makmum
- gulungan:1
- gulungan:2
- gulungan:3
~ pagi 3
G Lalu iqamah. Artinya, salat segera dimulai.
K Robot-robotku akan menunjukkan tempat berdirinya. Mereka hanya mainan.
+ sajadah:1 0 -1
+ robot:1 0 -.9 .9 180
+ robot:2 -1.5 1.2 .9 180
G Robot biru ini imam. Kalau makmumnya satu orang, di mana ia berdiri?
? geser robot:2 .68 -.9 | Geser ke samping kanan imam
G Tepat. Di kanan imam, sejajar.
# Merapatkan saf
+ robot:3 1.5 1.3 .9 180
G Datang satu teman lagi. Sekarang imam di depan, dan dua makmum berdiri di belakangnya.
? geser robot:2 -.34 .6 | Geser ke belakang imam
? geser robot:3 .34 .6 | Rapatkan di sampingnya
+ robot:4 1.6 1.5 .9 180
? geser robot:4 1.02 .6 | Isi saf yang sama
G Safnya lurus dan rapat. Meluruskan saf termasuk kesempurnaan salat.
# Mengikuti imam
^ robot:1 rukuk 1
? pilih Imam sudah rukuk. Apa yang dilakukan makmum?
= Rukuk sesudah imam | G Betul. Imam ada untuk diikuti. Kita tidak mendahuluinya.
x Sujud lebih dulu | T Makmum tidak boleh mendahului imam.
^ robot:2 rukuk .8
^ robot:3 rukuk .8
^ robot:4 rukuk .8
? pilih Mana yang lebih besar pahalanya?
= Salat berjemaah | G Betul. Dua puluh tujuh derajat lebih utama daripada salat sendirian.
x Salat sendirian | G Salat sendirian tetap sah. Tetapi berjemaah lebih utama.
K Besok Subuh, bangunkan aku, ya!`,

I6:`@ halaman pagi
& KT
# Cabang iman
G Nabi ﷺ bersabda, iman itu lebih dari tujuh puluh cabang.
T Banyak sekali! Yang paling tinggi apa?
G Ucapan la ilaha illallah. Dan yang paling rendah, menyingkirkan gangguan dari jalan.
+ batujalan 0 .6
K Batu ini bisa membuat orang tersandung.
? geser batujalan -1.8 -.5 | Singkirkan batunya ke tepi
G Itu cabang iman juga, walaupun kelihatannya kecil. Rasa malu berbuat buruk juga cabang iman.
# Ayah dan Ibu
- batujalan
+ robot:1 -.7 -.3 1
+ robot:2 .7 -.3 1
+ kirbat 1.5 1.4
K Robotku pura-pura menjadi Ayah dan Ibu yang baru pulang bekerja.
? antar kirbat robot:1 samping | Antarkan minumnya
G Sesudah menyuruh kita menyembah-Nya, Allah menyuruh kita berbuat baik kepada ayah dan ibu.
? pilih Ibu memanggil saat kamu sedang bermain. Apa yang kamu lakukan?
= Menjawab dan segera datang | G Betul. Berkata lembut dan tidak membantah.
x Berkata, ah, nanti saja | G Allah melarang kita berkata ah kepada ayah dan ibu.
# Tetangga dan tamu
- robot:1
- robot:2
- kirbat
+ rumahtanah .45 -1.1 .8
+ mangkuk:sup -1.2 1.2
G Jibril terus berpesan kepada Nabi ﷺ tentang tetangga.
? antar mangkuk:sup rumahtanah | Antar sup ke tetangga
K Kalau memasak sup, kuahnya dilebihkan sedikit. Lalu dibagi.
? pilih Ada tamu datang. Apa yang kamu lakukan?
= Menyambut dan menyuguhkan yang ada | G Betul. Orang yang beriman memuliakan tamunya.
x Pura-pura tidak ada orang | T Kita jawab salamnya, lalu panggil Ayah atau Ibu.
# Menjaga yang paling tinggi
+ jimat 0 1
T Aku menemukan jimat. Katanya, benda ini bisa melindungi rumah.
? pilih Siapa yang melindungi kita?
= Allah | G Betul. Menggantungkan perlindungan kepada jimat termasuk syirik.
x Benda ini | G Benda ini tidak bisa mendengar atau menolong. Allah yang melindungi.
? geser jimat -1.9 .9 | Singkirkan jimatnya
G Syirik adalah dosa yang paling besar. Jadi kita menjaga tauhid lebih dulu, lalu cabang iman yang lain.
# Satu hari, banyak cabang
? pilah iman:Cabang iman | bukan:Bukan
= sandal K Aku merapikan sandal di depan masjid.
. iman ya G Betul. Kamu menyingkirkan gangguan dari jalan orang.
. bukan tidak G Coba pikirkan. Jalan orang jadi lebih mudah, bukan?
= roti:1 K Aku mengejek makanan tetangga.
. iman tidak G Mengejek menyakiti hati tetangga.
. bukan ya G Betul. Kalau pernah melakukannya, kita minta maaf.
= koin K Aku jujur mengembalikan uang yang kutemukan.
. iman ya G Betul. Amanah adalah tanda orang beriman.
. bukan tidak G Mengembalikan hak orang itu termasuk iman.
G Iman bertambah dengan ketaatan, dan berkurang dengan kemaksiatan. Ayo kita tambah setiap hari.`
}
