import {test} from 'node:test'
import assert from 'node:assert/strict'
import {air,aliran,embun,pompa,saranAir,cahaya,rem,rencana,pasangan,suhu,teras,selesai} from '../web/jalur/final-model.mjs'
import {analog,maju} from '../web/jalur/final-kendali.mjs'
import {awal,misi,pembatas} from '../web/jalur/final-misi.mjs'

test('F6 · menekan ulang pilihan depan tidak menggandakan peti, pos uji mengembalikan kemudi',()=>{
  const s={...awal('F6',0,false),scene:'rute',bukti:'peti',laju:2}
  // Gunakan aksi yang benar-benar ditawarkan panel, tanpa DOM dan GPU.
  const tekan=(nama,i)=>{
    const aksi={}
    const btn=(label,fn)=>{aksi[label]=fn;return ''}
    misi(s,{pilih:(label,daftar,aktif,fn)=>btn(label,fn),btn,utama:btn,angka:()=>'',
      jalan:()=>s.scene='jalan',go:n=>s.scene=n})
    aksi[nama](i)
  }
  tekan('Peti ke depan',1)
  tekan('Di depan',0)
  tekan('Peti ke depan',1)
  assert.deepEqual(s.peti,[1,0,2])
  tekan('Di depan',1)
  tekan('Di depan',1)
  assert.deepEqual(s.peti,[0,1,2])
  tekan('Peti ke depan',0)
  assert.deepEqual(s.peti,[0,0,3])
  tekan('Berangkat')
  s.scene='tolong'
  s.depan=0
  tekan('Ubah rute dari pos uji')
  assert.equal(s.depan,1)
  assert.deepEqual(s.peti,[0,0,3])
})

test('F6 · menaikkan pembatas setelah berangkat tetap memerlukan sela yang cukup',()=>{
  const s={...awal('F6',0,false),laju:2}
  const suara=[]
  const atur=i=>pembatas(s,{pilih:(nama,daftar,aktif,set)=>set(i),bilang:n=>suara.push(n)})
  atur(1)
  assert.equal(s.laju,2)
  assert.deepEqual(suara,[17])
  s.sela=5
  atur(1)
  assert.equal(s.laju,4)
  atur(0)
  assert.equal(s.laju,2)
  assert.deepEqual(suara,[17])
})

test('F4 · jarak uji, paparan terjauh dan pendingin di pondok',()=>{
  assert.deepEqual([suhu(0),suhu(1)],[ [20,22,24],[20,23,26] ])
  assert.equal(suhu(1,1)[2],suhu(0,0)[2])
  assert.deepEqual(teras(20,0,'PPPP',4),[20,22,24,26,28])
  assert.deepEqual(teras(20,1,'PPTPTP',6),[20,23,26,24,27,25,28])
  assert.deepEqual(teras(26,1,'PP',.5),[26,27.5])
  assert.ok(teras(26,1,'PP',.7).at(-1)>28)
  assert.deepEqual(teras(26-2,0,'PP',2),[24,26,28])
  assert.deepEqual(teras(20,0,'TT',2),[20,20,20])
})
test('F4 · satu pantulan, dua jalur, tumbukan terdekat dan syarat kapal',()=>{
  assert.equal(cahaya(0,null,45,0).benda,'persegi')
  assert.equal(cahaya(45,null,45,0).benda,'kubah')
  for(const i of [0,1]){
    const arah=i*90
    assert.equal(cahaya(arah,i,45,i).benda,'sekat')
    assert.equal(cahaya(arah,i,35,1-i).benda,'luput')
    const hasil=cahaya(arah,i,45,1-i)
    assert.equal(hasil.benda,'segitiga')
    assert.equal(hasil.jejak.length,3)
  }
  const s={id:'F4',panaskan:[28],suar:true,kapal:true,terima:true,kunci:true}
  assert.ok(selesai(s))
  assert.ok(!selesai({...s,kapal:false})&&!selesai({...s,panaskan:[28.01]}))
})
test('F5 · cabang bocor, penutup dingin dan roda tanpa debit',()=>{
  for(let v=0;v<3;v++){
    assert.equal(aliran(v,0).baki,0)
    assert.equal(aliran(v,3).kembali,5)
    assert.equal(aliran(v,3,v===1?1:0).kembali,6)
    assert.equal(aliran(v,1).baki+aliran(v,2).baki,1)
  }
  for(const dingin of [false,true])assert.equal(embun(dingin).reduce((a,b)=>a+b,0),20)
  assert.equal(pompa(2,false).arus,false)
  assert.deepEqual(pompa(1,true),{arus:true,roda:true,debit:false})
  assert.equal(pompa(1,false).debit,true)
})
const seimbang=[[1,1,2,2],[1,1,2,2],[1,2,2,2],[1,2,2,0]]
const bergilir=[[2,0,2,2],[2,0,2,0],[0,3,2,4],[0,3,2,0]]
test('F5 · hujan hanya sekali, debit setiap menit dan dua strategi',()=>{
  const v0=air(0,seimbang)
  assert.deepEqual(v0.catatan.map(x=>x.isi[0]),[10,8,5,0])
  assert.ok(v0.beres&&air(0,bergilir).beres)
  const salah=air(1,bergilir)
  assert.deepEqual(salah.isi,[0,0,4,6])
  assert.equal(salah.luap,2)
  assert.equal(salah.beres,false)
  const putus=air(0,[[1,1,1,2],[1,1,3,2],...seimbang.slice(-2)])
  assert.deepEqual(putus.hilir,[1,3,2,2])
  assert.equal(putus.beres,false)
  const menit3=seimbang.slice(0,2)
  assert.equal(air(0,menit3).hujan,6)
  assert.deepEqual(air(0,menit3),air(0,structuredClone(menit3)))
  assert.equal(saranAir(0,[[1,1,1,2]]).n,0)
})
test('F5 · neraca setiap langkah dan petunjuk pada ketiga varian',()=>{
  for(let v=0;v<3;v++){
    const plan=[]
    for(let i=0;i<4;i++){
      const {n,opsi}=saranAir(v,plan)
      assert.equal(n,i)
      plan.push(opsi)
      for(let a=0;a<4;a++)for(let h=0;h<4;h++){
        const p=air(v,[...plan.slice(0,i),[a,3,h,4]])
        assert.equal([...p.isi,...p.hilir,p.luap].reduce((a,b)=>a+b,0),14+p.hujan)
        assert.ok(p.isi.every((n,j)=>n>=0&&n<=[12,4,6,6][j]))
      }
    }
    assert.ok(air(v,plan).beres)
  }
})
test('F6 · batas ban dan gaya rem, jalan menurun dan kabel',()=>{
  assert.equal(rem({}).jarak,2)
  assert.equal(rem({pasir:true}).jarak,4)
  assert.equal(rem({peti:3}).jarak,4)
  assert.equal(rem({peti:3,pasir:true}).jarak,4)
  assert.equal(rem({peti:3,turun:true}).jarak,8)
  assert.equal(rem({peti:3,tali:true,laju:2}).jarak,.75)
  assert.throws(()=>rem({tali:true,laju:4}),RangeError)
  const awal={peti:0,laju:4,alur:false,pasir:0,turun:0}
  assert.deepEqual(pasangan([awal,{...awal,pasir:1,laju:2}]),{})
  assert.deepEqual(pasangan([awal,{...awal,pasir:1},{...awal,peti:3},{...awal,turun:1}]),{pasir:[0,1],peti:[0,2],turun:[0,3]})
})
test('F6 · sela terpanjang, habitat, energi dan biaya pratinjau nol',()=>{
  const luar={tepi:false,alur:false,peti:[0,0,3],laju:4}
  const tepi={...luar,tepi:true,laju:2}
  assert.equal(rencana(0,luar).sela,9)
  assert.deepEqual(rencana(0,luar).akhir,[6,2,8])
  assert.equal(rencana(0,tepi).sela,2)
  assert.deepEqual(rencana(0,tepi).akhir,[10,6,12])
  assert.equal(rencana(0,{...tepi,laju:4}).indeks,4)
  assert.equal(rencana(2,tepi).indeks,4)
  assert.equal(rencana(2,luar).akhir[2],10)
  assert.deepEqual(luar.peti,[0,0,3])
  const s={id:'F6',bersama:true,dok:true,peti:[1,1,1],energi:4,indeks:3,bukti:'pasir',ulangRem:{}}
  assert.ok(selesai(s))
  for(const beda of [{peti:[2,1,1]},{energi:3},{indeks:4},{ulangRem:null},{dok:false}])assert.ok(!selesai({...s,...beda}))
})
test('Kendali · diagonal, rem, mundur dan dua gerbang wajib',()=>{
  assert.deepEqual(analog(.07,-.03),[0,-0])
  assert.ok(Math.abs(Math.hypot(...analog(1,1))-1)<1e-12)
  const j={p:0,lajur:0,speed:0,terjauh:0,gerbang:0}
  function langkah(n,opsi){
    for(let i=0;i<n;i++)maju(j,{gas:0,belok:0,...opsi},1/60,5)
  }
  langkah(300,{gas:1,belok:1})
  assert.equal(j.gerbang,0)
  langkah(110,{otomatis:true})
  assert.equal(j.gerbang,1)
  langkah(40,{rem:true})
  assert.equal(j.speed,0)
  const batas=j.terjauh
  langkah(40,{gas:-1})
  assert.ok(j.p<batas)
  assert.equal(j.terjauh,batas)
  langkah(300,{otomatis:true})
  assert.equal(j.p,1)
  assert.equal(j.gerbang,2)
  assert.equal(j.speed,0)
})
