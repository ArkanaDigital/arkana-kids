import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {amatiHtml,ayatHtml,ucapanTanda} from '../web/petualangan/kartu.mjs'
import {ayat,ayatAsma} from '../web/petualangan/tanda-ayat.mjs'
import {episode} from '../web/petualangan/naskah.mjs'
import * as isi from '../web/petualangan/tanda.mjs'

const {sumber,tanda,tandaMain,doa,bismillah,sapaan,pendamping}=isi
const main=['laut','angkasa','pasar','kereta','ingatan','kastel','timbang','pola','pulau']
const semua=Object.entries({...tanda,...tandaMain})
const batas=[12,12,16,16,22,22,22]
const batasKata=k=>tanda[k]?batas[episode[k].musim]:12
const kalimat=t=>t.split(/(?<=[.!?])\s+/)
const kata=t=>t.split(/\s+/).length
const kataTerlarang=/\b(ajaib|keajaiban|sakti|kesaktian|magis|sihir|penyihir|mantra|ramalan|meramal|jimat|dewa|dewi|beruntung|keberuntungan|hoki|neraka|azab|dosa|berdosa)(ku|mu|nya)?\b/i

// Jumlah ayat 114 surah berdasarkan nomor ayat pada XML Tanzil 1.1.
const jumlahAyat=[
  7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,111,110,98,135,112,78,118,64,77,227,93,88,69,60,34,
  30,73,54,45,83,182,88,75,85,54,53,89,59,37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,14,11,11,18,12,12,30,
  52,52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,17,19,26,30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,5,4,7,
  3,6,3,5,4,5,6
]
const namaSurah={
  2:'Al-Baqarah',5:"Al-Ma'idah",6:'Al-An‘am',9:'At-Taubah',10:'Yunus',13:'Ar-Ra‘d',15:'Al-Hijr',16:'An-Nahl',
  17:"Al-Isra'",21:"Al-Anbiya'",23:"Al-Mu'minun",24:'An-Nur',25:'Al-Furqan',26:"Asy-Syu‘ara'",30:'Ar-Rum',
  31:'Luqman',36:'Yasin',43:'Az-Zukhruf',50:'Qaf',51:'Az-Zariyat',54:'Al-Qamar',55:'Ar-Rahman',57:'Al-Hadid',
  59:'Al-Hasyr',67:'Al-Mulk',71:'Nuh',73:'Al-Muzzammil',80:'‘Abasa',89:'Al-Fajr',97:'Al-Qadr',99:'Az-Zalzalah',
  103:'Al-‘Asr',112:'Al-Ikhlas'
}
// Rujukan yang harus diperiksa bersama guru. Jangan menyisipkan terjemahan lama.
const asmaSah={
  'Al-Ahad':'112:1','Ar-Rahim':'16:18','Al-‘Alim':'57:6',
  'Asy-Syakur':'35:30','Al-Khaliq':'59:24','Ar-Razzaq':'51:58',
  'Al-Wasi‘':'2:261','Al-Khabir':'31:16','Ar-Rahman':'67:3',
  'Al-Musawwir':'59:24','Al-Latif':'22:63','Al-Qadir':'6:65','Al-Awwal':'57:3',
  'Al-Hadi':'25:31'
}
// Teks yang memuat ayat sajdah tidak dipakai supaya permainan tidak menuntut sujud tilawah.
const sajdah='7:206 13:15 16:50 17:109 19:58 22:18 22:77 25:60 27:26 32:15 38:24 41:38 53:62 84:21 96:19'.split(' ')

// Sidik dari XML Tanzil Uthmani 1.1, nomor surah, rentang, dan setiap ayat utuh.
const sidik={
  E01:'e7f43bef2a7f',E02:'c91dc97e2aed',E03:'9f20b5c01f2a',E04:'dc69130af804',E05:'2fda9195f10d',
  E06:'9053104f9b64',E07:'eb06049c5a0d',E08:'63f5e8f43719',E09:'a92f3feb3552',E10:'8e50be29ce37',
  E11:'2508ea4bc5e6',E12:'c1408c5fa98f',E13:'a4de5cf21e6f',E14:'89b81a4be0b0',E15:'7f02b13a7999',
  E16:'ad1c0d17366b',E17:'b9f64ae6d8d3',E18:'3066dfb7b84d',E19:'004cc2a6efa5',E20:'d2d9b9961c2f',
  E21:'b32d23274182',E22:'f0697fae9137',E23:'ec63bf9aa824',E24:'299b6cc04b75',E25:'d1206d836a98',
  E26:'4125261ae45f',E27:'54ebce02e951',E28:'d7ecc459a5ae',E29:'5fdc9956d167',E30:'af4692d08d45',
  E31:'c04b54994863',E32:'cc34f0c75c12',E33:'9795cd90f45c',E34:'90ca5143d3b2',E35:'ef202760f0f9',
  E36:'0282f51aba64',E37:'6ede4e0a8e88',E38:'4e5315d14107',E39:'0ba3abf8c29c',E40:'543fe0378df4',
  E41:'899af9da32c5',E42:'fa8ea9dec865',laut:'ac9aacbc385a',angkasa:'d41334992e6b',pasar:'d15e6ec5a688',
  kereta:'2bd98d00f967',ingatan:'b6a1512e518e',kastel:'346eef16b56c',timbang:'4e2225a8bda1',pola:'bfbbd310ae1f',
  pulau:'6c6a62dc8a95',safar:'fa8ea9dec865',bismillah:'337879948483'
}
const hitungSidik=a=>createHash('sha256').update([a.nomorSurah,a.ayat,...a.arab].join('|')).digest('hex').slice(0,12)
const rentang=a=>{const [dari,ke=dari]=a.ayat.split('–').map(Number);return Array.from({length:ke-dari+1},(_,i)=>dari+i)}
const arabBersih=/^[\p{Script=Arabic}\p{M}\u0640 ]+$/u
/** Semua tulisan yang bisa dibaca orang, beserta letaknya. */
const tulisan=(nilai,letak='')=>typeof nilai==='string'?[[letak,nilai]]:nilai&&typeof nilai==='object'?Object.entries(nilai).flatMap(([k,v])=>tulisan(v,letak?letak+'.'+k:k)):[]

test('42 tanda episode dan 9 tanda main bebas sesuai daftar',()=>{
  assert.deepEqual(Object.keys(tanda),Object.keys(episode))
  assert.deepEqual(Object.keys(tandaMain),main)
  assert.equal(semua.filter(([,t])=>t.asma).length,15)
  assert.deepEqual(Object.keys(sumber),['nama','url','diakses'])
  assert.equal(sumber.url,'https://tanzil.net/')
  assert.match(sumber.diakses,/^\d{4}-\d\d-\d\d$/)
})

for(const [k,t] of semua)test(`${k} lengkap dan kalimatnya sesuai umur`,()=>{
  assert.deepEqual(Object.keys(t),['judul','amati','renungan','tanya','ayat','asma'])
  assert.deepEqual(Object.keys(t.ayat),['surah','nomorSurah','ayat','arab'])
  for(const [letak,x] of tulisan(t))assert(x&&x===x.trim()&&!/\s{2}/.test(x),`${k} ${letak}: kosong atau spasi berlebih`)
  assert(kata(t.judul)<=5,`${k}: judul paling banyak 5 kata`)
  assert.match(t.amati,/\.$/);assert.match(t.renungan,/\.$/);assert.match(t.tanya,/\?$/)
  assert.equal(kalimat(t.amati).length,1,`${k}: amati satu kalimat`)
  assert(kalimat(t.renungan).length<=2,`${k}: renungan paling banyak dua kalimat`)
  assert.equal(kalimat(t.tanya).length,1,`${k}: tanya satu kalimat`)
  assert.match(t.renungan,/Allah/,`${k}: renungan sampai kepada Allah`)
  for(const x of [t.amati,t.renungan,t.tanya].flatMap(kalimat))assert(kata(x)<=batasKata(k),`${k}: ${kata(x)} kata di "${x}"`)
  if(t.asma!==null){
    assert.deepEqual(Object.keys(t.asma),['latin','rujukan'])
    assert.equal(t.asma.rujukan,asmaSah[t.asma.latin],`${k}: ${t.asma.latin} belum ada di daftar asma`)
  }
})

test('Tanda menerangkan penanda pertumbuhan tanpa mengubah rekaman',()=>{
  for(const id of ['E16','E33']){
    const t=tanda[id]
    assert.match(amatiHtml(id,t),/kristal.*menandai/i)
    assert.equal(ucapanTanda(t)[0],t.judul+'. '+t.amati)
  }
})

test('tidak ada kata terlarang di tulisan mana pun',()=>{
  for(const [letak,x] of tulisan({...isi}))assert(!kataTerlarang.test(x),`${letak}: "${x.match(kataTerlarang)?.[0]}" di "${x}"`)
})

test('teks Arab utuh terpisah dari cerita dan tidak dibaca TTS',()=>{
  for(const [k,t] of semua){
    const html=ayatHtml(t.ayat)
    assert.match(html,/https:\/\/tanzil\.net\/#/)
    const rekaman=ucapanTanda(t)
    assert.equal(rekaman.length,2)
    assert.doesNotMatch(rekaman.join(' '),/\p{Script=Arabic}/u)
    for(const nas of t.ayat.arab){
      assert.match(nas,arabBersih,k)
      assert.ok(html.includes(`<p lang="ar" dir="rtl">${nas}</p>`))
    }
  }
  for(const [letak,x] of tulisan({...isi}))if(!letak.includes('arab.'))assert.doesNotMatch(x,/\p{Script=Arabic}/u,letak)
})

test('setiap rujukan ada di mushaf, namanya benar, dan semua ayat utuh',()=>{
  assert.equal(jumlahAyat.length,114)
  assert.equal(jumlahAyat.reduce((a,b)=>a+b),6236)
  const kali={}
  for(const [k,{ayat:a}] of semua){
    assert.match(a.ayat,/^[1-9]\d*(–[1-9]\d*)?$/,`${k}: tulis rentang dengan tanda –`)
    assert.equal(a.surah,namaSurah[a.nomorSurah],`${k}: nama surah ${a.nomorSurah}`)
    const nomor=rentang(a)
    assert(nomor.length>=1&&(nomor.length>1||!a.ayat.includes('–')),`${k}: rentang terbalik`)
    assert(nomor.at(-1)<=jumlahAyat[a.nomorSurah-1],`${k}: ${a.surah} hanya ${jumlahAyat[a.nomorSurah-1]} ayat`)
    for(const n of nomor){
      const r=a.nomorSurah+':'+n
      kali[r]=(kali[r]||0)+1
      assert(!sajdah.includes(r),`${k}: ${r} ayat sajdah`)
    }
    assert.equal(a.arab.length,nomor.length)
    assert.ok(a.arab.every(x=>x&&!x.includes('…')))
  }
  assert.equal(Object.keys(kali).length,64)
  for(const [r,n] of Object.entries(kali))assert(n<=3,`${r} dipakai ${n} kali`)
})

test('teks ayat sama persis dengan yang sudah dicocokkan',()=>{
  const teks=[...semua.map(([k,t])=>[k,t.ayat]),['safar',doa.safar],['bismillah',bismillah]]
  assert.deepEqual(teks.map(([k])=>k),Object.keys(sidik))
  for(const [k,a] of teks)assert.equal(hitungSidik(a),sidik[k],
    `${k}: teks ${a.nomorSurah}:${a.ayat} berubah. Cocokkan setiap ayat dengan XML Tanzil sebelum memperbarui sidik.`)
})

test('konteks doa lengkap, rujukan hilang dan ayat terpotong ditolak',()=>{
  assert.equal(doa.safar,tanda.E42.ayat)
  assert.equal(doa.safar.arab.length,2)
  assert.deepEqual(bismillah,ayat('Al-Fatihah',1,'1'))
  assert.throws(()=>ayat('',1,'1'))
  assert.throws(()=>ayat('Al-Baqarah',112,'1'))
  assert.throws(()=>ayat('Al-Ikhlas',112,'0'))
  assert.throws(()=>ayat('Al-Ikhlas',112,'4–1'))
  assert.throws(()=>ayat('Al-Ikhlas',112,'1–5'))
  assert.throws(()=>ayat('Al-Ikhlas',112,'1…'))
  assert.notEqual(hitungSidik({...bismillah,arab:[bismillah.arab[0].slice(1)]}),sidik.bismillah)
})

test('seluruh rujukan untuk 14 nama terbaca luring, termasuk yang berbeda dari ayat utama',()=>{
  const data=semua.map(([,t])=>ayatAsma(t.asma))
  assert.equal(data.filter(Boolean).length,15)
  assert.equal(new Set(semua.map(([,t])=>t.asma?.latin).filter(Boolean)).size,14)
  for(const [,t] of semua)if(t.asma){
    const a=ayatAsma(t.asma)
    assert.equal(a.nomorSurah+':'+a.ayat,t.asma.rujukan)
    assert.equal(a.arab.length,1)
    assert.match(a.arab[0],arabBersih)
  }
  assert.equal(ayatAsma(null),null)
  for(const rujukan of ['2:0','10:','22:63:2','35:30–31','999:3'])assert.throws(()=>ayatAsma({rujukan}))
  assert.equal(createHash('sha256').update(JSON.stringify(data)).digest('hex'),
    '303e9509880387e7de0d70ccfa7f7d8d53100e471ec6710f6b4d96b6690c127a')
})

test('sapaan pendek dan hangat untuk setiap kejadian',()=>{
  assert.deepEqual(Object.keys(sapaan),['mulai','berhasil','coba','menolong','melihatIndah','pamit'])
  for(const [k,daftar] of Object.entries(sapaan)){
    assert(daftar.length>=4&&daftar.length<=8,`${k}: 4 sampai 8 kalimat`)
    assert.equal(new Set(daftar).size,daftar.length,`${k}: kalimat ganda`)
    for(const x of daftar){assert(kata(x)<=9,`${k}: terlalu panjang "${x}"`);assert.match(x,/^[A-Z].*[.!?]$/)}
  }
  assert.match(sapaan.mulai.join(' '),/Bismillah/);assert.match(sapaan.berhasil.join(' '),/Alhamdulillah/)
  // Sesudah keliru tidak ada nada menyalahkan.
  for(const x of sapaan.coba)assert.doesNotMatch(x,/\b(salah|gagal|jangan|harus|malu|kecewa|payah)\b/i,x)
})

test('halaman pendamping menjelaskan kedua lapis dan batasnya',()=>{
  assert.deepEqual(Object.keys(pendamping),['pembuka','lapisSadar','lapisRasa','cara','batas'])
  for(const k of ['lapisSadar','lapisRasa']){
    assert(pendamping[k].length>=3,k)
    for(const x of pendamping[k])assert.deepEqual(Object.keys(x),['judul','isi'])
  }
  assert(pendamping.cara.length>=3&&pendamping.cara.length<=5)
  assert(pendamping.batas.length>=4)
  for(const [letak,x] of tulisan(pendamping))for(const s of kalimat(x))assert(kata(s)<=25,`${letak}: terlalu panjang "${s}"`)
})

test('tabel di docs/tauhid.md menyebut ayat yang sama',()=>{
  const panduan=readFileSync(new URL('../docs/tauhid.md',import.meta.url),'utf8')
  for(const [k,{ayat:a}] of semua)assert(panduan.includes(`| ${k} | [${a.nomorSurah}:${a.ayat}](`),`${k}: baris tabel belum sama`)
  for(const nama of Object.keys(asmaSah))assert(panduan.includes(`| ${nama} |`),`${nama}: bukti belum ditulis`)
})
