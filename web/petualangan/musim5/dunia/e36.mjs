// E36 · Hujan turun merata di atas danau. Tiga saluran kaca yang diratakan, lalu panel di kaki menara keenam. Sesudah
// rata-ratanya tepat, menaranya menyala dan langitnya terbuka.
import {AdditiveBlending,DoubleSide,Group,Mesh,ShaderMaterial,Vector3} from '../../mesin/tiga.mjs'
import {bola,cincin,kotak,perakit,pulau,tabung} from '../../mesin/bentuk.mjs'
import * as p from '../../mesin/perabot.mjs'
import {buatHujan} from '../../mesin/cuaca.mjs'
import {buatLampu,buatPendar} from '../../mesin/lampu.mjs'
import naskah from '../e36.mjs'
import {BESI,PATINA,RONA,alatTetap,daratan,deret,kejauhan,kincir,kolomAir,langitHujan,papanAngka,rad,sela,taman,tanahHidup,tanpaCermin} from '../dunia.mjs'

const {PI,sin,min,max,abs,hypot}=Math
// Tinggi air: 0,06 satuan untuk tiap liter, di kedua tempat.
const K=-11,X=2.5,LITER=.06,DASAR=.62,ZA=-1.5,SISI=[-1,1],TIGA=[0,1,2],SAL=TIGA.map(i=>K+(i-1)*1.66),SIK=[X-1.05,X+.3,X+1.65],TUAS=[X+1.5,0,3.15],EMAS={pancar:'#ffb63a',terang:.75},LOGAM={lapuk:[.2,.2,.7,.9]}
const petak=(x,z)=>j=>[x+((j%2)-.5)*.78,.1,z+.92*(j>>1),0,0],UNDAK=[[.62,.44],[.36,1.24],[.1,2.04]]

export default function bangun(M,{selesai}){
  const sudah=selesai('E36'),{gerak}=M
  langitHujan(M,{zenit:'#2f6aa6',tengah:'#86b4d6',ufuk:'#ffdb9a',bawah:'#3d5668',mega:.8,matahari:{putar:-116,angkat:28,warna:'#ffe3b0',kuat:3.9},cahayaLangit:1.5,awan:false,kabut:{jauh:.0085,rendah:.004,surut:.5,mulai:16,warna:'#9db4c4',cahaya:'#ffe6b4'}})
  M.aturAir({jenis:'air',y:-.14,pusat:[-4,-8],petak:90,luas:170,dangkal:'#46a4e6',dalam:'#0e4288',buih:'#f1faff',ombak:.3,arus:[.04,.03]})
  const T=tanahHidup(M),{tanah}=daratan(M,T,[[pulau(8.8,{biji:61,tepi:.1,dalam:6,gelombang:.1}),K,-.03,.8],[pulau(8.8,{biji:67,tepi:.1,dalam:6,gelombang:.1}),X,-.03,.8],[pulau(3.2,{biji:71,tepi:.2,dalam:5,gelombang:.15}),X+.9,-.03,-10.2]],{tebing:'#55616e',
    isi(b){for(const [x,z,s,n] of [[K-6,2.6,.8,3],[K+4.6,-3.6,.8,5],[K-1.4,-5.4,.9,7],[X-4.8,-3.4,.8,9],[X+5.4,-2.6,.9,11],[X+2.6,-9,.6,13],[X-1.2,-10.6,.7,15],[X+6.4,4.2,.6,17],[-4.2,4.4,.5,19]])p.batuan(b,{x,y:-.12,z,jumlah:5,sebar:.8,besar:s,biji:n,warna:'#667280'})}})

  const W=perakit(M),A=perakit(M)
  // Tiga saluran bersebelahan, bak-baknya di depan masing-masing, dan penampung hujan yang masih tertutup kisi --------
  W.pasang('batu',kotak(5.6,DASAR,1.5,{r:.05}),{x:K,z:ZA,warna:'#66727d'})
  for(const i of TIGA)W.pasang('batu',kotak(1.6,.1,2.6,{r:.03}),{x:SAL[i],z:1.45,warna:['#5b7f94','#6b8578','#8a7a68'][i]})
  W.pasang('tembaga',kotak(2.2,.12,1,{r:.03}),{x:K,z:3.95,warna:'#b5663f',bahan:PATINA});for(const s of SISI){W.pasang('tembaga',kotak(.08,.72,1,{r:.02}),{x:K+s*1.06,z:3.95,warna:'#b5663f',bahan:PATINA});for(const y of [.36,.72])A.pasang('besi',kotak(2.2,.06,.06,{r:.01}),{x:K,y,z:3.95+s*.47,bahan:BESI})}
  for(let i=0;i<7;i++)A.pasang('besi',kotak(.05,.05,.98,{r:.01}),{x:K-.9+i*.3,y:.73,z:3.95,bahan:BESI})
  // Panel tiga siklus di kaki menara.
  W.pasang('batu',kotak(4.3,DASAR,1.4,{r:.05}),{x:X+.3,z:ZA,warna:'#66727d'})
  for(const i of [0,1])W.pasang('batu',kotak(.95,.1,.8,{r:.03}),{x:SIK[i],z:.42,warna:'#5a6570'});for(const [y,z] of UNDAK)W.pasang('batu',kotak(1.65,y,.82,{r:.03}),{x:SIK[2],z,warna:'#5b7f94'});for(const [y,z] of [[.5,2.5],[.12,3.35]])W.pasang('tembaga',kotak(2.7,y,.86,{r:.03}),{x:X-1.28,z,warna:'#b5663f',bahan:PATINA})
  const titikLampu=p.mercusuar(W,{tinggi:5.1,r:1.2,nyala:null,x:X+.9,y:0,z:-9.8})
  p.krat(W,{x:K+3.6,z:-1.8,ry:.4});p.tong(W,{x:X-3.6,z:-2.2,s:1.1});p.dermaga(W,{dari:[X+4.6,5.4],ke:[X+4.6,9.6],y:.02,lebar:1.8,dasar:-1.5,biji:4})
  W.jadi(M.adegan,{nama:'saluran'});A.jadi(M.adegan,{nama:'kisi'})

  const kaca=(l,t,d)=>R=>R.pasang('kaca',kotak(l,t,d,{r:0}),{bahan:{tanpaBayang:true}})
  const kacaR=deret(M,kaca(1.6,1,1.04),3,{nama:'kaca saluran'}),tiangR=deret(M,R=>R.pasang('kuningan',kotak(.1,1,.1,{r:0}),{bahan:LOGAM}),8,{nama:'tiang'}),bibirR=deret(M,R=>R.pasang('kuningan',kotak(5.1,.07,.08,{r:0}),{bahan:LOGAM}),2,{nama:'bibir'})
  const airR=kolomAir(M,{geometri:kotak(1.57,1,.98,{r:0}),banyak:3}),airP=kolomAir(M,{geometri:kotak(.1,1,.98,{r:0}),banyak:2}),papanR=papanAngka(M,{banyak:3,l:1.1,t:.42,tinggi:.32})
  airR.tata(SAL.map(x=>({x,y:DASAR,z:ZA})));airP.tata(SISI.map(s=>({x:K+s*.83,y:DASAR,z:ZA})));papanR.tata(SAL.map(x=>({x,y:.1,z:ZA+.79})))
  const pintu=SISI.map(s=>{const g=new Group(),R=perakit(M,{ao:false});R.pasang('tembaga',kotak(.08,3.6,1.03,{r:.01}),{warna:'#c0744a',bahan:PATINA});R.pasang('kuningan',cincin(.16,.04,{sisi:22,ruas:7}).rotateX(PI/2),{y:3.76,bahan:LOGAM});R.jadi(g,{nama:'pintu',diam:false});g.position.set(K+s*.83,0,ZA);M.adegan.add(g);return g})
  const emas=new Mesh(kotak(5.1,.05,.04,{r:0}),M.bahan('kuningan',EMAS));emas.position.set(K,0,ZA+.56);M.adegan.add(emas)
  let bibir=48,terbuka=0,rataAir=0
  /** Pintu antarsaluran: 0 tertutup sampai bibir, 1 terangkat di atas muka air. Airnya tidak bergerak. */
  function angkatPintu(k){terbuka=k;const bawah=DASAR+bibir*LITER+.12-3.6,atas=DASAR+rataAir+.3;for(const g of pintu)g.position.y=bawah+(atas-bawah)*k;for(const i of [0,1])airP.pasang(i,k>.02?rataAir:0);emas.visible=k>.5;emas.position.y=DASAR+rataAir-.025}

  const kacaS=deret(M,kaca(1.02,3.5,.92),3,{nama:'kaca siklus'}),rangkaS=deret(M,R=>{for(const y of [0,3.46])for(const s of SISI)R.pasang('kuningan',kotak(1.08,.07,.07,{r:0}),{y,z:s*.47,bahan:LOGAM});for(const x of SISI)for(const z of SISI)R.pasang('kuningan',kotak(.06,3.5,.06,{r:0}),{x:x*.52,z:z*.47,bahan:LOGAM})},3,{nama:'rangka siklus'})
  for(const d of [kacaS,rangkaS])d.tata(SIK.map(x=>({x,y:DASAR,z:ZA})))
  const airM=kolomAir(M,{geometri:kotak(.96,1,.86,{r:0}),banyak:3}),papanM=papanAngka(M,{banyak:3,l:.95,t:.42,tinggi:.31}),papanS=papanAngka(M,{banyak:3,l:1.05,t:.33,tinggi:.22})
  airM.tata(SIK.map(x=>({x,y:DASAR,z:ZA})));papanM.tata(SIK.map(x=>({x,y:DASAR+3.12,z:ZA+.5})));papanS.tata(SIK.map(x=>({x,y:DASAR+3.62,z:ZA+.4})));TIGA.forEach(i=>papanS.ganti(i,'siklus '+(i+1)))
  // Batang emas = rata-rata tiga siklus. Garis hijau laut = target. Papannya di kiri, supaya kolomnya tetap terbaca.
  const batang=new Group(),sasaran=new Group(),RB=perakit(M,{ao:false}),RS=perakit(M,{ao:false})
  RB.pasang('kuningan',kotak(4,.085,.06,{r:.02}),{y:-.0425,bahan:EMAS});for(const s of SISI)RB.pasang('kuningan',bola(.12,{sisi:14}),{x:s*2,y:-.12,bahan:EMAS});RB.jadi(batang,{nama:'rata-rata',diam:false})
  RS.pasang('mainan',kotak(4.1,.05,.05,{r:.01}),{y:-.025,warna:'#19a89c',bahan:{pancar:'#19a89c',terang:.35}});RS.jadi(sasaran,{nama:'target',diam:false})
  for(const [g,z] of [[sasaran,.5],[batang,.6]]){g.position.set(X+.3,DASAR,ZA+z);M.adegan.add(g)}
  const papanB=papanAngka(M,{banyak:1,l:1.34,t:.4,tinggi:.28,induk:batang,warna:'#ffe2a0'}),papanT=papanAngka(M,{banyak:1,l:1.34,t:.4,tinggi:.26,induk:sasaran,warna:'#d8f3ee'});papanB.tata([{x:-2.6,y:-.5,z:.02}]);papanT.tata([{x:-2.6,y:.08,z:0}]);papanB.ganti(0,'rata-rata')

  // Kincir tersentak selama salurannya belum rata ---------------------------------------------------------------
  const roda=new Group(),RK=perakit(M,{ao:false});kincir(RK,{r:2.5,tebal:.9,pelat:[[0,1]]});RK.jadi(roda,{nama:'kincir',diam:false});roda.position.set(K-4.4,1.7,-6.2);M.adegan.add(roda)
  const B=perakit(M);B.pasang('bata',kotak(1.7,5.4,1.2,{r:.05}),{x:K-4.4,y:-1.4,z:-7.8,warna:'#7f8d95',bahan:{lapuk:[.7,.1,1,.5]}});for(const s of SISI)B.pasang('kayuTua',kotak(.24,3.6,.24,{r:.03}),{x:K-4.4+s*1.1,y:-1.4,z:-5.5,warna:'#5f4c3d'});B.jadi(M.adegan,{nama:'penyangga kincir'})
  // Menara keenam: lampu, dan berkas yang menyapu danau.
  const L0=titikLampu?.isVector3?titikLampu:new Vector3(...(titikLampu||[X+.9,5.9,-9.8])),lampuM=buatLampu(M,{di:L0,s:1.9,pendar:2.6,nyala:0}),uB={uKuat:{value:0}},berkas=new Group()
  const sinar=new ShaderMaterial({transparent:true,depthWrite:false,side:DoubleSide,blending:AdditiveBlending,uniforms:uB,
    vertexShader:'varying vec3 vN,vV;varying float vJ;void main(){vJ=position.x/30.;vec4 q=modelViewMatrix*vec4(position,1.);vN=normalMatrix*normal;vV=-q.xyz;gl_Position=projectionMatrix*q;}',
    fragmentShader:'uniform float uKuat;varying vec3 vN,vV;varying float vJ;void main(){float a=pow(abs(dot(normalize(vN),normalize(vV))),1.7)*pow(1.-clamp(vJ,0.,1.),1.6)*uKuat;gl_FragColor=vec4(vec3(1.,.83,.48)*a,a);}'})
  for(const s of [0,PI]){const m=new Mesh(tabung(.14,2.6,30,{sisi:26,r:0}).rotateZ(-PI/2),sinar);m.rotation.y=s;m.renderOrder=6;berkas.add(m)}
  berkas.position.copy(L0);M.adegan.add(berkas)
  let laju=0,terang=0,kedip=false,kuat=0
  const menara=(n,langsung)=>{kedip=n>1;terang=min(1,n);langsung?lampuM.pasang(terang):lampuM.atur(terang,{detik:.5});if(langsung){kuat=terang;uB.uKuat.value=kuat}}
  M.ambien((t,dt)=>{
    roda.rotation.z-=dt*(laju||.95*max(0,sin(t*2.6))**4+.04)
    const a=terang*(kedip?1.15+.3*sin(t*6.2):terang<1?.6:1);kuat+=(a-kuat)*min(1,dt*4);uB.uKuat.value=kuat;berkas.visible=kuat>.01;berkas.rotation.y=.42*sin(t*.33)
  })

  // Hujan merata, dan langit-langit awan gelap yang tersingkap di akhir -------------------------------------------------
  const hujan=buatHujan(M,{jumlah:1900,luas:[16,12,16],laju:10,miring:.05,titik:r=>[r()<.5?r.antara(K-6,K+6):r.antara(X-6,X+6),-.1,r.antara(-5,8)],percikan:170})
  const awanG=tanpaCermin(sela(M,{letak:[[-30,12,-34,12],[-17,16,-36,13],[-5,12.5,-33,12],[7,16.5,-36,13],[19,12,-33,12],[-24,21,-28,12],[-9,23,-30,12],[8,24,-30,12],[24,21,-28,12]],warna:'#71808f',teduh:'#33424f'}))||null
  const daftarAwan=[awanG].flat().filter(o=>o?.position)
  function cuaca(k){M.langit.terang(.7+.42*k);hujan.atur(.85*(1-k));for(const o of daftarAwan){o.position.y=34*k*k;o.visible=k<.98}M.basah(.9-.35*k)}
  const hijau=taman(M,{T,luas:[K-8.5,-7,X+9,9.4],tanah,boleh:(x,z)=>!(abs(x-K)<3&&z>-2.7&&z<4.8)&&!(abs(x-X)<3.1&&z>-2.6&&z<3.9)&&!(abs(x-K+4.4)<1.6&&z<-4.6),urut:(x,z)=>min(1,min(hypot(x-K,z),hypot(x-X,z))*.11),rumput:620,lumut:130,paku:52,biji:15})
  const Lk=perakit(M),lampu=[[K+4.4,2.4,2.9],[-3.4,2.2,.2]].map(([x,z,ry])=>p.tiangLentera(Lk,{x,z,y:-.04,ry,nyala:null})).map(di=>buatLampu(M,{di,s:.85,pendar:1.4,nyala:1}));Lk.jadi(M.adegan,{nama:'lentera'})
  kejauhan(M,{selesai,tanpa:['menara','kincir'],geser:[0,-1,-6]})
  const alatG=alatTetap(M,'tuas',{di:TUAS}),dudukan=buatPendar(M,{jari:.75,warna:'#ffcf70',kuat:0});M.adegan.add(dudukan);dudukan.visible=false
  // Perabot kecil di daratan tidak perlu dipantulkan danau.
  const lembaran=L=>L.flatMap(o=>{const h=[];o.traverse(x=>x.isMesh&&h.push(x));return h})
  tanpaCermin([...[kacaR,tiangR,bibirR,kacaS,rangkaS].flatMap(d=>d.daftar),...[papanR,papanM,papanS,papanB,papanT].flatMap(q=>[...q.D.daftar,...lembaran(q.teks.map(t=>t.g))]),airR.mesh,airP.mesh,airM.mesh,...lembaran([batang,sasaran,...pintu,alatG.g])])
  const baca=(id,s)=>naskah.alur.find(l=>l.id===id).soal.baca(s),mulai=(id,v)=>{const {soal}=naskah.alur.find(l=>l.id===id);return soal.baca(soal.awal(v))}
  function aturRata(b,langsung){b.tinggi.forEach((v,i)=>{langsung?airR.pasang(i,v*LITER):airR.atur(i,v*LITER,{detik:.7});papanR.ganti(i,v+' L')})}
  function aturSiklus(b,langsung){
    b.tinggi.forEach((v,i)=>{langsung?airM.pasang(i,v*LITER):airM.atur(i,v*LITER,{detik:.7});papanM.ganti(i,v+' L')})
    const y=DASAR+b.rata.p/b.rata.q*LITER,a=batang.position.y;if(langsung){gerak.hentikan(batang);batang.position.y=y}else gerak.dari(.8,k=>{batang.position.y=a+(y-a)*k},{atas:batang})
  }
  function mula(varian){
    const b=mulai('rata',varian),c=mulai('siklus',varian),H=b.bibir*LITER
    bibir=b.bibir;rataAir=b.rata.p/b.rata.q*LITER;laju=0;aturRata(b,true);aturSiklus(c,true);sasaran.position.y=DASAR+c.target*LITER;papanT.ganti(0,'target '+c.target+' L')
    kacaR.tata(SAL.map(x=>({x,y:DASAR,z:ZA,sy:H})));tiangR.tata([-1.5,-.5,.5,1.5].flatMap(n=>SISI.map(s=>({x:K+n*1.66,y:DASAR,z:ZA+s*.53,sy:H+.06}))));bibirR.tata(SISI.map(s=>({x:K,y:DASAR+H,z:ZA+s*.53})))
    angkatPintu(0);menara(0,true);cuaca(sudah?1:0);hijau.atur(sudah?1:0);dudukan.visible=false
  }
  mula(0)
  const pinjam=a=>{a.g.visible=false;return ()=>{a.g.visible=true}}

  const D={
    rona:{...RONA,jenuh:1.1},pasca:{pajanan:1.04},suasana:'hujan',lantai:'batu',tanah,teduh:{pusat:new Vector3(-4,1,0),jari:17},
    titik:{
      saluran:{di:[K-3.2,0,1.2],hadap:28,nama:'tiga saluran',tera:[K+3.2,0,1.2,-28],lipat:[K+6.6,1.0,4.6,192],lipatJauh:true,kamera:{putar:12,angkat:12,titik:[[K,4.3,-1.5]],rebah:{putar:22}}},
      menara:{di:[X-3.3,0,1.3],hadap:28,nama:'kaki menara keenam',tera:[X+3.3,0,1.0,-28],lipat:[X+5.9,1.1,3.0,192],lipatJauh:true,kamera:{putar:8,angkat:9,titik:[[X+.9,6.2,-9.8]],rebah:{putar:18},jelajah:{tegak:{putar:-44,angkat:16},rebah:{putar:-26,angkat:16}}},
        tanda:{titik:[[K-2.7,.4,-1],[K+2.7,.4,-1],[K,3.4,-1.5]],putar:26,angkat:15,longgar:1.12}}
    },
    jalan:[['saluran','menara',[[K+4,0,3.2],[-4,0,3.0],[X-3.7,0,2.4]]]],
    peran:{'E36/rata':{kila:[K-3.3,0,-.6,30],tera:[K+3.3,0,-.6,-30]},'E36/siklus':{kila:[X-3.2,0,-.2,30],tera:[X+3.2,0,-.4,-30]}},
    tata({varian}){mula(varian)},
    babak:{
      'E36/rata':{
        kamera:{putar:0,angkat:31,wadah:['hujan'],titik:[[K-2.6,4.3,-1.5],[K+2.6,4.3,-1.5],[K-2.65,.1,2.2],[K+2.65,.1,2.2]],tegak:{longgar:1.02},rebah:{putar:8,angkat:29,longgar:1.02}},
        wadah:{...Object.fromEntries(TIGA.map(i=>['saluran'+(i+1),{slot:petak(SAL[i],.42),soket:false,skala:.95}])),hujan:{slot:[[K-.5,.12,3.95],[K+.5,.12,3.95]],soket:false,skala:.95}},tinggal:true,
        pasang(){
          return {
            tampil(r,{awal,baca:b,kejadian=[]}){aturRata(b,awal);if(!awal&&kejadian.length)M.bunyi?.('tuang',{lama:.6,kuat:.6});return awal?0:.8},
            // Pintunya terangkat, dan airnya tetap diam karena sudah sama tinggi.
            async beres(){M.bunyi?.('rantai',{lama:1.2});laju=.55;await gerak.dari(1.4,k=>angkatPintu(k));M.kam.hentak(.015)}}
        }
      },
      'E36/siklus':{
        kamera:{putar:0,angkat:16,wadah:['siklus1','siklus3','penampung','menara'],titik:[[X-3.0,1.4,-1],[X+2.3,4.6,-1.5],[X-2.6,0,3.75]],tegak:{longgar:1.02},rebah:{putar:9,longgar:1.02}},
        wadah:{siklus1:{slot:[[SIK[0],.1,.42]],soket:false,skala:.95},siklus2:{slot:[[SIK[1],.1,.42]],soket:false,skala:.95},siklus3:{slot:j=>[SIK[2]+((j%2)-.5)*.78,...UNDAK[j>>1]||UNDAK[2],0,0],soket:false,skala:.95},penampung:{slot:i=>[X-2.1+.82*(i%3),i<3?.5:.12,i<3?2.5:3.35,0,0],soket:false,skala:.95}},
        alat:{menara:{di:TUAS}},tinggal:true,
        pasang(){
          const kembali=pinjam(alatG)
          return {lepas:kembali,
            tampil(r,{awal,baca:b,kejadian=[]}){
              aturSiklus(b,awal);menara(b.lampu?b.selisih===0?1:b.selisih<0?.3:1.4:0,awal);if(!awal&&kejadian[0]?.jenis==='pindah')M.bunyi?.('tuang',{lama:.6,kuat:.6})
              return awal?0:.9
            },
            async beres(){M.bunyi?.('nyala');M.percik(L0.clone(),{jumlah:22,jenis:'bintang',warna:['#ffe7a8','#fff6da'],sebar:2,naik:1,umur:1.3});gerak.dari(3.4,k=>cuaca(k),{ease:'sinus',atas:berkas});await gerak.jeda(1.5)}}
        }
      }
    },
    tuntas(k,{langsung,keadaan}){
      const w=k.split('/')[1]
      if(w==='rata'){laju=.55;if(langsung){aturRata(baca('rata',keadaan),true);angkatPintu(1)}}
      else if(w==='siklus'){if(langsung){aturSiklus(baca('siklus',keadaan),true);menara(1,true);cuaca(1);hijau.atur(1)}else hijau.ke(1,3.6)}
    },
    adegan:{
      async 'E36/buka'(){M.kam.bingkai([[K-7,-.4,-6],[K-1.6,0,.6],[K-4.4,4.6,-6.2]],{putar:14,angkat:9,longgar:1.05});await gerak.jeda(.8)},
      async 'E36/buka:1'(){M.kam.bingkai([[K-2.7,.1,-.6],[K+2.7,.1,-.6],[K,4.3,-1.5]],{putar:-8,angkat:14,longgar:1.06});await gerak.jeda(.6)},
      async 'E36/buka:2'({cerita}){cerita.bingkaiCerita()},
      async 'E36/rata:tutup:0'(){M.kam.bingkai([[K-2.7,.3,-1],[K+2.7,.3,-1],[K,4.6,-1.5]],{putar:10,angkat:11,longgar:1.05});await gerak.jeda(.5)},
      async 'E36/siklus:tutup:0'(){M.kam.bingkai([[X-6,0,-4],[X+6,0,-4],[X+.9,7.4,-9.8]],{putar:10,angkat:6,longgar:1.04});await gerak.jeda(.8)},
      async 'E36/tutup:0'({cerita}){cerita.bingkaiCerita()},
      async 'E36/tutup:1'(){M.kam.bingkai([[X-9,0,-8],[X+9,0,-8],[X+.9,7.6,-9.8]],{putar:-6,angkat:5,longgar:1.05});await gerak.jeda(.8)},
      async 'E36/tutup:2'({tokoh:{lipat},cerita}){lipat.aturHadap?.(207*rad);cerita.bingkaiCerita();await gerak.jeda(.6)},
      // Dudukan kosong di haluan Lipat, tempat cahaya berikutnya.
      async 'E36/tutup:3'({tokoh:{lipat}}){
        const d=lipat.dudukan?.(),q=d?.isVector3?d.clone():d?.getWorldPosition?d.getWorldPosition(new Vector3()):new Vector3(X+3.9,1.9,2.6)
        dudukan.position.copy(q);dudukan.visible=true;gerak.dari(1.2,k=>{dudukan.material.uniforms.uKuat.value=.8*k},{atas:dudukan})
        M.kam.bingkai([[q.x-1.3,q.y-1.1,q.z],[q.x+1.5,q.y+.9,q.z]],{putar:-10,angkat:12,longgar:1.05});await gerak.jeda(.9)
      }
    },
    sentuhan:lampu.map(l=>({di:l.titik,jari:.55,saat(){l.nyala>.5?l.atur(0,{detik:.3}):l.atur(1);M.bunyi?.(l.nyala>.5?'padam':'nyala')}})),
    uji:{menara,cuaca,angkatPintu}
  }
  return D
}
