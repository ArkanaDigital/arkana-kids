import test from 'node:test'
import assert from 'node:assert/strict'
import {karya} from '../web/jalur/karya-isi.mjs'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {awal,langkah,meja,pulih,tutup} from '../web/jalur/bengkel-model.mjs'
import {adegan,benda} from '../web/jalur/bengkel-gambar.mjs'
import {tanda,suaraTanda,pelajaran,rujukan,hadis} from '../web/jalur/tauhid-sumber.mjs'
import {ids} from '../web/jalur/progres.mjs'
import {jenisTauhid} from '../web/jalur/tauhid-isi.mjs'
import {lines} from '../web/jalur/dialog.mjs'
import {rekaman} from '../web/petualangan/tilawah.mjs'

const lanjut=(s,...pilihan)=>pilihan.reduce((d,a)=>{
  const hasil=langkah(d,a)
  assert.ok(hasil,`${s.id} ${d.tahap} ${a} ditolak`)
  return hasil
},s)
const main=(id,...pilihan)=>lanjut(awal(id),...pilihan)

for(const id of Object.keys(pelajaran))test(id+' bisa diselesaikan dan dipulihkan pada tiga susunan benda',()=>{
  for(let v=0;v<3;v++){
    let s=awal(id,v)
    for(let n=0;n<32;n++){
      const salin=structuredClone(s)
      const t=meja(s)
      assert.equal(new Set(t.alat.map(a=>a.id)).size,t.alat.length)
      for(const a of t.alat)if(a.objek)assert.match(benda(s,a.objek),/^<svg/)
      assert.doesNotMatch(adegan(s),/undefined|NaN|<img|<script/)
      const aksi=s.beres?'lanjut':t.sorot
      const k=langkah(s,aksi)
      assert.deepEqual(s,salin)
      assert.ok(k,id+'/'+aksi)
      s=pulih(id,v,{...JSON.parse(JSON.stringify(k)),jawaban:'tidak disimpan'})
      assert.deepEqual(k,s)
      assert.doesNotMatch(Object.keys(s).join(' '),/jawab|nilai|iman|ibadah|skor|rekaman|niat/i)
      if(s.beres&&tutup(s))break
    }
    assert.ok(s.beres&&tutup(s))
    assert.equal(langkah(s,'lanjut'),null)
    assert.deepEqual(pulih(id,v,{...s,tahap:9}),awal(id,v))
    assert.deepEqual(pulih(id,v,null),awal(id,v))
  }
})

test('T0 air di baki tetap bisa diambil setelah muat ulang maupun salah pilih gelas',()=>{
  const tumpah=main('T0','tuang','tuang')
  assert.equal(tumpah.baki,1)
  assert.equal(langkah(tumpah,'tegak'),null)
  const dua=lanjut(pulih('T0',0,tumpah),'balik','tegak','lanjut')
  assert.equal(langkah(dua,'tuang'),null)
  const akhir=lanjut(dua,'gelas0','tuang','balik','gelas1','tuang','tegak')
  assert.deepEqual([akhir.a,akhir.b,akhir.baki,akhir.kendi],[1,1,0,0])
  assert.deepEqual(pulih('T0',0,{...dua,kendi:2}),awal('T0'))
})

test('T1 lentera perlu sambungan dan jam mekanis tidak memakai baterai',()=>{
  assert.equal(langkah(main('T1','daya'),'uji'),null)
  const jam=main('T1','kabel','daya','uji','lanjut','buka')
  assert.equal(langkah(jam,'daya'),null)
  assert.equal(langkah(jam,'putar'),null)
  assert.ok(lanjut(jam,'roda','putar').beres)
})

test('T2 tutup tertahan saat terlalu penuh dan wadah tersegel tidak ikut rak kosong',()=>{
  const penuh=main('T2','a')
  assert.equal(langkah(penuh,'tutup'),null)
  const utuh=lanjut(penuh,'a','b','tutup','lanjut','wadah0')
  assert.equal(langkah(utuh,'rak'),null)
  const simpan=lanjut(utuh,'simpan')
  assert.equal(langkah(simpan,'simpan'),null)
  assert.equal(langkah(simpan,'wadah0'),null)
  assert.equal(simpan.simpan,1)
})

test('T3 tanggal, arah jarum, dan tanda pantul memberi bukti yang berbeda',()=>{
  assert.equal(langkah(main('T3','cap'),'peta1'),null)
  const awal=main('T3','cap','cap-dermaga')
  assert.equal(langkah(awal,'peta0'),null)
  const gerak=lanjut(awal,'peta1','putar','cocok','lanjut','arah')
  assert.equal(langkah(gerak,'cocok'),null)
  const gelap=lanjut(gerak,'laci','cocok','lanjut')
  assert.equal(langkah(gelap,'jalan1'),null)
  assert.ok(lanjut(gelap,'sorot','jalan1').beres)
})

test('T4 tidak ada salinan, pengamatan baru tidak mengisi kolom lama',()=>{
  const catat=lanjut(awal('T4',2),'kosong','lanjut','arsip','ukur')
  assert.equal(langkah(catat,'lama'),null)
  assert.ok(lanjut(catat,'baru').beres)
  assert.ok(lanjut(catat,'belum').beres)
  assert.doesNotMatch(adegan(catat),/\p{Script=Arabic}/u)
})

test('T5 meter tidak bisa memastikan niat, laporan bisa diperbaiki',()=>{
  const bocor=main('T5','depan','panel','uji')
  assert.equal(bocor.beres,false)
  const cek=lanjut(bocor,'balik','uji','lanjut','depan','balik')
  assert.equal(langkah(cek,'lalu'),null)
  assert.equal(langkah(cek,'simpan'),null)
  const akhir=lanjut(cek,'dugaan','simpan','lanjut')
  assert.equal(langkah(akhir,'kembali'),null)
  assert.ok(lanjut(akhir,'nilai','kembali').beres)
})

test('T6 dua gangguan dan dua status dermaga dapat diselesaikan dari pos dengan Tanda setara',()=>{
  const hasil=new Set()
  for(let varian=0;varian<3;varian++)for(const rute of ['rute0','rute1']){
    const pos=lanjut(awal('T6',varian),'bekal','tanda',rute,'pos','lanjut')
    assert.equal(langkah(pos,rute),null)
    const ukur=lanjut(pos,'ukur')
    assert.equal(langkah(ukur,ukur.angin?'rute1':'rute0'),null)
    const izin=lanjut(ukur,ukur.angin?'rute0':'rute1','lanjut','izin')
    assert.equal(langkah(izin,izin.tertutup?'antar':'titip'),null)
    const akhir=izin.tertutup?lanjut(izin,'titip','alat','kirim'):lanjut(izin,'antar','kirim')
    assert.equal(akhir.akhir,izin.tertutup?'B':'A')
    hasil.add(String(akhir.angin)+akhir.akhir)
    assert.ok(tanda('T6',akhir).includes(lines['T6-15'].text))
  }
  assert.equal(hasil.size,4)
})

test('52 Tanda setelah kegiatan, sumber pendamping dapat dibaca luring tanpa penilaian atau tilawah sintetis',()=>{
  // Game Tauhid, kisah dan karya memakai kartunya sendiri, diuji di kisah.test.mjs dan karya.test.mjs.
  const lama=ids.filter(id=>!jenisTauhid[id[0]]&&!karya[id])
  assert.equal(lama.length,52)
  assert.equal(Object.keys(pelajaran).length,7)
  for(const id of lama){
    const html=tanda(id)
    assert.match(html,/lang="ar" dir="rtl"/)
    assert.match(html,/https:\/\/quran.com\/reciters\/174/)
    assert.match(html,/https:\/\/tanzil.net\/#/)
    assert.match(html,/masih menunggu telaah ahli/)
    assert.doesNotMatch(html,/undefined|Kemenag|<audio|<input|<textarea|nilai iman/i)
    assert.doesNotMatch(html,/data-ucap|speechSynthesis/)
    const tombol=html.match(/<button\b[^>]*>/gi)
    assert.deepEqual(tombol,rujukan[id.slice(0,2)][0].map(a=>
      `<button type="button" data-tilawah="${rekaman(a).file}" aria-pressed="false">`))
    const urut=suaraTanda(id).map(k=>lines[k])
    const tanya=urut.findLast(x=>x.text.endsWith('?'))
    const renungan=urut.find(x=>x.text.includes('Allah'))
    assert.ok(tanya&&renungan,id)
    assert.ok(html.indexOf(renungan.text)<html.indexOf(tanya.text),id)
    for (const {text,clip} of urut){
      assert.ok(html.includes(text),id)
      assert.doesNotMatch(text,/\p{Script=Arabic}/u)
      assert.ok(text.split(/\s+/).length<=26)
      assert.ok(clip.startsWith('voices/'))
    }
  }
})

test('rujukan lengkap dan sidik dalil mencegah perubahan diam-diam',()=>{
  const semua=Object.values(rujukan).flatMap(([,hr=[]])=>hr)
  assert.deepEqual([...new Set(semua)].sort(),Object.keys(hadis).sort())
  for(const key of semua){
    assert.match(key,/^(bukhari|muslim):\d+a?$/)
    assert.ok(hadis[key].length===6&&hadis[key].every(Boolean))
  }
  const data=readFileSync(new URL('../web/petualangan/tanda-ayat.mjs',import.meta.url),'utf8')
  assert.match(data,/Copyright \(C\) 2007-2026 Tanzil Project/)
  // Bahasa memakai satu ayat yang sama dengan S1 untuk semua kelas, tanpa hadis.
  const lama=Object.fromEntries(Object.entries(rujukan).filter(([k])=>k[0]!=='B'))
  for(let g=0;g<7;g++)assert.deepEqual(rujukan['B'+g],rujukan.S1)
  const sidik=createHash('sha256').update(JSON.stringify([hadis,lama])).digest('hex')
  assert.equal(sidik,'1a50ec03c791adc070e59b8efd254677c40b71fde10144ec1ca1f99e71d97859')
})
