import test from 'node:test'
import assert from 'node:assert/strict'
import {inventaris,sidik,verifikasiXML} from '../qa/telaah.mjs'

const {entri,berkas}=inventaris()
const entriLama=entri.filter(e=>e.ditarik)
const aktif=entri.flatMap(e=>e.audio)
const tilawah=entri.flatMap(e=>e.tilawah)
const hitung=arr=>new Set(arr).size
const jumlahAyat=arr=>hitung(arr.flatMap(a=>a.arab.map((_,i)=>a.nomorSurah+':'+(parseInt(a.ayat,10)+i))))

test('telaah mencakup 51 kartu, kedua doa, semua jalur dan enam indeks hadis',()=>{
  assert.equal(entri.length,153)
  assert.equal(hitung(entri.map(e=>e.id)),entri.length)
  assert.equal(entriLama.length,51)
  assert.equal(entriLama.filter(e=>e.asma).length,15)
  assert.equal(hitung(entriLama.filter(e=>e.asma).map(e=>e.asma.latin)),14)
  assert.equal(jumlahAyat(entriLama.map(e=>e.ayat[0])),64)
  assert.equal(jumlahAyat(entri.flatMap(e=>e.ayat)),112)
  assert.equal(jumlahAyat(tilawah.map(k=>k.teks)),138)
  assert.equal(hitung(tilawah.map(k=>k.teks.nomorSurah)),48)
  assert.throws(()=>verifikasiXML(Buffer.from('sumber yang berubah'),entri),/Versi XML/)
  for(const e of entri){
    assert.ok(e.judul&&e.fokus,e.id)
    assert.equal(e.ayat.length,e.tilawah.length)
    for(const [i,a] of e.ayat.entries()){
      const rekam=e.tilawah[i].teks
      assert.equal(rekam.nomorSurah,a.nomorSurah)
      const selisih=parseInt(a.ayat,10)-parseInt(rekam.ayat,10)
      assert.ok(selisih>=0)
      assert.deepEqual(rekam.arab.slice(selisih,selisih+a.arab.length),a.arab)
    }
    if(e.asma)assert.ok(e.ayat.some(a=>e.asma.rujukan===a.nomorSurah+':'+a.ayat))
  }
})

test('nomor kitab, bab dan urutan dalam kitab sesuai indeks Sunnah.com',()=>{
  const referensi=entri.filter(e=>e.kelompok==='Hadis')
  assert.deepEqual(referensi.map(e=>{
    assert.ok(e.dipakai.length)
    assert.equal(e.audio.length+e.ayat.length,0)
    const [{key,data,nomor}]=e.hadits
    assert.equal(e.id,key)
    return [key,data[3],data[4],nomor,data[1]]
  }),[
    ['bukhari:1',1,1,1,'Umar bin Al-Khattab'],
    ['bukhari:2856',56,46,72,'Muadz bin Jabal'],
    ['bukhari:5376',70,2,4,'Umar bin Abi Salamah'],
    ['bukhari:6410',80,68,105,'Abu Hurairah'],
    ['muslim:2664',46,8,52,'Abu Hurairah'],
    ['muslim:2734a',48,24,123,'Anas bin Malik']
  ])
})

test('paket lokal hanya menyertakan 249 narasi dan 89 tilawah yang masih dipakai',()=>{
  assert.equal(hitung(entriLama.flatMap(e=>e.audio.map(k=>k.id))),102)
  assert.equal(hitung(entriLama.map(e=>e.ditarik.id)),51)
  for(const e of entriLama){
    assert.equal(e.audio.length,2)
    assert.ok(e.audio.every(k=>k.pembaca==='Lunetta'))
    assert.ok(!e.ditarik.teks&&!berkas[e.ditarik.id])
  }
  assert.equal(hitung(aktif.map(k=>k.id)),249)
  assert.equal(hitung(tilawah.map(k=>k.id)),89)
  assert.equal(Object.keys(berkas).length,338)
  for(const k of [...aktif,...tilawah]){
    assert.ok(berkas[k.id]&&k.sampai>k.dari)
    assert.match(k.sidik,/^[a-f0-9]{64}$/)
  }
})

test('perubahan teks, dalil atau klip membatalkan hasil telaah terdahulu',()=>{
  for(const e of entri)assert.equal(sidik(e),e.versi)
  const asli=entri[0]
  for(const ubah of [
    e=>e.audio[0].teks+=' X',e=>e.ayat[0].ayat='9',e=>e.audio[0].dari++,
    e=>e.tilawah[0].sampai--,e=>e.tilawah[0].sidik='sidik baru'
  ]){
    const salin=structuredClone(asli)
    ubah(salin)
    assert.notEqual(sidik(salin),asli.versi)
  }
})
