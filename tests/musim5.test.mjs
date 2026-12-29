// Contoh angka di backlog untuk musim 5 (E31–E36), termasuk cara lain yang sah dan susunan yang belum benar.
import test from 'node:test'
import assert from 'node:assert/strict'
import {muatEpisode} from '../web/petualangan/naskah.mjs'
import {pemain,pengacak} from '../web/petualangan/logika.mjs'
import {ucap} from '../web/ucapan.mjs'

const daftar=['E31','E32','E33','E34','E35','E36']
const episode=Object.fromEntries(await Promise.all(daftar.map(async id=>[id,await muatEpisode(id)])))
const babak=daftar.flatMap(id=>episode[id].alur.filter(l=>l.jenis==='coba').map(l=>({...l,di:`${id}/${l.id}`})))
const jumlah=d=>d.reduce((a,b)=>a+b,0)
const varian=[0,1,2]

/** Satu babak yang sedang dimainkan. Gerakan yang ditolak langsung menggagalkan tes, kecuali lewat `tolak`. */
function mulai(id,coba,v=0){
  const {di,soal}=babak.find(b=>b.di===`${id}/${coba}`),p=pemain(soal,{varian:v})
  const lakukan=a=>{
    const h=p.lakukan(a)
    assert.equal(h.tolak,undefined,`${di} ${JSON.stringify(a)} ditolak: ${h.tolak}`)
    return h
  }
  return {
    soal,p,
    pindah:(benda,ke,slot)=>lakukan({jenis:'pindah',benda,ke,...slot===undefined?{}:{slot}}),
    putar:(alat,nilai)=>lakukan({jenis:'putar',alat,nilai}),
    tolak(a){const h=p.lakukan(a);assert.equal(typeof h.tolak,'string',`${JSON.stringify(a)} seharusnya ditolak`);return h.tolak},
    get r(){return soal.pembaca(p.keadaan)},
    get baca(){return soal.baca(p.keadaan)},
    get beres(){return p.beres}
  }
}

/** Main acak lalu batalkan semuanya. `periksa` dipanggil di setiap keadaan, maju maupun mundur. */
function acakLaluBatal(id,coba,periksa,{kali=25,langkah=14}={}){
  for(const v of varian)for(let biji=1;biji<=kali;biji++){
    const g=mulai(id,coba,v),rng=pengacak(biji*7+v),awal=JSON.stringify(g.p.keadaan)
    periksa(g,v)
    for(let i=0;i<langkah&&!g.beres;i++){g.p.lakukan(rng.pilih(gerakan(g.soal,g.p.keadaan)));periksa(g,v)}
    while(g.p.batal())periksa(g,v)
    assert.equal(JSON.stringify(g.p.keadaan),awal,'batal harus kembali ke awal')
  }
}

/** Semua gerakan sah, termasuk bertukar slot dan memutar alat langsung ke nilai yang jauh. */
function gerakan(soal,s){
  const d=soal.susunan(s),h=soal.mungkin(s)
  for(const [w,x] of Object.entries(d.wadah))if(x.tukar)for(const benda of Object.keys(s.b))for(let slot=0;slot<x.muat;slot++)h.push({jenis:'pindah',benda,ke:w,slot})
  for(const [alat,x] of Object.entries(d.alat))for(let nilai=x.min;nilai<=x.max;nilai+=x.langkah??1)h.push({jenis:'putar',alat,nilai})
  return h.filter(a=>soal.aksi(s,a).state)
}

// E31 -------------------------------------------------------------------------------------------------

test('E31 pintu 900 liter mengambil empat kali di hulu dan sekali di hilir',()=>{
  const g=mulai('E31','hulu')
  g.putar('tangki',4);g.putar('penampung',1)
  assert.deepEqual(g.baca.pipa,[1250,1250,1250,1250])
  assert.deepEqual(g.baca.ambilHulu,[900,900,900,900])
  assert.deepEqual(g.baca.lanjut,[350,350,350,350])
  assert.equal(g.baca.panel,4*(1250-900)+2400);assert.equal(g.baca.panel,3800)
  assert.equal(g.baca.lumut,3600)
  assert(!g.beres,'3.800 liter sah, tetapi belum sampai garis')
  g.pindah('besar','hilir')
  assert.deepEqual([g.baca.kumpul,g.baca.gabung,g.baca.ambilHilir],[5000,7400,900])
  assert.equal(g.baca.panel,4*1250+2400-900);assert.equal(g.baca.panel,6500)
  assert.equal(g.baca.luap,0);assert(g.beres)
})

test('E31 pintu kecil di empat pipa hulu juga benar, campurannya belum',()=>{
  const g=mulai('E31','hulu')
  g.pindah('kecil','hulu')
  assert.deepEqual([g.r.isi('hulu'),g.r.isi('rak')],[['kecil'],['besar']],'kedua pintu bertukar tempat')
  g.putar('tangki',4)
  assert.equal(g.baca.panel,4*1025);assert(!g.beres,'penampungnya masih tertutup')
  g.putar('penampung',1)
  assert.equal(g.baca.panel,6500);assert(g.beres)
  g.pindah('besar','hilir')
  assert.equal(g.baca.panel,5600);assert(!g.beres)
  g.pindah('kecil','rak');assert(g.beres)
  g.pindah('besar','rak')
  assert.equal(g.baca.panel,7400);assert.equal(g.baca.luap,900);assert(!g.beres,'tanpa pintu airnya melewati garis')
})

test('E31 air dari satu pipa induk terbagi rata, dan tiga susunan pintu memberi 1.425 liter',()=>{
  const cara=[['cabang','rak'],['rak','ujung'],['induk','cabang']]
  for(const [besar,kecil] of cara){
    const g=mulai('E31','bengkel')
    g.putar('keran',1)
    assert.equal(g.baca.isiBak,1625-400);assert(!g.beres,'pintu besar di empat ujung mengambil terlalu banyak')
    g.pindah('besar',besar)
    if(kecil!=='rak')g.pindah('kecil',kecil)
    assert.equal(g.baca.isiBak,1425,`besar di ${besar}, kecil di ${kecil}`)
    assert.equal(g.baca.lumut,800);assert(g.beres)
  }
  const g=mulai('E31','bengkel')
  g.pindah('besar','cabang')
  assert(!g.beres,'kerannya belum dibuka')
})

test('E31 tidak ada air yang hilang, juga sesudah dibatalkan',()=>{
  acakLaluBatal('E31','hulu',({baca:b})=>{
    assert.equal(b.panel+b.lumut+b.simpan,b.tangki*b.isi+b.penampung)
    assert([b.panel,b.lumut,...b.lanjut].every(n=>Number.isInteger(n)&&n>=0))
  })
  acakLaluBatal('E31','bengkel',({baca:b})=>{
    assert.equal(b.isiBak*b.bak+b.lumut,b.alir)
    let masuk=b.alir
    for(const x of Object.values(b.ruas)){
      assert.equal(x.datang*x.pipa,masuk);assert.equal(x.keluar+x.lanjut,x.datang)
      assert([x.datang,x.keluar,x.lanjut].every(n=>Number.isInteger(n)&&n>=0))
      masuk=x.lanjut*x.pipa
    }
  })
})

// E32 -------------------------------------------------------------------------------------------------

test('E32 FPB 12 kotak, masing-masing 2 mur dan 3 cincin, dengan urutan sekat apa pun',()=>{
  for(const sekat of [['sekat1','sekat2','sekat4'],['sekat4','sekat1','sekat2'],['sekat2','sekat5','sekat3']]){
    const g=mulai('E32','kotak')
    for(const id of sekat){assert(!g.beres);g.pindah(id,'meja')}
    assert.equal(g.baca.kotak,12)
    assert.deepEqual(g.baca.tiap,{mur:2,cincin:3})
    assert.deepEqual(g.baca.baki,{mur:0,cincin:0})
    assert(g.beres)
  }
})

test('E32 enam kotak memang rata tetapi belum terbanyak, dan sisa jatuh ke baki',()=>{
  const g=mulai('E32','kotak')
  g.pindah('sekat1','meja');g.pindah('sekat4','meja')
  assert.equal(g.baca.kotak,6)
  assert.deepEqual(g.baca.tiap,{mur:4,cincin:6});assert.deepEqual(g.baca.baki,{mur:0,cincin:0})
  assert(!g.beres)
  const {umpan}=g.pindah('sekat5','meja')
  assert.equal(g.baca.kotak,18);assert.deepEqual(g.baca.baki,{mur:6,cincin:0});assert(!g.beres)
  assert.equal(umpan.nada,'lebih');assert.match(umpan.kata,/6 mur/)
  g.pindah('sekat1','rak');g.pindah('sekat5','rak');g.pindah('sekat6','meja')
  assert.equal(g.tolak({jenis:'pindah',benda:'sekat1',ke:'meja'}),'Mejanya hanya muat dua puluh kotak.')
  acakLaluBatal('E32','kotak',({baca:b})=>{
    for(const x of ['mur','cincin'])assert.equal(b.kotak*b.tiap[x]+b.baki[x],b[x])
    assert.equal(b.kotak,b.belah.reduce((a,c)=>a*c,1))
  })
})

test('E32 KPK 24 menit. Menit nol dan menit 48 bukan pertemuan pertama',()=>{
  const g=mulai('E32','irama')
  assert.deepEqual(g.baca.menit,[0,0]);assert.deepEqual(g.baca.lampu,[]);assert(!g.beres,'menit nol tidak dihitung')
  for(let n=1;n<=4;n++)g.putar('pompa1',n)
  assert.deepEqual(g.baca.tanda,[[6,12,18,24],[]]);assert(!g.beres)
  for(let n=1;n<=3;n++)g.putar('pompa2',n)
  assert.deepEqual(g.baca.menit,[24,24]);assert.deepEqual(g.baca.lampu,[24]);assert(g.beres)
  g.putar('pompa1',8);g.putar('pompa2',6)
  assert.deepEqual(g.baca.menit,[48,48]);assert.deepEqual(g.baca.lampu,[24,48]);assert(!g.beres,'sudah lewat dari pertemuan pertama')
  g.putar('pompa1',4);g.putar('pompa2',3)
  assert(g.beres,'jarumnya boleh diputar mundur')
})

test('E32 lampu temu hanya menyala di menit yang ditandai kedua pompa',()=>{
  acakLaluBatal('E32','irama',({baca:{tanda:[a,b],lampu}})=>assert.deepEqual(lampu,a.filter(m=>b.includes(m))))
})

// E33 -------------------------------------------------------------------------------------------------

test('E33 garis 12 memberi 4/12 dan 3/12, terpakai 7/12, sisa 5/12',()=>{
  const g=mulai('E33','potong')
  g.putar('garis',2);assert.equal(g.baca.garis,12)
  g.putar('pisau1',8);assert(!g.beres)
  g.putar('pisau2',6)
  assert.deepEqual(g.baca.bilah.map(b=>b.bagian),[4,3])
  assert.equal(g.baca.pakai.bagian,7);assert.equal(g.baca.sisa.bagian,5)
  assert(g.beres)
})

test('E33 garis 24 diterima dengan sisa 10/24 yang sama besar',()=>{
  const g=mulai('E33','potong')
  g.putar('garis',3);g.putar('pisau2',6);g.putar('pisau1',8)
  assert.deepEqual(g.baca.bilah.map(b=>b.bagian),[8,6]);assert.equal(g.baca.sisa.bagian,10);assert(g.beres)
  const sisa=g.baca.sisa
  g.putar('garis',2)
  assert.deepEqual([g.baca.sisa.p,g.baca.sisa.q],[sisa.p,sisa.q],'sudutnya tetap');assert.equal(g.baca.sisa.bagian,5);assert(g.beres)
})

test('E33 garis 6 hanya cocok untuk 1/3, garis 8 hanya untuk 1/4, dan garis tidak mengubah tembaganya',()=>{
  const g=mulai('E33','potong')
  assert.equal(g.baca.garis,6);assert.deepEqual(g.baca.cetakan.map(c=>c.bagian),[2,null])
  g.putar('pisau1',8);assert.deepEqual(g.baca.pas,[true,false])
  g.putar('pisau2',6);assert.equal(g.p.keadaan.a.pisau2,4,'pisau berhenti di alur 1/6, bukan di 1/4');assert(!g.beres)
  const {umpan}=g.putar('garis',1)
  assert.equal(g.baca.garis,8);assert.deepEqual(g.baca.cetakan.map(c=>c.bagian),[null,2])
  assert.deepEqual([g.baca.bilah[0].p,g.baca.bilah[0].bagian],[8,null],'bilah 1/3 tetap, ujungnya di antara dua alur')
  assert.match(umpan.kata,/di antara dua alur/);assert(!g.beres)
  g.putar('pisau2',6);assert.deepEqual(g.baca.pas,[true,true]);assert(!g.beres,'besarnya pas, tetapi belum semua ujung di alur')
  g.putar('garis',2);assert(g.beres)
})

test('E33 satu dorongan pisau selalu sampai di alur berikutnya dan kedua bilah tidak bertumpuk',()=>{
  const g=mulai('E33','potong')
  g.putar('garis',2);g.putar('pisau1',1);assert.equal(g.p.keadaan.a.pisau1,2)
  g.putar('pisau1',3);assert.equal(g.p.keadaan.a.pisau1,4);g.putar('pisau1',3);assert.equal(g.p.keadaan.a.pisau1,2)
  g.putar('pisau2',24);assert.equal(g.p.keadaan.a.pisau2,22)
  assert.equal(g.tolak({jenis:'putar',alat:'pisau1',nilai:3}),'Di sana sudah ada bilah yang lain.')
  acakLaluBatal('E33','potong',({baca:b})=>{
    assert.equal(b.bilah[0].p+b.bilah[1].p+b.sisa.p,b.utuh);assert(b.sisa.p>=0)
    assert(b.bilah.every(x=>Number.isInteger(x.p)))
  })
})

test('E33 celah 5/12 bisa ditutup dengan beberapa susunan pecahan berbeda',()=>{
  const cara=[['1/4','1/6'],['1/3','1/12'],['1/6','1/6','1/12']]
  for(const susunan of cara){
    const g=mulai('E33','celah')
    for(const label of susunan){assert(!g.beres,susunan+' belum lengkap');g.pindah(g.r.isi('rak').find(id=>g.r.benda(id).label===label),'celah')}
    assert.deepEqual([g.baca.isi.p,g.baca.isi.q],[10,24]);assert(g.beres,susunan.join(' + '))
    assert.equal(g.baca.isi.bagian,null,'garis 6 belum bisa membacanya')
    g.putar('garis',1);assert.equal(g.baca.isi.bagian,5);g.putar('garis',2);assert.equal(g.baca.isi.bagian,10)
  }
  const g=mulai('E33','celah'),ambil=label=>g.r.isi('rak').find(id=>g.r.benda(id).label===label)
  g.pindah(ambil('1/3'),'celah');assert.equal(g.baca.kurang.p,2);assert(!g.beres)
  const {umpan}=g.pindah(ambil('1/8'),'celah')
  assert.equal(g.baca.lebih.p,1);assert.equal(umpan.nada,'lebih');assert(!g.beres,'menjorok 1/24')
})

test('E33 celah di belakang roda selalu selebar sisa lingkaran tembaga',()=>{
  for(const v of varian){
    const a=mulai('E33','potong',v),b=mulai('E33','celah',v)
    while(!a.beres)a.p.lakukan(a.soal.langkah(a.p.keadaan))
    assert.deepEqual([a.baca.sisa.p,a.baca.sisa.q],[b.baca.buka.p,b.baca.buka.q])
  }
})

// E34 -------------------------------------------------------------------------------------------------

test('E34 dari 2,05 liter, 1,5 liter masuk mesin dan tepat 550 ml tersisa dengan urutan tuang apa pun',()=>{
  const cara={
    'jeriken pertama lebih dulu':[['jeriken1','mesin'],['jeriken2','gayung1'],['gayung1','mesin']],
    'gayung lebih dulu':[['jeriken2','gayung1'],['gayung1','mesin'],['jeriken1','mesin']],
    'semua masuk lalu diambil kembali':[['jeriken1','mesin'],['jeriken2','mesin'],['mesin','gayung1'],['mesin','gayung2']]
  }
  for(const [nama,tuangan] of Object.entries(cara)){
    const g=mulai('E34','tuang')
    assert.equal(g.baca.sisa,2050)
    for(const [dari,ke] of tuangan){
      assert(!g.beres,nama)
      g.pindah(dari,ke)
      assert.equal(jumlah(Object.values(g.baca.isi)),2050)
    }
    assert.equal(g.baca.isi.mesin,1500,nama);assert.equal(g.baca.sisa,550,nama);assert(g.beres)
  }
})

test('E34 kelebihan boleh terjadi, terlihat, dan belum selesai',()=>{
  const g=mulai('E34','tuang')
  g.pindah('jeriken1','mesin');assert.equal(g.baca.isi.mesin,1250);assert(!g.beres)
  const {umpan}=g.pindah('jeriken2','mesin')
  assert.equal(g.baca.isi.mesin,2050);assert.equal(umpan.nada,'lebih');assert(!g.beres)
  assert.equal(g.tolak({jenis:'pindah',benda:'jeriken2',ke:'gayung1'}),'Wadah ini sudah kosong.')
  g.pindah('mesin','gayung1')
  assert.equal(g.tolak({jenis:'pindah',benda:'mesin',ke:'gayung1'}),'Wadah itu sudah penuh.')
})

test('E34 roda skala hanya mengganti tulisan, 0,8 dan 0,80 liter tetap 800 ml',()=>{
  const g=mulai('E34','tuang'),tulisan=[]
  for(const n of [0,1,2]){
    if(n)g.putar('skala',n)
    assert.equal(g.baca.isi.jeriken2,800)
    tulisan.push([g.baca.label.jeriken2,g.baca.labelGaris])
  }
  assert.deepEqual(tulisan,[['0,8 L','1,5 L'],['0,80 L','1,50 L'],['800 ml','1.500 ml']])
  assert(!g.beres)
  const x=mulai('E34','rel'),tabung=x.r.semua().find(id=>x.r.benda(id).nilai===800)
  x.pindah(tabung,'rel',0)
  const tinggi=x.baca.tinggi
  assert.equal(x.baca.label[tabung],'0,8 L')
  x.putar('skala',1);assert.equal(x.baca.label[tabung],'0,80 L');assert.deepEqual(x.baca.tinggi,tinggi)
  x.putar('skala',2);assert.equal(x.baca.label[tabung],'800 ml');assert.deepEqual(x.baca.tinggi,tinggi)
})

test('E34 setiap isi selalu mililiter bulat dan jumlahnya tidak berubah',()=>{
  acakLaluBatal('E34','tuang',({baca:b,r})=>{
    const isi=Object.entries(b.isi)
    assert(isi.every(([id,ml])=>Number.isInteger(ml)&&ml>=0&&ml<=b.daya[id]))
    assert.equal(jumlah(isi.map(([,ml])=>ml)),jumlah(b.jeriken));assert.equal(b.sisa+b.isi.mesin,jumlah(b.jeriken))
    assert.equal(jumlah(r.luar().map(id=>r.benda(id).nilai)),jumlah(b.jeriken))
  })
})

test('E34 angka yang panjang tidak membuat tabungnya lebih tinggi',()=>{
  const pasang=(...isi)=>{
    const g=mulai('E34','rel')
    isi.forEach((ml,slot)=>g.pindah(g.r.semua().find(id=>g.r.benda(id).nilai===ml),'rel',slot))
    return g
  }
  const benar=pasang(800,750,600,550,80)
  assert.equal(benar.baca.henti,'');assert.equal(benar.baca.lewat,5);assert(benar.beres)
  const panjang=pasang(550,80,750,800,600)
  assert.equal(panjang.baca.lewat,2);assert.equal(panjang.baca.henti,'tanjakan');assert(!panjang.beres,'0,55 bukan lebih banyak dari 0,8')
  const tanpaSatuan=pasang(750,80,800,600,550)
  assert(!tanpaSatuan.beres,'750 dan 80 dibaca tanpa satuannya')
  const putus=pasang(800,750)
  assert.equal(putus.baca.lewat,2);assert.equal(putus.baca.henti,'putus');assert(!putus.beres)
  for(const [slot,ml] of [800,750,600].entries()){assert(!panjang.beres);panjang.pindah(panjang.r.isi('rel').find(id=>panjang.r.benda(id).nilai===ml),'rel',slot)}
  assert(panjang.beres,'tiga pertukaran di atas rel sudah cukup')
})

// E35 -------------------------------------------------------------------------------------------------

test('E35 alas 30 × 20 dan 40 × 15 sama-sama perlu empat lapis untuk 12 liter',()=>{
  for(const ukuran of ['30 × 20 cm','40 × 15 cm']){
    const g=mulai('E35','rakit')
    g.pindah(g.r.semua().find(id=>g.r.benda(id).label===ukuran),'dudukan')
    assert.equal(g.baca.luas,600)
    const lapis=()=>g.pindah(g.r.isi('rakDinding')[0],'dinding')
    g.putar('keran',1)
    assert.deepEqual([g.baca.muat,g.baca.air,g.baca.luap],[0,0,12000],'tanpa dinding semua air kembali ke kolam balik')
    lapis();lapis();lapis()
    assert.deepEqual([g.baca.muat,g.baca.selisih,g.baca.luap],[9000,-3000,3000]);assert(!g.beres,'tiga lapis meluap')
    lapis()
    assert.deepEqual([g.baca.tinggi,g.baca.muat,g.baca.selisih,g.baca.luap],[20,12000,0,0]);assert(g.beres,ukuran)
    assert.deepEqual(g.baca.tinggiAir,{p:20,q:1})
    lapis()
    assert.deepEqual([g.baca.muat,g.baca.selisih,g.baca.ruang],[15000,3000,3000]);assert(!g.beres,'lima lapis terlalu tinggi')
    assert.deepEqual(g.baca.tinggiAir,{p:20,q:1},'airnya tetap setinggi 20 cm')
    g.pindah(g.r.isi('dinding')[0],'rakDinding');assert(g.beres)
    g.putar('keran',0);assert(!g.beres,'belum diuji dengan air')
  }
})

test('E35 alas lain juga diterima asal tingginya sesuai',()=>{
  const g=mulai('E35','rakit'),alas=ukuran=>g.r.semua().find(id=>g.r.benda(id).label===ukuran)
  g.pindah(alas('40 × 20 cm'),'dudukan');g.putar('keran',1)
  for(let i=0;i<3;i++){assert(!g.beres);g.pindah(g.r.isi('rakDinding')[0],'dinding')}
  assert.equal(g.baca.tinggi,15);assert(g.beres)
  g.pindah(alas('20 × 20 cm'),'dudukan')
  assert.deepEqual(g.r.isi('dudukan'),[alas('20 × 20 cm')],'alasnya langsung bertukar');assert.equal(g.baca.luap,6000);assert(!g.beres)
  g.tolak({jenis:'pindah',benda:alas('30 × 20 cm'),ke:'dinding'})
  acakLaluBatal('E35','rakit',({baca:b,p})=>assert.equal(b.air+b.luap,b.volume*p.keadaan.a.keran))
})

test('E35 air yang sama mencapai garis emas di dua alas berbeda',()=>{
  const g=mulai('E35','geser')
  g.putar('panjang',40);g.putar('lebar',15)
  assert.equal(g.baca.luas,600);assert.deepEqual(g.baca.tinggiAir,{p:20,q:1})
  assert.deepEqual(g.baca.catat,[[40,15]]);assert(!g.beres,'baru satu alas')
  g.putar('panjang',30)
  assert.equal(g.baca.selisih,-3000,'30 × 15 hanya muat 9 liter sampai garis');assert(!g.beres)
  g.putar('panjang',50)
  assert.equal(g.baca.selisih,3000,'50 × 15 muat 15 liter sampai garis');assert(!g.beres)
  g.putar('panjang',40);assert.equal(g.baca.catat.length,1,'alas yang sama tidak dihitung dua kali');assert(!g.beres)
  g.putar('panjang',30);g.putar('lebar',20)
  assert.deepEqual(g.baca.catat,[[40,15],[30,20]]);assert(g.beres)
  g.p.batal();assert.equal(g.baca.catat.length,1,'batal juga menghapus catatannya')
  acakLaluBatal('E35','geser',({baca:b})=>assert.equal(b.luas*b.tinggiAir.p,b.volume*b.tinggiAir.q,'banyak air tidak berubah'))
})

// E36 -------------------------------------------------------------------------------------------------

test('E36 72 liter menjadi 24 di tiap saluran dengan lebih dari satu cara',()=>{
  const cara={
    'dua bak berpindah':[['saluran3','saluran1',3],['saluran3','saluran1',3]],
    'lewat saluran tengah':[['saluran2','saluran1',6],['saluran3','saluran2',3],['saluran3','saluran2',3]]
  }
  for(const [nama,gerak] of Object.entries(cara)){
    const g=mulai('E36','rata')
    assert.deepEqual(g.baca.tinggi,[18,24,30]);assert.deepEqual(g.baca.rata,{p:72,q:3})
    for(const [dari,ke,liter] of gerak){
      assert(!g.beres,nama)
      g.pindah(g.r.isi(dari).find(id=>g.r.benda(id).nilai===liter),ke)
      assert.equal(g.baca.total,72)
    }
    assert.deepEqual(g.baca.tinggi,[24,24,24],nama);assert(g.beres)
  }
})

test('E36 air dari luar ditolak dan garis rata-rata diam selama jumlahnya tetap',()=>{
  const g=mulai('E36','rata'),awal=g.p.keadaan
  for(const benda of ['luar1','luar2'])for(const ke of ['saluran1','saluran2','saluran3'])assert.match(g.tolak({jenis:'pindah',benda,ke}),/tertutup/)
  assert.match(g.tolak({jenis:'pindah',benda:g.r.isi('saluran3')[0],ke:'hujan'}),/tertutup/,'membuang air juga tidak bisa')
  assert.equal(g.p.keadaan,awal)
  g.pindah(g.r.isi('saluran3').find(id=>g.r.benda(id).nilai===12),'saluran1')
  assert.deepEqual(g.baca.tinggi,[30,24,18]);assert(!g.beres,'hanya berganti saluran yang penuh')
  acakLaluBatal('E36','rata',({baca:b,soal,r},v)=>{
    assert.equal(b.total,jumlah(soal.param({v}).saluran.flat()));assert.deepEqual(b.rata,{p:b.total,q:3})
    assert.deepEqual(r.isi('hujan'),['luar1','luar2'])
  })
})

test('E36 rata-rata 25 dari 21, 27 dan siklus ketiga memerlukan 27 liter',()=>{
  const cara=[[15,12],[15,9,3],[12,9,6]]
  for(const isi of cara){
    const g=mulai('E36','siklus'),bak=liter=>g.r.isi('penampung').find(id=>g.r.benda(id).nilai===liter)
    for(const liter of isi)g.pindah(bak(liter),'siklus3')
    assert.deepEqual(g.baca.tinggi,[21,27,27]);assert.equal(g.baca.total,75);assert(!g.beres,'tuasnya belum ditarik')
    g.putar('menara',1);assert(g.beres,isi.join(' + '))
  }
})

test('E36 mengisi 25 liter di siklus ketiga belum membuat rata-ratanya 25',()=>{
  const g=mulai('E36','siklus'),bak=liter=>g.r.isi('penampung').find(id=>g.r.benda(id).nilai===liter)
  assert.deepEqual(g.baca.rata,{p:48,q:3})
  g.putar('menara',1);assert.deepEqual(g.baca.rata,{p:48,q:3},'garisnya hanya bergerak saat air masuk');assert(!g.beres)
  g.pindah(bak(15),'siklus3');assert.deepEqual(g.baca.rata,{p:63,q:3})
  g.pindah(bak(10),'siklus3');assert.deepEqual(g.baca.tinggi,[21,27,25]);assert.equal(g.baca.selisih,-2);assert(!g.beres)
  for(const benda of ['catatan1','catatan2'])for(const ke of ['siklus3','penampung'])assert.match(g.tolak({jenis:'pindah',benda,ke}),/sudah lewat/)
  assert.match(g.tolak({jenis:'pindah',benda:bak(3),ke:'siklus1'}),/sudah lewat/)
  const {umpan}=g.pindah(bak(6),'siklus3')
  assert.equal(umpan.nada,'lebih');assert.equal(g.baca.selisih,4);assert(!g.beres)
  assert.equal(g.baca.lampu,1)
})

// Semua babak -----------------------------------------------------------------------------------------

test('setiap babak punya tiga susunan angka dan jalan tersingkat 2 sampai 12 gerakan',()=>{
  assert.equal(babak.length,12)
  for(const {di,soal} of babak){
    assert.equal(soal.varian,3,di)
    for(const v of varian){
      // Telusur melebar dengan satu klik per gerakan, jadi roda dan penggeser dihitung langkah demi langkah.
      const awal=soal.awal(v),lihat=new Set([JSON.stringify(awal)])
      let lapis=[awal],n=0,ketemu=false
      while(!ketemu&&lapis.length&&n<12){
        const berikut=[]
        n++
        for(const s of lapis)for(const a of soal.mungkin(s)){
          const t=soal.aksi(s,a).state,k=JSON.stringify(t)
          if(soal.beres(t))ketemu=true
          if(!lihat.has(k)){lihat.add(k);berikut.push(t)}
        }
        lapis=berikut
      }
      assert(ketemu&&n>=2,`${di} varian ${v}: ${ketemu?n:'lebih dari 12'} gerakan`)
    }
  }
})

test('langkah() menolong dari susunan yang dikacaukan, juga sesudah disimpan dan dibuka lagi',()=>{
  for(const {di,soal} of babak)for(const v of varian)for(let biji=1;biji<=30;biji++){
    const rng=pengacak(biji*31+v)
    let s=soal.awal(v)
    for(let i=rng.bulat(1,16);i>0&&!soal.beres(s);i--)s=soal.aksi(s,rng.pilih(gerakan(soal,s))).state
    s=JSON.parse(JSON.stringify(s))
    let n=0
    while(!soal.beres(s)){
      const a=soal.langkah(s),h=soal.aksi(s,a)
      assert(h.state,`${di} varian ${v}: ${JSON.stringify(a)} ditolak "${h.tolak}"`)
      s=h.state
      assert(++n<=12,`${di} varian ${v}: bantuan terlalu panjang`)
    }
  }
})

test('umpan, petunjuk dan penolakan pendek, sopan dan bisa dibacakan',()=>{
  const terlarang=/\b(ajaib|sakti|magis|sihir|untung|beruntung|hoki|neraka|azab|dosa|lagu|musik|salah)\b/i
  const layak=(di,k)=>{
    assert(k.split(/\s+/).length<=22,`${di}: terlalu panjang "${k}"`)
    assert(!terlarang.test(k),`${di}: "${k}"`)
    assert(!/[\d²³×%=<>+/]|\b(cm|ml|L)\b|undefined|NaN|null/.test(ucap(k)),`${di}: tidak terbaca "${k}" menjadi "${ucap(k)}"`)
  }
  for(const {di,soal} of babak)for(const v of varian)for(let biji=1;biji<=20;biji++){
    const rng=pengacak(biji*13+v)
    let s=soal.awal(v)
    for(let i=0;i<14&&!soal.beres(s);i++){
      soal.petunjuk(s).forEach(k=>layak(di,k))
      for(const benda of Object.keys(s.b))for(const ke of Object.keys(soal.susunan(s).wadah)){const {tolak}=soal.aksi(s,{jenis:'pindah',benda,ke});if(tolak)layak(di,tolak)}
      const h=soal.aksi(s,rng.pilih(gerakan(soal,s))),u=soal.umpan(h.state,h.kejadian)
      assert(['kurang','maju','lebih','pas'].includes(u.nada),di)
      assert.equal(u.nada==='pas',soal.beres(h.state),`${di}: nada "${u.nada}" untuk "${u.kata}"`)
      layak(di,u.kata)
      s=h.state
    }
  }
})

test('tugas dan dialog tidak memuat angka jawaban',()=>{
  for(const id of daftar)for(const l of episode[id].alur){
    const kata=[...[l.kata].flat(),...(l.buka||[]),...(l.tutup||[]),l.tugas].filter(Boolean).map(k=>k.kata??k)
    for(const k of kata){
      const angka=(k.match(/\d[\d.,]*\d|\d/g)||[]).filter(n=>!(id==='E35'&&n==='5')&&!(id==='E34'&&['0,8','0,80'].includes(n)))
      assert.deepEqual(angka,[],`${id}: "${k}" hanya cocok untuk satu susunan angka`)
    }
  }
})
