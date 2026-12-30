import assert from 'node:assert/strict'
import test from 'node:test'
import {bekal,openRecords} from '../web/jalur/progres.mjs'
import {panel} from '../web/jalur/lab-art.mjs'
import {lesson,measure,evaluate} from '../web/jalur/lab-model.mjs'
import {rem,rencana} from '../web/jalur/final-model.mjs'

// #41 · Nilai acuan terpisah dari daftar goals dan variants.
// Setiap angka dalam kunci merupakan indeks satu kontrol sesuai urutannya.
const contoh={
  'S0-F':{roll:{0:'Bola • tok!',1:'Kubus diam'},lightbox:{0:'tertutup',1:'terlihat'},ramp:{0:'kemudian',1:'lebih dulu'},slide:{0:'tertahan',1:'meluncur'}},
  'S0-B':{ribbon:{0:'4 cm',1:'7 cm'}},
  'S0-K':{damp:{0:'Kain basah',1:'masih di atas'},drop:{0:'masuk spons',1:'menggenang'}},
  'S0-E':{window:{0:'Pagi • terang',1:'Malam • gelap'}},
  'S1-F':{gutter:{'01':'melewati surat',11:'Menggenang',21:'Masuk cangkir','00':'Masuk cangkir'}},
  'S1-B':{plant:{0:'dalam tanah',1:'menyangga daun',2:'membuat makanan',3:'perkembangbiakan'}},
  'S1-K':{cover:{'00':'Kain basah • isi kering','01':'isi basah',10:'isi basah',21:'isi kering'}},
  'S1-E':{weather:{0:'07.00 • berawan',1:'12.00 • hujan',2:'16.00 • terang',3:'12.00 • terang'}},
  'S2-F':{roof:{'00':'3 petak','01':'1 petak',10:'2 petak',11:'1 petak'}},
  'S2-B':{seed:{'01':'0 dari 10',11:'8 dari 10'},leaves:{'00':'belum tersedia',10:'1 catatan',11:'3 catatan'}},
  'S2-K':{bend:{0:'Lentur • pulih • kedap',1:'Kaku • tetap • kedap',2:'melipat • rembes'},
    shelter:{'0000':'melendut','0100':'terlindung','0110':'Cahaya masuk',1001:'terkena hujan',1010:'terhalang',1011:'Cahaya masuk'}},
  'S2-E':{soil:{0:'Lolos 3 • tertinggal 1',1:'Lolos 1 • tertinggal 3'},share:{2:'A mendapat 2 • baki B mendapat 2'}},
  'S3-F':{magnet:{'00':'Terangkat','01':'Tetap di baki',10:'Tetap di baki'},pole:{0:'Tolak',1:'Tarik'}},
  'S3-B':{life:{0:'baterai',1:'riwayat hilang',2:'batuan'}},
  'S3-K':{sort:{0:'Baja • terangkat',1:'Aluminium • tertinggal',2:'Batu • tertinggal'}},
  'S3-E':{rock:{'00':'4 mL','01':'8 mL',10:'1 mL',11:'2 mL'}},
  'S4-F':{beam:{'0000':'tertahan','0100':'layar terang','0110':'melewati tepi','0101':'sensor aktif','0102':'menjauhi'},
    lux:{0:'6 petak terang',1:'6 petak terang'},heat:{'000':'naik 4 °C',100:'naik 2 °C','010':'naik 2 °C',110:'naik 1 °C'}},
  'S4-B':{supply:{0:'air dan mineral',1:'sebagian besar zat gizi'}},
  'S4-K':{scale:{'00':'140 g',10:'160 g','01':'100 g • 100 mL • tinggi 5 cm',11:'100 g • 100 mL • tinggi 2 cm'},air:{0:'10 mL',1:'60 mL'}},
  'S4-E':{shadow:{0:'4 petak ke kanan',1:'1 petak ke kanan',2:'3 petak ke kiri'}},
  'S5-F':{pump:{'0011':'nol • diam',1011:'berputar • 0 L',1101:'nol • diam',1111:'berputar • 1 L / 10 detik'}},
  'S5-B':{body:{0:'18 • 76',1:'32 • 126',2:'19 • 80'}},
  'S5-K':{water:{0:'70 mL di dasar • 20 mL di gelas • 10 mL',1:'70 mL di dasar • 25 mL di gelas • 5 mL'},
    filter:{0:'Pasir kasar tertahan',1:'Garam terlarut lolos'}},
  'S5-E':{orbit:{0:'B gelap',1:'B fajar',2:'B terang',3:'B senja'}},
  'S6-F':{brake:{'0000':'0,5 m',1000:'2 m',1100:'4 m',1010:'4 m',1110:'4 m',1101:'8 m'},spring:{0:'2 N',1:'4 N'}},
  'S6-B':{starch:{'00':'Pati tidak terdeteksi',10:'Pati terdeteksi',11:'belum tersedia'}},
  'S6-K':{rust:{'00':'0 dari 6',10:'4 dari 6',11:'0 dari 6'}},
  'S6-E':{slope:{'00':'1 g',10:'3 g',11:'6 g'},route:{'00':'1 → 2 • sisa 10',10:'1 → tetap • sisa 8','01':'3 → 4',11:'3 → tetap • sisa 8'}}
}
for(const [id,alat] of Object.entries(contoh))test(id+' • nilai acuan setiap alat',()=>{
  const tools=new Set(lesson(id).filter(t=>t.tool).map(t=>t.tool))
  assert.deepEqual(new Set(Object.keys(alat)),tools)
  for(const [tool,hasil] of Object.entries(alat)){
    for(const [kode,teks] of Object.entries(hasil)){
      const x=[...kode].map(Number)
      assert.equal(x.length,lesson(id).find(t=>t.tool===tool).knobs.length)
      assert.ok(measure(tool,x).includes(teks),tool+' '+kode+' → '+teks)
    }
  }
})
test('S0-F • lintasan sama panjang, papan curam mencapai bel dahulu',()=>{
  const waktu=[0,1].map(a=>{
    const svg=panel('ramp',[a],true)
    const [,x,y,t]=svg.match(/--lab-x:([\d.]+)px;--lab-y:([\d.]+)px;--lab-t:([\d.]+)s/)
    assert.ok(Math.abs(Math.hypot(+x,+y)-150)<1e-7)
    return Number(t)
  })
  assert.ok(waktu[0]>waktu[1])
})
test('S3-F • uji tak lengkap harus diulang, hasil gagal angkat tetap dicatat',()=>{
  const t=lesson('S3-F').find(t=>t.tool==='magnet')
  const baja=[[0,0],[0,1],[0,0],[0,1],[0,0],[0,1]]
  assert.equal(evaluate(t,[[1,0],...baja.slice(1)]),false)
  assert.equal(evaluate(t,[[1,0],...baja]),true)
  const angkat=jarak=>baja.filter(x=>x[1]===jarak&&measure('magnet',x)==='Terangkat').length
  assert.deepEqual([angkat(0),angkat(1)],[3,0])
})
test('S6-F dan S6-E • perbandingan dengan model konvoi',()=>{
  for(const laju of [2,4])for(const peti of [0,3])for(const pasir of [0,1])for(const turun of [0,1]){
    const hasil=rem({laju,peti,pasir,turun})
    assert.equal(measure('brake',[laju===4,peti>0,pasir,turun]),String(hasil.jarak).replace('.',',')+' m sejak rem aktif')
  }
  const opsi={alur:false,peti:[0,0,3]}
  for(const tepi of [true,false]){
    const {akhir}=rencana(0,{...opsi,tepi,laju:tepi?2:4})
    for(const indeks of [0,1])assert.ok(measure('route',[Number(!tepi),indeks]).endsWith(akhir[tepi?0:2]+' energi'))
  }
})
test('Asal alat mengikuti satu perjalanan dan tetap sesudah simpan, lanjut dan ulang',()=>{
  const db=openRecords(null)
  for(const id of ['S0-F','T6','F4'])assert.equal(bekal(id,{},db.done),undefined)
  for(const [id,asal] of [['S6-F','F5'],['F6','F5'],['S5-K','F4'],['F5','F4']]){
    const lama={punya:false}
    db.save(id,lama)
    db.save(asal,{titipan:true},true)
    assert.equal(bekal(id,db.get(id).state,db.done).punya,false)
    db.save(id,lama,true)
    db.save(id,{},false,true)
    assert.equal(bekal(id,db.get(id).state,db.done).punya,true)
    assert.equal(bekal(id,db.load(id),db.done).punya,false)
  }
})
