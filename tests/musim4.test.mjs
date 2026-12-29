// Contoh angka di backlog untuk musim 4 (E25–E30), termasuk cara lain yang sah dan susunan yang belum benar.
import test from 'node:test'
import assert from 'node:assert/strict'
import {muatEpisode} from '../web/petualangan/naskah.mjs'
import {pemain,pengacak} from '../web/petualangan/logika.mjs'

const daftar=['E25','E26','E27','E28','E29','E30']
const episode=Object.fromEntries(await Promise.all(daftar.map(async id=>[id,await muatEpisode(id)])))
const babak=daftar.flatMap(id=>episode[id].alur.filter(l=>l.jenis==='coba').map(l=>({...l,di:`${id}/${l.id}`})))
const urut=n=>Array.from({length:n},(_,i)=>i+1)

/** Satu babak yang sedang dimainkan. Gerakan yang ditolak langsung menggagalkan tes, kecuali lewat `tolak`. */
function mulai(id,coba,varian=0){
  const {di,soal}=babak.find(b=>b.di===`${id}/${coba}`),p=pemain(soal,{varian})
  const lakukan=a=>{
    const h=p.lakukan(a)
    assert.equal(h.tolak,undefined,`${di} ${JSON.stringify(a)} ditolak: ${h.tolak}`)
    return h
  }
  return {
    soal,p,lakukan,
    pindah:(benda,ke,slot)=>lakukan({jenis:'pindah',benda,ke,...slot===undefined?{}:{slot}}),
    putar:(alat,nilai)=>lakukan({jenis:'putar',alat,nilai}),
    tekan:alat=>lakukan({jenis:'tekan',alat}),
    kemas:wadah=>lakukan({jenis:'kemas',wadah}),
    buka:benda=>lakukan({jenis:'buka',benda}),
    tolak(a){const h=p.lakukan(a);assert.equal(typeof h.tolak,'string',`${JSON.stringify(a)} seharusnya ditolak`);return h.tolak},
    batalSemua(tiap=()=>{}){while(p.riwayat.length){p.batal();tiap()}},
    get baca(){return soal.baca(p.keadaan)},
    get beres(){return p.beres}
  }
}

// E25 -------------------------------------------------------------------------------------------------

test('E25 naik 520 meter dengan tiga susunan modul yang berbeda',()=>{
  const cara={
    'lima ratusan dan dua puluhan':g=>{for(const n of urut(5))g.pindah('c100_'+n,'lift');for(const n of urut(2))g.pindah('c10_'+n,'lift')},
    'empat ratusan dan dua belas puluhan':g=>{
      for(const n of urut(4))g.pindah('c100_'+n,'lift')
      g.buka('c100_5')
      for(const id of g.baca.istirahat[10].slice(0,12))g.pindah(id,'lift')
    },
    'satu ribuan naik lalu 480 meter istirahat':g=>{
      g.pindah('c1000_1','lift')
      assert.equal(g.baca.tinggi,10480);assert(!g.beres,'lewat dari cincin')
      for(const id of [...g.baca.tabung[100].slice(0,4),...g.baca.tabung[10].slice(0,8)])g.pindah(id,'rak')
    }
  }
  for(const [nama,jalan] of Object.entries(cara)){
    const g=mulai('E25','naik')
    assert.equal(g.baca.tinggi,9480);assert.equal(g.baca.selisih,520)
    jalan(g)
    assert.equal(g.baca.tinggi,10000,nama)
    assert(!g.beres,`${nama}: masih banyak modul, belum satu`)
    while(!g.beres){g.kemas('lift');assert.equal(g.baca.tinggi,10000,'mengemas tidak menggerakkan lift')}
    assert.deepEqual(Object.values(g.baca.tabung).map(t=>t.length),[0,0,0,0,1],nama)
  }
})

test('E25 turun 250 meter dari satu modul 10.000, juga sesudah terlanjur lewat',()=>{
  const g=mulai('E25','turun'),semua=()=>assert.equal(g.baca.tinggi+Object.values(g.baca.istirahat).flat().reduce((n,id)=>n+g.soal.pembaca(g.p.keadaan).benda(id).nilai,0),10000)
  g.buka('puncak');g.buka(g.baca.tabung[1000][0])
  assert.equal(g.baca.tinggi,10000,'membuka modul tidak menggerakkan lift')
  for(const id of g.baca.tabung[100].slice(0,3))g.pindah(id,'rak')
  assert.equal(g.baca.tinggi,9700);assert(!g.beres);semua()
  assert.equal(g.soal.umpan(g.p.keadaan,[]).nada,'lebih')
  g.buka(g.baca.istirahat[100][0])
  for(const id of g.baca.istirahat[10].slice(0,5))g.pindah(id,'lift')
  assert.equal(g.baca.tinggi,9750);assert(g.beres);semua()

  const h=mulai('E25','turun')
  h.buka('puncak');h.buka(h.baca.tabung[1000][0]);h.buka(h.baca.tabung[100][0])
  for(const id of [...h.baca.tabung[100].slice(0,2),...h.baca.tabung[10].slice(0,5)])h.pindah(id,'rak')
  assert(h.beres)
})

test('E25 punya batas atas dan bawah, dan Batal mengembalikan tinggi serta jumlah modul',()=>{
  const g=mulai('E25','naik'),lintasan=[g.baca.tinggi]
  for(const id of [...urut(6).map(n=>'c100_'+n),...urut(4).map(n=>'c10_'+n),'c1_1','c1_2','c1000_1']){g.pindah(id,'lift');lintasan.push(g.baca.tinggi)}
  assert.equal(g.baca.tinggi,9480+1642);assert.equal(g.baca.tinggi,g.baca.puncak);assert(!g.beres)
  g.batalSemua(()=>{lintasan.pop();assert.equal(g.baca.tinggi,lintasan.at(-1));assert.equal(g.baca.puncak,11122)})
  assert.equal(g.baca.tinggi,9480)
  for(const id of Object.values(g.baca.tabung).flat())g.pindah(id,'rak')
  assert.equal(g.baca.tinggi,0);assert(!g.beres)

  const t=mulai('E25','terbang')
  t.tolak({jenis:'putar',alat:'ribuan',nilai:-1})
  t.putar('ribuan',9);t.tolak({jenis:'putar',alat:'ribuan',nilai:10})
  t.putar('puluhan',9);t.putar('ratusan',4)
  assert.equal(t.baca.tinggi,9490);assert(!t.beres)
  assert.equal(t.soal.umpan(t.p.keadaan,[]).nada,'lebih')
  t.putar('puluhan',8);assert(t.beres)
})

// E26 -------------------------------------------------------------------------------------------------

test('E26 gerbang sesudah penggabung menyalin semuanya, di satu jalur hanya jalur itu',()=>{
  const g=mulai('E26','kubah')
  g.pindah('muatan1','jalurAtas');g.pindah('muatan2','jalurBawah')
  assert.equal(g.baca.tulisan,'6 + 4 × 3');assert.equal(g.baca.energi,18);assert(!g.beres)
  g.pindah('gerbang1','atas')
  assert.equal(g.baca.tulisan,'6 × 3 + 4');assert.equal(g.baca.energi,22);assert(!g.beres)
  g.pindah('gerbang1','akhir')
  assert.equal(g.baca.tulisan,'(6 + 4) × 3');assert.equal(g.baca.energi,30);assert(g.beres)
  g.pindah('gerbang2','bawah')
  assert.equal(g.baca.energi,42);assert(!g.beres,'energi berlebih bukan jawaban')

  const h=mulai('E26','kubah')
  h.pindah('gerbang1','akhir');h.pindah('muatan1','jalurBawah');h.pindah('muatan2','jalurAtas')
  assert.equal(h.baca.tulisan,'(4 + 6) × 3');assert(h.beres,'muatan boleh bertukar jalur')
  assert.match(h.tolak({jenis:'pindah',benda:'muatan1',ke:'akhir'}),/gerbang/)
})

test('E26 memperlihatkan 30 dan 18 berdampingan, dengan dua cara yang berbeda',()=>{
  const cocok=g=>{
    assert.equal(g.baca.keKubah,30);assert.equal(g.baca.keMotor,18);assert(g.beres)
    assert.deepEqual([g.baca.kiri.tulisan,g.baca.kanan.tulisan].sort(),['(6 + 4) × 3','6 + 4 × 3'])
  }
  const a=mulai('E26','motor')
  a.pindah('gerbang1','kiriAkhir')
  assert.equal(a.baca.keKubah,30);assert.equal(a.baca.keMotor,30);assert(!a.beres,'motor kecil kelebihan energi')
  a.pindah('gerbang2','kananBawah');cocok(a)

  const b=mulai('E26','motor')
  b.pindah('gerbang1','kiriBawah')
  assert.equal(b.baca.keKubah,18);assert.equal(b.baca.keMotor,30);assert(!b.beres,'hasilnya masih tertukar')
  b.putar('wesel',1);cocok(b)
  b.batalSemua();assert.equal(b.baca.keKubah,22)
})

test('E26 dua gerbang: isi kurung selesai dulu, dan hanya satu letak yang pas',()=>{
  const g=mulai('E26','putar')
  assert.match(g.tolak({jenis:'pindah',benda:'muatan1',ke:'rak'}),/terkunci/)
  g.pindah('gerbang1','bawah')
  assert.equal(g.baca.energi,18)
  g.pindah('gerbang2','akhir')
  assert.equal(g.baca.tulisan,'(6 + 4 × 3) × 2');assert.equal(g.baca.energi,36);assert(g.beres)
  for(let v=0;v<g.soal.varian;v++){
    let pas=0
    for(const a of ['atas','bawah','akhir','rak'])for(const b of ['atas','bawah','akhir','rak']){
      if(a===b&&a!=='rak')continue
      const h=mulai('E26','putar',v)
      if(a!=='rak'||b!=='rak')for(const [benda,ke] of [['gerbang1','rak'],['gerbang2',b],['gerbang1',a]])if(h.soal.pembaca(h.p.keadaan).di(benda)!==ke)h.pindah(benda,ke)
      pas+=h.beres
    }
    assert.equal(pas,1,`varian ${v}`)
  }
})

// E27 -------------------------------------------------------------------------------------------------

test('E27 pertemuan pertama ada di 12, bukan di garis berangkat dan bukan di 24',()=>{
  const g=mulai('E27','jejak')
  g.putar('sumbu',26)
  assert.deepEqual(g.baca.lubangKecil,[4,8,12,16,20,24]);assert.deepEqual(g.baca.lubangBesar,[6,12,18,24])
  assert.deepEqual(g.baca.sejajar,[12,24])
  for(const [di,kaki,laci] of [[0,[false,false],'tutup'],[4,[true,false],'tutup'],[6,[false,true],'tutup'],[7,[false,false],'tutup'],[24,[true,true],'kosong']]){
    g.pindah('pasak','pita',di)
    assert.deepEqual(g.baca.kaki,kaki,`pasak di ${di}`);assert.equal(g.baca.laci,laci);assert(!g.beres,`pasak di ${di}`)
  }
  g.pindah('pasak','pita',12)
  assert.equal(g.baca.laci,'isi');assert(g.beres)
})

test('E27 pasak boleh jadi dugaan, jejak menetap saat roda diputar balik',()=>{
  const g=mulai('E27','jejak')
  g.pindah('pasak','pita',12);assert(!g.beres,'rodanya belum sampai')
  const h=g.putar('sumbu',12)
  assert.deepEqual(h.kejadian.filter(k=>k.jenis==='lubang').map(k=>k.di),[4,6,8,12,12])
  assert.equal(h.kejadian.at(-1).jenis,'temu');assert(g.beres)
  g.putar('sumbu',3);assert.equal(g.baca.jejak,12);assert(g.beres)
  g.p.batal();g.p.batal();assert.equal(g.baca.jejak,0);assert(!g.beres)
  for(const [v,temu] of [[1,18],[2,20]]){
    const h=mulai('E27','jejak',v)
    h.putar('sumbu',temu);h.pindah('pasak','pita',temu);assert(h.beres,`varian ${v}`)
  }
})

test('E27 24 keping punya empat bentuk, putaran dan bentuk bercelah tidak menambah',()=>{
  const g=mulai('E27','petak'),sorot=lebar=>{if(g.baca.lebar!==lebar)g.putar('lebar',lebar);g.tekan('sorot');return [g.baca.sorot.hasil,g.baca.bentuk.length]}
  assert.equal(g.baca.bingkai,4)
  assert.deepEqual(sorot(5),['celah',0]);assert.equal(g.baca.sisa,4)
  assert.deepEqual(sorot(8),['baru',1])
  assert.deepEqual(sorot(3),['sama',1],'3×8 adalah 8×3 yang diputar')
  assert.deepEqual(sorot(8),['sama',1])
  assert.deepEqual(sorot(24),['baru',2]);assert.deepEqual(sorot(1),['sama',2])
  assert.deepEqual(sorot(7),['celah',2])
  assert.deepEqual(sorot(12),['baru',3]);assert.deepEqual(sorot(2),['sama',3]);assert(!g.beres)
  assert.deepEqual(sorot(4),['baru',4]);assert(g.beres)
  assert.deepEqual(g.baca.bentuk.map(b=>[b.sisi,b.panjang]),[[1,24],[2,12],[3,8],[4,6]])
  g.batalSemua();assert.equal(g.baca.bentuk.length,0)
})

// E28 -------------------------------------------------------------------------------------------------

test('E28 2/3 = 4/6 = 6/9, sedangkan 3/6 lebih terang dan 5/6 lebih redup',()=>{
  const g=mulai('E28','terang')
  g.pindah('cakram6','bingkai',0)
  for(const [tutup,banding] of [[3,-1],[5,1],[4,0]]){g.putar('pelat6',tutup);assert.equal(g.baca.banding,banding,`${tutup}/6`)}
  assert(g.beres)
  const kejadian=g.putar('arah',5).kejadian
  assert.equal(g.baca.banding,0);assert(g.beres,'memutar cakram tidak mengubah terangnya')
  assert.equal(kejadian[0].alat,'arah')
  g.pindah('cakram9','bingkai',0);assert(!g.beres)
  g.putar('pelat9',6);assert(g.beres,'6/9 juga senilai')
})

test('E28 cakram empat sektor dan cakram yang lebih kecil tidak pernah menyamai',()=>{
  for(let v=0;v<3;v++){
    const g=mulai('E28','terang',v),[empat]=g.soal.param(g.p.keadaan).sektor
    for(const n of urut(empat)){g.putar('pelat'+empat,n);assert(!g.beres,`varian ${v}: ${n}/${empat}`)}
    g.pindah('cakramKecil','bingkai',0)
    assert(g.tolak({jenis:'putar',alat:'pelat'+empat,nilai:1}))
    for(const n of urut(g.baca.kanan.sektor)){g.putar('pelatKecil',n);assert(!g.beres);assert.equal(g.baca.banding,-1,'cahaya lolos lewat tepinya')}
  }
})

test('E28 12/18 disederhanakan jadi 2/3 tanpa mengubah luas arsiran',()=>{
  const g=mulai('E28','garis'),lepas=(...ids)=>ids.forEach(id=>{g.pindah(id,'baki');assert.equal(g.baca.petakArsir/g.baca.petak,2/3)})
  assert.equal(g.baca.pecahan,'12/18')
  lepas('tegak1');assert.equal(g.baca.pecahan,'','bagiannya tidak sama besar');assert(!g.beres)
  lepas('tegak2');assert.equal(g.baca.pecahan,'4/6');assert(!g.beres,'4/6 senilai, tetapi belum paling sederhana')
  lepas('datar4');assert(g.baca.campur);assert(!g.beres)
  lepas('datar2');assert(g.baca.campur)
  lepas('datar1');assert(!g.beres)
  g.pindah('datar4','datar',1);g.pindah('datar3','datar',3);assert(!g.beres)
  lepas('datar5');assert.equal(g.baca.pecahan,'2/3');assert(g.beres)
  g.batalSemua();assert.equal(g.baca.pecahan,'12/18')

  const h=mulai('E28','garis')
  for(const id of ['datar5','datar3','datar1'])h.pindah(id,'baki')
  assert.equal(h.baca.pecahan,'6/9');assert(!h.beres)
  h.pindah('tegak1','baki');h.pindah('tegak2','baki');assert(h.beres,'urutan melepasnya bebas')
})

// E29 -------------------------------------------------------------------------------------------------

test('E29 3×8 kekurangan pagar 2 meter, 4×6 dan 6×4 cukup dengan luas yang sama',()=>{
  const g=mulai('E29','pagar')
  assert.deepEqual([g.baca.lebar,g.baca.baris,g.baca.luas,g.baca.keliling],[8,3,24,22])
  g.putar('pagar',20)
  assert.equal(g.baca.terbuka,2);assert.equal(g.baca.gulungan,0);assert(!g.baca.rapat)
  g.tolak({jenis:'putar',alat:'pagar',nilai:22})
  g.pindah('teleskop','tengah');assert(!g.beres,'angin masih masuk')
  assert.match(g.tolak({jenis:'putar',alat:'lebar',nilai:6}),/troli/)
  g.pindah('teleskop','troli');g.putar('lebar',6)
  assert.deepEqual([g.baca.baris,g.baca.luas,g.baca.keliling],[4,24,20]);assert(!g.beres)
  g.pindah('teleskop','tengah');assert(g.beres)

  const h=mulai('E29','pagar')
  h.putar('lebar',4);h.pindah('teleskop','tengah');assert(!h.beres,'pagarnya masih tergulung')
  h.putar('pagar',20);assert.deepEqual([h.baca.baris,h.baca.keliling],[6,20]);assert(h.beres,'bentuk yang diputar juga benar')
})

test('E29 lantai berlubang ditolak dan pagar hanya mengikuti tepi luar',()=>{
  const g=mulai('E29','pagar')
  g.putar('lebar',5);g.putar('pagar',20);g.pindah('teleskop','tengah')
  assert.deepEqual([g.baca.sisa,g.baca.keliling,g.baca.rapat],[4,20,true]);assert(!g.beres,'satu sudutnya bolong')
  // Panjang garis luar dihitung ulang dari titik sudutnya, termasuk lekuk baris terakhir.
  for(let v=0;v<3;v++)for(let l=3;l<=12;l++){
    const h=mulai('E29','pagar',v)
    if(h.baca.lebar!==l)h.putar('lebar',l)
    const {tepi,keliling,luas,penuh}=h.baca,sisi=tepi.map(([x,y],i)=>{const [a,b]=tepi[(i+1)%tepi.length];return [a-x,b-y,x*b-a*y]})
    assert.equal(sisi.reduce((n,[x,y])=>n+Math.abs(x)+Math.abs(y),0),keliling)
    assert.equal(Math.abs(sisi.reduce((n,s)=>n+s[2],0))/2,luas,'luas tidak pernah berubah')
    assert.equal(penuh,luas%l===0)
  }
})

test('E29 tali 20 meter memuat 16, 21, 24, lalu 25 ubin',()=>{
  const g=mulai('E29','tali')
  g.pindah('tumpukan','landasan')
  const luas=[[2,16],[3,21],[4,24],[6,24],[8,16],[9,9]]
  for(const [l,n] of luas){if(g.baca.lebar!==l)g.putar('lebar',l);assert.equal(g.baca.luas,n);assert.equal(2*(g.baca.lebar+g.baca.panjang),20);assert.equal(g.baca.sisa,25-n);assert(!g.beres)}
  g.putar('lebar',5);assert.equal(g.baca.luas,25);assert(g.baca.persegi);assert(g.beres)
})

// E30 -------------------------------------------------------------------------------------------------

test('E30 utara 25 dan selatan 28, antena baru benar sesudah tabel, skala dan arahnya tepat',()=>{
  const g=mulai('E30','grafik')
  g.putar('antena',1)
  g.pindah('tabungUtaraPagi','selatanPagi');g.pindah('tabungSelatanPagi','utaraPagi')
  g.pindah('tabungUtaraSore','utaraSore');g.pindah('tabungSelatanSore','selatanSore')
  g.putar('skala',2)
  assert.equal(g.baca.cocok.utaraPagi,false);assert(!g.beres,'dua tabung tertukar')
  g.pindah('tabungUtaraPagi','utaraPagi',0)
  assert.deepEqual([g.baca.utara.isi,g.baca.selatan.isi],[[18,7],[12,16]])
  assert.deepEqual([g.baca.utara.jumlah,g.baca.selatan.jumlah],[25,28]);assert(g.beres)
  g.putar('skala',1);assert(!g.beres);assert(g.baca.selatan.tinggi[0]+g.baca.selatan.tinggi[1]<g.baca.utara.tinggi[0]+g.baca.utara.tinggi[1],'skala yang berbeda menipu mata')
  g.putar('skala',2);g.putar('antena',0);assert(!g.beres,'utara hanya unggul di pagi hari')
})

test('E30 tiga kilatan pindah ke utara, totalnya tetap 53 dan antena harus diputar lagi',()=>{
  const g=mulai('E30','kilatan'),total=()=>[g.baca.utara.jumlah,g.baca.selatan.jumlah]
  assert.deepEqual(total(),[25,28]);assert.equal(g.baca.semua,53);assert.equal(g.baca.antena,'selatan')
  for(const [i,b] of ['suar3','suar1','suar2'].entries()){
    assert(!g.beres);g.pindah(b,'utara')
    assert.deepEqual(total(),[26+i,27-i]);assert.equal(g.baca.semua,53)
  }
  assert.deepEqual([g.baca.utara.isi,g.baca.selatan.isi],[[18,10],[12,13]])
  assert(!g.beres,'antena masih menghadap selatan');assert.equal(g.baca.menara,'kedip')
  g.putar('antena',0);assert(g.beres);assert.equal(g.baca.menara,'nyala')
  g.batalSemua(()=>assert.equal(g.baca.semua,53));assert.deepEqual(total(),[25,28])

  const h=mulai('E30','kilatan')
  h.putar('antena',0);h.pindah('suar4','utara')
  assert.deepEqual(h.baca.tersesat.includes('suar4'),true)
  for(const n of urut(3))h.pindah('suar'+n,'utara')
  assert(!h.beres,'kilatan selatan ikut terbawa');h.pindah('suar4','selatan');assert(h.beres,'antena boleh diputar lebih dulu')
})

test('E30 urutan terbanyak berbalik di setiap varian',()=>{
  for(let v=0;v<3;v++){
    const g=mulai('E30','kilatan',v),{utara,selatan}=g.baca
    assert(utara.isi[0]>selatan.isi[0],'pagi utara lebih terang');assert(utara.jumlah<selatan.jumlah)
    while(!g.beres)g.lakukan(g.soal.langkah(g.p.keadaan))
    assert(g.baca.utara.jumlah>g.baca.selatan.jumlah)
    assert.equal(g.baca.utara.jumlah+g.baca.selatan.jumlah,utara.jumlah+selatan.jumlah)
  }
})

// Semua babak -------------------------------------------------------------------------------------------

test('musim 4 bisa disimpan di tengah babak lalu diselesaikan, termasuk riwayat Batal',()=>{
  const salin=x=>JSON.parse(JSON.stringify(x))
  for(const {di,soal} of babak)for(let v=0;v<soal.varian;v++){
    const acak=pengacak(v+7),p=pemain(soal,{varian:v})
    for(let i=0;i<5;i++)p.lakukan(acak.pilih(soal.mungkin(p.keadaan)))
    const q=pemain(soal,{keadaan:salin(p.keadaan),riwayat:salin(p.riwayat)})
    assert.deepEqual(soal.baca(q.keadaan),soal.baca(p.keadaan),di)
    q.batal();p.batal();assert.deepEqual(q.keadaan,p.keadaan)
    for(let i=0;i<60&&!q.beres;i++)q.lakukan(soal.langkah(q.keadaan))
    assert(q.beres,`${di} varian ${v}`)
  }
})

test('musim 4 memberi umpan dan petunjuk yang pendek, jujur dan aman untuk anak',()=>{
  const terlarang=/\b(ajaib|keajaiban|sakti|magis|sihir|penyihir|mantra|ramalan|jimat|dewa|dewi|beruntung|keberuntungan|hoki|neraka|azab|dosa|lagu|bernyanyi|musik|undefined|null|NaN)\b|\[object/i
  const periksa=(k,di)=>{
    assert(typeof k==='string'&&k.trim(),`${di}: kosong`)
    assert(!terlarang.test(k),`${di}: "${k}"`)
    assert(k.split(/\s+/).length<=22,`${di}: terlalu panjang "${k}"`)
  }
  for(const {di,soal,tugas,buka,tutup} of babak){
    const acak=pengacak(tugas.length)
    // Angka tiap varian berbeda, jadi naskahnya tidak boleh menyebut angka selain cincin 10.000 dan satuan ubin.
    for(const k of [tugas,...buka.map(b=>b.kata),...tutup.map(b=>b.kata)])assert.doesNotMatch(k.replace('10.000','').replace('1 m²',''),/\d/,`${di}: "${k}"`)
    for(let v=0;v<soal.varian;v++)for(let i=0;i<12;i++){
      let s=soal.awal(v)
      for(let j=0;j<12;j++){
        const petunjuk=soal.petunjuk(s)
        assert.equal(petunjuk.length,3,di);petunjuk.forEach(k=>periksa(k,di))
        const h=soal.aksi(s,acak()<.4&&soal.langkah(s)||acak.pilih(soal.mungkin(s)))
        s=h.state
        const u=soal.umpan(s,h.kejadian)
        assert(['kurang','maju','lebih','pas'].includes(u.nada),`${di}: nada ${u.nada}`)
        assert.equal(u.nada==='pas',soal.beres(s),`${di}: "${u.kata}"`)
        periksa(u.kata,di)
        assert.deepEqual(JSON.parse(JSON.stringify(soal.baca(s))),soal.baca(s),`${di}: baca berisi nilai yang tidak bisa disimpan`)
      }
    }
  }
})
