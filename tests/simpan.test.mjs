import test from 'node:test'
import assert from 'node:assert/strict'
import {bukaSimpanan,namaSimpanan} from '../web/petualangan/simpan.mjs'
import {pemain,wadah} from '../web/petualangan/logika.mjs'

// Penyimpanan browser tiruan. Setiap tab punya jendela sendiri, dan tulisan satu tab memberi tahu tab lain.
function browser(){
  const isi=new Map(),tab=[]
  let tulis=0,penuh=false
  const buka=opsi=>{
    const jendela=new EventTarget()
    const storage={
      getItem:k=>isi.get(k)??null,
      setItem(k,v){
        if(penuh)throw new DOMException('penuh','QuotaExceededError')
        tulis++
        isi.set(k,String(v))
        for(const lain of tab)if(lain!==jendela)lain.dispatchEvent(Object.assign(new Event('storage'),{key:k,newValue:v}))
      }
    }
    tab.push(jendela)
    return Object.assign(bukaSimpanan(storage,{jendela,...opsi}),{jendela})
  }
  return {isi,buka,get tulis(){return tulis},set penuh(x){penuh=x},get data(){return JSON.parse(isi.get(namaSimpanan)??'null')}}
}
const tutup=s=>s.jendela.dispatchEvent(new Event('pagehide'))
const titik=(langkah,lain={})=>({langkah,varian:0,keadaan:{},tempat:'gudang',...lain})

test('perjalanan bertahan sesudah halaman ditutup dan dibuka lagi',()=>{
  const b=browser(),a=b.buka()
  assert.equal(a.episode('E01'),null)
  assert.equal(a.terakhir(),null)
  assert.equal(b.tulis,0,'membuka saja tidak menulis apa pun')
  a.buka('E01')
  assert.deepEqual(a.episode('E01'),{dibuka:true,tamat:false,kali:0,titik:null})
  assert.deepEqual(a.terakhir(),{id:'E01',tempat:null})
  a.catat('E01',titik(2,{varian:1,keadaan:{rak:{v:1,n:0,b:{x:['meja',0]},a:{},k:{}}},riwayat:[{v:1}]}))
  a.temukan('E01')
  a.aturPilihan('gerakTenang',true)
  tutup(a)
  const c=b.buka()
  assert.deepEqual(c.episode('E01'),{dibuka:true,tamat:false,kali:0,
    titik:{langkah:2,varian:1,tempat:'gudang',keadaan:{rak:{v:1,n:0,b:{x:['meja',0]},a:{},k:{}}},riwayat:[{v:1}]}})
  assert.deepEqual([c.terakhir(),c.daftarTanda(),c.tandaDitemukan('E01'),c.tandaDitemukan('E02')],[{id:'E01',tempat:'gudang'},['E01'],true,false])
  assert.equal(c.pilihan('gerakTenang',false),true)
  assert.deepEqual(Object.keys(b.data).sort(),['episode','pilihan','tanda','terakhir','versi'])
  assert.equal(b.data.versi,1)
})

test('dialog terakhir bertahan saat keluar, juga pada kalimat pembuka dan penutup',()=>{
  const b=browser(),s=b.buka()
  for(const bagian of ['','buka','tutup']){
    const dialog={bagian,n:1}
    s.catat('E07',titik(bagian?2:0,{dialog}))
    dialog.n=3
    tutup(s)
    assert.deepEqual(b.buka().episode('E07').titik.dialog,{bagian,n:1})
  }
  s.catat('E07',titik(2,{dialog:{bagian:'hilang',n:1}}))
  assert.equal(s.episode('E07').titik.dialog,undefined)
})

test('tamat menghitung sekali, ulang hanya menghapus titik simpan',()=>{
  const b=browser(),s=b.buka()
  s.buka('E03')
  s.catat('E03',titik(4))
  s.tamat('E03')
  s.tamat('E03')
  assert.deepEqual(s.episode('E03'),{dibuka:true,tamat:true,kali:1,titik:null})
  s.catat('E03',titik(1))
  s.ulang('E03')
  s.ulang('E03')
  s.ulang('E04')
  assert.deepEqual(s.episode('E03'),{dibuka:true,tamat:true,kali:1,titik:null})
  assert.equal(s.episode('E04'),null)
  s.catat('E03',titik(1))
  s.tamat('E03')
  assert.equal(b.buka().episode('E03').kali,2)
  assert.deepEqual(s.terakhir(),{id:'E03',tempat:'gudang'},'Kila tetap berdiri di tempat terakhir')
})

test('mencatat setiap gerakan tetap ringan: satu tulisan untuk satu rentetan',t=>{
  t.mock.timers.enable({apis:['setTimeout']})
  const b=browser(),s=b.buka()
  s.buka('E05')
  const awal=b.tulis
  for(let i=0;i<50;i++)s.catat('E05',titik(i))
  assert.equal(b.tulis,awal)
  assert.equal(s.episode('E05').titik.langkah,49,'yang terbaru langsung terbaca')
  t.mock.timers.tick(400)
  assert.equal(b.tulis,awal+1)
  assert.equal(b.data.episode.E05.titik.langkah,49)
  t.mock.timers.tick(5000)
  assert.equal(b.tulis,awal+1)
  s.catat('E05',titik(50))
  tutup(s)
  assert.equal(b.data.episode.E05.titik.langkah,50,'halaman ditutup sebelum jedanya habis')
  tutup(s)
  assert.equal(b.tulis,awal+2)
})

test('titik simpan adalah potret, tidak ikut berubah bersama permainan',()=>{
  const s=browser().buka(),riwayat=[{v:0}],keadaan={a:{v:0}}
  s.catat('E02',titik(1,{riwayat,keadaan}))
  riwayat.push({v:1})
  keadaan.b={v:2}
  assert.deepEqual(s.episode('E02').titik,titik(1,{riwayat:[{v:0}],keadaan:{a:{v:0}}}))
  s.episode('E02').titik.keadaan.a.v=9
  assert.equal(s.episode('E02').titik.keadaan.a.v,0,'pemanggil mendapat salinan')
})

test('permainan sungguhan bisa dilanjutkan, dibatalkan dan diulang sesudah dibuka lagi',()=>{
  const soal=wadah({
    benda:{a:{rupa:'balok'},b:{rupa:'balok'}},wadah:{rak:{muat:2},meja:{}},letak:{meja:['a','b']},
    beres:r=>r.banyak('rak')===2,langkah:()=>null,petunjuk:()=>['','','']
  })
  const b=browser(),s=b.buka(),main=pemain(soal)
  const simpan=()=>s.catat('E01',titik(1,{keadaan:{rak:main.keadaan},riwayat:main.riwayat}))
  for(let i=0;i<40;i++){
    main.lakukan({jenis:'pindah',benda:'a',ke:i%2?'meja':'rak'})
    simpan()
  }
  main.lakukan({jenis:'pindah',benda:'b',ke:'rak'})
  simpan()
  tutup(s)
  const {titik:t}=b.buka().episode('E01')
  assert.equal(t.riwayat.length,20,'riwayat panjang diringkas')
  const lagi=pemain(soal,{keadaan:t.keadaan.rak,riwayat:t.riwayat})
  assert.deepEqual(lagi.keadaan,main.keadaan)
  assert.deepEqual(lagi.batal().state,main.batal().state)
  assert.deepEqual(lagi.ulang().state,soal.awal(),'Ulang kembali ke susunan awal, bukan ke tengah jalan')
})

test('dua tab saling melengkapi, dan titik simpan yang lebih baru menang',t=>{
  t.mock.timers.enable({apis:['Date'],now:1e12})
  const b=browser(),x=b.buka(),y=b.buka()
  x.buka('E01');x.tamat('E01')
  y.buka('E07')
  x.temukan('E01');y.temukan('E07')
  for(const s of [x,y,b.buka()]){
    assert.deepEqual([s.episode('E01').tamat,s.episode('E07').dibuka],[true,true])
    assert.deepEqual(s.daftarTanda().sort(),['E01','E07'])
  }
  x.catat('E07',titik(1))
  t.mock.timers.setTime(1e12+1)
  y.catat('E07',titik(5))
  // Urutan menulisnya terbalik. Yang dihitung tetap kapan gerakannya terjadi.
  tutup(y);tutup(x)
  for(const s of [x,y,b.buka()])assert.equal(s.episode('E07').titik.langkah,5)
  x.catat('E07',titik(2));tutup(x)
  assert.equal(y.episode('E07').titik.langkah,2)
  // Memulai lagi di satu tab tidak dihidupkan kembali oleh titik lama di tab lain.
  y.ulang('E07')
  x.temukan('E02')
  for(const s of [x,y,b.buka()])assert.equal(s.episode('E07').titik,null)
})

test('tab yang tertinggal tidak menghapus fakta dari tab lain',()=>{
  // Tanpa kabar storage: tab yang tidur baru melihat isi terbaru saat ia menulis.
  const isi=new Map(),storage={getItem:k=>isi.get(k)??null,setItem:(k,v)=>{isi.set(k,v)}}
  const x=bukaSimpanan(storage,{jendela:{}}),y=bukaSimpanan(storage,{jendela:{}})
  x.buka('E01');x.tamat('E01');x.temukan('E01');x.aturKunci(true)
  assert.equal(y.episode('E01'),null)
  y.buka('E19')
  assert.deepEqual([y.episode('E01').tamat,y.kunci,y.daftarTanda()],[true,true,['E01']])
  const z=bukaSimpanan(storage,{jendela:{}})
  assert.deepEqual([z.episode('E01').tamat,z.episode('E19')!==null,z.kunci],[true,true,true])
})

test('jam perangkat yang mundur tidak menghidupkan titik lama',t=>{
  t.mock.timers.enable({apis:['Date'],now:2e12})
  const b=browser(),s=b.buka()
  s.catat('E08',titik(3))
  tutup(s)
  t.mock.timers.setTime(1e12)
  const lagi=b.buka()
  lagi.catat('E08',titik(4))
  tutup(lagi)
  assert.equal(b.buka().episode('E08').titik.langkah,4)
  assert.equal(s.episode('E08').titik.langkah,4)
})

test('tanpa penyimpanan permainan tetap jalan dan kabarnya hanya sekali',()=>{
  const tolak=()=>{throw new DOMException('diblokir','SecurityError')}
  const macam={
    'tidak ada':null,'tidak terdefinisi':undefined,
    'diblokir':{getItem:tolak,setItem:tolak},
    'hanya bisa dibaca':{getItem:()=>null,setItem:tolak}
  }
  for(const [nama,storage] of Object.entries(macam)){
    let kabar=0
    const jendela=new EventTarget(),s=bukaSimpanan(storage,{jendela,gagal:()=>kabar++})
    assert.equal(kabar,0,nama)
    s.buka('E01');s.catat('E01',titik(2))
    jendela.dispatchEvent(new Event('pagehide'))
    s.temukan('E01');s.aturPilihan('x',1);s.aturKunci(true);s.tamat('E01')
    assert.equal(kabar,1,nama)
    assert.deepEqual([s.episode('E01').tamat,s.tandaDitemukan('E01'),s.pilihan('x',0),s.kunci],[true,true,1,true],nama)
  }
})

test('penyimpanan penuh lalu lega lagi: tidak ada yang hilang',()=>{
  const b=browser()
  let kabar=0
  const s=b.buka({gagal:()=>kabar++})
  s.buka('E01')
  b.penuh=true
  s.tamat('E01');s.catat('E02',titik(1));tutup(s);s.temukan('E01')
  assert.equal(kabar,1)
  assert.equal(b.data.episode.E01.tamat,false)
  b.penuh=false
  s.temukan('E02')
  const lagi=b.buka()
  assert.deepEqual([lagi.episode('E01').tamat,lagi.episode('E02').titik.langkah,lagi.daftarTanda()],[true,1,['E01','E02']])
})

test('isi yang rusak dicadangkan sekali, lalu mulai bersih',()=>{
  for(const rusak of ['{"versi":1,"epis','null','[]','"teks"','12','{}','{"versi":"satu"}','{"versi":0}','']){
    const b=browser()
    b.isi.set(namaSimpanan,rusak)
    const s=b.buka()
    assert.equal(b.isi.get(namaSimpanan+'.rusak'),rusak)
    assert.equal(s.episode('E01'),null)
    s.buka('E01')
    assert.equal(b.data.episode.E01.dibuka,true)
    // Kerusakan berikutnya tidak menimpa cadangan pertama.
    b.isi.set(namaSimpanan,'rusak lagi')
    assert.equal(b.buka().episode('E01'),null)
    assert.equal(b.isi.get(namaSimpanan+'.rusak'),rusak)
  }
})

test('bagian yang rusak dibuang tanpa mengorbankan sisanya',()=>{
  const b=browser()
  b.isi.set(namaSimpanan,JSON.stringify({versi:1,
    episode:{
      E01:{dibuka:true,tamat:'ya',kali:-3,titik:{langkah:'dua'},pada:'kemarin'},
      E02:{tamat:true,kali:1.5,titik:{langkah:1,varian:'x',keadaan:[],riwayat:'panjang',tempat:7}},
      E03:null,E04:[],bukan:{dibuka:true},__proto__x:{}
    },
    tanda:['E01','E01',3,null],pilihan:{suara:{nilai:'pelan',pada:1},aneh:5},terakhir:{id:4}}))
  const s=b.buka()
  assert.deepEqual(s.episode('E01'),{dibuka:true,tamat:false,kali:0,titik:null})
  assert.deepEqual(s.episode('E02'),{dibuka:false,tamat:true,kali:0,titik:{langkah:1,varian:0,keadaan:{},tempat:null}})
  assert.deepEqual([s.episode('E03'),s.episode('E04'),s.episode('bukan'),s.terakhir(),s.daftarTanda()],[null,null,null,null,['E01']])
  assert.deepEqual([s.pilihan('suara','biasa'),s.pilihan('aneh',1),s.pilihan('suara',false)],['pelan',1,false])
  // Tanpa bawaan tidak ada jenis yang diharapkan, jadi pilihan yang tersimpan tetap terbaca.
  assert.deepEqual([s.pilihan('suara',null),s.pilihan('suara'),s.pilihan('mutu',null),s.pilihan('mutu')],['pelan','pelan',null,undefined])
  for(const salah of [null,{},[],'x',{langkah:-1},{langkah:1.5}])s.catat('E05',salah)
  assert.equal(s.episode('E05'),null)
})

test('versi yang lebih baru hanya dibaca dan tidak pernah ditimpa',()=>{
  const b=browser(),isi=JSON.stringify({versi:2,baru:{x:1},episode:{E01:{dibuka:true,tamat:true,kali:2}},tanda:['E01']})
  b.isi.set(namaSimpanan,isi)
  let kabar=0
  const s=b.buka({gagal:()=>kabar++})
  assert.equal(kabar,0)
  assert.equal(s.episode('E01').tamat,true)
  s.buka('E02');s.catat('E02',titik(1));tutup(s);s.temukan('E02');s.aturKunci(true)
  assert.equal(b.isi.get(namaSimpanan),isi)
  assert.equal(b.isi.has(namaSimpanan+'.rusak'),false)
  assert.deepEqual([kabar,s.episode('E02').titik.langkah,s.kunci],[1,1,true])
  // Tab lain memperbarui aplikasinya di tengah permainan.
  const c=browser(),lama=c.buka()
  lama.buka('E01')
  c.isi.set(namaSimpanan,isi)
  lama.tamat('E01')
  assert.equal(c.isi.get(namaSimpanan),isi)
})

test('episode yang tidak dikenal diabaikan, tetapi tidak dibuang',()=>{
  const b=browser(),e={dibuka:true,tamat:false,kali:0,titik:titik(3),pada:5}
  b.isi.set(namaSimpanan,JSON.stringify({versi:1,episode:{E43:e},tanda:[],pilihan:{},terakhir:{id:'E43',tempat:'bulan',pada:5}}))
  const s=b.buka()
  assert.deepEqual([s.episode('E43'),s.terakhir()],[null,null])
  for(const id of ['E43','E00','constructor','__proto__',undefined]){
    s.buka(id);s.catat(id,titik(1));s.tamat(id);s.ulang(id)
    assert.equal(s.episode(id),null)
  }
  s.buka('E01')
  assert.deepEqual(b.data.episode.E43,e)
  assert.deepEqual(Object.keys(b.data.episode).sort(),['E01','E43'])
})

test('kunci pendamping: yang terakhir diatur menang, dan peta diberi tahu',()=>{
  const b=browser(),x=b.buka(),y=b.buka(),dengar=[]
  const lepas=[x.pantau(()=>dengar.push('x')),y.pantau(()=>dengar.push('y'))]
  assert.deepEqual([x.kunci,y.kunci],[false,false])
  x.aturKunci(true)
  assert.deepEqual([x.kunci,y.kunci,dengar.sort()],[true,true,['x','y']])
  y.aturKunci(false)
  assert.deepEqual([x.kunci,y.kunci,b.buka().kunci],[false,false,false])
  lepas[0]()
  dengar.length=0
  y.temukan('E09')
  x.temukan('E10')
  assert.deepEqual(dengar,['y'],'tab sendiri tidak dikabari, yang berhenti memantau juga tidak')
  // Dibuka lewat kunci: tidak menjadi hak, kecuali syaratnya memang terpenuhi.
  x.aturKunci(true)
  x.buka('E05')
  x.buka('E06',true)
  assert.deepEqual([x.episode('E05').dibuka,x.episode('E06').dibuka],[false,true])
})

test('42 episode yang sedang berjalan tetap muat di penyimpanan browser',()=>{
  // Keadaan terberat yang wajar: 60 benda. Batas terkecil di browser sekitar 2,5 juta huruf.
  const berat={v:2,n:60,b:Object.fromEntries(Array.from({length:60},(_,i)=>['x'+i,['penggulung',i]])),a:{engkol:3},k:{}}
  const b=browser(),s=b.buka()
  for(let i=1;i<=42;i++)s.catat('E'+String(i).padStart(2,'0'),titik(9,{keadaan:{satu:berat,dua:berat,tiga:berat},riwayat:Array(80).fill(berat)}))
  tutup(s)
  assert.ok(b.isi.get(namaSimpanan).length<1.6e6,String(b.isi.get(namaSimpanan).length))
})
