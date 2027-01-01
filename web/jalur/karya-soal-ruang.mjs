// Soal dan kalimat game Ruang & Bentuk. Huruf pertama kalimat adalah pembicaranya: K Kila, T Tera, L Lipat, G Guru.
export const soal={
R0:{
  babak:[
    {nama:'Masukkan ke lubangnya',buka:'buka1',soal:[
      {bentuk:'lingkaran',putar:0,kata:'lingkaran'},{bentuk:'persegi',putar:45,kata:'persegi'},{bentuk:'segitiga',putar:60,kata:'segitiga'},
      {bentuk:'persegi panjang',putar:90,kata:'panjang'},{bentuk:'bintang',putar:36,kata:'bintang'}]},
    {nama:'Mana yang menggelinding?',buka:'buka2',soal:[
      {benda:'bola',gulir:true,kata:'luncur1',umpan:'bola'},{benda:'kubus',gulir:false,kata:'luncur2',umpan:'kubus'},
      {benda:'tabung',gulir:true,kata:'luncur3',umpan:'tabung'},{benda:'balok',gulir:false,kata:'luncur4',umpan:'balok'}]},
    {nama:'Jajarkan jadi grafik',buka:'buka3',soal:[
      {susun:{bola:4,kubus:2,kerucut:3},kata:'jajar'},{tanya:'paling banyak',jawab:'bola',kata:'banyak',umpan:'banyak-ya'},
      {tanya:'paling sedikit',jawab:'kubus',kata:'sedikit',umpan:'sedikit-ya'}]}],
  kata:{
    buka1:'K Ini kotak berlubang. Tiap benda punya lubangnya sendiri.',
    lingkaran:'K Bulat sekali. Geser lingkaran ke lubangnya.',
    persegi:'K Ini persegi. Ketuk untuk memutarnya, lalu masukkan.',
    segitiga:'K Segitiga punya tiga sudut. Cocokkan dulu arahnya.',
    panjang:'K Yang ini persegi panjang. Putar sampai pas.',
    bintang:'K Terakhir, bintang. Kamu pasti bisa.',
    lain:'T Belum muat. Lihat tepinya, lalu cari lubang yang sama.',
    arah:'T Lubangnya sudah benar. Ketuk bendanya supaya berputar.',
    buka2:'K Sekarang kita punya papan miring. Ayo dicoba satu per satu.',
    luncur1:'K Taruh bola di atas papan miring. Apa yang terjadi?',
    luncur2:'K Sekarang kubus. Menurutmu ia ikut menggelinding?',
    luncur3:'K Coba tabung yang direbahkan.',
    luncur4:'K Yang terakhir, balok.',
    taruh:'K Nah, taruh di mana? Yang menggelinding atau yang diam?',
    salahtaruh:'T Ingat tadi di papan miring. Bendanya menggelinding atau diam?',
    bola:'T Bola bulat di semua sisi, jadi mudah menggelinding.',
    kubus:'T Kubus punya sisi yang datar. Ia diam di tempatnya.',
    tabung:'T Tabung punya sisi yang melengkung. Kalau direbahkan, ia menggelinding.',
    balok:'T Balok juga bersisi datar. Karena itu balok enak ditumpuk.',
    buka3:'K Bendanya berantakan. Kita jajarkan supaya mudah dihitung.',
    jajar:'K Kumpulkan yang sama di kotak yang sama.',
    bukanitu:'T Cari kotak dengan gambar yang sama.',
    banyak:'K Kotak mana yang paling banyak isinya? Ketuk.',
    'banyak-ya':'T Betul, bola. Deretannya paling tinggi.',
    sedikit:'K Lalu, mana yang paling sedikit?',
    'sedikit-ya':'T Ya, kubus. Kalau dijajarkan, kita langsung tahu tanpa bingung.',
    salahbaca:'T Bandingkan tinggi deretannya.'
  }},
R1:{
  // Letak bagian: [jenis, x, tinggi alas]. Tiap bagian harus bertumpu pada lantai atau bagian di bawahnya.
  bangunan:{
    menara:[['tabung',0,0],['tabung',0,.6],['kerucut',0,1.2]],
    gerbang:[['tabung',-.5,0],['tabung',.5,0],['balok',0,.6],['bola',0,1.05]],
    istana:[['balok',0,0],['kubus',-.42,.45],['kubus',.42,.45],['kerucut',-.42,1.05],['kerucut',.42,1.05]]},
  babak:[
    {nama:'Bangun dari bawah',buka:'buka1',soal:[
      {bangun:'menara',lebih:['kubus','bola'],kata:'menara',umpan:'menara-ya'},{bangun:'gerbang',lebih:['kubus','kerucut'],kata:'gerbang',umpan:'gerbang-ya'},
      {bangun:'istana',lebih:['bola','tabung'],kata:'istana',umpan:'istana-ya'}]},
    {nama:'Pagar berpola',buka:'buka2',soal:[
      {pola:['kubus','bola','kubus','bola','kubus','bola'],kosong:2,lebih:['kerucut'],kata:'pola1'},
      {pola:['tabung','kerucut','kerucut','tabung','kerucut','kerucut'],kosong:3,lebih:['bola'],kata:'pola2'},
      {pola:['bola','kubus','kerucut','bola','kubus','kerucut'],kosong:3,lebih:['tabung'],kata:'pola3'}]},
    {nama:'Hitung isi kota',buka:'buka3',soal:[
      {kota:{kubus:3,tabung:4,kerucut:2,bola:1},kata:'kumpul'},{tanya:['tabung','kerucut'],jawab:2,opsi:[1,2,3],kata:'selisih',umpan:'selisih-ya'},
      {tanya:'semua',jawab:10,opsi:[8,10,12],kata:'semua',umpan:'semua-ya'}]}],
  kata:{
    buka1:'K Selamat datang di kota balok! Kita bangun dari bawah ke atas.',
    menara:'K Ini menara. Cari dua tabung, lalu kerucut untuk atapnya.',
    'menara-ya':'T Tabung punya dua sisi bulat yang datar, jadi bisa ditumpuk. Kerucut runcing, jadi ia di paling atas.',
    gerbang:'K Sekarang gerbang. Dua tabung jadi tiang, balok di atasnya, lalu bola.',
    'gerbang-ya':'T Balok mirip kubus, tapi sisinya ada yang panjang.',
    istana:'K Yang terakhir istana. Mulai dari balok, lalu kubus dan kerucut.',
    'istana-ya':'T Semua sisi kubus sama besar. Cocok untuk ditumpuk rapi.',
    bedabentuk:'T Bentuknya belum sama. Perhatikan bayangan yang kosong.',
    bawah:'T Yang di bawahnya dulu. Kalau tidak, nanti jatuh.',
    buka2:'K Kota kita perlu pagar. Lihat urutannya, lalu lanjutkan.',
    pola1:'K Kubus, bola, kubus, bola. Setelah ini apa?',
    pola2:'K Yang ini ada dua kerucut berturut-turut. Coba lanjutkan.',
    pola3:'K Sekarang tiga bentuk bergantian. Ulangi dari awal.',
    bedapola:'T Sebutkan urutannya dari kiri, pelan-pelan.',
    buka3:'K Kotanya jadi! Sekarang kita hitung bentuk yang dipakai.',
    kumpul:'K Ketuk setiap bangunan. Gambarnya pindah ke papan.',
    selisih:'K Lihat papannya. Tabung lebih banyak berapa dari kerucut?',
    'selisih-ya':'T Betul, lebih banyak dua. Gambar yang tidak punya pasangan ada dua.',
    semua:'K Berapa bangunan semuanya?',
    'semua-ya':'T Sepuluh. Tiap gambar mewakili satu bangunan.',
    salahhitung:'T Hitung lagi gambarnya di papan, satu per satu.'
  }},
R2:{
  babak:[
    // Petak [baris, kolom, warna]. Kolom 0 menempel di garis cermin.
    {nama:'Seperti di cermin',buka:'buka1',soal:[
      {petak:[[0,0,'merah'],[1,1,'merah'],[2,0,'kuning']],kata:'cermin1'},
      {petak:[[0,1,'biru'],[1,0,'biru'],[2,2,'kuning'],[3,0,'merah']],kata:'cermin2'},
      {petak:[[0,0,'ungu'],[0,2,'kuning'],[1,1,'merah'],[2,1,'merah'],[3,2,'biru']],kata:'cermin3',umpan:'cermin-ya'}]},
    {nama:'Sisi dan sudut',buka:'buka2',soal:[
      {segi:3,hitung:'sisi',kata:'sisi3',umpan:'sisi3-ya'},{segi:4,hitung:'sudut',kata:'sudut4',umpan:'sudut4-ya'},
      {segi:5,hitung:'sisi',kata:'sisi5',umpan:'sisi5-ya'},{segi:6,hitung:'sudut',kata:'sudut6',umpan:'sudut6-ya'}]},
    {nama:'Diagram batang',buka:'buka3',soal:[
      {bunga:{merah:5,kuning:3,ungu:6,putih:2},kata:'batang'},{beda:['ungu','putih'],jawab:4,opsi:[3,4,6],kata:'beda',umpan:'beda-ya'},
      {cari:3,jawab:'kuning',kata:'cari',umpan:'cari-ya'}]}],
  kata:{
    buka1:'K Di taman ini ada cermin. Yang di kiri punya kembaran di kanan.',
    cermin1:'K Pindahkan ubin bunga supaya kanan sama dengan kiri.',
    cermin2:'K Ubin yang jauh dari cermin, kembarannya juga jauh.',
    cermin3:'K Lima ubin sekaligus. Hitung petaknya dari garis cermin.',
    'cermin-ya':'T Kalau dilipat di garis tengah, semua ubin bertemu pasangannya. Garis itu namanya sumbu simetri.',
    bukanpasangan:'T Hitung jaraknya dari cermin. Barisnya harus sama juga.',
    buka2:'K Sekarang pagar taman. Sisi itu pagarnya, sudut itu tiangnya.',
    sisi3:'K Ketuk semua sisi segitiga ini.',
    'sisi3-ya':'T Tiga sisi, tiga sudut. Karena itu namanya segitiga.',
    sudut4:'K Ini persegi panjang. Ketuk semua sudutnya.',
    'sudut4-ya':'T Empat sudut. Persegi dan persegi panjang sama-sama punya empat.',
    sisi5:'K Yang ini punya lebih banyak sisi. Ketuk semuanya.',
    'sisi5-ya':'T Lima sisi, jadi namanya segi lima.',
    sudut6:'K Ketuk semua sudut pada pagar yang besar ini.',
    'sudut6-ya':'T Segi enam! Sarang lebah juga berbentuk seperti ini.',
    berapa:'K Jadi, ada berapa?',
    hitungulang:'T Hitung sekali lagi. Yang sudah diketuk menyala.',
    buka3:'K Bunganya banyak sekali. Kita buat diagram batang.',
    batang:'K Hitung tiap warna, lalu tarik batangnya setinggi jumlahnya.',
    belumpas:'T Belum pas. Hitung bunganya sekali lagi.',
    beda:'K Bunga ungu lebih banyak berapa dari bunga putih?',
    'beda-ya':'T Enam dikurangi dua sama dengan empat.',
    cari:'K Batang mana yang menunjukkan tiga bunga? Ketuk.',
    'cari-ya':'T Ya, yang kuning. Ujung batangnya tepat di angka tiga.'
  }},
R3:{
  babak:[
    {nama:'Seperempat dan setengah',buka:'buka1',soal:[
      {putar:-90,kata:'kanan90',umpan:'kanan90-ya'},{putar:180,kata:'setengah',umpan:'setengah-ya'},{putar:90,kata:'kiri90'},{putar:-270,kata:'tiga',umpan:'tiga-ya'}]},
    // # pagar tanaman, S awal, G gerbang. hadap: 0 ke atas, 1 kanan, 2 bawah, 3 kiri.
    {nama:'Lewat labirin',buka:'buka2',soal:[
      {denah:['..G.','.##.','.#..','S...'],hadap:0,kata:'labirin1'},
      {denah:['S#..','..#.','#...','G.#.'],hadap:1,kata:'labirin2'},
      {denah:['.S#G','.#..','...#','#...'],hadap:3,kata:'labirin3',umpan:'labirin-ya'}]},
    {nama:'Batang berskala',buka:'buka3',soal:[
      {data:[['Biru',4],['Merah',10],['Hijau',7]],skala:2,langkah:1,maks:12,kata:'skala2',umpan:'skala2-ya'},
      {data:[['Biru',15],['Merah',25],['Hijau',40]],skala:5,langkah:5,maks:40,kata:'skala5'},
      {data:[['Biru',15],['Merah',25],['Hijau',40]],skala:5,langkah:5,maks:40,beda:[2,0],jawab:25,opsi:[5,25,55],kata:'bedaskala',umpan:'bedaskala-ya'}]}],
  kata:{
    buka1:'K Robotku berdiri di meja putar. Putar dengan jarimu.',
    kanan90:'K Putar seperempat ke kanan.',
    'kanan90-ya':'T Seperempat putaran membentuk sudut siku-siku, seperti sudut buku.',
    setengah:'K Sekarang setengah putaran. Ke arah mana pun boleh.',
    'setengah-ya':'T Setengah putaran sama dengan dua siku-siku. Robotnya menghadap ke arah sebaliknya.',
    kiri90:'K Seperempat putaran, kali ini ke kiri.',
    tiga:'K Tiga perempat putaran ke kanan. Tiga kali siku-siku.',
    'tiga-ya':'T Tiga perempat ke kanan berhenti di arah yang sama dengan seperempat ke kiri.',
    kurang:'T Belum tepat. Satu garis di meja sama dengan seperempat putaran.',
    lawan:'T Arah akhirnya sama, tapi jalannya lewat sisi lain. Coba lagi ke arah yang diminta.',
    buka2:'K Antar robot ke gerbangnya. Kamu yang memberi perintah.',
    labirin1:'K Pakai tombol maju dan putar. Lihat dulu jalannya.',
    labirin2:'K Jalan ini berkelok. Ke mana robot menghadap sekarang?',
    labirin3:'K Ini yang paling panjang. Pelan saja.',
    'labirin-ya':'T Saat robot menghadap ke kita, kanannya ada di kiri kita. Kamu sudah memikirkannya dari arah robot.',
    pagar:'T Ada pagar di depan. Putar dulu.',
    buka3:'K Robot memakai daya. Kita catat dalam diagram batang.',
    skala2:'K Garisnya naik dua-dua. Tarik tiap batang sesuai angkanya.',
    'skala2-ya':'T Tujuh ada di tengah, antara garis enam dan delapan.',
    skala5:'K Sekarang satu garis bernilai lima. Atur lagi ketiga batangnya.',
    belumpas:'T Belum pas. Periksa dulu nilai satu garisnya.',
    bedaskala:'K Robot hijau memakai berapa lebih banyak dari robot biru?',
    'bedaskala-ya':'T Empat puluh dikurangi lima belas sama dengan dua puluh lima.',
    salahbaca:'T Baca angka di ujung kedua batang, lalu kurangkan.'
  }},
R4:{
  babak:[
    // Petak jaring-jaring [x, y]. Petak pertama menjadi alasnya.
    {nama:'Lipat jaring-jaring',buka:'buka1',soal:[
      {jaring:[[0,0],[1,0],[-1,0],[0,1],[0,-1],[0,2]],jadi:true,kata:'jaring1',umpan:'jaring1-ya'},
      {jaring:[[0,0],[1,0],[2,0],[-1,0],[-2,0],[0,1]],jadi:false,kata:'jaring2',umpan:'jaring2-ya'},
      {jaring:[[0,0],[-1,0],[-1,-1],[-2,-1],[0,1],[1,1]],jadi:true,kata:'jaring3',umpan:'jaring3-ya'},
      {jaring:[[0,0],[1,0],[0,1],[1,1],[-1,0],[-2,0]],jadi:false,kata:'jaring4',umpan:'jaring4-ya'}]},
    // Tinggi tumpukan [belakang, tengah, depan], tiap baris dari kiri ke kanan. Semua susunan dengan tampak yang sama diterima.
    {nama:'Depan, samping, atas',buka:'buka2',soal:[
      {tumpuk:[[0,0,0],[2,1,0],[0,0,0]],kata:'tampak1'},{tumpuk:[[1,0,0],[2,1,0],[0,0,0]],kata:'tampak2'},{tumpuk:[[2,0,1],[1,0,0],[1,0,0]],kata:'tampak3',umpan:'tampak-ya'}]},
    {nama:'Diagram garis',buka:'buka3',soal:[
      {garis:[['08.00',20],['09.00',40],['10.00',80],['11.00',80],['12.00',50]],langkah:10,maks:100,kata:'garis'},
      {opsi:['08.00 ke 09.00','09.00 ke 10.00','11.00 ke 12.00'],jawab:1,ciri:'naik',kata:'cepat',umpan:'cepat-ya'},
      {opsi:['09.00 ke 10.00','10.00 ke 11.00','11.00 ke 12.00'],jawab:1,ciri:'tetap',kata:'tetap',umpan:'tetap-ya'}]}],
  kata:{
    buka1:'K Kotak dibuat dari lembaran datar. Namanya jaring-jaring.',
    jaring1:'K Menurutmu lembaran ini bisa menjadi kubus yang tertutup?',
    'jaring1-ya':'T Enam persegi, enam sisi. Tiap persegi mendapat tempatnya sendiri.',
    jaring2:'K Kalau yang ini, lima persegi berderet?',
    'jaring2-ya':'T Dua persegi bertumpuk di tempat yang sama. Satu sisi kubusnya jadi terbuka.',
    jaring3:'K Bentuknya seperti tangga. Tertutup atau tidak?',
    'jaring3-ya':'T Ternyata bisa! Jaring-jaring kubus tidak harus berbentuk salib.',
    jaring4:'K Yang terakhir. Perhatikan empat persegi yang berkumpul.',
    'jaring4-ya':'T Empat persegi yang mengelilingi satu titik tidak bisa dilipat rapat menjadi kubus.',
    lipat:'K Ayo kita buktikan. Geser ke atas untuk melipat.',
    buka2:'K Sekarang bangun tumpukan kubus dari tiga gambar tampaknya.',
    tampak1:'K Ketuk papan untuk menaruh kubus. Cocokkan dengan gambar di bawah.',
    tampak2:'K Ada yang tersembunyi di belakang. Lihat gambar tampak atas.',
    tampak3:'K Tiga tampak sekaligus. Mulai dari gambar atas, lalu tingginya.',
    'tampak-ya':'T Satu gambar belum cukup. Ketiganya bersama-sama memberi tahu bentuknya.',
    buka3:'K Oven pabrik dinyalakan pagi tadi. Suhunya kita catat.',
    garis:'K Tarik tiap titik ke suhu yang tertulis di bawahnya.',
    belumpas:'T Belum pas. Satu garis bernilai dua puluh, di tengahnya sepuluh.',
    cepat:'K Kapan suhunya naik paling cepat?',
    'cepat-ya':'T Garis yang paling curam berarti berubah paling cepat.',
    tetap:'K Kapan suhunya tidak berubah?',
    'tetap-ya':'T Garisnya mendatar, jadi suhunya tetap delapan puluh derajat.',
    salahbaca:'T Ikuti garisnya dengan jari, dari kiri ke kanan.'
  }},
R5:{
  babak:[
    {nama:'Arahkan sinarnya',buka:'buka1',soal:[
      {arah:60,kata:'arah60',umpan:'lancip'},{arah:140,kata:'arah140',umpan:'tumpul'},{ukur:110,opsi:[70,110,120],kata:'ukur110',umpan:'ukur110-ya'}]},
    {nama:'Garis lurus dan segitiga',buka:'buka2',soal:[
      {garis:70,opsi:[20,110,290],jawab:110,kata:'garis70',umpan:'garis70-ya'},{sobek:[60,50,70],kata:'sobek',umpan:'sobek-ya'},
      {segitiga:[50,60],opsi:[60,70,110],jawab:70,kata:'segitiga1',umpan:'segitiga1-ya'},{segitiga:[90,35],opsi:[45,55,125],jawab:55,kata:'segitiga2',umpan:'segitiga2-ya'}]},
    {nama:'Pasti, mungkin, mustahil',buka:'buka3',soal:[
      {isi:{biru:5},ambil:'biru',jawab:'pasti',kata:'peluang1'},{isi:{merah:3,kuning:2},ambil:'hijau',jawab:'mustahil',kata:'peluang2'},
      {isi:{merah:4,biru:1},ambil:'biru',jawab:'mungkin',kata:'peluang3'},{isi:{merah:6,kuning:2},sering:'merah',kata:'peluang4',umpan:'peluang-ya'}]}],
  kata:{
    buka1:'K Menara ini punya busur derajat. Putar lampunya dengan jari.',
    arah60:'K Arahkan sinarnya ke enam puluh derajat.',
    lancip:'T Enam puluh kurang dari sembilan puluh. Sudut seperti ini disebut lancip.',
    arah140:'K Sekarang seratus empat puluh derajat.',
    tumpul:'T Lebih dari sembilan puluh, jadi namanya sudut tumpul.',
    ukur110:'K Kali ini lampunya diam. Berapa besar sudut sinarnya?',
    'ukur110-ya':'T Betul. Sinarnya sudah melewati sembilan puluh, jadi jawabannya harus lebih besar.',
    belumarah:'T Belum pas. Mulai hitung dari garis nol di kanan.',
    salahukur:'T Mulai dari nol di kanan, lalu ikuti angkanya sampai ke sinar.',
    buka2:'K Dua sinar bertemu di garis lurus. Ada rahasia di sini.',
    garis70:'K Satu sudut tujuh puluh derajat. Berapa sudut di sebelahnya?',
    'garis70-ya':'T Garis lurus selalu seratus delapan puluh derajat. Tujuh puluh ditambah seratus sepuluh.',
    sobek:'K Sobek ketiga sudut segitiga ini, lalu rapatkan di garis.',
    'sobek-ya':'T Ketiganya pas membentuk garis lurus. Jadi jumlah sudut segitiga seratus delapan puluh derajat.',
    segitiga1:'K Lima puluh dan enam puluh. Berapa sudut yang ketiga?',
    'segitiga1-ya':'T Seratus delapan puluh dikurangi seratus sepuluh, sisanya tujuh puluh.',
    segitiga2:'K Yang ini punya sudut siku-siku. Berapa sudut yang kosong?',
    'segitiga2-ya':'T Sembilan puluh ditambah tiga puluh lima ditambah lima puluh lima. Pas.',
    salahsudut:'T Jumlahkan dulu sudut yang sudah diketahui.',
    buka3:'K Tutup matamu, lalu bayangkan mengambil satu kelereng.',
    peluang1:'K Semua kelerengnya biru. Terambil biru itu pasti, mungkin, atau mustahil?',
    peluang2:'K Di kantong ini ada merah dan kuning. Bagaimana kalau terambil hijau?',
    peluang3:'K Empat merah dan satu biru. Terambil biru?',
    ambil:'K Ketuk kantongnya. Kita ambil satu.',
    salahpeluang:'T Lihat isi kantongnya. Ada berapa warna di dalam?',
    peluang4:'K Enam merah, dua kuning. Warna mana yang lebih mungkin terambil?',
    'peluang-ya':'T Merah lebih mungkin, tapi belum pasti. Hanya Allah yang tahu apa yang akan terjadi.'
  }},
R6:{
  babak:[
    {nama:'Temukan titiknya',buka:'buka1',soal:[
      {ke:[3,2],kata:'titik1'},{ke:[-4,1],kata:'titik2'},{ke:[-2,-3],kata:'titik3',umpan:'titik-ya'},{baca:[4,-3],opsi:[[-3,4],[4,-3],[4,3]],kata:'baca',umpan:'baca-ya'}]},
    {nama:'Geser dan cerminkan',buka:'buka2',soal:[
      {bentuk:[[-4,1],[-2,1],[-3,3]],geser:[5,-3],kata:'geser1'},{bentuk:[[1,-1],[3,-1],[3,-3],[1,-3]],geser:[-4,4],kata:'geser2',umpan:'geser-ya'},
      {bentuk:[[1,1],[4,1],[4,3]],cermin:'y',kata:'cerminy',umpan:'cerminy-ya'},{bentuk:[[-4,1],[-1,2],[-2,4]],cermin:'x',kata:'cerminx',umpan:'cerminx-ya'}]},
    {nama:'Diagram lingkaran',buka:'buka3',soal:[
      {muatan:[['ikan',12],['buah',6],['kayu',3],['kain',3]],kata:'bagi',umpan:'bagi-ya'},{opsi:['12%','25%','50%'],jawab:1,dari:'buah',kata:'persen',umpan:'persen-ya'},
      {opsi:['1/2','1/4','1/8'],jawab:2,dari:'kayu',kata:'peluang',umpan:'peluang-ya'}]}],
  kata:{
    buka1:'L Aku sudah sering tersesat. Dengan dua angka, kamu bisa menuntunku.',
    titik1:'K Bawa Lipat ke titik tiga koma dua. Mendatar dulu, lalu ke atas.',
    titik2:'K Sekarang negatif empat koma satu. Negatif berarti ke kiri.',
    titik3:'K Negatif dua koma negatif tiga.',
    'titik-ya':'T Angka pertama kiri atau kanan. Angka kedua atas atau bawah. Nol ada di tengah.',
    baca:'K Peti itu terapung di mana? Baca titiknya.',
    'baca-ya':'T Empat ke kanan, tiga ke bawah. Jadi empat koma negatif tiga.',
    bukantitik:'T Mulai dari tengah. Hitung ke samping dulu, baru ke atas atau ke bawah.',
    salahbaca:'T Angka yang mendatar disebut lebih dulu.',
    buka2:'L Pulau-pulau ini harus pindah tempat di peta baru.',
    geser1:'K Geser pulaunya lima ke kanan dan tiga ke bawah.',
    geser2:'K Yang ini empat ke kiri dan empat ke atas.',
    'geser-ya':'T Saat digeser, bentuk dan ukurannya tidak berubah. Semua titik pindah sama jauh.',
    salahgeser:'T Pilih satu sudut pulau, lalu hitung langkahnya.',
    cerminy:'K Cerminkan pulau ini ke seberang garis tegak. Pindahkan tiap titiknya.',
    'cerminy-ya':'T Pada cermin tegak, angka mendatarnya berganti tanda. Tingginya tetap.',
    cerminx:'K Sekarang cerminnya garis mendatar.',
    'cerminx-ya':'T Kali ini angka tegaknya yang berganti tanda.',
    salahcermin:'T Jarak ke garis cermin harus sama di kedua sisi.',
    buka3:'L Muatanku dua puluh empat peti. Tolong gambarkan pembagiannya.',
    bagi:'K Tarik garisnya sampai tiap muatan mendapat bagian yang adil.',
    ikan:'K Ikan dua belas dari dua puluh empat peti.',
    buah:'K Buah enam peti.',
    kayu:'K Kayu tiga peti. Sisanya kain.',
    'bagi-ya':'T Satu lingkaran penuh mewakili dua puluh empat peti.',
    salahbagi:'T Berapa bagian dari dua puluh empat? Bandingkan dengan setengah lingkaran.',
    persen:'K Buah berapa persen dari semua muatan?',
    'persen-ya':'T Seperempat sama dengan dua puluh lima persen.',
    peluang:'K Satu peti diambil tanpa melihat. Berapa peluang isinya kayu?',
    'peluang-ya':'T Tiga dari dua puluh empat sama dengan satu dari delapan.',
    salahpersen:'T Bandingkan besar bagiannya dengan satu lingkaran penuh.'
  }}
}
