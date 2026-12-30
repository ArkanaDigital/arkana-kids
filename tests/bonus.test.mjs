import {test} from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync,statSync} from 'node:fs'
import {bukaHadiah,hitungKado,isiKado,jumlahMainan,maksKado,muatHalaman} from '../web/bonus/hadiah.mjs'
import {alamatPintu,cerita,infoMainan,mainan,permainan,pintu,urutMainan} from '../web/bonus/daftar.mjs'
import {daftarCerita,langkahCerita} from '../web/bonus/naskah.mjs'
import {inggris} from '../web/bonus/naskah-en.mjs'
import {fakta} from '../web/bonus/fakta.mjs'
import {ucap} from '../web/bonus/ucap.mjs'
import {tekaInggris,ucapInggris} from '../web/bonus/ucap-en.mjs'
import {susunTeka} from '../web/bonus/game/teka.mjs'
import {bunyiMainan,punyaModel} from '../web/bonus/mainan.mjs'
import {lines} from '../web/jalur/dialog.mjs'
import {bahasa,barisBahasa,kunciKata,perSet} from '../web/jalur/bahasa-isi.mjs'

const file=path=>new URL('..'+path,import.meta.url)
const toko=(isi={})=>{const m=new Map(Object.entries(isi).map(([k,v])=>[k,JSON.stringify(v)]));return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),m}}
const selesai=(n,mulai=1)=>Object.fromEntries(Array.from({length:n},(_,i)=>['E'+String(i+mulai).padStart(2,'0'),{tamat:true}]))

test('satu kegiatan memberi satu kado, satu mainan dan satu kunci, tanpa undian',()=>{
  assert.equal(hitungKado(),1,'kado selamat datang')
  assert.equal(hitungKado({episode:2,kegiatan:3,lembar:9,bintang:11}),1+2+3+1+2)
  assert.equal(hitungKado({episode:999}),maksKado)
  const dapat=Array.from({length:maksKado},(_,n)=>isiKado(n))
  assert.equal(new Set(dapat.slice(0,jumlahMainan).map(k=>k.ke)).size,jumlahMainan,'48 kado pertama tidak pernah kembar')
  assert.equal(new Set(dapat.map(k=>k.ke+':'+k.warna)).size,maksKado)
  assert.deepEqual(Array.from({length:6},(_,n)=>mainan[isiKado(n).ke].rak),[0,1,2,3,4,5],'satu mainan dari tiap rak')
  const db=toko({'arkana.ja1.adventure.v1':{episode:selesai(2)}}),h=bukaHadiah(db)
  assert.deepEqual([h.kado,h.siap,h.kunci],[3,3,0],'kunci ada di dalam kado, bukan sebelum dibuka')
  assert.deepEqual([h.buka().ke,h.buka().ke,h.buka().ke],[0,8,16])
  assert.equal(h.buka(),null)
  assert.deepEqual([h.siap,h.kunci],[0,3])
  assert(h.punya(0)===1&&h.punya(8)===1&&h.punya(1)===0)
})

test('kunci membuka pintu pilihan anak satu kali, dan pilihannya tetap tersimpan',()=>{
  const db=toko({'arkana.ja1.adventure.v1':{episode:selesai(1)}}),h=bukaHadiah(db)
  assert.equal(h.bukaPintu('cuci'),false,'belum punya kunci')
  h.buka();h.buka()
  assert(h.bukaPintu('kue')&&h.bukaPintu('kue')&&h.kunci===1,'pintu yang sudah terbuka tidak memakai kunci lagi')
  assert(h.bukaPintu('C07')&&!h.bukaPintu('C08'))
  const lagi=bukaHadiah(db)
  assert(lagi.terbuka('kue')&&lagi.terbuka('C07')&&!lagi.terbuka('C08')&&lagi.kunci===0)
  assert(bukaHadiah(db,{semuaTerbuka:()=>true}).terbuka('C08'),'Kunci pendamping membuka semuanya')
  const penuh=bukaHadiah(toko({'arkana.hadiah.v1':{v:1,dibuka:140,pintu}}))
  assert.equal(penuh.kunci,0,'tidak ada kunci sisa setelah semua pintu terbuka')
})

test('catatan hadiah yang rusak atau penyimpanan yang tertutup tidak menghentikan permainan',()=>{
  for(const isi of ['{','null','[]','{"v":2}','{"v":1,"dibuka":"9","pintu":{"a":1},"letak":[{"id":"bola","x":"1","z":2},null],"kenal":7}']){
    const h=bukaHadiah({getItem:k=>k==='arkana.hadiah.v1'?isi:null,setItem(){}})
    assert.deepEqual([h.dibuka,h.kunci,h.letak],[0,0,[]],isi)
  }
  const tutup=bukaHadiah({getItem(){throw Error()},setItem(){throw Error()}})
  assert.equal(tutup.siap,1);assert.equal(tutup.buka().ke,0);assert.equal(tutup.siap,0,'tetap diingat selama halaman terbuka')
  assert(tutup.bukaPintu('cuci')&&tutup.terbuka('cuci'))
  tutup.tata(Array.from({length:20},()=>({id:'bola',x:1.234,z:2})))
  assert.equal(tutup.letak.length,muatHalaman);assert.equal(tutup.letak[0].x,1.23)
})

test('kado baru diberitahukan sekali saja',()=>{
  const db=toko(),h=bukaHadiah(db)
  assert.equal(h.baru(),false,'kado selamat datang tidak menutupi layar pertama')
  db.setItem('arkana.ja1.adventure.v1',JSON.stringify({episode:selesai(1)}))
  assert.equal(h.baru(),true);assert.equal(h.baru(),false)
  assert(h.pertama('halaman')&&!h.pertama('halaman'))
})

test('48 mainan, 7 permainan dan 24 cerita lengkap dengan model, potret dan alamat',()=>{
  assert.deepEqual([urutMainan.length,new Set(urutMainan).size,permainan.length,cerita.length,new Set(pintu).size],[48,48,7,24,31])
  assert.deepEqual(daftarCerita,cerita.map(c=>c.id))
  for(const id of urutMainan){
    assert(punyaModel(id)&&bunyiMainan[id]&&fakta[id].length===2,id)
    assert(existsSync(file('/web/bonus/potret/'+id+'.webp')),id)
    assert(existsSync(file('/web/assets/voices/sfx-'+bunyiMainan[id]+'.mp3')),bunyiMainan[id])
  }
  for(const p of permainan)assert(existsSync(file('/web/bonus/game/'+p.id+'.mjs'))&&existsSync(file('/web/bonus/potret/main-'+p.id+'.webp')),p.id)
  for(const c of cerita)assert(infoMainan[c.sampul],c.id)
  assert.equal(alamatPintu('C01'),'#/cerita/C01');assert.equal(alamatPintu('kue'),'#/bonus/kue')
})

test('naskah cerita: panggungnya masuk akal, anak ikut menolong, dan naskah Inggrisnya sejajar',()=>{
  for(const id of daftarCerita){
    const langkah=langkahCerita(id),ada=new Set(['kila','tera']),kata=langkah.filter(l=>l.jenis==='kata')
    let tolong=0
    for(const l of langkah){
      assert(['kata','muncul','pergi','gerak','jalan','ketuk','geser'].includes(l.jenis),id+' '+l.jenis)
      if(l.benda)assert(infoMainan[l.benda],id+' '+l.benda)
      if(l.jenis==='muncul')ada.add(l.benda)
      if(['pergi','gerak','ketuk','geser'].includes(l.jenis))assert(ada.has(l.benda),`${id}: ${l.benda} belum muncul`)
      if(l.jenis==='pergi')ada.delete(l.benda)
      if(l.jenis==='ketuk'||l.jenis==='geser')tolong++
      if(['muncul','jalan','geser'].includes(l.jenis))assert(Math.abs(l.x)<=2.7&&Number.isFinite(l.z),id)
    }
    assert(tolong>=2,id+' membutuhkan bantuan anak')
    assert.equal(inggris[id].split('\n').length,kata.length,id)
    for(const l of kata)assert(!/[\u0600-\u06ff<>—]/.test(l.text)&&l.text.split(' ').length<=32,id+' '+l.text)
  }
})

test('teka-teki memberi satu jawaban dari tiga rak berbeda dan tidak mengulang dalam delapan sesi',()=>{
  const terpakai=new Set()
  for(let s=0;s<40;s++)for(const {jawab,pilih} of susunTeka(s)){
    assert(pilih.length===3&&pilih.includes(jawab)&&new Set(pilih.map(id=>infoMainan[id].rak)).size===3)
    if(s<8)terpakai.add(jawab)
  }
  assert.equal(terpakai.size,48)
  // Teka-teki tidak menyebut jawabannya.
  for(const id of urutMainan){
    assert(!new RegExp('\\b'+infoMainan[id].nama+'\\b','i').test(infoMainan[id].teka),id)
    assert(!new RegExp('\\b'+infoMainan[id].en+'\\b','i').test(tekaInggris[id]),id)
  }
})

test('materi Bahasa: dua set per kegiatan, kalimatnya bisa disusun satu cara, dan perintahnya cocok dengan bendanya',()=>{
  assert.deepEqual(Object.keys(bahasa).sort(),Array.from({length:7},(_,g)=>['B'+g+'-D','B'+g+'-K']).flat())
  for(const [id,{babak,latar}] of Object.entries(bahasa)){
    assert.equal(babak.length,2*perSet,id)
    assert.equal(new Set(babak.map(b=>JSON.stringify(b[0]))).size,babak.length,id+' tidak mengulang kalimat')
    babak.forEach((b,n)=>{
      const kalimat=barisBahasa[id+(n+1)]
      assert(kalimat.text.length>2)
      if(id[3]==='K'){
        assert(b[0].length>=2&&b[0].length<=6)
        // Kata kembar membuat dua susunan sama benar, jadi tidak boleh ada dalam satu kalimat.
        assert.equal(new Set(b[0]).size,b[0].length,id+' '+b[0])
        for(const t of b[0])assert(barisBahasa[kunciKata(id,t)],id+' '+t)
        if(id[1]>2)assert(b[2],id+' butuh arti')
      }else{
        assert(b[2].length>=1&&b[2].every(([i,z])=>b[1][i]&&typeof z==='string'))
        assert.equal(new Set(b[2].map(t=>t[0])).size,b[2].length)
        for(const [,z] of b[2])assert(z==='antara'||latar.includes(z.split('-')[0]),id+' '+z)
        if(id[1]>2)assert(b[3],id+' butuh arti')
      }
    })
  }
})

test('setiap ujaran bonus punya rekaman yang sesuai, dan tidak ada rekaman yang tersisa',()=>{
  const {takes}=JSON.parse(readFileSync(file('/audio/bonus.json'),'utf8')),klip=new Map()
  for(const {role,duration,cuts} of takes){
    let akhir=0
    for(const [k,a,b,gain] of cuts){
      assert(!klip.has(k),k);assert(a>=akhir&&b>a&&b<=duration*1000+120&&gain>0,k)
      const besar=statSync(file('/web/assets/voices/'+k+'.mp3')).size
      assert(Math.abs(besar-(b-a)*8)<1800,k+' '+besar)
      klip.set(k,role);akhir=b
    }
  }
  const perlu=new Map(),butuh=(clip,role,en=false)=>perlu.set(clip.replace(/^voices\//,''),en&&role==='guru'?'emma':role)
  for(const [k,{role,clip}] of Object.entries(ucap)){butuh(clip,role);assert(ucapInggris[k],k);butuh('bonus-en-'+k,role,true)}
  assert.deepEqual(Object.keys(ucapInggris).sort(),Object.keys(ucap).sort())
  for(const id of daftarCerita)for(const l of langkahCerita(id))if(l.clip){butuh(l.clip,l.role);butuh('cerita-en-'+l.kunci,l.role,true)}
  for(const id of urutMainan)for(const [k,role] of [['mainan','kila'],['mainan-en','emma'],['teka','lipat'],['teka-en','lipat']])butuh(k+'-'+id,role)
  for(const [k,{role,clip}] of Object.entries(barisBahasa))butuh(clip,role,/^(word-|B[3-6]-[KD])/.test(k))
  for(const [k,role] of perlu)assert.equal(klip.get(k),role,k)
  // Ajakan memilih pelajaran ikut direkam ulang karena sekarang menyebut Bahasa.
  butuh(lines['UI-01'].clip,'guru')
  assert.equal(klip.get('jalur-UI-18'),'guru')
  const fakta=[...klip.keys()].filter(k=>/^fakta/.test(k)),efek=[...klip.keys()].filter(k=>/^sfx-/.test(k))
  assert.deepEqual(fakta.sort(),urutMainan.flatMap(id=>['fakta-'+id,'fakta-en-'+id]).sort())
  for(const k of new Set(Object.values(bunyiMainan)))assert(efek.includes('sfx-'+k),k)
  assert.equal(klip.size,perlu.size+fakta.length+efek.length)
  assert(takes.reduce((n,t)=>n+t.credits,0)<=54801,'tidak melebihi jatah yang diizinkan')
})
