// Model deterministik. Indeks kontrol selalu bilangan bulat. Waktu adalah waktu model,
// tidak bergantung pada lamanya pemain membaca atau jumlah bingkai per detik.
export function brake(speed,mass,sand,down){
  const deceleration=Math.min(sand?2:4,600/mass)-(down?1:0)
  return speed*speed/(2*deceleration)
}
export function heat([lid,distance,interval],variant){
  const start=variant?22:24
  const rise=(lid?2:4)*(distance?0.5:1)*(interval+1)
  return {start,rise,end:start+rise}
}
export function pump([sw,pipe,wire,power]){
  const current=Boolean(sw&&wire&&power)
  return {current,litres:current&&pipe?1:0}
}
export function water(cold,v){const cup=[[20,25],[15,25],[20,28]][v][cold];return [70,cup,30-cup]}
export function light([source,block,screen,mirror]){
  if(block===source)return 'Berkas tertahan • layar gelap'
  if(mirror===1)return 'Pantulan ke samping • sensor aktif'
  if(mirror===2)return 'Pantulan menjauhi sensor'
  return source===screen?'Berkas lurus • layar terang':'Berkas melewati tepi layar'
}
export const comma=n=>String(n).replace('.',',')
export function measure(tool,x,v=0){
  const [a,b,c,d]=x
  switch(tool){
    case 'roll':return a?'Kubus diam':'Bola • tok!'
    case 'lightbox':return a?'Kancing terlihat':'Kancing tertutup bayangan'
    case 'ramp':return a?'Tok • lebih dulu':'Tok • kemudian'
    case 'slide':return a?'Kubus meluncur':'Kubus tertahan'
    case 'ribbon':return a?'Hari ini • 7 cm':'Minggu lalu • 4 cm'
    case 'drop':return a?'Air menggenang':'Air masuk spons'
    case 'damp':return a?'Air masih di atas':'Kain basah'
    case 'window':return a?'Malam • gelap':'Pagi • terang'
    case 'gutter':return a===1?'Menggenang':a===b*2?'Masuk cangkir':'Air melewati surat'
    case 'plant':return ['Akar • di dalam tanah','Batang • menyangga daun','Daun • membuat makanan','Bunga • perkembangbiakan'][a]
    case 'cover':return a===2?'Luar bertetes • isi kering':!a&&!b?'Kain basah • isi kering':'Luar basah • isi basah'
    case 'weather':return ['07.00 • berawan','12.00 • hujan','16.00 • terang','12.00 • terang'][a]
    case 'roof':return (b?1:a?2:3)+' petak dari garis semula'
    case 'seed':return 'Hari 4 • '+(a?8:0)+' dari 10 berkecambah'
    case 'leaves':return !a?'Laporan tanpa air belum tersedia':b?'Hari 12 • 3 catatan daun hijau':'Hari 12 • 1 catatan daun hijau'
    case 'bend':return ['Lentur • pulih • kedap','Kaku • tetap • kedap','Lentur • melipat • rembes'][a]
    case 'shelter':return !a&&!b?'Atap melendut':!c?a&&d?'Baki terkena hujan':'Baki terlindung':!a||d?'Cahaya masuk':'Cahaya terhalang'
    case 'soil':return a?'Lolos 1 • tertinggal 3 takar, ada genangan':'Lolos 3 • tertinggal 1 takar'
    case 'share':return 'Baki A mendapat '+a+' • baki B mendapat '+(4-a)+' takar'
    case 'magnet':return !a&&!b?'Terangkat':'Tetap di baki'
    case 'pole':return a?'Tarik':'Tolak'
    case 'sort':return ['Baja • terangkat','Aluminium • tertinggal','Batu • tertinggal'][a]
    case 'supply':return a?'Usus halus • sebagian besar zat gizi':'Akar • air dan mineral'
    case 'life':return ['Mobil • bergerak dengan baterai','Benih • diam, riwayat hilang','Batu • pecahan batuan'][a]
    case 'rock':return (a?1:4)*(b?2:1)+' mL masuk'
    case 'beam':return light(x)
    case 'lux':return '6 petak terang'
    case 'heat':{const {start,rise,end}=heat(x,v);return start+' → '+end+' °C • naik '+rise+' °C'}
    case 'scale':return (b?100:a?160:140)+' g • 100 mL • tinggi '+(a?2:5)+' cm'
    case 'air':return a?'Udara terkurung • 60 mL':'Udara dapat keluar • 10 mL'
    case 'shadow':return ['4 petak ke kanan','1 petak ke kanan','3 petak ke kiri'][a]
    case 'pump':{const {current,litres}=pump(x);return (current?'Ada arus • berputar':'Arus nol • diam')+' • '+litres+' L / 10 detik'}
    case 'body':return ['18 • 76','32 • 126','19 • 80'][a]+' kali per menit (napas • denyut)'
    case 'water':{const [bottom,cup,other]=water(a,v);return bottom+' mL di dasar • '+cup+' mL di gelas • '+other+' mL setara cair di bagian lain'}
    case 'filter':return a?'Garam terlarut lolos':'Pasir kasar tertahan'
    case 'orbit':return ['A terang • B gelap','A senja • B fajar','A gelap • B terang','A fajar • B senja'][a]
    case 'brake':return comma(brake(a?4:2,b?300:150,c,d))+' m sejak rem aktif'
    case 'spring':return (a?4:2)+' N • menuju posisi awal'
    case 'starch':return b?'Data saat air kurang belum tersedia':!a?'Pati tidak terdeteksi':'Pati terdeteksi'
    case 'rust':return (!a||b?0:4)+' dari 6 petak berkarat'
    case 'slope':return (a?3:1)*(b?2:1)+' g endapan'
    case 'route':return 'Indeks '+(b?3:1)+(a?' → tetap':' → '+(b?4:2))+' • sisa '+(a?8:10)+' energi'
    default:throw Error('Alat IPA tidak dikenal')
  }
}

function trial(tool,q,knobs,goals,hint,voice,extra={}){
  return {kind:'trial',tool,q,knobs,goals,hint,voice,...extra}
}
function tap(tool,q,options,hint,voice,extra={}){
  return trial(tool,q,[['Benda',...options]],options.map((_,i)=>[i]),hint,voice,{tap:true,...extra})
}
function pick(q,options,answer,hint,voice,extra={}){
  return {kind:'pick',q,options,answer,hint,voice,...extra}
}
const guess=(q,options,voice,extra)=>pick(q,options,null,'Tunjuk dugaanmu. Setelah mencoba, kamu boleh memilih lagi.',voice,{guess:true,...extra})
const order=(q,options,hint,voice,extra)=>({...pick(q,options,null,hint,voice,extra),kind:'order'})
const box=['Kancing','Lampu']
const fork=['Air','Kering','Lembap'], sun=['Cahaya','Redup','Terang'], sky=['Langit','Hujan','Terang']
const cover=['Bahan','Kain','Kertas','Lembar kedap']
const parts=['Akar','Batang','Daun','Bunga']
const seed=['Benih','Kecambah','Tanaman dewasa','Muncul benih baru']
const moth=['Telur','Ulat','Kepompong','Kupu-kupu dewasa']
const angle=['Kemiringan','Landai','Curam']
const road=[['Laju','2 m/s','4 m/s'],['Massa','150 kg','300 kg'],['Lintasan','Batu','Pasir basah'],['Jalan','Datar','Menurun']]
const steps={
  'S0-F':()=>[
    tap('roll','Ketuk bola dan kubus.',['Bola','Kubus'],'Lihat bel di ujung papan.',[1,2],{fx:'knock'}),
    pick('Apa yang mengenai bel?',['Bola','Kubus'],0,'Ikuti riak bunyinya.',[17],{art:'roll',fail:3,success:4}),
    trial('lightbox','Pindahkan lampu.',[['Lampu','Kiri','Kanan']],[[1]],'Ketuk sisi lain.',[5,6],{fail:7,move:'Geser lampu',demo:18}),
    pick('Pasang kancingnya.',box,0,'Cari bulatan kecil di kotak.',[28],{art:'lock',success:8,short:true,fail:28}),
    guess('Papan mana yang lebih cepat?',['Landai','Curam'],[21],{art:'ramp'}),
    tap('ramp','Ketuk kedua papan.',['Landai','Curam'],'Amati riak di bel.',[21],{fx:'bell'}),
    pick('Bel mana lebih dahulu?',['Landai','Curam'],1,'Bandingkan gerak bola dari awal.',[22],{art:'ramp',transfer:true}),
    tap('slide','Sekarang coba kubus.',['Kasar','Licin'],'Lihat ujung papan.',[29]),
    pick('Di mana kubus bergerak?',['Kasar','Licin'],1,'Periksa alasnya.',[30],{art:'slide',transfer:true})
  ],
  'S0-B':()=>[
    tap('ribbon','Ketuk kedua pita.',['Dulu','Kini'],'Sejajarkan ujung bawahnya.',[23]),
    pick('Mana yang lebih panjang?',['Dulu','Kini'],1,'Mulai di garis yang sama.',[24],{art:'ribbon',fixed:true}),
    pick('Simpan pita yang lebih panjang.',['Dulu','Kini'],1,'Cari ujung yang lebih tinggi.',[24],{art:'ribbon',reverse:true,transfer:true,success:27})
  ],
  'S0-K':()=>[
    guess('Mana yang menyerap air?',['Kain','Lempeng'],[9,20],{art:'damp'}),
    tap('damp','Ketuk kedua alas.',['Kain','Lempeng'],'Cari tetes yang masih terlihat.',[10],{fx:'water'}),
    pick('Usap meja dengan apa?',['Kain','Lempeng'],0,'Mana yang menyerap air?',[31],{art:'damp',fail:11,success:12}),
    tap('drop','Teteskan di kedua benda.',['Spons','Baki'],'Lihat di mana air berkumpul.',[32],{fx:'water'}),
    pick('Di mana air menggenang?',['Spons','Baki'],1,'Cari tetes di atas benda.',[11],{art:'drop',transfer:true}),
    pick('Tekan spons di atas gelas.',['Di gelas','Di meja'],0,'Cari gelas untuk menampung air.',[25],{art:'squeeze',fx:'water',transfer:true})
  ],
  'S0-E':()=>[
    tap('window','Buka kedua jendela.',['Pagi','Malam'],'Amati terang langit.',[26]),
    pick('Cari malam.',['Pagi','Malam'],1,'Cari bintang di langit gelap.',[33],{art:'window'}),
    pick('Cari pagi yang berawan.',['Pagi','Malam'],0,'Lihat tanda waktu di bawah awan.',[34],{art:'cloud',transfer:true})
  ],
  'S1-F':()=>[
    guess('Cangkir di kanan. Ke mana air perlu mengalir?',['Ke kiri','Ke kanan'],[25],{art:'direction'}),
    trial('gutter','Teteskan air saat datar, lalu isi cangkir di kanan.',[['Talang','Kiri','Datar','Kanan'],['Cangkir','Kiri','Kanan']],[[1,1],[2,1]],'Ujung yang lebih rendah menuntun air.',[31],{fx:'water',start:[1,1],move:'Teteskan'}),
    trial('gutter','Pindahkan cangkir ke kiri dan lindungi surat.',[['Talang','Kiri','Datar','Kanan'],['Cangkir','Kiri','Kanan']],[[0,0]],'Arahkan ujung rendah ke cangkir.',[30],{start:[2,0],transfer:true,fx:'water',move:'Teteskan'})
  ],
  'S1-B':()=>[
    tap('plant','Buka empat catatan kebun.',parts,'Dengarkan tugas tiap bagian.',[5],{cards:[17,18,19,20]}),
    pick('Bagian mana yang ada di dalam tanah pada contoh ini?',parts,0,'Periksa tempat air masuk.',[6],{fail:7}),
    order('Ikuti air dari tanah sampai ke daun.',['Akar','Batang','Daun'],'Mulai di dalam tanah.',[17,18]),
    pick('Apa yang berperan dalam perkembangbiakan?',parts,3,'Ingat tugas setiap bagian.',[20]),
    pick('Apa yang menyalurkan air ke daun?',parts,1,'Bedakan menyerap dan menyalurkan.',[27],{transfer:true,success:8})
  ],
  'S1-K':()=>[
    guess('Mana yang menjaga surat tetap kering?',cover.slice(1),[1,2],{art:'cover'}),
    trial('cover','Coba tiga tetes pada tiap pembungkus baru.',[cover,['Air','3 tetes','6 tetes']],[[0,0],[1,0],[2,0]],'Periksa juga kertas di bawahnya.',[24],{fx:'water',move:'Teteskan'}),
    pick('Bagaimana surat dalam kain setelah tiga tetes?',['Kering','Basah'],0,'Lihat baris kain. Bedakan bagian luar dan isi.',[28]),
    trial('cover','Uji enam tetes pada kain baru dan lembar kedap.',[cover,['Air','3 tetes','6 tetes']],[[0,1],[2,1]],'Tambahkan jumlah tetes, lalu ganti bahannya.',[26],{start:[0,1],fx:'water',move:'Teteskan',recolor:true}),
    pick('Warna ditukar. Bungkus surat untuk enam tetes.',cover.slice(1),2,'Gunakan hasil uji, apa pun warnanya.',[32],{art:'cover',recolor:true,transfer:true,success:4,fail:3})
  ],
  'S1-E':()=>[
    tap('weather','Buka catatan dua dermaga.',['A • 07','A • 12','A • 16','B • 12'],'Baca tempat dan waktu bersama.',[9],{cards:[21,22,23,29]}),
    order('Urutkan langit dermaga A.',['Berawan','Hujan','Terang'],'Mulai dari pukul 07.00.',[10],{art:'weather',fail:11}),
    pick('Apakah jam 12 di kedua dermaga sama-sama hujan?',['Ya','Tidak'],1,'Bandingkan catatan siang.',[29]),
    pick('Hanya ada laporan kemarin. Apa yang kita perlukan untuk berangkat hari ini?',['Laporan hari ini','Catatan pekan lalu'],0,'Periksa tanggal pengamatannya.',[11],{transfer:true,success:12})
  ]
}
const support=['Penyangga','Tanpa','Tengah']
const shelf=['Kering • beratap','Lembap • ruang teduh','Tergenang • lapang']
const gap=['Celah','2 mm','10 mm']
const distance=['Jarak','Dekat','Jauh'],duration=['Waktu','1 interval','2 interval']
const lid=['Tutup','A','B']
const beamKnobs=[['Lampu','Atas','Bawah'],['Balok','Atas','Bawah'],['Layar','Atas','Bawah'],['Cermin','Datar','Miring kiri','Miring kanan']]
Object.assign(steps,{
  'S2-F':()=>[
    guess('Bagaimana jika atap disangga di tengah?',['Lebih melengkung','Lebih rata'],[23]),
    trial('roof','Uji dua beban di tengah dengan dan tanpa penyangga.',[['Beban','Tengah','Tepi'],support],[[0,0],[0,1]],'Jaga letak kedua beban. Hitung petak lengkungan terdalam.',[23],{move:'Pasang beban'}),
    pick('Dari tiga petak menjadi berapa setelah disangga?',['Satu petak','Tiga petak'],0,'Hitung dari garis putus-putus.',[]),
    trial('roof','Beban bergeser ke tepi. Bandingkan dua susunan lagi.',[['Beban','Tengah','Tepi'],support],[[1,0],[1,1]],'Pertahankan kedua beban di tepi.',[23],{start:[1,1],transfer:true}),
    pick('Pasang atap yang melengkung paling sedikit saat beban di tepi.',['Tanpa penyangga','Dengan penyangga'],1,'Bandingkan dua catatan tepi.',[],{transfer:true})
  ],
  'S2-B':()=>[
    pick('Baki A kering dan redup. Baki B lembap dan terang. Bisakah kita langsung membandingkan pengaruh air?',['Sudah adil','Belum adil'],1,'Hitung berapa hal yang berbeda.',[1,24],{fail:3}),
    trial('seed','Samakan cahaya terang. Bandingkan sepuluh benih sejenis pada hari keempat.',[fork,sun],[[0,1],[1,1]],'Pertahankan cahaya, suhu dan udara. Ubah air saja.',[2,17],{start:[0,0],fail:28,success:4,move:'Lihat hari 4'}),
    pick('Apakah benih yang belum berkecambah pasti mati?',['Pasti','Perlu diamati lagi'],1,'Kita baru melihat catatan sampai hari keempat.',[25]),
    trial('leaves','Tahap berdaun. Bandingkan dua catatan cahaya dengan tanah lembap.',[fork,sun],[[1,0],[1,1]],'Gunakan dua baki yang sama lembap.',[18],{start:[1,1],move:'Lihat hari 12',fail:3}),
    order('Susun dari yang hidup, pernah menjadi bagian makhluk hidup, lalu tak pernah hidup.',['Benih hidup','Kertas dari kayu','Batu'],'Periksa bahan asal kertas.',[5,6]),
    pick('Perlu atap, tanah kering dan tanpa genangan.',shelf,0,'Cari semua syarat pada alamat.',[19],{transfer:true}),
    pick('Perlu ruang lapang dan air menggenang.',shelf,2,'Dengar kembali kebutuhan ketiga.',[21],{transfer:true}),
    pick('Temukan alamat yang teduh dan lembap tanpa genangan.',shelf,1,'Periksa air dan tempat berlindung.',[20],{transfer:true,fail:7,success:8})
  ],
  'S2-K':()=>[
    guess('Penutup lentur pasti rembes?',['Ya','Belum tentu'],[26]),
    tap('bend','Tekuk, lepaskan, lalu teteskan air pada tiap lembar.',['Plastik bening','Pelat geser','Kertas'],'Bandingkan bentuk dan rembesan.',[26]),
    pick('Mana yang lentur dan kedap pada uji ini?',['Plastik bening','Pelat geser','Kertas'],0,'Baca kedua sifat pada satu baris.',[]),
    trial('shelter','Lindungi saat hujan lalu masukkan cahaya saat terang. Pertahankan jenis atap dan penyangga.',[['Atap','Bening','Pelat'],support,sky,['Pintu geser','Tutup','Buka']],[[0,1,0,0],[0,1,1,0]],'Atap bening perlu penyangga. Pelat bisa digeser sesudah hujan.',[9,10],{transfer:true,fail:22,variants:[[[1,0,0,0],[1,0,1,1]],[[1,1,0,0],[1,1,1,1]]]})
  ],
  'S2-E':()=>[
    guess('Contoh mana yang meloloskan air lebih banyak?',['Pasir','Tanah liat'],[27]),
    tap('soil','Tuang empat takar. Waktu dan ukuran baki tetap.',['Pasir','Tanah liat'],'Amati wadah di bawah baki.',[27],{fx:'water'}),
    pick('Di tanah liat tiga takar tertinggal. Semuanya terserap?',['Ya','Ada yang menggenang'],1,'Lihat permukaan tanah dan wadah di bawahnya.',[11]),
    trial('share','Empat takar hujan tertampung. Tiap baki perlu dua. Bagi airnya.',[['Jatah A','0','1','2','3','4']],[[2]],'Setiap takar untuk A mengurangi jatah B.',[11],{fx:'water',move:'Bagi air',transfer:true,success:12})
  ],
  'S3-F':()=>[
    guess('Klip aluminium mengilap. Apakah ikut terangkat?',['Ya','Tidak'],[9]),
    trial('magnet','Uji klip baja tiga kali pada tiap celah. Bandingkan dengan aluminium di 2 mm.',[['Klip','Baja','Aluminium'],gap],[[0,0],[0,0],[0,0],[0,1],[0,1],[0,1],[1,0]],'Ukur dari permukaan magnet. Setiap ulangan memakai klip yang sama.',[10,21],{fail:26,move:'Angkat klip'}),
    pick('Apa arti tiga kegagalan di 10 mm?',['Tak ada gaya sama sekali','Tarikan belum cukup mengangkat'],1,'Uji ini mengukur terangkat atau tidak.',[11]),
    tap('pole','Balik salah satu magnet.',['U dekat U','U dekat S'],'Perhatikan arah dua panah.',[20]),
    pick('Logam baru gagal terangkat, jaraknya hilang. Apa yang perlu dilakukan?',['Uji lagi di celah terukur','Langsung beri label aluminium'],0,'Klip baja juga bisa gagal di celah besar.',[23],{transfer:true}),
    trial('magnet','Pasang rel agar baja terangkat dan aluminium tertinggal pada celah sama.',[['Klip','Baja','Aluminium'],gap],[[0,0],[1,0]],'Gunakan hasil jarak dekat dan jauh.',[10],{transfer:true,start:[0,1],fail:26}),
    pick('Pindahkan pengganjal aluminium.',['Geser dengan tuas','Angkat dengan magnet'],0,'Lihat bahan yang masih di baki.',[11],{success:12,transfer:true})
  ],
  'S3-B':()=>[
    tap('life','Periksa tiga riwayat.',['Mobil','Benih','Batu'],'Cari catatan pertumbuhan.',[1,2]),
    pick('Apakah bergerak saja cukup untuk mengenali kehidupan?',['Cukup','Data belum cukup'],1,'Mainan juga bisa bergerak.',[22],{fail:3}),
    pick('Riwayat baru mencatat benih berkecambah. Label mana yang menunjukkan pertumbuhan?',['Benih','Mobil','Batu'],0,'Bandingkan riwayat, bukan gerak sesaat.',[23],{success:4}),
    order('Susun siklus tumbuhan berbunga. Mulai dari mana saja.',seed,'Ikuti urutan dari biji hingga biji baru.',[5,6,17],{cycle:true,demo:18}),
    order('Putar siklus kupu-kupu. Mulai dari mana saja.',moth,'Perhatikan tahap sesudah kepompong.',[17],{cycle:true,demo:19,fail:7,success:8}),
    pick('Tahap apa yang dihasilkan kupu-kupu dewasa untuk memulai generasi baru?',['Telur','Kepompong','Benih'],0,'Bandingkan kedua siklus.',[18,19],{transfer:true})
  ],
  'S3-K':()=>[
    tap('sort','Uji sifat tiga benda di celah tetap.',['Baja','Aluminium','Batu'],'Catat benda yang berhasil diangkat magnet.',[1]),
    pick('Klip baja, aluminium dan batu. Pilih cara mengelompokkan.', ['Bahan logam','Terangkat magnet'],null,'Gunakan satu aturan untuk semua.',[2],{criterion:true}),
    pick('Pilih kelompok yang memenuhi ciri tadi.',['Baja dan aluminium','Hanya baja','Hanya batu'],0,'Periksa semua anggota dengan aturan sama.',[],{byCriterion:true,fail:3,success:4}),
    order('Pisahkan klip, kerikil dan pasir. Pilih dua alat satu per satu.',['Magnet','Ayakan'],'Magnet menangkap baja. Kerikil lebih besar daripada lubang ayakan.',[],{either:true}),
    pick('Setelah klip terangkat dan pasir lolos, apa yang tertahan?',['Kerikil','Klip','Pasir'],0,'Bandingkan ukuran lubang dan butir.',[24]),
    pick('Serpihan mengilap baru datang. Sebelum memasukkannya ke wadah baja, uji sifat apa?',['Warna','Respons ke magnet dengan celah sama'],1,'Benda mengilap dapat memiliki sifat berbeda.',[],{transfer:true})
  ],
  'S3-E':()=>[
    guess('Mana yang menerima lebih banyak air?',['Batuan A','Batuan B'],[25]),
    trial('rock','Bandingkan batuan sama besar dengan 10 mL air selama satu menit.',[['Batuan','A','B'],['Waktu','1 menit','2 menit']],[[0,0],[1,0]],'Samakan waktu dan volume sampel.',[25]),
    order('Urutkan dari air masuk paling sedikit.',['Batuan B','Batuan A'],'Lihat hasil dengan waktu sama.',[]),
    pick('Batuan baru mengilap. Laporannya tanpa waktu. Bisakah kita membandingkannya?',['Belum, ulang dengan waktu sama','Ya, lihat kilapnya'],0,'Periksa waktu dan jumlah air.',[23],{transfer:true}),
    pick('Sampel lain berisi pecahan batu dan bahan organik. Apa yang cocok dengan laporan ini?',['Tanah','Logam murni'],0,'Pertimbangkan isi campuran.',[],{transfer:true})
  ]
})
const heatKnobs=[lid,distance,duration]
const pipe=[['Sakelar','Terbuka','Tutup'],['Pipa','Tersumbat','Bersih'],['Sambungan','Plastik','Tembaga'],['Baterai','Lepas','Pasang']]
const route=[['Jalur','Tepi','Luar'],['Indeks awal','1','3']]
Object.assign(steps,{
  'S4-F':v=>[
    trial('beam','Catat saat berkas tertutup, lurus ke layar, lalu terpantul ke sensor samping.',beamKnobs,[[0,0,0,0],[0,1,0,0],[0,1,0,1]],'Buka lintasan lampu. Sejajarkan layar sebelum memiringkan cermin.',[1,2],{fail:3,success:4,variants:[[[1,1,1,0],[1,0,1,0],[1,0,1,1]]],move:'Uji cahaya'}),
    guess('Tutup A lebih gelap. Mana yang akan lebih sejuk?',['Tutup A','Tutup B','Belum tahu'],[5]),
    tap('lux','Periksa dua sensor terang.',['Tutup A','Tutup B'],'Uji terpisah dari suhu.',[]),
    trial('heat','Uji kedua tutup dari '+(v?22:24)+' °C. Jarak dekat, satu interval.',heatKnobs,[[0,0,0],[1,0,0]],'Pilih termometer. Pertahankan jarak dan waktu.',[22,6],{fail:7,move:'Ukur suhu'}),
    pick('Berapa kenaikan A lalu B?',['4 dan 2 °C','2 dan 4 °C','Sama karena sama terang'],0,'Kurangi angka akhir dengan angka awal.',[21],{success:8}),
    pick('Dua hasil akhir 24 °C, tetapi jarak berbeda. Boleh langsung memilih?',['Ya','Ulangi dari jarak sama'],1,'Bandingkan kondisi awal dan lama paparan.',[7],{transfer:true}),
    trial('heat','Pindahkan sumber jauh untuk kedua kotak. Ulangi satu interval.',heatKnobs,[[0,1,0],[1,1,0]],'Hanya tutup yang boleh berbeda.',[6],{transfer:true,fail:7,move:'Ukur suhu'}),
    pick('Jaga titipan dengan kenaikan terkecil pada uji terakhir.',['Tutup A','Tutup B'],1,'Bandingkan dua kenaikan dari uji jarak jauh.',[],{transfer:true,success:26})
  ],
  'S4-B':()=>[
    tap('supply','Periksa dua label penyerapan.',['Akar','Usus halus'],'Perhatikan apa yang diserap oleh masing-masing bagian.',[13,14]),
    order('Ikuti perjalanan air pada tumbuhan.',['Akar menyerap air','Batang menyalurkan','Air sampai ke daun'],'Mulai dari tempat air masuk.',[14]),
    order('Susun bagan pencernaan sesuai jalur makanan.',['Mulut mengunyah','Kerongkongan menyalurkan','Lambung mengaduk dan mencerna','Usus halus menyerap sebagian besar zat gizi'],'Cari tempat mengunyah lalu ikuti salurannya.',[23]),
    pick('Di mana sebagian besar zat gizi diserap?',['Lambung','Usus halus','Akar'],1,'Baca lagi catatan fungsi.',[23],{fail:15}),
    pick('Label salah berbunyi “akar menyerap makanan jadi”. Ganti dengan apa?',['Akar menyerap air dan mineral','Akar mencerna makanan'],0,'Gunakan laporan kebun. Daun membuat makanan dengan energi cahaya.',[15],{transfer:true,success:16})
  ],
  'S4-K':()=>[
    guess('Air dipindah tanpa tumpah ke wadah lebar. Massanya?',['Berkurang','Tetap','Bertambah'],[9]),
    trial('scale','Nolkan tiap wadah kosong sebelum mengukur air yang dipindahkan.',[['Wadah','Tinggi','Lebar'],['Timbangan','Belum dinolkan','Nolkan dahulu']],[[0,1],[1,1]],'Massa wadah berbeda. Keluarkan dari pembacaan.',[],{move:'Tuang dan ukur',fx:'water'}),
    pick('Apa yang berubah setelah dituang?',['Tinggi air','Volume air','Massa air'],0,'Bandingkan gram dan mililiter setelah timbangan dinolkan.',[24]),
    tap('air','Tekan penggeser tabung berisi 100 mL udara dengan gaya sama.',['Terbuka','Tertutup'],'Udara dapat keluar dari lubang terbuka.',[10]),
    pick('Mengapa penggeser berhenti lebih awal saat ditutup?',['Tabung kosong','Udara terkurung menempati ruang'],1,'Bandingkan posisi akhir.',[11],{transfer:true,success:12})
  ],
  'S4-E':()=>[
    guess('Kapan bayangan tiang paling pendek di pelataran ini?',['Pagi','Siang','Sore'],[25]),
    tap('shadow','Tandai ujung bayangan di tiga waktu.',['08.00','12.00','16.00'],'Amati dari kaki tiang yang tetap.',[25]),
    order('Susun dari bayangan terpendek ke terpanjang.',['12.00','16.00','08.00'],'Hitung jarak dari kaki tiang, ke kiri atau ke kanan.',[]),
    pick('Label waktu hilang. Tiga petak ke kiri pada hari yang sama.', ['08.00','12.00','16.00'],2,'Cocokkan panjang serta arah.',[],{transfer:true}),
    pick('Tiang pindah ke tempat lain bulan depan. Apa yang perlu dilakukan?',['Salin persis tanda tadi','Ukur lagi di tempat baru'],1,'Lokasi dan tanggal sudah berubah.',[],{transfer:true})
  ],
  'S5-F':v=>[
    guess('Motor terdengar. Apakah air pasti sampai?',['Ya','Belum tentu'],[5]),
    pick('Pilih alat untuk memeriksa arus.',['Pengukur debit','Amperemeter'],1,'Arus listrik diukur dalam ampere.',[21]),
    trial('pump','Pasang baterai dan tembaga. Uji sakelar terbuka dan tertutup saat pipa tersumbat. Buka juga jalur air.',pipe,[[0,0,1,1],[1,0,1,1],[1,1,1,1]],'Lihat arus dan debit secara terpisah. Pertahankan penghantar tembaga.',[6],{start:v?[1,0,0,1]:[0,0,0,0],fail:7,move:'Uji 10 detik',fx:'engine'}),
    trial('pump','Dengan pipa bersih dan sakelar tertutup, bandingkan plastik dan tembaga.',pipe,[[1,1,0,1],[1,1,1,1]],'Pastikan baterai terhubung dan pipa bersih.',[6],{start:[1,1,1,1],fail:7,move:'Uji 10 detik'}),
    pick('Berapa debit jika 1 liter terkumpul tiap 10 detik?',['1 L/menit','6 L/menit','10 L/menit'],1,'Dalam semenit ada enam selang sepuluh detik.',[22],{success:8}),
    pick('Motor berputar, tetapi debit nol. Apa yang diperiksa dulu?',['Pipa tersumbat','Ganti motor'],0,'Gunakan bukti bahwa motor masih berputar.',[7],{transfer:true}),
    pick('Masuk 6 L/menit dan kembali 5 L/menit. Apakah pasti bocor?',['Pasti bocor','Periksa simpanan dan cabang lain'],1,'Selisih bisa tertampung di bagian lain.',[26],{transfer:true}),
    pick('Semua cabang sudah ditutup. Simpanan tetap. Terlihat 1 L/menit menetes dari sambungan.',['Perbaiki sambungan','Tambah pasokan terus'],0,'Jaga air yang sudah tersedia.',[],{transfer:true})
  ],
  'S5-B':()=>[
    tap('body','Baca dua grafik contoh pada setiap waktu.',['Awal','Usai aktivitas','Istirahat'],'Periksa napas dan denyut secara terpisah.',[9,10]),
    pick('Kedua grafik naik bersama. Apakah ini cukup membuktikan satu menyebabkan yang lain?',['Ya','Perlu bukti tambahan'],1,'Lihat apa yang terjadi pada saat yang sama.',[23]),
    order('Pasang pita berurutan untuk pertukaran gas, angkutan oksigen, lalu angkutan air di tumbuhan.',['Paru-paru','Darah','Pembuluh tumbuhan'],'Ikuti bahan yang dibawa.',[23]),
    pick('Apa yang tidak dilakukan pipa air biasa?',['Mengalirkan air','Menukar gas seperti paru-paru'],1,'Pisahkan fungsi pernapasan dari pengangkutan.',[11],{success:12}),
    order('Susun laporan tumbuhan berbunga.', ['Penyerbukan','Pembuahan','Pembentukan biji','Penyebaran biji'],'Serbuk sari sampai dahulu. Pembuahan dapat menyusul.',[13,14],{fail:15}),
    pick('Laporan baru hanya mencatat serbuk sari sampai di kepala putik. Apakah pembuahan sudah pasti terjadi?',['Sudah pasti','Belum tentu'],1,'Lihat tahap yang belum diamati.',[15],{transfer:true}),
    order('Bandingkan dengan laporan kupu-kupu.',moth,'Mulai dari telur. Tidak ada tahap penyebaran biji di sini.',[],{transfer:true})
  ],
  'S5-K':v=>[
    guess('Air di dasar berkurang dalam model tertutup. Apakah bocor?',['Pasti','Belum tentu'],[1]),
    tap('water','Mulai dari 100 mL air murni. Amati setelah satu selang waktu sama.',['Pendingin A','Pendingin B'],'Hitung juga uap dan embun di dinding.',[2],{fx:'water'}),
    pick('Berapa mL setara air yang belum masuk gelas atau dasar pada A dan B?',[[10,5],[15,5],[10,2]].map(x=>x.join(' dan ')),v,'Kurangi 100 dengan air di dasar dan gelas.',[3],{success:4}),
    tap('filter','Sekarang saring dua campuran lain.',['Air dan pasir','Air dan garam'],'Periksa apa yang melewati saringan.',[]),
    order('Temukan kembali garam dan tampung airnya dalam model tertutup.',['Uapkan air larutan','Embunkan uap di wadah lain'],'Garam tetap di wadah semula saat air menguap.',[24],{transfer:true}),
    pick('Air tampak jernih setelah disaring. Apa yang dapat kita simpulkan?',['Sudah aman diminum','Masih bisa mengandung zat terlarut'],1,'Ingat garam yang melewati saringan.',[],{transfer:true})
  ],
  'S5-E':()=>[
    trial('orbit','Putar bola Bumi. Tandai pelabuhan B saat gelap, fajar dan terang.',[['Rotasi','Awal','¼ putar','½ putar','¾ putar']],[[0],[1],[2]],'Sumber cahaya tetap di kiri. Lihat kapan B mulai mendapat cahaya.',[25],{move:'Tandai'}),
    pick('Gerak apa yang membuat siang berganti malam di pelabuhan?',['Rotasi Bumi','Bumi mengitari Matahari','Bulan mengitari Bumi'],0,'Perhatikan sumbu putarnya.',[]),
    order('Pasangkan orbit Bumi dahulu, lalu orbit Bulan.', ['Mengitari Matahari','Mengitari Bumi'],'Bedakan benda pusat lintasan masing-masing.',[]),
    pick('Jadwal hilir pukul 09.00. Langit sudah cerah pukul 07.00. Kapan mengirim air?',['07.00','09.00'],1,'Gunakan jam stasiun, terlepas dari cuaca.',[13],{transfer:true,success:16})
  ]
})
Object.assign(steps,{
  'S6-F':()=>[
    guess('Jika laju dua kali lipat, jarak rem di batu datar untuk massa 150 kg menjadi berapa kali?',['Dua','Empat','Sama'],[1,21]),
    trial('brake','Ukur di batu datar dengan 150 kg. Coba dua laju sejak rem aktif.',road,[[0,0,0,0],[1,0,0,0]],'Mulai dengan ban biasa. Hanya laju yang berbeda.',[21],{move:'Uji rem',fail:3}),
    trial('brake','Pada 4 m/s, uji kedua massa di batu datar lalu di pasir datar.',road,[[1,0,0,0],[1,1,0,0],[1,1,1,0],[1,0,1,0]],'Di batu ubah massa, lalu pindah ke pasir dengan massa tetap. Ulangi perbandingan.',[2],{start:[1,0,0,0],move:'Uji rem',fail:3}),
    pick('Mengapa jarak kedua massa di pasir sama?',['Cengkeraman membatasi keduanya','Massa tidak pernah berpengaruh'],0,'Batas cengkeraman pasir 2 m/s². Gaya rem 600 N memberi batas 4 atau 2 m/s². Yang terkecil berlaku.',[22]),
    trial('brake','Bandingkan batu datar dan menurun. Laju 4 m/s dan massa 300 kg.',road,[[1,1,0,0],[1,1,0,1]],'Pada turunan model, gravitasi mengurangi perlambatan bersih 1 m/s².',[3],{start:[1,1,0,0],move:'Uji rem'}),
    tap('spring','Tarik pegas dalam batas model. Bandingkan gaya pemulih.',['1 cm','2 cm'],'Perhatikan arah gaya saat pegas ditarik.',[],{success:4}),
    order('Pasang label aliran energi lampu dari sumber hingga keluaran.',['Energi kimia baterai','Energi listrik','Cahaya dan panas'],'Mulai dari energi yang tersimpan.',[5]),
    pick('Motor A menerima 100 J dan B 80 J. Gerak berguna masing-masing 60 J. Berapa panas dan bunyi gabungan?',['A 40 J dan B 20 J','A 20 J dan B 40 J'],0,'Kurangi masukan tiap motor dengan energi geraknya.',[6],{fail:7}),
    pick('Tanpa masukan lain, laporan A baru menyebut total keluaran 110 J.',['Simpan dan tandai ukur ulang','Hapus catatan','Gunakan langsung'],0,'Cocokkan satuan dan semua sumber energi.',[5],{transfer:true,success:8})
  ],
  'S6-B':()=>[
    guess('Dua contoh daun sudah dikosongkan dari cadangan pati. Mana yang diperkirakan mengandung pati nanti?',['Terkena cahaya','Tertutup','Keduanya'],[9]),
    trial('starch','Bandingkan cahaya pada laporan dengan air cukup dan karbon dioksida sama.',[['Cahaya','Tertutup','Terang'],['Air','Cukup','Kurang']],[[0,0],[1,0]],'Jaga air dan waktu tetap sama. Periksa hasil uji pati.',[10],{fail:11,move:'Buka laporan'}),
    pick('Mana yang sesuai dengan bukti?',['Air dan mineral saja sudah cukup','Data mendukung perlunya cahaya'],1,'Bandingkan dua hasil uji pati.',[11],{success:12}),
    order('Susun masukan, hasil pembuatan makanan, lalu penyimpanan.',['Air dan karbon dioksida dengan energi cahaya','Gula terbentuk dan oksigen dilepas','Sebagian gula disimpan sebagai pati'],'Mineral mendukung pertumbuhan. Gula dibuat tumbuhan.',[]),
    order('Ikuti aliran energi dalam hubungan makan.',['Cahaya','Produsen','Konsumen tingkat satu','Konsumen tingkat dua'],'Ikuti dari sumber energi. Materi dapat berputar, energi mengalir.',[]),
    pick('Dua survei menunjukkan cahaya turun dari 8 ke 5 petak dan konsumen dari 12 ke 9. Apa yang perlu diperiksa?',['Perpindahan atau perubahan tempat hidup','Tak perlu data lagi'],0,'Cari kemungkinan lain yang juga cocok dengan data.',[23],{transfer:true})
  ],
  'S6-K':()=>[
    guess('Dalam udara sama, keping mana yang akan lebih berkarat?',['Lembap','Kering'],[24]),
    trial('rust','Bandingkan dua keping tanpa lapisan selama satu pekan. Udara tersedia.',[['Kondisi','Kering','Lembap'],['Pelapis','Tanpa','Ada']],[[0,0],[1,0]],'Bandingkan bagian berkarat. Ubah kelembapan saja.',[24],{move:'Lihat hari 7'}),
    pick('Garam diperoleh lagi dari larutan. Karat terbentuk dari baja. Manakah bahan baru?',['Karat','Garam yang ditemukan lagi'],0,'Warna saja belum cukup untuk mengenali bahan baru.',[]),
    trial('rust','Uji lapisan pelindung di lingkungan lembap yang sama.',[['Kondisi','Kering','Lembap'],['Pelapis','Tanpa','Ada']],[[1,0],[1,1]],'Samakan kelembapan, udara dan waktu.',[24],{move:'Lihat hari 7',start:[1,0],transfer:true}),
    pick('Pilih keping untuk melindungi kapal di tempat lembap.',['Tanpa lapisan','Dengan lapisan'],1,'Bandingkan petak yang berkarat.',[],{transfer:true})
  ],
  'S6-E':()=>[
    guess('Pada hujan yang sama, lereng mana yang memberi lebih banyak endapan?',['Landai','Curam'],[25]),
    trial('slope','Bandingkan dua lereng dengan tanah sama dan empat takar hujan.',[angle,['Hujan','4 takar','8 takar']],[[0,0],[1,0]],'Tunggu waktu yang sama. Timbang endapan.',[25],{move:'Alirkan hujan',fx:'water'}),
    pick('Mana yang merupakan pengamatan di teluk?',['Sensor 08.00 menunjukkan indeks 1','Proyeksi sesudah lintasan berikutnya 2'],0,'Cari waktu dan pembacaan alat.',[13,14],{fail:15}),
    pick('Kekeruhan naik sesudah hujan dan kapal lewat. Apakah jumlah konsumen pasti turun karena kapal?',['Ya','Belum cukup data'],1,'Pisahkan hujan dan lintasan kapal. Hitung populasi dalam survei tersendiri.',[15]),
    trial('route','Mulai dengan 40 energi dan indeks 1. Bandingkan prakiraan Tepi (A) dan Luar (C).',route,[[0,0],[1,0]],'Tepi menambah 1, Luar tetap. Batas 3. Sisa energi sudah memperhitungkan penjemputan Bak.',[26],{move:'Pratinjau'}),
    trial('route','Sensor baru menunjukkan 3. Bandingkan lagi kedua prakiraan dengan 40 energi awal.',route,[[0,1],[1,1]],'Ubah indeks awal untuk kedua jalur.',[14],{start:[0,1],move:'Pratinjau',transfer:true}),
    pick('Batas kekeruhan 3. Pilih rute untuk menjaga tepian dan menjemput Bak.',['Tepi dengan rencana A','Luar dengan rencana C'],1,'Gunakan hasil dengan pembacaan baru dan energi tersisa.',[26],{transfer:true,success:16})
  ]
})

export function lesson(id,variant=0){
  return steps[id](variant)
}
const equal=(a,b)=>a.length===b.length&&a.every((n,i)=>n===b[i])
export function validParams(task,params){
  return Array.isArray(params)&&params.length===(task.knobs?.length||0)&&
    params.every((x,i)=>Number.isInteger(x)&&x>=0&&x<task.knobs[i].length-1)
}
// Catatan lama tetap berguna sebagai pembanding. Kondisi terakhir juga harus
// sesuai rancangan yang lengkap sebelum pemain boleh meneruskan kegiatan.
function comparison(task,tests,current=true){
  return [task.goals,...task.variants||[]].map(goals=>{
    const todo=goals.slice()
    for(const test of tests){
      const i=todo.findIndex(g=>equal(g,test))
      if(i>=0)todo.splice(i,1)
    }
    if(current&&!todo.length&&!goals.some(g=>equal(g,tests.at(-1))))todo.push(goals[0])
    return {goals,todo}
  }).sort((a,b)=>a.todo.length-b.todo.length)[0]
}
export function remaining(task,tests){
  return comparison(task,tests).todo
}
export function evaluate(task,selected,criterion){
  if(task.kind==='pick')return task.guess||task.criterion||selected[0]===(task.byCriterion?criterion:task.answer)
  if(task.kind==='trial')return !remaining(task,selected).length
  const n=task.options.length
  return selected.length===n&&(task.either||selected.every((x,i)=>x===(i+(task.cycle?selected[0]:0))%n))
}
export function initial(steps,index=0){
  const task=steps[index]
  return {step:index,params:task.start||task.knobs?.map(()=>0)||[],selected:[],ready:false,guide:0}
}
export function labels(task,params){
  return params.map((value,i)=>task.knobs[i][value+1]).join(' · ')
}

// Simpan indeks saja untuk memulihkan kontrol. Hasil selalu dihitung ulang dari model.
function validSelection(task,selected){
  if(!Array.isArray(selected))return false
  if(task.kind==='trial')return selected.length<=64&&selected.every(x=>validParams(task,x))
  return selected.length<=(task.kind==='order'?task.options.length:1)&&
    new Set(selected).size===selected.length&&selected.every(n=>Number.isInteger(n)&&n>=0&&n<task.options.length)
}
export function restore(steps,saved){
  const start={version:1,...initial(steps),history:[],help:0,revisions:0}
  if(!saved||saved.version!==1)return start
  const {step,history,params,selected,guide,help,revisions}=saved,task=steps[step]
  if(!Number.isInteger(step)||!task||!Array.isArray(history)||step!==history.length||
    ![guide,help,revisions].every(n=>Number.isSafeInteger(n)&&n>=0)||guide>3||help>3||
    !validParams(task,params)||!validSelection(task,selected))return start
  const criterion=history[steps.findIndex(t=>t.criterion)]?.[0]
  // Profil lama mungkin sudah melewati tahap dengan uji tambahan setelah
  // pasangan sah. Pertahankan tahap itu, periksa kontrol aktif secara ketat.
  if(!history.every((values,i)=>{
    const previous=steps[i]
    return validSelection(previous,values)&&values.length&&(previous.kind==='trial'?
      !comparison(previous,values,false).todo.length:evaluate(previous,values,criterion))
  }))return start
  const ready=saved.ready===true&&!!selected.length&&evaluate(task,selected,criterion)&&
    (task.kind!=='trial'||equal(params,selected.at(-1)))
  return {version:1,step,params,history,selected,guide,help,revisions,ready}
}
export function report(steps,state,variant,notebook=false){
  const records=[]
  let prediction,concept=false,process=false,transfer=false
  const history=[...state.history,state.selected]
  history.forEach((values,index)=>{
    const t=steps[index]
    if(t.kind==='trial'){
      // Buku menampilkan setiap percobaan. Untuk bukti dan laporan di final
      // gunakan hanya pembacaan dari rancangan yang berhasil, termasuk
      // pengulangan yang memang diwajibkan pada pengujian magnet.
      const complete=index<state.step||state.ready
      let samples=values
      if(!notebook&&complete){
        const plan=comparison(t,values)
        samples=plan.todo.length?comparison(t,values,false).goals:plan.goals
      }
      for(const x of samples)records.push({step:index,tool:t.tool,title:t.q,params:labels(t,x),result:measure(t.tool,x,variant)})
    }
    if(index>=state.step&&!state.ready)return
    if(t.guess)prediction=t.options[values[0]]
    if(t.transfer)transfer=true
    if(t.kind==='trial'||t.kind==='order')process=true
    if(!t.criterion&&!t.guess&&(t.kind!=='trial'||t.transfer))concept=true
  })
  const evidence=records.slice(-2).map(r=>r.params+' → '+r.result).join(' • ')
  return {...state,variant,records,evidence,prediction,concept,process,transfer:transfer?(state.help?'dibantu':'mandiri'):'belum'}
}
