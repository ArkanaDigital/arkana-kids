// Contoh angka "Uji misi" musim 2 (Kelas 2 SD, E13–E18), cara lain yang sah, dan susunan yang belum benar.
import test from 'node:test'
import assert from 'node:assert/strict'
import {muatEpisode} from '../web/petualangan/naskah.mjs'
import {pemain,pengacak,periksaSoal} from '../web/petualangan/logika.mjs'

const daftar=['E13','E14','E15','E16','E17','E18']
const episode=Object.fromEntries(await Promise.all(daftar.map(async id=>[id,await muatEpisode(id)])))
const babak=daftar.flatMap(id=>episode[id].alur.filter(l=>l.jenis==='coba').map(l=>({id,nama:`${id}/${l.id}`,soal:l.soal})))

/** Anak yang sedang bermain. Jumlah seluruh benda diperiksa sesudah setiap gerakan, juga sesudah Batal. */
function mulai(nama,varian=0){
  const {soal}=babak.find(b=>b.nama===nama),p=pemain(soal,{varian}),r=()=>soal.pembaca(p.keadaan)
  const total=()=>r().luar().reduce((n,id)=>n+(r().benda(id).nilai??1),0),modal=total()
  const lakukan=a=>{
    assert(!p.beres,`${nama} sudah selesai sebelum ${JSON.stringify(a)}`)
    const h=p.lakukan(a)
    assert.equal(h.tolak,undefined,`${nama} ${JSON.stringify(a)} ditolak: ${h.tolak}`)
    assert.equal(total(),modal,`${nama} jumlahnya berubah sesudah ${JSON.stringify(a)}`)
    return h
  }
  const g={
    soal,p,lakukan,modal,
    /** Dorong n benda terdepan. `pindah` untuk satu benda dengan id tertentu. */
    dorong:(dari,n,ke)=>lakukan({jenis:'pindah',benda:r().isi(dari)[n-1],ke}),
    pindah:(benda,ke,slot)=>lakukan({jenis:'pindah',benda,ke,...slot===undefined?{}:{slot}}),
    putar:(alat,nilai)=>lakukan({jenis:'putar',alat,nilai}),
    tekan:alat=>lakukan({jenis:'tekan',alat}),
    kemas:wadah=>lakukan({jenis:'kemas',wadah}),
    buka:benda=>lakukan({jenis:'buka',benda}),
    tolak(a,alasan){const s=p.keadaan;assert.match(p.lakukan(a).tolak??'(diterima)',alasan);assert.equal(p.keadaan,s)},
    batal(n=Infinity){for(;n&&p.riwayat.length;n--){p.batal();assert.equal(total(),modal)}},
    isi:w=>r().isi(w),
    nilaiSemua:w=>r().isi(w).map(id=>r().benda(id).nilai),
    get baca(){return soal.baca(p.keadaan)},
    get beres(){return p.beres}
  }
  return g
}
const benda=(g,...nilai)=>{const pakai=new Set();return nilai.map(n=>{const r=g.soal.pembaca(g.p.keadaan),id=r.luar().find(id=>r.benda(id).nilai===n&&!pakai.has(id));pakai.add(id);return id})}

test('jalan tercepat setiap babak dan setiap varian 2 sampai 12 gerakan',()=>{
  assert.equal(babak.length,15)
  for(const {nama,soal} of babak){
    assert(soal.varian>=3,nama)
    for(const n of periksaSoal(soal,{nama,acak:0}))assert(n>=2&&n<=12,`${nama}: ${n}`)
  }
})

test('umpan, petunjuk dan penolakan singkat, utuh, dan tidak memakai kata terlarang',()=>{
  const terlarang=/\b(ajaib|sakti|magis|sihir|mantra|ramalan|jimat|dewa|dewi|beruntung|keberuntungan|hoki|neraka|azab|dosa|lagu|musik)\b/i,rusak=/undefined|NaN|\[object/,rng=pengacak(17)
  const periksa=(nama,k)=>{if(k)assert(k.split(/\s+/).length<=16&&!terlarang.test(k)&&!rusak.test(k),`${nama}: "${k}"`)}
  for(const {nama,soal} of babak)for(let v=0;v<soal.varian;v++)for(let i=0;i<12;i++){
    let s=soal.awal(v)
    const nilai=u=>{assert(['kurang','maju','lebih','pas'].includes(u?.nada),nama);periksa(nama,u.kata)}
    for(let j=0;j<12&&!soal.beres(s);j++){
      const h=soal.aksi(s,rng.pilih(soal.mungkin(s))),r=soal.pembaca(s=h.state),d=soal.susunan(s),b=r.luar()[0]
      nilai(soal.umpan(s,h.kejadian))
      soal.petunjuk(s).forEach(k=>periksa(nama,k))
      for(const a of [...Object.keys(d.wadah).flatMap(w=>[{jenis:'kemas',wadah:w},{jenis:'pindah',benda:rng.pilih(r.luar()),ke:w}]),{jenis:'buka',benda:b},...Object.keys(d.tekan).map(alat=>({jenis:'tekan',alat}))])
        periksa(nama,soal.aksi(s,a).tolak)
    }
    while(!soal.beres(s)){const h=soal.aksi(s,soal.langkah(s));s=h.state;nilai(soal.umpan(s,h.kejadian))}
    assert.equal(soal.umpan(s,[{jenis:'pindah'}]).nada,'pas',nama)
  }
})

// E13 -------------------------------------------------------------------------------------------------

test('E13 daya 305 adalah 3 ratusan, 0 puluhan, dan 5 satuan',()=>{
  for(const urutan of [[['relKubus',3,'ratusan'],['relSel',5,'satuan']],[['relSel',5,'satuan'],['relKubus',1,'ratusan'],['relKubus',2,'ratusan']]]){
    const g=mulai('E13/panel')
    urutan.forEach(a=>g.dorong(...a))
    assert(g.beres)
    assert.deepEqual(g.baca.angka,[3,0,5])
    assert.equal(g.baca.daya,305)
    g.batal();assert.deepEqual(g.baca.angka,[0,0,0])
  }
})

test('E13 lima sel tidak bisa menjadi puluhan dan jarum yang lewat belum selesai',()=>{
  const g=mulai('E13/panel')
  g.tolak({jenis:'pindah',benda:'sel5',ke:'puluhan'},/terlalu kecil/)
  g.tolak({jenis:'pindah',benda:'batang1',ke:'satuan'},/terlalu besar/)
  g.dorong('relKubus',3,'ratusan')
  const h=g.dorong('relBatang',5,'puluhan')
  assert.equal(g.baca.daya,350);assert.equal(h.umpan.nada,'lebih');assert(!g.beres,'350 bukan 305')
  g.dorong('puluhan',5,'relBatang');g.dorong('relSel',5,'satuan')
  assert(g.beres)
})

test('E13 nilai tetap ketika satu kubus diurai menjadi sepuluh batang',()=>{
  const g=mulai('E13/pintu')
  g.dorong('relKubus',2,'ratusan')
  assert.equal(g.baca.daya,200)
  g.dorong('ratusan',1,'puluhan')
  assert.deepEqual(g.baca.angka,[1,10,0]);assert.equal(g.baca.daya,200,'jarum tidak bergerak')
  g.kemas('puluhan')
  assert.deepEqual(g.baca.angka,[2,0,0]);assert.equal(g.baca.daya,200)
  g.tolak({jenis:'pindah',benda:g.isi('relKubus')[0],ke:'ratusan'},/penuh/)
  g.dorong('relKubus',1,'puluhan');g.dorong('relSel',5,'satuan')
  assert(g.beres)
  assert.deepEqual(g.baca.angka,[2,10,5]);assert.equal(g.baca.daya,305);assert.deepEqual(g.baca.lokomotif,[3,0,5])
})

test('E13 pintu penukar menunggu sepuluh batang',()=>{
  const g=mulai('E13/pintu')
  g.tolak({jenis:'pindah',benda:g.isi('relBatang')[2],ke:'ratusan'},/sepuluh batang/)
  g.dorong('relKubus',1,'relBatang')
  assert.equal(g.isi('relBatang').length,13);assert.equal(g.baca.daya,0,'mengurai di rak tidak menambah daya gerbong')
  g.dorong('relBatang',12,'ratusan')
  assert.deepEqual(g.baca.angka,[1,0,0]);assert.equal(g.isi('relBatang').length,3)
})

test('E13 gerbong 305, 350, 530 berurutan, lalu 509 di depan 590',()=>{
  const g=mulai('E13/gandeng')
  g.pindah('gerbong350','rel',0);g.pindah('gerbong305','rel',1)
  assert.equal(g.baca.sebab,'tinggi','350 melayang lebih tinggi daripada 305')
  g.pindah('gerbong530','rel',2)
  assert(!g.beres);assert.deepEqual([g.baca.mulai,g.baca.henti],[2,1])
  g.pindah('gerbong305','rel',0)
  assert(g.beres);assert.deepEqual(g.baca.daya,[305,350,530])

  const h=mulai('E13/gandeng',1)
  h.pindah('gerbong590','rel',0);h.pindah('gerbong509','rel',1)
  assert.equal(h.baca.sebab,'tinggi')
  h.pindah('gerbong509','rel',0)
  assert.equal(h.baca.sebab,'sampai');assert(!h.beres,'dua gerbong masih menunggu')
  h.pindah('gerbong950','rel',3)
  assert.equal(h.baca.sebab,'sela')
  h.pindah('gerbong905','rel',2)
  assert(h.beres);assert.deepEqual(h.baca.daya,[509,590,905,950])
})

// E14 -------------------------------------------------------------------------------------------------

test('E14 168 + 157 = 325 dengan dua urutan penukaran',()=>{
  for(const urutan of [['satuan','puluhan'],['puluhan','satuan']]){
    const g=mulai('E14/gabung')
    assert.deepEqual(g.baca.gerobak,[168,157])
    g.tekan('timur')
    assert.deepEqual(g.baca.angka,[1,6,8]);assert(!g.beres)
    const h=g.tekan('barat')
    assert.deepEqual(g.baca.angka,[2,11,15]);assert.deepEqual(g.baca.goyang,[false,true,true])
    assert.equal(g.baca.jumlah,325);assert.equal(h.umpan.nada,'lebih');assert(!g.beres,'baki masih meluap')
    urutan.forEach(w=>g.kemas(w))
    assert(g.beres);assert.deepEqual(g.baca.angka,[3,2,5]);assert.equal(g.baca.jumlah,325)
  }
})

test('E14 menukar bertahap: tuang, longgarkan, lalu tuang lagi, dan puluhan bisa habis',()=>{
  const g=mulai('E14/gabung',2)
  g.tekan('barat');g.tekan('timur')
  assert.deepEqual(g.baca.angka,[1,9,13]);assert.deepEqual(g.baca.goyang,[false,false,true])
  g.dorong('satuan',10,'puluhan')
  assert.deepEqual(g.baca.angka,[1,10,3]);assert(!g.beres,'puluhannya baru saja genap sepuluh')
  g.dorong('puluhan',10,'ratusan')
  assert(g.beres);assert.deepEqual(g.baca.angka,[2,0,3])
})

test('E14 bungkus bisa dibuka lagi dan isinya masih benda yang sama',()=>{
  const g=mulai('E14/gabung')
  g.tekan('timur');g.tekan('barat')
  const isi=g.isi('satuan').slice(0,10),jadi=g.kemas('satuan').kejadian.find(e=>e.jenis==='kemas')
  assert.deepEqual(jadi.dari,isi);assert.equal(g.isi('satuan').length,5)
  g.buka(jadi.jadi)
  assert.deepEqual(g.isi('satuan').slice(-10).sort(),isi.sort());assert.equal(g.baca.jumlah,325)
  g.tolak({jenis:'pindah',benda:g.isi('satuan')[8],ke:'puluhan'},/sepuluh sel/)
  g.batal();assert.deepEqual(g.baca.gerobak,[168,157])
})

test('E14 325 + 75 = 400 dan ruang satuan serta puluhan tetap menulis nol',()=>{
  const g=mulai('E14/lift')
  assert.deepEqual(g.baca.angka,[3,2,5])
  g.dorong('rakBatang',7,'puluhan');g.dorong('rakSel',5,'satuan')
  assert.equal(g.baca.jumlah,400);assert.equal(g.baca.tambahan,75)
  assert.deepEqual(g.baca.angka,[3,9,10]);assert(!g.beres,'jumlahnya benar, tetapi masih ada yang lepas')
  g.kemas('satuan');g.kemas('puluhan')
  assert(g.beres);assert.deepEqual(g.baca.angka,[4,0,0]);assert.equal(g.baca.lepas,0)

  const h=mulai('E14/lift')
  h.dorong('rakSel',9,'satuan');h.kemas('satuan');h.dorong('rakBatang',9,'puluhan');h.kemas('puluhan')
  assert.equal(h.baca.jumlah,424);assert(!h.beres,'kelebihan harus pulang ke rak')
  h.dorong('satuan',4,'rakSel');h.dorong('puluhan',2,'rakBatang')
  assert(h.beres);assert.equal(h.baca.jumlah,400)
})

// E15 -------------------------------------------------------------------------------------------------

test('E15 400 − 146 menyisakan 254 dan undo tetap 400',()=>{
  const g=mulai('E15/kirim')
  assert.equal(g.modal,400);assert.deepEqual(g.baca.ajakan,[true,false])
  g.dorong('ratusan',1,'dokKubus')
  g.dorong('ratusan',1,'puluhan');assert.deepEqual(g.baca.angka,[2,10,0]);assert.deepEqual(g.baca.ajakan,[false,true])
  g.dorong('puluhan',1,'satuan');assert.deepEqual(g.baca.angka,[2,9,10]);assert.equal(g.baca.sisa,300)
  g.dorong('puluhan',4,'dokBatang');g.dorong('satuan',6,'dokSel')
  assert(g.beres);assert.equal(g.baca.sisa,254);assert.deepEqual(g.baca.angka,[2,5,4]);assert.deepEqual(g.baca.dermaga,[1,4,6])
  g.batal();assert.deepEqual(g.baca.angka,[4,0,0]);assert.equal(g.baca.terkirim,0)
})

test('E15 146 boleh dikirim sebagai 14 batang dan 6 sel, kelebihan boleh pulang',()=>{
  const g=mulai('E15/kirim')
  g.buka(g.isi('ratusan')[0]);g.dorong('ratusan',1,'puluhan')
  g.dorong('puluhan',1,'satuan');g.dorong('puluhan',15,'dokBatang')
  assert.equal(g.baca.terkirim,150);assert(!g.beres,'150 melewati pesanan')
  g.dorong('dokBatang',1,'puluhan');g.dorong('satuan',6,'dokSel')
  assert(g.beres);assert.deepEqual(g.baca.dermaga,[0,14,6]);assert.equal(g.baca.sisa,254)
})

test('E15 bantuan meneruskan susunan anak dan tidak menggantinya',()=>{
  const g=mulai('E15/kirim')
  g.buka(g.isi('ratusan')[0]);g.dorong('ratusan',1,'puluhan');g.dorong('puluhan',14,'dokBatang')
  const terkirim=[]
  while(!g.beres){terkirim.push(g.baca.terkirim);g.lakukan(g.soal.langkah(g.p.keadaan))}
  assert.deepEqual(terkirim,[140,140]);assert.deepEqual(g.baca.dermaga,[0,14,6])
})

test('E15 254 − 54 menyisakan 200 yang masih tersegel',()=>{
  const g=mulai('E15/lampu')
  assert.deepEqual(g.baca.angka,[2,5,4])
  g.dorong('puluhan',5,'relPanjang')
  assert.equal(g.baca.terang,40,'soket panjang hanya empat');assert.deepEqual(g.baca.angka,[2,1,4])
  g.dorong('satuan',4,'relKecil');assert.equal(g.baca.beda,-10);assert(!g.beres)
  g.dorong('puluhan',1,'satuan');g.dorong('satuan',10,'relKecil')
  assert(g.beres);assert.deepEqual(g.baca.angka,[2,0,0]);assert.equal(g.baca.sisa,200)
  assert.deepEqual(g.nilaiSemua('ratusan'),[100,100])

  const h=mulai('E15/lampu')
  h.dorong('satuan',4,'relKecil');h.dorong('puluhan',1,'satuan');h.dorong('satuan',10,'relKecil');h.dorong('puluhan',1,'satuan')
  assert.equal(h.dorong('satuan',4,'relKecil').umpan.nada,'lebih');assert.equal(h.baca.luar,4)
  h.dorong('puluhan',3,'relPanjang')
  assert.equal(h.baca.terang,48);assert(!h.beres,'lampu di luar rel tidak menggantikan soket panjang')
})

// E16 -------------------------------------------------------------------------------------------------

test('E16 empat rel berisi enam, dan tulisannya baru muncul sesudah susunannya jadi',()=>{
  const g=mulai('E16/susun')
  g.dorong('tumpukan',7,'rel1')
  assert.deepEqual(g.baca.berkibar,[1,0,0,0]);assert.deepEqual(g.baca.tulis,[])
  g.dorong('rel1',1,'rel2')
  g.dorong('tumpukan',5,'rel2');g.dorong('tumpukan',6,'rel4')
  assert.equal(g.baca.jumlah,18);assert(!g.beres);assert.deepEqual(g.baca.garis,[true,true,false,true])
  g.dorong('tumpukan',6,'rel3')
  assert(g.beres);assert.equal(g.baca.jumlah,24)
  assert.deepEqual(g.baca.tulis,['6 + 6 + 6 + 6 = 24','4 × 6 = 24'])
})

test('E16 memutar rangka menjaga 24 panel dan membuat baris menjadi kolom',()=>{
  for(const arah of [90,-90]){
    const g=mulai('E16/derek'),kunci=p=>p.join(),awal=g.baca.petak
    assert.deepEqual(g.baca.tampak,[4,6]);assert.equal(new Set(awal.map(kunci)).size,24)
    g.putar('putaran',arah)
    const {petak,tampak}=g.baca
    assert.deepEqual(tampak,[6,4]);assert.equal(new Set(petak.map(kunci)).size,24,'tidak ada panel yang bertumpuk')
    assert(petak.every(([b,k])=>b>=0&&b<6&&k>=0&&k<4))
    // Panel yang dulu sebaris sekarang sekolom, dan sebaliknya.
    awal.forEach(([b,k],i)=>awal.forEach(([c,l],j)=>{assert.equal(b===c,petak[i][1]===petak[j][1]);assert.equal(k===l,petak[i][0]===petak[j][0])}))
    g.putar('posisi',2);g.putar('turun',1)
    assert(g.beres);assert.deepEqual(g.baca.tulis,['4 + 4 + 4 + 4 + 4 + 4 = 24','6 × 4 = 24'])
  }
})

test('E16 rangka 24 panel tersangkut di lubang 3 × 8, dan 5 × 3 masuk lewat putaran sebaliknya',()=>{
  const g=mulai('E16/derek')
  g.putar('posisi',0)
  const h=g.putar('turun',1)
  assert.equal(h.umpan.nada,'lebih');assert(!g.beres)
  assert.deepEqual([g.baca.jumlah,g.baca.celah,g.baca.tersangkut],[24,6,6],'sama banyak, beda bentuk')
  g.tolak({jenis:'putar',alat:'putaran',nilai:90},/Naikkan dulu/)
  g.putar('turun',0);g.batal()

  const k=mulai('E16/derek',1)
  assert.deepEqual(k.baca.tampak,[5,3])
  k.putar('putaran',-90);k.putar('posisi',0);k.putar('turun',1)
  assert(k.beres);assert.deepEqual(k.baca.tulis,['5 + 5 + 5 = 15','3 × 5 = 15'])
  assert.equal(new Set(k.baca.petak.map(String)).size,15)
})

test('E16 enam baris berisi empat menjadi tiga kabel berisi delapan',()=>{
  const g=mulai('E16/sambung')
  assert.deepEqual(g.baca.isi,[4,4,4,4,4,4])
  g.dorong('rel4',4,'rel1');g.dorong('rel5',2,'rel1');g.dorong('rel5',2,'rel2');g.dorong('rel6',4,'rel2')
  assert.deepEqual(g.baca.terang,[10,10,4]);assert.equal(g.baca.gelap,0)
  assert(!g.beres,'semua panel terpakai, tetapi tidak sama terang');assert.deepEqual(g.baca.tulis,[])
  g.dorong('rel1',2,'rel3');g.dorong('rel2',2,'rel3')
  assert(g.beres);assert.deepEqual(g.baca.terang,[8,8,8]);assert.equal(g.baca.tulis[1],'3 × 8 = 24')
  const h=mulai('E16/sambung')
  h.dorong('rel6',4,'rel1');h.dorong('rel5',4,'rel2');h.dorong('rel4',4,'rel3')
  assert(h.beres)
})

// E17 -------------------------------------------------------------------------------------------------

test('E17 empat peron mendapat enam kapsul lewat beberapa takaran',()=>{
  for(const takaran of [[6],[3,3],[2,2,2],[4,2],[1,5]]){
    const g=mulai('E17/bagi')
    for(const n of takaran){if(g.baca.takaran!==n)g.putar('takaran',n);g.tekan('lengan')}
    assert(g.beres,String(takaran));assert.deepEqual(g.baca.isi,[6,6,6,6]);assert.deepEqual(g.baca.rel,[true,true,true])
  }
})

test('E17 semua kapsul terpakai belum tentu rata, dan bisa dibetulkan tanpa mengulang',()=>{
  const g=mulai('E17/bagi')
  g.tekan('lengan')
  assert.deepEqual(g.baca.isi,[5,5,5,5]);assert.equal(g.baca.ban,4);assert(!g.beres)
  const h=g.tekan('lengan')
  assert.deepEqual(g.baca.isi,[9,5,5,5]);assert.equal(g.baca.ban,0)
  assert(!g.beres);assert.equal(h.umpan.nada,'kurang');assert.equal(g.baca.timpang,4)
  g.tolak({jenis:'tekan',alat:'lengan'},/kosong/)
  for(const p of ['kuning','biru','hijau'])g.dorong('merah',1,p)
  assert(g.beres);assert.deepEqual(g.baca.isi,[6,6,6,6])
})

test('E17 delapan kotak berisi tiga, satu kotak lebih melayang kosong',()=>{
  const g=mulai('E17/drone')
  g.dorong('rakKiri',4,'landasan')
  assert.deepEqual(g.baca.kotak,[3,3,3,3]);assert.equal(g.baca.ban,12)
  const h=g.dorong('rakKanan',5,'landasan')
  assert.deepEqual(g.baca.kotak,[3,3,3,3,3,3,3,3,0]);assert.equal(g.baca.kosong,1)
  assert.equal(h.umpan.nada,'lebih');assert(!g.beres)
  g.dorong('landasan',1,'rakKiri')
  assert(g.beres);assert.deepEqual(g.baca.kotak,Array(8).fill(3));assert.equal(g.baca.ban,0)
  g.batal();assert.equal(g.baca.ban,24)
})

// E18 -------------------------------------------------------------------------------------------------

test('E18 dudukan 150 cm punya dua cara, 1 m dengan 50 cm atau 80 cm dengan 70 cm',()=>{
  for(const potong of [[100,50],[70,80]]){
    const g=mulai('E18/kabel')
    for(const id of benda(g,...potong))g.pindah(id,'dudukan')
    assert(g.beres);assert.equal(g.baca.panjang,150);assert.equal(g.baca.tulis,'1 m 50 cm')
  }
  const g=mulai('E18/kabel')
  g.pindah(benda(g,120)[0],'dudukan');assert.equal(g.baca.beda,-30)
  assert.equal(g.pindah(benda(g,50)[0],'dudukan').umpan.nada,'lebih');assert.equal(g.baca.beda,20);assert(!g.beres)
})

test('E18 soket Rp3.500 dibayar Rp5.000, kembaliannya Rp1.500 dengan beberapa susunan koin',()=>{
  for(const koin of [[1000,500],[500,500,500],[1000,200,200,100],[500,500,200,200,100]]){
    const g=mulai('E18/loket')
    g.pindah(benda(g,5000)[0],'bayar');assert.equal(g.baca.miring,1);assert(!g.beres,'kembaliannya belum diambil')
    for(const id of benda(g,...koin))g.pindah(id,'kembali')
    assert(g.beres,String(koin));assert.equal(g.baca.tulis.kembali,'Rp1.500')
  }
})

test('E18 uang yang kurang, kembalian yang berlebih, dan uang yang salah piring',()=>{
  const g=mulai('E18/loket'),[dua,lima]=benda(g,2000,5000)
  g.tolak({jenis:'pindah',benda:lima,ke:'kembali'},/uang kita/)
  g.tolak({jenis:'pindah',benda:benda(g,1000)[0],ke:'bayar'},/Uang loket/)
  g.pindah(dua,'bayar');assert.equal(g.baca.miring,-1);assert(!g.beres)
  g.pindah(dua,'kantong');g.pindah(lima,'bayar')
  const [a,b]=benda(g,1000,1000)
  g.pindah(a,'kembali');assert.equal(g.pindah(b,'kembali').umpan.nada,'lebih');assert(!g.beres,'Rp500 milik loket ikut terbawa')
  g.pindah(b,'laci');g.pindah(benda(g,500)[0],'kembali')
  assert(g.beres)
})

test('E18 berangkat 08.35, jalan 40 menit, tiba 09.15, dan jamnya bisa diputar balik',()=>{
  const g=mulai('E18/jam')
  assert.deepEqual(g.baca.tulis,{berangkat:'08.35',mercu:'08.35',tiba:'09.15'})
  g.putar('mercu',9*60);g.putar('kereta',1)
  assert.equal(g.baca.beda,-15);assert(!g.beres)
  g.tolak({jenis:'putar',alat:'mercu',nilai:555},/Kembalikan dulu/)
  g.putar('kereta',0);g.putar('mercu',9*60+30)
  assert.deepEqual(g.baca.jarum,{panjang:180,pendek:285},'pukul 09.30 jarum pendek di antara 9 dan 10')
  g.putar('mercu',8*60+30);assert.equal(g.baca.tulis.mercu,'08.30')
  assert.equal((g.putar('mercu',9*60+15),g.baca.tulis.mercu),'09.15');assert(!g.beres,'keretanya belum berangkat')
  assert.match(g.putar('kereta',1).umpan.kata,/09\.15/)
  assert(g.beres)
  assert.equal(mulai('E18/jam',1).baca.tulis.tiba,'10.15')
})

test('E18 tidak bergantung pada jam perangkat anak',t=>{
  const jalan=now=>{
    t.mock.timers.enable({apis:['Date'],now})
    const g=mulai('E18/jam')
    g.putar('mercu',555);g.putar('kereta',1)
    t.mock.timers.reset()
    return [g.beres,g.baca]
  }
  assert.deepEqual(jalan(Date.UTC(2026,0,1,1,35)),jalan(Date.UTC(2031,6,9,20,2)))
})

test('E18 baru bisa sampai ke menara sesudah ketiga urusan selesai',()=>{
  const {alur}=episode.E18,urusan=alur.filter(l=>l.jenis==='coba').map(l=>l.id)
  assert.deepEqual(urusan,['kabel','loket','jam'])
  assert(alur.findIndex(l=>l.tempat==='menara')>alur.findIndex(l=>l.id==='jam'))
})
