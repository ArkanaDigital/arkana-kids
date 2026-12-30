// Isi koleksi dan pintu bonus. Hanya nama dan kalimat, jadi ringan dibaca halaman mana pun. Modelnya di mainan.mjs.
// Tiap mainan: [kode, nama, English, kalimat Kila, English sentence, teka-teki Lipat].
export const rakMainan=['Jalan dan langit','Taman bermain','Kota kecil','Mainan kayu','Dapur','Angkasa']
const isi=[
  ['mobil','Mobil','Car','Mobil! Rodanya bulat, jadi mudah menggelinding.','The car has four wheels.','Rodaku empat. Aku melaju di jalan dan berhenti di lampu merah. Siapa aku?'],
  ['truk','Truk','Truck','Truk! Baknya bisa miring untuk menurunkan pasir.','The truck carries sand.','Bakku besar dan bisa miring. Pasir dan batu sering menumpang padaku. Siapa aku?'],
  ['kereta','Kereta','Train','Kereta! Gerbongnya bergandengan dan selalu ikut rel.','The train runs on the track.','Aku panjang. Gerbongku bergandengan, dan jalanku selalu di atas rel. Siapa aku?'],
  ['perahu','Perahu layar','Boat','Perahu layar! Angin mendorong layarnya.','The boat floats on the water.','Aku mengapung di air. Angin mendorong layarku. Siapa aku?'],
  ['pesawat','Pesawat','Airplane','Pesawat! Sayapnya membantu mengangkatnya ke udara.','The airplane flies in the sky.','Sayapku dua, tapi aku tidak punya bulu. Aku terbang membawa penumpang. Siapa aku?'],
  ['roket','Roket','Rocket','Roket! Gas panas menyembur ke bawah, roketnya naik ke atas.','The rocket goes up, up, up!','Hitung mundur dulu. Tiga, dua, satu! Aku melesat ke angkasa. Siapa aku?'],
  ['balon','Balon udara','Hot-air balloon','Balon udara! Udara panas di dalamnya membuatnya naik.','Hot air goes up.','Perutku berisi udara panas. Keranjangku menggantung di bawah. Siapa aku?'],
  ['heli','Helikopter','Helicopter','Helikopter! Baling-balingnya di atas, jadi bisa naik lurus.','The blades spin very fast.','Baling-balingku ada di atas. Aku bisa diam di udara. Siapa aku?'],
  ['pohon','Pohon apel','Apple tree','Pohon apel! Akarnya minum, daunnya menangkap cahaya.','The apples are red.','Akarku di tanah, buahku merah, dan di bawahku teduh. Siapa aku?'],
  ['bunga','Bunga matahari','Sunflower','Bunga matahari! Saat muda, kuncupnya mengikuti arah matahari.','The flower is yellow.','Kelopakku kuning dan bijiku banyak. Namaku memakai nama matahari. Siapa aku?'],
  ['mancur','Air mancur','Fountain','Air mancur! Pompa mendorong airnya naik, lalu jatuh lagi.','The water goes up and down.','Airku naik, lalu jatuh. Naik lagi, lalu jatuh lagi. Siapa aku?'],
  ['kincir','Kincir angin','Windmill','Kincir angin! Angin bertiup, baling-balingnya berputar.','The wind turns the windmill.','Aku berdiri tinggi. Kalau angin datang, baling-balingku berputar. Siapa aku?'],
  ['ayunan','Ayunan','Swing','Ayunan! Maju, mundur, maju lagi.','The swing goes back and forth.','Aku maju dan mundur, tapi tidak pernah pergi jauh. Siapa aku?'],
  ['perosotan','Perosotan','Slide','Perosotan! Naik lewat tangga, turun meluncur.','Climb up and slide down.','Naik lewat tanggaku, lalu turun meluncur. Siapa aku?'],
  ['jungkit','Jungkat-jungkit','Seesaw','Jungkat-jungkit! Yang berat turun, yang ringan naik.','One side goes up, one side goes down.','Kalau ujung kiriku turun, ujung kananku naik. Siapa aku?'],
  ['layangan','Layang-layang','Kite','Layang-layang! Talinya dipegang, anginnya mengangkat.','The kite has a long tail.','Aku terbang, tapi selalu diikat tali. Ekorku melambai. Siapa aku?'],
  ['rumah','Rumah','House','Rumah! Tempat pulang dan beristirahat.','The house has a door and a window.','Aku punya pintu, jendela dan atap. Kamu pulang kepadaku. Siapa aku?'],
  ['masjid','Masjid','Mosque','Masjid! Tempat kita salat bersama.','We pray at the mosque.','Kubahku bulat dan menaraku tinggi. Orang datang ke tempatku untuk salat. Siapa aku?'],
  ['mercusuar','Mercusuar','Lighthouse','Mercusuar! Cahayanya menunjukkan letak pantai.','The light helps the ships.','Aku berdiri di tepi laut. Lampuku berputar supaya kapal tahu letak pantai. Siapa aku?'],
  ['jembatan','Jembatan','Bridge','Jembatan! Kita bisa menyeberang tanpa basah.','The bridge goes over the river.','Kakiku di dua tepi sungai. Kamu menyeberang di atasku. Siapa aku?'],
  ['tenda','Tenda','Tent','Tenda! Rumah kecil yang bisa dilipat.','The tent is warm inside.','Aku rumah dari kain. Selesai berkemah, aku dilipat. Siapa aku?'],
  ['jam','Menara jam','Clock tower','Menara jam! Jarum panjang menunjukkan menit.','The clock tells the time.','Aku punya dua jarum, tapi tidak bisa menjahit. Siapa aku?'],
  ['sumur','Sumur','Well','Sumur! Airnya diambil dari dalam tanah.','The water is deep down.','Aku dalam dan berair. Emberku turun kosong, lalu naik penuh. Siapa aku?'],
  ['kastel','Kastel balok','Castle','Kastel balok! Disusun dari bawah, satu demi satu.','The castle has tall towers.','Menaraku banyak. Benderaku berkibar di puncak. Siapa aku?'],
  ['balok','Balok susun','Blocks','Balok susun! Yang besar di bawah supaya kuat.','Stack the blocks.','Aku disusun tinggi-tinggi. Kalau miring aku roboh, lalu disusun lagi. Siapa aku?'],
  ['gasing','Gasing','Spinning top','Gasing! Selama berputar, gasingnya bisa berdiri.','The top spins and spins.','Aku berdiri hanya kalau berputar. Kalau berhenti, aku rebah. Siapa aku?'],
  ['bola','Bola','Ball','Bola! Dilempar ke lantai, ia memantul.','The ball bounces.','Aku bulat. Dilempar ke lantai, aku melompat lagi. Siapa aku?'],
  ['kejutan','Kotak kejutan','Surprise box','Kotak kejutan! Per di dalamnya tertekan, lalu... hop!','Pop! Here is a star.','Buka tutupku, hop! Bintangku melompat keluar. Siapa aku?'],
  ['cincin','Menara cincin','Stacking rings','Menara cincin! Urutkan dari yang paling besar.','Big ring, small ring.','Cincinku warna-warni. Yang besar di bawah, yang kecil di atas. Siapa aku?'],
  ['kitiran','Kitiran kertas','Pinwheel','Kitiran kertas! Tiup pelan, ia berputar.','Blow on the pinwheel.','Aku dilipat dari kertas. Tiuplah, nanti aku berputar. Siapa aku?'],
  ['yoyo','Yoyo','Yo-yo','Yoyo! Turun sampai ujung tali, lalu naik lagi.','The yo-yo goes down and up.','Aku turun lewat tali, lalu naik lagi ke tanganmu. Siapa aku?'],
  ['cangkir','Cangkir putar','Teacup ride','Cangkir putar! Duduk, pegangan, lalu berputar.','Round and round we go.','Bentukku seperti cangkir, tapi tidak berisi teh. Duduklah, lalu kita berputar. Siapa aku?'],
  ['kue','Kue stroberi','Cake','Kue stroberi! Dipotong sama besar supaya adil.','Share the cake.','Aku manis dan empuk. Potonglah sama besar supaya semua kebagian. Siapa aku?'],
  ['teko','Teko','Teapot','Teko! Tuang pelan-pelan supaya tidak tumpah.','Pour the tea slowly.','Perutku hangat dan moncongku panjang. Miringkan aku pelan-pelan. Siapa aku?'],
  ['semangka','Semangka','Watermelon','Semangka! Hijau di luar, merah di dalam.','Green outside, red inside.','Hijau di luar, merah di dalam, dan bijiku hitam. Siapa aku?'],
  ['eskrim','Es krim','Ice cream','Es krim! Cepat dimakan sebelum meleleh.','The ice cream is cold.','Aku dingin dan manis. Kalau terlalu lama menunggu, aku meleleh. Siapa aku?'],
  ['kurma','Kurma','Dates','Kurma! Manis, dan bijinya satu di tengah.','Dates are sweet.','Aku cokelat dan manis. Aku sering ada di meja saat berbuka puasa. Siapa aku?'],
  ['buah','Keranjang buah','Fruit basket','Keranjang buah! Ada jeruk, apel dan pisang.','Apple, orange, banana.','Aku punya pegangan. Apel, jeruk dan pisang duduk di dalamku. Siapa aku?'],
  ['jus','Mesin jus','Juice maker','Mesin jus! Buahnya berputar, jadi minuman.','Fresh orange juice.','Masukkan buah ke dalamku. Brrr, jadilah minuman. Siapa aku?'],
  ['pemanggang','Pemanggang roti','Toaster','Pemanggang roti! Tunggu sebentar, rotinya melompat.','Pop! The toast is ready.','Roti masuk ke dalamku. Tunggu sebentar, hop! Rotinya hangat. Siapa aku?'],
  ['teropong','Teropong','Telescope','Teropong! Yang jauh terlihat lebih dekat.','I can see the moon.','Lihatlah lewat lubang kecilku. Bulan yang jauh terlihat lebih dekat. Siapa aku?'],
  ['bulan','Bulan sabit','Moon','Bulan sabit! Cahayanya pantulan dari matahari.','The moon shines at night.','Kadang aku bulat, kadang sabit. Aku sering terlihat di malam hari. Siapa aku?'],
  ['pelangi','Pelangi','Rainbow','Pelangi! Cahaya matahari bertemu titik-titik air.','Red, yellow, green, blue.','Aku melengkung dan warna-warni. Aku muncul saat hujan bertemu cahaya matahari. Siapa aku?'],
  ['awan','Awan hujan','Rain cloud','Awan hujan! Titik airnya berkumpul, lalu turun.','It is raining.','Aku melayang di langit. Kalau titik airku sudah berat, turunlah hujan. Siapa aku?'],
  ['saturnus','Planet Saturnus','Saturn','Planet Saturnus! Cincinnya dari es dan batu.','Saturn has rings.','Aku planet yang jauh. Cincinku dari es dan batu. Siapa aku?'],
  ['lentera','Lentera','Lantern','Lentera! Cahaya kecil yang bisa dibawa.','The lantern is bright.','Aku menyala saat gelap. Bawalah aku dengan gagangku. Siapa aku?'],
  ['satelit','Satelit','Satellite','Satelit! Ia mengelilingi Bumi dan mengirim gambar.','The satellite goes around the Earth.','Aku mengelilingi Bumi. Papanku menangkap cahaya matahari. Aku mengirim gambar awan. Siapa aku?'],
  ['tatasurya','Tata surya','Solar system','Tata surya! Planet-planet beredar mengelilingi matahari.','The Earth goes around the Sun.','Di tengahku ada matahari. Planet-planet berkeliling di sekitarnya. Siapa aku?']
]
export const mainan=isi.map(([id,nama,en,kata,kalimat,teka],i)=>({id,nama,en,kata,kalimat,teka,rak:Math.floor(i/8)}))
export const urutMainan=mainan.map(m=>m.id)
export const infoMainan=Object.fromEntries(mainan.map(m=>[m.id,m]))

export const permainan=[
  ['cuci','Cuci Mobil','Gosok lumpurnya sampai kinclong'],
  ['gelembung','Tiup Gelembung','Pecahkan gelembung yang disebut'],
  ['kelereng','Luncur Kelereng','Atur papan sampai loncengnya berbunyi'],
  ['kue','Dapur Kue','Aduk, panggang, hias, lalu bagikan'],
  ['senter','Cari dengan Senter','Temukan mainan yang tertinggal'],
  ['layang','Layang-layang','Terbang di antara awan'],
  ['teka','Teka-teki Lipat','Dengarkan, lalu tebak']
].map(([id,nama,ringkas])=>({id,nama,ringkas}))

export const rakCerita=['Adab sehari-hari','Sains kecil','Berani dan sabar','Syukur dan berbagi']
const judul=['Salam di Depan Pintu','Cangkir yang Terlalu Penuh','Bola Siapa Ini?','Maaf dari Lipat','Antre di Perosotan','Suara yang Kecil',
  'Kenapa Bayanganku Panjang?','Perjalanan Setetes Air','Kincir yang Diam','Es Krim di Bawah Matahari','Perahu dari Kertas','Bulan Ikut Pulang',
  'Malam Tanpa Lampu','Menara yang Roboh Tiga Kali','Layangan Tersangkut','Roket Menunggu Cuaca','Kereta Kecil di Tanjakan','Aku Belum Bisa',
  'Satu Semangka untuk Semua','Hujan di Hari Main','Hadiah Tanpa Nama','Jembatan untuk Tera','Halaman yang Bersih','Sebelum Tidur']
const sampul=['rumah','teko','bola','perahu','perosotan','mancur','lentera','awan','kincir','eskrim','perahu','bulan','tenda','balok','layangan','roket','kereta','yoyo',
  'semangka','pelangi','kejutan','jembatan','buah','tatasurya']
export const cerita=judul.map((nama,i)=>({id:'C'+String(i+1).padStart(2,'0'),nama,sampul:sampul[i],rak:Math.floor(i/6)}))
export const pintu=[...permainan.map(p=>p.id),...cerita.map(c=>c.id)]
export const alamatPintu=id=>/^C\d\d$/.test(id)?'#/cerita/'+id:'#/bonus/'+id
