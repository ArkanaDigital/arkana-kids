// Musim 3, Bengkel Prisma. Contoh angka "Uji misi" E19–E24, cara lain yang sama benarnya, dan susunan yang keliru.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {muatEpisode} from '../web/petualangan/naskah.mjs'
import {pemain,pengacak} from '../web/petualangan/logika.mjs'
import {ucap} from '../web/ucapan.mjs'

const daftar=['E19','E20','E21','E22','E23','E24']
const coba=async id=>(await muatEpisode(id)).alur.filter(l=>l.jenis==='coba')
const ambil=async(id,babak)=>(await coba(id)).find(l=>l.id===babak).soal
const jumlah=d=>d.reduce((a,b)=>a+b,0)

/** Mainkan satu babak. Gerakan yang ditolak menggagalkan tes, kecuali lewat `ditolak`. */
function main(soal,varian=0){
  const p=pemain(soal,{varian}),r=()=>soal.pembaca(p.keadaan)
  const aksi=a=>{const h=p.lakukan(a);assert.equal(h.tolak,undefined,`${JSON.stringify(a)} ditolak: ${h.tolak}`);return h}
  return {p,aksi,
    pindah:(benda,ke,slot)=>aksi({jenis:'pindah',benda,ke,...slot===undefined?{}:{slot}}),
    putar:(alat,nilai)=>aksi({jenis:'putar',alat,nilai}),
    tekan:alat=>aksi({jenis:'tekan',alat}),
    buka:benda=>aksi({jenis:'buka',benda}),
    ditolak:a=>{const s=p.keadaan,h=p.lakukan(a);assert.equal(typeof h.tolak,'string',JSON.stringify(a));assert.equal(p.keadaan,s);return h.tolak},
    get beres(){return p.beres},get baca(){return soal.baca(p.keadaan)},
    isi:w=>r().isi(w),jumlah:w=>r().jumlah(w),luar:()=>r().luar(),
    cari:(w,nilai)=>r().isi(w).find(id=>r().benda(id).nilai===nilai)}
}
const permutasi=d=>d.length<2?[d]:d.flatMap((x,i)=>permutasi(d.filter((_,j)=>j!==i)).map(s=>[x,...s]))

test('E19 lengan: 760, 820, 880 membentuk tangga, juga dari kartu yang belum rapi',async()=>{
  const soal=await ambil('E19','lengan'),m=main(soal)
  assert.deepEqual(m.baca.peti.map(p=>p.nomor).sort(),[760,820,880])
  m.putar('ratusan',7);assert.equal(m.baca.posisi,700)
  // 7 ratusan 12 puluhan: roda puluhan diputar dua belas kali, sepuluh di antaranya menjadi satu ratusan.
  assert(m.putar('puluhan',82).kejadian.some(k=>k.jenis==='gabung'))
  assert.equal(m.baca.posisi,820);assert.deepEqual(m.baca.angka,[8,2,0])
  m.tekan('jepit')
  m.putar('puluhan',88);m.tekan('jepit')
  m.putar('puluhan',76);m.tekan('jepit')
  // Ketiganya sudah di troli, tetapi cahayanya naik turun.
  assert.equal(m.baca.peti.filter(p=>p.slot!==null).length,3);assert(!m.beres)
  const nomor=id=>m.baca.peti.find(p=>p.id===id).nomor,urutan=()=>m.isi('troli').map(nomor)
  assert.deepEqual(urutan(),[820,880,760])
  m.pindah(m.isi('troli')[2],'troli',0);assert(!m.beres)
  m.pindah(m.isi('troli')[2],'troli',1)
  assert.deepEqual(urutan(),[760,820,880]);assert(m.beres)
  m.p.batal();m.p.batal()
  m.pindah(m.isi('troli')[0],'troli',1)
  assert.deepEqual(urutan(),[880,820,760]);assert(m.beres,'tangga turun juga tangga')
})

test('E19 lengan: tidak keluar dari 0 sampai 1.000, penjepit kosong menunjukkan arah',async()=>{
  const m=main(await ambil('E19','lengan'))
  m.putar('satuan',960);assert.deepEqual(m.baca.angka,[9,6,0])
  assert.match(m.ditolak({jenis:'putar',alat:'ratusan',nilai:10}),/1\.000/)
  m.putar('puluhan',100);assert.equal(m.baca.posisi,1000)
  assert.match(m.ditolak({jenis:'putar',alat:'puluhan',nilai:101}),/ujung/)
  assert.deepEqual(m.tekan('jepit').kejadian[1],{jenis:'jepit',kosong:true,arah:-1,jarak:120})
  m.putar('ratusan',0);assert.equal(m.baca.posisi,0)
  m.ditolak({jenis:'putar',alat:'satuan',nilai:-1})
  assert.equal(m.tekan('jepit').kejadian[1].arah,1)
  m.putar('satuan',160);m.putar('ratusan',0);assert.equal(m.baca.posisi,60)
  assert.match(m.ditolak({jenis:'putar',alat:'ratusan',nilai:-1}),/ujung/)
  m.ditolak({jenis:'pindah',benda:'peti1',ke:'troli'})
  assert.equal(m.isi('troli').length,0);assert(!m.beres)
})

test('E19 lompat: 760, 820, 880, 940, 1.000 dan jalur turun 950, 900, 850, 800',async()=>{
  const soal=await ambil('E19','lompat'),m=main(soal)
  assert.deepEqual(m.baca.rak.map(r=>r.nomor),[760,820,880,940,1000])
  const uji=n=>{m.putar('pegas',n);return m.tekan('lepas')}
  uji(35);assert.deepEqual(m.baca.jejak,[795,830,865,900]);assert(!m.beres)
  const kejauhan=uji(65);assert(kejauhan.kejadian.some(k=>k.jenis==='mentok'));assert.equal(kejauhan.umpan.nada,'lebih');assert(!m.beres)
  m.putar('pegas',60);assert(!m.beres,'keretanya harus benar-benar dilepas')
  m.tekan('lepas');assert.deepEqual(m.baca.jejak,[820,880,940,1000]);assert(m.beres)
  const t=main(soal,1)
  assert.deepEqual(t.baca.rak.map(r=>r.nomor),[950,900,850,800])
  t.putar('pegas',50);t.tekan('lepas');assert(t.beres);assert.equal(t.baca.pintu,800)
  for(let v=0;v<soal.varian;v++)for(let n=5;n<=120;n+=5){
    const u=main(soal,v)
    if(n!==30)u.putar('pegas',n)
    u.tekan('lepas')
    assert(u.baca.jejak.every(x=>x>=0&&x<=1000))
    assert.equal(u.beres,n===Math.abs(soal.param(u.p.keadaan).langkah))
  }
})

test('E19: kode yang dijemput sama dengan rak yang sudah menyala di rel',async()=>{
  const lengan=await ambil('E19','lengan'),lompat=await ambil('E19','lompat')
  for(let v=0;v<lengan.varian;v++){
    const kode=lengan.baca(lengan.awal(v)).peti.map(p=>p.nomor).sort((a,b)=>a-b)
    assert.deepEqual(lompat.baca(lompat.awal(v)).rak.filter(r=>r.dikenal).map(r=>r.nomor).sort((a,b)=>a-b),kode)
  }
})

/** Kirim 196 dengan dua kubus dan empat keping yang pulang. */
const kirim196=m=>{
  m.pindah(m.cari('rak',100),'meja');m.pindah(m.cari('rak',100),'meja')
  m.buka(m.cari('meja',100));m.buka(m.cari('meja',10))
  for(let i=0;i<4;i++)m.pindah(m.cari('meja',1),'rak')
}

test('E20 angkut: 375 + 248 = 623, lalu 623 − 196 = 427',async()=>{
  const soal=await ambil('E20','angkut'),m=main(soal)
  assert.equal(m.baca.rak.jumlah,375);assert.equal(m.baca.gerbong.jumlah,248)
  for(const id of m.isi('gerbong'))m.pindah(id,'rak')
  assert.equal(m.baca.rak.jumlah,623);assert(!m.beres)
  kirim196(m)
  assert.equal(m.baca.meja.jumlah,196);assert.equal(m.baca.rak.jumlah,427);assert(m.beres)
})

test('E20 angkut: urutan lain sama benarnya, yang belum pas tidak dianggap selesai',async()=>{
  const soal=await ambil('E20','angkut')
  const dulu=main(soal)
  kirim196(dulu)
  assert.equal(dulu.baca.rak.jumlah,179);assert(!dulu.beres,'gerbongnya masih berisi')
  for(const id of dulu.isi('gerbong'))dulu.pindah(id,'rak')
  assert.equal(dulu.baca.rak.jumlah,427);assert(dulu.beres)
  // Langsung dari gerbong ke meja: 200 datang, empat keping kembali ke rak.
  const lurus=main(soal)
  lurus.pindah(lurus.cari('gerbong',200),'meja')
  assert.deepEqual(lurus.baca.soket,{banyak:196,gelap:0,tumpah:4})
  for(const id of lurus.isi('gerbong'))lurus.pindah(id,'rak')
  assert(!lurus.beres,'empat keping tidak kebagian soket')
  lurus.buka(lurus.cari('meja',100));lurus.buka(lurus.cari('meja',10))
  for(let i=0;i<4;i++)lurus.pindah(lurus.cari('meja',1),'rak')
  assert.equal(lurus.baca.rak.jumlah,427);assert(lurus.beres)
  while(lurus.p.riwayat.length){lurus.p.batal();assert.equal(jumlah(['rak','meja','gerbong'].map(w=>lurus.baca[w].jumlah)),623)}
  assert.equal(lurus.baca.gerbong.jumlah,248)
})

test('E20 periksa: 427 + 196 − 248 kembali ke 375, asalkan pinjaman Lipat juga pulang',async()=>{
  const soal=await ambil('E20','periksa'),m=main(soal)
  assert.equal(m.baca.stok,417)
  m.pindah('ganjal','rak');assert.equal(m.baca.stok,427)
  m.pindah('keluar','rak');assert.equal(m.baca.stok,623);assert(!m.beres)
  m.pindah('masuk','gerbong');assert.equal(m.baca.stok,375);assert(m.beres)
  const lupa=main(soal)
  lupa.pindah('keluar','rak');const h=lupa.pindah('masuk','gerbong')
  assert.equal(lupa.baca.stok,365);assert(!lupa.beres);assert.equal(h.umpan.nada,'kurang')
  lupa.ditolak({jenis:'pindah',benda:'ganjal',ke:'gerbong'})
  const pulang={keluar:'rak',masuk:'gerbong',ganjal:'rak'}
  for(let v=0;v<soal.varian;v++)for(const urut of permutasi(Object.keys(pulang))){
    const u=main(soal,v)
    urut.forEach((id,i)=>{u.pindah(id,pulang[id]);assert.equal(u.beres,i===2);assert(u.baca.stok>=0)})
    assert.equal(u.baca.stok,u.baca.garis)
  }
})

/** Setiap prisma ada di tepat satu tempat. */
const utuh=(m,n)=>{
  const letak=Object.values(m.p.keadaan.b)
  assert.equal(letak.length,n);assert.equal(new Set(letak.map(String)).size,n)
}

test('E21 bagi: 36 prisma pada 6 lengan menjadi 6 tiap lengan',async()=>{
  const soal=await ambil('E21','bagi'),m=main(soal)
  m.putar('genggam',6);m.tekan('bagi')
  assert.deepEqual(m.baca.isi,[6,6,6,6,6,6]);assert.equal(m.baca.sisa,0);utuh(m,36);assert(!m.beres,'rodanya belum diputar')
  m.tekan('putar');assert(m.beres)
  const satu=main(soal)
  for(let i=1;i<=6;i++){satu.tekan('bagi');assert.equal(satu.baca.sisa,36-6*i);assert.equal(satu.tekan('putar').beres,i===6)}
  assert.deepEqual(satu.baca.isi,[6,6,6,6,6,6]);utuh(satu,36)
})

test('E21 bagi: yang tidak rata oleng, lalu bisa dibetulkan satu per satu',async()=>{
  const m=main(await ambil('E21','bagi'))
  m.putar('genggam',7);m.tekan('bagi')
  assert.deepEqual(m.baca.isi,[7,7,7,7,7,1])
  const h=m.tekan('putar');assert(!m.beres);assert.equal(h.umpan.nada,'kurang');assert(h.kejadian[1].oleng.some(Boolean))
  assert.equal(m.ditolak({jenis:'tekan',alat:'bagi'}),'Bakinya sudah kosong.')
  for(let i=1;i<=5;i++)m.pindah(m.isi('lengan'+i).at(-1),'lengan6')
  utuh(m,36);m.tekan('putar');assert(m.beres)
  // 5, 7, 5, 7, 5, 7 seimbang, tetapi cahayanya tidak bertemu jadi satu lingkaran.
  m.p.batal()
  for(const i of [1,3,5])m.pindah(m.isi('lengan'+i).at(-1),'lengan'+(i+1))
  const seimbang=m.tekan('putar')
  assert.deepEqual(m.baca.isi,[5,7,5,7,5,7]);assert.deepEqual(seimbang.kejadian[1].oleng,[0,0]);assert(!m.beres)
})

test('E21 cincin: jari-jari 9 memakai 4 lengan, dan 36 : 4 = 9 cocok saat diperiksa balik',async()=>{
  const soal=await ambil('E21','cincin'),m=main(soal)
  m.putar('genggam',6);m.tekan('bagi')
  const kecil=m.tekan('putar');assert.deepEqual(kecil.kejadian[1].jari,[6,6,6,6,6,6]);assert.equal(kecil.umpan.nada,'kurang');assert(!m.beres)
  const lipat=m.putar('lengan',4)
  assert.equal(lipat.kejadian.filter(k=>k.jenis==='pindah'&&k.ke==='baki').length,12);utuh(m,36)
  m.putar('genggam',3);m.tekan('bagi')
  assert.deepEqual(m.baca.isi,[9,9,9,9]);assert.equal(m.baca.sisa,0)
  assert.equal(m.baca.terbuka*m.baca.cincin,36);assert.equal(36/m.baca.terbuka,m.baca.cincin)
  m.tekan('putar');assert(m.beres);utuh(m,36)
  const besar=main(soal)
  besar.putar('lengan',3);besar.putar('genggam',6);besar.tekan('bagi');besar.tekan('bagi')
  assert.deepEqual(besar.baca.isi,[12,12,12]);assert.equal(besar.tekan('putar').umpan.nada,'lebih');assert(!besar.beres)
  assert.match(besar.ditolak({jenis:'pindah',benda:besar.isi('lengan1')[0],ke:'lengan5'}),/dilipat/)
  const lima=main(soal)
  lima.putar('lengan',5);lima.putar('genggam',8);lima.tekan('bagi')
  assert.deepEqual(lima.baca.isi,[8,8,8,8,4]);lima.tekan('putar');assert(!lima.beres)
})

const belanja=m=>{for(const id of ['bantalan1','bantalan2','kain1'])m.pindah(id,'keranjang')}
const kembalian=(m,uang)=>{for(const n of uang)m.pindah(m.isi('kotak').find(id=>/^uangkios/.test(id)&&m.nilai(id)===n),'dompet')}
const kios=async v=>{const soal=await ambil('E22','belanja'),m=main(soal,v);m.nilai=id=>soal.pembaca(m.p.keadaan).benda(id).nilai;return m}

test('E22 belanja: Rp5.500 dibayar Rp10.000, kembali Rp4.500 dengan beberapa susunan uang',async()=>{
  for(const uang of [[2000,2000,500],[2000,1000,1000,500],[2000,1000,500,500,500]]){
    const m=await kios(0)
    belanja(m);assert.equal(m.baca.belanja,5500);assert(!m.beres)
    m.pindah('uangku1','kotak');assert.equal(m.baca.bayar,10000);assert(!m.beres,'kembaliannya belum diambil')
    kembalian(m,uang);assert.equal(m.baca.kembali,4500);assert(m.beres)
  }
  // Menambah koin Rp500 supaya kembaliannya bulat.
  const m=await kios(0)
  belanja(m);m.pindah('uangku1','kotak');m.pindah('uangku2','kotak');kembalian(m,[5000])
  assert.deepEqual([m.baca.bayar,m.baca.kembali],[10500,5000]);assert(m.beres)
})

test('E22 belanja: kelebihan, kekurangan dan barang yang keliru tidak dianggap selesai',async()=>{
  const m=await kios(0)
  belanja(m);m.pindah('uangku1','kotak')
  const lebih=(kembalian(m,[5000]),m.p.riwayat.length&&m.baca);assert.equal(lebih.selisih,-500);assert(!m.beres)
  m.pindah(m.isi('dompet').find(id=>m.nilai(id)===5000),'kotak')
  kembalian(m,[2000,2000]);assert.equal(m.baca.selisih,500);assert(!m.beres)
  while(m.p.riwayat.length){m.p.batal();assert.equal(m.jumlah('dompet')+m.jumlah('kotak'),10500+12500)}
  // Uangnya cocok, belanjaannya belum: hanya dua bantalan.
  m.pindah('bantalan1','keranjang');m.pindah('bantalan2','keranjang');m.pindah('uangku1','kotak')
  kembalian(m,[5000,1000]);assert.equal(m.baca.selisih,0);assert(!m.beres)
  assert.match(m.ditolak({jenis:'pindah',benda:'uangku2',ke:'keranjang'}),/keranjang/)
})

test('E22 poles: 14.20 ditambah 55 menit adalah 15.15',async()=>{
  const soal=await ambil('E22','poles'),m=main(soal),jam=(j,n)=>j*60+n
  assert.equal(m.baca.alarm,jam(14,20))
  m.putar('alarm',jam(15,15))
  assert.equal(m.tekan('nyala').umpan.nada,'kurang');assert.equal(m.baca.hasil,0);assert(!m.beres,'alatnya belum terpasang')
  assert.match(m.ditolak({jenis:'pindah',benda:'kain',ke:'poros'}),/poros/i)
  m.pindah('bantalan1','poros');m.pindah('bantalan2','poros');m.pindah('kain','gantungan')
  m.putar('alarm',jam(15,10));assert.equal(m.tekan('nyala').umpan.nada,'kurang');assert.deepEqual(m.baca.bening,{p:50,q:55});assert(!m.beres)
  m.putar('alarm',jam(15,20));assert.equal(m.tekan('nyala').umpan.nada,'lebih');assert.equal(m.baca.panas,5);assert(!m.beres)
  assert.match(m.putar('alarm',jam(15,15)).umpan.kata,/15\.15/);assert(!m.beres)
  m.tekan('nyala');assert(m.beres);assert.equal(m.baca.sekarang,jam(15,15))
  for(const [v,mulai,selesai] of [[1,jam(9,45),jam(10,35)],[2,jam(13,25),jam(15,0)]]){
    const s=soal.awal(v);assert.equal(soal.baca(s).alarm,mulai);assert.equal(soal.param(s).mulai+soal.param(s).sesi,selesai)
  }
})

const lebih=(a,b)=>a.p*b.q>b.p*a.q,sama=(a,b)=>a.p*b.q===b.p*a.q
test('E23 uji: 1/3 lebih lebar daripada 1/6, dan bertukar tiang tidak mengubah nilainya',async()=>{
  const soal=await ambil('E23','uji'),m=main(soal),sinar=n=>m.baca.sinar.find(s=>s.pintu===n)
  m.putar('pintu_utama',1);m.putar('pintu_pembanding',1)
  assert.deepEqual(sinar(3).bagian,{p:1,q:3});assert.deepEqual(sinar(6).bagian,{p:1,q:6})
  assert(lebih(sinar(3).lebar,sinar(6).lebar));assert(sama(sinar(3).lebar,{p:1,q:3}));assert(sama(sinar(6).lebar,{p:1,q:6}))
  assert.equal(m.baca.tumpuk.p,0);assert(!m.beres)
  const dulu=[sinar(3).lebar,sinar(6).lebar]
  m.pindah('cakram2','utama')
  assert.equal(sinar(3).w,'utama');assert.deepEqual([sinar(3).lebar,sinar(6).lebar],dulu);assert(!m.beres,'cahayanya belum ditumpuk')
  m.putar('meja',6);assert.deepEqual(m.baca.tumpuk,{p:2,q:24});assert(!m.beres)
  m.putar('meja',3);assert.deepEqual(m.baca.tumpuk,{p:4,q:24});assert(m.beres)
  m.pindah('cakram1','utama');m.putar('meja',0);assert(m.baca.masuk);assert(!m.beres,'yang sempit masih di lampu utama')
})

test('E23 uji: 2/6 menutup 1/3 dengan tepat, dan semua lingkaran sama besar',async()=>{
  const m=main(await ambil('E23','uji'))
  m.putar('meja',0);m.putar('pintu_utama',2)
  assert.match(m.putar('pintu_pembanding',1).umpan.kata,/sama/);assert(sama(m.baca.sinar[0].lebar,m.baca.sinar[1].lebar));assert(!m.beres)
  m.putar('pintu_utama',6);m.putar('pintu_pembanding',3)
  assert(m.baca.sinar.every(s=>s.lebar.p===s.lebar.q));assert(!m.beres)
  assert.match(m.ditolak({jenis:'putar',alat:'pintu_pembanding',nilai:4}),/terbuka/)
})

test('E23 utuh: 5/6 lebih besar daripada 2/6, dan satu utuh bisa dicapai dengan tiga cara',async()=>{
  const soal=await ambil('E23','utuh'),m=main(soal),lensa=(m,w)=>m.baca.lensa.find(l=>l.w===w)
  assert.deepEqual([lensa(m,'kiri').isi,lensa(m,'kanan').isi],[{p:2,q:6},{p:5,q:6}]);assert(lebih(lensa(m,'kanan').isi,lensa(m,'kiri').isi))
  m.pindah(m.isi('kiri')[0],'kanan');assert(lensa(m,'kanan').utuh);assert(!m.beres,'cahayanya masih ke lensa kiri')
  m.putar('cermin',1);assert(m.beres);assert.deepEqual(m.baca.lewat,{p:120,q:120})
  const empat=main(soal)
  for(let i=0;i<4;i++){assert(!empat.beres);empat.pindah(empat.isi('kanan')[0],'kiri')}
  assert(empat.beres)
  const campur=main(soal)
  campur.pindah('sisa1','kiri');assert.deepEqual(lensa(campur,'kiri').isi,{p:4,q:6},'1/3 sama dengan 2/6')
  campur.pindah(campur.isi('kanan')[0],'kiri');campur.pindah(campur.isi('kanan')[0],'kiri');assert(campur.beres)
})

test('E23 utuh: potongan yang terlalu lebar ditolak celah, yang terlalu sempit masih bocor',async()=>{
  const m=main(await ambil('E23','utuh'))
  m.putar('cermin',1)
  assert.match(m.ditolak({jenis:'pindah',benda:'sisa1',ke:'kanan'}),/lebar/)
  const h=m.pindah('sisa2','kanan')
  assert.equal(h.umpan.nada,'kurang');assert.deepEqual(m.baca.lewat,{p:115,q:120});assert(!m.beres)
})

test('E24 pita: 2 m = 200 cm, 1 m 20 cm + 80 cm atau 1 m + 60 cm + 40 cm',async()=>{
  const soal=await ambil('E24','pita')
  for(const susun of [[120,80],[40,100,60]]){
    const m=main(soal)
    for(const n of susun){assert(!m.beres);m.pindah(m.cari('gantungan',n),'meja')}
    assert.equal(m.baca.total,200);assert.deepEqual(m.baca.putaran,{p:200,q:200});assert(m.beres)
  }
  const m=main(soal)
  assert.equal(m.baca.tulisan.keliling,'2 m');assert.equal(m.baca.tulisan.pita.pita1,'1 m 20 cm');assert.equal(m.baca.tulisan.pita.pita3,'1 m 8 cm')
  m.pindah('pita1','meja')
  const panjang=m.baca.total;m.putar('satuan',1)
  assert.equal(m.baca.total,panjang);assert.equal(m.baca.tulisan.keliling,'200 cm');assert.equal(m.baca.tulisan.pita.pita1,'120 cm');assert.equal(m.baca.tulisan.pita.pita3,'108 cm')
  // 1 m 8 cm bukan 1 m 80 cm.
  assert.equal(m.pindah('pita3','meja').umpan.nada,'lebih');assert(!m.beres)
  m.pindah('pita1','gantungan');m.pindah(m.cari('gantungan',80),'meja');assert.equal(m.baca.total,188);assert(!m.beres)
  while(m.p.riwayat.length){m.p.batal();assert.equal(m.jumlah('meja')+m.jumlah('gantungan'),508)}
})

test('E24 timbang: 750 g + 250 g atau 750 g + 100 g + 150 g sama dengan 1 kg',async()=>{
  const soal=await ambil('E24','timbang')
  for(const [susun,lensa,acuan] of [[[250],'kiri','kanan'],[[100,150],'kiri','kanan'],[[100,100,50],'kanan','kiri']]){
    const m=main(soal)
    m.pindah('acuan',acuan);m.pindah('lensa',lensa)
    for(const n of susun){assert(!m.beres);m.pindah(m.cari('rak',n),lensa)}
    assert.deepEqual(m.baca.berat,{kiri:1000,kanan:1000});assert.equal(m.baca.miring,0);assert.equal(m.baca.sinar,0);assert(m.beres)
  }
})

test('E24 timbang: 1 kg bukan 1 g, dan lensa yang terlalu berat menurunkan sinarnya',async()=>{
  const m=main(await ambil('E24','timbang')),gram=m.cari('rak',1)
  m.pindah('lensa','kiri');m.pindah(gram,'kanan');assert(!m.beres);assert.equal(m.baca.miring,-100)
  m.pindah(gram,'rak');m.pindah('acuan','kanan')
  assert(m.baca.sinar>0,'terlalu ringan: sinarnya di atas penerima')
  m.pindah(m.cari('rak',500),'kiri');assert(m.baca.sinar<0);assert(!m.beres)
  const h=m.pindah(m.cari('rak',250),'kanan')
  assert(m.baca.datar);assert(!m.beres,'piring acuan membawa beban tambahan');assert.equal(h.umpan.nada,'maju')
  m.p.batal();m.p.batal()
  m.pindah(m.cari('rak',250),'kiri');assert(m.beres)
  m.pindah(gram,'kiri');assert(!m.beres,'lebih satu gram pun tidak datar');assert.equal(m.baca.miring,-1)
})

test('E24 kerek: soket 145 cm adalah 1 m 45 cm, dan 205 cm bukan 2 m 50 cm',async()=>{
  const soal=await ambil('E24','kerek'),m=main(soal)
  assert.equal(m.baca.tanda,'145 cm')
  m.putar('meter',1);assert.equal(m.baca.tinggi,100)
  assert.equal(m.tekan('lampu').umpan.nada,'kurang');assert(!m.beres)
  m.putar('senti',145);assert.equal(m.baca.tulisan,'1 m 45 cm');assert(!m.beres,'lampunya belum dinyalakan lagi')
  m.tekan('lampu');assert(m.beres)
  const g=main(soal)
  assert(g.putar('senti',105).kejadian.some(k=>k.jenis==='gabung'));assert.equal(g.p.keadaan.a.meter,1)
  g.putar('meter',2);assert.equal(g.baca.tinggi,205)
  g.ditolak({jenis:'putar',alat:'meter',nilai:4});g.putar('senti',205-55)
  assert.equal(g.p.keadaan.a.meter,1)
  const dua=main(soal,1)
  dua.putar('meter',2);dua.putar('senti',250);assert.equal(dua.tekan('lampu').umpan.nada,'lebih');assert(!dua.beres)
  dua.putar('senti',205);assert.equal(dua.baca.tulisan,'2 m 5 cm');dua.tekan('lampu');assert(dua.beres)
})

test('semua susunan angka tetap di rentang kelas 3',async()=>{
  const param=async(id,babak)=>{const s=await ambil(id,babak);return Array.from({length:s.varian},(_,v)=>s.param(s.awal(v)))}
  for(const p of await param('E19','lompat'))assert([p.mulai,p.mulai+p.langkah*p.lompatan].every(n=>n>=0&&n<=1000&&n%5===0))
  for(const p of await param('E20','angkut'))assert([p.masuk,p.keluar,p.awal+p.masuk].every(n=>n>=100&&n<1000)&&p.awal+p.masuk>p.keluar)
  for(const p of await param('E21','cincin'))assert([p.lengan,p.prisma/p.lengan,p.cincin,p.prisma/p.cincin].every(n=>Number.isInteger(n)&&n>=2&&n<=9))
  for(const p of await param('E22','belanja')){
    const total=2*p.harga.bantalan+p.harga.kain
    assert(total<10000&&total<p.dompet[0]&&[...p.dompet,...p.kotak,...Object.values(p.harga)].every(n=>n%100===0&&n<=10000))
    assert(p.mulai%5===0&&p.sesi%5===0&&p.mulai+p.sesi<18*60)
  }
  for(const p of await param('E23','utuh'))assert([p.sedikit,p.banyak,p.potong,...p.lain].every(n=>n>=2&&n<=10)&&p.kiri<p.kanan&&p.kanan<p.potong)
  for(const p of await param('E24','timbang'))assert([p.keliling,p.soket].every(n=>n>=100&&n<=300)&&p.acuan%1000===0&&p.acuan<=2000&&p.lensa<p.acuan)
})

for(const id of daftar)test(`${id}: umpan dan petunjuk ramah, tidak membocorkan, dan Batal mengembalikan semuanya`,async()=>{
  const rng=pengacak(19)
  const periksa=(kata,di)=>{
    assert(kata.split(/\s+/).length<=16,`${di}: terlalu panjang "${kata}"`)
    assert.match(kata,/[.!?]$/,di);assert.doesNotMatch(ucap(kata),/[\d+×÷=<>%()]|undefined|NaN/,`${di}: "${ucap(kata)}"`)
    assert.doesNotMatch(kata,/\b(salah|gagal|bodoh|jawaban|ajaib|beruntung|lagu)\b/i,di)
  }
  for(const l of await coba(id)){
    const {soal}=l,di=`${id} ${l.id}`
    assert(soal.varian>=3,di+': sedikitnya tiga susunan angka')
    // Angkanya berganti tiap main ulang, jadi tugas dan pembuka tidak boleh menyebutnya.
    for(const k of [l.tugas,...l.buka.map(k=>k.kata)])assert.doesNotMatch(k,/\d/,di)
    for(let v=0;v<soal.varian;v++){
      let n=0
      for(let s=soal.awal(v);!soal.beres(s);n++)s=soal.aksi(s,soal.langkah(s)).state
      assert(n>=2&&n<=12,`${di}: ${n} gerakan`)
      for(let i=0;i<6;i++){
        const p=pemain(soal,{varian:v}),mula=p.keadaan
        for(let j=0;j<12&&!p.beres;j++){
          const h=p.lakukan(rng.pilih(soal.mungkin(p.keadaan)))
          assert(['kurang','maju','lebih','pas'].includes(h.umpan?.nada),di);periksa(h.umpan.kata,di)
          assert.equal(h.umpan.nada==='pas',h.beres,`${di}: "${h.umpan.kata}"`)
          const bantuan=soal.petunjuk(h.state)
          bantuan.forEach(k=>periksa(k,di+' petunjuk'));assert.match(bantuan[0],/\?$/,di)
          const b=soal.baca(h.state);assert.deepEqual(JSON.parse(JSON.stringify(b)),b,di)
        }
        while(p.riwayat.length)p.batal()
        assert.equal(p.keadaan,mula)
      }
    }
  }
})

test('waktu di Bengkel Prisma hanya bergerak lewat tangan anak',()=>{
  for(const id of daftar)
    assert.doesNotMatch(readFileSync(new URL(`../web/petualangan/musim3/${id.toLowerCase()}.mjs`,import.meta.url),'utf8'),/Date|setTimeout|setInterval|Math\.random/,id)
})
