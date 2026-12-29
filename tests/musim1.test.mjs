// Contoh angka "Uji misi" musim 1 (Kelas 1 SD, E07–E12), termasuk cara lain yang sah dan susunan yang belum benar.
import test from 'node:test'
import assert from 'node:assert/strict'
import {muatEpisode} from '../web/petualangan/naskah.mjs'
import {pemain,pengacak} from '../web/petualangan/logika.mjs'

const daftar=['E07','E08','E09','E10','E11','E12']
const episode=Object.fromEntries(await Promise.all(daftar.map(async id=>[id,await muatEpisode(id)])))
const babak=daftar.flatMap(id=>episode[id].alur.filter(l=>l.jenis==='coba').map(l=>({...l,di:`${id}/${l.id}`})))
const kecilDulu=(a,b)=>a-b,jumlahkan=d=>d.reduce((n,x)=>n+x,0),kali=(n,f)=>{while(n--)f()}

/** Satu babak yang sedang dimainkan. Gerakannya harus sah dan jumlah semua benda tidak pernah berubah. */
function mulai(di,varian=0){
  const {soal}=babak.find(b=>b.di===di),p=pemain(soal,{varian}),r=()=>soal.pembaca(p.keadaan)
  const total=()=>jumlahkan(r().luar().map(id=>r().benda(id).nilai??1)),modal=total()
  const lakukan=a=>{
    assert(!p.beres,`${di} sudah selesai sebelum ${JSON.stringify(a)}`)
    const h=p.lakukan(a)
    assert.equal(h.tolak,undefined,`${di} ${JSON.stringify(a)} ditolak: ${h.tolak}`)
    assert.equal(total(),modal,`${di} jumlahnya berubah sesudah ${JSON.stringify(a)}`)
    return h
  }
  const pindah=(benda,ke)=>lakukan({jenis:'pindah',benda,ke})
  return {
    p,lakukan,pindah,
    /** Menarik barisan: benda ke-`banyak` dari belakang membawa semua yang di belakangnya. */
    tarik:(dari,banyak,ke)=>pindah(r().isi(dari).at(-banyak),ke),
    kemas:wadah=>lakukan({jenis:'kemas',wadah}),
    buka:benda=>lakukan({jenis:'buka',benda}),
    putar:(alat,nilai)=>lakukan({jenis:'putar',alat,nilai}),
    tekan:alat=>lakukan({jenis:'tekan',alat}),
    tolak(a,alasan){const s=p.keadaan;assert.match(p.lakukan(a).tolak??'(diterima)',alasan);assert.equal(p.keadaan,s)},
    batal(n=1){kali(n,()=>assert(p.batal()));assert.equal(total(),modal)},
    get r(){return r()},
    get baca(){return soal.baca(p.keadaan)},
    get beres(){return p.beres}
  }
}

// E07 -------------------------------------------------------------------------------------------------

test('E07 pelampung 8, 12, 16 menemukan tambatan yang diacak, lalu 9, 11, 20 dengan bentuk kelompok lain',()=>{
  const bentuk=new Set()
  for(const [varian,angka] of [[0,[8,12,16]],[1,[9,11,20]]]){
    const g=mulai('E07/pelampung',varian),{tambatan}=g.baca,lampu=tambatan.map(t=>t.lampu)
    assert.deepEqual([...lampu].sort(kecilDulu),angka)
    assert.notDeepEqual(lampu,angka,'tempat tambatannya diacak')
    for(const t of tambatan){
      assert.equal(jumlahkan(t.kelompok),t.lampu)
      assert(t.kelompok.slice(0,-1).every(n=>n===5)&&t.kelompok.at(-1)<=5,'lampu berkelompok lima')
    }
    bentuk.add(g.baca.bentuk)
    for(const n of angka)if(g.r.di('apung'+n)!=='tambatan'+(lampu.indexOf(n)+1))g.pindah('apung'+n,'tambatan'+(lampu.indexOf(n)+1))
    assert(g.beres)
    assert(g.baca.tambatan.every(t=>t.pasang===t.lampu&&!t.sendiri&&!t.taliSisa))
  }
  assert.equal(bentuk.size,2,'bentuk kelompoknya berbeda')
})

test('E07 lampu tanpa pasangan berdenyut dan tali yang berlebih menggantung',()=>{
  const g=mulai('E07/pelampung')
  assert.deepEqual(g.baca.tambatan.map(t=>[t.lampu,t.nomor,t.pasang,t.sendiri,t.taliSisa]),[[16,12,12,4,0],[8,16,8,0,8],[12,10,10,2,0]])
  assert.equal(g.pindah('apung14','tambatan1').umpan.nada,'kurang','14 tali belum cukup untuk 16 lampu')
  assert.equal(g.pindah('apung14','tambatan2').umpan.nada,'lebih','14 tali terlalu banyak untuk 8 lampu')
  assert(!g.beres)
})

test('E07 pita yang salah urut menukik tanpa mengulang misi, lalu lurus dalam satu gerakan',()=>{
  const g=mulai('E07/pita'),di=n=>'tambatan'+(g.baca.lampu.indexOf(n)+1)
  g.pindah('ujung1',di(12))
  assert.equal(g.pindah('ujung2',di(8)).umpan.nada,'kurang')
  g.pindah('ujung3',di(16))
  assert.deepEqual(g.baca.jalur.map(j=>j.nomor),[12,8,16])
  assert.deepEqual([g.baca.belok,g.baca.lipat],[1,1],'Lipat berhenti di bagian yang menukik')
  assert(!g.beres)
  assert.equal(g.r.banyak('gulungan'),0,'pita tetap terpasang')
  g.pindah('ujung1',di(8))
  assert.deepEqual(g.baca.jalur.map(j=>j.nomor),[8,12,16])
  assert.equal(g.baca.belok,null)
  assert(g.beres)
  const lain=mulai('E07/pita',1)
  ;[9,11,20].forEach((n,i)=>lain.pindah('ujung'+(i+1),'tambatan'+(lain.baca.lampu.indexOf(n)+1)))
  assert(lain.beres)
})

test('E07 pelampung yang tertinggal mengangkat pita hanya di antara angka yang tepat',()=>{
  const g=mulai('E07/sela')
  assert.deepEqual(g.baca.sela.map(s=>s.kendur),[false,true,true,false])
  g.pindah('apung14','sela2')
  assert.equal(g.baca.sela[1].lengkung,2,'14 menonjol di antara 8 dan 12')
  g.pindah('apung10','sela3')
  assert.equal(g.baca.sela[2].lengkung,-2,'10 menarik pita turun di antara 12 dan 16')
  assert(!g.beres)
  g.pindah('apung10','sela2')
  assert(g.beres,'keduanya bertukar tempat')
})

// E08 -------------------------------------------------------------------------------------------------

test('E08 8 + 7 menjadi 10 + 5 lewat empat urutan, tanpa sel yang tergandakan',()=>{
  const cara={
    'dua dulu, lalu lima':g=>{g.tarik('baki',2,'roda1');g.tarik('baki',5,'roda2')},
    'lima dulu ke roda kedua':g=>{g.tarik('baki',5,'roda2');assert(!g.baca.putar2,'roda kedua masih diam');g.tarik('baki',2,'roda1')},
    'tujuh sekaligus, lalu yang menonjol':g=>{
      assert.equal(g.tarik('baki',7,'roda1').umpan.nada,'lebih')
      assert.equal(g.baca.menonjol.length,5)
      assert(!g.baca.putar1,'rodanya tersangkut')
      g.pindah(g.baca.menonjol[0],'roda2')
    },
    'satu per satu':g=>{kali(2,()=>g.tarik('baki',1,'roda1'));kali(5,()=>g.tarik('baki',1,'roda2'))}
  }
  for(const [nama,jalan] of Object.entries(cara)){
    const g=mulai('E08/penuhi')
    assert.deepEqual([g.baca.roda1,g.baca.sisa],[8,7])
    jalan(g)
    assert(g.beres,nama)
    assert.deepEqual([g.baca.roda1,g.baca.roda2,g.baca.putar1,g.baca.putar2],[10,5,true,true],nama)
    const sel=['tetap','roda1','roda2'].flatMap(w=>g.r.isi(w))
    assert.equal(sel.length,15);assert.equal(new Set(sel).size,15)
  }
})

test('E08 roda kedua diam selama roda pertama belum penuh, dan sel bisa ditarik lagi',()=>{
  const g=mulai('E08/penuhi')
  assert.equal(g.tarik('baki',7,'roda2').umpan.nada,'kurang')
  assert.deepEqual([g.baca.lubang,g.baca.putar1,g.baca.putar2],[2,false,false])
  assert(!g.beres,'semua sel sudah masuk, tetapi belum ada sepuluh')
  g.tarik('roda2',2,'roda1')
  assert(g.beres)
  g.p.batal();g.tarik('roda2',7,'baki')
  assert.equal(g.baca.sisa,7)
  g.tolak({jenis:'pindah',benda:'tetap1',ke:'roda2'},/terpasang kuat/)
})

test('E08 6 + 4 + 8 menjadi 10 + 8 di roda mana pun dan urutan apa pun',()=>{
  const g0=mulai('E08/bulatkan'),nilai=id=>g0.r.benda(id).nilai,id=n=>g0.r.semua().find(b=>nilai(b)===n)
  const urutan=[[6,4,8],[8,6,4],[4,8,6]]
  for(const [penuh,lain] of [['kiri','kanan'],['kanan','kiri']])for(const u of urutan){
    const g=mulai('E08/bulatkan')
    for(const n of u)g.pindah(id(n),n===8?lain:penuh)
    assert(g.beres)
    assert.deepEqual([g.baca[penuh].isi,g.baca[penuh].putar,g.baca[lain].isi,g.baca.jumlah],[10,true,8,18])
  }
  const salah=mulai('E08/bulatkan')
  salah.pindah(id(6),'kiri')
  assert.equal(salah.baca.kiri.celah,4)
  assert.equal(salah.pindah(id(8),'kiri').umpan.nada,'lebih')
  assert.equal(salah.baca.kiri.lebih,4,'6 dan 8 bertumpuk')
  salah.pindah(id(4),'kanan')
  assert(!salah.beres)
  const longgar=mulai('E08/bulatkan',1),cari=n=>longgar.r.semua().find(b=>longgar.r.benda(b).nilai===n)
  longgar.pindah(cari(7),'kiri');longgar.pindah(cari(5),'kanan');longgar.pindah(cari(3),'kanan')
  assert(!longgar.beres,'7 dan 5 + 3 sama-sama muat, tetapi belum ada roda yang bulat')
})

// E09 -------------------------------------------------------------------------------------------------

test('E09 17 − 6 menyisakan 11 dari rel mana pun kaitnya diambil',()=>{
  for(const ambil of [[['bawah',6]],[['bawah',5],['atas',1]],[['atas',6]]]){
    const g=mulai('E09/muat')
    assert.deepEqual([g.baca.rak,g.baca.pesanan],[17,6])
    for(const [rel,n] of ambil)g.tarik(rel,n,'gerobak')
    assert.deepEqual([g.baca.gerobak,g.baca.rak],[6,11])
    assert.equal(g.baca.bayangan.atas+g.baca.bayangan.bawah,6,'bayangan kosong menandai tempat asal')
    assert(!g.beres,'gerobak menunggu tuas')
    assert(g.tekan('tuas').beres)
  }
  const g=mulai('E09/muat')
  g.tarik('bawah',5,'gerobak')
  assert.equal(g.tekan('tuas').umpan.nada,'kurang');assert(!g.beres)
  g.tarik('bawah',2,'gerobak')
  assert.equal(g.tekan('tuas').umpan.nada,'lebih');assert(!g.beres)
  assert.equal(g.baca.miring,1)
  g.tarik('gerobak',1,'bawah')
  assert(g.tekan('tuas').beres)
})

test('E09 selisih 11 dan 8 adalah 3, kait berpasangan terkunci dan kelebihannya bisa diambil',()=>{
  const g=mulai('E09/selisih')
  assert.deepEqual([g.baca.rak1,g.baca.rak2],[11,8])
  g.putar('ritsleting',8)
  assert.equal(g.baca.pasang,8);assert.equal(g.baca.sendiri1.length,3)
  assert(!g.beres)
  g.tolak({jenis:'pindah',benda:'kait1',ke:'jembatan'},/bergandengan erat/)
  g.tarik('rak1',3,'jembatan')
  assert(g.beres);assert.deepEqual([g.baca.rak1,g.baca.jembatan],[8,3])

  const lain=mulai('E09/selisih')
  lain.tarik('rak1',4,'jembatan')
  assert.equal(lain.putar('ritsleting',8).umpan.nada,'lebih')
  assert.equal(lain.baca.sendiri2.length,1,'satu kait di rak kedua sendirian')
  assert(!lain.beres)
  lain.tarik('jembatan',1,'rak1')
  assert(lain.beres,'mengambil dulu, menggandengkan kemudian')
})

test('E09 bayangan 3 lalu 6 mengembalikan 17, sedangkan 8, 6 dan 3 kait asli tidak berpindah',()=>{
  const asli={rak:8,gerobak:6,jembatan:3}
  for(const urutan of [[3,6],[6,3]]){
    const g=mulai('E09/kembali'),id=n=>g.r.semua().find(b=>g.r.benda(b).nilai===n)
    assert.equal(g.baca.isi,8)
    g.pindah(id(urutan[0]),'dinding')
    if(urutan[0]===3)assert.equal(g.baca.isi,11)
    assert(!g.beres);assert.deepEqual(g.baca.asli,asli)
    g.pindah(id(urutan[1]),'dinding')
    assert.deepEqual([g.baca.isi,g.baca.kosong,g.baca.lebih],[17,0,0])
    assert(g.beres);assert.deepEqual(g.baca.asli,asli)
  }
  const g=mulai('E09/kembali'),id=n=>g.r.semua().find(b=>g.r.benda(b).nilai===n)
  g.pindah(id(6),'dinding')
  assert.equal(g.pindah(id(5),'dinding').umpan.nada,'lebih')
  assert.deepEqual([g.baca.lebih,g.beres],[2,false])
})

test('E09 angka ketiga babak bersambung dan hanya kait yang pergi bisa memulihkan raknya',()=>{
  for(let v=0;v<3;v++){
    const a=mulai('E09/muat',v).baca,b=mulai('E09/selisih',v).baca,c=mulai('E09/kembali',v),{asli,mula}=c.baca
    assert.equal(b.rak1,a.mula-a.pesanan)
    assert.deepEqual(asli,{rak:b.rak2,gerobak:a.pesanan,jembatan:b.rak1-b.rak2})
    const bayang=c.r.isi('meja').map(id=>c.r.benda(id).nilai)
    const pas=Array.from({length:1<<bayang.length},(_,m)=>bayang.filter((_,i)=>m>>i&1)).filter(d=>asli.rak+jumlahkan(d)===mula)
    assert.deepEqual(pas.map(d=>d.sort(kecilDulu)),[[asli.jembatan,asli.gerobak].sort(kecilDulu)])
  }
})

// E10 -------------------------------------------------------------------------------------------------

test('E10 tangga naik berakhir 8, 10 dan Tera menunjuk dua papan sebelum titik putus',()=>{
  const g=mulai('E10/naik'),rak=g.r.isi('rak').map(id=>g.r.benda(id).nilai)
  assert.notDeepEqual(rak,[...rak].sort(kecilDulu),'papannya diacak')
  assert.deepEqual(g.baca.tinggi,[2,4,6,null,null])
  assert.equal(g.pindah('papan9','anak4').umpan.nada,'lebih')
  assert.deepEqual([g.baca.putus,g.baca.contoh,g.baca.langkah,g.baca.beda],[3,[4,6],3,2])
  assert.equal(g.pindah('papan7','anak4').umpan.nada,'kurang')
  g.pindah('papan10','anak4');g.pindah('papan12','anak5')
  assert(!g.beres,'10 ke 12 memang naik 2, tetapi 6 ke 10 naik 4')
  g.pindah('papan10','anak5');g.pindah('papan8','anak4')
  assert.deepEqual(g.baca.tinggi,[2,4,6,8,10]);assert(g.beres)
})

test('E10 jalur turun 20, 17, 14 berakhir 11, 8',()=>{
  const g=mulai('E10/turun')
  assert.deepEqual(g.baca.tinggi.slice(0,2),[20,17])
  assert.notDeepEqual(g.baca.tinggi.slice(2),[14,11,8])
  g.putar('papan5',8);g.putar('papan4',11)
  assert(!g.beres)
  assert.deepEqual(g.baca.contoh,[20,17],'Tera menunjuk dua papan yang sudah benar')
  g.putar('papan3',14)
  assert.deepEqual(g.baca.tinggi,[20,17,14,11,8]);assert.deepEqual(g.baca.selisih,[3,3,3,3])
  assert(g.beres,'urutan menggesernya bebas')
})

test('E10 4 + 6 dan 3 + 7 mengunci pijakan, rata saja belum cukup',()=>{
  for(const [kiri,kanan] of [[[4,6],[3,7]],[[7,3],[6,4]]]){
    const g=mulai('E10/tiang')
    for(const n of kiri)g.pindah('keping'+n,'kiri')
    assert.deepEqual([g.baca.kiri.tinggi,g.baca.miring],[10,10])
    for(const n of kanan)g.pindah('keping'+n,'kanan')
    assert.deepEqual([g.baca.kiri.tinggi,g.baca.kanan.tinggi,g.baca.miring],[10,10,0])
    assert(g.beres)
  }
  const g=mulai('E10/tiang'),rak=g.r.isi('rak').map(id=>g.r.benda(id).nilai)
  assert.notDeepEqual(rak,[...rak].sort(kecilDulu),'kepingnya diacak')
  for(const [n,w] of [[4,'kiri'],[5,'kiri'],[3,'kanan'],[6,'kanan']])g.pindah('keping'+n,w)
  assert.deepEqual([g.baca.kiri.tinggi,g.baca.kanan.tinggi],[9,9])
  assert(!g.beres,'9 dan 9 rata, tetapi masih di bawah garis 10')
})

// E11 -------------------------------------------------------------------------------------------------

const gulung=(g,w)=>g.r.isi(w).filter(id=>g.r.benda(id).rupa==='gulung')

test('E11 3 ikat dan 17 gulung ditata menjadi 4 ikat dan 7 gulung, tetap 47',()=>{
  const cara={
    'ikat di meja':g=>{g.kemas('meja');assert.deepEqual(g.baca.meja,{ikat:4,gulung:7});g.pindah(gulung(g,'meja')[0],'satuan')},
    'pisahkan tujuh lebih dulu':g=>{g.pindah(gulung(g,'meja').at(-7),'satuan');g.kemas('meja')},
    'ikat di rak satuan yang tumpah':g=>{
      assert.equal(g.pindah(gulung(g,'meja')[0],'satuan').umpan.nada,'lebih')
      assert.equal(g.baca.tumpah,8)
      g.kemas('satuan')
    }
  }
  for(const [nama,jalan] of Object.entries(cara)){
    const g=mulai('E11/rapikan')
    assert.deepEqual([g.baca.meja,g.baca.jumlah],[{ikat:3,gulung:17},47])
    jalan(g)
    for(const w of ['meja','satuan'])for(const id of g.r.isi(w).filter(id=>g.r.benda(id).rupa==='ikat'))g.pindah(id,'puluhan')
    assert(g.beres,nama)
    assert.deepEqual([g.baca.rakPuluhan,g.baca.rakSatuan,g.baca.tertata],[4,7,47],nama)
    assert.deepEqual(g.baca.label,{puluhan:'4 ikat',satuan:'7 gulung'})
  }
  const g=mulai('E11/rapikan')
  for(const id of ['ikat1','ikat2','ikat3'])g.pindah(id,'puluhan')
  g.pindah('gulung1','satuan')
  assert.equal(g.baca.tertata,47)
  assert(!g.beres,'jumlahnya sudah 47, tetapi satuannya masih tumpah')
})

test('E11 satu ikat bisa dibuka lagi dan isinya tetap sepuluh',()=>{
  const g=mulai('E11/rapikan'),{jadi,dari}=g.kemas('meja').kejadian[0]
  assert.equal(dari.length,10)
  assert.deepEqual(g.buka(jadi).kejadian[0].jadi,dari,'isinya benda yang sama')
  const isi=g.buka('ikat1').kejadian[0].jadi
  assert.equal(isi.length,10);assert.equal(jumlahkan(isi.map(id=>g.r.benda(id).nilai)),10)
  assert.deepEqual(g.baca.meja,{ikat:2,gulung:27})
  g.kemas('meja');g.kemas('meja')
  assert.deepEqual(g.baca.meja,{ikat:4,gulung:7})
  g.tolak({jenis:'pindah',benda:gulung(g,'meja')[0],ke:'puluhan'},/Rak ini untuk ikat/)
  g.pindah('ikat2','puluhan')
  g.tolak({jenis:'buka',benda:'ikat2'},/Turunkan dulu/)
})

test('E11 74 lebih banyak dari 47, jadi peti yang lebih penuh naik lift panjang',()=>{
  const g=mulai('E11/antar')
  assert.equal(g.pindah('peti47','panjang').umpan.nada,'kurang','47 berhenti di bawah pintu')
  assert.equal(g.pindah('peti74','pendek').umpan.nada,'lebih','74 melewati pintu')
  assert(!g.beres)
  g.pindah('peti74','panjang')
  assert.equal(g.r.di('peti47'),'pendek','keduanya bertukar lift')
  g.pindah('peti70','sedang')
  assert(g.beres)
  assert.deepEqual(g.baca.lift.map(l=>[l.lift,l.isi,l.lantai,l.anak]),[['pendek',47,4,7],['sedang',70,7,0],['panjang',74,7,4]])
})

test('E11 90 + 10 menjadi satu kelompok ratusan yang masih bisa diurai',()=>{
  const g=mulai('E11/angkat')
  assert.equal(10*g.r.isi('alas').length+g.r.isi('kereta').length,100)
  assert.equal(g.pindah('ikat1','kait').umpan.nada,'kurang')
  assert.equal(g.baca.tertinggal,90);assert(!g.beres)
  g.pindah('ikat1','alas')
  g.pindah('gulung1','alas')
  g.kemas('alas')
  assert.deepEqual([g.baca.ikat,g.baca.gulung,g.baca.bal],[10,0,null])
  const bal=g.kemas('alas').kejadian[0].jadi
  assert.equal(g.r.benda(bal).nilai,100);assert.deepEqual(g.r.luar(),[bal])
  g.buka(bal)
  assert.equal(g.baca.ikat,10,'satu ratusan berisi sepuluh puluhan')
  const lagi=g.kemas('alas').kejadian[0].jadi
  assert(g.pindah(lagi,'kait').beres);assert.equal(g.baca.terangkat,100)
  const lain=mulai('E11/angkat')
  lain.kemas('kereta');lain.pindah(lain.r.isi('kereta')[0],'alas');lain.kemas('alas');lain.pindah(lain.r.isi('alas')[0],'kait')
  assert(lain.beres,'mengikat dulu di kereta juga boleh')
})

// E12 -------------------------------------------------------------------------------------------------

test('E12 celah 4 petak diukur dengan balok yang sama besar, kecil atau besar',()=>{
  for(const [balok,banyak] of [['kecil',[6,4]],['besar',[3,2]]]){
    const g=mulai('E12/ukur')
    g.pindah(balok+'1','celah-kiri');g.pindah(balok+'2','celah-kanan')
    assert.deepEqual([g.baca.kiri.banyak,g.baca.kanan.banyak,g.baca.sebanding],[...banyak,true])
    assert.equal(g.baca.kanan.petak,4)
    assert(!g.beres)
    assert.equal(g.pindah('suar','tepi-kiri').umpan.nada,'lebih')
    assert(g.pindah('suar','tepi-kanan').beres)
  }
  const g=mulai('E12/ukur')
  assert.equal(g.pindah('suar','tepi-kanan').umpan.nada,'kurang','menebak tanpa mengukur belum cukup')
  g.pindah('kecil1','celah-kanan');g.pindah('besar1','celah-kiri')
  assert.deepEqual([g.baca.kanan.banyak,g.baca.kiri.banyak,g.baca.sebanding],[4,3,false],'3 balok besar bukan berarti lebih pendek')
  assert(!g.beres)
  assert(g.pindah('kecil2','celah-kiri').beres)
})

const bayar=(g,n)=>kali(n,()=>g.pindah(g.r.isi('kantong')[0],'tabung'))
const pitaKios=(g,n)=>g.r.isi('kios').filter(id=>g.r.benda(id).nilai===n)

test('E12 dua pita 2 petak atau satu pita 4 petak: panjang 4, bayar Rp400, sisa Rp200',()=>{
  for(const belanja of [[2,2],[4]]){
    const g=mulai('E12/belanja')
    assert.deepEqual([g.baca.lebar,g.baca.sisa],[4,600])
    for(const n of belanja)g.pindah(pitaKios(g,n)[0],'celah')
    assert.deepEqual([g.baca.panjang,g.baca.tagihan,g.baca.tertutup],[4,400,false])
    bayar(g,4)
    assert.deepEqual([g.baca.panjang,g.baca.bayar,g.baca.sisa,g.baca.tertutup],[4,400,200,true])
    assert(!g.beres,'kabelnya belum disambungkan')
    assert(g.tekan('sambung').beres);assert(g.baca.menyala)
  }
})

test('E12 celah belum tertutup kalau pembayarannya kurang, berlebih, atau pitanya tidak pas',()=>{
  const coba=(pita,koin)=>{
    const g=mulai('E12/belanja')
    for(const n of pita)g.pindah(pitaKios(g,n)[0],'celah')
    bayar(g,koin)
    const h=g.tekan('sambung')
    assert(!h.beres&&!g.baca.tertutup&&!g.baca.menyala)
    return [h.umpan.nada,h.kejadian.at(-1).sampai]
  }
  assert.deepEqual(coba([4],3),['kurang',0])
  assert.deepEqual(coba([4],5),['lebih',0])
  assert.deepEqual(coba([3],3),['kurang',3])
  assert.deepEqual(coba([2,3],5),['lebih',4])
  assert.deepEqual(coba([],0),['kurang',0])
})

test('E12 pembelian bisa dibatalkan lalu diganti dengan pita lain',()=>{
  const g=mulai('E12/belanja'),[tiga]=pitaKios(g,3)
  g.pindah(tiga,'celah');bayar(g,3)
  g.pindah(tiga,'kios')
  assert.deepEqual([g.baca.tagihan,g.baca.panjang,g.baca.bayar],[0,0,300],'pitanya kembali, koinnya masih di tabung')
  kali(3,()=>g.pindah(g.r.isi('tabung')[0],'kantong'))
  assert.equal(g.baca.sisa,600)
  g.batal(4)
  assert.deepEqual([g.baca.panjang,g.baca.bayar],[3,300])
  g.pindah(tiga,'kios')
  for(const id of pitaKios(g,2).slice(0,2))g.pindah(id,'celah')
  bayar(g,1)
  assert(g.tekan('sambung').beres);assert.equal(g.baca.sisa,200)
})

test('E12 satuan petak dan Rp selalu tertulis, dan tiap susunan punya lebih dari satu belanja yang pas',()=>{
  for(let v=0;v<3;v++){
    const g=mulai('E12/belanja',v),kios=g.r.isi('kios').map(id=>g.r.benda(id))
    for(const b of kios){assert.equal(b.label,`${b.panjang} petak`);assert.equal(b.tanda,`Rp${b.harga}`);assert.equal(b.harga%100,0)}
    for(const id of g.r.isi('kantong'))assert.equal(g.r.benda(id).label,'Rp100')
    const pas=new Set(Array.from({length:1<<kios.length},(_,m)=>kios.filter((_,i)=>m>>i&1))
      .filter(d=>jumlahkan(d.map(b=>b.panjang))===g.baca.lebar&&jumlahkan(d.map(b=>b.harga))<=g.baca.sisa).map(d=>d.map(b=>b.panjang).sort(kecilDulu).join('+')))
    assert(pas.size>=2,`varian ${v}: ${[...pas]}`)
    const ukur=mulai('E12/ukur',v).baca
    assert.equal(g.baca.lebar,Math.min(ukur.kiri.petak,ukur.kanan.petak),'celahnya sama dengan yang diukur')
  }
})

// Semua babak ------------------------------------------------------------------------------------------

/** Keadaan yang bisa dibuat anak, melebar dari awal. Benda serupa di wadah yang sama dihitung satu keadaan. */
function telusuri(soal,varian,maks=110){
  const kunci=s=>{
    const r=soal.pembaca(s),rupa=id=>{const {rupa,nilai,ukuran,harga,urutan}=r.benda(id);return [rupa,nilai,ukuran,harga,urutan].join()}
    return JSON.stringify([Object.keys(soal.susunan(s).wadah).map(w=>r.isi(w).map(rupa).sort()),s.a])
  }
  const mula=soal.awal(varian),lihat=new Set([kunci(mula)]),antre=[mula],hasil=[]
  for(let i=0;i<antre.length&&i<maks;i++)for(const a of soal.mungkin(antre[i])){
    const {state,kejadian}=soal.aksi(antre[i],a),k=kunci(state)
    if(lihat.has(k))continue
    lihat.add(k)
    hasil.push({s:state,kejadian})
    if(!soal.beres(state))antre.push(state)
  }
  return hasil
}
const terjelajah=babak.map(({di,soal})=>({di,soal,keadaan:Array.from({length:soal.varian},(_,v)=>telusuri(soal,v)).flat()}))

test('umpan dan petunjuk musim 1 singkat, tidak menyuruh dengan angka, dan hanya bernada pas saat selesai',()=>{
  const terlarang=/\b(ajaib|keajaiban|sakti|magis|sihir|penyihir|mantra|ramalan|jimat|dewa|dewi|beruntung|keberuntungan|hoki|neraka|azab|dosa|lagu|bernyanyi|musik|pedagang|penjual|orang|anak-anak)\b/i
  const perintah=/\b(tambah|tambahkan|kurangi|ambil|pindahkan|geser|tarik|beri|buang|pasang)\b[^.!?]*\d/i
  const periksaKata=(kata,di)=>{
    assert(kata.split(/\s+/).length<=12,`${di}: terlalu panjang "${kata}"`)
    assert(!terlarang.test(kata),`${di}: "${kata}"`)
    assert(!perintah.test(kata),`${di} membocorkan jawaban: "${kata}"`)
  }
  for(const {di,soal,keadaan} of terjelajah){
    assert(keadaan.length>24,`${di}: hanya ${keadaan.length} keadaan`)
    for(const {s,kejadian} of keadaan){
      const beres=soal.beres(s),u=soal.umpan(s,kejadian),bantu=soal.petunjuk(s)
      assert(['kurang','maju','lebih','pas'].includes(u.nada))
      assert.equal(u.nada==='pas',beres,`${di}: ${u.kata}`)
      periksaKata(u.kata,di)
      assert.deepEqual(JSON.parse(JSON.stringify(soal.baca(s))),soal.baca(s),`${di}: baca() bukan JSON biasa`)
      if(beres)continue
      assert.equal(bantu.length,3);assert.match(bantu[0],/\?$/,`${di}: petunjuk pertama berupa pertanyaan`)
      for(const k of bantu)periksaKata(k,di)
    }
  }
})

test('dari setiap keadaan yang bisa dibuat anak, langkah() menuntun sampai selesai',()=>{
  for(const {di,soal,keadaan} of terjelajah)for(let {s} of keadaan){
    let n=0
    while(!soal.beres(s)){
      const a=soal.langkah(s),h=a&&soal.aksi(s,a)
      assert(h?.state,`${di}: ${JSON.stringify(a)} ditolak pada ${JSON.stringify(s)}`)
      s=h.state
      assert(++n<=24,`${di}: bantuannya berputar-putar`)
    }
  }
})

test('jalan tercepat 2 sampai 12 gerakan dan setiap babak punya sedikitnya tiga susunan angka',()=>{
  for(const {di,soal} of babak){
    assert(soal.varian>=3,di)
    const susunan=new Set()
    for(let v=0;v<soal.varian;v++){
      let s=soal.awal(v),n=0
      susunan.add(JSON.stringify(soal.baca(s)))
      while(!soal.beres(s)){s=soal.aksi(s,soal.langkah(s)).state;n++}
      assert(n>=2&&n<=12,`${di} varian ${v}: ${n} gerakan`)
      for(const a of soal.mungkin(soal.awal(v)))assert(!soal.beres(soal.aksi(soal.awal(v),a).state),`${di}: selesai dalam satu gerakan`)
    }
    assert.equal(susunan.size,soal.varian,`${di}: susunannya berbeda-beda`)
  }
})

test('Batal menelusuri balik setiap babak, juga sesudah disimpan di tengah misi, tanpa mengubah jumlah benda',()=>{
  const acak=pengacak(29)
  for(const {di,soal} of babak)for(let v=0;v<soal.varian;v++){
    const g=mulai(di,v),mula=g.p.keadaan,jejak=[]
    kali(12,()=>{if(!g.beres){jejak.push(g.p.keadaan);g.lakukan(acak.pilih(soal.mungkin(g.p.keadaan)))}})
    const lagi=pemain(soal,JSON.parse(JSON.stringify({keadaan:g.p.keadaan,riwayat:g.p.riwayat})))
    assert.deepEqual(soal.baca(lagi.keadaan),g.baca,`${di} pulih utuh`)
    while(jejak.length){const s=jejak.pop();g.batal();assert.equal(g.p.keadaan,s,di);lagi.batal();assert.deepEqual(lagi.keadaan,s,di)}
    assert.equal(g.p.keadaan,mula);assert.equal(g.p.batal(),null)
    while(!lagi.beres)assert(lagi.lakukan(soal.langkah(lagi.keadaan)).state,di)
  }
})

test('menarik satu benda membawa semua yang di belakangnya, dan barisannya rapat di slot mana pun jari melepasnya',()=>{
  for(const [di,dari,ke] of [['E08/penuhi','baki','roda2'],['E09/muat','atas','gerobak'],['E09/selisih','rak1','jembatan'],['E11/rapikan','meja','satuan']]){
    const g=mulai(di),baris=g.r.isi(dari),ekor=baris.slice(-4)
    const h=g.lakukan({jenis:'pindah',benda:ekor[0],ke,slot:3})
    assert.deepEqual(g.r.isi(ke),ekor,di)
    assert.deepEqual(ekor.map(g.r.slot),[0,1,2,3],di)
    assert.deepEqual(h.kejadian.filter(k=>k.jenis==='pindah').map(k=>k.benda),ekor,`${di}: dunia tahu siapa saja yang ikut`)
    g.pindah(ekor[2],dari)
    assert.deepEqual(g.r.isi(dari),[...baris.slice(0,-4),...ekor.slice(2)],`${di}: kembali ke ujung barisan`)
  }
})

test('E07 dibuka dengan rangkuman dua balon untuk anak yang mulai di sini',()=>{
  const [buka]=episode.E07.alur,[satu,dua]=buka.kata
  assert(satu.oleh==='kila'&&dua.oleh==='kila')
  assert.match(satu.kata,/Aku Kila.*surat untuk kapal terakhir/);assert.match(dua.kata,/Cahaya pertama sudah menyala.*pita/)
})
