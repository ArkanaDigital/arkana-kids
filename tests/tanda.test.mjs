import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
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

// Jumlah ayat 114 surah menurut quran.kemenag.go.id, sama dengan api.quran.com.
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
// Nama yang artinya terbukti ada di terjemahan Kemenag. Buktinya di docs/tauhid.md.
const asmaSah={
  'Al-Ahad':'Yang Maha Esa','Ar-Rahim':'Maha Penyayang','Al-‘Alim':'Maha Mengetahui',
  'Asy-Syakur':'Maha Mensyukuri','Al-Khaliq':'Maha Pencipta','Ar-Razzaq':'Maha Pemberi Rezeki',
  'Al-Wasi‘':'Maha Luas','Al-Khabir':'Maha Teliti','Ar-Rahman':'Maha Pengasih',
  'Al-Musawwir':'Yang Membentuk rupa','Al-Latif':'Maha Lembut','Al-Qadir':'Maha Kuasa','Al-Awwal':'Maha Awal',
  'Al-Hadi':'Pemberi petunjuk'
}
// Teks yang memuat ayat sajdah tidak dipakai supaya permainan tidak menuntut sujud tilawah.
const sajdah='7:206 13:15 16:50 17:109 19:58 22:18 22:77 25:60 27:26 32:15 38:24 41:38 53:62 84:21 96:19'.split(' ')

// Sidik nomor surah, nomor ayat, Arab, dan terjemahan. Berubah satu tanda baca pun akan ketahuan.
const sidik={
  E01:'d0f694259039',E02:'51b80eaad401',E03:'3f1260dc3c61',E04:'b9b204744c80',E05:'68d62c63def7',
  E06:'0f278d983f79',E07:'4bd5a50b9e17',E08:'5bc377b791b8',E09:'c996b78376d7',E10:'79a62ba25837',
  E11:'88389fe2e5d3',E12:'93386435d187',E13:'ed3bc2486167',E14:'311445775ae6',E15:'24bde2bf0622',
  E16:'07fdc969f7d7',E17:'322e4b68cb33',E18:'563cc8bd374c',E19:'65bed517f11e',E20:'89cf92d627c8',
  E21:'84e2581b0abd',E22:'25f96b3c23c4',E23:'47acd33db2a3',E24:'b6cde8dd2c06',E25:'75add00849ec',
  E26:'203a3d26ed9c',E27:'65af3277c668',E28:'ad6c7a339387',E29:'31436ba0622e',E30:'7828a6b87692',
  E31:'4ec209f2dcb5',E32:'d5d4a2ff7bcd',E33:'fa97d4d1cd3b',E34:'80536eed1398',E35:'bc9759b95ea8',
  E36:'0cc6876207bc',E37:'4bde1c61a6b8',E38:'4f08c2a2e0a8',E39:'f7887ee232be',E40:'3d0963f73bd4',
  E41:'59275b5b65cc',E42:'d01bf706cce1',laut:'fda2dd59bf35',angkasa:'eee6a3e1a7da',pasar:'1a5c43d4d88d',
  kereta:'93b315459618',ingatan:'b1b5cfcef516',kastel:'70193a501102',timbang:'516d7acbddbd',pola:'9da5352d8d38',
  pulau:'bb7177203110',safar:'7b30098c9230',bismillah:'2607a11bff03'
}
const hitungSidik=a=>createHash('sha256').update([a.nomorSurah,a.ayat,a.arab,a.arti].join('|').normalize('NFC')).digest('hex').slice(0,12)
const rentang=a=>{const [dari,ke=dari]=a.ayat.split('–').map(Number);return Array.from({length:ke-dari+1},(_,i)=>dari+i)}
const arabBersih=/^[\u0621-\u063A\u0640-\u065F\u0660-\u0669\u0670\u06D5-\u06DD\u06DF-\u06E8\u06EA-\u06ED …]+$/

/** Semua tulisan yang bisa dibaca orang, beserta letaknya. */
const tulisan=(nilai,letak='')=>typeof nilai==='string'?[[letak,nilai]]:nilai&&typeof nilai==='object'?Object.entries(nilai).flatMap(([k,v])=>tulisan(v,letak?letak+'.'+k:k)):[]

test('42 tanda episode dan 9 tanda main bebas sesuai daftar',()=>{
  assert.deepEqual(Object.keys(tanda),Object.keys(episode))
  assert.deepEqual(Object.keys(tandaMain),main)
  assert.doesNotMatch(readFileSync(new URL('../web/petualangan/tanda.mjs',import.meta.url),'utf8'),/^\s*import\b|\bimport\(/m,'tanda.mjs tanpa impor')
  assert.deepEqual(Object.keys(sumber),['nama','url','diakses'])
  assert.match(sumber.url,/^https:\/\/quran\.kemenag\.go\.id\//)
  assert.match(sumber.diakses,/^\d{4}-\d\d-\d\d$/)
})

for(const [k,t] of semua)test(`${k} lengkap dan kalimatnya sesuai umur`,()=>{
  assert.deepEqual(Object.keys(t),['judul','amati','renungan','tanya','ayat','asma'])
  assert.deepEqual(Object.keys(t.ayat),['surah','nomorSurah','ayat','arab','arti'])
  for(const [letak,x] of tulisan(t))assert(x&&x===x.trim()&&!/\s{2}/.test(x),`${k} ${letak}: kosong atau spasi berlebih`)
  assert(kata(t.judul)<=5,`${k}: judul paling banyak 5 kata`)
  assert.match(t.amati,/\.$/);assert.match(t.renungan,/\.$/);assert.match(t.tanya,/\?$/)
  assert.equal(kalimat(t.amati).length,1,`${k}: amati satu kalimat`)
  assert(kalimat(t.renungan).length<=2,`${k}: renungan paling banyak dua kalimat`)
  assert.equal(kalimat(t.tanya).length,1,`${k}: tanya satu kalimat`)
  assert.match(t.renungan,/Allah/,`${k}: renungan sampai kepada Allah`)
  for(const x of [t.amati,t.renungan,t.tanya].flatMap(kalimat))assert(kata(x)<=batasKata(k),`${k}: ${kata(x)} kata di "${x}"`)
  if(t.asma!==null){
    assert.deepEqual(Object.keys(t.asma),['latin','arti'])
    assert.equal(t.asma.arti,asmaSah[t.asma.latin],`${k}: ${t.asma.latin} belum ada di daftar asma`)
  }
})

test('tidak ada kata terlarang di tulisan mana pun, termasuk terjemahan',()=>{
  for(const [letak,x] of tulisan({...isi}))assert(!kataTerlarang.test(x),`${letak}: "${x.match(kataTerlarang)?.[0]}" di "${x}"`)
})

test('teks Arab hanya berisi huruf dan tanda Arab, dan huruf Arab tidak tercecer di tempat lain',()=>{
  const arab=[...semua.map(([k,t])=>[k,t.ayat.arab]),['doa.safar',doa.safar.arab],['bismillah',bismillah.arab]]
  for(const [k,x] of arab){
    assert.match(x,arabBersih,`${k}: tanda asing di teks Arab`)
    assert.match(x,/[\u0621-\u064A]{2}|[\u0621-\u064A][\u064B-\u0652]/,`${k}: tidak ada huruf Arab`)
    assert.doesNotMatch(x.replace(/\u06DD[\u0660-\u0669]+/g,''),/[\u06DD\u0660-\u0669]/,`${k}: angka hanya sesudah tanda akhir ayat`)
  }
  for(const [letak,x] of tulisan({...isi}))if(!/(^|\.)arab$/.test(letak))assert.doesNotMatch(x,/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/,`${letak}: huruf Arab di luar arab`)
})

test('setiap rujukan ada di mushaf, namanya benar, dan potongannya ditandai',()=>{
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
    const akhir=[...a.arab.matchAll(/\u06DD([\u0660-\u0669]+)/g)].map(x=>+x[1].replace(/./g,d=>d.charCodeAt()-0x660))
    assert.deepEqual(akhir,nomor.length>1?nomor:[],`${k}: nomor akhir ayat`)
    for(const tepi of [/^… \S/,/\S …$/])assert.equal(tepi.test(a.arab),tepi.test(a.arti),`${k}: tanda … di Arab dan terjemahan harus sejajar`)
    for(const x of [a.arab,a.arti])assert.doesNotMatch(x.replace(/^… | …$/g,''),/…|\d\)/,`${k}: sisa potongan atau nomor catatan kaki`)
  }
  for(const [r,n] of Object.entries(kali))assert(n<=3,`${r} dipakai ${n} kali`)
})

test('teks ayat sama persis dengan yang sudah dicocokkan',()=>{
  const teks=[...semua.map(([k,t])=>[k,t.ayat]),['safar',{nomorSurah:43,ayat:'13–14',...doa.safar}],['bismillah',{nomorSurah:1,ayat:'1',...bismillah}]]
  assert.deepEqual(teks.map(([k])=>k),Object.keys(sidik))
  for(const [k,a] of teks)assert.equal(hitungSidik(a),sidik[k],
    `${k}: teks ${a.nomorSurah}:${a.ayat} berubah. Cocokkan huruf demi huruf dengan quran.kemenag.go.id (cara di docs/tauhid.md), baru ganti sidiknya menjadi ${hitungSidik(a)}`)
})

test('doa berkendara sama dengan ayat penutup cerita',()=>{
  const {arab,arti}=tanda.E42.ayat
  assert.deepEqual(Object.keys(doa.safar),['arab','arti','rujukan'])
  assert.equal(doa.safar.arab,arab.replace(/^… /,'').replace(/ \u06DD[\u0660-\u0669]+/g,''))
  assert.equal(doa.safar.arti,arti.replace(/^… /,''))
  assert.equal(doa.safar.rujukan,'QS Az-Zukhruf 43:13–14')
  assert.deepEqual(Object.keys(bismillah),['arab','latin','arti'])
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
