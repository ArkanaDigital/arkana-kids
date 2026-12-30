// #41 · Aksi panel yang tersedia di game, dengan perpindahan antarpos disimulasikan.
// Jalur sentuh, stik dan gerak kendaraan seutuhnya diperiksa di qa/final.mjs.
import assert from 'node:assert/strict'
import test from 'node:test'
import {awal,misi,mulai,tiba} from '../web/jalur/final-misi.mjs'
import {air,selesai,teras} from '../web/jalur/final-model.mjs'
import {lines} from '../web/jalur/dialog.mjs'

function panel(id,v,punya=false){
  const s=awal(id,v,punya),aksi=new Map(),dialog=[],info=[]
  const teks=n=>lines[id+'-'+String(n).padStart(2,'0')].text
  function bilang(...ns){
    for(const n of ns){
      assert.ok(teks(n))
      dialog.push(n)
    }
  }
  function btn(label,fn){aksi.set(label,fn);return ''}
  function go(scene,...ns){s.scene=scene;bilang(...ns)}
  function jalan(jenis,fase,target,...ns){s.jalan={jenis,fase,target};go('jalan',...ns)}
  const u={jalan,go,teks,bilang,info:t=>info.push(t),lab:'',fx:()=>{},btn,utama:btn,
    pilih:(label,list,current,set)=>btn(label,i=>{assert.ok(i>=0&&i<list.length);set(i)}),
    angka:(label,current,min,max,step,set)=>btn(label,i=>{assert.ok(i>=min&&i<=max&&(i-min)%step===0);set(i)})}
  function render(){
    aksi.clear()
    return misi(s,u).isi
  }
  function tekan(label,i){
    render()
    const key=typeof label==='string'?label:[...aksi.keys()].find(k=>label.test(k))
    assert.ok(aksi.has(key),s.scene+' • '+label+' tidak tersedia di '+[...aksi.keys()].join(', '))
    aksi.get(key)(i)
  }
  function sampai(jenis){
    assert.equal(s.scene,'jalan')
    assert.equal(s.jalan.jenis,jenis)
    tiba(s,u)
  }
  function tutup(){
    assert.equal(s.scene,'tutup')
    assert.ok(selesai(s))
    const simpan=JSON.parse(JSON.stringify(s))
    tekan('Lewati renungan')
    const lewat=structuredClone(s)
    Object.assign(s,simpan,{tanda:false,titipan:null})
    tekan('Buka Tanda')
    tekan('Lanjut')
    assert.deepEqual(s,lewat)
    assert.equal(s.scene,'akhir')
    assert.equal(s.tanda,true)
  }
  mulai(s,u)
  return {s,dialog,info,render,tekan,sampai,tutup}
}
for(const [v,cermin] of [[0,0],[1,1],[2,0]])test('F4 · varian '+v+' • dua sensor, pulih di 26 °C dan berlabuh pada 28 °C',()=>{
  const {s,tekan,dialog,sampai,render,tutup}=panel('F4',v)
  sampai('mulai')
  tekan('Baca sensor')
  assert.deepEqual(s.baca,[null,null])
  tekan('Arah lampu',1)
  const gelap=Number(v===1)
  tekan('Layar',gelap)
  tekan('Baca sensor')
  tekan('Pasang penanda')
  assert.equal(s.scene,'lampu')
  tekan('Layar',1-gelap)
  tekan('Baca sensor')
  assert.deepEqual(s.baca,gelap?[4,0]:[0,4])
  tekan('Pasang penanda')
  tekan('Nyalakan pemanas')
  assert.match(render(),/Belum adil/)
  assert.equal(dialog.at(-1),11)
  tekan('Berbintik',0)
  tekan('Nyalakan pemanas')
  tekan('Tutup peti asli',1)
  tekan('Pasang dan berangkat')
  s.awalTutup=s.tutup
  s.panaskan=teras(20,s.tutup,'PP',2)
  sampai('panas')
  assert.deepEqual(s.pondok,[20,23,26])
  tekan(/^Pendek/)
  s.panaskan.push(...teras(26,s.tutup,'PP',1).slice(1))
  assert.equal(s.panaskan.at(-1),29)
  s.scene='lewat'
  tekan('Kembali ke pondok')
  assert.deepEqual(s.panaskan,[20,23,26])
  tekan('Dinginkan sekali −2 °C')
  assert.match(render(),/Pendingin sudah dipakai/)
  tekan('Tutup',0)
  tekan(/^Pendek/)
  s.panaskan.push(...teras(s.panaskan.at(-1),s.tutup,'PP',2).slice(1))
  assert.deepEqual(s.panaskan,[20,23,26,24,26,28])
  sampai('pendek')
  tekan('Kunci suar')
  assert.equal(s.scene,'persegi')
  tekan('Lampu',0)
  tekan('Kunci suar')
  tekan(cermin?'Parkir di Utara':'Parkir di Timur')
  sampai('cermin')
  tekan('Lampu',cermin*2)
  tekan('Sudut cermin',45)
  tekan('Sekat',cermin)
  tekan('Uji pantulan')
  assert.equal(s.scene,'cermin')
  assert.equal(dialog.at(-1),24)
  tekan('Sekat',1-cermin)
  tekan('Uji pantulan')
  tekan('Kunci cermin')
  tekan('Panggil kapal')
  tutup()
})
const seimbang=[[1,1,2,2],[1,1,2,2],[1,2,2,2],[1,2,2,0]]
const bergilir=[[2,0,2,2],[2,0,2,0],[0,3,2,4],[0,3,2,0]]
const putus=[[1,1,1,2],[1,1,3,2],...seimbang.slice(2)]
for(const [v,baik,buruk] of [
  [0,seimbang,putus],[0,bergilir],[1,[[1,1,2,2],[1,1,2,2],[2,1,2,2],[2,1,2,0]],bergilir],
  [2,[[1,1,2,2],[1,1,2,2],[2,1,2,2],[1,2,2,0]]]
])test('F5 · varian '+v+' • perbaiki sambungan dan katup '+baik.join(' → '),()=>{
  const {s,tekan,dialog,sampai,render,tutup}=panel('F5',v,v===2)
  assert.ok(dialog.includes(s.punya?3:4)&&!dialog.includes(s.punya?4:3))
  sampai('mulai')
  tekan('Kunci bacaan')
  assert.equal(dialog.at(-1),6)
  tekan('Prisma',3)
  tekan('Kunci bacaan')
  tekan('Ikuti pipa')
  sampai('pipa')
  const retak=Number(v===1)
  tekan('Jepit dugaanmu',1-retak)
  tekan('Ukur satu menit')
  assert.deepEqual(s.riwayat.at(-1),{masuk:6,kembali:5,baki:1,buka:3})
  tekan('Pipa Garis',0)
  tekan('Ukur satu menit')
  assert.equal(s.riwayat.at(-1).baki,retak)
  tekan('Pipa Garis',1)
  tekan('Pasang gelang di',1-retak)
  tekan('Ukur satu menit')
  assert.equal(dialog.at(-1),16)
  tekan('Pasang gelang di',retak)
  tekan('Ukur satu menit')
  tekan('Ke rumah kaca')
  sampai('rumah')
  tekan('Jalankan simulasi')
  tekan('Tutup contoh',1)
  tekan('Jalankan simulasi')
  tekan('Dasar')
  tekan('Embun')
  tekan('Miringkan tutup')
  assert.equal(dialog.at(-1),21)
  tekan('Uap')
  tekan('Miringkan tutup')
  assert.match(render(),/19 \+ uap 1 = 20/)
  tekan('Berlayar ke pompa')
  sampai('mesin')
  tekan('Tutup sakelar dan uji')
  tekan('Jalur kembali',2)
  tekan('Tutup sakelar dan uji')
  assert.equal(dialog.at(-1),28)
  tekan('Jalur kembali',1)
  tekan('Tutup sakelar dan uji')
  if(v!==2){
    assert.deepEqual(s.motor.at(-1),{arus:true,roda:true,debit:false})
    tekan('Pindah kerikil ke baki')
    tekan('Tutup sakelar dan uji')
  }
  tekan('Alihkan ke pembagi')
  sampai('bagi')
  function alir(rencana){
    for(const [n,opsi] of rencana.entries()){
      if(n===2){
        const awal=air(v,s.putaran)
        assert.equal(awal.hujan,6)
        Object.assign(s,JSON.parse(JSON.stringify(s)))
        assert.deepEqual(air(v,s.putaran),awal)
      }
      for(const [i,label] of ['A · Bengkel','B · Kebun','H · Hilir','Pompa'].entries()){
        if(n!==3||i!==3)tekan(label,opsi[i])
      }
      tekan('Alirkan satu menit')
    }
    return air(v,s.putaran)
  }
  if(buruk){
    const hasil=alir(buruk)
    assert.equal(s.scene,'katup')
    assert.equal(hasil.beres,false)
    if(v===0)assert.deepEqual(hasil.hilir,[1,3,2,2])
    else{
      assert.equal(hasil.luap,2)
      assert.deepEqual(hasil.isi,[0,0,4,6])
    }
    tekan(/^↶ 1 ·/)
    assert.deepEqual(s.putaran,[])
    assert.deepEqual(s.perbandingan,buruk)
  }
  const baikAkhir=alir(baik)
  assert.deepEqual(baikAkhir.isi,[0,0,6,6])
  assert.deepEqual(baikAkhir.hilir,[2,2,2,2])
  assert.deepEqual(baikAkhir.catatan.map(x=>x.isi[0]),baik===bergilir?[10,6,5,0]:[10,8,5,0])
  tutup()
})

for(const [v,tepi,cara,sisa] of [[0,true,0,10],[0,true,1,6],[0,false,2,8],[1,false,2,6],[2,false,2,10]]){
  test('F6 · varian '+v+' • '+(tepi?'Tepi':'Luar')+', bantuan '+'ABC'[cara]+' menyisakan '+sisa,()=>{
    const {s,tekan,info,dialog,sampai,render,tutup}=panel('F6',v,v!==0)
    assert.equal(dialog.at(-1),s.punya?3:4)
    tekan('Kunci tiga takik')
    assert.equal(s.scene,'peta')
    tekan('Putar cap',2)
    tekan('Kunci tiga takik')
    sampai('mulai')
    function rem(){
      tekan('Gas sampai tanda')
      tekan('Rem sekarang')
    }
    rem()
    tekan('Permukaan',1)
    tekan('Peti',3)
    rem()
    assert.equal(dialog.at(-1),10)
    assert.match(render(),/0\/3/)
    tekan('Peti',0)
    rem()
    tekan(/^Permukaan · #/)
    tekan('Permukaan',0)
    tekan('Lintasan',1)
    rem()
    assert.match(render(),/3\/3/)
    tekan('Bawa ke peta')
    assert.equal(s.bukti,'pasir')
    if(v===2){
      tekan('Laju',0)
      tekan('Berangkat')
      assert.match(info.at(-1),/Indeks awal sudah 3/)
      assert.equal(s.scene,'rute')
      assert.equal(s.energi,42)
      tekan('Laju',1)
    }
    tekan('Pilih jalur',tepi?0:1)
    tekan('Berangkat')
    assert.equal(s.scene,'rute')
    assert.equal(dialog.at(-1),17)
    if(tepi)tekan('Laju',0)
    else tekan('Sela',9)
    tekan('Berangkat')
    // Simulasikan satu lintasan aman di gerbang Tepi tanpa menjalankan detak WebGL.
    if(tepi)s.indeks++
    sampai(tepi?'tepi':'luar')
    tekan('Periksa sinyal Bak')
    tekan('Buka lipatan peta')
    const energi=s.energi
    tekan('Pratinjau tanpa Bak')
    assert.equal(s.energi,energi)
    if(v===0&&!tepi){
      tekan('Cara bantuan',1)
      assert.match(render(),/sisa 2 unit/)
      tekan('Kembali ke Bak')
      assert.equal(dialog.at(-1),36)
      assert.equal(s.scene,'tolong')
      assert.equal(s.energi,26)
    }
    tekan('Cara bantuan',cara)
    assert.match(render(),new RegExp('sisa '+sisa+' unit'))
    tekan('Kembali ke Bak')
    assert.equal(s.energi,energi)
    sampai('jemput')
    const periksa=['Kunci muatan','Aktifkan modul','Uji tegangan'][cara]
    tekan(periksa)
    assert.equal(s.scene,'bantuan')
    if(cara===0){
      tekan('Pindah ke Lipat')
      tekan('Pindah ke Kait')
    }else if(cara===1)tekan('Putar modul',2)
    else{
      tekan('Pasang kabel')
      tekan('Laju tarik',1)
      tekan(periksa)
      assert.equal(dialog.at(-1),34)
      tekan('Laju tarik',0)
    }
    tekan(periksa)
    assert.equal(s.scene,'rem')
    tekan('Uji rem setelah bantuan')
    tekan('Lewati pelampung keluar')
    sampai('kembali')
    assert.equal(s.energi,sisa+6)
    tekan('Arahkan ke dok')
    sampai('dok')
    assert.equal(dialog.at(-1),s.punya?43:42)
    assert.match(render(),/● △ ■ · Tiga kendaraan, tiga peti/)
    assert.equal(s.energi,sisa)
    assert.equal(s.indeks,v+1+Number(tepi))
    tutup()
  })
}
