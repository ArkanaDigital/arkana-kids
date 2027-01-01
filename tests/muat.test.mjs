// Bilah muat: daftar berkasnya harus sama dengan yang benar-benar diimpor aplikasi.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import {akarMeja,akarRute,bilah,helikopter,susun,tunggu} from '../web/muat.mjs'
import {berkas} from '../web/muat-daftar.mjs'
import {daftarMuat,tautanMuat} from '../src/paket.mjs'

const web=new URL('../web/',import.meta.url),laman=readFileSync(new URL('index.html',web),'utf8')

test('daftar berkas dan tautan layar pertama sama dengan kode sekarang',()=>{
  const {berkas:kini,awal}=daftarMuat()
  assert.deepEqual(berkas,kini,'jalankan node src/paket.mjs')
  assert.ok(laman.includes(tautanMuat(awal)),'jalankan node src/paket.mjs')
  assert.equal(laman.split('rel="modulepreload"').length-1,awal.length)
  assert.ok(awal.includes('/muat.mjs')&&!awal.some(f=>/papan-3d|musim\d|\/mesin\//.test(f)),'layar pertama tetap ringan')
})

test('tiap alamat punya titik masuk yang nyata, dan dunia 3D hanya diminta oleh yang memakainya',()=>{
  const tiga=/papan-3d/
  for(const [alamat,ada] of [['/',0],['/jurnal',0],['/ipa/0',0],['/jelajah/S0-B',0],['/jelajah/A0',1],['/jelajah/B0-K',1],['/halaman',1],['/pintu',0],['/peta/3',0],['/petualangan/6/6',1],['/cerita/C01',1]]){
    const akar=akarRute(alamat),semua=susun(akar)
    for(const f of semua)assert.ok(existsSync(new URL('.'+f,web))&&berkas[f],alamat+' '+f)
    assert.equal(semua.some(f=>tiga.test(f)),!!ada,alamat)
  }
  assert.ok(akarRute('/petualangan/6/6').includes('/petualangan/musim6/dunia/e42.mjs'))
  for(const asing of ['/petualangan/7/1','/petualangan/0/9','/entah'])assert.deepEqual(akarRute(asing),[],asing)
  assert.ok(!susun(akarRute('/bonus/cuci',()=>false)).some(f=>tiga.test(f)),'pintu terkunci tidak mengunduh permainannya')
})

test('meja 3D IPA dan bengkel punya daftar berkas sendiri, di luar layar tombolnya',()=>{
  for(const [alamat,pelajaran,alat] of [['/jelajah/S0-B','B','alat-ipa'],['/jelajah/T0','T','alat-bengkel']]){
    const tombol=susun(akarRute(alamat)),meja=susun(akarMeja(pelajaran))
    for(const f of ['/vendor/papan-3d.mjs','/jalur/panggung.mjs','/jalur/'+alat+'.mjs'])assert.ok(meja.includes(f)&&berkas[f]&&!tombol.includes(f),alamat+' '+f)
  }
})

test('bilah punya nama dan nilai untuk pembaca layar, tanpa angka yang terlihat',()=>{
  const b=bilah()
  assert.match(b,/role="progressbar" aria-label="Memuat" aria-valuemin="0" aria-valuemax="100" aria-valuenow="\d+"/)
  assert.doesNotMatch(b.replace(/<[^>]+>/g,''),/\S/)
  assert.match(tunggu('Membuka peta…'),/<p role="status">Membuka peta…<\/p>/)
  assert.notEqual(helikopter(true),helikopter(false))
})
