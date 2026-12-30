import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync,readdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {episode,musim,idEpisode,letakEpisode,muatEpisode,ceritaMusim,versi} from '../web/petualangan/naskah.mjs'
import {periksaSoal,pemain,wadah} from '../web/petualangan/logika.mjs'

const akar=fileURLToPath(new URL('../web/petualangan/',import.meta.url))
const ada=id=>existsSync(`${akar}musim${letakEpisode(id).musim}/${id.toLowerCase()}.mjs`)
const jadi=Object.keys(episode).filter(ada)
const penutur=new Set(['kila','tera','lipat','guru'])
const rasa=new Set(['senang','semangat','heran','cemas','tenang','sedih','malu'])
const batas=[12,12,16,16,22,22,22]
const kataTerlarang=/\b(ajaib|keajaiban|sakti|magis|sihir|penyihir|mantra|ramalan|jimat|dewa|dewi|beruntung|keberuntungan|hoki|neraka|azab|dosa|lagu|bernyanyi|musik)\b/i

test('naskah berisi 7 musim, 42 episode berurutan dan sesuai buku',async()=>{
  const buku=JSON.parse(readFileSync(new URL('../web/buku.json',import.meta.url)))
  assert.equal(musim.length,7)
  assert.equal(Object.keys(episode).length,42)
  musim.forEach((s,g)=>{
    assert.equal(s.episode.length,buku.levels[g].chapters.length)
    s.episode.forEach((e,i)=>{
      assert.equal(e.id,idEpisode(g,i+1))
      assert.deepEqual(letakEpisode(e.id),{musim:g,bab:i+1})
    })
  })
  assert.equal(letakEpisode('E43'),null)
  assert.equal(letakEpisode('E00'),null)
  assert.equal(letakEpisode('../x'),null)
  const ids=Object.keys(episode)
  for(const [n,id] of ids.entries()){
    const e=await muatEpisode(id,buku)
    assert.equal(e.versi,versi)
    assert.equal(e.id,id)
    assert.equal(e.sebelumnya,n%6?ids[n-1]:null)
    assert.equal(e.berikut,ids[n+1]??null)
    assert.deepEqual(e.lembar,buku.levels[e.musim].chapters[e.bab-1].worksheets)
  }
  const lembar=buku.levels[0].chapters[0].worksheets
  lembar[0]=lembar[1]
  await assert.rejects(muatEpisode('E01',buku),/Bab tidak cocok/)
})

test('rangkuman tiap musim bisa dibaca ulang tanpa memperoleh hadiah musim sebelumnya',()=>{
  for(const [g,s] of musim.entries()){
    const baca=tamat=>ceritaMusim(g,{episode:id=>{
      assert.equal(id,idEpisode(g-1,6))
      return tamat?{tamat:true}:null
    }})
    assert.equal(baca(true),s.rangkuman)
    assert.equal(baca(false),baca(false))
    if(g){
      assert.match(baca(false),/meminjamkan/)
      assert.ok(baca(false).includes(musim[g-1].cahaya.slice(1)))
    }else assert.equal(baca(false),s.rangkuman)
  }
})

for(const id of jadi)test(`${id} punya alur lengkap dan setiap percobaan bisa diselesaikan`,async()=>{
  const e=await muatEpisode(id),{musim:g}=letakEpisode(id)
  const tempat=new Set(),idCoba=new Set()
  const ucapan=[]
  const periksaKata=(daftar,di)=>{
    assert(Array.isArray(daftar)&&daftar.length>=1&&daftar.length<=4,`${id} ${di}: 1 sampai 4 balon`)
    for(const k of daftar){
      assert(penutur.has(k.oleh),`${id} ${di}: penutur ${k.oleh}`)
      if(k.rasa)assert(rasa.has(k.rasa),`${id} ${di}: rasa ${k.rasa}`)
      ucapan.push(k.kata)
    }
  }
  for(const l of e.alur){
    if(l.jenis==='cerita'){tempat.add(l.tempat);periksaKata(l.kata,l.id)}
    else if(l.jenis==='jelajah'){tempat.add(l.ke);ucapan.push(l.kata)}
    else if(l.jenis==='tanda')tempat.add(l.tempat)
    else if(l.jenis==='coba'){
      assert(!idCoba.has(l.id),`${id}: percobaan ${l.id} ganda`)
      idCoba.add(l.id);tempat.add(l.tempat)
      assert(l.tugas,`${id} ${l.id}: tugas`)
      ucapan.push(l.tugas)
      periksaKata(l.buka,l.id+' buka');periksaKata(l.tutup,l.id+' tutup')
      assert(l.soal.varian>=2,`${id} ${l.id}: sedikitnya dua varian angka`)
      const panjang=periksaSoal(l.soal,{nama:`${id}/${l.id}`,acak:40,kekal:l.kekal!==false})
      assert(panjang.every(n=>n<=14),`${id} ${l.id}: terlalu panjang ${panjang}`)
    }else assert.fail(`${id}: jenis langkah ${l.jenis}`)
  }
  assert.equal(e.alur[0].jenis,'cerita');assert.equal(e.alur.at(-1).jenis,'cerita')
  assert.equal(e.alur.filter(l=>l.jenis==='tanda').length,1,`${id}: satu tanda`)
  assert(idCoba.size>=2,`${id}: sedikitnya dua percobaan`)
  assert(tempat.size>=2&&!tempat.has(undefined),`${id}: sedikitnya dua tempat`)
  for(const k of ucapan){
    assert(typeof k==='string'&&k.trim(),`${id}: ucapan kosong`)
    assert(!kataTerlarang.test(k),`${id}: kata terlarang di "${k}"`)
    assert(k.split(/\s+/).length<=batas[g],`${id}: terlalu panjang "${k}"`)
  }
  const semua=ucapan.join(' ')
  assert.match(semua,/bismillah/i,`${id}: dibuka dengan bismillah`)
  assert.match(semua,/alhamdulillah/i,`${id}: ditutup dengan alhamdulillah`)
})

test('berkas musim tidak punya nama di luar daftar',()=>{
  for(const d of readdirSync(akar,{withFileTypes:true}).filter(d=>/^musim/.test(d.name))){
    assert.match(d.name,/^musim[0-6]$/)
    for(const f of readdirSync(akar+d.name).filter(f=>/^e\d/.test(f)))
      assert.equal(letakEpisode(f.slice(0,3).toUpperCase())?.musim,+d.name.at(-1),f)
  }
})

const sel=(n,v=1,rupa='sel')=>Object.fromEntries(Array.from({length:n},(_,i)=>[rupa+(i+1),{rupa,nilai:v}]))
const contoh=()=>wadah({
  benda:sel(13),
  wadah:{dok:{nama:'dok',muat:14},batang:{nama:'rak',muat:2,terima:b=>b.rupa==='batang'||'Hanya batang penuh.'}},
  letak:{dok:Object.keys(sel(13))},
  kemas:[{dari:'sel',banyak:10,jadi:'batang'}],
  beres:r=>r.banyak('batang')===1,
  langkah:r=>r.isi('dok').some(i=>r.benda(i).rupa==='batang')
    ?{jenis:'pindah',benda:r.isi('dok').find(i=>r.benda(i).rupa==='batang'),ke:'batang'}:{jenis:'kemas',wadah:'dok'},
  umpan:()=>null,petunjuk:()=>['a','b','c']
})

test('kemasan menjaga jumlah dan identitas setiap benda',()=>{
  const soal=contoh(),p=pemain(soal)
  const awal=p.keadaan
  assert.match(p.lakukan({jenis:'pindah',benda:'sel1',ke:'batang'}).tolak,/batang penuh/)
  const h=p.lakukan({jenis:'kemas',wadah:'dok'})
  assert.equal(h.kejadian[0].dari.length,10)
  const r=soal.pembaca(p.keadaan)
  assert.equal(r.jumlah('dok'),13);assert.equal(r.banyak('dok'),4)
  const batang=h.kejadian[0].jadi
  assert.deepEqual(r.isi(batang),Object.keys(sel(10)))
  p.lakukan({jenis:'pindah',benda:batang,ke:'batang'})
  assert(p.beres)
  assert.match(p.lakukan({jenis:'buka',benda:batang}).tolak,/Tidak cukup tempat/)
  p.batal();p.lakukan({jenis:'buka',benda:batang})
  assert.deepEqual(soal.pembaca(p.keadaan).isi('dok').sort(),Object.keys(sel(13)).sort())
  while(p.riwayat.length)p.batal()
  assert.equal(p.keadaan,awal)
  assert.equal(p.batal(),null)
})

test('tukar tempat, wadah terkunci, alat dan tombol',()=>{
  const soal=wadah({
    benda:sel(3),
    wadah:{rak:{muat:3,tukar:true},peti:{muat:1,kunci:r=>r.alat('tuas')?'':'Petinya masih terkunci.'}},
    letak:{rak:['sel1','sel2','sel3']},
    alat:{tuas:{min:0,max:1},jam:{min:0,max:60,langkah:5,awal:20}},
    tekan:{kosongkan:{jalan(r,s){
      if(!r.banyak('peti'))return 'Peti sudah kosong.'
      s.b[r.isi('peti')[0]]=['rak',r.kosong('rak')]
      return [{jenis:'jatuh'}]
    }}},
    beres:()=>false,langkah:()=>null,umpan:()=>null,petunjuk:()=>['a','b','c']
  })
  const p=pemain(soal)
  p.lakukan({jenis:'pindah',benda:'sel1',ke:'rak',slot:2})
  assert.deepEqual(soal.pembaca(p.keadaan).isi('rak'),['sel3','sel2','sel1'])
  assert.equal(p.lakukan({jenis:'pindah',benda:'sel1',ke:'peti'}).tolak,'Petinya masih terkunci.')
  assert.equal(p.lakukan({jenis:'tekan',alat:'kosongkan'}).tolak,'Peti sudah kosong.')
  p.lakukan({jenis:'putar',alat:'tuas',nilai:1})
  assert(p.lakukan({jenis:'pindah',benda:'sel1',ke:'peti'}).kejadian.some(k=>k.jenis==='penuh'))
  assert.equal(p.lakukan({jenis:'pindah',benda:'sel2',ke:'peti'}).tolak,'Tempat itu sudah penuh.')
  p.lakukan({jenis:'tekan',alat:'kosongkan'})
  assert.equal(soal.pembaca(p.keadaan).banyak('rak'),3)
  p.lakukan({jenis:'putar',alat:'jam',nilai:33})
  assert.equal(p.keadaan.a.jam,35)
  assert.equal(p.lakukan({jenis:'putar',alat:'jam',nilai:900}).state.a.jam,60)
  assert(p.lakukan({jenis:'putar',alat:'jam',nilai:900}).tolak)
  assert.equal(p.lakukan({jenis:'terbang'}).tolak,'Gerakan itu tidak dikenal.')
})

test('Semua dunia episode dan tempat Main bebas bisa dimuat tanpa peramban', async () => {
  const dasar = new URL('../web/petualangan/', import.meta.url)
  for (let g = 0; g < 7; g++) for (let b = 1; b <= 6; b++) {
    const id = String(g * 6 + b).padStart(2, '0')
    for (const berkas of [`musim${g}/dunia.mjs`, `musim${g}/dunia/e${id}.mjs`])
      assert.equal(typeof (await import(new URL(berkas, dasar))).default, 'function', berkas)
  }
  for (const nama of ['laut', 'angkasa', 'pasar', 'kereta', 'ingatan', 'kastel', 'timbang', 'pola'])
    assert.equal(typeof (await import(new URL(`bebas/${nama}.mjs`, dasar))).default, 'function', nama)
  assert.equal(typeof (await import(new URL('bebas/pulau.mjs', dasar))).createBoard, 'function')
})
