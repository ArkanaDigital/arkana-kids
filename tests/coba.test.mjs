import {test} from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync,readdirSync} from 'node:fs'
import {naskah,umum} from '../web/jalur/coba-naskah.mjs'
import {karya,labKila} from '../web/jalur/karya-isi.mjs'
import {barisKarya,siapkanLab} from '../web/jalur/karya-suara.mjs'
import {rujukanKarya,tandaKarya} from '../web/jalur/tauhid-dalil.mjs'
import {rekaman} from '../web/petualangan/tilawah.mjs'
import {activityIds,ids} from '../web/jalur/progres.mjs'
import {paketJalur} from '../src/paket.mjs'

const baca=p=>readFileSync(new URL('../web/'+p,import.meta.url),'utf8'),ada=p=>existsSync(new URL('../web/'+p,import.meta.url))
const lab=Object.keys(naskah),modul=id=>'jalur/coba/'+id.toLowerCase()+'.mjs'

test('Dua lab untuk tiap jenjang, masing-masing tiga atau empat misi, kartu Tanda, ayat dan potret',()=>{
  assert.deepEqual([...lab].sort(),ids.filter(labKila).sort())
  for(let g=0;g<7;g++)assert(['X'+g,'Y'+g].every(id=>activityIds('ipa',g).includes(id)))
  for(const id of lab){
    const {misi,benda}=naskah[id]
    assert([3,4].includes(misi.length),id);assert(Object.keys(benda).length>=5,id)
    for(const m of misi)assert(m.ringkas.length<34&&m.tugas&&m.jelas,id)
    assert(misi.some(m=>m.tebak),id+' tidak mengajak menebak')
    for(const m of misi)if(m.tebak)assert(m.opsi.length===2&&m.opsi[0]!==m.opsi[1],id)
    assert(karya[id].title&&karya[id].pesan&&karya[id].tanya&&karya[id].home.length>60,id)
    assert.doesNotMatch(tandaKarya(id),/undefined|null/,id)
    for(const a of rujukanKarya[id][0])assert(rekaman(a),id)
    assert(ada('jalur/potret/'+id+'.webp'),id)
  }
})

test('Setiap benda punya dua penjelasan pendek, dan dipasang di panggungnya dengan kaca pembesar',()=>{
  const kode=new Set()
  for(const id of lab){
    const s=siapkanLab(id,naskah[id],umum),isi=baca(modul(id))
    for(const k of Object.keys(s.benda)){
      assert(s.baris[k+'-1']&&s.baris[k+'-2'],id+' '+k)
      assert(new RegExp(`(^|[{,\\s(\\[])'?${k}'?[,:]`,'m').test(isi),id+' tidak memasang '+k)
    }
    assert((isi.match(/lensa/g)||[]).length>=2,id)
    for(const u of [...Object.values(s.baris),barisKarya(id+'-pesan'),barisKarya(id+'-tanya')]){
      assert(['kila','tera','lipat','guru'].includes(u.role),u.kode);kode.add(u.kode)
      for(const k of u.text.split(/(?<=[.!?])\s/))assert(k.split(/\s+/).length<=20,u.kode+': '+k)
    }
  }
  assert(kode.size>300)
})

test('Bunyi yang dipanggil lab ada berkasnya dan ikut tersimpan untuk dipakai tanpa internet',async()=>{
  const bersama=['jalur/coba.mjs',...readdirSync(new URL('../web/jalur/coba/',import.meta.url)).filter(f=>/^(alat|lensa|planet)/.test(f)).map(f=>'jalur/coba/'+f)]
  for(const id of lab){
    const {files}=await paketJalur(id)
    for(const f of ['/jalur/coba.mjs','/jalur/coba.css','/jalur/coba-naskah.mjs','/'+modul(id),'/bonus/dunia.mjs','/jalur/potret/'+id+'.webp'])assert(files.includes(f),id+' '+f)
    assert.equal(files.includes('/jalur/coba/planet.mjs'),files.includes('/assets/bumi-darat.webp'),id)
    for(const f of [modul(id),...bersama])for(const [,isi] of baca(f).matchAll(/(?:bunyi\.main|P\.main|P\.dengung)\(([^)]*)/g))for(const [,n] of isi.replace(/===?'\w+'/g,'').matchAll(/'([a-z]+)'/g)){
      if(f===modul(id)||files.includes('/'+f))assert(files.includes('/assets/voices/sfx-'+n+'.mp3'),id+' tanpa bunyi '+n)
    }
  }
})

test('Tata Surya: laju dan lama setahun tiap planet sesuai hukum Kepler',()=>{
  const isi=baca('jalur/coba/x5.mjs').match(/const data=(\{[^;]*?\]\})/)[1],data=Function('return '+isi)(),[,,,v0]=data.bumi
  assert.deepEqual(Object.keys(data),['merkurius','venus','bumi','mars','jupiter','saturnus','uranus','neptunus'])
  let jauh=0
  for(const [k,[jarak,,tahun,laju]] of Object.entries(data)){
    assert(jarak>jauh,k);jauh=jarak
    // Untuk garis edar bundar, T berbanding dengan (v Bumi / v) pangkat tiga.
    assert(Math.abs((v0/laju)**3/tahun-1)<.06,k+' '+(v0/laju)**3)
  }
  const jari=k=>data[k][1]
  assert(jari('jupiter')>jari('saturnus')&&jari('saturnus')>jari('uranus')&&jari('uranus')>jari('neptunus')&&jari('neptunus')>jari('bumi')&&jari('bumi')>jari('venus')&&jari('venus')>jari('mars')&&jari('mars')>jari('merkurius'))
})

test('Gerhana: bayangan inti Bulan sampai ke Bumi, dan Bulan muat di bayangan Bumi',()=>{
  const isi=baca('jalur/coba/y5.mjs'),[,RB,RL,EDAR,RS,MIRING]=isi.match(/RB=([\d.]+),RL=([\d.]+),EDAR=([\d.]+),RS=([\d.]+),MIRING=([\d.]+)/).map(Number)
  for(const [,x,,z] of isi.matchAll(/surya:\[(-?[\d.]+),(-?[\d.]+),(-?[\d.]+)\]/g)){
    const d=Math.hypot(+x,+z),inti=(r,jarakSurya,jauh)=>r-(RS-r)/jarakSurya*jauh
    assert(inti(RL,d-EDAR,EDAR-RB)>0,'bayangan inti Bulan')
    assert(inti(RB,d,EDAR)>RL,'bayangan inti Bumi')
  }
  // Dengan kemiringan penuh, Bulan lolos di atas dan di bawah kedua bayangan samar.
  assert(EDAR*Math.sin(MIRING)>RB+RL)
})
