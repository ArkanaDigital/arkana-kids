// Naskah 24 cerita. Satu baris satu langkah:
//   G/K/T/L teks        Guru, Kila, Tera atau Lipat berbicara
//   + benda x z [besar]  mainan muncul di panggung    - benda  mainan pergi
//   * benda              mainan bergerak              > K x z  tokoh berjalan
//   ? ketuk benda        anak mengetuk bendanya       ? geser benda x z  anak menggeser bendanya ke tempat itu
// Pesan agama hanya salam, basmalah, hamdalah, doa dan syukur. Isinya menunggu telaah bersama materi Tauhid.
const naskah={
C01:`+ rumah .5 -.7 1.3
+ bunga -1.9 -.7
G Pagi itu Kila membawa kabar gembira. Ia berlari kecil menuju rumah Tera.
K Tera pasti senang! Aku langsung masuk saja, ah.
> K -.4 .1
G Tangan Kila sudah di gagang pintu. Lalu ia berhenti dan berpikir sebentar.
K Eh, ini rumah Tera. Aku belum mengetuk.
L Kalau aku yang di dalam, aku bisa kaget kalau pintunya tiba-tiba terbuka.
K Betul juga, Lipat. Tolong bantu aku mengetuk pintunya, ya. Pelan saja.
? ketuk rumah
G Tok, tok, tok. Kila menunggu. Belum ada yang menjawab.
K Mungkin Tera tidak dengar. Apa aku ketuk yang keras saja?
L Tunggu dulu. Siapa tahu Tera sedang memegang sesuatu.
G Kila berdiri di samping pintu. Sambil menunggu, ia menghitung kelopak bunga matahari.
K Sebelas, dua belas, tiga belas. Baiklah, sekarang aku coba lagi. Assalamu’alaikum! Tera, ini Kila.
? ketuk rumah
T Wa’alaikumussalam! Maaf lama, Kila. Aku tadi sedang membersihkan jarum kompasku.
K Untung aku tidak langsung masuk. Bisa-bisa jarummu jatuh.
T Terima kasih sudah menunggu. Ayo masuk. Ada kabar apa?
K Bunga matahari di halaman sudah mekar! Aku mau kamu melihatnya duluan.
T Wah! Tunggu, aku tutup pintunya dulu.
> T -1.2 .2
> K -2 .3
* bunga
T Cantik sekali. Alhamdulillah, setiap pagi kita bisa melihatnya.
L Kila, kabar gembiramu tidak jadi basi walaupun menunggu tiga ketukan.
K Betul! Malah jadi lebih enak, karena Tera membukanya sambil tersenyum.
G Mengetuk, memberi salam, lalu menunggu. Tiga hal kecil yang membuat orang di dalam merasa tenang.
G Kalau nanti kamu berkunjung ke kamar kakak atau rumah nenek, coba lakukan seperti Kila, ya.`,

C02:`+ teko -.6 -.2 1.2
+ kue .9 -.5
G Siang itu panas sekali. Kila dan Tera baru selesai menyapu halaman.
K Aku haus! Aku mau minum yang banyak. Satu teko juga habis!
T Cangkirmu kecil, Kila. Mana muat satu teko?
K Kalau begitu, kuisi sampai penuh. Bismillah. Tolong tuangkan, ya.
? ketuk teko
G Air mengalir. Setengah cangkir, tiga perempat, lalu sampai ke bibir cangkir. Tetapi Kila belum berkata cukup.
T Kila, sudah penuh!
K Sedikit lagi!
* teko
G Byur! Airnya tumpah ke meja, mengalir ke piring, lalu menetes ke lantai.
K Yah. Padahal tadi aku ingin lebih banyak. Sekarang malah terbuang.
L Lucu, ya. Cangkir yang penuh tidak bisa menerima satu tetes pun lagi.
T Tidak apa-apa. Ayo kita lap dulu supaya tidak ada yang terpeleset.
> K .2 .6
G Kila mengambil lap. Ia menggosok meja pelan-pelan sampai kering.
K Tera, menurutmu, berapa yang cukup untukku?
T Coba separuh dulu. Kalau masih haus, kamu boleh menuang lagi. Airnya tidak ke mana-mana.
K Baik. Aku tuang separuh saja. Bantu aku lagi, ya.
? ketuk teko
G Kali ini Kila berhenti di tengah cangkir. Ia duduk, lalu minum pelan-pelan. Satu teguk, dua teguk, tiga teguk.
K Alhamdulillah. Ternyata segini sudah cukup.
L Dan masih ada sisa untuk Tera. Untuk bunga di halaman juga ada.
T Ayo, tekonya kita geser ke dekatku. Sekarang giliranku.
? geser teko 1 .5
T Terima kasih. Bismillah.
G Mengambil secukupnya bukan berarti kurang. Yang tersisa bisa menyenangkan orang lain.
G Nanti waktu makan malam, coba ambil sedikit dulu. Kalau masih lapar, boleh tambah.`,

C03:`+ bola 0 .4 1.1
+ pohon -1.9 -.8 1.2
+ perosotan 1.8 -.8
G Di bawah pohon apel ada sebuah bola merah. Tidak ada siapa-siapa di dekatnya.
K Tera, lihat! Aku menemukan bola. Ayo kita main!
* bola
T Bolanya bagus. Tapi, bola siapa ini?
K Tidak ada yang punya. Kan tergeletak saja di sini.
T Tergeletak bukan berarti tidak ada yang punya. Topiku juga pernah jatuh di jalan.
K Oh iya. Waktu itu kamu mencarinya sampai sore.
T Dan kamu yang mengembalikannya. Aku senang sekali.
G Kila memutar bola itu pelan-pelan. Di bagian bawahnya ada gambar kecil. Gambar ombak.
K Ombak! Siapa yang suka ombak?
L Hei, teman-teman! Ada yang melihat bolaku? Tadi angin meniupnya dari dekku!
K Lipat! Jadi ini bolamu?
L Itu dia! Aku sudah mencarinya sejak pagi. Kukira sudah hanyut ke tengah laut.
G Kila memandang bola itu. Ia masih ingin bermain. Tetapi bola itu milik Lipat.
K Ini kami kembalikan. Tolong geser bolanya ke tepi, ya, supaya Lipat bisa mengambilnya.
? geser bola 0 -1.3
L Terima kasih! Kalian tahu? Kalian bisa saja menyimpannya, dan aku tidak akan tahu.
T Kami tahu. Dan Allah juga mengetahui apa yang kita lakukan.
L Kalau begitu, sekarang aku mau bertanya. Maukah kalian bermain bola bersamaku?
K Mau! Boleh aku lempar pertama?
L Tentu boleh. Kan kamu sudah bertanya.
? ketuk bola
* bola
G Bola merah melompat tinggi. Sore itu mereka bermain bertiga sampai puas.
G Barang yang kita temukan adalah titipan. Kalau kamu menemukan pensil di kelas, siapa yang bisa kamu tanya dulu?`,

C04:`+ balok 0 .1 1.3
+ kitiran -1.9 -.6
G Tera sedang membangun menara. Ia menyusun balok satu demi satu dengan sangat hati-hati.
T Tinggal satu balok lagi. Sssst, jangan ada yang bergerak.
G Di tepi pulau, Lipat sedang berlatih berputar. Ombaknya makin lama makin besar.
L Lihat aku! Putaran paling cepat di seluruh teluk!
? ketuk kitiran
G Byur! Air menyiram halaman. Menara Tera bergoyang.
* balok
T Menaraku! Aku menyusunnya dari pagi!
L Eh. Itu bukan aku. Itu ombaknya.
G Tera diam. Jarumnya menunduk ke bawah.
K Lipat, ombaknya datang dari mana?
G Lipat menggoyangkan layarnya. Ia ingin pergi jauh-jauh. Tetapi ia tahu jawabannya.
L Dari aku. Aku yang berputar terlalu dekat.
K Kamu tidak sengaja, kan?
L Tidak sengaja. Tapi menara Tera tetap roboh. Aku harus mengatakannya sendiri.
> T .9 .5
L Tera, maafkan aku. Aku yang membuat ombak itu. Tadi aku malah menyalahkan ombaknya.
T Aku sedih, Lipat. Bukan cuma karena menaranya, tapi karena kamu bilang bukan kamu.
L Aku mengerti. Boleh aku bantu memperbaikinya?
T Boleh. Tapi kamu kan tidak punya tangan.
L Aku punya ide. Aku menjadi dinding penahan angin. Kamu yang menyusun. Teman kecil kita bisa membantu, kan?
K Ayo ketuk baloknya, supaya tersusun lagi!
? ketuk balok
T Lebih tinggi dari yang tadi! Terima kasih, Lipat. Aku sudah memaafkanmu.
L Rasanya ringan sekali. Seperti habis menurunkan muatan.
G Meminta maaf itu berat di awal, lalu ringan setelahnya.
G Sebut apa yang kita lakukan, dengarkan perasaan teman, lalu bantu memperbaikinya. Tiga langkah, seperti tiga balok.`,

C05:`+ perosotan .2 -.4 1.5
+ ayunan -2 -.8
G Di taman ada perosotan baru. Tangganya enam, dan papannya licin mengilap.
K Aku duluan! Aku duluan!
T Aku juga mau duluan. Aku yang melihatnya pertama.
L Sebenarnya, aku yang melihatnya pertama. Dari laut kelihatan jelas.
G Mereka bertiga berdiri di depan tangga. Tidak ada yang bisa naik, karena tangganya hanya cukup untuk satu.
K Kalau kita dorong-dorongan, nanti ada yang jatuh.
T Bagaimana kalau kita antre? Siapa yang paling dekat dengan tangga, dia dulu.
L Itu berarti Kila. Aku paling jauh. Aku kan di air.
K Tapi menunggu itu lama.
T Kita buat menunggunya jadi seru. Yang menunggu bertugas menghitung.
G Kila naik. Satu, dua, tiga, empat, lima, enam anak tangga. Ayo, bantu Kila meluncur!
? ketuk perosotan
K Wuuus! Cepat sekali!
> K -1 .7
T Giliranku. Kila, sekarang kamu yang menghitung.
K Satu, dua, tiga, empat, lima, enam! Luncurkan Tera!
? ketuk perosotan
T Jarumku sampai berputar-putar!
> T 1.6 .8
G Lipat memandang dari tepi. Ia tidak bisa naik tangga. Kila melihatnya.
K Lipat belum dapat giliran.
L Tidak apa-apa. Aku memang tidak punya kaki.
K Tapi kamu sudah menunggu paling sabar. Aku tahu! Bolaku yang meluncur, dan kamu yang menangkapnya di bawah!
* perosotan
L Dapat! Lagi, lagi! Ini giliran paling asyik.
G Dengan antre, semua orang tahu gilirannya akan datang. Tidak perlu berebut, tidak perlu mendorong.
G Di mana saja kamu pernah antre minggu ini? Siapa yang berdiri di depanmu?`,

C06:`+ mancur 0 -.5 1.3
+ bunga -1.8 -.7
G Kila sedang semangat sekali. Kalau sedang semangat, suaranya jadi besar.
K TERA! LIHAT! AIR MANCURNYA MENYALA!
T Aduh, Kila. Aku di sebelahmu.
K OH IYA! MAAF!
L Suaramu sampai ke tengah laut, Kila. Layarku ikut bergetar.
G Kila menutup mulutnya. Lalu ia berbisik.
K Begini cukup?
T Nah, itu pas. Sekarang coba kita diam sebentar. Ada bunyi yang tadi tertutup suaramu.
G Mereka diam. Ssst. Coba kamu juga diam sebentar, lalu ketuk air mancurnya.
? ketuk mancur
G Gemericik. Tik, tik, tik. Air naik, lalu jatuh ke kolam.
K Aku tidak mendengarnya dari tadi. Padahal aku berdiri di sini.
T Kalau kita terus berbicara, telinga kita tidak kebagian giliran.
L Aku juga mendengar yang lain. Dengar. Daun bunga bergesek kena angin.
? ketuk bunga
K Sssrrr, begitu bunyinya. Halus sekali.
G Kila duduk di tepi kolam. Ia memejamkan mata.
> K -.9 .5
K Aku dengar ombak. Aku dengar tali kapal. Aku dengar Tera bernapas.
T Aku kompas, Kila. Aku tidak bernapas. Itu bunyi jarumku.
K Hihi. Berarti telingaku sudah bagus, sampai bisa mendengar jarum.
L Allah memberi kita pendengaran. Sayang kalau hanya dipakai menunggu giliran bicara.
K Tera, tadi kamu mau bilang apa? Waktu aku berteriak, kamu sedang membuka mulut.
T Aku mau bilang, ada pelangi kecil di atas airnya. Lihat, itu, di sebelah sana.
K Wah! Untung sekarang aku mendengarkan.
G Suara yang pelan sering membawa kabar yang indah.
G Malam ini, coba diam selama lima tarikan napas. Bunyi apa saja yang kamu dengar?`,

C07:`+ mercusuar 1.9 -1 1.1
+ bola -.3 .5
G Sore datang. Matahari turun rendah di atas laut, dan semuanya menjadi keemasan.
K Tera! Ada yang mengikutiku! Badannya hitam dan panjang sekali!
T Itu bayanganmu, Kila.
K Bukan. Tadi siang bayanganku pendek. Yang ini panjangnya sampai ke pagar!
L Mungkin dia tumbuh. Bayanganmu makan apa tadi siang?
K Bayangan tidak makan, Lipat. Kan?
T Ayo kita selidiki. Kita butuh satu benda dan satu cahaya. Bolanya sudah ada.
K Cahayanya aku saja! Aku kan lentera.
G Kila berdiri di dekat bola, lalu menyalakan lampunya. Di belakang bola muncul bayangan bulat.
> K -1.2 .5
T Cahaya berjalan lurus. Bola menghalanginya. Tempat yang tidak kebagian cahaya, itulah bayangan.
K Jadi bayangan bukan benda. Bayangan itu tempat yang gelap karena aku menghalangi cahaya.
T Tepat. Sekarang, kalau cahayanya tinggi di atas, bayangannya pendek. Kalau cahayanya rendah di samping, bayangannya panjang.
L Seperti matahari! Tadi siang ia tinggi. Sekarang ia rendah.
T Coba kita lihat dengan mercusuar. Lampunya berputar. Ketuk mercusuarnya, ya.
? ketuk mercusuar
K Cahayanya lewat! Bayangan bolanya ikut bergeser!
T Setiap kali cahayanya pindah, bayangannya pindah ke sisi seberangnya.
K Kalau begitu, bolanya kita pindahkan. Tolong geser ke dekat mercusuar.
? geser bola 1.1 .3
G Bayangan bola berubah lagi. Kila tertawa dan melompat-lompat bersama bayangannya sendiri.
K Halo, bayangan panjang! Sampai jumpa besok siang waktu kamu pendek lagi.
L Setiap hari matahari terbit dan terbenam dengan teratur. Allah yang mengaturnya.
T Karena teratur, orang zaman dulu bisa membaca waktu dari bayangan tongkat.
G Besok pagi, berdirilah di halaman dan minta seseorang mengukur bayanganmu dengan langkah kaki. Ukur lagi saat siang.
G Kapan bayanganmu paling pendek?`,

C08:`+ awan -.2 -.8 1.2
+ mancur 1.8 -.6
+ bunga -1.8 .1
G Setetes air tinggal di laut. Tubuhnya kecil, jernih, dan bulat. Kita panggil saja Tetes.
K Aku lihat! Ia berkilau di ujung ombak!
G Hari itu matahari bersinar terik. Tetes merasa hangat, makin hangat, lalu tubuhnya menjadi ringan.
T Itu namanya menguap. Air yang hangat berubah menjadi uap yang sangat halus.
L Halus sekali sampai tidak kelihatan. Aku sering merasakannya lewat di layarku.
G Tetes naik, naik, dan naik. Makin tinggi, udaranya makin dingin.
K Kasihan. Apa Tetes tidak punya selimut?
G Di atas sana Tetes bertemu ribuan titik air lain. Mereka berkumpul rapat-rapat, dan jadilah awan.
T Mendingin lalu menjadi titik air lagi, itu namanya mengembun.
K Awannya makin gemuk! Makin abu-abu!
L Muatannya penuh. Aku tahu rasanya.
G Akhirnya titik-titik air itu terlalu berat untuk melayang. Coba ketuk awannya.
? ketuk awan
G Tik. Tik. Tik. Hujan turun, dan Tetes meluncur paling depan!
K Hore! Tetes pulang!
G Tetapi Tetes tidak jatuh ke laut. Ia jatuh di atas tanah, di dekat akar bunga matahari.
T Bunganya haus. Awannya tolong digeser, supaya hujannya sampai ke bunga.
? geser awan -1.5 -.5
* awan
* bunga
G Bunga itu minum lewat akarnya. Sebagian air masuk ke tanah, mengalir ke sungai, lalu kembali ke laut.
L Selamat datang kembali, Tetes! Sudah keliling ke mana saja?
K Jadi air yang kuminum tadi pagi mungkin pernah menjadi awan?
T Mungkin sekali. Air di bumi berkeliling terus, tidak berhenti.
K Alhamdulillah. Aku jadi sayang mau membuang air.
G Laut, uap, awan, hujan, lalu laut lagi. Perjalanan itu sudah berlangsung sejak dahulu kala.
G Kalau hujan turun nanti, tebak, tetes yang di jendelamu dulu tinggal di mana?`,

C09:`+ kincir .2 -.6 1.5
+ kitiran -1.8 .2 1.2
G Kincir angin di bukit diam saja sejak pagi. Baling-balingnya tidak bergerak sedikit pun.
K Kincirnya malas! Dari tadi ia tidur terus.
T Coba kita periksa dulu. Mungkin ada yang macet.
G Tera memutar satu bilah dengan tangannya. Bilah itu bergerak dengan mudah, lalu berhenti lagi.
T Tidak macet. Jadi, kenapa ia tidak berputar?
L Kalian merasakan sesuatu? Layarku menggantung. Seperti jemuran.
K Aku tidak merasakan apa-apa.
L Nah, itu dia. Tidak ada yang terasa. Tidak ada angin.
K Oh! Kincirnya bukan malas. Ia menunggu angin.
T Angin adalah udara yang bergerak. Udaranya ada di sekitar kita, tapi sekarang sedang tenang.
K Kalau begitu, aku bisa membuat angin sendiri. Lihat kitiran kertas ini. Aku tiup, ya. Kamu bantu tiup, lalu ketuk kitirannya!
? ketuk kitiran
K Berputar! Angin dariku kecil, tapi cukup untuk kitiran.
T Untuk kincir sebesar itu, kita butuh angin yang jauh lebih besar.
G Mereka duduk di rumput dan menunggu. Awan bergeser pelan. Lalu ujung rumput mulai bergoyang.
L Teman-teman, layarku terisi! Anginnya datang dari laut!
G Wuuush. Coba ketuk kincirnya sekarang.
? ketuk kincir
K Kincirnya bangun! Cepat sekali!
T Di dalamnya ada roda gigi yang ikut berputar. Dulu orang memakainya untuk menggiling gandum.
K Sekarang untuk membuat listrik juga, kan?
T Betul. Angin tidak kelihatan, tapi kita bisa melihat apa yang digerakkannya.
L Allah yang mengirim angin. Kincir hanya perlu siap ketika anginnya tiba.
K Maaf, Kincir. Tadi aku bilang kamu malas. Ternyata aku yang belum tahu.
G Sebelum menyebut seseorang malas, coba cari tahu dulu apa yang sedang ia tunggu.
G Dari mana kamu tahu ada angin di luar jendelamu sekarang?`,

C10:`+ eskrim -.8 .3 1.2
+ pohon 1.8 -.6 1.3
G Kila mendapat es krim tiga warna. Ia meletakkannya di atas batu yang cerah.
K Aku mau memandangnya dulu. Cantik sekali. Merah muda, putih, dan cokelat.
T Jangan terlalu lama memandang, Kila. Mataharinya terik.
K Sebentar saja. Aku mau memanggil Lipat supaya ia melihat juga.
> K -2 -.4
G Kila berlari ke tepi pulau. Ia bercerita panjang sekali. Tentang warnanya, bentuknya, dan sendoknya.
L Jadi, di mana es krimnya?
K Di sana! Lho, kok miring?
* eskrim
G Tes. Tes. Es krim itu mulai menetes ke batu.
> K -1.4 .5
K Es krimku menangis!
T Bukan menangis. Ia meleleh. Panas dari matahari masuk ke es krim, lalu yang padat berubah menjadi cair.
K Bisa dibekukan lagi, kan?
T Bisa, kalau dimasukkan lagi ke tempat yang sangat dingin. Tapi rasanya tidak akan selembut tadi.
L Kalau begitu, cepat selamatkan! Mana tempat yang lebih sejuk?
T Di bawah pohon. Ayo geser es krimnya ke tempat teduh.
? geser eskrim 1.3 .4
G Di bawah pohon udaranya lebih sejuk. Tetesannya melambat.
K Sekarang ia bertahan. Tapi tetap menetes sedikit-sedikit.
T Teduh hanya memperlambat. Udara di sekitarnya masih lebih hangat daripada es krim.
K Berarti pilihan terbaiknya cuma satu.
L Apa itu?
K Dimakan sekarang! Bismillah. Tera, ini sendok untukmu.
? ketuk eskrim
T Terima kasih. Enak! Alhamdulillah.
L Aku titip cerita rasanya saja. Kalau kertas kena es krim, nanti lengket.
G Padat menjadi cair karena panas. Cair menjadi padat karena dingin. Kamu bisa melihatnya di dapur setiap hari.
G Coba taruh satu es batu di piring. Tebak dulu, berapa lama sampai habis meleleh?`,

C11:`+ perahu .1 -1.2 1
+ bola -1.2 .5
+ balok 1.3 .3
G Kila menemukan selembar kertas. Ia melipatnya sekali, dua kali, tiga kali, sampai menjadi perahu.
K Selesai! Lipat, lihat, ini adikmu!
L Halo, Adik! Hidungnya mirip aku.
T Apakah ia bisa mengapung? Ia kan dari kertas.
L Aku juga dari kertas, tapi sudah dilapisi lilin. Air tidak bisa meresap.
K Kita coba saja. Bismillah. Ketuk perahunya, supaya berlayar.
? ketuk perahu
G Perahu kecil itu mengapung. Ia bergoyang, lalu berdiri tegak.
K Ia bisa! Sekarang aku mau mencoba kertas yang diremas. Kertasnya kan sama.
G Kila meremas selembar kertas menjadi gumpalan. Awalnya gumpalan itu mengapung. Lama-lama ia basah, lalu pelan-pelan tenggelam.
K Kok bisa beda? Padahal kertasnya sama besar.
T Bentuknya yang berbeda. Perahu punya lambung yang lebar dan kosong di dalam. Ia mendorong banyak air ke samping.
L Dan air mendorong balik ke atas. Aku merasakannya setiap hari di perutku.
K Jadi kapal besi yang besar bisa mengapung karena bentuknya juga?
T Betul. Besi yang utuh akan tenggelam. Besi yang dibentuk seperti mangkuk besar bisa mengapung.
L Sekarang bagian serunya. Berapa banyak muatan yang bisa dibawa adikku?
K Kita coba bolanya. Tolong geser bola ke dekat perahu.
? geser bola -.6 -.9
G Perahu turun sedikit, tapi tetap mengapung.
T Kalau muatannya terus ditambah, airnya akan masuk lewat tepi. Jadi kita harus tahu kapan berhenti.
L Kapten yang baik menghitung muatan sebelum berangkat. Bukan di tengah laut.
K Aku catat. Satu bola aman. Setumpuk balok, jangan.
* perahu
L Selamat berlayar, Dik. Jangan jauh-jauh, kertasmu belum dilapisi lilin!
G Bentuk yang tepat membuat benda berat pun bisa mengapung.
G Di ember mandi nanti, tebak dulu. Sendok, tutup botol, dan sabun. Mana yang mengapung?`,

C12:`+ bulan 1.6 -1 1.2
+ mobil -.6 .4 1.1
+ pohon -2.1 -.7
G Malam ini mereka pulang dari rumah kakek jam. Bulan sudah tinggi di atas teluk.
K Tera, bulannya ikut kita!
T Ikut bagaimana?
K Tadi di dekat pohon ia ada di sana. Sekarang kita sudah jalan jauh, ia masih di sana juga!
L Dari sini juga sama. Aku berlayar, bulan ikut berlayar.
K Masa bulan ikut aku dan ikut Lipat juga? Ia harus memilih dong.
T Ayo kita coba. Jalankan mobilnya, dan perhatikan pohonnya.
? ketuk mobil
K Pohonnya cepat sekali lewat! Ada di depan, lalu tahu-tahu sudah di belakang.
T Karena pohonnya dekat. Sekarang lihat rumah di seberang teluk.
K Rumahnya bergeser juga, tapi pelan.
T Karena lebih jauh. Makin jauh sebuah benda, makin sedikit ia tampak bergeser saat kita berjalan.
K Berarti bulan jauh sekali!
T Sangat jauh. Kalau ada jalan ke sana dan kita naik mobil siang dan malam, perlu berbulan-bulan untuk sampai.
L Jadi ia tidak mengikuti siapa-siapa. Ia hanya terlalu jauh untuk kelihatan tertinggal.
K Aku agak kecewa. Kukira ia menemaniku.
T Coba lihat begini. Kakek jam di rumahnya melihat bulan yang sama. Teman-teman di pulau lain juga.
G Kila menengadah. Coba ketuk bulannya, supaya terlihat lebih terang.
? ketuk bulan
K Jadi malam ini kita semua memandang bulan yang sama?
L Semua yang sedang malam dan langitnya cerah.
T Cahayanya pun bukan miliknya sendiri. Bulan memantulkan cahaya matahari.
K Matahari sudah tidur, tapi cahayanya masih sampai lewat bulan. Masya Allah.
G Bulan beredar dengan teratur. Karena itulah orang bisa menghitung bulan dan tahun, juga awal Ramadan.
G Malam ini, coba intip ke luar. Bulannya berbentuk apa?`,

C13:`+ tenda .3 -.5 1.4
+ lentera -1.7 .6 .9
G Malam itu mereka berkemah di halaman. Tenda sudah berdiri, dan langit penuh bintang.
K Ini malam paling seru! Aku menyalakan lampuku, ya.
G Klik. Lampu Kila tidak menyala. Klik, klik. Tetap gelap.
K Lampuku habis! Tera? Tera, kamu di mana?
T Aku di sini, di sebelahmu. Coba ulurkan tanganmu.
G Kila mengulurkan tangan. Ada tangan Tera di sana. Hangat dan tidak pergi ke mana-mana.
K Aku takut. Aku tidak bisa melihat apa-apa.
T Boleh takut. Aku juga pernah. Yuk, kita tarik napas pelan-pelan. Masuk, lalu keluar.
G Satu tarikan napas. Dua. Tiga.
L Teman-teman, sambil bernapas, kita berdoa. Allah selalu menjaga kita, siang dan malam.
K Aamiin. Rasanya sedikit lebih tenang.
T Sekarang buka matamu lebar-lebar. Tunggu sebentar. Mata butuh waktu untuk terbiasa dengan gelap.
K Eh, aku mulai melihat tenda. Itu atapnya, itu pintunya.
T Bendanya sama seperti tadi siang. Hanya cahayanya yang pergi.
L Aku ingat, ada lentera cadangan di dekat Kila. Coba ketuk lenteranya.
? ketuk lentera
K Terang! Semuanya masih di tempatnya!
T Ayo taruh lenteranya di depan tenda, supaya kita mudah menemukan jalan.
? geser lentera -.6 .5
* tenda
K Dan bayangan besar yang tadi kukira raksasa...
T Itu tendanya. Kan tadi kita sendiri yang mendirikannya.
K Hihi. Aku takut pada tenda buatanku sendiri.
L Coba matikan lenteranya sebentar. Lihat ke atas. Kalau terlalu terang, bintang yang kecil tidak kelihatan.
K Wah, banyak sekali. Ternyata gelap juga punya sesuatu untuk ditunjukkan.
G Berani bukan berarti tidak pernah takut. Berani itu tetap bernapas, berdoa, lalu mencari jalan.
G Kalau kamu bangun di malam hari dan merasa takut, siapa yang bisa kamu panggil?`,

C14:`+ balok 0 .1 1.5
+ kastel 1.9 -1
G Kila ingin membuat menara yang tinggi. Setinggi kastel di ujung sana.
K Aku mulai. Satu, dua, tiga, empat, lima!
G Kila menyusunnya cepat sekali. Menaranya miring ke kiri.
* balok
G Bruk! Menara pertama roboh.
K Tidak apa-apa. Aku susun lagi. Lebih cepat!
T Kila, kamu mau tahu kenapa tadi roboh?
K Nanti saja! Satu, dua, tiga!
* balok
G Bruk! Menara kedua roboh. Kali ini Kila duduk dan memeluk lututnya.
K Aku tidak bisa. Aku memang tidak pandai membuat menara.
L Hei, Kila. Tahu tidak, berapa kali aku dilipat sebelum jadi perahu?
K Satu kali?
L Sebelas. Yang pertama jadi topi. Yang kelima jadi entah apa.
G Kila tertawa sedikit.
T Menaramu roboh dua kali, berarti kamu sudah punya dua petunjuk. Coba ingat, roboh ke arah mana?
K Ke kiri. Dua-duanya ke kiri.
T Kenapa ke kiri?
G Kila memeriksa lantai. Ternyata ada batu kecil di bawah balok sebelah kanan. Alasnya miring!
K Aku menemukan penyebabnya! Batunya kupindahkan dulu. Lalu balok terbesar di bawah.
T Bagus. Yang ini jangan buru-buru.
K Bismillah. Pelan-pelan. Bantu aku, ya. Ketuk baloknya.
? ketuk balok
G Satu balok. Periksa. Dua balok. Periksa. Tiga, empat, lima.
K Ia berdiri! Tera, Lipat, ia berdiri!
L Tapi judul ceritanya roboh tiga kali, lho.
K Hah? Mana yang ketiga?
* balok
G Bruk! Angin lewat, dan menara itu roboh lagi. Semua terdiam. Lalu Kila tersenyum.
K Tidak apa-apa. Sekarang aku sudah tahu caranya. Ayo, sekali lagi!
? ketuk balok
G Setiap kali gagal, ada satu hal yang kita ketahui dan tadi belum. Itu bukan kembali ke awal.
G Apa yang sedang kamu pelajari sekarang? Sudah berapa kali kamu mencobanya?`,

C15:`+ pohon .8 -.6 1.7
+ layangan -1.4 .4 1.1
G Angin sore sedang bagus. Kila menerbangkan layang-layang barunya.
K Naik, naik! Ayo ketuk layangannya supaya terbang.
? ketuk layangan
K Tinggi sekali! Lihat ekornya menari!
G Tiba-tiba angin berbelok. Layang-layang itu menukik, lalu tersangkut di pohon apel.
K Aduh! Layanganku! Aku tarik saja kuat-kuat!
T Tunggu, Kila! Kalau ditarik keras, kertasnya bisa robek.
K Kalau begitu aku panjat pohonnya!
T Dahannya kecil. Kamu bisa jatuh. Coba duduk dulu di sini.
> K -.6 .7
G Kila duduk. Napasnya masih cepat. Tera ikut duduk di sebelahnya dan tidak berkata apa-apa.
K Aku marah pada anginnya.
T Aku mengerti.
G Mereka memandang pohon itu bersama-sama. Setelah napasnya pelan, Kila mulai melihat hal lain.
K Talinya melilit di satu dahan saja. Bukan di semuanya.
T Nah. Kalau dahan itu digoyang pelan, mungkin ia lepas sendiri.
K Tapi kita tidak sampai.
L Butuh tiang yang panjang? Aku punya! Tiang layarku bisa menjangkau dahan itu.
K Lipat! Kenapa aku tidak meminta tolong dari tadi?
L Karena tadi kamu sibuk menarik.
G Lipat mendekat ke tepi. Dengan ujung tiangnya, ia menggoyang dahan. Coba ketuk pohonnya untuk membantu.
? ketuk pohon
G Srek, srek. Satu lilitan lepas. Dua lilitan lepas. Layang-layang itu turun melayang.
* layangan
K Utuh! Tidak robek sedikit pun. Alhamdulillah. Terima kasih, Lipat. Terima kasih, Tera.
T Kamu yang menemukan lilitannya. Kami hanya membantu.
K Aku mau menerbangkannya lagi. Tapi di tempat yang jauh dari pohon. Tolong geser layangannya ke sana.
? geser layangan -2 .2
G Saat kesal, badan ingin cepat-cepat menarik. Duduk sebentar membuat mata bisa melihat lagi.
G Siapa yang biasanya kamu mintai tolong kalau ada yang tersangkut?`,

C16:`+ roket .2 -.4 1.4
+ awan -1.7 -.9
G Hari ini roket kecil akan berangkat. Semua sudah siap. Kila bahkan sudah menghitung mundur sejak sarapan.
K Tiga, dua, satu! Berangkat!
T Belum, Kila. Kita harus memeriksa daftar dulu.
K Daftar lagi?
T Bahan bakar?
L Penuh!
T Pintu?
K Tertutup rapat.
T Cuaca?
G Mereka menengadah. Di atas laut ada awan gelap yang bergerak mendekat.
* awan
T Hujan dan angin kencang. Roketnya harus menunggu.
K Tapi aku sudah menunggu dari pagi!
T Aku tahu. Aku juga ingin melihatnya terbang. Tapi kalau kita memaksa, roketnya bisa terdorong angin dan rusak.
G Kila menghentakkan kaki. Lalu ia menghela napas panjang.
K Menunggu itu susah.
L Kalau aku menunggu ombak tenang, aku biasanya mengerjakan hal kecil. Memeriksa tali. Merapikan dek.
K Hal kecil, ya. Baiklah. Aku mau mengelap jendela roketnya.
> K -.7 .3
G Kila mengelap jendela. Lalu mengelap pintu. Lalu ia menemukan sesuatu.
K Tera! Baut di sini longgar!
T Coba kulihat. Wah, kamu benar. Kalau tadi kita berangkat, baut ini bisa lepas.
K Jadi untung kita menunggu.
G Mereka mengencangkan baut itu bersama-sama. Sementara itu, awan gelap mulai bergeser. Bantu dorong awannya ke samping, ya.
? geser awan -2.3 -1.2
T Langitnya cerah. Angin pelan. Baut kencang. Semua siap.
K Bismillah. Hitung bersamaku! Lima, empat, tiga, dua, satu!
? ketuk roket
L Terbang! Lurus sekali!
K Selamat jalan, Roket! Jendelamu bersih, jadi kamu bisa melihat bintang.
G Sabar bukan duduk diam dan cemberut. Sabar itu menahan diri, sambil mengerjakan yang bisa dikerjakan.
G Kalau kamu sedang menunggu, hal kecil apa yang bisa kamu lakukan?`,

C17:`+ kereta -.9 .3 1.2
+ kincir 2 -1 1.1
+ semangka 1.4 .5
G Kereta kecil harus mengantar bekal ke puncak bukit. Di depannya ada tanjakan yang panjang.
K Ayo, Kereta! Kamu pasti bisa! Ketuk keretanya supaya berangkat.
? ketuk kereta
G Jes, jes, jes. Kereta naik. Lalu makin pelan. Makin pelan. Dan berhenti di tengah jalan.
K Yah. Ia mundur lagi.
L Mungkin keretanya terlalu kecil.
T Atau muatannya terlalu berat untuk sekali jalan. Coba kita lihat apa saja yang dibawa.
G Di gerbong ada tiga semangka besar, dua peti roti, dan satu tong air.
K Banyak sekali! Kenapa dibawa semuanya sekaligus?
T Supaya cepat selesai. Tapi malah tidak sampai-sampai.
L Aku tahu rasanya. Kalau muatanku penuh, aku berlayar dua kali. Lebih lama, tapi sampai.
K Berarti kita bagi dua! Semangkanya tinggal dulu di bawah. Tolong geser semangkanya ke samping, ya.
? geser semangka 2.2 .8
T Sekarang gerbongnya lebih ringan. Dan kita ambil ancang-ancang dari jalan yang datar.
K Bismillah. Ayo, Kereta. Sedikit demi sedikit!
? ketuk kereta
G Jes, jes, jes. Pelan, tapi tidak berhenti. Satu tiang terlewati. Dua tiang. Tiga tiang.
K Jangan lihat puncaknya. Lihat tiang yang berikutnya saja!
T Bagus, Kila. Satu tiang lagi. Satu lagi.
G Dan akhirnya, sampailah kereta itu di puncak!
* kereta
L Alhamdulillah! Masih ada semangka di bawah, lho.
K Kita turun dan naik lagi. Sekarang kita sudah tahu caranya.
G Perjalanan kedua terasa lebih mudah. Sore itu semua bekal tiba dengan selamat.
G Pekerjaan yang besar bisa dibagi menjadi beberapa perjalanan kecil. Yang penting terus bergerak.
G Kalau kamar sedang berantakan sekali, bagian mana yang bisa kamu rapikan lebih dulu?`,

C18:`+ yoyo -.4 .3 1.3
+ gasing 1.2 .4 1.2
G Tera pandai memutar gasing. Lipat pandai membaca angin. Kila memandangi yoyo di tangannya.
K Aku tidak bisa main yoyo. Dari tadi talinya kusut terus.
T Sudah berapa kali kamu coba?
K Empat kali! Sudah banyak. Aku memang tidak bisa.
L Kila, kalimatmu kurang satu kata.
K Kurang kata apa?
L Kata belum. Aku belum bisa.
K Aku belum bisa. Hmm. Rasanya beda.
T Karena tidak bisa itu seperti pintu yang dikunci. Belum bisa itu seperti jalan yang masih panjang.
K Tapi kamu langsung bisa main gasing, Tera.
T Siapa bilang? Coba ketuk gasingnya. Aku ceritakan sambil ia berputar.
? ketuk gasing
T Minggu pertama, gasingku menggelinding ke laut. Minggu kedua, ia berputar terbalik. Lipat saksinya.
L Aku yang mengambilnya dari laut. Tujuh kali.
K Tujuh kali! Kamu tidak pernah cerita.
T Orang sering melihat waktu kita sudah bisa. Mereka tidak melihat waktu kita belum bisa.
G Kila memegang yoyonya lagi. Ia memperhatikan talinya.
K Tadi aku melemparnya terlalu keras. Aku coba lebih pelan. Bismillah. Ketuk yoyonya bersamaku.
? ketuk yoyo
G Yoyo itu turun, turun, lalu naik setengah jalan.
K Setengah! Tadi tidak naik sama sekali!
L Itu namanya kemajuan. Catat di buku!
K Sekali lagi. Pelan, lalu tarik sedikit di ujungnya.
? ketuk yoyo
G Turun sampai ke bawah, lalu naik sampai ke tangan. Kila melompat kegirangan.
K Alhamdulillah! Aku bisa! Eh, sebenarnya aku bisa satu kali. Aku belum bisa sepuluh kali.
T Nah, sekarang kata belum itu sudah jadi temanmu.
G Kita semua sedang belajar sesuatu. Yang membedakan hanya di bagian jalan mana kita sekarang.
G Coba sebut satu hal yang belum bisa kamu lakukan. Lalu katakan, aku belum bisa, tapi aku sedang belajar.`,

C19:`+ semangka 0 .3 1.4
+ rumah 1.9 -.9
+ pohon -2 -.8
G Kila menerima satu semangka besar dari kakek jam. Beratnya hampir sama dengan dirinya.
K Semangka ini untukku! Aku akan makan semuanya sendiri.
T Semuanya?
K Semuanya. Hari ini, besok, dan lusa.
L Semangka yang sudah dipotong tidak tahan lama, lho. Besok sudah tidak segar.
G Kila berpikir. Ia mengetuk semangka itu. Tung, tung. Bunyinya penuh.
K Kalau kubelah dua, satu untukku, satu untuk Tera.
T Terima kasih! Lipat bagaimana?
L Aku cukup mencium wanginya.
K Tidak bisa begitu. Kalau dibelah empat, ada satu untuk Lipat juga. Biar ia bawa untuk para penjaga mercusuar.
T Masih ada satu potong lagi.
G Kila menengok ke rumah di seberang jalan. Lampunya menyala. Tetangga baru mereka baru pindah kemarin.
K Kita antar ke tetangga baru! Mereka pasti lelah membereskan rumah.
T Ide yang baik. Ayo kita belah. Bismillah. Ketuk semangkanya.
? ketuk semangka
G Krak! Merah, segar, dan berair. Empat potong yang sama besar.
K Yang ini paling bagus. Yang ini saja untuk tetangga.
T Kamu memberi yang paling bagus?
K Kalau aku yang baru pindah, aku ingin mendapat yang bagus. Tolong geser semangkanya ke depan rumah.
? geser semangka 1.3 .3
G Kila mengetuk pintu dan memberi salam. Pintu dibuka, dan dari dalam terdengar tawa gembira.
? ketuk rumah
K Mereka senang sekali! Mereka bilang nanti sore mau main ke sini.
L Tadi pagi kamu punya satu semangka. Sekarang kamu punya satu potong semangka dan teman baru.
K Aneh, ya. Semangkaku berkurang, tapi rasanya aku punya lebih banyak. Alhamdulillah.
G Mereka duduk bertiga di bawah pohon dan makan bersama. Bijinya dikumpulkan untuk ditanam.
G Kalau kamu punya sesuatu yang enak hari ini, siapa yang ingin kamu ajak berbagi?`,

C20:`+ awan 0 -.9 1.4
+ ayunan 1.9 -.6
+ bunga -1.8 .2
G Hari ini hari bermain. Kila sudah menyiapkan daftar. Ayunan, bola, lalu layang-layang.
K Nomor satu, ayunan!
G Tik. Setetes air jatuh di atas kepalanya. Tik, tik, tik.
? ketuk awan
K Tidak! Jangan hujan! Ini kan hari mainku!
T Ayo berteduh dulu.
G Mereka duduk di teras. Kila cemberut sambil melihat daftarnya yang basah.
K Hujan selalu datang di waktu yang salah.
L Salah untuk siapa?
K Untukku!
L Coba lihat ke halaman. Kamu lihat bunga matahari itu? Sudah seminggu ia menunduk.
G Kila memperhatikan. Air hujan menetes ke tanah di dekat akarnya. Perlahan, daunnya terangkat.
* bunga
K Ia minum.
T Sumur juga terisi. Minggu lalu embernya hampir tidak menyentuh air.
L Dan pelanggan pertamaku pagi ini petani di seberang. Ia menunggu hujan sejak bulan lalu.
K Jadi hujannya tidak salah waktu. Daftarku saja yang belum tahu.
T Ada doa pendek saat turun hujan. Kita meminta hujan yang bermanfaat.
K Ya Allah, jadikanlah hujan ini bermanfaat. Aamiin.
G Setelah berdoa, Kila membalik daftarnya. Di bagian belakang, ia menulis daftar baru.
K Daftar hari hujan. Satu, mendengarkan bunyi atap. Dua, membuat perahu kertas.
L Aku suka nomor dua!
K Tiga, menunggu pelangi!
G Hujan mulai reda, dan matahari mengintip. Geser awannya sedikit supaya cahayanya lewat.
? geser awan -1.6 -1.1
+ pelangi .4 -1.2 1.3
* pelangi
K Itu dia! Nomor tiga datang sendiri!
T Kalau tadi tidak hujan, pelangi ini tidak akan ada.
K Terima kasih, hujan. Alhamdulillah. Besok aku main ayunan, dan tanahnya pasti wangi.
G Sesuatu yang mengganggu rencana kita bisa jadi jawaban untuk harapan orang lain.
G Kalau hujan turun saat kamu ingin bermain, apa isi daftar hari hujanmu?`,

C21:`+ kejutan 0 .3 1.2
+ rumah -1.8 -.8 1.1
+ mercusuar 2 -1
G Penjaga mercusuar sedang lelah. Setiap malam ia menjaga lampu supaya kapal tidak tersesat.
K Aku ingin memberinya hadiah. Aku sudah membuat kotak kejutan.
T Bagus sekali! Kamu sudah menulis namamu?
K Tentu! Dari Kila. Besar-besar, pakai warna merah. Supaya semua orang tahu aku yang membuatnya.
L Memangnya hadiahnya untuk siapa?
K Untuk penjaga mercusuar.
L Lalu tulisannya untuk siapa?
G Kila memandang tulisan merahnya. Ia terdiam cukup lama.
K Sepertinya tulisannya untuk aku.
T Memberi nama tidak salah, Kila. Hanya saja, coba tanyakan dalam hati. Apa yang paling kamu inginkan?
K Aku ingin ia senang. Tapi aku juga ingin dipuji.
T Terima kasih sudah jujur. Aku pun kadang begitu.
K Bagaimana kalau kita coba tanpa nama? Allah kan tahu siapa yang memberi.
L Hadiah rahasia! Aku suka. Kita antar diam-diam.
> K .7 .6
G Malam itu mereka berjalan berjingkat. Geser kotaknya ke depan mercusuar, pelan-pelan saja.
? geser kejutan 1.4 .2
K Ssst. Sekarang kita sembunyi di balik rumah.
> K -1.2 .4
> T -2 .6
G Tidak lama kemudian, tutup kotak itu terbuka. Coba ketuk kotaknya.
? ketuk kejutan
G Hop! Bintang kecil melompat keluar. Terdengar tawa dari puncak mercusuar. Lampunya berputar lebih terang.
* mercusuar
K Ia tertawa! Tera, ia tertawa!
T Kamu tidak ingin keluar dan bilang itu darimu?
K Ingin sedikit. Tapi rasanya lebih enak begini. Seperti menyimpan cahaya di dalam perutku.
L Kila, kamu kan lentera. Memang ada cahaya di dalam perutmu.
K Hihi. Sekarang ada dua.
G Kebaikan tetap kebaikan walaupun tidak ada yang bertepuk tangan. Allah melihat yang tersembunyi.
G Kebaikan rahasia apa yang bisa kamu lakukan besok, tanpa bercerita kepada siapa pun?`,

C22:`+ jembatan 0 -.2 1.5
G Di antara dua bukit ada sungai kecil. Jembatannya baru saja diperbaiki.
K Aku sudah menyeberang! Ayo, Tera, giliranmu!
> K 1.8 .4
G Tera berdiri di seberang. Jarumnya bergetar. Ia melihat ke bawah, lalu mundur satu langkah.
T Aku di sini saja.
K Ayo cepat! Gampang, kok! Aku saja bisa!
G Tera mundur satu langkah lagi. Kila bingung. Padahal ia sudah memberi semangat.
L Kila, coba tanya dulu apa yang ia rasakan.
K Tera, kamu takut?
T Sedikit. Jembatannya bergoyang. Dan kalau aku basah, jarumku bisa berkarat.
K Oh. Aku tidak tahu. Kukira kamu cuma lambat. Maaf, ya, tadi aku menyuruhmu cepat-cepat.
G Kila berjalan kembali menyeberangi jembatan. Ia berdiri di samping Tera.
> K -1 .5
K Apa yang bisa membuatmu lebih tenang?
T Kalau aku tahu jembatannya kuat.
K Kita periksa bersama. Ketuk jembatannya, dengarkan bunyinya.
? ketuk jembatan
G Tok, tok. Bunyinya padat. Paku-pakunya rapat. Talinya baru.
T Kuat. Tapi goyangnya?
L Aku akan berada tepat di bawah kalian. Kalau ada apa-apa, kalian jatuh ke dekku. Empuk!
K Dan aku berjalan di sebelahmu. Bukan di depan. Kita berhenti kapan pun kamu mau.
T Baik. Bismillah.
> T -.3 .3
> K .2 .5
G Satu langkah. Dua langkah. Tera berhenti di tengah. Kila ikut berhenti dan tidak berkata apa-apa.
T Dari sini kelihatan air terjun kecil.
K Aku tadi berlari, jadi tidak melihatnya.
T Ayo, lanjut. Bantu kami melangkah, ya. Ketuk jembatannya sekali lagi.
? ketuk jembatan
> T 1.6 .6
> K 1 .9
T Aku sampai! Alhamdulillah! Kakiku masih gemetar, tapi aku sampai!
L Kapal penyelamat boleh pulang? Hari ini tidak ada penumpang.
K Terima kasih sudah menunggu di bawah, Lipat.
G Menyemangati teman tidak selalu berarti menyuruhnya cepat. Kadang artinya kembali, lalu berjalan di sebelahnya.
G Siapa yang pernah menemanimu waktu kamu takut mencoba sesuatu?`,

C23:`+ buah .3 -.4 1.3
+ balok -1.4 .5
+ bola 1.6 .7
+ sumur -2 -.9
G Pesta kecil di halaman baru saja selesai. Kue habis, tawa masih terdengar, dan sampah ada di mana-mana.
K Wah, seru sekali! Ayo pulang. Aku mengantuk.
T Kila, lihat halamannya.
K Besok pagi juga ada yang membersihkan.
L Siapa?
G Kila membuka mulut, lalu menutupnya lagi. Ia tidak tahu siapa.
L Tadi ada bungkus kue yang jatuh ke air. Aku kira ubur-ubur. Hampir saja tersangkut di kemudiku.
K Maaf, Lipat. Itu mungkin punyaku.
T Kalau kita bertiga mulai sekarang, sebelum gelap pasti selesai.
K Baiklah. Bismillah. Mulai dari mana?
T Pisahkan dulu. Mainan, sisa makanan, dan kertas.
G Mereka mulai dari mainan. Geser bolanya ke dekat balok, ya, supaya mainannya berkumpul.
? geser bola -.8 .7
K Sekarang kulit buahnya. Dibuang ke tempat sampah?
T Kulit buah bisa jadi makanan untuk tanah. Kita kubur di dekat pohon. Lama-lama menjadi kompos.
K Sampah jadi makanan? Berputar, dong! Pohon memberi buah, kulitnya kembali ke pohon.
L Seperti air yang naik jadi awan, lalu turun lagi.
T Kertasnya kita ratakan. Sisi yang kosong masih bisa dipakai menggambar.
G Coba ketuk keranjang buahnya. Lihat, masih ada yang bisa disimpan untuk besok.
? ketuk buah
K Alhamdulillah, tidak jadi terbuang.
G Tinggal menyiram lantai. Timba air dari sumur, secukupnya saja.
? ketuk sumur
G Halaman itu bersih lagi. Rumputnya terlihat, dan udaranya segar.
K Aku baru sadar. Tadi aku capek karena bermain. Sekarang aku capek karena membersihkan. Tapi capek yang ini rasanya enak.
L Terima kasih dari laut. Tidak ada ubur-ubur palsu lagi.
T Besok kita bisa main di sini lagi.
G Bumi ini titipan. Kita boleh bermain sepuasnya, lalu kita rapikan untuk yang datang sesudah kita.
G Setelah makan camilan hari ini, ke mana bungkusnya pergi?`,

C24:`+ lentera -1.6 .6
+ tenda .3 -.7 1.4
+ bulan 1.9 -1
G Malam sudah datang. Ombak berjalan pelan, dan satu per satu lampu di seberang teluk dipadamkan.
K Aku belum mengantuk. Aku masih mau main.
G Lalu Kila menguap. Panjang sekali.
T Mulutmu bilang belum, tapi matamu bilang sudah.
L Aku punya permainan yang bisa dimainkan sambil berbaring. Namanya tiga terima kasih.
K Bagaimana caranya?
L Sebutkan tiga hal baik dari hari ini. Boleh yang kecil.
G Kila berbaring di depan tenda dan memandang langit.
> K -.7 .5
K Satu. Tadi pagi rotiku hangat.
T Satu. Aku menemukan bautku yang hilang.
L Satu. Ada angin yang mengantarku pulang.
G Kamu juga boleh ikut. Apa hal baikmu yang pertama? Pikirkan, lalu ketuk bulannya.
? ketuk bulan
K Dua. Tera menungguku waktu aku mengikat tali.
T Dua. Kila membagi jeruknya, dan memberiku yang manis.
L Dua. Kalian melambai dari dermaga.
G Yang kedua untukmu. Siapa yang baik kepadamu hari ini?
K Tiga. Aku sehat, dan kita bertiga ada di sini.
T Tiga. Sama.
L Tiga. Sama juga.
K Alhamdulillah untuk semuanya.
T Kila, ada yang ingin kamu perbaiki besok?
K Tadi aku berbicara keras kepada Tera. Besok aku mau lebih lembut. Maaf, ya.
T Sudah kumaafkan dari tadi.
G Lampunya kita redupkan. Ketuk lenteranya.
? ketuk lentera
L Sebelum tidur, kita berdoa. Dengan nama Allah kita tidur, dan dengan nama Allah kita bangun.
K Aamiin. Selamat tidur, Tera. Selamat tidur, Lipat.
T Selamat tidur, Kila.
G Ombak berbisik. Bintang berkelip. Napas mereka menjadi pelan, pelan, pelan.
G Selamat tidur juga untukmu. Terima kasih sudah menemani mereka. Assalamu’alaikum.`
}
const peran={G:'guru',K:'kila',T:'tera',L:'lipat'}
/** Uraikan satu cerita menjadi langkah: {jenis:'kata',role,text,clip} atau perintah panggung. */
export function langkahCerita(id){
  let n=0
  return naskah[id].split('\n').map(b=>{
    const [tanda,...sisa]=b.split(' '),angka=sisa.slice(1).map(Number)
    if(peran[tanda]){const k=id+'-'+String(++n).padStart(2,'0');return {jenis:'kata',role:peran[tanda],text:sisa.join(' '),clip:'voices/cerita-'+k,kunci:k}}
    if(tanda==='?')return {jenis:sisa[0],benda:sisa[1],...(sisa[0]==='geser'?{x:+sisa[2],z:+sisa[3]}:{})}
    if(tanda==='>')return {jenis:'jalan',siapa:peran[sisa[0]],x:angka[0],z:angka[1]}
    return {jenis:{'+':'muncul','-':'pergi','*':'gerak'}[tanda],benda:sisa[0],x:angka[0],z:angka[1],besar:angka[2]||1}
  })
}
export const daftarCerita=Object.keys(naskah)
