// Naskah Lab Kila. Huruf pertama kalimat adalah pembicaranya: K Kila, T Tera.
// benda: [nama, yang terlihat dari dekat, yang terlihat di kaca pembesar].
// misi: tebak dulu (boleh tidak ada), lalu kerjakan tugasnya, lalu baca penjelasannya. Pilihan pertama selalu hasil yang benar; layar yang mengacaknya.
export const umum={
  cocok:'K Tebakanmu cocok!',
  beda:'K Hasilnya lain dari tebakan kita. Itulah gunanya mencoba.',
  ketuk:'K Ketuk benda yang bertanda untuk melihatnya dari dekat.',
  bebas:'K Semua misi selesai! Kamu boleh terus mencoba, atau tekan Selesai.'
}
export const naskah={
X0:{
  benda:{
    kayu:['Balok kayu','T Ini balok kayu. Kayu lebih ringan daripada air yang sebesar dirinya, jadi ia terapung.','T Di dalam kayu ada banyak rongga kecil berisi udara. Itu yang membuatnya ringan.'],
    batu:['Batu','T Batu ini kecil, tapi berat. Air tidak kuat menopangnya, jadi ia tenggelam.','T Di dalam batu, butirannya rapat sekali. Hampir tidak ada ruang untuk udara.'],
    apel:['Apel','T Apel juga terapung. Hanya sedikit bagiannya yang muncul di atas air.','T Kira-kira seperempat isi apel adalah udara. Rongganya sangat kecil, jadi tidak terlihat.'],
    plastisin:['Plastisin','T Bentuk bola tenggelam, bentuk perahu terapung. Padahal plastisinnya sama banyak.','T Perahu punya ruang yang lebar. Ia mendesak lebih banyak air, lalu air mendorong balik lebih kuat.'],
    selam:['Kapal selam','T Kapal selam punya tangki di dalamnya. Tangki itu bisa diisi air atau udara.','T Air masuk, kapalnya jadi berat dan turun. Udara ditiupkan, airnya keluar, dan kapalnya naik.'],
    air:['Air','T Air selalu mendorong benda ke atas. Coba tekan bola ke dalam ember, pasti terasa dorongannya.','T Air menekan dari segala arah. Tekanan dari bawah lebih kuat, jadi benda terdorong ke atas.']},
  misi:[
    {ringkas:'Masukkan kayu dan batu',tebak:'K Ada balok kayu yang besar dan batu yang kecil. Mana yang akan terapung?',opsi:['Balok kayu','Batu'],gambar:['kayu','batu'],
      tugas:'K Geser keduanya ke dalam air, lalu lihat.',jelas:'T Kayunya besar, tapi terapung. Batunya kecil, tapi tenggelam. Jadi besar kecilnya saja belum cukup untuk menebak.'},
    {ringkas:'Buat plastisin terapung',tebak:'K Bola plastisin ini tenggelam. Kalau dibentuk jadi perahu, apa yang terjadi?',opsi:['Terapung','Tenggelam'],gambar:['apung','tenggelam'],
      tugas:'K Tekan tombol bentuk, lalu masukkan perahunya ke air.',jelas:'T Perahu mendesak lebih banyak air. Air mendorong balik, dan perahunya terapung.'},
    {ringkas:'Menyelam, lalu naik lagi',
      tugas:'K Sekarang kapal selam. Buat dia menyelam sampai dasar, lalu naik lagi.',jelas:'T Diisi air, ia turun. Diisi udara, ia naik. Kapal selam sungguhan juga bekerja seperti itu.'}]},
Y0:{
  benda:{
    matahari:['Matahari','T Matahari selalu bersinar. Waktu malam pun ia tetap bersinar, di sisi Bumi yang lain.','T Matahari adalah bola gas yang sangat panas. Lebih dari sejuta Bumi bisa muat di dalamnya.'],
    bumi:['Bumi','T Bumi berputar seperti gasing, terus-menerus. Kita ikut berputar, tapi tidak terasa.','T Bumi berputar ke arah timur. Karena itu Matahari terlihat terbit di timur.'],
    rumah:['Rumah robot','T Ini rumah robot. Saat menghadap Matahari, di sini siang. Saat membelakanginya, di sini malam.','T Dari halaman rumah, Matahari tampak berjalan di langit. Sebenarnya rumahnya yang ikut berputar.'],
    senja:['Batas siang dan malam','T Di garis ini langit berwarna jingga. Di satu sisi fajar, di sisi yang lain senja.','T Garis ini terus bergeser. Saat di sini petang, di tempat lain orang baru bangun.'],
    bulan:['Bulan','T Bulan tidak punya cahaya sendiri. Ia terang karena disinari Matahari.','T Permukaan Bulan penuh kawah, bekas ditabrak batu dari angkasa.']},
  misi:[
    {ringkas:'Buat rumahnya siang',
      tugas:'K Rumah robot masih gelap. Putar Bumi dengan jarimu sampai rumahnya terang.',jelas:'T Rumahnya menghadap Matahari, jadi di sana siang.'},
    {ringkas:'Buat rumahnya malam',tebak:'K Kalau rumahnya membelakangi Matahari, apa yang terjadi?',opsi:['Jadi malam','Tetap siang'],gambar:['malam','siang'],
      tugas:'K Putar lagi sampai rumahnya membelakangi Matahari.',jelas:'T Mataharinya tidak padam. Rumahnya yang sekarang berada di sisi gelap.'},
    {ringkas:'Satu putaran penuh',
      tugas:'K Tahan tombol putar sampai Bumi berputar satu kali penuh.',jelas:'T Satu putaran penuh itu sehari semalam, dua puluh empat jam.'}]},
X1:{
  benda:{
    matahari:['Matahari','T Panas Matahari mengangkat air dari laut ke langit. Tanpa panas itu, tidak ada hujan.','T Matahari juga menghangatkan udara. Udara hangat naik, udara dingin menggantikannya, dan terasalah angin.'],
    laut:['Laut','T Laut menyimpan hampir semua air di Bumi. Dari sinilah sebagian besar hujan bermula.','T Saat hangat, butir air yang bergerak paling cepat lepas dari permukaan. Itulah penguapan.'],
    awan:['Awan','T Awan bukan kapas. Awan terbuat dari titik air yang sangat kecil dan ringan.','T Uap air yang naik menjadi dingin, lalu menempel pada debu halus. Jadilah titik-titik awan.'],
    hujan:['Hujan','T Titik air di awan saling menempel. Kalau sudah cukup berat, jatuhlah sebagai hujan.','T Tetes hujan yang kecil bentuknya bulat, bukan lancip seperti gambar air mata.'],
    sungai:['Sungai','T Air hujan mengalir dari gunung ke sungai, lalu kembali ke laut.','T Sebagian air meresap dan tersimpan di dalam tanah. Air sumur berasal dari sana.'],
    pelangi:['Pelangi','T Pelangi muncul saat ada hujan dan sinar Matahari sekaligus. Mataharinya ada di belakangmu.','T Di dalam titik air, sinar putih terurai menjadi merah, jingga, kuning, hijau, biru, dan ungu.']},
  misi:[
    {ringkas:'Buat awan yang besar',tebak:'K Kalau laut terus dipanaskan, airnya ke mana?',opsi:['Naik ke langit','Tetap di laut'],gambar:['naik','tetap'],
      tugas:'K Tahan tombol panas sampai awannya besar.',jelas:'T Air laut menguap, naik, lalu berkumpul menjadi awan.'},
    {ringkas:'Turunkan hujan di gunung',
      tugas:'K Geser awannya ke atas gunung, lalu tekan tombol dingin.',jelas:'T Di tempat yang dingin, titik air bergabung, makin berat, lalu jatuh sebagai hujan.'},
    {ringkas:'Buat pelangi',
      tugas:'K Sekarang buat pelangi. Kita perlu hujan dan sinar Matahari bersama-sama.',jelas:'T Titik hujan mengurai sinar Matahari menjadi banyak warna.'}]},
Y1:{
  benda:{
    lampu:['Lampu warna','T Ada tiga lampu, merah, hijau, dan biru. Dari tiga warna ini kita bisa membuat banyak warna lain.','T Cahaya merambat lurus dan sangat cepat. Dalam satu detik ia bisa mengelilingi Bumi tujuh kali.'],
    layar:['Layar putih','T Layar putih memantulkan semua warna cahaya ke matamu.','T Di dalam layar ponsel ada titik merah, hijau, dan biru yang sangat kecil. Semua warna dibuat dari situ.'],
    robot:['Robot','T Robot ini menghalangi cahaya. Di belakangnya jadi gelap, dan itulah bayangan.','T Benda padat membuat bayangan gelap. Plastik bening meneruskan cahaya, jadi bayangannya tipis.'],
    bayangan:['Bayangan','T Bayangannya berwarna-warni, karena tiap lampu terhalang dari arah yang berbeda.','T Di bayangan lampu merah, cahaya hijau dan biru tetap sampai. Jadi warnanya biru kehijauan.'],
    mata:['Mata','T Matamu punya tiga macam penerima warna, untuk merah, hijau, dan biru.','T Otakmu menggabungkan ketiganya. Merah dan hijau bersama-sama terlihat sebagai kuning.']},
  misi:[
    {ringkas:'Nyalakan merah dan hijau',tebak:'K Cahaya merah bertemu cahaya hijau. Jadi warna apa?',opsi:['Kuning','Cokelat'],gambar:['kuning','cokelat'],
      tugas:'K Nyalakan lampu merah dan hijau saja.',jelas:'T Jadi kuning! Mencampur cahaya memang berbeda dengan mencampur cat.'},
    {ringkas:'Buat layarnya putih',
      tugas:'K Sekarang buat layarnya putih. Lampu mana saja yang harus menyala?',jelas:'T Merah, hijau, dan biru bersama-sama menjadi putih.'},
    {ringkas:'Besarkan bayangannya',tebak:'K Kalau robotnya mendekat ke lampu, bayangannya jadi bagaimana?',opsi:['Makin besar','Makin kecil'],gambar:['besar','kecil'],
      tugas:'K Geser robotnya mendekati lampu.',jelas:'T Makin dekat ke lampu, makin banyak cahaya yang ia halangi. Bayangannya jadi besar.'}]},
X2:{
  benda:{
    es:['Es','T Ini es, air yang membeku. Bentuknya tetap walaupun dipindahkan.','T Butir-butir air di dalam es tersusun rapi. Mereka hanya bergetar di tempatnya.'],
    air:['Air','T Ini air yang cair. Bentuknya mengikuti wadahnya.','T Butirnya masih berdekatan, tapi bebas saling menggeser. Karena itu air bisa mengalir.'],
    uap:['Uap air','T Air yang mendidih menjadi uap. Uap menyebar dan mengisi seluruh ruang.','T Butirnya terbang cepat dan saling berjauhan. Uap yang sebenarnya tidak terlihat oleh mata.'],
    termometer:['Termometer','T Termometer mengukur suhu. Air membeku pada nol derajat dan mendidih pada seratus derajat.','T Saat es mencair, suhunya berhenti dulu di nol. Panasnya sedang dipakai untuk mencairkan es.'],
    tutup:['Tutup dingin','T Tutup ini dingin. Uap yang menyentuhnya berubah menjadi titik-titik air.','T Gelas es juga berembun. Airnya berasal dari udara, bukan bocor dari dalam gelas.'],
    kompor:['Kompor','T Kompor memberi panas, jadi butir air bergerak lebih cepat.','T Panasnya merambat dari kompor ke panci, lalu dari panci ke air.']},
  misi:[
    {ringkas:'Cairkan semua es',tebak:'K Kalau es ini dipanaskan, apa yang terjadi?',opsi:['Jadi air','Tetap es'],
      tugas:'K Geser tuasnya ke panas. Cairkan semua esnya.',jelas:'T Pada nol derajat, es mencair menjadi air.'},
    {ringkas:'Didihkan airnya',
      tugas:'K Biarkan tetap panas sampai airnya mendidih.',jelas:'T Pada seratus derajat, air mendidih dan berubah menjadi uap.'},
    {ringkas:'Tangkap uapnya',tebak:'K Kalau uap menyentuh tutup yang dingin, apa yang muncul?',opsi:['Titik air','Asap'],
      tugas:'K Pasang tutupnya, lalu lihat bagian bawahnya.',jelas:'T Uapnya kembali menjadi air. Ini namanya mengembun.'},
    {ringkas:'Bekukan lagi',
      tugas:'K Terakhir, geser ke dingin sampai semuanya membeku.',jelas:'T Es, air, dan uap itu zat yang sama. Yang berubah hanya wujudnya.'}]},
Y2:{
  benda:{
    balon:['Balon','T Karet balon meregang saat diisi. Ia menekan udara di dalamnya supaya keluar.','T Di dalam balon, butir udara berdesakan. Di luar lebih renggang.'],
    mulut:['Mulut balon','T Dari sini udara menyembur ke belakang, dan balonnya terdorong ke depan.','T Setiap dorongan mendapat balasan yang sama kuat, tapi berlawanan arah. Itulah aksi dan reaksi.'],
    tali:['Tali dan sedotan','T Tali membuat balonnya terbang lurus. Tanpa tali, ia berputar-putar tak tentu arah.','T Sedotannya licin, jadi gesekannya kecil. Kalau talinya kasar, balon lebih cepat berhenti.'],
    muatan:['Muatan','T Makin berat bawaannya, makin sulit balonnya dipercepat.','T Berat roket sungguhan sebagian besar adalah bahan bakarnya. Muatannya hanya sebagian kecil.'],
    bendera:['Bendera jarak','T Bendera merah menandai jarak terjauh yang sudah kamu capai.','T Ilmuwan mencoba berkali-kali dan mencatat semuanya. Satu percobaan saja belum cukup.'],
    pompa:['Pompa','T Setiap kali ditekan, pompa memasukkan udara yang sama banyaknya.','T Di dalam pompa ada katup yang hanya membuka ke satu arah. Jadi udaranya tidak kembali.']},
  misi:[
    {ringkas:'Pompa tiga kali, lalu lepas',tebak:'K Udaranya keluar ke belakang. Balonnya bergerak ke mana?',opsi:['Ke depan','Ke belakang'],
      tugas:'K Pompa balonnya tiga kali, lalu lepaskan.',jelas:'T Udara terdorong ke belakang, balon terdorong ke depan. Itulah aksi dan reaksi.'},
    {ringkas:'Lewati bendera kuning',
      tugas:'K Sekarang lewati bendera kuning. Berapa kali harus dipompa?',jelas:'T Udaranya lebih banyak, jadi dorongannya lebih lama dan balonnya lebih jauh.'},
    {ringkas:'Pompa lima kali, bawa muatan',tebak:'K Kalau balonnya membawa muatan, jaraknya jadi bagaimana?',opsi:['Lebih dekat','Lebih jauh'],
      tugas:'K Pasang muatannya, pompa lima kali, lalu lepaskan.',jelas:'T Dorongannya sama, tapi bawaannya lebih berat. Jadi balonnya tidak sejauh tadi.'}]},
X3:{
  benda:{
    kumparan:['Kumparan','T Ini kawat yang dililitkan. Saat dialiri listrik, kumparan ini menjadi magnet.','T Setiap lilitan menambah kuat magnetnya. Garis-garis ini menggambarkan medan di sekitarnya.'],
    inti:['Inti besi','T Di tengah kumparan ada batang besi. Batang ini membuat magnetnya jauh lebih kuat.','T Besi berisi banyak magnet yang sangat kecil. Saat arus mengalir, mereka menghadap ke arah yang sama.'],
    baterai:['Baterai','T Baterai mendorong arus listrik berkeliling lewat kawat, lalu kembali lagi.','T Kalau sakelarnya dibuka, jalurnya putus. Arusnya berhenti dan magnetnya hilang.'],
    paku:['Paku besi','T Paku ini dari besi, jadi tertarik magnet.','T Di dekat magnet, paku ikut menjadi magnet sebentar. Karena itu paku bisa saling bergandengan.'],
    kaleng:['Kaleng aluminium','T Kaleng ini juga logam, tapi dari aluminium. Magnet tidak mengangkatnya.','T Tidak semua logam tertarik magnet. Yang tertarik kuat antara lain besi, nikel, dan kobalt.'],
    botol:['Botol plastik','T Plastik tidak tertarik magnet, dan tidak mengalirkan listrik.','T Karena itu kabel dibungkus plastik. Arusnya tetap berada di dalam kawat.']},
  misi:[
    {ringkas:'Nyalakan magnetnya',tebak:'K Kalau arusnya dinyalakan, benda mana yang terangkat?',opsi:['Paku besi','Kaleng aluminium'],
      tugas:'K Turunkan dereknya, nyalakan arusnya, lalu angkat.',jelas:'T Kawat berarus menjadi magnet dan menarik paku besi. Kaleng dan botolnya tetap di tempat.'},
    {ringkas:'Angkat semua paku',
      tugas:'K Masih ada paku yang tertinggal. Tambah lilitannya, lalu angkat lagi.',jelas:'T Lilitannya lebih banyak, jadi magnetnya lebih kuat dan semua pakunya terangkat.'},
    {ringkas:'Pindahkan ke kotak',tebak:'K Kalau arusnya dimatikan, pakunya bagaimana?',opsi:['Jatuh','Tetap menempel'],
      tugas:'K Geser dereknya ke atas kotak, lalu matikan arusnya.',jelas:'T Arusnya berhenti, magnetnya hilang, dan pakunya jatuh. Derek besi tua bekerja seperti ini.'}]},
Y3:{
  benda:{
    dapur:['Dapur magma','T Di sini batu yang meleleh berkumpul. Namanya magma, dan suhunya bisa seribu derajat.','T Magma menyimpan gas, seperti minuman bersoda. Saat naik, gasnya menggelembung dan mengembang.'],
    pipa:['Saluran magma','T Lewat saluran ini magma naik dari dalam Bumi ke puncak gunung.','T Magma lebih ringan daripada batu di sekitarnya, jadi perlahan-lahan ia naik.'],
    kawah:['Kawah','T Kawah adalah lubang di puncak gunung. Dari sini gas, abu, dan lava keluar.','T Petugas mengukur getaran dan gas di sini. Jadi warga bisa pindah ke tempat aman sebelum gunung meletus.'],
    lava:['Lava','T Magma yang sudah keluar namanya lava. Ia merah menyala karena sangat panas.','T Lava yang mendingin mengeras menjadi batu. Di dalamnya sering ada lubang bekas gelembung gas.'],
    abu:['Abu gunung','T Abu ini bukan abu kayu. Ini serpihan batu dan kaca yang sangat halus.','T Kalau ada hujan abu, pakai masker dan tetaplah di dalam rumah. Abunya tajam bagi mata dan paru-paru.'],
    lapisan:['Lapisan Bumi','T Bumi punya beberapa lapisan. Kita tinggal di kerak, lapisan yang paling tipis.','T Di bawah kerak ada mantel yang panas, lalu inti luar yang cair, dan inti dalam yang padat.']},
  misi:[
    {ringkas:'Penuhi tekanannya',tebak:'K Kalau gas di dalam gunung terus bertambah, apa yang terjadi?',opsi:['Meletus','Membeku'],
      tugas:'K Tahan tombol magma sampai tekanannya penuh.',jelas:'T Gasnya mengembang dan mendorong magma keluar. Gunungnya meletus.'},
    {ringkas:'Coba magma kental',
      tugas:'K Ganti ke magma kental, lalu letuskan lagi. Apa bedanya?',jelas:'T Magma encer mengalir. Magma kental menahan gasnya, lalu meledak dan menyemburkan abu.'},
    {ringkas:'Majukan waktunya',
      tugas:'K Sekarang tahan tombol waktu. Apa yang terjadi pada gunungnya bertahun-tahun kemudian?',jelas:'T Lavanya menjadi batu, lalu ditumbuhi tanaman. Tanah di dekat gunung api sering subur.'}]},
X4:{
  benda:{
    bendungan:['Bendungan','T Bendungan menahan air di tempat yang tinggi. Makin tinggi airnya, makin kuat dorongannya.','T Air itu dulu naik sebagai uap, lalu turun sebagai hujan. Jadi tenaganya berasal dari Matahari juga.'],
    turbin:['Turbin','T Turbin itu seperti kincir. Air yang lewat mendorong bilahnya sampai berputar.','T Gerak air menjadi gerak putar. Energinya tidak hilang, hanya berubah bentuk.'],
    generator:['Generator','T Di dalam generator ada magnet yang berputar di dekat kumparan kawat.','T Magnet yang bergerak mendorong arus di dalam kawat. Kalau berhenti berputar, listriknya juga berhenti.'],
    kabel:['Kabel','T Kabel membawa listrik dari pembangkit ke rumah-rumah.','T Di dalam kawat ada butir yang sangat kecil, namanya elektron. Arus listrik adalah elektron yang bergerak bersama.'],
    kincir:['Kincir angin','T Angin juga bisa memutar generator. Tidak perlu bahan bakar, tapi perlu angin.','T Generatornya ada di dalam kotak di puncak menara, tepat di belakang baling-baling.'],
    surya:['Panel surya','T Panel surya mengubah cahaya langsung menjadi listrik. Tidak ada yang berputar di dalamnya.','T Cahaya membuat elektron di dalam panel bergerak. Waktu malam, panel ini tidak bekerja.'],
    kota:['Lampu kota','T Lampu mengubah listrik menjadi cahaya. Makin banyak lampu, makin banyak listrik yang dipakai.','T Lampu hemat energi memakai listrik lebih sedikit, tapi terangnya sama.']},
  misi:[
    {ringkas:'Buka pintu air',tebak:'K Apa yang memutar turbin ini?',opsi:['Air yang mengalir','Lampu kota'],
      tugas:'K Buka pintu airnya pelan-pelan, lalu lihat kotanya.',jelas:'T Air memutar turbin, turbin memutar generator, dan generator membuat listrik.'},
    {ringkas:'Nyalakan semua lampu',
      tugas:'K Beberapa rumah masih gelap. Tambahkan angin atau cahaya Matahari.',jelas:'T Air, angin, dan cahaya Matahari saling membantu. Semua lampunya menyala.'},
    {ringkas:'Hentikan semuanya',tebak:'K Kalau air, angin, dan Matahari berhenti semua, lampunya bagaimana?',opsi:['Padam','Tetap menyala'],
      tugas:'K Tutup semuanya, lalu lihat.',jelas:'T Listriknya dibuat saat itu juga. Kalau tidak ada yang mendorong, lampunya padam.'}]},
Y4:{
  benda:{
    awan:['Awan badai','T Awan badai tingginya bisa belasan kilometer. Di dalamnya angin naik dan turun dengan kencang.','T Butir es saling bertabrakan. Muatan negatif berkumpul di bawah, muatan positif di atas.'],
    kilat:['Kilat','T Kilat adalah listrik yang melompat lewat udara. Jalurnya lebih panas daripada permukaan Matahari.','T Tebal jalurnya hanya beberapa sentimeter, tapi panjangnya bisa beberapa kilometer.'],
    guntur:['Guntur','T Udara di sekitar kilat memanas dan mengembang tiba-tiba. Bunyinya kita dengar sebagai guntur.','T Bunyi perlu tiga detik untuk menempuh satu kilometer. Cahaya tiba hampir seketika.'],
    penangkal:['Penangkal petir','T Ini batang logam dengan kabel tebal yang masuk ke dalam tanah.','T Listrik lebih mudah lewat logam. Jadi ia turun lewat kabel ini, bukan lewat dinding rumah.'],
    pohon:['Pohon','T Petir sering menyambar benda yang tinggi. Jangan berteduh di bawah pohon saat ada guntur.','T Air di dalam batang mendidih seketika saat tersambar. Karena itu kulit pohonnya bisa terbelah.'],
    rumah:['Rumah','T Di dalam rumah kamu lebih aman. Jauhi jendela dan kabel sampai gunturnya berhenti.','T Tunggu tiga puluh menit setelah guntur terakhir, baru bermain di luar lagi.']},
  misi:[
    {ringkas:'Penuhi muatan awan',tebak:'K Butir es di awan saling bertabrakan. Apa yang terkumpul?',opsi:['Muatan listrik','Pasir'],
      tugas:'K Tahan tombol awan sampai muatannya penuh.',jelas:'T Muatannya sudah terlalu banyak, lalu melompat ke tanah. Itulah kilat.'},
    {ringkas:'Lindungi rumahnya',
      tugas:'K Geser penangkal petir ke atap rumah, lalu penuhi awannya lagi.',jelas:'T Listriknya lewat batang logam dan kabel, lalu masuk ke tanah. Rumahnya aman.'},
    {ringkas:'Jauhkan badainya',tebak:'K Mana yang sampai lebih dulu kepada kita?',opsi:['Cahaya kilat','Bunyi guntur'],
      tugas:'K Jauhkan badainya, buat kilat lagi, lalu hitung sampai gunturnya terdengar.',jelas:'T Cahaya jauh lebih cepat daripada bunyi. Makin lama jedanya, makin jauh petirnya.'}]},
X5:{
  benda:{
    matahari:['Matahari','T Matahari adalah sebuah bintang. Beratnya lebih dari tujuh ratus kali semua planet digabung.','T Di pusatnya suhunya sekitar lima belas juta derajat. Di sanalah cahayanya bermula.'],
    merkurius:['Merkurius','T Merkurius planet terkecil dan paling dekat dengan Matahari. Setahunnya hanya delapan puluh delapan hari.','T Siangnya sangat panas dan malamnya sangat dingin, karena hampir tidak ada udara yang menahan panas.'],
    venus:['Venus','T Venus planet yang paling panas. Awan tebalnya menahan panas seperti selimut.','T Venus berputar ke arah sebaliknya. Di sana Matahari terbit dari barat.'],
    bumi:['Bumi','T Ini rumah kita. Jaraknya dari Matahari pas, jadi airnya bisa cair.','T Lapisan udara menjaga kita tetap hangat, dan membakar batu angkasa kecil yang jatuh.'],
    mars:['Mars','T Mars merah karena tanahnya berkarat. Gunung tertingginya lebih dari dua kali Gunung Everest.','T Robot penjelajah sudah berkeliling di sana. Mereka menemukan bekas aliran air.'],
    jupiter:['Jupiter','T Jupiter planet terbesar. Lebih dari seribu Bumi bisa muat di dalamnya.','T Bintik merahnya adalah badai raksasa yang lebih besar daripada Bumi.'],
    saturnus:['Saturnus','T Cincin Saturnus terbuat dari bongkahan es dan batu yang sangat banyak.','T Ada yang sekecil pasir, ada yang sebesar rumah. Cincinnya lebar sekali, tapi tipis.'],
    uranus:['Uranus','T Uranus berputar sambil rebah, seperti bola yang menggelinding.','T Satu tahunnya delapan puluh empat tahun Bumi. Jadi satu musimnya sekitar dua puluh satu tahun.'],
    neptunus:['Neptunus','T Neptunus paling jauh dan sangat dingin. Anginnya paling kencang di antara semua planet.','T Satu tahunnya seratus enam puluh lima tahun Bumi.']},
  misi:[
    {ringkas:'Cari planet yang tercepat',tebak:'K Planet mana yang paling cepat mengelilingi Matahari?',opsi:['Merkurius','Neptunus'],
      tugas:'K Geser tuas waktunya, lalu amati planet-planetnya.',jelas:'T Merkurius paling dekat dengan Matahari. Tarikannya paling kuat, jadi jalannya paling cepat.'},
    {ringkas:'Matikan gravitasinya',tebak:'K Kalau tarikan Matahari dimatikan, planet-planetnya ke mana?',opsi:['Lurus menjauh','Jatuh ke Matahari'],
      tugas:'K Matikan gravitasinya. Ini hanya bisa dilakukan di lab kita.',jelas:'T Planetnya berjalan lurus dan menjauh. Tarikan Matahari yang membuat jalannya melingkar.'},
    {ringkas:'Kunjungi tiga planet',
      tugas:'K Nyalakan lagi gravitasinya, lalu ketuk tiga planet untuk melihat dari dekat.',jelas:'T Setiap planet berbeda. Sejauh ini, kehidupan baru ditemukan di Bumi.'}]},
Y5:{
  benda:{
    matahari:['Matahari','T Matahari empat ratus kali lebih lebar daripada Bulan. Jaraknya juga kira-kira empat ratus kali lebih jauh.','T Karena itu keduanya tampak sama besar di langit, dan Bulan bisa menutupinya dengan pas.'],
    bulan:['Bulan','T Bulan mengelilingi Bumi kira-kira sebulan sekali. Ia terang karena memantulkan cahaya Matahari.','T Udara Bumi membelokkan sedikit cahaya merah. Karena itu Bulan tampak kemerahan saat gerhana.'],
    bumi:['Bumi','T Bumi juga punya bayangan. Bayangannya panjang, mengarah menjauhi Matahari.','T Gerhana Bulan terlihat dari semua tempat yang sedang malam. Gerhana Matahari hanya terlihat dari jalur yang sempit.'],
    umbra:['Bayangan inti','T Ini bayangan inti, bagian yang paling gelap. Dari sini Matahari tertutup seluruhnya.','T Lebarnya di permukaan Bumi biasanya kurang dari tiga ratus kilometer.'],
    penumbra:['Bayangan samar','T Di bayangan samar, Matahari hanya tertutup sebagian. Bentuknya seperti digigit.','T Makin dekat ke bayangan inti, makin banyak bagian Matahari yang tertutup.'],
    langit:['Langit dari Bumi','T Ini yang terlihat dari Bumi. Jangan pernah melihat Matahari langsung, pakai kacamata gerhana.','T Saat tertutup penuh, tampak lingkaran cahaya tipis. Namanya korona, bagian terluar Matahari.']},
  misi:[
    {ringkas:'Buat gerhana Matahari',tebak:'K Supaya Matahari tertutup, di mana Bulan harus berada?',opsi:['Di antara Matahari dan Bumi','Di belakang Bumi'],
      tugas:'K Geser Bulan mengelilingi Bumi sampai bayangannya jatuh ke Bumi.',jelas:'T Ini gerhana Matahari. Bulan berada tepat di antara Matahari dan Bumi.'},
    {ringkas:'Buat gerhana Bulan',
      tugas:'K Sekarang buat gerhana Bulan. Bawa Bulan masuk ke bayangan Bumi.',jelas:'T Bumi menghalangi cahaya Matahari, jadi Bulan menggelap dan tampak kemerahan.'},
    {ringkas:'Miringkan jalan Bulan',tebak:'K Bulan berkeliling tiap bulan. Apakah gerhana juga terjadi tiap bulan?',opsi:['Tidak','Ya'],
      tugas:'K Nyalakan kemiringan yang sebenarnya, lalu putar Bulan satu keliling.',jelas:'T Jalan Bulan sedikit miring. Jadi bayangannya lebih sering lewat di atas atau di bawah Bumi.'}]},
X6:{
  benda:{
    jantung:['Jantung','T Jantung adalah otot yang memompa darah. Besarnya kira-kira sekepalan tanganmu.','T Ada empat ruang di dalamnya. Dua serambi menerima darah, dua bilik memompanya keluar.'],
    katup:['Katup','T Katup seperti pintu satu arah. Darah boleh lewat, tapi tidak bisa kembali.','T Bunyi deg-deg dari dadamu adalah bunyi katup yang menutup.'],
    paru:['Paru-paru','T Di paru-paru, darah mengambil oksigen dan melepas karbon dioksida.','T Paru-paru berisi jutaan kantong udara kecil. Dindingnya tipis sekali, jadi oksigen mudah lewat.'],
    pembuluh:['Pembuluh darah','T Yang merah membawa darah kaya oksigen. Yang biru membawa darah yang oksigennya sudah dipakai.','T Darahmu sebenarnya selalu merah. Warna biru hanya dipakai di gambar supaya mudah dibedakan.'],
    sel:['Sel darah merah','T Sel darah merah mengantar oksigen. Bentuknya bulat pipih dan cekung di tengah.','T Dalam setetes darah ada jutaan sel merah. Masing-masing bekerja sekitar empat bulan.'],
    otot:['Otot','T Otot memakai oksigen untuk bergerak. Saat berlari, otot memerlukan lebih banyak.','T Di sini oksigen keluar dari darah dan masuk ke otot. Karbon dioksidanya dibawa pergi.']},
  misi:[
    {ringkas:'Alirkan darah berkeliling',
      tugas:'K Tekan tombol pompa berkali-kali. Antarkan darahnya sampai kembali ke jantung.',jelas:'T Darah pergi ke paru-paru, kembali ke jantung, lalu dikirim ke seluruh tubuh.'},
    {ringkas:'Geser ke berlari',tebak:'K Saat kamu berlari, denyut jantungmu jadi bagaimana?',opsi:['Lebih cepat','Lebih lambat'],
      tugas:'K Geser tuasnya sampai berlari, lalu baca angka denyutnya.',jelas:'T Otot memerlukan lebih banyak oksigen, jadi jantung memompa lebih cepat.'},
    {ringkas:'Lihat katup dari dekat',
      tugas:'K Ketuk katupnya, lalu buka kaca pembesar.',jelas:'T Katup membuka dan menutup bergantian. Darah selalu mengalir ke satu arah.'}]},
Y6:{
  benda:{
    soda:['Soda kue','T Soda kue adalah bubuk putih yang membuat kue mengembang. Sifatnya basa.','T Di setiap butirnya tersimpan bahan untuk membentuk gas karbon dioksida.'],
    cuka:['Cuka','T Cuka rasanya asam. Sebagian besar isinya air.','T Bagian asamnya yang bereaksi dengan soda kue. Kalau asamnya habis, busanya berhenti.'],
    busa:['Busa','T Busa ini penuh gelembung gas. Gasnya baru terbentuk saat kedua bahan bertemu.','T Gas karbon dioksida ini zat baru. Kita tidak bisa mengubahnya kembali menjadi soda kue dengan mudah.'],
    balon:['Balon','T Gas dari botol terdorong masuk ke balon. Makin banyak gasnya, makin besar balonnya.','T Tidak ada yang meniupnya. Balonnya diisi oleh hasil reaksi di dalam botol.'],
    lilin:['Lilin','T Api memerlukan panas, bahan bakar, dan oksigen. Kalau satu hilang, api padam.','T Karbon dioksida lebih berat daripada udara. Ia turun menutupi api, dan oksigennya terdesak.'],
    larutan:['Cairan sisa','T Yang tersisa adalah air berisi garam baru. Soda kue dan asam cukanya berubah saat bertemu.','T Berat semuanya tetap sama, asal gasnya ikut ditimbang.']},
  misi:[
    {ringkas:'Campurkan kedua bahan',tebak:'K Soda kue bertemu cuka. Apa yang akan muncul?',opsi:['Gelembung gas','Api'],
      tugas:'K Masukkan satu sendok soda kue, lalu tuangkan cukanya.',jelas:'T Keduanya bereaksi dan membentuk zat baru. Salah satunya gas karbon dioksida.'},
    {ringkas:'Isi balon sampai besar',
      tugas:'K Pasang balonnya, lalu buat gas yang lebih banyak.',jelas:'T Bahannya lebih banyak, gasnya juga lebih banyak. Kalau salah satu habis, reaksinya berhenti.'},
    {ringkas:'Alirkan gas ke lilin',tebak:'K Kalau gasnya dialirkan ke lilin, apinya bagaimana?',opsi:['Padam','Membesar'],
      tugas:'K Arahkan selangnya ke lilin, lalu campurkan lagi.',jelas:'T Gasnya mendesak oksigen di sekitar api, jadi apinya padam.'}]}
}
