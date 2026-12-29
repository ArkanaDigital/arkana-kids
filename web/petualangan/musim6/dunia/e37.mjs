// E37 · Karang perekam, sesaat sesudah badai. Bara matahari tepat di ufuk, laut ungu, bulan sabit.
// Jejak kapal ditelusuri mundur di atas laut, lalu jejak uji berjalan maju dan harus berakhir di tempat yang sama.
import {CylinderGeometry,Group,Mesh,PlaneGeometry,Vector3} from '../../mesin/tiga.mjs'
import {perakit,pulau,kotak,bola,tabung,bubut,lembut,papan,bintang,tali,cincin,pahat,kristal,batu,gerigi} from '../../mesin/bentuk.mjs'
import * as p from '../../mesin/perabot.mjs'
import {rumput,kerikil,tabur} from '../../mesin/hias.mjs'
import {buatLampu,buatPendar,buatSuluh} from '../../mesin/lampu.mjs'
import {serbukBintang} from '../../mesin/cuaca.mjs'
import {langitPulang,enamCahaya,kotaDiUjung,kapalPengangkut,ruasCahaya,sayapLipat} from '../dunia.mjs'
import naskah from '../e37.mjs'

const {PI,sin,cos,hypot,atan2,max,min,sqrt}=Math,rad=PI/180
// Dermaga dan anjungan punya sumbu sendiri supaya keduanya menghadap kamera masing-masing.
const sumbu=(x0,z0,putar)=>{const s=sin(putar*rad),c=cos(putar*rad);return (a,y,b,h)=>h===undefined?[x0+a*c+b*s,y,z0-a*s+b*c]:[x0+a*c+b*s,y,z0-a*s+b*c,h]}
const YD=1.0,D0=sumbu(-6.6,2.0,42),YP=1.5,XP=-.23,XJ=-.6,YA=2.85,A0=sumbu(6.7,-3.5,-22),PA=-22
const xMesin=i=>XP+(i-1)*1.14,ZM=-4.2
// Jejak di laut: makin lama waktunya, makin jauh letaknya. Nilai menentukan geseran ke samping.
const KE=[-13,-18.5,-25,-33,-42,-52],LEBAR=[2.7,3.6,4.7,6.1,7.7,9.4],BESAR=[1,1.12,1.3,1.55,1.85,2.2]
const letakNilai=(n,k)=>[XJ+LEBAR[k]*min(1.02,-1+2*sqrt(n/140)),KE[k]]
const soal=id=>naskah.alur.find(l=>l.id===id).soal,baca=(id,v)=>soal(id).baca(soal(id).awal(v%soal(id).varian))

export default function bangun(M,{selesai,episode}){
  langitPulang(M,{matahari:{putar:-42,angkat:-.2,warna:'#f2744a',kuat:4.4},planet:[{putar:-17,angkat:15,jari:11,jenis:'batu',warna:['#b8b2cc','#efe9f4','#8a84a6'],laju:.0008,udara:'#e9c9d8'}]})
  M.aturAir({y:0,pusat:[0,-2],petak:44,dangkal:'#7a72b8',dalam:'#171c4a',buih:'#e6dcff',ombak:.8})
  const R=perakit(M),sudah=selesai('E37')

  // Karang ------------------------------------------------------------------------------------------------
  const A=pulau(6,{biji:37,tinggi:(x,z)=>1.3+.12*lembut(1,-4,z),dalam:4.4,tepi:.15,gelombang:.16}),B=pulau(3.5,{biji:52,tinggi:()=>YA-.12,dalam:6.4,tepi:.1,gelombang:.05,cincinan:14,sisi:52})
  const letak=[[A,0,-.8],[B,6.7,-3.5]]
  for(const [I,x,z] of letak){R.pasang('batuKarang',I.atas,{x,z,warna:'#7d7590'});R.pasang('batuKarang',I.tebing,{x,z,warna:'#6c6484'})}
  const tanah=(x,z)=>{let y=-9;for(const [I,a,b] of letak)if(hypot(x-a,z-b)<I.batas(atan2(z-b,x-a))*.96)y=max(y,I.tinggi(x-a,z-b));return y}
  // Tugu karang di laut membingkai jejak dan memberi siluet di depan bara senja.
  for(const [x,z,r,t,b] of [[-27,-14,2.1,2.1,3],[-15,-24,2.2,3.2,7],[21,-10,2.2,2.6,11],[-23,2,1.8,1.7,19],[13.5,4.5,1.1,1.2,23]])R.pasang('batuKarang',batu(r,{biji:b,pipih:t,rincian:3,kasar:.5}),{x,z,y:-r*.7,warna:'#5d567a',ry:b})
  p.batuan(R,{x:3.6,z:4.4,jumlah:6,besar:.8,biji:6,bahan:'batuKarang',warna:'#6f6787'});p.batuan(R,{x:-4.2,z:-5.6,jumlah:5,besar:.7,biji:9,bahan:'batuKarang',warna:'#6f6787'})

  // Dermaga tempat Lipat bersandar -------------------------------------------------------------------------
  const [dx,,dz]=D0(-2.8,0,0),[ex,,ez]=D0(2.7,0,0)
  p.dermaga(R,{dari:[dx,dz],ke:[ex,ez],y:YD,lebar:1.55,biji:61})
  R.pasang('kayuTua',papan(1.5,.9,.09,{biji:64}),{x:-4.15,z:.05,y:1.08,ry:.4,rz:.12})
  R.di({x:D0(-2.35,0,-.3)[0],z:D0(-2.35,0,-.3)[2],y:YD,ry:.3},r=>p.tong(r,{s:.8}))
  // Sobekan layar surya yang terlepas waktu badai, tersangkut di batu.
  const sobek=(b,l)=>pahat([[-l/2,.02],[-l*.2,-.06],[l*.1,.03],[l/2,-.02],[l*.36,.34],[l*.42,.62],[l*.1,.5],[-l*.18,.7],[-l*.4,.42]],.012,{r:0})
  for(const [q,l,ry,rx] of [[[-3.0,1.42,2.2],1.3,-.5,-1.25],[[3.3,1.42,2.6],1.0,.4,-1.2]])R.pasang('kain',sobek(0,l),{x:q[0],y:q[1],z:q[2],ry,rx,warna:'#cfd3f2'})

  // Perekam: teras batu, tiga mesin, tiang antena yang patah ---------------------------------------------------
  R.pasang('bata',kotak(5.7,.3,3.8,{r:.05}),{x:XP,z:-3.15,y:YP-.3,warna:'#a79cb4'});R.pasang('marmer',kotak(5.86,.1,3.96,{r:.03}),{x:XP,z:-3.15,y:YP-.1,warna:'#c9bfd2'})
  for(let i=0;i<5;i++)for(let j=0;j<3;j++)R.pasang('ubin',kotak(1.06,.03,1.1,{r:.01}),{x:XP+(i-2)*1.12,z:-3.15+(j-1)*1.2,y:YP-.02,warna:(i+j)%2?'#b9b2d8':'#d9cfe4',bahan:{skala:.46}})
  R.pasang('bata',kotak(1.5,.16,.5,{r:.03}),{x:XP,z:-1.05,y:1.2,warna:'#a79cb4'})
  R.pasang('tembaga',tali([[xMesin(0)-.75,YP+.16,ZM-.2],[xMesin(0),YP+.16,ZM-.34],[xMesin(2),YP+.16,ZM-.34],[xMesin(2)+.8,YP+.16,ZM-.1],[1.55,YP+.12,-2.9]],{r:.07,sisi:9,ruas:36}))
  R.di({x:-4.5,z:-4.2,y:1.25,rz:.08},r=>{
    r.pasang('besi',tabung(.15,.13,1.25,{sisi:9}));r.pasang('kuningan',cincin(.17,.035,{sisi:14,ruas:6}).rotateX(PI/2),{y:.5});r.pasang('besi',pahat([[-.13,0],[.13,0],[.1,.34],[.03,.12],[-.05,.42]],.1,{r:0}),{y:1.2})
  })
  R.di({x:-4.05,z:-3.3,y:1.5,ry:.5},r=>{
    r.pasang('besi',tabung(.1,.08,2.3,{sisi:9}),{x:.1,y:-.02,z:-.5,rz:1.52,ry:.5})
    r.di({x:-.5,y:.42,rx:.72,ry:-.25},q=>{q.pasang('besi',bubut([[0,0],[.5,.1],[.92,.36],[.99,.36],[.55,.06],[0,-.06]],{sisi:26}),{warna:'#a9aeca',bahan:{sisi:2}});q.pasang('kuningan',tabung(.03,.02,.7,{sisi:6}),{rz:.2});q.pasang('kuningan',bola(.08,{sisi:10}),{y:.68,x:-.14})})
  })
  const mesin=[0,1,2].map(i=>{
    const g=new Group(),r=perakit(M,{ao:false}),w=['#2f7f86','#b4573f','#4a5cab'][i]
    r.pasang('batu',kotak(1.06,.16,.92,{r:.04}),{warna:'#8d86a0'});r.pasang('cat',kotak(.92,.1,.76,{r:.03}),{y:.15,warna:w})
    for(const s of [-1,1]){r.pasang('kuningan',tabung(.065,.055,1.0,{sisi:10}),{x:s*.46,y:.2});r.pasang('kuningan',bola(.09,{sisi:10}),{x:s*.46,y:1.13})}
    r.pasang('cat',tabung(.2,.2,.84,{sisi:20,r:.03}).rotateZ(PI/2),{x:.42,y:1.2,warna:w})
    for(const s of [-.3,0,.3])r.pasang('kuningan',cincin(.2,.022,{sisi:20,ruas:6}).rotateZ(PI/2),{x:s+.02,y:1.2})
    r.jadi(g,{nama:'mesin perekam',diam:false})
    g.position.set(xMesin(i),YP,ZM);g.scale.setScalar(.95)
    const gir=new Mesh(gerigi(12,.24,.08),M.bahan('kuningan')),cahaya=new Mesh(cincin(.43,.028,{sisi:34,ruas:8}).rotateX(PI/2),M.bahan('lampu',{unik:true,pancar:'#7fd0ff',warna:'#9db4c9',terang:.15}))
    gir.position.set(.5,1.2,.02);gir.rotation.y=PI/2;gir.castShadow=true;cahaya.position.set(0,.62,.03);cahaya.userData.tanpaPeta=true
    // Papan panah berputar di tempat, lalu tulisannya berganti waktu panahnya lewat setengah jalan.
    const panah=new Group(),q=perakit(M,{ao:false})
    q.pasang('kayuMuda',pahat([[-.42,-.21],[.2,-.21],[.2,-.31],[.52,0],[.2,.31],[.2,.21],[-.42,.21]],.06,{r:.02}));q.pasang('kuningan',bola(.05,{sisi:8}).translate(0,-.05,0),{x:.42,z:.02})
    q.jadi(panah,{nama:'papan panah',diam:false})
    const tulisan=M.angka.tulisan('',{tinggi:.36,maks:.6})
    tulisan.position.set(0,1.2,.31);panah.position.set(0,1.2,.26)
    g.add(gir,cahaya,panah,tulisan);M.adegan.add(g)
    const pendar=buatPendar(M,{jari:.95,warna:'#7fd0ff',kuat:0});pendar.position.set(0,.62,.1);pendar.visible=false;g.add(pendar)
    return {g,gir,cahaya,panah,tulisan,pendar,arah:0,kata:['',''],
      nyala(n){cahaya.material.emissiveIntensity=.15+4*n;pendar.material.uniforms.uKuat.value=.8*n;pendar.visible=n>.02}}
  })
  function aturPanah(mundur,langsung){
    for(const [i,m] of mesin.entries()){
      const a=m.arah,b=mundur?PI:0,terap=n=>{m.panah.rotation.z=n;m.tulisan.position.x=.05*cos(n)*-1;m.tulisan.ganti(m.kata[n>PI/2?1:0])}
      if(langsung||a===b){m.arah=b;terap(b);continue}
      m.arah=b
      M.gerak.dari(.46,k=>{const n=a+(b-a)*k;terap(n);m.gir.rotation.x=-n},{ease:'lenting',tunda:i*.07,atas:m.panah})
    }
  }
  // Gerbang jalur maju: gelang kuningan yang melempar sinyal ke laut.
  const G=[1.02,YP,-2.15]
  R.pasang('batu',tabung(.5,.44,.14,{sisi:18}),{x:G[0],y:G[1],z:G[2],warna:'#8d86a0'});R.pasang('kuninganTempa',tabung(.36,.34,.06,{sisi:20}),{x:G[0],y:G[1]+.13,z:G[2]})
  R.pasang('kuningan',cincin(.45,.045,{sisi:34,ruas:9}).rotateX(PI/2),{x:G[0],y:G[1]+.62,z:G[2]-.08})
  for(let i=0;i<8;i++){const a=PI*i/4;R.pasang('kuningan',bintang(.06,.03,{r:.006}),{x:G[0]+.45*cos(a),y:G[1]+.62+.45*sin(a),z:G[2]-.02})}

  // Jejak cahaya di laut ----------------------------------------------------------------------------------------
  function simpul(warna){
    const g=new Group(),b=new Mesh(bola(.24,{sisi:16}),M.bahan('lampu',{pancar:warna,warna:'#f4fbff',terang:2.4})),h=buatPendar(M,{jari:1,warna,kuat:.5}),t=M.angka.tulisan('',{tinggi:.86,warna:'#1e2f42',maks:1.3}),alas=new Mesh(M.pelatAngka??=kotak(1.5,.92,.1,{r:.045,ruas:2}),M.bahan('marmer',{warna:'#fff6e2',lapuk:[0,0,0,0],pancar:warna,terang:.35})),kaki=new Mesh(M.kakiAngka??=tabung(.05,.05,.5,{sisi:7}),M.bahan('kuningan'))
    b.userData.tanpaPeta=true;b.position.y=-.1;h.position.y=.2;alas.position.y=.62;kaki.position.y=.2;t.position.set(0,1.08,.07)
    g.add(b,h,alas,kaki,t);g.visible=false;M.adegan.add(g)
    let besar=1
    return {g,t,
      letakkan([x,z],n){g.position.set(x,0,z);t.ganti(n);besar=BESAR[max(0,KE.indexOf(z))]},
      muncul(n){g.visible=n>.01;g.scale.setScalar(max(.001,n*besar))},
      naik(n){for(const m of [alas,t])m.position.y+=n;kaki.scale.y=1+n*2},
      hilang(){M.gerak.hentikan(g);g.visible=false}}
  }
  function jejak(warna,n,tinggi){
    const titik=Array.from({length:n},()=>simpul(warna)),ruas=Array.from({length:n-1},()=>ruasCahaya(M,{warna,y:.06+tinggi})),kelip=buatPendar(M,{jari:.75,warna,kuat:1.2})
    let isi=[],aliran=0
    kelip.visible=false;M.adegan.add(kelip)
    const J={titik,ruas,get isi(){return isi},
      /** baru: [[nilai,kedalaman],…]. Bagian yang sama tetap di tempatnya, sisanya tumbuh satu per satu. Kembalikan lamanya. */
      atur(baru,{langsung=false,tiap=.42,tunda=0}={}){
        let sama=0
        while(sama<isi.length&&sama<baru.length&&isi[sama].join()===baru[sama].join())sama++
        isi=baru
        for(let i=sama;i<n;i++){titik[i].hilang();if(i){M.gerak.hentikan(ruas[i-1]);ruas[i-1].tumbuh(0)}}
        let t=tunda
        for(let i=sama;i<baru.length;i++){
          const q=letakNilai(...baru[i])
          titik[i].letakkan(q,baru[i][0])
          if(i)ruas[i-1].letakkan(letakNilai(...baru[i-1]),q)
          if(langsung){titik[i].muncul(1);if(i)ruas[i-1].tumbuh(1);continue}
          if(i){M.gerak.dari(tiap,k=>ruas[i-1].tumbuh(k),{ease:'sinus',tunda:t,atas:ruas[i-1]});t+=tiap}
          M.gerak.dari(.34,k=>titik[i].muncul(k),{ease:'lenting',tunda:t,atas:titik[i].g})
          M.gerak.jeda(t).then(()=>{if(isi===baru){M.air.riak(q[0],q[1],1.6);M.bunyi?.('cipratan',{kuat:.35,nada:i*2})}})
        }
        return t
      },
      sembunyi(){J.atur([],{langsung:true})},
      terang(n){for(const r of ruas)r.aturKuat(n)}}
    // Setitik cahaya mengalir dari titik berangkat ke titik akhir, jadi arah maju selalu terlihat.
    M.ambien((_,dt)=>{
      const maju=J.maju?isi:[...isi].reverse(),m=maju.length-1
      kelip.visible=m>0&&!!J.jalan
      if(!kelip.visible)return
      aliran=(aliran+dt*.32)%1
      const f=aliran*m,i=min(m-1,f|0),a=letakNilai(...maju[i]),b=letakNilai(...maju[i+1])
      kelip.position.set(a[0]+(b[0]-a[0])*(f-i),.3,a[1]+(b[1]-a[1])*(f-i))
    })
    return J
  }
  const biru=jejak('#7fc4ff',6,0),emas=jejak('#ffc25e',4,.05),jurang=ruasCahaya(M,{warna:'#ff8a72',tebal:.045,lebar:.5,y:.12})
  emas.maju=true
  let bacaKini=null
  const rantai=b=>{const n=[b.akhir,...b.jejak.map(j=>j.nilai)],m=n.length>6?[n[0],...n.slice(-5)]:n;return m.map((v,k)=>[v,k])}
  /** Jejak uji mulai dari ujung rantai biru, lalu mendekat satu mesin demi satu mesin. */
  const jejakUji=b=>{if(!b.uji)return [];const mulai=max(3,rantai(b).length-1);return b.uji.titik.map((v,k)=>[v,k===3?0:mulai-k])}
  function aturJejak(b,{langsung=false}={}){
    bacaKini=b
    biru.jalan=emas.jalan=false
    biru.atur(rantai(b),{langsung})
    jurang.tumbuh(0)
    const t=emas.atur(jejakUji(b),{langsung,tiap:.36})
    emas.jalan=!!b.uji;biru.jalan=!b.uji
    if(!b.uji||!b.jarak)return t
    // Kedua ujung berjauhan: garis putus menunjukkan jaraknya.
    const ujung=letakNilai(b.uji.titik.at(-1),0),akhir=letakNilai(b.akhir,0)
    jurang.letakkan(akhir,ujung)
    if(langsung)jurang.tumbuh(1)
    else M.gerak.dari(.4,k=>jurang.tumbuh(k),{tunda:t+.1,atas:jurang})
    return t
  }

  // Tangga dan anjungan ---------------------------------------------------------------------------------------
  p.tangga(R,{x:3.15,y:1.22,z:.55,ry:-.76,anak:9,lebar:1.5,tinggi:.18,dalam:.3,bahan:'bata',warna:'#a79cb4'})
  const RA=3.15
  for(let i=0;i<20;i++){const z=-RA+.16+i*.3145;R.pasang('kayuTua',papan(2*sqrt(max(.2,RA*RA-z*z)),.295,.1,{biji:120+i}),{x:6.7,z:-3.5+z,y:YA-.1})}
  R.pasang('kuningan',cincin(RA+.02,.045,{sisi:60,ruas:7}),{x:6.7,z:-3.5,y:YA-.09})
  p.pagarTali(R,[-150,-120,-90,-60,-30,0,30].map(a=>[6.7+(RA-.12)*cos(a*rad),YA,-3.5+(RA-.12)*sin(a*rad)]),{tinggi:.58})
  // Meja jalan balik: rak bertingkat di depan, meja soket di tengah, lampu arah di belakang. Semuanya terbaca dari satu arah.
  const [ax,,az]=A0(0,0,0),YR=YA+1.16,ZR=.3,xs=i=>-.72+i*.78,baca3=[-1.36,xs(0)+.39,xs(1)+.39,xs(2)+.4]
  R.di({x:ax,z:az,y:YA,ry:PA*rad},r=>{
    r.pasang('kayuGelap',kotak(3.3,.12,.78,{r:.03}),{x:-.1,y:1,z:ZR});r.pasang('cat',kotak(3.1,.5,.6,{r:.04}),{x:-.1,y:.52,z:ZR-.03,warna:'#2f6f7c'})
    for(const x of [-1.6,1.4])for(const z of [-.24,.24])r.pasang('kayuGelap',kotak(.13,1.04,.13,{r:.02}),{x,z:ZR+z})
    r.pasang('kuningan',kotak(3.32,.04,.05,{r:.01}),{x:-.1,y:1.12,z:ZR+.38});for(const x of [-1.62,1.42])r.pasang('kuningan',bola(.07,{sisi:10}),{x,y:1.12,z:ZR+.38})
    for(const i of [0,1,2])r.pasang('kuninganTempa',tabung(.29,.27,.05,{sisi:22}),{x:xs(i),z:ZR,y:1.12})
    for(const [z,y] of [[2.34,0],[1.64,.3]]){r.pasang('kayuTua',kotak(2.24,y+.1,.66,{r:.03}),{x:-.12,z});r.pasang('kayuMuda',kotak(2.3,.06,.7,{r:.02}),{x:-.12,y:y+.08,z})}
    r.pasang('batu',tabung(.42,.36,.2,{sisi:16}),{z:-1.6,warna:'#8d86a0'});r.pasang('kuningan',tabung(.17,.13,1.2,{sisi:16}),{y:.2,z:-1.6});r.pasang('kuningan',cincin(.2,.04,{sisi:22,ruas:7}),{y:.75,z:-1.6})
  })
  // Lampu arah berdiri di tengah gelang kompas. Nolnya selalu menghadap lurus ke laut.
  const [lx,,lz]=A0(0,0,-1.6),kompas=perakit(M,{ao:false}),YL=YA+1.4
  kompas.di({x:lx,z:lz,y:YL-.12},r=>{
    r.pasang('marmer',cincin(.92,.05,{sisi:48,ruas:6}),{warna:'#d9d0e2'})
    for(let i=0;i<36;i++){const a=i*10*rad,b=i%3===0;r.pasang(b?'kuningan':'kayuGelap',kotak(b?.045:.022,.03,b?.2:.11,{r:0}),{x:.92*sin(a),z:-.92*cos(a),ry:-a,y:.04})}
    for(const a of [0,PI/2])r.pasang('kuningan',kotak(1.84,.035,.05,{r:.01}),{ry:a+PA*rad,y:-.03})
  })
  kompas.jadi(M.adegan,{nama:'gelang kompas'})
  const kepala=new Group(),H=perakit(M,{ao:false})
  H.pasang('kuningan',tabung(.12,.1,.34,{sisi:14}));H.pasang('tembaga',tabung(.34,.27,.78,{sisi:22,r:.05}).rotateX(PI/2).translate(0,0,-.42),{y:.62});H.pasang('kuningan',cincin(.35,.045,{sisi:28,ruas:8}).rotateX(PI/2),{y:.62,z:-.44});H.pasang('kayu',kotak(.07,.07,.5,{r:.02}),{y:.54,z:.5})
  H.jadi(kepala,{nama:'lampu arah',diam:false});kepala.position.set(lx,YL,lz);M.adegan.add(kepala)
  const lensa=new Mesh(bola(.27,{sisi:18}).translate(0,-.27,0).scale(1,1,.45),M.bahan('lampu',{unik:true,pancar:'#ffc25e',warna:'#fff1cf',terang:.4}));lensa.position.set(0,.62,-.42);lensa.userData.tanpaPeta=true;kepala.add(lensa)
  const JAUH=27,YB=YL+.62
  /** Berkas: kerucut dari lampu, jalur terang di air, kolam cahaya di ujungnya, dan papan sudut di atas kolam. */
  function berkas(warna,lebar,kuat,naik){
    const g=new Group(),k=new Mesh(new CylinderGeometry(lebar,.2,JAUH*1.05,26,1,true).translate(0,JAUH*1.05/2,0).rotateX(-PI/2),M.pendar({warna,kuat,pola:'kerucut'})),kolam=new Mesh(new PlaneGeometry(8,8).rotateX(-PI/2),M.pendar({warna,kuat}))
    const jalur=ruasCahaya(M,{warna,tebal:.09,lebar:1.1,y:.07}),t=simpul(warna)
    k.position.y=YB;k.rotation.x=-atan2(YB,JAUH);kolam.position.set(0,.1,-JAUH)
    for(const m of [k,kolam])m.userData.tanpaPeta=true
    k.renderOrder=7;kolam.renderOrder=3
    jalur.letakkan([0,-9],[0,-JAUH]);jalur.tumbuh(1)
    g.add(k,kolam,jalur.g,t.g);t.g.position.set(0,0,-JAUH);t.g.scale.setScalar(1.7);t.naik(naik)
    g.position.set(lx,0,lz);M.adegan.add(g)
    const o={g,k,kolam,sudut:0,isi:'',
      putar(d){o.sudut=d;g.rotation.y=-d*rad;t.g.rotation.y=(d+PA*.6)*rad},
      tulis(d){o.isi=d;t.t.ganti(d===''?'':d+'°');t.g.visible=d!==''},
      nyala(n){k.material.uniforms.uKuat.value=kuat*n;kolam.material.uniforms.uKuat.value=kuat*.8*n;jalur.aturKuat(n);g.visible=n>.01}}
    return o
  }
  const rekaman=berkas('#7fc4ff',1.5,1.1,1.1),uji=berkas('#ffc25e',1.9,1.7,1.1)
  rekaman.nyala(0);uji.nyala(0)
  const putarLampu=(d,detik,o={})=>{const a=uji.sudut;if(!detik){M.gerak.hentikan(uji);uji.putar(d);kepala.rotation.y=-d*rad;return Promise.resolve(true)}return M.gerak.dari(detik,k=>{const n=a+(d-a)*k;uji.putar(n);kepala.rotation.y=-n*rad},{ease:'sinus',atas:uji,...o})}
  // Pipa cahaya dari batu rekaman lewat tiga soket ke kaki lampu.
  const lintas=[[[-1.36,ZR],[xs(0),ZR]],[[xs(0),ZR],[xs(1),ZR]],[[xs(1),ZR],[xs(2),ZR]],[[xs(2),ZR],[1.3,ZR],[1.3,-.5],[.2,-1.5]]],pipa=lintas.map((t,i)=>{
    const m=new Mesh(tali(t.map(([a,b],j)=>A0(a,i===3&&j>1?YA+1.05:YR+.04,b)),{r:.05,sisi:8,ruas:t.length*8}),M.bahan('lampu',{unik:true,pancar:'#ffc25e',warna:'#6d6470',terang:0}));m.userData.tanpaPeta=true;M.adegan.add(m);return m})
  const nyalaPipa=(i,n)=>{const b=pipa[i].material;b.emissiveIntensity=3.2*n;b.color.set(n>.5?'#fff1cf':'#6d6470')}
  const batuRekam=new Group(),K=perakit(M,{ao:false})
  K.pasang('kuningan',tabung(.2,.17,.12,{sisi:16}));K.pasang('lampu',kristal(.13,.42,{biji:5}),{y:.1,bahan:{pancar:'#7fc4ff',warna:'#e4f4ff',terang:2.4,tanpaBayang:true}})
  K.jadi(batuRekam,{nama:'batu rekaman',diam:false});batuRekam.position.set(...A0(-1.36,YR-.04,ZR));M.adegan.add(batuRekam)
  // Papan sudut di muka meja: isi pipa sesudah tiap soket.
  const papanSudut=baca3.map((a,i)=>{
    const g=new Group(),alas=new Mesh(kotak(.56,.3,.05,{r:.03}),M.bahan('marmer',{warna:i?'#fff0d2':'#d3e8ff',lapuk:[0,0,0,0]})),t=M.angka.tulisan('',{tinggi:.22,warna:'#1e2f42',maks:.5})
    t.position.set(0,.15,.03);g.add(alas,t);g.position.set(...A0(a,YA+.72,ZR+.3));g.rotation.y=PA*rad;alas.castShadow=false;M.adegan.add(g)
    return {ganti(n){t.ganti(n);g.visible=n!==''}}
  })

  // Penerangan --------------------------------------------------------------------------------------------------
  const tiang=[[...D0(2.55,YD,-.62),.6],[-3.35,1.36,-2.2,.3],[2.55,1.34,1.25,2.6],[...A0(2.55,YA,-1.1),2.8]]
  const lentera=tiang.map(([x,y,z,ry],i)=>{const di=p.tiangLentera(R,{x,y,z,ry,s:.94,nyala:null});return buatLampu(M,{di,s:.74,pendar:1.15,nyala:1,tanah:[di.x,y,di.z,1.7]})})
  buatSuluh(M,{di:[-1.6,3.5,-1.6],warna:'#ffb877',kuat:13,jarak:9.5});buatSuluh(M,{di:A0(-1.3,YA+2.5,2.4),warna:'#ffc48a',kuat:15,jarak:9})
  p.krat(R,{x:3.5,z:-2.0,y:1.36,ry:.5});p.tong(R,{x:2.75,z:-3.1,y:1.38,s:.95});p.tong(R,{x:-3.6,z:-2.5,y:1.36,s:.85});p.batuan(R,{x:-4.4,z:-1.5,y:1.25,jumlah:4,besar:.42,sebar:.7,biji:31,bahan:'batuKarang',warna:'#7d7590'});p.batuan(R,{x:3.9,z:1.6,y:1.2,jumlah:4,besar:.4,sebar:.6,biji:35,bahan:'batuKarang',warna:'#7d7590'})
  R.jadi(M.adegan,{nama:'karang'})

  // Kapal pengangkut di ujung berkas. Baru terlihat sesudah arahnya ditemukan. ---------------------------------------
  const kapal=new Group(),V=perakit(M,{ao:false}),puncak=kapalPengangkut(V,{s:1.25,y:.1,nyala:true})
  V.jadi(kapal,{nama:'kapal pengangkut',diam:false});kapal.visible=false;M.adegan.add(kapal)
  const kedip=buatPendar(M,{jari:2.4,warna:'#ffcf86',kuat:1});kedip.position.copy(puncak);kapal.add(kedip)
  function taruhKapal(d){kapal.position.set(lx+JAUH*sin(d*rad),0,lz-JAUH*cos(d*rad));kapal.rotation.y=2.5-d*rad}
  M.ambien(t=>{if(kapal.visible){kedip.material.uniforms.uKuat.value=.35+1.15*max(0,sin(t*1.7))**2;kapal.position.y=.05*sin(t*.9);kapal.rotation.z=.03*sin(t*.7)}})

  // Kejauhan, taburan, suasana --------------------------------------------------------------------------------------
  const barisan=[0,1,2,3,4,5].map(i=>{const d=60+i*13,a=(-11.5+i*4.2)*rad;return [d*sin(a),-d*cos(a),1.05+i*.05]})
  enamCahaya(M,{selesai,id:episode,letak:barisan})
  kotaDiUjung(M,{x:35,z:-138,s:1.7,ry:-.2})
  const boleh=(x,z)=>{
    const y=tanah(x,z)
    if(y<.9)return false
    if(x>XP-3.1&&x<XP+3.1&&z>-5.3&&z<-.7)return false
    if(hypot(x-6.7,z+3.5)<RA+.1)return false
    const s=(x-3.15)*.69-(z-.55)*.72
    return !(s>-.3&&s<3.2&&Math.abs((x-3.15)*.72+(z-.55)*.69)<.95)
  }
  M.adegan.add(rumput(M,{jumlah:900,luas:[-7,-7,10,6],tinggi:tanah,boleh:(x,z)=>boleh(x,z)&&sin(x*1.3)+cos(z*1.1+x*.4)>-.35,warna:['#5f7f8f','#7a8fb0','#6d7a9e','#8c86b4'],besar:.9}),
    kerikil(M,{jumlah:260,luas:[-7,-7,10,6],tinggi:tanah,boleh,warna:['#8d86a4','#a49cb6','#6e6786']}))
  // Serpih debu bintang yang jatuh waktu badai masih menyala di sela batu.
  const serpih=tabur(M,{geometri:kristal(.035,.14,{sisi:5}),bahan:M.bahan('lampu',{warna:'#ffffff',pancar:'#6f52c8',terang:1.1}),jumlah:150,nama:'serpih bintang',biji:4,letak(r){
    const x=r.antara(-7,10),z=r.antara(-7,6)
    return boleh(x,z)?{x,y:tanah(x,z)-.02,z,s:r.antara(.6,1.7),rx:r.antara(-.5,.5),rz:r.antara(-.5,.5),warna:r.pilih(['#9a78f0','#f0b060','#6fb4f0'])}:null
  }})
  serpih.userData.tanpaPeta=true
  M.adegan.add(serpih)
  serbukBintang(M,{jumlah:110,luas:[-14,.6,-26,14,7,6],warna:['#d9c4ff','#ffe0ac','#bfe4ff'],besar:.8,kuat:.8})
  const hanyut=[[-1.6,6.2,.5],[1.6,5.7,1.8],[-9.6,-3.4,.9]].map(([x,z,a],i)=>{const m=new Mesh(papan(1.1,.26,.08,{biji:160+i}),M.bahan('kayuTua'));m.position.set(x,.02,z);m.rotation.y=a;m.castShadow=true;M.adegan.add(m);return m})
  M.ambien(t=>hanyut.forEach((m,i)=>{m.position.y=.015+.035*sin(t*1.2+i*2);m.rotation.z=.05*sin(t*.8+i)}))

  // Angka episode --------------------------------------------------------------------------------------------------------
  let arahBenar={awal:18,akhir:30}
  function susun(v){
    const a=baca('mundur',v),b=baca('arah',v)
    a.mesin.forEach((m,i)=>{mesin[i].kata=[m.maju,m.mundur]})
    aturPanah(false,true)
    aturJejak(a,{langsung:true})
    arahBenar={awal:b.asli[0],akhir:b.akhir}
    rekaman.putar(b.akhir);rekaman.tulis(b.akhir);rekaman.nyala(0)
    putarLampu(b.akhir,0);uji.nyala(0);uji.tulis('')
    pipa.forEach((_,i)=>nyalaPipa(i,0));papanSudut.forEach((t,i)=>t.ganti(i?'':b.akhir+'°'))
    taruhKapal(arahBenar.awal);kapal.visible=false
  }
  /** Keadaan sesudah kapal ditemukan: satu berkas menunjuk tempatnya. */
  function ketemu(langsung){
    kapal.visible=true
    rekaman.nyala(0);uji.nyala(1);uji.tulis('')
    return putarLampu(arahBenar.awal,langsung?0:1.1)
  }
  const jejakPenuh=(v,langsung)=>{const a=baca('mundur',v),balik=[...a.asli].reverse();aturJejak({...a,jejak:balik.slice(1).map(nilai=>({nilai})),uji:{titik:a.asli},jarak:0},{langsung})}
  // Kapsul yang baru diolah singgah dulu di mesinnya. Pajangan hanya tahu wadah akhirnya, yaitu baki.
  const LIPAT=D0(-1.35,0,2.1,34)
  let tercatat=0
  const BAKI=[-1.12,YP+.12,-2.25,0],slotMesin=i=>[xMesin(i),YP+.26,ZM+.06,0],singgah=r=>{const j=r.alat('jejak');return j.length>tercatat?slotMesin(+j.at(-1).mesin.slice(5)-1):null}
  const slotModul=[0,1,2].map(i=>[...A0(xs(i),YR,ZR),PA]),slotRak=[0,1,2,3,4,5].map(i=>[...A0(-.12+(i%3-1)*.7,YA+(i<3?.44:.14),i<3?1.64:2.34),PA])

  return {
    rona:'nebula',pasca:{pajanan:1.18},suasana:'nebula',lantai:'batu',tanah,
    teduh:{pusat:new Vector3(0,1.4,-1),jari:13},
    titik:{
      haluan:{di:D0(.35,YD,.18),hadap:36,nama:'dermaga Lipat',lantai:'kayu',tera:D0(1.5,YD,.02,24),lipat:LIPAT,lipatJauh:true,kamera:{putar:42,angkat:9,dekat:6,titik:[D0(-2.5,-.1,2.9),D0(-.7,3.1,1.9)],tegak:{angkat:10},rebah:{putar:40,angkat:8}}},
      perekam:{di:[-2.5,YP,-3.35],hadap:26,nama:'perekam sinyal',tera:[-1.4,YP,-2.3,6],kamera:{putar:10,angkat:12,dekat:7,titik:[[XP,YP+1.9,ZM]],rebah:{angkat:9}},ikut:{putar:14}},
      anjungan:{di:A0(-1.84,YA,1.75),hadap:PA+24,nama:'anjungan',lantai:'kayu',tera:A0(1.95,YA,-1.3,PA-14),kamera:{putar:PA,angkat:13,dekat:6.6,titik:[A0(0,YB+.4,-1.6)],rebah:{angkat:9}},ikut:{putar:-6},
        tanda:{titik:[[XP-2.6,YP,-2.6],[XP+2.4,YP,-2.6],[XJ,3,KE[3]]],putar:2,angkat:15,rebah:{angkat:12}}}
    },
    jalan:[['haluan','perekam',[D0(2.4,YD,0),[-3.9,1.34,-.3],[-3.2,1.38,-1.35]]],['perekam','anjungan',[[-.6,YP,-1.9],[.2,1.38,-.35],[2.4,1.34,.95],[3.15,1.36,.55],[5.0,YA,-1.38]]]],
    tata({varian}){susun(varian)},
    peran:{
      'E37/buka':{lipat:LIPAT},
      'E37/mundur':{kila:[-2.5,YP,-3.35,26],tera:[2.35,YP,-3.2,-28]},
      'E37/mundur:tutup':{kila:[-1.05,YP,-2.25,16],tera:[.15,YP,-2.4,-6]},
      'E37/arah:tutup':{tera:A0(1.6,YA,1.75,PA-22)}
    },
    babak:{
      'E37/mundur':()=>({
        kamera:{putar:0,angkat:24,titik:[[-3.0,YP,-3.35],[-2.5,YP+1.6,-3.35],[1.45,YP,-1.6],[XJ,2,KE[3]]],tegak:{angkat:25},rebah:{angkat:19}},
        wadah:{
          baki:{slot:(_,r)=>singgah(r)||BAKI},
          ...Object.fromEntries([0,1,2].map(i=>['mesin'+(i+1),{slot:[slotMesin(i)]}])),
          gerbang:{slot:[[G[0],G[1]+.2,G[2],0]]}
        },
        alat:{arah:{di:[-.06,YP,-2.8],skala:1},ulang:{di:[-.06,YP,-1.6],skala:.8,warna:'#3f83cf'}},
        pasang(P){
          // Baki perekam: piring kuningan di atas kaki batu.
          P.rakit(r=>{r.pasang('batu',tabung(.4,.34,.08,{sisi:18}),{warna:'#8d86a0'});r.pasang('kuninganTempa',bubut([[0,.03],[.3,.03],[.4,.1],[.42,.1],[.32,0],[0,0]],{sisi:26}),{y:.06})}).position.set(BAKI[0],YP,BAKI[2])
          const kapsul=()=>P.benda('sinyal'),tulis=n=>kapsul().userData.tulisan.ganti(n),baki=new Vector3(...BAKI)
          const pulang=()=>{if(!M.sentuh.menarik&&kapsul().position.distanceTo(baki)>.05)M.gerak.lompat(kapsul(),baki,{detik:.44})}
          let nomor=0
          return {tampil(r,{kejadian,awal,baca:b}){
            const k=kejadian.find(k=>k.jenis==='olah'),ke=++nomor
            tercatat=r.alat('jejak').length
            aturPanah(b.mundur,awal)
            if(!k){tulis(b.nilai);for(const m of mesin)m.nyala(0);const t=aturJejak(b,{langsung:awal});if(r.di('sinyal')==='baki')pulang();return b.uji?t+.4:.3}
            // Kapsul berhenti di mesinnya, girnya berputar, lalu ia kembali ke baki dengan isi yang baru.
            const i=+k.mesin.slice(5)-1,m=mesin[i],a=m.gir.rotation.x
            tulis(k.masuk)
            M.bunyi?.('mesin',{kuat:.6})
            M.gerak.dari(.5,(n,l)=>{m.gir.rotation.x=a+(k.mundur?-1:1)*PI*n;m.nyala(sin(l*PI))},{ease:'halus',atas:m.gir})
            M.gerak.jeda(.3).then(()=>{if(ke!==nomor)return;tulis(k.keluar);M.percik(new Vector3(xMesin(i),YP+.8,ZM+.3),{jumlah:10,sebar:.8,warna:['#bfe4ff','#ffffff']});aturJejak(b);pulang()})
            return .8
          },
          async beres(){
            for(const [i,m] of mesin.entries())M.gerak.dari(.7,(_,l)=>m.nyala(sin(l*PI)),{ease:'rata',tunda:i*.36,atas:m.gir})
            await M.gerak.jeda(1.05)
            M.bunyi?.('nyala',{kuat:.7})
            for(const s of emas.titik.filter(s=>s.g.visible))M.percik(s.g.position.clone().setY(.6),{jumlah:9,sebar:1.4,naik:1.8,ukuran:1.6})
          },lepas(){tercatat=0}}
        }
      }),
      'E37/arah':()=>({
        kamera:{putar:-arahBenar.awal*.4-arahBenar.akhir*.6,angkat:20,titik:[A0(0,YB+.5,-1.6),A0(-2.3,YA,1.75),A0(-1.9,YA+1.6,1.75),A0(1.66,YA,2.4)],tegak:{angkat:21},rebah:{angkat:15}},
        wadah:{rak:{slot:slotRak,skala:1.18},jalur:{slot:slotModul,skala:1.18}},
        alat:{uji:{di:A0(1.4,YA,2.05),ry:PA,skala:.86,warna:'#e2553d'}},
        pasang(){
          rekaman.nyala(1);uji.nyala(.9)
          let nomor=0
          return {tampil(r,{kejadian,awal,baca:b}){
            const ke=++nomor,t=b.alir.titik,n=t.length
            pipa.forEach((_,i)=>nyalaPipa(i,i<n?1:0))
            papanSudut.forEach((h,i)=>h.ganti(i<n?t[i]+'°':''))
            if(kejadian[0]?.jenis==='tekan'&&b.uji){
              // Berkas berjalan maju melewati ketiga mesin, satu ayunan untuk tiap mesin.
              const s=b.uji.titik
              ;(async()=>{for(const d of s.slice(1)){if(ke!==nomor)return;uji.tulis('');await putarLampu(d,.34);if(ke!==nomor)return;uji.tulis(d===b.akhir?'':d);M.bunyi?.('putar',{kuat:.4})}})()
              return 1.15
            }
            const d=b.uji&&b.berlaku?b.uji.titik.at(-1):t.at(-1)
            uji.tulis(d===b.akhir?'':d)
            putarLampu(d,awal?0:.45)
          },
          async beres(){
            rekaman.nyala(1.5);uji.nyala(1.3);M.bunyi?.('nyala')
            M.percik(new Vector3(lx,YL+1.1,lz),{jumlah:16,sebar:1.4,naik:1.6})
            await M.gerak.jeda(.5)
          },lepas(){}}
        }
      })
    },
    tuntas(k,{langsung,varian}){
      if(k==='E37/mundur'){jejakPenuh(varian,langsung);aturPanah(false,langsung)}
      if(k==='E37/arah')ketemu(langsung)
    },
    adegan:{
      // Mereka memandang enam cahaya yang berbaris sampai ke kota, lalu berbalik ke arah kita.
      async 'E37/buka:0'({tokoh}){
        tokoh.kila.aturHadap(PI-.05,true);tokoh.tera.aturHadap(PI-.3,true);tokoh.lipat?.taruh([-4.3,0,-8.6],1.25)
        M.kam.bingkai([[-7.5,.4,2.2],[-4.3,.4,.8],[-5.9,6.6,1.5]],{putar:-3,angkat:8,longgar:1.04,dekat:7,rebah:{angkat:7}},true)
        await M.gerak.jeda(1.2)
      },
      async 'E37/buka:1'({tokoh,cerita}){
        tokoh.lipat?.taruh(LIPAT,LIPAT[3]*rad);tokoh.kila.aturHadap(36*rad);tokoh.tera.aturHadap(24*rad)
        cerita.bingkaiCerita(undefined,true)
        await M.gerak.jeda(.5)
      },
      async 'E37/arah:tutup:0'({tokoh}){
        const q=kapal.position
        tokoh.kila.lihat(q.clone())
        M.kam.bingkai([new Vector3(q.x-3.4,-.2,q.z),new Vector3(q.x+3.4,4.6,q.z),new Vector3(lx,YL+1.2,lz)],{putar:-arahBenar.awal-3,angkat:7,longgar:1.05})
        M.bunyi?.('dekat')
        await M.gerak.jeda(1.2)
      },
      async 'E37/tutup:1'({tokoh}){
        // Lipat memperlihatkan sayapnya yang sobek.
        M.kam.bingkai([D0(-2.9,-.1,2.9),D0(.55,-.1,2.9),D0(-1.4,2.3,2.2)],{putar:30,angkat:9,longgar:1.06,rebah:{putar:32}})
        tokoh.kila.lihat(tokoh.lipat.akar.position);tokoh.tera.lihat(tokoh.lipat.akar.position)
        await M.gerak.jeda(1)
      },
      async 'E37/tutup:2'({cerita}){cerita.bingkaiCerita();await M.gerak.jeda(.4)},
      async 'E37/arah:tutup:1'({cerita}){cerita.bingkaiCerita();await M.gerak.jeda(.2)}
    },
    sentuhan:[
      ...lentera.map(l=>({di:l.titik,jari:.55,saat(){l.nyala>.5?l.atur(0,{detik:.3}):l.atur(1);M.bunyi?.(l.nyala>.5?'padam':'nyala')}})),
      {di:[-4.3,5.2,-4.6],jari:.9,bunyi:['ketuk',{bahan:'logam',nada:-3}],saat(){M.percik(new Vector3(-4.3,5.4,-4.4),{jumlah:7,sebar:.8,naik:.8})}},
      {di:D0(-1.6,.6,-2.5),jari:.9,bunyi:['ketuk',{bahan:'logam',nada:2}],saat({tokoh}){tokoh.lipat?.lonjak(1);const q=D0(-1.6,0,-2.5);M.air.riak(q[0],q[2],1.5)}}
    ],
    siap({tokoh}){sayapLipat(M,tokoh.lipat,{robek:true});if(sudah)tokoh.kila.aturCahaya(1.05)},
    uji:{biru,emas,mesin,susun,ketemu,berkas:uji,rekaman,kapal}
  }
}
