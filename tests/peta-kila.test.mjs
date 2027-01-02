import assert from 'node:assert/strict'
import test from 'node:test'
import {existsSync,readFileSync} from 'node:fs'
import {rekap,saran,bukaCatatanPeta,kunciPeta} from '../web/peta/rekap.mjs'
import {letak} from '../web/peta/letak.mjs'
import {bukaHadiah} from '../web/bonus/hadiah.mjs'
import {pintu} from '../web/bonus/daftar.mjs'
import {bukaSimpanan} from '../web/petualangan/simpan.mjs'
import {aksesEpisode} from '../web/petualangan/akses.mjs'
import {ids} from '../web/jalur/progres.mjs'
import {ucapPeta} from '../web/peta/ucap.mjs'
import {runInNewContext} from 'node:vm'

const book=JSON.parse(readFileSync(new URL('../web/buku.json',import.meta.url),'utf8'))
const gudang=isi=>{const m=new Map(Object.entries(isi||{}));return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k),m}}
function buat(isi={},kunci=false){
  const storage=gudang(Object.fromEntries(Object.entries(isi).map(([k,v])=>[k,typeof v==='string'?v:JSON.stringify(v)])))
  const baca=k=>{try{return JSON.parse(storage.getItem(k))||{}}catch{return {}}}
  const simpanan=bukaSimpanan(storage),sheets=baca('arkana.ja1.progress.v1').sheets||{},cubes=baca('arkana.ja1.cubes.v1')
  if(kunci)simpanan.aturKunci?.(true)
  return {book,sheets,cubes,simpanan,storage,hadiah:bukaHadiah(storage,{semuaTerbuka:()=>kunci}),akses:(g,c)=>aksesEpisode({buku:book,catatan:sheets,simpanan,kunciPendamping:kunci},g,c)}
}
const datar=p=>p.flatMap(x=>x.isi)

test('tiap kelas punya 36 atau 37 kegiatan, dan semua isi aplikasi muncul tepat sekali',()=>{
  const c=buat(),semua=[]
  for(let g=0;g<7;g++){
    const p=rekap(c,g),kelas=datar(p.filter(x=>x.id!=='halaman'))
    assert.deepEqual(p.map(x=>x.id),['math','tualang','main','ipa','tauhid','bahasa','halaman'])
    assert.equal(kelas.length,g<4?36:37)
    semua.push(...kelas)
  }
  assert.equal(semua.length,255)
  assert.equal(new Set(semua.map(k=>k.id)).size,255)
  assert.deepEqual(semua.map(k=>k.id).filter(id=>ids.includes(id)).sort(),[...ids].sort())
  const g4=new Set(semua.map(k=>k.id).filter(id=>/^bab-[456]/.test(id))),bonus=rekap(c,0).at(-1).isi
  assert.deepEqual(bonus.map(k=>k.id),[...pintu,'dua','neraca'])
  for(const k of [...semua,...bonus]){
    assert(k.nama&&k.label&&k.tombol,k.id)
    assert(k.ke===''||/^#\/(latihan\/JA1-\w+-\d\d-\d\d|bab\/\d\/\d|petualangan\/\d\/\d|main\/[a-z]+\/\d\/\d|pulau\/\d\/\d|jelajah\/[A-Z0-9-]+|halaman|pintu|bonus\/[a-z]+|cerita\/C\d\d|dua|neraca)$/.test(k.ke),k.id+' '+k.ke)
    if(k.gambar.src)assert(existsSync(new URL('../web'+k.gambar.src,import.meta.url)),k.gambar.src)
    else if(k.gambar.seni)assert(g4.has(k.id)&&k.gambar.seni<7)
    else assert(existsSync(new URL(`../web/assets/peta-${k.gambar.lembar}.webp`,import.meta.url))&&k.gambar.x<k.gambar.kolom&&k.gambar.y<k.gambar.baris)
  }
})

test('simpanan kosong: tidak ada lampu, dan yang terkunci punya alasan serta jalan keluar',()=>{
  const p=rekap(buat(),4),h=Object.fromEntries(p.map(x=>[x.id,x.hitung]))
  assert.equal(datar(p).filter(k=>k.status==='selesai'||k.status==='sedang').length,0)
  assert.deepEqual([h.math.belum,h.tualang.belum,h.tualang.terkunci,h.main.belum,h.ipa.terkunci,h.halaman.terkunci],[7,1,5,9,1,31])
  for(const k of datar(p).filter(k=>k.status==='terkunci'))assert(k.alasan.length>10&&k.alasan.length<70&&(k.ke||k.tombol==='Cari kegiatan'),k.id)
  const kado=p.at(-1).isi[0]
  assert.deepEqual([kado.ke,kado.tombol],['#/halaman','Buka kado'])
})

test('separuh jalan: lembar, bintang, kegiatan, dan episode dibaca dari catatannya sendiri',()=>{
  const bab=book.levels[2].chapters[1].worksheets,c=buat({
    'arkana.ja1.progress.v1':{grade:2,versiNilai:1,sheets:{[bab[0]]:{done:true,updated:5},[bab[3]]:{updated:9}}},
    'arkana.ja1.arena.v1':{'laut-2-1':{star:true,moves:['a']},'pasar-2-1':{star:false,moves:['x']},...Object.fromEntries([1,2,3,4,5].map(n=>['pola-2-'+n,{star:true,moves:[]}]))},
    'arkana.ja1.cubes.v1':{'2-1':{earned:true}},
    'arkana.jalur.v1.S2-F':{v:1,state:{x:1},done:false,variant:0},'arkana.jalur.v1.A2':{v:1,state:{},done:true,variant:0},'arkana.jalur.v1.S2-B':'{rusak',
    'arkana.ja1.adventure.v1':{versi:1,episode:{E13:{dibuka:true,tamat:true,kali:1,titik:null,pada:3}},tanda:[],pilihan:{},terakhir:null},
    'arkana.ja1.dua.v1':{stars:['4+7']},'arkana.ja1.teluk.v1':{stars:['1+4','2+3']}
  })
  const p=rekap(c,2),k=Object.fromEntries(datar(p).map(x=>[x.id,x]))
  assert.deepEqual([k['bab-2-2'].status,k['bab-2-2'].ke,k['bab-2-2'].rincian],['sedang','#/latihan/'+bab[3],'1 dari 10 lembar'])
  assert.deepEqual([k['laut-2'].status,k['laut-2'].ke],['sedang','#/main/laut/2/2'])
  assert.deepEqual([k['pasar-2'].status,k['pola-2'].status,k['pola-2'].ke,k['pulau-2'].ke],['sedang','selesai','#/main/pola/2/1','#/pulau/2/2'])
  assert.deepEqual([k['S2-F'].status,k['S2-B'].status,k.A2.status,k.E13.status,k.E14.status],['sedang','belum','selesai','selesai','terkunci'])
  assert.deepEqual([k.dua.status,k.neraca.status],['sedang','selesai'])
  // Ajakan bergiliran: yang sedang dimainkan, lalu pulau yang belum dikunjungi, lalu berikutnya.
  assert.equal(saran(p,0).kegiatan.id,'bab-2-2')
  assert.equal(saran(p,1).pulau.id,'bahasa')
  assert.equal(new Set([0,1,2].map(n=>saran(p,n).kegiatan.id)).size>1,true)
})

test('semua selesai: semua lampu menyala dan tidak ada ajakan palsu. Simpanan rusak dibaca sebagai kosong',()=>{
  const sheets=Object.fromEntries(book.levels[5].chapters.flatMap(c=>c.worksheets).map(id=>[id,{done:true,updated:1}]))
  const arena=Object.fromEntries(['laut','angkasa','pasar','kereta','ingatan','kastel','timbang','pola'].flatMap(m=>[1,2,3,4,5].map(n=>[m+'-5-'+n,{star:true}])))
  const c=buat({'arkana.ja1.progress.v1':{sheets},'arkana.ja1.arena.v1':arena,'arkana.ja1.cubes.v1':Object.fromEntries([1,2,3,4,5].map(n=>['5-'+n,{earned:true}])),
    ...Object.fromEntries(ids.map(id=>['arkana.jalur.v1.'+id,{v:1,state:{},done:true,variant:0}])),
    'arkana.ja1.adventure.v1':{versi:1,episode:Object.fromEntries(Array.from({length:6},(_,i)=>['E'+(31+i),{dibuka:true,tamat:true,kali:1,titik:null,pada:1}])),tanda:[],pilihan:{},terakhir:null},
    'arkana.hadiah.v1':{v:1,dibuka:40,pintu,letak:[]},'arkana.ja1.dua.v1':{stars:['a','b']},'arkana.ja1.teluk.v1':{stars:['1+4','2+3']}})
  const p=rekap(c,5)
  assert.equal(datar(p).filter(k=>k.status!=='selesai').length,0)
  assert.equal(saran(p,3),null)
  const rusak=buat(Object.fromEntries(['arkana.ja1.arena.v1','arkana.ja1.dua.v1','arkana.hadiah.v1','arkana.ja1.teluk.v1'].map((k,i)=>[k,['[1]','{','null','{"stars":3}'][i]])))
  assert.equal(datar(rekap(rusak,0)).filter(k=>k.status==='selesai').length,0)
})

test('Kunci pendamping membuka gembok, tetapi tidak menyalakan lampu',()=>{
  const p=rekap(buat({},true),1)
  assert.equal(p.find(x=>x.id==='tualang').hitung.terkunci,0)
  const h=p.at(-1).hitung
  assert.deepEqual([h.terkunci,h.selesai],[0,0])
})

test('game bonus menyala setelah dimainkan. Pintu di simpanan lama dianggap sudah dimainkan',()=>{
  const s=gudang({'arkana.hadiah.v1':JSON.stringify({v:1,dibuka:3,pintu:['cuci','C01'],letak:[]})}),lama=bukaHadiah(s)
  assert(lama.dimainkan('cuci')&&lama.dimainkan('C01')&&!lama.dimainkan('kue'))
  assert(lama.bukaPintu('kue')&&!lama.dimainkan('kue'))
  lama.catatMain('kue');lama.catatMain('kue')
  const lagi=bukaHadiah(s)
  assert(lagi.dimainkan('kue')&&lagi.dimainkan('cuci')&&!lagi.dimainkan('teka'))
  assert.equal(JSON.parse(s.getItem('arkana.hadiah.v1')).main.length,3)
})

test('lampu baru hanya diumumkan sekali, dan kunjungan pertama tidak mengumumkan apa-apa',()=>{
  const s=gudang(),c=bukaCatatanPeta(s)
  assert.deepEqual([c.mode,c.kali,c.baru(['A0','A1'])],['peta',0,[]])
  assert.deepEqual(c.baru(['A0','A1','N0']),['N0'])
  assert.deepEqual(bukaCatatanPeta(s).baru(['A0','A1','N0']),[])
  c.aturMode('daftar');c.datang()
  const b=bukaCatatanPeta(s)
  assert.deepEqual([b.mode,b.kali],['daftar',1])
  for(const rusak of ['','{','[]','{"v":1,"mode":7,"kali":-2,"lihat":[1,null]}']){s.setItem(kunciPeta,rusak);assert.doesNotThrow(()=>bukaCatatanPeta(s).baru(['A0']))}
})

test('letak pulau di gambar tidak keluar tepi',()=>{
  for(const p of Object.values(letak)){
    assert.equal(Object.keys(p).length,7)
    for(const [x,y,l,t] of Object.values(p))assert(x>2&&y>2&&x+l<98&&y+t<98&&l>12&&t>12)
  }
})

test('tiap ucapan Kila di peta punya rekaman, dan semua berkas peta tersimpan untuk dipakai luring',()=>{
  const baca=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8'),kunci=Object.keys(ucapPeta).sort()
  assert.deepEqual(JSON.parse(baca('audio/peta.json')).takes.flatMap(t=>t.cuts.map(c=>c[0])).sort(),kunci)
  const berkas=[],diam=()=>{}
  runInNewContext(baca('web/sw.js').replace('self.ASSETS_JA1','[]')+'\nsimpan(...files)',{simpan:(...a)=>berkas.push(...a),importScripts:diam,self:{addEventListener:diam},caches:{},Request:class{},URL,Set})
  for(const k of kunci){
    assert.ok(existsSync(new URL(`../web/assets/voices/peta-${k}.mp3`,import.meta.url)),k)
    assert.ok(berkas.includes(`/assets/voices/peta-${k}.mp3`),k)
  }
  for(const f of ['peta/peta.mjs','peta/peta.css','peta/rekap.mjs','peta/letak.mjs','peta/ucap.mjs','permainan.mjs','bonus/daftar.mjs','assets/peta.webp','assets/peta-tegak.webp','assets/peta-tempat.webp','assets/peta-main.webp']){
    assert.ok(berkas.includes('/'+f)&&existsSync(new URL('../web/'+f,import.meta.url)),f)
  }
})
