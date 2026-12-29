// E15 · Tepi nebula saat matahari rendah. Sebuah stasiun redup meminta tenaga: kirim tepat sebanyak pesanannya,
// lalu terangi rel yang berkelok ke cakrawala dengan muatan yang tersisa.
import {Group,InstancedMesh,Matrix4,Mesh,Vector3} from '../../mesin/tiga.mjs'
import {perakit,kotak,tabung,bola,tali,pahat} from '../../mesin/bentuk.mjs'
import * as p from '../../mesin/perabot.mjs'
import {buatLampu} from '../../mesin/lampu.mjs'
import {lautAwan,gumpalAwan} from '../../mesin/cuaca.mjs'
import {cat,magnet,tanpaCermin,ronaKargo,langitKargo,kejauhan,peron,pot,menaraSinyal,tiangLampu,perhentian,relMagnet,buatBaki,pelatAngka,tumpukan,ringkas,isiAkhir} from '../dunia.mjs'

const {PI,cos,min,max,floor,round,hypot,abs}=Math
const XT=19,DAFTAR=[[400,146,54],[300,128,72],[403,58,45]]
const RUANG=['ratusan','puluhan','satuan'],DOK=['dokKubus','dokBatang','dokSel'],REL=['relPanjang','relKecil'],RUPA=['kubus','batang','sel']
// Tiap nilai tempat punya lajurnya sendiri, sama letaknya di gerbong dan di dermaga: [x, lebar, kolom, jarak].
const LAJUR=[[-2.92,1.1,1,1],[-.825,2.85,3,.93],[2.095,2.75,3,.9]],SG=[.85,.87,1.55],SD=[.8,.85,1.25]
const angka=n=>[floor(n/100),floor(n/10)%10,n%10]

export default function bangun(M,{selesai}){
  langitKargo(M,{zenit:'#31429c',tengah:'#9a86cf',ufuk:'#ffc79c',bawah:'#e6a59f',lebarUfuk:.24,bintang:1.8,nebula:['#ff6b80','#ffa069'],awan:.35,biji:47,
    matahari:{putar:-62,angkat:15,warna:'#ffc58c',kuat:4.7},cahayaLangit:1.22,pantulTanah:'#dcaeb4',
    planet:[{putar:20,angkat:20,jari:12,jenis:'gas',warna:['#f2a57e','#c86f7c','#ffe0bf'],cincin:{dalam:1.35,luar:2.1,warna:'#ffd9b0',miring:.35,guling:.2},redup:.35}],
    kabut:{jauh:.003,rendah:.0006,surut:.2,mulai:38,warna:'#e7b9b9',cahaya:'#ffd9b0'}})
  lautAwan(M,{y:-10.5,tinggi:6.2,terang:'#ffdccb',teduh:'#8f78bd',laju:.25,skala:.026})
  gumpalAwan(M,{jumlah:7,biji:9,letak:r=>[r.antara(-30,52),r.antara(-7,-4),r.antara(-46,-14),r.antara(3,6)],warna:'#ffe6d8',teduh:'#b08fc6',pekat:.8})
  kejauhan(M,{selesai,tanpa:'E15',lembah:false,rel:{x0:-46,x1:66,z:-72,y:5,R:46},tiang:{dasar:-16,jarak:20},perhentianDi:[.14,.24,0,.52,.66,.8]})

  const R=perakit(M)
  peron(R,{x0:-8,x1:28,z0:-3.2,z1:7.6,petak:2,garis:6.8,warna:['#ecd5c6','#dfc1b1','#f4e4d8'],dasar:-18,tiang:9,biji:6})
  R.pasang('besi',kotak(40,.02,1.5,{r:0}),{x:10,y:-.006,z:1.2,warna:'#4a4a62'});for(const s of [-1,1]){R.pasang('kuningan',kotak(40,.05,.07,{r:0}),{x:10,z:1.2+s*.78});R.pasang('lampu',kotak(40,.035,.12,{r:0}),{x:10,z:1.2+s*.4,warna:cat.magnet,bahan:magnet})}
  for(const x of [-7,9.6,27])pot(R,{x,z:4,biji:x|0});p.krat(R,{x:7.4,z:-2.2,ry:.2});p.krat(R,{x:8.4,z:-2.3,ry:-.1,s:.85});p.tong(R,{x:11.6,z:-2.2});menaraSinyal(R,{tinggi:8.4,cakram:3,x:9.8,z:-2.6})
  const lampu=[[-6,-2.4],[13,-2.4],[26.4,-2.4]].flatMap(([x,z])=>tiangLampu(R,{x,z,tinggi:2.9})).map(di=>buatLampu(M,{di,s:.72,pendar:.8}))

  // Kerangka dermaga. Di gudang ada batang ukur dengan garis pesanan, di tepi ada dua rel lampu.
  for(const x of [0,XT]){
    for(const s of [-1,1]){R.pasang('cat',kotak(.24,6.9,.24,{r:.04}),{x:x+s*3.62,z:-2.36,warna:cat.teal});R.pasang('cat',kotak(.2,4.3,.2,{r:.03}),{x:x+s*3.62,z:-.78,warna:cat.teal});R.pasang('besi',tali([[x+s*3.62,4.1,-.78],[x+s*3.62,5.8,-2.36]],{r:.05,sisi:6,ruas:1}));R.pasang('kuningan',kotak(.4,.16,.4,{r:.04}),{x:x+s*3.62,y:6.9,z:-2.36})}
    R.pasang('kuningan',kotak(7.4,.18,.2,{r:.04}),{x,y:4.14,z:-.84});R.pasang('cat',kotak(7.4,.2,.2,{r:.04}),{x,y:5.88,z:-2.36,warna:cat.teal})
  }
  const YM=6.42,XG=1.98
  R.pasang('kayuGelap',kotak(6.9,.42,.14,{r:.04}),{y:YM-.11,z:-2.26});for(const s of [0,1])R.pasang('kuningan',kotak(6.96,.05,.2,{r:.01}),{y:YM-.14+s*.45,z:-2.24})
  R.pasang('kuningan',kotak(.09,.72,.34,{r:.02}),{x:XG,y:YM-.24,z:-2.16})
  const batangUkur=(x,warna,pancar)=>{const m=new Mesh(kotak(1,.2,.16,{r:0}).translate(.5,0,0),M.bahan('lampu',{unik:true,warna,pancar,terang:2.6}));m.position.set(x,YM,-2.14);M.adegan.add(m);return m}
  const isiUkur=batangUkur(-3.3,'#b9fff0','#35d6b4'),lebihUkur=batangUkur(XG,'#ffd0a8','#ff6a2a')
  const pesanan=pelatAngka(M,{t:.62,l:1.2});pesanan.g.position.set(XG,YM+.86,-2.12);M.adegan.add(pesanan.g)
  let ukurKini=0
  const setUkur=n=>{ukurKini=n;const b=min(.25,n-1);isiUkur.scale.x=max(.004,min(1,n)*(XG+3.3));lebihUkur.visible=b>.002;lebihUkur.scale.x=max(.004,b*(XG+3.3))}
  const aturUkur=(n,detik)=>{M.gerak.hentikan(isiUkur);if(!detik)return setUkur(n);const a=ukurKini;return M.gerak.dari(detik,k=>setUkur(a+(n-a)*k),{ease:'keluar',atas:isiUkur})}

  // Stasiun yang redup dan kabelnya.
  const LS={x:-3.4,y:1.2,z:-25,s:1.4,ry:.12},stasiun=new Group();stasiun.position.set(LS.x,LS.y,LS.z);stasiun.scale.setScalar(LS.s);stasiun.rotation.y=LS.ry;M.adegan.add(stasiun);perhentian(R,{...LS,biji:4})
  const nyalaStasiun=induk=>[buatLampu(M,{induk,di:[0,4.36,1.36],bentuk:kotak(6.9,.2,.2,{r:0}),pendar:0,warna:'#fff0cc',padam:'#5a5672',pancar:'#ffc25a',terang:4}),...[-2.2,0,2.2].map(x=>buatLampu(M,{induk,di:[x,2.9,1],s:1.2,pendar:1.2}))]
  const lampuStasiun=nyalaStasiun(stasiun),jalurKabel=[[3.4,YM+.1,-2.26],[4.1,6.8,-4.5],[2.6,4.8,-12],[-.6,4.9,-19],[-3,6.8,-24.2]]
  const kabel=buatLampu(M,{di:[0,0,0],bentuk:tali(jalurKabel,{r:.09,sisi:6,ruas:44}),pendar:0,warna:'#d6fff5',padam:'#4c4766',pancar:'#35d6b4',terang:4}),panas=buatLampu(M,{di:[0,0,0],bentuk:tali(jalurKabel,{r:.13,sisi:6,ruas:44}),pendar:0,warna:'#ffcfa6',pancar:'#ff5a22',terang:3.4,nyala:1})

  // Rel berkelok. Lewat dari ujungnya (u>1) tidak ada tiang lagi, jadi lampu yang berlebih menggantung di luar rel.
  const kurva=u=>[XT-7.2*cos(3*PI*u),3.9-1.1*u-16*max(0,u-1)**1.5,-9-34*u],contoh=[[0,kurva(0)]]
  for(let i=1;i<=600;i++){const a=contoh[i-1][1],b=kurva(i/400);contoh.push([contoh[i-1][0]+hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),b])}
  const PANJANG=contoh[400][0],diRel=s=>(contoh.find(q=>q[0]>=s)||contoh[600])[1]
  relMagnet(R,contoh.filter((_,i)=>i%8===0&&i<=400).map(q=>q[1]),{sadel:0,jauh:true})
  for(let i=0;i<=8;i++){const [x,y,z]=diRel(PANJANG*i/8);R.pasang('marmer',tabung(.42,.34,17,{sisi:8,r:0}),{x,y:y-17.3,z,warna:'#cbb3ae'})}
  const deret=(bentuk,bahan)=>{const m=new InstancedMesh(bentuk,bahan,92);m.frustumCulled=false;M.adegan.add(m);return m},X=new Matrix4()
  const tiang=deret(tabung(.05,.04,.9,{sisi:5,r:0}),M.bahan('cat',{warna:cat.krem})),redup=deret(bola(.17,{sisi:8}),M.bahan('cat',{warna:'#6f7092'})),nyalaRel=deret(bola(.23,{sisi:12}),M.bahan('lampu',{unik:true,warna:'#ffe9b8',pancar:'#ffb94a',terang:4.4}))
  const pasangDeret=n=>{
    for(let i=0;i<n+20;i++){const [x,y,z]=diRel((i+.5)/n*PANJANG);for(const [m,dy] of [[tiang,.1],[redup,.96],[nyalaRel,.9]])m.setMatrixAt(i,X.makeTranslation(x,y+dy,z+.95))}
    for(const m of [tiang,redup,nyalaRel])m.instanceMatrix.needsUpdate=true
    tiang.count=redup.count=n
  }
  let nyalaKini=0
  const setNyala=n=>{nyalaKini=n;nyalaRel.count=round(n);nyalaRel.visible=n>=.5}
  const nyalakan=(n,detik)=>{M.gerak.hentikan(nyalaRel);if(!detik)return setNyala(n);const a=nyalaKini;return M.gerak.dari(detik,k=>setNyala(a+(n-a)*k),{ease:'rata',atas:nyalaRel})}
  const LU={x:XT+8.4,y:2.2,z:-46.5,s:1.4,ry:-.25},ujung=new Group();ujung.position.set(LU.x,LU.y,LU.z);ujung.scale.setScalar(LU.s);ujung.rotation.y=LU.ry;M.adegan.add(ujung);perhentian(R,{...LU,biji:1});const lampuUjung=nyalaStasiun(ujung)

  // Gerbong terbuka: tiga baki miring, satu untuk tiap nilai tempat.
  const gerbong=new Group(),W=perakit(M,{ao:false})
  W.pasang('cat',kotak(7.2,.34,2.2,{r:.09}),{y:.14,z:.95,warna:cat.karat});W.pasang('kuningan',kotak(7.26,.08,2.26,{r:.03}),{y:.42,z:.95})
  for(const s of [-1,1]){W.pasang('lampu',kotak(6.8,.05,.24,{r:0}),{y:.1,z:1.2+s*.4,warna:cat.magnet,bahan:magnet});W.pasang('cat',pahat([[2.36,.46],[2.36,.62],[0,3.4],[0,.46]],.1,{r:.01}).rotateY(-PI/2),{x:s*3.56,warna:cat.teal})}
  W.pasang('tembaga',kotak(7,.12,.12,{r:.03}),{y:3.3,z:-.04});W.jadi(gerbong,{nama:'gerbong tenaga',diam:false});M.adegan.add(gerbong)
  const stok=LAJUR.map(([x,l,kolom,px])=>buatBaki(M,{di:[x,.58,2.3],miring:50,l,kolom,baris:4,px,pz:.92,lapis:.42,batas:99,induk:gerbong}))
  const dok=LAJUR.map(([x,l,kolom,px],i)=>buatBaki(M,{di:[x,4.42,-.72],miring:50,l,kolom,baris:i?4:2,px,pz:i?.52:1.04,lapis:.3,warna:cat.teal,batas:99}))
  const relDi=(x,l,kolom,baris,px,pz)=>buatBaki(M,{di:[XT+x,4.42,-.72],miring:50,l,kolom,baris,px,pz,lapis:.3,warna:cat.biru,batas:99})
  const relPanjang=[[2,2,1.05],[2,3,.7],[1,3,.7]].map(([k,b,pz])=>relDi(-2.42,2,k,b,.93,pz)),relKecil=relDi(1.12,4.7,5,4,.91,.53)
  const ajakan=[-2.31,.66].map(x=>buatLampu(M,{induk:gerbong,di:[x,3.4,-.02],s:.6,pendar:.7,pancar:'#ffb02e',terang:4}))
  R.jadi(M.adegan,{nama:'tepi nebula'})

  // Keadaan --------------------------------------------------------------------------------------------------------------
  let v=0,rel=[relPanjang[0],relKecil],GX=0,langkahAwal=0,berulang=false,mulai=null,isiG=null,isiDok=null,isiRel=null
  const geser=x=>{GX=x;gerbong.position.x=x}
  const muat=(n,d=angka(n))=>{isiG?.lepas();isiG=tumpukan(M,d.flatMap((k,i)=>Array.from({length:k},(_,j)=>({rupa:RUPA[i],di:stok[i].slot(j),skala:SG[i]}))),gerbong);stok.forEach((b,i)=>b.atur(d[i],true))}
  // Lapis kedua mulai dari baris depan, supaya tidak tertutup tombol Kemas.
  const slotG=i=>j=>{const [x,...q]=stok[i].slot(i&&j>11?35-j:j);return [x+GX,...q]},wadahG=()=>Object.fromEntries(RUANG.map((w,i)=>[w,{slot:slotG(i),skala:SG[i],soket:false}]))
  const ajak=(a,detik)=>a.forEach((ya,i)=>ajakan[i].atur(ya?1:0,{detik}))
  // Setelah relnya jadi, lampunya padam berurutan lalu menyala lagi satu per satu.
  M.ambien(t=>{if(!berulang)return;if(mulai===null)mulai=t;const q=(t-mulai+9)%16;setNyala(DAFTAR[v][2]*(q<6.5?q/6.5:q<14.4?1:max(0,1-(q-14.4)/1.5)))})
  return {
    rona:{...ronaKargo,terang:[1.04,1,.97]},pasca:{pajanan:1.04,mekar:.16,vinyet:.3},suasana:'nebula',lantai:'batu',tanah:()=>0,
    teduh:{pusat:new Vector3(XT/2,1,0),jari:18},
    titik:{
      gudang:{di:[-1.1,0,5.5],hadap:8,nama:'gudang tenaga',tera:[1.1,0,5.6,-8],lipat:[1,8.4,-6,-8],lipatJauh:true,kamera:{putar:-6,angkat:10,dekat:7,titik:[[-3.7,.4,2.6],[3.7,8,-3]],rebah:{putar:4,angkat:9}}},
      tepi:{di:[XT-1.1,0,5.5],hadap:8,nama:'tepi nebula',tera:[XT+1.1,0,5.6,-8],lipat:[XT-1,8.4,-6,-8],lipatJauh:true,
        kamera:{putar:-6,angkat:10,dekat:7,titik:[[XT-3.7,.4,2.6],[XT+3.7,8,-3]],rebah:{putar:4,angkat:9},jelajah:{tegak:{putar:-52,angkat:19},rebah:{putar:-30,angkat:17}},ikut:{putar:-24,angkat:18,jarak:9.5}},
        tanda:{titik:[[XT-7.4,2.6,-9],[XT+7.4,2.6,-20],[XT-7.4,6,-32],[XT+7.4,6,-32]],putar:0,angkat:17}}
    },
    jalan:[['gudang','tepi',[[4,0,5.7],[XT-4,0,5.7]],'E15/kirim']],
    peran:{
      'E15/kirim':{kila:[-1.5,0,5.7,8],tera:[1.6,0,5.7,-8],lipat:[1,8.8,-6.6,-8]},
      'E15/lampu':{kila:[XT-1.5,0,5.7,8],tera:[XT+1.6,0,5.7,-8],lipat:[XT-.6,9.2,-7,-8]}
    },
    tata({varian,langkah=0}){
      v=varian%3;langkahAwal=langkah;rel=[relPanjang[v],relKecil];relPanjang.forEach((b,i)=>{b.g.visible=i===v});berulang=false;mulai=null;M.gerak.hentikan(gerbong);geser(0);muat(DAFTAR[v][0])
      isiDok?.lepas();isiRel?.lepas();isiDok=isiRel=null;for(const b of [...dok,...rel])b.atur(0,true)
      pesanan.ganti(DAFTAR[v][1]);aturUkur(0);panas.g.visible=false;ajak([0,0],0);for(const l of [kabel,...lampuStasiun,...lampuUjung,...lampu])l.atur(0,{detik:0});pasangDeret(DAFTAR[v][2]);nyalakan(0)
    },
    babak:{
      'E15/kirim':()=>({
        kamera:{titik:[[-3.6,.4,2.7],[3.6,.4,2.7],[-3.6,YM+1,-2.2],[3.6,YM+1,-2.2]],putar:0,angkat:22,longgar:.96,rebah:{angkat:18,longgar:1}},
        wadah:{...wadahG(),...Object.fromEntries(DOK.map((w,i)=>[w,{slot:dok[i].slot,skala:SD[i],soket:false}]))},
        pasang(P){
          M.gerak.hentikan(gerbong);geser(0);isiG.g.visible=false
          return {tampil(r,{awal,baca}){
            const detik=awal?0:.5
            ringkas(P);stok.forEach((b,i)=>b.atur(baca.angka[i],awal));dok.forEach((b,i)=>b.atur(baca.dermaga[i],awal));aturUkur(baca.terkirim/DAFTAR[v][1],detik);ajak(baca.ajakan,detik)
            // Lebih dari pesanan: kabelnya memanas.
            const lebih=baca.beda>0
            if(lebih&&!panas.g.visible&&!awal){M.bunyi?.('tolak');M.percik(new Vector3(...jalurKabel[0]),{jumlah:14,sebar:1.4,naik:1.2})}
            panas.g.visible=lebih
            return detik
          },async beres(){
            M.bunyi?.('nyala');kabel.atur(1,{detik:.5});ajak([0,0],.2);await M.gerak.jeda(.5)
            M.bunyi?.('penuh');lampuStasiun.forEach((l,i)=>l.atur(1,{detik:.5,tunda:i*.16}));await M.gerak.jeda(.5)
          }}
        }
      }),
      'E15/lampu':()=>({
        kamera:{titik:[[XT-3.6,.4,2.7],[XT+3.6,.4,2.7],[XT-3.4,5,-16],[XT+3.4,5,-16]],putar:0,angkat:22,longgar:.96,rebah:{angkat:18,longgar:1}},
        wadah:{...(geser(XT),wadahG()),relPanjang:{slot:rel[0].slot,skala:.87,soket:false},relKecil:{slot:rel[1].slot,skala:1.3,soket:false}},
        pasang(P){
          const n=DAFTAR[v][2];M.gerak.hentikan(gerbong);geser(XT);isiG.g.visible=false;berulang=false
          return {tampil(r,{awal,baca}){
            const detik=awal?0:min(1.5,.25+.05*abs(baca.terang-nyalaKini))
            ringkas(P);stok.forEach((b,i)=>b.atur(baca.angka[i],awal));rel.forEach((b,i)=>b.atur([baca.panjang,baca.kecil][i],awal));ajak(baca.ajakan,awal?0:.3);nyalakan(min(n+20,baca.terang),detik)
            if(baca.luar&&!awal){const [x,y,z]=diRel(PANJANG*1.04);M.bunyi?.('tolak',{tunda:detik});M.percik(new Vector3(x,y+1,z+1),{jumlah:16,sebar:2.4,naik:1})}
            return detik
          },async beres(){lampuUjung.forEach((l,i)=>l.atur(1,{detik:.5,tunda:i*.15}));ajak([0,0],.2);M.bunyi?.('penuh');await M.gerak.jeda(.6)}}
        }
      })
    },
    tuntas(k,{langsung=false,keadaan}={}){
      const [ada,pesan,nyala]=DAFTAR[v],tumpuk=(daftar,baki,skala)=>{baki.forEach((b,i)=>b.atur(isiAkhir(keadaan,daftar[i]).length,true));return tumpukan(M,daftar.flatMap((w,i)=>isiAkhir(keadaan,w).map((rupa,j)=>({rupa,di:baki[i].slot(j),skala:skala[i]}))))}
      if(k==='E15/kirim'){
        aturUkur(1);panas.g.visible=false;for(const l of [kabel,...lampuStasiun])l.atur(1,{detik:0});ajak([0,0],0);lampu.forEach((l,i)=>l.atur(1,{tunda:i*.1}))
        isiDok?.lepas();isiDok=tumpuk(DOK,dok,SD);muat(ada-pesan);if(langsung)geser(XT)
      }
      if(k==='E15/lampu'){geser(XT);muat(ada-pesan-nyala);isiRel?.lepas();isiRel=tumpuk(REL,rel,[.87,1.3]);nyalakan(nyala);for(const l of lampuUjung)l.atur(1,{detik:0});ajak([0,0],0);berulang=langkahAwal<5;mulai=null}
    },
    adegan:{
      async 'E15/buka:0'(){
        // Stasiunnya berkedip pelan sebelum padam.
        M.kam.bingkai([[-9.6,1,-24],[2.8,1,-24],[-9.6,9,-26],[2.8,9,-26]],{putar:4,angkat:9})
        await M.gerak.dari(2.2,k=>lampuStasiun.forEach((l,i)=>l.pasang(max(0,(1-k)*(.45+.3*Math.sin(k*13+i))))),{ease:'rata',atas:stasiun})
      },
      async 'E15/buka:1'({cerita}){lampuStasiun.forEach(l=>l.pasang(0));cerita.bingkaiCerita('gudang')},
      async 'E15/kirim:buka:0'(){M.gerak.goyang(pesanan.g,{kuat:.1,detik:.8,kali:2,sumbu:'z'});M.percik(pesanan.g.position,{jumlah:12,sebar:1.4,naik:1});await M.gerak.jeda(.6)},
      async 'E15/kirim:beres'(){M.kam.bingkai([[-9.6,1,-24],[2.8,1,-24],[-9.6,9,-26],[2.8,9,-26]],{putar:4,angkat:9});lampuStasiun.forEach(l=>l.denyut(2));await M.gerak.jeda(1.6)},
      async 'E15/kirim:tutup:1'(){M.bunyi?.('maju');await M.gerak.dari(2.4,k=>geser(XT*k),{ease:'halus',atas:gerbong})},
      async 'E15/lampu:beres'(){
        M.kam.bingkai([[XT-7.4,2.6,-9],[XT+7.4,2.6,-20],[XT-7.4,6,-32],[XT+7.4,6,-32]],{putar:0,angkat:17});setNyala(0);M.bunyi?.('nyala')
        await nyalakan(DAFTAR[v][2],2.4)
      },
      async 'E15/tutup:0'(){berulang=false;nyalakan(DAFTAR[v][2],1)}
    },
    sentuhan:[
      ...lampu.map(l=>({di:l.titik,jari:.5,saat(){l.nyala>.5?l.atur(0,{detik:.3}):l.atur(1);M.bunyi?.(l.nyala>.5?'padam':'nyala')}})),
      {di:[XG,YM+.8,-2],jari:.7,bunyi:['ketuk',{bahan:'logam',nada:4}],saat(){M.gerak.goyang(pesanan.g,{kuat:.12,detik:.6,kali:2,sumbu:'z'})}},
      {di:[9.8,5,-2.6],jari:1,bunyi:['ketuk',{bahan:'logam',nada:-3}],saat(){M.percik(new Vector3(9.8,6.4,-2.4),{jumlah:10,sebar:1.4,naik:1})}}
    ],
    uji:{nyalakan,geser}
  }
}
