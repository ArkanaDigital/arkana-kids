# Membangun dunia 3D petualangan

Panduan untuk orang yang membuat kawasan episode. Aturan cerita dan percobaan ada di
[petualangan.md](petualangan.md). Contoh lengkap yang boleh ditiru strukturnya: `musim0/dunia/e01.mjs`.

## Yang dikejar

Anak membuka episode dan merasa masuk ke **tempat**, bukan ke halaman soal. Ukurannya:

1. **Satu gambar bagus di setiap langkah.** Ada latar depan, tengah dan belakang, satu pusat perhatian, dan
   siluet yang langsung terbaca di layar ponsel 390×844.
2. **Dunia menjawab.** Setiap gerakan anak menggerakkan sesuatu yang besar: jembatan naik, tenda terangkat,
   kapal condong, cahaya sampai. Jawaban keliru juga punya akibat yang terlihat dan masuk akal secara fisika.
3. **Matematika terlihat pada benda**, bukan pada tulisan. Kalau tulisan dihapus, percobaannya masih bisa dipahami.
4. **Bekas perbuatan tinggal.** Jembatan yang diperbaiki tetap berdiri, lampu yang dinyalakan tetap menyala,
   juga setelah permainan ditutup lalu dilanjutkan.
5. **Tiap episode punya kejutan sendiri**: satu momen gerak kamera, benda besar yang bergerak, atau perubahan
   langit yang tidak ada di episode lain. Dua episode tidak boleh terlihat seperti panggung yang sama.
6. Material terasa disentuh: kayu, kuningan, kain, batu, kaca. Usang dan dirawat, bukan plastik baru.

Lapis rasa tauhid diwujudkan lewat dunia: satu matahari dan semua bayangan searah, garis edar yang teratur, air
dan cahaya yang dibagi, bekas perawatan, tempat yang disisakan untuk yang lain. Daftar pagarnya di
petualangan.md. Tidak ada manusia, hewan, alat musik, sihir, atau benda yang mewakili Allah, malaikat, atau nabi.

## Berkas

| Berkas | Isi |
|---|---|
| `musimN/dunia.mjs` | langit, laut atau awan musim itu, pemandangan jauh, perabot khusus musim, dan `export default async function bangun(M,ctx)` yang mengimpor kawasan `./dunia/eNN.mjs` |
| `musimN/dunia/eNN.mjs` | kawasan satu episode: `export default function bangun(M,ctx)` mengembalikan `D` |
| `bebas/<permainan>.mjs` | satu tempat Main bebas, lihat bagiannya di bawah |

Impor Three hanya lewat `../../mesin/tiga.mjs`. Kawasan yang dimainkan dibuat rinci. Kawasan episode lain cukup
siluet sederhana di kejauhan yang berubah kalau `selesai('E09')` bernilai benar.

## Ruang dan arah

- Satu satuan kira-kira setengah meter dunia mainan. Kila tingginya 1,55 dan lebarnya sekitar 1. Balok 0,5.
- `+x` kanan, `+y` atas, `+z` ke arah kamera bawaan. Semua bentuk berdiri di `y=0`.
- `hadap` dalam derajat: 0 menghadap `+z`, 90 menghadap `+x`.
- `kamera.putar:p` meletakkan kamera di `(sin p, cos p)`. Kamera itu memandang ke azimut langit `−p`, jadi planet
  dengan `putar:44` terlihat di tengah saat kamera `putar:-44`.
- Matahari dari samping belakang kamera (selisih 40–80°) memberi bayangan yang paling enak dilihat.
- Ponsel tegak hanya memuat dunia selebar kira-kira 50° ke atas dan 24° ke samping. **Susun babak memanjang ke
  dalam layar, bukan melebar**, atau putar kameranya untuk tegak: `kamera:{putar:-22,angkat:30,tegak:{putar:-62,angkat:37}}`.
- Kartu tulisan menutup sekitar 20% bawah layar tegak dan 40% kiri bawah layar rebah. Kamera sudah menghitungnya
  untuk semua yang masuk daftar titik.

## Kembalian `bangun`: objek `D`

```js
return {
  rona:'senja',            // senja pagi dingin nebula hujan malam netral
  pasca:{pajanan:1.1},     // opsional
  suasana:'teluk',         // teluk cincin nebula prisma awan hujan malam orbit
  lantai:'kayu',           // bunyi langkah: kayu batu logam kaca es air kain
  teduh:{pusat:new Vector3(3,1,-1),jari:17},   // bagian yang dihitung bayangan lembutnya
  tanah:(x,z)=>y,          // tinggi daratan, -9 bila air. Dipakai untuk percikan air saat diketuk
  titik:{ nama:{di:[x,y,z],hadap:-20,nama:'ujung dermaga',lantai:'batu',
      kamera:{putar,angkat,dekat,titik:[[x,y,z]],tegak:{},rebah:{}},
      tera:[x,y,z,hadap],lipat:[x,y,z,hadap],ikut:{putar,angkat,jarak},
      tanda:{titik:[[x,y,z],…],putar,angkat}} },
  jalan:[['a','b',[[x,y,z],…]], {dari:'b',ke:'c',lewat:[…],pintu:'E08/cincin'}],
  peran:{'E08/cincin':{kila:[x,y,z,hadap],tera:false},'E08/cincin:tutup':{…},'E08/4':{…}},
  babak:{'E08/cincin':konfig atau ({varian,keadaan,def})=>konfig},
  tata({varian,langkah}){},            // kembalikan semua benda bergerak ke keadaan awal varian itu
  tuntas(kunci,{langsung,varian,keadaan}){},   // babak selesai: ubah dunia untuk seterusnya
  adegan:{'E08/buka:1':async ctx=>{}, 'E08/cincin:buka:0':…, 'E08/cincin:beres':…, 'E08/cincin:tutup:0':…, 'E08:tamat':…},
  perjalanan:{'E08>gudang':async ctx=>{}},     // ganti jalan kaki dengan naik kereta, lift atau Lipat
  sentuhan:[{di:[x,y,z],jari:.5,bunyi:['ketuk',{bahan:'kayu'}],saat(){}}],   // hadiah kecil kalau disentuh
  keadaan(selesai,id){}, siap({M,tokoh,episode}){}, lipat:false
}
```

- Nama kunci: `E08/<id langkah>`. Langkah tanpa `id` memakai nomor urutnya, misalnya `E08/4`.
- `tata` dipanggil di awal dan **bisa dipanggil berkali-kali**. `tuntas` dengan `langsung:true` dipanggil saat
  melanjutkan permainan: pasang hasil akhirnya tanpa animasi. `keadaan` selalu berisi susunan akhir anak.
- `adegan` diberi `ctx` lengkap (`M, tokoh, cerita, bunyi, …`). Adegan baris berjalan bersama ucapannya dan selesai
  sebelum pindah ke ucapan berikutnya, jadi usahakan di bawah 3 detik. Pindahkan kamera dengan
  `M.kam.bingkai(titik,{putar,angkat,longgar,tegak,rebah})` dan kembalikan dengan `cerita.bingkaiCerita()`.
- Tokoh yang tidak punya tempat di `peran` berdiri di `titik`. Pastikan tidak ada tiang atau batu di antara tokoh dan kamera.
- Tiap episode berjalan di sedikitnya dua tempat, dan perpindahannya terasa seperti perjalanan.

## `konfig` satu babak

```js
{
  kamera:{putar:-24,angkat:29,titik:[[x,y,z]],wadah:['rak','roda'],tegak:{},rebah:{}},
  wadah:{ rak:{di:[x,y,z],ry:-45,kolom:5,jarak:[.62,.6],alas:'nampan'|'batu'|false,warna,skala},
          roda:{slot:[[x,y,z,ry,rx],…]  /* atau (i,r,id)=>[x,y,z,ry,rx] */, soket:true} },
  alat:{ jam:{di:[x,y,z],ry:0,skala:1.2,rupa:'jam'} },
  tinggal:true,            // benda yang sudah tersusun tetap di dunia sesudah babak selesai
  ganti:['muat'],          // sisa babak lain yang harus disingkirkan saat babak ini mulai
  pasang(P){
    // bangun atau pinjam benda dunia di sini
    return {
      tampil(r,{kejadian,awal,s,baca}){},  // dipanggil sesudah benda mendarat. awal:true berarti tanpa animasi.
                                           // kembalikan angka detik bila akibatnya masih berjalan: umpan dan tanda beres menunggunya
      beres(){}, lepas(){}
    }
  }
}
```

`P`: `M, grup, gerak, tokoh, s, r, benda(id), alat(id), slot(wadah,i), titikWadah(wadah), rakit(isi,o), tiap(fn)`,
`turun(wadah,dy,detik,ease)` (nampan tertekan beban), `ikut(wadah,objek)` (muatan ikut gerbong, piringan, lengan
yang bergerak, dan tetap menempel sesudahnya), `coba(aksi)` (kirim gerakan dari benda dunia sendiri, misalnya tutup
peti yang diketuk).

- `slot` berupa fungsi menerima `id` bendanya. Saat menunjukkan contoh gerak, mesin menanyakan tempat untuk benda yang
  belum ada di wadah itu, jadi fungsinya harus menjawab juga untuk `id` yang belum masuk.
- Semua `wadah` mendapat rupa dan sasaran sentuh otomatis. Yang perlu ditulis hanya letaknya dan **akibatnya di dunia**.
- Sasaran yang tinggi (roda tegak, dinding, lantai lift) dikenali sendiri: benda yang diseret maju sedalam sasarannya, bukan
  meluncur di bidang datar. `konfig.tegak:true` atau `false` memaksanya.
- Tombol −/+ alat bergeser sendiri bila menutupi alat atau benda lain. Tetap sediakan jarak ±45 piksel antaralat.
- Satu tarikan yang membawa serombongan benda: `def.ikut:(r,id)=>[id,…]` di soal, dan semuanya terangkat bersama.
- Benda dunia yang bertahan (jembatan, tenda, tangki) dibuat di `bangun`, bukan di `pasang`, supaya tetap ada.
- `kamera.wadah` membatasi wadah dan alat yang harus masuk layar. Sisanya boleh di luar gambar.
- Jarak antarpusat benda di layar minimal 30 piksel, usahakan 44. Benda tidak boleh saling menutupi titik tengahnya.
- Benda di tangga atau rak jauh dari kamera boleh diperbesar dengan `skala`.

## Alat

**Merakit benda** (`mesin/bentuk.mjs`)

```js
const R=perakit(M)                  // dunia diam, ikut bayangan lembut
R.pasang('kayu',kotak(1,.2,.4,{r:.04}),{x,y,z,rx,ry,rz,s,warna:'#c08a55',bahan:{lapuk:[0,.1,1,.8]}})
R.di({x,z,ry},r=>{ r.pasang(…) })   // koordinat setempat
R.jadi(M.adegan,{nama:'dermaga'})   // satu mesh per bahan, apa pun banyaknya bagian
const g=new Group(),r=perakit(M,{ao:false}); …; r.jadi(g,{nama:'pintu',diam:false})   // untuk yang bergerak
```

Bentuk: `kotak(l,t,d,{r,ruas,serat}) tabung(bawah,atas,t,{sisi,r}) bola(r,{sisi,pipih}) bubut([[jari,tinggi]…],{sisi})
lengkungProfil(titik,n) cincin(R,r) papan(p,l,t,{biji}) batu(r,{biji}) pahat([[x,y]…],tebal,{lubang,rebah})
gerigi(n,R,tebal) bintang(R,tebal,{rebah}) titikBintang(R) lingkaran(r) lengkungan(l,t,tebal) kubah(R,t,{gembung})
tali([[x,y,z]…],{r,kendur}) kristal(r,t,{sisi,biji}) rumpun() pulau(R,{biji,tinggi:(x,z)=>y,dalam,tepi,landai,bentuk,gelombang})
→ {atas,tebing,tinggi,batas}`.

Bahan: `kayu kayuTua kayuGelap kayuMuda cat mainan tembaga kuningan kuninganTempa besi perak biru batu batuKarang
bata marmer pasir rumput kain kertas genteng ubin es daun karet polos kaca madu lampu lampuMati`. Pilihan:
`{warna,kasar,logam,skala,timbul,lapuk:[lumut,debu,garis air,tepi aus],pancar,terang,tembus,angin,unik}`.
Warna diberikan lewat `pasang(…,{warna})` supaya tetap satu mesh. Pilihan `bahan:{…}` yang berbeda berarti mesh baru.
Cahaya tanpa lampu: `M.pendar({warna,kuat,pola:'bulat|cincin|bintang|kisi|sinar|kerucut|selubung'})`.

Perabot (`perabot.mjs`): `lentera tiangLentera dermaga pagarTali tong krat bukaan rumah mercusuar tendaKecil gapura
pohon batuan tangga rel pipa rodaGigi saring`. Hiasan bertaburan (`hias.mjs`): `rumput kerikil bunga tabur`.
Lampu yang bisa menyala: `buatLampu(M,{di,s,nyala,tanah,induk})` → `atur(0..1,{detik,tunda}) denyut(n)`. Untuk tempat
gelap: `buatSuluh(M,{induk,di,warna,kuat,jarak})`, cahaya sungguhan tanpa bayangan, paling banyak dua per dunia dan
selalu dibuat di dalam `bangun`. Kila sudah membawa suluhnya sendiri.

**Langit dan cuaca**

`M.aturLangit({zenit,tengah,ufuk,bawah,lebarUfuk,nebula:[a,b],awan,matahari:{putar,angkat,warna,kuat},cahayaLangit,
kabut:{jauh,rendah,surut,mulai,warna,cahaya},planet:[{putar,angkat,jari,jenis:'gas|samudra|batu|es',warna:[a,b,c],
cincin:{dalam,luar,warna,miring,guling},bulan:[{jari,orbit,fase,laju,warna}],redup}]})`. Satu matahari saja.

**Bidang pantul**, satu per dunia: `M.aturAir({jenis,y,pusat,petak,bundar,dangkal,dalam,ombak,jernih,arus,kilap})`.
`jenis:'air'` untuk laut dan kolam (`M.air.riak(x,z,kuat)`), `'es'` untuk es berurat retak, `'lantai'` untuk marmer, kaca
atau logam basah. Lantai dipasang 0,012–0,03 di atas permukaannya, dengan `bundar:jari` atau `luas` supaya tidak
melewati tepi, dan lantainya sendiri tetap terlihat. `petak` adalah sisi persegi yang dihitung kedalamannya.

`M.basah(0..1)` membuat semua permukaan kuyup dan bergenang. Dari `cuaca.mjs`:
`lautAwan(M,{y,tinggi,terang,teduh})`, `gumpalAwan(M,{letak,jumlah,warna})`, `buatHujan(M,{titik,kuat})` →
`atur(0..1)`, `serbukBintang(M,{jumlah,luas})`.

**Gerak**: `M.gerak.dari(detik,k=>{},{ease:'halus|keluar|masuk|sinus|lenting|pantul|rata',tunda,atas})`,
`ke(obj,{di,putar,ukuran},detik)`, `lompat(obj,tujuan,{tinggi,detik})`, `goyang(obj,{kuat,kali,sumbu})`, `jeda(detik)`.
Selalu beri `atas:objek` untuk gerak yang bisa diulang cepat. Gerak suasana (ayunan, orbit): `M.ambien(t=>{})`.
Percikan: `M.percik(titik,{jumlah,jenis:'bintang'|'debu'})`. Bunyi: `M.bunyi('jembatan',{kuat,bahan,nada,tunda})`.
Hentakan kamera untuk benda berat: `M.kam.hentak(.04)`.

**Tulisan**: `M.angka.tulisan('24 cm',{tinggi,warna,maks})` → `.ganti(teks)`, `M.angka.papanTulis(teks,{l,t,kaki})`.
**Rupa sendiri**: `M.benda.daftarkan('modul',(R,b)=>{R.pasang(…);return [x,y,z,ry,rx,tinggiHuruf,lebarMaks]})`.

**Tokoh**: `kila, tera, lipat` punya `aturRasa, lengan(kiri,kanan,buka), lihat(p), lirik(p), lonjak(n), jalan(titik[]),
taruh(p,hadap), akar, kepala`. Kila: `aturCahaya(n), kedipkan(n)`. Tera: `aturJarum(rad)`. Lipat adalah kapal kertas yang
bisa dinaiki: `dudukan()`.

## Main bebas: satu tempat untuk tiap permainan

Sembilan permainan lama tetap memakai papan HTML 10 × 7, soal, ID, petunjuk, batal, tukar dan bintangnya sendiri. Dunia
3D hanya menggantikan **gambarnya**. Pusat tiap tombol ditembakkan dari kamera ke dunia, jadi benda 3D selalu berada
persis di bawah sasaran sentuhnya, di semua ukuran layar. Contoh lengkap: `bebas/laut.mjs`.

`bebas/<permainan>.mjs` mengekspor `default function bangun(M,P)` yang membangun tempatnya dan mengembalikan `L`.
`export const gaya=true` memuat `bebas/<permainan>.css`, dengan semua aturan diawali `#arcade[data-dunia=siap][data-game=…]`,
untuk menyembunyikan gambar HTML yang digantikan (`.tmb-set`, `.castle-ruler`, `.order-meter`, `.trail-signal`, …).

```js
return {
  kamera:{angkat:24,fov:52,putar:0,angkatRebah,fovRebah:36},   // selalu menghadap titik tengah papan
  rona:'pagi', pasca:{pajanan:1}, suasana:'cincin', teduh:{pusat,jari},
  bidang:'papan',          // letak benda: 'papan' | {papan:z} | {lantai:y} | (item)=>salah satunya
  susut:0,                 // 0–1: benda di kejauhan boleh sedikit mengecil
  hadap:{gerbong:.2}, besar:{gerbong:1.1},          // putaran (radian) dan pembesaran per model
  rupa:{gerbong:(M,P)=>Group},                      // rupa sendiri. userData.ukur=[l,t,d], userData.wajah={x,y,z,s,tangan}|false
  sorot:P=>[x,y,z,jari],   // pusat bayangan
  mulai(P){},              // misi baru dibuka, dunia yang sama dipakai lagi
  tata(P){},               // sesudah ukuran layar diketahui atau berubah: letakkan bingkai, rel, neraca
  tampil({items,view,tapped,awal,benda(id),P}){},   // setiap perubahan. awal:true berarti pasang tanpa animasi
  menang({items,view,benda,P}){},
  pindah(b,t,{jauh,item,tapped,pulang,P}){return true},   // cara berpindah sendiri. false memakai lompatan bawaan
  bawa(b,{x,y,dy,lean},P){return true},             // benda selama dipegang. false: melayang di bawah jari
  angkat(b,P){}, mendarat(b,P){}, hilang(b,P){return true},   // true: bendanya tetap disimpan tempat ini
  kirim(item,tapped){return true},                  // benda baru ini berasal dari benda yang diketuk
  cincin(item){return 'selected'|'success'|'danger'|null},
  ayun(b,t,dipegang,dt){}                           // gerak suasana tiap bingkai
}
```

`P`: `di(x,y,z)` titik di bidang papan, `lantai(x,y,tinggi,geser)` titik papan yang jatuh di bidang mendatar, `skala(q)`
pengali supaya ukuran di layar tetap sama, `letak(item)` → `{di,s,jari,hadap}`, `pajang(item)` benda tambahan milik
tempat ini, `papan` (Group di bidang papan), `tegak`, `lebar`, `tinggi` (ukuran layar dalam satuan papan), `vy`,
`satuan`, `jarak`, `asal`, `pandang`, `kanan`. Catatan benda `b`: `{item,g,badan,nama,muka,tuju:{di,s,jari,hadap}}`.
`g` milik panggung, `badan` bebas digerakkan.

- Angka tetap tulisan HTML. Tidak ada benda, cahaya atau percikan yang boleh menutupinya.
- `view` berisi ukuran yang sama dengan tampilan 2D: `voyage`, `fuel`, `baskets`, `castle`, `balance`, `train`, `memory`, `pattern`.
- Misi tidak boleh bocor: benda, warna, bunyi atau bayangan tidak membedakan pilihan benar sebelum anak mencobanya.

```sh
node qa/bebas.mjs laut rupa jenjang=5 misi=3 arah=0           # potret awal, tengah dan menang, dengan beban gambarnya
node qa/bebas.mjs laut main jenjang=0,3,6 misi=1              # seret, ketuk, 2D, wajah, tanda, lanjut, kembali
```

## Anggaran

Mutu `sedang` (ponsel): rata-rata paling banyak **320 panggilan gambar dan 450 ribu segitiga** per bingkai, sudah
termasuk bayangan dan pantulan. Yang paling menolong:

- Satu `perakit` untuk semua benda diam. Benda bergerak memakai sedikit bahan.
- Hiasan kecil lewat `tabur` (satu panggilan untuk ribuan). Sisi tabung kecil 8–12, benda jauh tanpa rincian.
- Pemandangan jauh satu `perakit(M,{ao:false})`.
- Puluhan lampu memakai `buatLampu` atau `pendar`, bukan sumber cahaya sungguhan.
- Tidak membuat geometri, bahan atau `Vector3` baru di tiap bingkai.

## Alat uji

```sh
node qa/petualangan.mjs E08 main      # ±20 detik: tamat dari awal sampai akhir, tanpa galat
node qa/petualangan.mjs E08 jari      # ±20 detik: seret, ketuk, papan ketik; sasaran tidak tertutup atau berebut
node qa/petualangan.mjs E08 rupa      # lembar gambar semua langkah: test-results/petualangan/E08-lembar.png
node qa/petualangan.mjs E08 beban rinci=1
node qa/petualangan.mjs E08 pulih     # ditinggal lalu dilanjutkan, dan gambar 3D terputus lalu dipulihkan, di tengah babak
node qa/petualangan.mjs E08 sembilan  # sembilan pasang gambar dengan satu teknik dimatikan. tanpa=kabut,warna untuk sebagian
```

Pilihan yang sering dipakai: `langkah=2,4` hanya langkah itu, `l=844 t=390` rebah, `l=320 t=568` layar kecil,
`varian=1`, `mutu=hemat`, `hemat=1` potret cerita lebih sedikit, `arah=0` tanpa bayangan lembut (lebih cepat).

Sebelum sebuah episode dianggap selesai: `main` dan `jari` bersih untuk varian 0, 1 dan 2; `pulih` bersih; `beban` di bawah anggaran;
lembar gambar tegak **dan** rebah sudah dilihat sendiri lalu diperbaiki sampai tiap langkah layak dipajang.
