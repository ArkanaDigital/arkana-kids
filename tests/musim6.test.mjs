// Contoh angka di backlog untuk musim 6 (E37–E42), termasuk cara lain yang sah dan susunan yang belum benar.
import test from 'node:test'
import assert from 'node:assert/strict'
import {muatEpisode} from '../web/petualangan/naskah.mjs'
import {pemain,pengacak} from '../web/petualangan/logika.mjs'
import {surat} from '../web/petualangan/musim6/e42.mjs'

const daftar=['E37','E38','E39','E40','E41','E42']
const episode=Object.fromEntries(await Promise.all(daftar.map(async id=>[id,await muatEpisode(id)])))
const babak=daftar.flatMap(id=>episode[id].alur.filter(l=>l.jenis==='coba').map(l=>({...l,di:`${id}/${l.id}`})))
const kata=(id,cerita)=>episode[id].alur.find(l=>l.id===cerita).kata

/** Satu babak yang sedang dimainkan. Gerakan yang ditolak langsung menggagalkan tes, kecuali lewat `tolak`. */
function mulai(id,coba,varian=0){
  const {di,soal}=babak.find(b=>b.di===`${id}/${coba}`),p=pemain(soal,{varian})
  const lakukan=a=>{
    const h=p.lakukan(a)
    assert.equal(h.tolak,undefined,`${di} ${JSON.stringify(a)} ditolak: ${h.tolak}`)
    return h
  }
  return {
    soal,p,lakukan,
    pindah:(benda,ke,slot)=>lakukan({jenis:'pindah',benda,ke,...slot===undefined?{}:{slot}}),
    putar:(alat,nilai)=>lakukan({jenis:'putar',alat,nilai}),
    tekan:alat=>lakukan({jenis:'tekan',alat}),
    tolak(a){const h=p.lakukan(a);assert.equal(typeof h.tolak,'string',`${JSON.stringify(a)} seharusnya ditolak`);return h.tolak},
    batalSemua(tiap=()=>{}){while(p.riwayat.length){p.batal();tiap()}},
    get baca(){return soal.baca(p.keadaan)},
    get beres(){return p.beres}
  }
}

// E37 -------------------------------------------------------------------------------------------------

test('E37 membalik 54 menjadi 60, 20, 12, lalu menguji maju sampai 54',()=>{
  const g=mulai('E37','mundur')
  assert.equal(g.baca.nilai,54)
  g.putar('arah',1)
  for(const [mesin,n] of [['mesin3',60],['mesin2',20],['mesin1',12]]){
    const olah=g.pindah('sinyal',mesin).kejadian.find(k=>k.jenis==='olah')
    assert.equal(olah.keluar,n);assert.equal(g.baca.nilai,n)
    assert(!g.beres,'belum diuji maju')
  }
  g.pindah('sinyal','gerbang')
  assert.deepEqual(g.baca.uji.titik,[12,20,60,54]);assert.equal(g.baca.jarak,0)
  assert(g.beres)
  const angka=[54]
  g.batalSemua(()=>angka.push(g.baca.nilai))
  assert.deepEqual(angka,[54,12,20,60,54,54],'Batal mengembalikan isi kapsul satu per satu')
})

test('E37 urutan balik yang salah membuat dua jejak berjauhan, dan satu mesin bisa diulang',()=>{
  const g=mulai('E37','mundur')
  g.putar('arah',1)
  for(const m of ['mesin2','mesin1','mesin3'])g.pindah('sinyal',m)
  assert.equal(g.baca.nilai,16)
  const h=g.pindah('sinyal','gerbang')
  assert.deepEqual(g.baca.uji.titik,[16,24,72,66]);assert.equal(g.baca.jarak,12)
  assert.equal(h.umpan.nada,'lebih');assert(!g.beres)
  g.pindah('sinyal','baki');g.putar('arah',0)
  g.pindah('sinyal','mesin3')
  assert.equal(g.baca.nilai,10);assert.equal(g.baca.jejak.length,2,'mesin yang sama ke arah sebaliknya membatalkan satu langkah')
  g.tekan('ulang')
  assert.equal(g.baca.nilai,54);assert.deepEqual(g.baca.jejak,[])
  g.putar('arah',1);g.pindah('sinyal','mesin1')
  assert.match(g.tolak({jenis:'pindah',benda:'sinyal',ke:'mesin2'}),/46, tidak bisa dibagi 3/)
})

test('E37 jalan balik dari modul harus lengkap, urut, dan sudah diuji maju',()=>{
  const g=mulai('E37','arah')
  assert.match(g.tolak({jenis:'tekan',alat:'uji'}),/soket yang kosong/)
  g.pindah('modul2','jalur',0)
  assert.match(g.baca.alir.sebab,/tidak bisa dibagi 4/);assert.equal(g.baca.alir.henti,0)
  g.pindah('modul4','jalur',0);g.pindah('modul2','jalur',1);g.pindah('modul6','jalur',2)
  assert.deepEqual(g.baca.alir.titik,[30,60,15,27])
  g.tekan('uji')
  assert.deepEqual(g.baca.uji.titik,[27,108,96,48]);assert.equal(g.baca.jarak,18);assert(!g.beres)
  g.pindah('modul6','jalur',1)
  assert.deepEqual(g.baca.alir.titik,[30,60,72,18]);assert(!g.baca.berlaku);assert(!g.beres,'hasil uji lama tidak berlaku untuk susunan baru')
  g.tekan('uji')
  assert.deepEqual(g.baca.uji.titik,[18,72,60,30]);assert(g.beres)
})

test('E37 semua susunan angka tetap bulat, di dalam jangkauan, dan titik awalnya cuma satu',()=>{
  for(const coba of ['mundur','arah'])for(let v=0;v<3;v++){
    const {asli,maks}=mulai('E37',coba,v).baca
    assert.equal(asli.length,4)
    assert(asli.every(n=>Number.isInteger(n)&&n>=0&&n<=maks),`${coba} ${v}: ${asli}`)
    assert.equal(new Set(asli).size,4)
  }
})

// E38 -------------------------------------------------------------------------------------------------

test('E38 bagian utuh dari 12 meter adalah 9 meter, dengan empat atau delapan lipatan',()=>{
  for(const [roda,lepas] of [[2,['lipat4-4']],[4,['lipat8-7','lipat8-8']]]){
    const g=mulai('E38','pisah')
    g.putar('lipat',roda)
    for(const id of lepas){assert(!g.beres);g.pindah(id,'daur')}
    assert(g.beres);assert.equal(g.baca.utuhDiMeja,900);assert.equal(g.baca.gosongDiMeja,0)
  }
  const g=mulai('E38','pisah')
  g.putar('lipat',1)
  const sebagian=g.baca.lipatan.at(-1)
  assert.equal(sebagian.panjang,400);assert.equal(sebagian.gosong,300);assert.equal(sebagian.utuh,100)
  assert.equal(g.pindah('lipat3-3','daur').umpan.nada,'lebih')
  assert.equal(g.baca.utuhTerbuang,100);assert(!g.beres,'satu meter yang utuh ikut terbuang')
  g.putar('lipat',2)
  assert.equal(g.baca.utuhTerbuang,0);assert.equal(g.baca.utuhDiMeja+g.baca.gosongDiMeja,1200,'lembarnya kembali lengkap')
  assert.equal(mulai('E38','pisah',1).baca.batas,600)
})

test('E38 sembilan meter menjadi 24 bilah 3/8 meter, dan enam meter menjadi 16',()=>{
  const g=mulai('E38','potong')
  g.putar('pisau',3)
  for(const n of [8,16,24]){g.putar('ulur',3);assert.equal(g.baca.pratinjau.sisa,0);g.tekan('potong');assert.equal(g.baca.jadi,n)}
  assert(g.beres);assert.deepEqual(g.baca.potonganKecil,[])
  const k=mulai('E38','potong',1)
  k.putar('pisau',3)
  for(let i=0;i<2;i++){k.putar('ulur',3);k.tekan('potong')}
  assert.equal(k.baca.jadi,16);assert(k.beres)
})

test('E38 tarikan panjang meninggalkan satu celah, dan 24 bilah yang salah ukuran tidak dihitung',()=>{
  const g=mulai('E38','potong'),panjang=()=>{const b=g.baca;assert.equal(b.gulungan+b.hasil.reduce((n,h)=>n+h.ulur,0),9);for(const h of b.hasil)assert.equal(h.bilah*h.pisau+h.sisa,h.ulur*8)}
  g.putar('pisau',3)
  g.putar('ulur',5);assert.equal(g.tekan('potong').umpan.nada,'lebih');panjang()
  g.putar('ulur',5);assert.equal(g.baca.ulur,4,'gulungannya tinggal empat meter');g.tekan('potong');panjang()
  assert.equal(g.baca.jadi,23);assert.deepEqual(g.baca.potonganKecil,[1,2]);assert(g.baca.buntu);assert(!g.beres)
  assert.match(g.tolak({jenis:'tekan',alat:'potong'}),/sudah habis/)
  g.tekan('satukan');panjang();assert.equal(g.baca.gulungan,9)
  g.putar('pisau',1);g.putar('ulur',3);g.tekan('potong')
  assert.equal(g.baca.salahUkuran,24);assert.equal(g.baca.jadi,0);assert(!g.beres);panjang()
  g.batalSemua(panjang)
  assert.equal(g.baca.gulungan,9)
})

test('E38 dua susunan simetris 12 bilah, bukan sekadar tegak',()=>{
  const nilai=id=>g.soal.pembaca(g.p.keadaan).benda(id).nilai
  let g
  for(const kiri of [['ikat1','ikat3'],['ikat1','ikat4'],['ikat2','ikat3','ikat5'],['ikat2','ikat4','ikat5']]){
    g=mulai('E38','pasang')
    for(const id of ['ikat1','ikat2','ikat3','ikat4','ikat5']){assert(!g.beres);g.pindah(id,kiri.includes(id)?'kiri':'kanan')}
    assert.equal(g.baca.kiri,12);assert.equal(g.baca.kanan,12);assert(g.beres,kiri.join())
  }
  g=mulai('E38','pasang')
  g.pindah('ikat1','kiri');g.pindah('ikat2','kanan');g.pindah('ikat5','kanan')
  assert.equal(g.baca.miring,0);assert.equal(g.baca.kiri,8);assert(!g.beres,'tegak, tetapi masih bercelah')
  g.pindah('ikat3','kiri');g.pindah('ikat4','kiri')
  assert.equal(g.baca.lebihKiri,4);assert(!g.beres,'semua terpasang, tetapi berat sebelah')
  g.batalSemua(()=>assert.equal(['ikat1','ikat2','ikat3','ikat4','ikat5'].reduce((n,id)=>n+nilai(id),0),24))
  assert.deepEqual([mulai('E38','pasang',1).baca.penuh,mulai('E38','pasang',2).baca.penuh],[8,10])
})

// E39 -------------------------------------------------------------------------------------------------

const pasangKoridor=(g,utara)=>{
  for(const id of g.soal.pembaca(g.p.keadaan).isi('geladak'))g.pindah(id,utara.includes(id)?'utara':'selatan')
  return g.baca
}
test('E39 menerima 25 pelampung sebagai 5 + 20, 10 + 15, dan kebalikannya',()=>{
  const banyak=[]
  for(const utara of [['biru3','emas1'],['biru4','emas2'],['biru1','biru2','biru3','emas1','emas3'],['biru1','biru2','biru4','emas2','emas3']]){
    const g=mulai('E39','koridor'),b=pasangKoridor(g,utara)
    assert(g.beres,utara.join())
    for(const w of [b.utara,b.selatan]){assert.equal(3*w.biru,2*w.emas);assert(w.biru>0);assert.equal(w.kelompok*5,w.biru+w.emas);assert.equal(w.beda,0)}
    assert.equal(b.utara.biru+b.selatan.biru,10);assert.equal(b.utara.emas+b.selatan.emas,15)
    banyak.push(b.utara.biru+b.utara.emas)
  }
  assert.deepEqual(banyak,[5,10,15,20])
})

test('E39 menolak rasio yang tepat hanya di gabungan, koridor kosong, dan pelampung yang tertinggal',()=>{
  const g=mulai('E39','koridor'),b=pasangKoridor(g,['biru1','biru2','emas1'])
  assert.deepEqual([b.utara.biru,b.utara.emas,b.selatan.biru,b.selatan.emas],[4,3,6,12])
  assert(!g.beres);assert.equal(g.soal.umpan(g.p.keadaan,[]).nada,'lebih');assert(b.utara.beda>0&&b.selatan.beda<0)
  g.batalSemua(()=>{const c=g.baca;assert.equal(c.utara.biru+c.utara.emas+c.selatan.biru+c.selatan.emas+c.sisa,25)})
  const satu=mulai('E39','koridor'),c=pasangKoridor(satu,['biru1','biru2','biru3','biru4','emas1','emas2','emas3'])
  assert(c.utara.lurus);assert(!c.selatan.lurus);assert(!satu.beres,'koridor selatan masih gelap')
  const tinggal=mulai('E39','koridor')
  for(const [id,w] of [['biru3','utara'],['emas1','utara'],['biru4','selatan'],['emas2','selatan']])tinggal.pindah(id,w)
  assert(tinggal.baca.utara.lurus&&tinggal.baca.selatan.lurus);assert(!tinggal.beres,'masih ada pelampung di geladak')
})

test('E39 rasio 4 banding 6 dan 3 banding 4 memakai aturan yang sama',()=>{
  for(const [v,p,q,total] of [[1,4,6,20],[2,3,4,28]]){
    const g=mulai('E39','koridor',v)
    assert(g.baca.susunanSah>=2,'lebih dari satu susunan sah')
    while(!g.beres)g.lakukan(g.soal.langkah(g.p.keadaan))
    const {utara,selatan}=g.baca
    for(const w of [utara,selatan])assert.equal(q*w.biru,p*w.emas)
    assert.equal(utara.biru+utara.emas+selatan.biru+selatan.emas,total)
  }
})

test('E39 rute 6 cm pada skala 1 banding 50.000 adalah 3 km, juga di lembar peta lain',()=>{
  const g=mulai('E39','skala'),cmTotal=()=>g.baca.cm.reduce((a,b)=>a+b)
  assert.equal(g.baca.skalaKini,50000);assert.equal(cmTotal(),6)
  assert.equal(cmTotal()*g.baca.skalaKini,300000)
  for(const [lembar,cm] of [[0,3],[2,12],[1,6]]){
    g.putar('lembar',lembar)
    assert.equal(cmTotal(),cm);assert.equal(cm*g.baca.skalaKini,300000,'laut tidak ikut berubah')
  }
  assert.match(g.tolak({jenis:'tekan',alat:'layar'}),/masih nol/)
  g.putar('ruas1',1000);g.putar('ruas2',2000)
  g.tekan('layar');assert.deepEqual(g.baca.kurang,[1000,-1000]);assert(!g.beres,'jumlahnya 3 km, tetapi beloknya terlalu cepat')
  g.putar('ruas1',2000);g.putar('ruas2',2500);assert.equal(g.tekan('layar').umpan.nada,'lebih');assert(!g.beres)
  g.putar('ruas2',1000);assert(!g.beres,'belum diuji')
  g.putar('lembar',2);g.tekan('layar')
  assert.deepEqual(g.baca.ujiCm,[8,4]);assert(g.beres,'lembar peta mana pun boleh dipakai')
})

// E40 -------------------------------------------------------------------------------------------------

test('E40 60% sama dengan 90 unit, jadi penuhnya 150, sasarannya 120 dan tambahannya 30',()=>{
  for(const kapsul of [['kapsul2','kapsul3'],['kapsul2','kapsul4','kapsul5']]){
    const g=mulai('E40','tangki')
    assert(!g.baca.cocok)
    g.putar('puncak',150)
    assert(g.baca.cocok);assert.equal(g.baca.garisPanel,90);assert.equal(g.baca.garisSasaran,120);assert.equal(g.baca.garis.at(-1),150)
    for(const id of kapsul){assert(!g.beres);g.pindah(id,'tangki')}
    assert.equal(g.baca.isi,120);assert(g.beres,kapsul.join())
  }
})

test('E40 pita yang belum cocok belum selesai, tangki tidak bisa melewati kapasitasnya, dan daya bisa ditarik kembali',()=>{
  const g=mulai('E40','tangki')
  g.pindah('kapsul2','tangki');g.pindah('kapsul3','tangki')
  assert.equal(g.baca.isi,120);assert(!g.beres,'pitanya masih salah ukuran')
  g.putar('puncak',180);assert.equal(g.baca.garisPanel,108);assert.equal(g.soal.umpan(g.p.keadaan,[{jenis:'putar',alat:'puncak'}]).nada,'lebih')
  g.pindah('kapsul3','rak');g.pindah('kapsul1','tangki')
  assert.equal(g.baca.isi,150)
  assert.match(g.tolak({jenis:'pindah',benda:'kapsul4',ke:'tangki'}),/tidak muat/)
  g.putar('puncak',150);assert(!g.beres,'penuh bukan 80%')
  g.batalSemua(()=>assert(g.baca.isi>=90&&g.baca.isi<=150))
  assert.equal(g.baca.isi,90)
})

test('E40 suar menerima 25% dari 120, yaitu 30, dan Lipat menyimpan 90',()=>{
  for(const sel of [['sel2'],['sel3','sel4'],['sel4','sel5','sel6']]){
    const g=mulai('E40','suar')
    assert.equal(g.baca.dasar,150);assert.equal(g.baca.garisSuar,37.5)
    g.putar('kait',1);assert.equal(g.baca.dasar,120);assert.equal(g.baca.garisSuar,30,'sorot 25% ikut pindah bersama dasarnya')
    for(const id of sel){assert(!g.beres);g.pindah(id,'suar')}
    assert.equal(g.baca.keSuar,30);assert.equal(g.baca.tersisa,90);assert(g.beres,sel.join())
    g.batalSemua(()=>assert.equal(g.baca.keSuar+g.baca.tersisa,120))
  }
})

test('E40 25% dari kapasitas penuh tidak diterima',()=>{
  const g=mulai('E40','suar',1)
  assert.equal(g.baca.garisSuar,50)
  const h=g.pindah('sel1','suar')
  assert.equal(g.baca.keSuar,50);assert(!g.beres);assert.equal(h.umpan.nada,'lebih');assert.match(h.umpan.kata,/tangki penuh/)
  g.pindah('sel1','tangki');g.pindah('sel2','suar')
  assert.equal(g.baca.keSuar,40);assert(g.beres,'25% dari 160')
  const w=mulai('E40','suar')
  w.pindah('sel1','suar');assert(!w.beres,'40 unit terlalu banyak');w.pindah('sel1','tangki');w.pindah('sel4','suar');assert(!w.beres,'10 unit terlalu sedikit')
})

// E41 -------------------------------------------------------------------------------------------------

const pukul=(j,m)=>j*60+m
test('E41 kapal 3 km dengan 6 km/jam berangkat 17.10 dan tiba 17.40',()=>{
  const g=mulai('E41','tiba')
  assert.equal(g.baca.pukulKini,'17.10');assert.match(g.tolak({jenis:'tekan',alat:'jalan'}),/waktu berangkat/)
  g.putar('bendera',pukul(17,30));assert.equal(g.baca.letak,0,'waktu masih dijeda')
  assert.equal(g.tekan('jalan').umpan.nada,'kurang');assert.equal(g.baca.sisa,1000);assert(!g.beres)
  g.putar('bendera',pukul(17,50));assert.equal(g.baca.pukulKini,'17.10','memindahkan bendera memutar waktu ke awal')
  assert.equal(g.tekan('jalan').umpan.nada,'lebih');assert.equal(g.baca.menunggu,10);assert(!g.beres)
  g.tekan('mundur');g.putar('bendera',pukul(17,40));assert(!g.beres,'benderanya tepat, tetapi belum dijalankan')
  g.tekan('jalan');assert.equal(g.baca.pukulKini,'17.40');assert.equal(g.baca.letak,3000);assert(g.beres)
  assert.deepEqual(g.baca.catatan.map(c=>c.meter),[2000,3000,3000])
  assert.deepEqual([1,2].map(v=>{const k=mulai('E41','tiba',v);while(!k.beres)k.lakukan(k.soal.langkah(k.p.keadaan));return k.baca.pukulKini}),['17.05','19.00'])
})

test('E41 dua pipa 12 dan 8 liter per menit mengisi 600 liter tepat 30 menit',()=>{
  const g=mulai('E41','bak')
  g.putar('katup1',1);g.putar('katup2',1)
  assert.equal(g.baca.debit,20);assert.equal(g.baca.air,0,'mulai dari bak kosong');assert.equal(g.baca.lama,30)
  g.tekan('jalan')
  assert.equal(g.baca.pukulKini,'17.40');assert.equal(g.baca.air,600);assert.equal(g.baca.tumpah,0);assert(g.beres)
})

test('E41 satu pipa hanya 360 liter, semua pipa meluap, dan waktu tunggu terpisah dari luapan',()=>{
  const g=mulai('E41','bak')
  g.putar('katup1',1);g.tekan('jalan')
  assert.equal(g.baca.air,360);assert.equal(g.baca.kurang,240);assert.equal(g.baca.menunggu,20);assert.equal(g.baca.tumpah,0);assert(!g.beres)
  g.putar('katup2',1);assert.equal(g.baca.pukulKini,'17.10');assert.equal(g.baca.air,0,'mengubah katup mengulang dari bak kosong')
  g.putar('katup3',1);assert.equal(g.tekan('jalan').umpan.nada,'lebih')
  assert.equal(g.baca.air,600);assert.equal(g.baca.tumpah,300);assert.equal(g.baca.menunggu,0);assert(!g.beres)
  g.tekan('mundur');assert.equal(g.baca.air,0);assert.equal(g.baca.tumpah,0)
  assert.deepEqual(g.baca.catatan.map(c=>c.masuk),[360,900],'dua percobaan bisa dibandingkan')
  g.batalSemua();assert.equal(g.baca.debit,0);assert.deepEqual(g.baca.catatan,[])
})

test('E41 menggeser waktu sedikit demi sedikit sama hasilnya dengan menjalankan sampai selesai',()=>{
  const geser=mulai('E41','bak'),jalan=mulai('E41','bak')
  for(const g of [geser,jalan]){g.putar('katup1',1);g.putar('katup2',1)}
  for(let i=1;i<=6;i++){
    geser.putar('waktu',pukul(17,10)+5*i)
    const b=geser.baca,m=b.perMenit[5*i]
    assert.deepEqual([b.air,b.letak,b.tumpah],[m.air,m.letak,m.tumpah]);assert.equal(b.air,100*i);assert.equal(b.letak,500*i)
  }
  jalan.tekan('jalan')
  assert.deepEqual(geser.baca,jalan.baca);assert(geser.beres&&jalan.beres)
})

test('E41 dua susunan katup sama-sama sah kalau debitnya 15 liter per menit',()=>{
  for(const katup of [['katup2'],['katup1','katup3']]){
    const g=mulai('E41','bak',1)
    for(const id of katup)g.putar(id,1)
    g.tekan('jalan');assert.equal(g.baca.air,300);assert(g.beres,katup.join())
  }
})

// E42 -------------------------------------------------------------------------------------------------

const proyeksikan=(g,L,suar)=>{
  suar.forEach((w,i)=>g.pindah('suar'+(i+1),w))
  g.pindah('bayangan','jalur'+L)
  return g.baca.proyeksi
}
const berlayar=(g,L)=>{for(const n of [1,2,3])g.pindah('lipat','laut'+L+n)}

test('E42 dengan 90 unit jalur A menyisakan 10, jalur B menyisakan 20, dan hanya B yang aman',()=>{
  const a=mulai('E42','rute'),pa=proyeksikan(a,'A',['soketA1','soketA2'])
  assert.deepEqual(pa.titik.map(t=>t.sisa),[70,55,25,10]);assert.equal(pa.sisa,10);assert.equal(a.baca.daya-pa.sisa,80)
  assert.match(a.tolak({jenis:'pindah',benda:'lipat',ke:'lautA1'}),/Cadangannya kurang/)
  assert.equal(a.baca.dayaKini,90,'proyeksi tidak memakai daya')
  a.pindah('suar1','soketB1');a.pindah('suar2','rak');a.pindah('bayangan','jalurB')
  assert.equal(a.baca.proyeksi.sisa,20);assert.equal(a.baca.daya-a.baca.proyeksi.sisa,70)
  assert.deepEqual([a.baca.catatan.A.sisa,a.baca.catatan.B.sisa],[10,20],'kedua percobaan tetap bisa dibandingkan')
  assert.equal(a.baca.dayaKini,90)
  const daya=[]
  for(const n of [1,2,3]){assert(!a.beres);a.pindah('lipat','lautB'+n);daya.push(a.baca.dayaKini);assert.equal(a.baca.tahapPengikut,n-1)}
  assert.deepEqual(daya,[56,32,20]);assert(a.beres)
  a.batalSemua();assert.equal(a.baca.dayaKini,90,'Batal mengembalikan seluruh daya');assert.equal(a.baca.terpasang,0)
})

test('E42 dengan 100 unit kedua jalur diterima, dan pada susunan ketiga hanya A',()=>{
  for(const [v,L,suar,sisa] of [[1,'A',['soketA1','soketA2'],20],[1,'B',['soketB1'],30],[2,'A',['soketA1','soketA2'],26]]){
    const g=mulai('E42','rute',v)
    assert.equal(proyeksikan(g,L,suar).sisa,sisa)
    berlayar(g,L);assert(g.beres,`varian ${v} jalur ${L}`);assert.equal(g.baca.dayaKini,sisa)
  }
  const b=mulai('E42','rute',2)
  assert.equal(proyeksikan(b,'B',['soketB1']).sisa,10);assert.match(b.tolak({jenis:'pindah',benda:'lipat',ke:'lautB1'}),/Cadangannya kurang/)
})

test('E42 tikungan gelap menghentikan bayangan, suar yang tidak perlu menghabiskan cadangan, dan rencana terkunci sesudah berangkat',()=>{
  const g=mulai('E42','rute')
  assert.match(g.tolak({jenis:'pindah',benda:'lipat',ke:'lautB1'}),/bayangannya menempuh jalur B/)
  g.pindah('bayangan','jalurA');assert.deepEqual([g.baca.proyeksi.henti,g.baca.proyeksi.sebab],[1,'gelap'])
  assert.match(g.tolak({jenis:'pindah',benda:'lipat',ke:'lautA1'}),/tikungan gelap/)
  g.pindah('suar1','soketA1');assert.equal(g.baca.proyeksi.henti,2)
  g.pindah('suar1','soketB1');g.pindah('suar2','soketB2');g.pindah('bayangan','jalurB')
  assert.equal(g.baca.proyeksi.sisa,10);assert.equal(g.baca.menyala.B[1],'menara','tikungan kedua sudah diterangi menara')
  assert.match(g.tolak({jenis:'pindah',benda:'lipat',ke:'lautB1'}),/Cadangannya kurang/)
  g.pindah('suar2','rak')
  assert.match(g.tolak({jenis:'pindah',benda:'lipat',ke:'lautB3'}),/satu per satu/)
  g.pindah('lipat','lautB1')
  for(const [benda,ke] of [['suar1','rak'],['bayangan','meja']])assert.match(g.tolak({jenis:'pindah',benda,ke}),/sedang dijalankan/)
  assert.match(g.tolak({jenis:'pindah',benda:'lipat',ke:'pangkal'}),/tidak bisa berputar/)
})

test('E42 anak memasang Kila, menuntun kapal pengangkut pulang lebih dulu, lalu membuka surat tepat satu kali',()=>{
  const g=mulai('E42','pulang'),peristiwa=[]
  assert.match(g.tolak({jenis:'pindah',benda:'kapal1',ke:'kolam1'}),/Gelap/)
  assert.match(g.tolak({jenis:'pindah',benda:'lipat',ke:'celah2'}),/Gelap/)
  g.pindah('kila','geladak');assert(!g.baca.terpasang);g.pindah('kila','dudukan');assert(g.baca.terpasang);assert.equal(g.baca.terang,1)
  g.pindah('kapal1','kolam1')
  assert.match(g.tolak({jenis:'tekan',alat:'segel'}),/Masih ada yang di luar/)
  assert.equal(g.pindah('lipat','sandar').umpan.nada,'lebih')
  assert.equal(g.baca.terang,0);assert.match(g.tolak({jenis:'pindah',benda:'kapal1',ke:'dermaga'}),/Gelap/)
  assert.match(g.tolak({jenis:'tekan',alat:'segel'}),/Masih ada yang di luar/)
  g.pindah('lipat','celah2');g.pindah('kapal1','dermaga')
  assert.equal(g.baca.diLuar,0);assert.match(g.tolak({jenis:'tekan',alat:'segel'}),/belum sampai/)
  g.pindah('lipat','sandar');assert(g.baca.semuaPulang);assert(!g.beres,'suratnya belum dibuka')
  peristiwa.push(...g.tekan('segel').kejadian)
  assert(g.beres);assert(g.baca.surat&&g.baca.terpasang);assert.deepEqual(g.baca.tahapKapal,[2],'kapal pengikut benar-benar tiba')
  assert.match(g.tolak({jenis:'tekan',alat:'segel'}),/sudah terbuka/)
  assert.equal(peristiwa.filter(k=>k.jenis==='surat').length,1)
})

test('E42 dari semua keadaan yang mungkin, pembawa cahaya selalu merapat sesudah semua kapal pengangkut',()=>{
  const {soal}=babak.find(b=>b.di==='E42/pulang')
  for(let v=0;v<soal.varian;v++){
    const kunci=s=>JSON.stringify([s.b,s.a]),awal=soal.awal(v),lihat=new Set([kunci(awal)]),antre=[awal]
    let tamat=0
    while(antre.length){
      const s=antre.pop(),b=soal.baca(s)
      if(b.surat)assert(b.semuaPulang||soal.beres(s),'surat tidak pernah terbuka sebelum semua pulang')
      for(const a of soal.mungkin(s)){
        const {state:t,kejadian}=soal.aksi(s,a),c=soal.baca(t)
        if(c.diLuar<b.diLuar)assert.notEqual(b.letakLipat,'sandar','kapal hanya merapat selama Lipat masih menerangi celah')
        if(!b.surat&&c.surat){tamat++;assert.equal(c.diLuar,0);assert.equal(c.letakLipat,'sandar');assert.equal(c.letakKila,'dudukan')}
        assert.equal(kejadian.some(k=>k.jenis==='surat'),!b.surat&&c.surat)
        assert(c.surat||!b.surat,'surat yang sudah terbuka tidak tertutup lagi');assert(c.cadangan>=0)
        if(!soal.beres(t)&&!lihat.has(kunci(t))){lihat.add(kunci(t));antre.push(t)}
      }
    }
    assert(tamat>=1&&lihat.size>10,`varian ${v}: suratnya bisa dibuka`)
  }
})

test('E37 bisa menjadi pintu masuk, dan E42 menutup cerita dengan surat, ketukan, kedip, lalu Tamat',()=>{
  const [satu,dua]=kata('E37','buka')
  assert.equal(satu.oleh,'guru');assert.equal(dua.oleh,'guru');assert.match(satu.kata,/enam mercusuar/);assert.match(dua.kata,/surat.*titik ketujuh/)
  const isi='Kalau kaulah yang terakhir, siapa yang menunggumu? Kami. Ikuti enam cahaya. Bawalah yang ketujuh agar kami bisa melihatmu pulang.'
  assert.equal(surat.join(' '),isi)
  assert.equal(kata('E42','surat').slice(0,3).map(k=>k.kata.replace(/[“”]/g,'')).join(' '),isi)
  // “Kami” di surat berarti teman-teman di Kota Balok. Di terjemahan ayat kata itu berarti Allah, jadi penulisnya harus disebut.
  assert.match(kata('E42','surat')[3].kata,/tanda tangan.*Kota Balok/)
  const urutan=episode.E42.alur.map(l=>l.id||l.jenis).filter(id=>id!=='jelajah')
  assert.deepEqual(urutan,['buka','rute','mengerti','pulang','surat','ditunggu','tanda','ketukan','lengkap','tamat'])
  const ketukan=kata('E42','ketukan').map(k=>k.kata),letak=p=>ketukan.findIndex(k=>p.test(k))
  assert.equal(ketukan[0].match(/Tok/g).length,3);assert(letak(/tiga ketukan/i)<letak(/tiga kedip/))
  const semua=episode.E42.alur.flatMap(l=>[...(Array.isArray(l.kata)?l.kata:[]),...(l.buka||[]),...(l.tutup||[])]).map(k=>k.kata)
  assert.equal(semua.at(-1),'Tamat.');assert.equal(semua.filter(k=>/tamat/i.test(k)).length,1)
})

// Berlaku untuk semua babak ---------------------------------------------------------------------------

test('angka semua babak dalam satu episode sejajar, dan setiap babak punya catatan yang bisa dibaca',()=>{
  for(const id of daftar){
    const b=babak.filter(b=>b.di.startsWith(id))
    for(const x of b){
      assert.equal(x.soal.varian,3,x.di)
      for(let v=0;v<3;v++)assert(x.di==='E42/pulang'||x.soal.baca(x.soal.awal(v)).papan.every(t=>/\d/.test(t)),`${x.di}: papan memuat data soal`)
    }
  }
  // Hasil babak pertama menjadi modal babak berikutnya.
  for(let v=0;v<3;v++){
    assert.equal(mulai('E38','pisah',v).baca.batas,mulai('E38','potong',v).baca.total*100)
    assert.equal(mulai('E38','potong',v).baca.perlu,2*mulai('E38','pasang',v).baca.penuh)
    assert.equal(mulai('E38','pasang',v).baca.ikat.reduce((a,b)=>a+b),mulai('E38','potong',v).baca.perlu,'ikatannya berisi semua bilah')
    assert.equal(mulai('E40','suar',v).baca.terisi,mulai('E40','tangki',v).baca.penuh*.8)
    const t=mulai('E41','tiba',v);while(!t.beres)t.lakukan(t.soal.langkah(t.p.keadaan))
    assert.equal(t.baca.kini,mulai('E41','bak',v).baca.tiba)
  }
})

test('umpan, petunjuk dan penolakan selalu pendek, bersih, dan angkanya bulat atau desimal sederhana',()=>{
  const terlarang=/\b(ajaib|keajaiban|sakti|magis|sihir|penyihir|mantra|ramalan|jimat|dewa|dewi|beruntung|keberuntungan|hoki|neraka|azab|dosa|lagu|bernyanyi|musik)\b/i
  const rng=pengacak(6),periksa=(di,k)=>{
    assert(typeof k==='string'&&k.trim(),di)
    assert(k.split(/\s+/).length<=22,`${di}: terlalu panjang "${k}"`)
    assert(!terlarang.test(k),`${di}: kata terlarang "${k}"`)
    assert(!/undefined|null|NaN|\d[.,]\d{4,}/.test(k),`${di}: angka rusak "${k}"`)
  }
  for(const {di,soal} of babak)for(let v=0;v<soal.varian;v++)for(let i=0;i<40;i++){
    let s=soal.awal(v)
    for(let j=0;j<14&&!soal.beres(s);j++){
      soal.petunjuk(s).forEach(k=>periksa(di,k))
      const {benda,wadah,tekan}=soal.susunan(s)
      const coba=rng.antara(0,1)<.5&&Object.keys(benda).length?{jenis:'pindah',benda:rng.pilih(Object.keys(benda)),ke:rng.pilih(Object.keys(wadah))}:Object.keys(tekan).length?{jenis:'tekan',alat:rng.pilih(Object.keys(tekan))}:null
      const tolak=coba&&soal.aksi(s,coba).tolak
      if(tolak)periksa(di,tolak)
      const h=soal.aksi(s,rng.pilih(soal.mungkin(s)))
      s=h.state
      const u=soal.umpan(s,h.kejadian)
      periksa(di,u.kata);assert(['kurang','maju','lebih','pas'].includes(u.nada));assert.equal(u.nada==='pas',soal.beres(s),`${di}: nada pas hanya saat selesai`)
      const b=soal.baca(s)
      assert.deepEqual(JSON.parse(JSON.stringify(b)),JSON.parse(JSON.stringify(b,(_,x)=>{if(typeof x==='number')assert(Number.isFinite(x),`${di}: angka tak hingga`);return x})))
    }
  }
})
