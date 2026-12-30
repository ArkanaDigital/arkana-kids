import test from 'node:test'
import assert from 'node:assert/strict'
import {frasa} from '../web/frasa.mjs'
import {ucap} from '../web/ucapan.mjs'
import {voiceClips} from '../web/voice-map.mjs'
import {muatEpisode} from '../web/petualangan/naskah.mjs'

test('umpan rak dan lift memakai klip ratusan tanpa memecah ribuan sebagai jam',()=>{
  assert.deepEqual(frasa('guru','Lengannya berhenti di rak 493.'),['Lengannya berhenti di rak','400','93'])
  assert.deepEqual(frasa('guru','Lipat melayang di 4.793 meter. Liftnya belum kelihatan.'),
    ['Lipat melayang di','4','ribu','700','93','meter','Liftnya belum kelihatan.'])
  assert.deepEqual(frasa('guru','1.000'),['1000'])
  assert.deepEqual(frasa('guru','10.000'),['10','ribu'])
  assert.deepEqual(frasa('guru','9'.repeat(400)),[])
})

test('penolakan Kila merangkai puluhan dan satuan dari rekamannya sendiri',()=>{
  assert.deepEqual(frasa('kila','Isinya 233, tidak bisa dibagi 4 sama rata.'),
    ['Isinya','200','30','3','tidak bisa dibagi','4','sama rata'])
  assert.deepEqual(frasa('kila','Tempat itu sudah penuh.'),['Tempat itu sudah penuh.'])
})

test('pintu episode menyambungkan judul, rekaman dua kalimat dan ajakan',()=>{
  const bagian=['Tiga ketukan di Kota Balok.','Perjalanan ini belum bisa dibuka. Periksa koneksimu, lalu coba lagi.','Ketuk Coba lagi.']
  const klip=bagian.flatMap(t=>voiceClips('guru',t))
  assert.equal(klip.length,3)
  assert.deepEqual(voiceClips('guru',bagian.join(' ')),klip)
  assert.deepEqual(voiceClips('guru',bagian.join(' ')+' Kalimat asing.'),[])
})

test('pertanyaan desimal di buku menyebut bagian yang harus dijawab',()=>{
  const tanya=voiceClips('guru','0,7 sama dengan ...')
  assert.ok(tanya.length)
  assert.deepEqual(tanya,voiceClips('guru','0,7 sama dengan berapa?'))
  assert.notDeepEqual(tanya,voiceClips('guru','0,7 sama dengan'))
})

test('pemetaan mengambil angka utuh, memisahkan jam dan menjaga tokoh',()=>{
  const guru=t=>voiceClips('guru',t)
  assert.equal(guru('1500').length,1)
  assert.deepEqual(guru('1.500'),guru('1500'))
  assert.deepEqual(guru('17.10'),['pukul','17','lewat','10','menit'].flatMap(guru))
  assert.equal(guru('17.10').length,5)
  assert.deepEqual(guru('Pasang gerbong −5').slice(-1),guru('−5'))
  const teks='Isinya 233, tidak bisa dibagi 4 sama rata.'
  const kila=voiceClips('kila',teks)
  assert.equal(kila.length,7)
  assert.ok(kila.every(id=>!guru(teks).includes(id)))
  assert.deepEqual(voiceClips('tera',teks),[])
})

test('E42 mempertahankan rekaman utuh dan membacakan sisa 16 unit dengan tiga suar',async()=>{
  const q=(await muatEpisode('E42')).alur.find(l=>l.id==='rute').soal
  let s=q.awal(2),h
  function pindah(benda,ke){
    h=q.aksi(s,{jenis:'pindah',benda,ke})
    assert.ok(h.state,h.tolak)
    s=h.state
  }
  pindah('suar1','soketA1')
  pindah('suar2','soketA2')
  pindah('suar3','soketB1')
  pindah('bayangan','jalurA')
  for(let i=1;i<=3;i++)pindah('lipat','lautA'+i)
  assert.ok(q.beres(s))
  const {kata}=q.umpan(s,h.kejadian)
  assert.match(kata,/sisa 16 unit/)
  assert.deepEqual(voiceClips('guru',kata),['voices/ak-3268',...voiceClips('guru','16'),'voices/ak-3269'])
  for(const n of [20,26,30])assert.equal(voiceClips('guru',kata.replace('16',n)).length,1)
})

test('setiap angka, satuan dan pertanyaan tetap terbaca dalam urutan semula',()=>{
  const lisan=s=>s.toLowerCase().replace(/[.,?!\s]+/g,' ').trim()
  for(const teks of [
    'Mulai pukul 07.50. Tiba 08.00.',
    'Mesinnya berisi 2,05 liter. Cairannya melewati garis.',
    'Tepat di garis 1,50 liter!',
    'Semua ujung tepat di alur. Terpakai 14/24, sisanya 10/24.',
    'Timbangannya rata! Kembaliannya Rp3.200.',
    'Rp1.025.000 − Rp700.500',
    'Dari 1/2 + ? = 5/8, hitung 5/8 − 4/8.',
    'Untuk (? + 6) × 4 = 60, bagi 60 dengan 4 lalu kurangi 6.',
    'Garis 80% ada di atas tanda 36 unit.'
  ])assert.equal(lisan(frasa('guru',teks).map(ucap).join(' ')),lisan(ucap(teks)),teks)
})
