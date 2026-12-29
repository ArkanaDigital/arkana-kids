// Contoh angka "Uji misi" musim 0 (TK B, E01–E06), ditulis satu per satu.
import test from 'node:test'
import assert from 'node:assert/strict'
import {muatEpisode} from '../web/petualangan/naskah.mjs'
import {pemain} from '../web/petualangan/logika.mjs'

const semuaId=['E01','E02','E03','E04','E05','E06']
const coba=Object.fromEntries(await Promise.all(semuaId.map(async id=>
  [id,Object.fromEntries((await muatEpisode(id)).alur.filter(l=>l.jenis==='coba').map(l=>[l.id,l.soal]))])))
const babak=Object.entries(coba).flatMap(([id,isi])=>Object.entries(isi).map(([nama,soal])=>({id,nama:`${id}/${nama}`,soal})))

const pindah=(benda,ke,slot)=>({jenis:'pindah',benda,ke,...(slot===undefined?{}:{slot})})
const putar=(alat,nilai)=>({jenis:'putar',alat,nilai})
const tekan=alat=>({jenis:'tekan',alat})
const kemas=wadah=>({jenis:'kemas',wadah})
const buka=benda=>({jenis:'buka',benda})
const deret=(rupa,dari,sampai)=>Array.from({length:sampai-dari+1},(_,i)=>rupa+(dari+i))

/** Anak yang sedang bermain. Gerakannya harus sah dan jumlah seluruh benda tidak pernah berubah. */
function main(soal,varian=0,keadaan){
  const p=pemain(soal,{varian,keadaan}),r=()=>soal.pembaca(p.keadaan)
  const total=()=>r().luar().reduce((n,id)=>n+(r().benda(id).nilai??1),0),modal=total()
  return {
    total:modal,
    get keadaan(){return p.keadaan},
    get r(){return r()},
    get baca(){return soal.baca(p.keadaan)},
    get beres(){return p.beres},
    gerak(...daftar){
      let h
      for(const a of daftar){
        assert(!p.beres,`sudah selesai sebelum ${JSON.stringify(a)}`)
        h=p.lakukan(a)
        assert(h.state,`${JSON.stringify(a)} ditolak: ${h.tolak}`)
        assert.equal(total(),modal,`jumlah berubah sesudah ${JSON.stringify(a)}`)
      }
      return h.umpan
    },
    tolak(a,alasan){
      const s=p.keadaan
      assert.match(p.lakukan(a).tolak??'(diterima)',alasan)
      assert.equal(p.keadaan,s)
    },
    batal(n=1){while(n--)assert(p.batal());assert.equal(total(),modal)}
  }
}

/** Mainkan daftar gerakan dari awal dan pastikan percobaannya selesai tepat di gerakan terakhir. */
const selesai=(soal,...daftar)=>{
  const m=main(soal)
  assert.equal(m.gerak(...daftar).nada,'pas')
  assert(m.beres)
  return m
}

/** Semua keadaan yang bisa dibuat anak. Benda dengan rupa dan nilai yang sama dianggap serupa. */
function telusuri(soal,varian,periksa){
  const def=soal.susunan(soal.awal(varian)),wadah=Object.keys(def.wadah)
  const serupa=(r,id)=>r.benda(id).rupa+(r.benda(id).nilai??1)
  const kunci=s=>{const r=soal.pembaca(s);return JSON.stringify([wadah.map(w=>r.isi(w).map(id=>serupa(r,id)).sort()),s.a])}
  const gerakan=s=>{
    const r=soal.pembaca(s),wakil=new Map(r.luar().map(id=>[r.di(id)+serupa(r,id),id]))
    return [
      ...[...wakil.values()].flatMap(b=>[buka(b),...wadah.flatMap(w=>[pindah(b,w),...(def.wadah[w].tukar?r.isi(w).map(x=>pindah(b,w,r.slot(x))):[])])]),
      ...wadah.map(kemas),
      ...Object.entries(def.alat).flatMap(([id,a])=>[1,-1].map(n=>putar(id,s.a[id]+n*(a.langkah??1)))),
      ...Object.keys(def.tekan).map(tekan)
    ]
  }
  const mula=soal.awal(varian),peta=new Map([[kunci(mula),mula]]),bantuan=new Map()
  for(const [k,s] of peta){
    periksa.keadaan?.(s)
    if(soal.beres(s))continue
    for(const a of gerakan(s)){
      const h=soal.aksi(s,a)
      periksa.gerakan?.(s,a,h)
      if(h.state&&!peta.has(kunci(h.state)))peta.set(kunci(h.state),h.state)
    }
    const a=soal.langkah(s),h=soal.aksi(s,a)
    assert(h.state,`bantuan ditolak "${h.tolak}": ${JSON.stringify(a)} pada ${k}`)
    bantuan.set(k,kunci(h.state))
  }
  for(let k of peta.keys())for(let n=0;bantuan.has(k);k=bantuan.get(k))assert(++n<=45,`bantuan berputar-putar di ${k}`)
  return peta
}

test('E01 · tiga balok mana pun meratakan jembatan',()=>{
  for(const pilihan of [['balok1','balok2','balok3'],['balok5','balok2','balok4']]){
    const m=main(coba.E01.jembatan)
    pilihan.forEach((b,i)=>{
      assert(!m.beres)
      m.gerak(pindah(b,'jembatan'))
      assert.equal(m.baca.ruas,i+1)
    })
    assert(m.beres)
    assert.deepEqual(m.r.isi('jembatan'),pilihan)
    assert.equal(m.r.banyak('rak'),2)
  }
})

test('E01 · kelebihan memiringkan jembatan, lalu bisa dipulihkan',()=>{
  const m=main(coba.E01.jembatan)
  const umpan=m.gerak(pindah('balok1','jembatan'),pindah('balok2','jembatan'),pindah('balok3','ujung'),pindah('balok4','jembatan'))
  assert.equal(umpan.nada,'lebih')
  assert.deepEqual([m.baca.ruas,m.baca.miring,m.beres],[3,1,false])
  m.batal()
  assert.deepEqual([m.baca.ruas,m.baca.miring],[2,1])
  m.gerak(pindah('balok5','jembatan'),pindah('balok3','rak'))
  assert.deepEqual([m.baca.ruas,m.baca.miring,m.beres],[3,0,true])
})

test('E01 · lima lampu menyala, lalu satu balok dipinjam untuk kait',()=>{
  const {sambungan,kait}=coba.E01
  assert.equal(selesai(sambungan,pindah('balok4','rel'),pindah('balok5','rel')).baca.lampu,5)
  // Balok jembatan boleh berpindah ke rel selama tempatnya diisi balok lain.
  const m=main(sambungan)
  assert.equal(m.gerak(pindah('balok1','rel'),pindah('balok5','rel')).nada,'kurang')
  assert(!m.beres)
  m.gerak(pindah('balok4','jembatan'))
  assert.deepEqual([m.baca.lampu,m.beres],[5,true])
  for(const b of ['balok1','balok5']){
    const n=selesai(kait,pindah(b,'kait'))
    assert.deepEqual([n.total,n.baca.lampu,n.baca.kait],[5,4,1])
    n.batal()
    assert.deepEqual([n.baca.lampu,n.baca.kait,n.beres],[5,0,false])
  }
})

test('E02 · dari 6 menjadi 10 dengan 3+1, 2+2 atau 2+1+1',()=>{
  const soal=coba.E02.gerbong
  assert.equal(main(soal).baca.isi,6)
  for(const paket of [['paket1','paket4'],['paket2','paket3'],['paket3','paket4','paket5']]){
    const m=selesai(soal,...paket.map(p=>pindah(p,'gerbong')))
    assert.deepEqual([m.baca.isi,m.baca.gelap,m.baca.lebih,m.baca.roda],[10,0,0,1])
  }
})

test('E02 · paket berlebih menggantung dan baterai awal tidak pernah hilang',()=>{
  const m=main(coba.E02.gerbong)
  assert.equal(m.gerak(pindah('paket1','gerbong')).nada,'maju')
  assert.deepEqual([m.baca.isi,m.baca.gelap,m.baca.roda],[9,1,.9])
  assert.equal(m.gerak(pindah('paket2','gerbong')).nada,'lebih')
  assert.deepEqual([m.baca.isi,m.baca.lebih,m.beres],[11,1,false])
  assert.deepEqual(m.baca.deret.map(d=>[d.benda,d.mulai,d.lewat]),[['paket1',6,0],['paket2',9,1]])
  m.batal(2)
  assert.deepEqual([m.baca.isi,m.r.banyak('tetap'),m.r.banyak('rak')],[6,6,5])
  m.tolak(pindah('tetap1','rak'),/terpasang/)
  m.gerak(pindah('paket2','gerbong'),pindah('paket2','rak'),pindah('paket2','gerbong'),pindah('paket3','gerbong'))
  assert(m.beres)
})

test('E02 · dari 7 ke jalur 10 dengan 3 atau 2+1, digerakkan tuas',()=>{
  const soal=coba.E02.rel
  for(const paket of [['paket1'],['paket2','paket4']]){
    const m=main(soal)
    m.tolak(tekan('tuas'),/tidak bergerak/)
    m.gerak(...paket.map(p=>pindah(p,'mesin')))
    assert.deepEqual([m.baca.isi,m.baca.meja,m.beres],[10,7,false])
    m.gerak(tekan('tuas'))
    assert.deepEqual([m.baca.meja,m.beres],[10,true])
  }
  // Rel berhenti di 9, terlewat di 12, lalu masih bisa dibetulkan.
  const m=main(soal)
  assert.equal(m.gerak(pindah('paket2','mesin'),tekan('tuas')).nada,'kurang')
  assert.equal(m.baca.meja,9)
  assert.equal(m.gerak(pindah('paket1','mesin'),tekan('tuas')).nada,'lebih')
  assert.deepEqual([m.baca.meja,m.beres],[12,false])
  assert.equal(m.gerak(pindah('paket2','rak'),tekan('tuas')).nada,'pas')
  m.batal(5)
  assert.deepEqual([m.baca.meja,m.r.banyak('tetap')],[7,7])
})

test('E03 · dari 3 tambah 3, dengan pembagian gerak yang berbeda',()=>{
  const {tenda}=coba.E03,tambah=tekan('tambah'),kurang=tekan('kurang'),pintu=tekan('pintu')
  for(const cara of [
    [tambah,tambah,tambah],
    [tambah,tambah,tambah,tambah,kurang],
    [kurang,tambah,tambah,tambah,tambah],
    [pindah('lentera9','tenda'),tambah,pindah('lentera7','tenda')]
  ])assert.equal(selesai(tenda,...cara,pintu).baca.lentera,6)
})

test('E03 · pintu hanya terbuka saat tenda tegak dan lentera tidak bisa kurang dari nol',()=>{
  const m=main(coba.E03.tenda),tambah=tekan('tambah'),kurang=tekan('kurang'),pintu=tekan('pintu')
  m.gerak(tambah,tambah)
  assert.equal(m.baca.angkat,-1)
  m.tolak(pintu,/tertutup/)
  assert.equal(m.gerak(tambah).nada,'maju')
  assert(!m.beres)
  assert.equal(m.gerak(tambah).nada,'lebih')
  assert.equal(m.baca.angkat,1)
  m.tolak(pintu,/terlalu tinggi/)
  m.gerak(...Array(7).fill(kurang))
  assert.equal(m.baca.lentera,0)
  m.tolak(kurang,/Tidak ada lentera/)
  m.gerak(...Array(10).fill(tambah))
  assert.equal(m.baca.lentera,10)
  m.tolak(tambah,/Semua lentera/)
})

test('E03 · dari 6 ambil 2 supaya setiap gantungan mendapat satu lentera',()=>{
  const {pawai}=coba.E03,tanda=putar('tanda',1),dua=putar('banyak',2),jalan=tekan('jalan')
  for(const cara of [[tanda,dua,jalan],[dua,tanda,jalan]]){
    const m=selesai(pawai,...cara)
    assert.deepEqual([m.baca.datang,m.baca.kosong,m.baca.lebih],[4,0,0])
    assert.deepEqual(m.r.isi('jembatan'),deret('lentera',1,4))
    assert.deepEqual(deret('lentera',5,6).map(m.r.di),['gerbang','gerbang'])
  }
  // Setiap percobaan mulai lagi dari enam, juga sesudah hasil yang keliru.
  const m=main(pawai)
  assert.equal(m.gerak(jalan).nada,'lebih')
  assert.deepEqual([m.baca.datang,m.baca.lebih,m.beres],[7,3,false])
  m.tolak(jalan,/sudah sampai/)
  m.gerak(tanda)
  assert.deepEqual([m.r.banyak('tenda'),m.r.banyak('jembatan')],[6,0])
  assert.deepEqual(m.baca.siap,['lentera6'])
  m.gerak(jalan)
  assert.deepEqual([m.baca.datang,m.baca.lebih,m.beres],[5,1,false])
  assert.equal(m.gerak(putar('banyak',3),jalan).nada,'kurang')
  assert.deepEqual([m.baca.datang,m.baca.kosong,m.beres],[3,1,false])
  m.batal()
  assert.equal(m.r.banyak('tenda'),6)
  m.gerak(putar('banyak',4))
  assert.equal(m.baca.banyak,1)
  m.gerak(dua,jalan)
  assert(m.beres)
})

test('E03 · lentera yang mengangkat tenda juga yang ikut berpawai',()=>{
  const {tenda,pawai}=coba.E03,a=selesai(tenda,pindah('lentera9','tenda'),pindah('lentera7','tenda'),pindah('lentera10','tenda'),tekan('pintu'))
  const awal=pawai.awal(0),pindahan={tenda:'tenda',rak:'gerbang'},b={}
  for(const w of ['tenda','rak'])a.r.isi(w).forEach((id,i)=>{b[id]=[pindahan[w],i]})
  const rombongan=a.r.isi('tenda'),m=main(pawai,0,{...awal,b})
  m.gerak(tekan('jalan'))
  assert.deepEqual(m.r.isi('jembatan').slice(0,6),rombongan)
  m.gerak(putar('tanda',1))
  assert.deepEqual(m.r.isi('tenda'),rombongan)
  m.gerak(putar('banyak',2),tekan('jalan'))
  assert.deepEqual([m.beres,m.r.isi('jembatan')],[true,rombongan.slice(0,4)])
})

test('E04 · 8 dan 5 menjadi 10 dan 3, jumlahnya tetap 13',()=>{
  const {kunci}=coba.E04,m=main(kunci),lepas=()=>m.r.luar().filter(id=>m.r.benda(id).rupa==='sel').length
  assert.deepEqual([m.total,m.baca.isi],[13,[8,5]])
  m.tolak(kemas('tabung1'),/Belum ada 10/)
  m.tolak(pindah('sel1','kunci'),/menggelinding/)
  m.gerak(pindah('sel13','tabung1'))
  assert.equal(m.baca.kait,9)
  m.gerak(pindah('sel9','tabung1'))
  assert.deepEqual([m.baca.isi,m.beres],[[10,3],false])
  m.gerak(kemas('tabung1'))
  assert.deepEqual([m.baca.isi,m.baca.tertutup,lepas()],[[10,3],'tabung1',3])
  m.tolak(pindah('sel10','tabung1'),/tertutup rapat/)
  const isi=m.r.isi('x1')
  m.gerak(buka('x1'))
  assert.deepEqual([m.baca.isi,lepas()],[[10,3],13])
  assert.deepEqual(m.r.isi('tabung1').sort(),[...isi].sort())
  m.gerak(kemas('tabung1'),pindah('x2','kunci'))
  assert.deepEqual([m.beres,lepas(),m.baca.jumlah],[true,3,13])
  // Tabung kedua juga boleh diisi. Sisanya tetap tiga.
  const n=selesai(kunci,...deret('sel',1,5).map(id=>pindah(id,'tabung2')),kemas('tabung2'),pindah('x1','kunci'))
  assert.equal(n.r.banyak('tabung1'),3)
})

test('E04 · 14 menjadi satu tabung dan 4 baterai lepas',()=>{
  const {muatan}=coba.E04,lampu=(a,b)=>deret('sel',a,b).map(id=>pindah(id,'lampu'))
  for(const cara of [
    [kemas('dok'),pindah('x1','mesin'),...lampu(11,14)],
    [...lampu(1,4),kemas('dok'),pindah('x1','mesin')]
  ]){
    const m=selesai(muatan,...cara)
    assert.deepEqual([m.total,m.baca.tenaga,m.baca.mesin,m.baca.lampu],[14,14,true,4])
  }
  const m=main(muatan)
  m.gerak(kemas('dok'))
  assert.deepEqual([m.r.jumlah('dok'),m.baca.lepas],[14,4])
  m.gerak(buka('x1'))
  assert.deepEqual([m.r.jumlah('dok'),m.baca.lepas],[14,14])
  // Lima baterai di lampu membuat tabungnya tidak bisa penuh.
  assert.equal(m.gerak(...lampu(1,5)).nada,'lebih')
  m.tolak(kemas('dok'),/Belum ada 10/)
  m.gerak(pindah('sel5','dok'),kemas('dok'))
  m.tolak(pindah('x2','lampu'),/terlalu panjang/)
  m.gerak(pindah('x2','mesin'))
  assert(m.beres)
})

const cara12=[['lensa3','lensa4'],['lensa1','lensa2'],['lensa5']]
test('E05 · 8+6−2, 8+3+1 dan 8+4 sama-sama sampai di 12',()=>{
  const {cermin}=coba.E05,{r}=main(cermin)
  assert.deepEqual(cara12.map(c=>c.map(id=>r.benda(id).nilai)),[[6,-2],[3,1],[4]])
  for(const a of cara12)for(const b of cara12)if(a!==b){
    const m=selesai(cermin,...a.map(id=>pindah(id,'kuning')),...b.map(id=>pindah(id,'biru')))
    assert.deepEqual(m.baca.ujung,{kuning:12,biru:12})
  }
  const m=main(cermin)
  m.gerak(pindah('lensa3','kuning'))
  assert.equal(m.baca.selisih.kuning,2)
  m.gerak(pindah('lensa4','kuning'))
  assert.deepEqual(m.baca.jejak,{kuning:[8,14,12],biru:[8]})
  assert(!m.beres)
})

test('E05 · satu sinar yang tepat atau dua ujung yang sama belum tentu selesai',()=>{
  const m=main(coba.E05.cermin)
  assert.equal(m.gerak(pindah('lensa5','kuning')).nada,'maju')
  assert.deepEqual([m.baca.ujung,m.beres],[{kuning:12,biru:8},false])
  m.batal()
  m.gerak(pindah('lensa1','kuning'),pindah('lensa4','kuning'),pindah('lensa2','biru'))
  assert.deepEqual([m.baca.ujung,m.beres],[{kuning:9,biru:9},false])
  // Jalur kuning disimpan, jalur biru diganti. Lensa yang bertukar tempat tidak ada yang hilang.
  m.gerak(pindah('lensa3','biru'),pindah('lensa5','biru',m.r.slot('lensa2')))
  assert.deepEqual([m.baca.ujung,m.r.di('lensa2')],[{kuning:9,biru:18},'rak'])
  assert.equal(m.r.luar().length,5)
})

test('E05 · susunan Tera yang keliru dibetulkan menjadi 15',()=>{
  const {balkon}=coba.E05
  assert.deepEqual([main(balkon).baca.ujung,main(balkon).beres],[{kuning:17,biru:12},false])
  const a=selesai(balkon,pindah('lensa1','biru'),pindah('lensa2','kuning'))
  assert.deepEqual(a.r.isi('kuning').map(id=>a.r.benda(id).nilai).sort(),[1,6])
  const b=selesai(balkon,pindah('lensa3','biru'),pindah('lensa5','kuning',a.r.slot('lensa3')),pindah('lensa2','biru'))
  assert.deepEqual([b.baca.ujung,b.r.isi('biru').sort()],[{kuning:15,biru:15},['lensa2','lensa3']])
})

test('E06 · 2 puluhan dan 4 satuan mengangkat peti sampai rata',()=>{
  const {derek}=coba.E06,ke=(...ids)=>ids.map(id=>pindah(id,'keranjang'))
  const a=selesai(derek,...ke('kantong1','kantong2'),buka('kantong3'),...ke(...deret('keping',21,24)))
  assert.deepEqual([a.baca.isi,a.baca.kantong,a.baca.keping,a.baca.tinggi],[24,2,4,1])
  // Dari atas: tiga kantong terlalu berat, lalu satu dibuka dan enam keping diambil.
  const m=main(derek)
  assert.equal(m.gerak(...ke('kantong1','kantong2','kantong3')).nada,'lebih')
  assert.deepEqual([m.baca.isi,m.baca.tinggi>1,m.beres],[30,true,false])
  m.gerak(buka('kantong3'))
  assert.equal(m.baca.isi,30)
  m.gerak(...deret('keping',21,26).map(id=>pindah(id,'perahu')))
  assert.deepEqual([m.baca.isi,m.beres],[24,true])
})

test('E06 · kantong dibuka, dikemas, ditambah dan diambil tanpa kehilangan satu keping pun',()=>{
  const m=main(coba.E06.derek),isi=deret('keping',11,20)
  m.gerak(pindah('kantong2','keranjang'))
  assert.deepEqual(m.r.isi('kantong2'),isi)
  m.gerak(buka('kantong2'))
  assert.deepEqual([m.baca.isi,m.baca.kantong,m.baca.keping],[10,0,10])
  assert.deepEqual(m.r.isi('keranjang'),isi)
  m.gerak(pindah('keping15','perahu'))
  assert.equal(m.baca.isi,9)
  m.tolak(kemas('keranjang'),/Belum ada 10/)
  m.gerak(pindah('keping15','keranjang'),kemas('keranjang'))
  assert.deepEqual([m.baca.isi,m.baca.kantong,m.baca.keping],[10,1,0])
  assert.deepEqual(m.r.isi('x1').sort(),isi)
  m.batal(5)
  assert.deepEqual([m.baca.isi,m.r.isi('perahu')],[0,['kantong1','kantong2','kantong3']])
})

test('E06 · 3 puluhan dan 4 satuan menyalakan cahaya pertama',()=>{
  const {inti}=coba.E06,kila=tekan('kila'),dari=main(inti)
  assert.deepEqual([dari.baca.cincin,dari.baca.titik,dari.baca.kain,dari.r.banyak('peti')],[2,4,6,6])
  const isiKain=deret('keping',31,34),a=selesai(inti,...isiKain.map(id=>pindah(id,'kain')),kemas('kain'),pindah('x1','inti'),kila)
  assert.deepEqual([a.baca.cahaya,a.baca.cincin,a.baca.titik,a.baca.isi],[34,3,4,34])
  assert.deepEqual(a.r.isi('x1').sort(),[...deret('keping',25,30),...isiKain])

  // Dipanggil terlalu cepat, cahayanya berhenti di cincin yang gelap.
  const m=main(inti)
  assert.equal(m.gerak(kila).nada,'kurang')
  assert.deepEqual([m.baca.cahaya,m.beres],[20,false])
  m.tolak(kila,/tempat yang sama/)
  m.tolak(pindah('keping31','inti'),/sebesar kantong/)
  // Keping cekungan boleh dipinjam untuk kantong, asal kemudian diganti. Cahayanya turun selama anak bekerja.
  m.gerak(pindah('keping21','kain'))
  assert.equal(m.baca.cahaya,0)
  m.gerak(...deret('keping',31,33).map(id=>pindah(id,'kain')),kemas('kain'),pindah('x1','inti'),kila)
  assert.deepEqual([m.baca.cahaya,m.beres],[33,false])
  assert.equal(m.gerak(pindah('keping34','cekungan'),kila).nada,'pas')
  assert.equal(m.baca.cahaya,34)
})

test('percobaan yang terputus bisa disimpan lalu dilanjutkan',()=>{
  for(const {nama,soal} of babak)for(let varian=0;varian<soal.varian;varian++){
    const p=pemain(soal,{varian})
    p.lakukan(soal.mungkin(p.keadaan)[0])
    if(p.beres)continue
    const q=pemain(soal,JSON.parse(JSON.stringify({keadaan:p.keadaan,riwayat:p.riwayat})))
    while(!q.beres)assert(q.lakukan(soal.langkah(q.keadaan)).state,nama)
    while(q.riwayat.length)q.batal()
    assert.deepEqual(q.keadaan,soal.awal(varian),nama)
  }
})

// Anak TK belum membaca, jadi kalimat yang muncul saat bermain juga harus pendek dan selalu ada.
const kataTerlarang=/\b(ajaib|sakti|magis|sihir|mantra|ramalan|jimat|dewa|dewi|beruntung|hoki|neraka|azab|dosa|lagu|musik)\b/i
const kalimat=k=>typeof k==='string'&&k.trim()&&k.split(/\s+/).length<=12&&!kataTerlarang.test(k)
const angka=o=>typeof o==='number'?[o]:o&&typeof o==='object'?Object.values(o).flatMap(angka):[]
const batas={E01:5,E02:20,E03:10,E04:20,E05:20,E06:40}

for(const {id,nama,soal} of babak)test(`${nama} · semua keadaan punya jalan keluar dan angkanya paling besar ${batas[id]}`,()=>{
  for(let v=0;v<soal.varian;v++){
    const mula=soal.awal(v)
    assert(main(soal,v).total<=batas[id])
    const peta=telusuri(soal,v,{
      keadaan(s){
        const baca=soal.baca(s)
        assert.deepEqual(JSON.parse(JSON.stringify(baca)),baca,'angka tampilan harus lengkap')
        assert(angka(baca).every(n=>n<=batas[id]),`melewati ${batas[id]}: ${JSON.stringify(baca)}`)
        assert(angka([baca.lentera,baca.datang,baca.jejak]).every(n=>n>=0))
        const lama=JSON.stringify(s),bantuan=soal.petunjuk(s)
        assert(bantuan.length===3&&bantuan.every(kalimat),`petunjuk ${bantuan}`)
        assert.equal(JSON.stringify(s),lama,'petunjuk mengubah keadaan')
      },
      gerakan(s,a,h){
        if(!h.state)return assert(!h.tolak||kalimat(h.tolak),`penolakan "${h.tolak}"`)
        const umpan=soal.umpan(h.state,h.kejadian),beres=soal.beres(h.state)
        assert(kalimat(umpan?.kata),`umpan "${umpan?.kata}" sesudah ${JSON.stringify(a)}`)
        assert.equal(umpan.nada==='pas',beres,`nada ${umpan.nada} sesudah ${JSON.stringify(a)}`)
        // Satu gerakan pertama saja tidak pernah cukup, kecuali meminjam balok untuk kait.
        if(beres&&id!=='E01')assert.notDeepEqual(s,mula,JSON.stringify(a))
      }
    })
    assert([...peta.values()].some(soal.beres))
  }
})
