// E26 · Mesin dua susunan. Kubah besar di belakang meja mesin; cahayanya mengalir dari depan ke belakang.
// Kotak cahaya di papan dipeluk bingkai tepat di tempat tulisannya memakai tanda kurung.
import {Group,InstancedMesh,Mesh,Object3D,Vector3} from '../../mesin/tiga.mjs'
import {TAU,perakit,kotak,tabung,bubut,bola,cincin,tali,pahat,lengkungan,bintang,kubah as bentukKubah} from '../../mesin/bentuk.mjs'
import * as p from '../../mesin/perabot.mjs'
import {buatLampu} from '../../mesin/lampu.mjs'
import {gumpalAwan} from '../../mesin/cuaca.mjs'
import {rad,latar,terasLayang,awalBabak,sifatAwan,kubahTeleskop,bayangAwan,menaraPutih} from '../dunia.mjs'
import naskah from '../e26.mjs'

const {PI,ceil,floor,min,sin,cos}=Math
// T permukaan meja. Mesin kembar berdiri di CM dan menghadap ke +x, jadi kameranya melihat dari sisi seberang kubah.
const T=.78,WARNA=['#ff9a38','#4aa6f2'],CM=[12.5,-11],K=(x,y,z)=>[CM[0]+z,y,CM[1]-x],SUDUT=[42,-30]

/** Papan kotak cahaya. Tiap salinan dipeluk bingkai, persis seperti tanda kurung pada tulisannya. */
function papanKotak(M,induk,{x=0,y=1,z=-2.75,s=1}){
  const g=new Group(),r=perakit(M,{ao:false}),o=new Object3D()
  g.position.set(x,y,z);g.scale.setScalar(s);induk.add(g)
  r.pasang('kayuGelap',kotak(4.9,3.9,.16,{r:.06}),{z:-.16});r.pasang('cat',kotak(4.7,3.66,.08,{r:.04}),{y:.12,z:-.06,warna:'#26235a'})
  for(const q of [-.02,3.82])r.pasang('kuningan',kotak(5.06,.12,.26,{r:.04}),{y:q,z:-.1})
  r.jadi(g,{nama:'papan kotak'})
  const buat=(geo,bahan,n)=>{const m=new InstancedMesh(geo,bahan,n);m.count=0;m.frustumCulled=false;g.add(m);return m}
  const kubus=WARNA.map(w=>buat(kotak(1,1,.7,{r:.12}),M.bahan('lampu',{warna:w,pancar:w,terang:.7,tanpaBayang:true}),96)),palang=buat(kotak(1,1,1,{r:0}),M.bahan('kuningan',{}),240)
  const tulis=M.angka.tulisan('0',{tinggi:.48,warna:'#fff3d6',maks:4.3}),energi=M.angka.tulisan('',{tinggi:.33,warna:'#ffd98a',maks:4.3})
  tulis.position.set(0,3.34,.02);energi.position.set(0,2.84,.02);g.add(tulis,energi)
  return {g,atur({muatan,kali:[ka,kb,kc],tulisan,energi:e},ket='',detik=0){
    tulis.ganti(tulisan);energi.ganti('Energi '+e+ket)
    const grup=[[muatan[0],ka,0],[muatan[1],kb,1]].filter(q=>q[0]),kolom=grup.reduce((n,[a,k])=>n+ceil(a/2)*k,0),sela=grup.reduce((n,q)=>n+q[1],0)
    const P=min(.38,4.1/(kolom+.5*sela+.4),1.95/(kc*2.9)),lebar=(kolom+.5*sela-.5)*P,isi=[0,0]
    let b=0
    const taruh=(m,i,x,y,l,t)=>{o.position.set(x,y,.03);o.scale.set(l,t,P*.5);o.updateMatrix();m.setMatrixAt(i,o.matrix)}
    const bingkai=(x,y,l,t,d)=>{for(const [a,c,w,h] of [[x+l/2,y,l+d,d],[x+l/2,y+t,l+d,d],[x,y,d,t],[x+l,y,d,t]])taruh(palang,b++,a,c,w,h)}
    if(kolom)for(let i=0;i<kc;i++){
      const y=1.5+(i-kc/2)*2.9*P+.45*P
      let x=-lebar/2
      for(const [a,k,w] of grup)for(let j=0;j<k;j++){
        const l=ceil(a/2)*P
        for(let q=0;q<a;q++)taruh(kubus[w],isi[w]++,x+P*(floor(q/2)+.5),y+(q%2)*P,P*.82,P*.82)
        if(k>1)bingkai(x-.1*P,y-.16*P,l+.2*P,2.12*P,.03)
        x+=l+.5*P
      }
      if(kc>1)bingkai(-lebar/2-.32*P,y-.38*P,lebar+.64*P,2.54*P,.055)
    }
    palang.count=b
    for(const m of [...kubus,palang])m.instanceMatrix.needsUpdate=true
    const muncul=k=>kubus.forEach((m,i)=>{m.count=ceil(isi[i]*k)})
    if(detik)M.gerak.dari(detik,muncul,{ease:'rata',atas:g});else muncul(1)
  }}
}

export default function bangun(M,{selesai}){
  latar(M,{selesai,tanpa:['kubah'],biji:5,langit:{zenit:'#243a9a',tengah:'#7b8ae2',ufuk:'#ffe0b4',nebula:['#7f8fe6','#e0a6c4'],lebarUfuk:.2,cahayaLangit:1.2,matahari:{putar:-58,angkat:36,warna:'#fff0d2',kuat:3.9},
    planet:[{putar:-32,angkat:15,jari:15,jenis:'gas',warna:['#a9b7ea','#e6e9fb','#8a94d6'],udara:'#dfe6ff',biji:3},{putar:-104,angkat:17,jari:20,jenis:'gas',warna:['#d99a86','#f6ddc0','#9a76b4'],cincin:{dalam:1.35,luar:2,warna:'#f8e6cc',miring:.3,guling:.3},biji:6}],
    kabut:{jauh:.0042,rendah:0,surut:.2,mulai:24,warna:'#c9c0e6',cahaya:'#fff0d0'}},awan:{terang:'#f6e6dc',teduh:'#8289cf'},warna:'#f8ece4',teduh:'#949ad8'})
  // Awan yang berkumpul lalu bertumpuk-tumpuk, terlihat dari sisi mesin kembar.
  gumpalAwan(M,{letak:[[34,-14,-9],[41,-2,-13],[30,8,-15],[46,-26,-10]].flatMap(([x,z,y],i)=>Array.from({length:7},(_,k)=>[x+2.2*sin(k*2.4+i),y+k*1.55,z+3.4*cos(k*2.1+i),5.4-k*.45])),biji:9,warna:'#fbeee4',teduh:'#8b90d2',pekat:1,laju:.16})
  M.aturAir({jenis:'lantai',y:.018,pusat:[4,-7],bundar:14.2,petak:30,kilap:.2})
  const R=perakit(M),adegan=M.adegan
  terasLayang(M,R,{x:4,z:-7,r:15,sabuk:[8.2,11.6],pagar:[[42,318]],taman:150,dalam:7})
  bayangAwan(M,{di:[4,.03,-7],jari:14,kuat:.3})

  // Kubah besar di tengah teras. Dua roda kecil di dalamnya terlihat lewat celah.
  const kubah=kubahTeleskop(M,{r:4.6,dinding:1.9,teropong:false});kubah.g.position.set(0,0,-11);adegan.add(kubah.g)
  {const r=perakit(M,{ao:false});p.rodaGigi(r,{r:1.15,gigi:18,x:-.75,y:2.75,z:2.1});p.rodaGigi(r,{r:.76,gigi:12,x:1.05,y:2.6,z:2.15,warna:'#d9824f'});r.pasang('besi',tabung(.12,.12,3.6,{sisi:8}).rotateZ(PI/2),{x:1.8,y:2.7,z:2});r.jadi(kubah.badan||kubah.g,{nama:'roda kubah',diam:false})}
  // Tanda tujuan putaran kubah: tiang bintang di depan alasnya.
  const at=SUDUT[1]*rad,TU=[6*sin(at),-11+6*cos(at)]
  R.di({x:TU[0],z:TU[1],ry:at},r=>{r.pasang('marmer',tabung(.34,.28,.3,{sisi:18}));r.pasang('kuningan',tabung(.06,.05,2.5,{sisi:9}),{y:.3});r.pasang('mainan',bintang(.5,.12,{r:.02}),{y:3.1,warna:'#e4573f'});r.pasang('mainan',pahat([[-.42,0],[.42,0],[0,-.72]],.1,{r:.02}),{y:2.42,warna:'#e4573f'})})
  menaraPutih(R,{x:-7.6,z:-13.5,t:6.4,r:.85,nyala:true});menaraPutih(R,{x:8.4,z:-19.4,t:7.6,r:.95,nyala:true})
  for(const [x,z,s,b] of [[-7.2,-3.8,1.6,3],[-7.8,-8.2,1.3,6],[7.2,-3.6,1.5,4],[6.6,-18,1.7,8],[16.4,-3.4,1.4,2]]){R.pasang('marmer',bubut([[.42,0],[.52,.1],[.46,.5],[.58,.62],[.48,.62],[.42,.5]],{sisi:16}),{x,z});p.pohon(R,{x,z,y:.42,s,biji:b,jenis:b%2?'cemara':'bundar'})}
  const tiang=[[-8.9,-6],[5,2.4],[8.6,-6.6],[8.6,-15.4]].map(([x,z],i)=>p.tiangLentera(R,{x,z,ry:i%2?PI:0,tinggi:2.2,nyala:null}))

  // Meja mesin utama ------------------------------------------------------------------------------------
  const meja=(r,l,d,z)=>{
    r.pasang('marmer',kotak(l,T-.1,d,{r:.07}),{z,warna:'#e6dce8'});r.pasang('cat',kotak(l+.14,.1,d+.14,{r:.03}),{y:T-.1,z,warna:'#35317a'})
    for(const s of [-1,1]){r.pasang('kuningan',kotak(l+.2,.09,.1,{r:.02}),{y:T-.13,z:z+s*(d/2+.06)});for(const q of [-1,1])r.pasang('kuningan',bola(.1,{sisi:10}),{x:q*(l/2),z:z+s*d/2,y:T-.02})}
    r.pasang('kayuGelap',kotak(l-.3,.44,.98,{r:.05}),{z:2.42});r.pasang('kuningan',kotak(l-.22,.06,1.04,{r:.02}),{y:.38,z:2.42})
  }
  meja(R,5.5,3.7,-.15)
  R.jadi(adegan,{nama:'teras mesin'})
  const lampu=tiang.map(t=>buatLampu(M,{di:t,s:.78,nyala:1,pendar:.7}))

  /** Dua jalur kaca, satu penggabung, dan satu keluaran menuju papannya. */
  function buatMesin(induk,{ox=0,J=1.35,papan}){
    const r=perakit(M,{ao:false}),y=T+.13,jalur=s=>[[ox+s*J,y,1.2],[ox+s*J,y,-.35],[ox+s*J*.55,y,-.82],[ox,y,-1.02]],keluar=[[ox,y,-1.02],[ox,y,-1.95],[ox,y+.3,-2.3],[ox,papan.y+.2,papan.z+.1]]
    const semua=[jalur(-1),jalur(1),keluar]
    for(const q of semua){r.pasang('kaca',tali(q,{r:.15,sisi:9,ruas:22}))}
    r.pasang('kuningan',bubut([[0,0],[.3,0],[.34,.1],[.26,.26],[0,.3]],{sisi:18}),{x:ox,y:T,z:-1.02});r.pasang('mainan',bola(.12,{sisi:12}),{x:ox,y:T+.24,z:-1.02,warna:'#e4573f'})
    for(const s of [-1,1])for(const z of [1.2,-.62])r.pasang('kuningan',cincin(.17,.03,{sisi:16,ruas:5}),{x:ox+s*J*(z<0?.78:1),y,z,rx:PI/2})
    r.jadi(induk,{nama:'jalur kaca',bayang:false})
    const nyala=semua.map((q,i)=>{const w=WARNA[i]||'#ffe2a0',m=new Mesh(tali(q,{r:.065,sisi:6,ruas:22}),M.bahan('lampu',{warna:w,pancar:w,terang:1.5,tanpaBayang:true}));induk.add(m);return m}),P=papanKotak(M,induk,{x:ox,...papan})
    return {P,atur(h,ket,detik){nyala[0].visible=h.muatan[0]>0;nyala[1].visible=h.muatan[1]>0;nyala[2].visible=h.energi>0;P.atur(h,ket,detik)}}
  }
  const utama=new Group();adegan.add(utama)
  const mesin=buatMesin(utama,{papan:{y:.95,z:-2.75,s:.86}})

  // Mesin kembar ------------------------------------------------------------------------------------------
  const kembar=new Group();kembar.position.set(CM[0],0,CM[1]);kembar.rotation.y=PI/2;adegan.add(kembar)
  const Q=perakit(M),OX=1.62,J=.68
  meja(Q,6.3,3.7,-.15)
  const isiTetap=[]
  for(const s of [-1,1])for(const [i,q] of [-1,1].entries()){
    const x=s*OX+q*J,h=M.angka.tulisan('6',{tinggi:.34,warna:'#3a2410'})
    Q.pasang('marmer',tabung(.36,.34,.08,{sisi:20}),{x,y:T,z:1.2});Q.pasang('madu',tabung(.27,.27,.5,{sisi:20}),{x,y:T+.12,z:1.2});for(const y of [.06,.6])Q.pasang('mainan',tabung(.3,.3,.09,{sisi:20,r:.02}),{x,y:T+y,z:1.2,warna:WARNA[i]})
    h.position.set(x,T+.38,1.49);kembar.add(h);isiTetap.push([h,i])
  }
  // Tujuan pipa: kubah di kiri, motor kecil di kanan.
  Q.pasang('marmer',tabung(.5,.46,.26,{sisi:22}),{x:-OX,y:4.02,z:-2.75});Q.pasang('mainan',bentukKubah(.44,.52,{sisi:22}),{x:-OX,y:4.28,z:-2.75,warna:'#5b57b4'})
  Q.pasang('marmer',kotak(.9,.2,.5,{r:.04}),{x:OX,y:4.02,z:-2.85})
  for(const s of [-1,1]){Q.pasang('cat',kotak(2.9,.52,.1,{r:.05}),{x:s*OX,y:5.02,z:-2.72,warna:'#35317a'});Q.pasang('kuningan',kotak(3,.62,.06,{r:.05}),{x:s*OX,y:4.97,z:-2.77});Q.pasang('kuningan',tabung(.05,.05,5,{sisi:7}),{x:s*3.2,z:-2.8})}
  Q.jadi(kembar,{nama:'mesin kembar'})
  const papanTujuan=[-1,1].map(s=>{const h=M.angka.tulisan('Kubah',{tinggi:.31,warna:'#fff3d6',maks:2.75});h.position.set(s*OX,5.28,-2.65);kembar.add(h);return h})
  const dua=[-1,1].map(s=>buatMesin(kembar,{ox:s*OX,J,papan:{y:.92,z:-2.72,s:.6}}))
  const pipa=[0,1].map(silang=>{const g=new Group(),r=perakit(M,{ao:false});for(const s of [-1,1]){const x=s*OX,u=silang?-x:x;r.pasang('tembaga',tali([[x,3.25,-2.72+.1*s],[x,3.42,-2.72+.12*s],[u,3.86,-2.72+.12*s],[u,4.06,-2.74]],{r:.085,sisi:9,ruas:26}))}r.jadi(g,{nama:'pipa',diam:false});kembar.add(g);return g})
  const motor=new Group();{const r=perakit(M,{ao:false});p.rodaGigi(r,{r:.46,gigi:12});r.pasang('mainan',bola(.1,{sisi:10}),{x:.28,z:.1,y:-.1,warna:'#e4573f'});r.jadi(motor,{nama:'motor kecil',diam:false})}
  motor.position.set(OX,4.62,-2.62);kembar.add(motor)

  // Rupa gerbang: cahaya lewat di bawah lengkungnya, papan angkanya menghadap anak ---------------------------
  M.benda.daftarkan('gerbang',R=>{
    R.pasang('kuningan',kotak(1.02,.08,.44,{r:.03}));R.pasang('mainan',lengkungan(.56,.74,.3,{bingkai:.16}),{y:.06,warna:'#7a5bd4'});R.pasang('kuningan',lengkungan(.56,.74,.36,{bingkai:.05}),{y:.06})
    R.pasang('mainan',kotak(.94,.46,.14,{r:.07}),{y:.86,z:.12,warna:'#fff1d2'});R.pasang('kuningan',kotak(1.02,.54,.1,{r:.07}),{y:.82,z:.06})
    return [0,1.09,.2,0,0,.34,.84]
  })

  // Akibatnya: kubah membuka, memantul, atau berputar ---------------------------------------------------------
  let celah=0,sudut=SUDUT[0],laju=0
  const aturCelah=n=>{celah=n;kubah.celah(n)},aturSudut=n=>{sudut=n;kubah.putar(n)}
  function buka(f,langsung){
    const n=f<1?f*.55:f>1?.62:1,a=celah
    if(langsung){aturCelah(n);return 0}
    if(f>1){
      M.bunyi?.('mesin',{kuat:.8})
      M.gerak.dari(.42,k=>aturCelah(a+(1-a)*k),{ease:'masuk',atas:kubah.g,saat:'celah'}).then(()=>{M.kam.hentak(.05);M.bunyi?.('tolak',{bahan:'logam'});M.percik(new Vector3(1.5,6.4,-8.6),{jenis:'debu',jumlah:16,sebar:2,naik:1});return M.gerak.dari(.8,k=>aturCelah(1+(n-1)*k),{ease:'pantul',atas:kubah.g,saat:'celah'})})
      return 1.3
    }
    if(Math.abs(n-a)<.01)return .1
    M.bunyi?.('mesin',{kuat:.6})
    M.gerak.dari(1.1,k=>aturCelah(a+(n-a)*k),{ease:'halus',atas:kubah.g,saat:'celah'})
    return 1.1
  }
  function putarKubah(f,langsung){
    const n=SUDUT[0]+(SUDUT[1]-SUDUT[0])*min(1.6,f),a=sudut
    if(langsung){aturSudut(n);return 0}
    M.bunyi?.('mesin',{kuat:.7})
    M.gerak.dari(1.4,k=>aturSudut(a+(n-a)*k),{ease:'halus',atas:kubah.g,saat:'putar'}).then(()=>M.kam.hentak(.03))
    return 1.4
  }
  const kabar=(n,b)=>` · perlu ${b}`
  const tampilUtama=(b,akibat,awal)=>{mesin.atur(b,kabar(0,b.butuh),awal?0:.6);return akibat(b.energi/b.butuh,awal)}
  const tampilKembar=(b,awal)=>{
    dua[0].atur(b.kiri,'',awal?0:.6);dua[1].atur(b.kanan,'',awal?0:.6)
    pipa[0].visible=!b.wesel;pipa[1].visible=!!b.wesel
    papanTujuan[0].ganti(`Kubah ${b.keKubah} · perlu ${b.butuhKubah}`);papanTujuan[1].ganti(`Motor ${b.keMotor} · perlu ${b.butuhMotor}`)
    laju=b.keMotor/b.butuhMotor
    return buka(b.keKubah/b.butuhKubah,awal)
  }
  M.ambien((t,dt)=>{if(!laju)return;motor.rotation.z-=dt*(laju<1?laju*1.1:laju>1?laju*6:2.4);motor.position.x=OX+(laju>1?.025*sin(t*37):0)})
  const gerbang=(P,b)=>{for(const id of ['gerbang1','gerbang2']){const g=P.benda(id);if(g&&P.r.di(id)!=='rak')M.percik(g.position.clone().add(new Vector3(0,.5,0)),{jumlah:6,sebar:.7,naik:.8})}}

  const babakUtama=(akibat,ganti)=>()=>({
    tinggal:true,ganti,
    kamera:{putar:0,angkat:29,wadah:['jalurAtas','jalurBawah','rak'],titik:[[-2.2,4.35,-2.8],[2.2,4.35,-2.8],[-3.05,0,1],[3.05,0,1]],rebah:{angkat:24}},
    wadah:{jalurAtas:{slot:[[-1.35,T,1.2]]},jalurBawah:{slot:[[1.35,T,1.2]]},atas:{slot:[[-1.35,T,-.1]]},bawah:{slot:[[1.35,T,-.1]]},akhir:{slot:[[0,T,-1.62]]},rak:{slot:[-1.95,-.65,.65,1.95].map(x=>[x,.46,2.42])}},
    pasang:P=>({tampil(r,{awal,baca}){if(!awal)gerbang(P);return tampilUtama(baca,akibat,awal)}})
  })
  const letakKembar={di:[CM[0],0,CM[1]],ry:90,skala:.82},akhir={kubah:'E26/kubah',motor:'E26/motor',putar:'E26/putar'}
  const diMesin={kila:[-3.1,0,1.1,24],tera:[3.15,0,.9,-24]}
  return {
    ...sifatAwan,teduh:{pusat:new Vector3(4,0,-7),jari:15},
    titik:{
      teras:{di:[-4.4,0,3],hadap:30,nama:'teras kubah',tera:[-3,0,3.6,16],kamera:{putar:-12,angkat:8,dekat:7,titik:[[-1,6.6,-9]]}},
      mesin:{di:diMesin.kila.slice(0,3),hadap:24,nama:'mesin pembuka kubah',tera:diMesin.tera,kamera:{putar:0,angkat:13,titik:[[0,5,-3]],jelajah:{tegak:{putar:-6,angkat:26,dekat:10},rebah:{putar:-4,angkat:22,dekat:9}}},ikut:{putar:-8,angkat:22,jarak:9}},
      motor:{di:K(-3.1,0,1.2),hadap:66,nama:'mesin kembar',tera:[...K(3.15,0,1),114],kamera:{putar:90,angkat:12,titik:[K(0,5.4,-3)],jelajah:{tegak:{putar:34,angkat:34},rebah:{putar:30,angkat:30}}},ikut:{putar:42,angkat:24,jarak:10},
        tanda:{titik:[[24,-5,-3],[24,-5,7],[24,8,2]],putar:-78,angkat:13}},
      kubah:{di:[-4.7,0,-4.3],hadap:-30,nama:'pintu kubah',tera:[-3.3,0,-3.7,-10],kamera:{putar:-24,angkat:7,dekat:7,titik:[[-2.6,6.6,-7.4]]}}
    },
    jalan:[['teras','mesin',[[-3.8,0,2.4]]],['mesin','motor',[[-2,0,3.7],[3.4,0,3.9],[8,0,.6],[12.6,0,-4]]],['mesin','kubah',[[-4.4,0,-1.2]]]],
    babak:{
      'E26/kubah':babakUtama(buka),
      'E26/putar':babakUtama(putarKubah,['kubah']),
      'E26/motor':()=>({
        tinggal:true,
        kamera:{putar:90,angkat:25,wadah:['rak'],titik:[K(-3,5.5,-2.75),K(3,5.5,-2.75),K(-3.2,0,1),K(3.2,0,1)],rebah:{angkat:20}},
        wadah:{...Object.fromEntries(['kiri','kanan'].flatMap((m,i)=>{const x=i?OX:-OX;return [[m+'Atas',{...letakKembar,slot:[[x-J,T,-.1]]}],[m+'Bawah',{...letakKembar,slot:[[x+J,T,-.1]]}],[m+'Akhir',{...letakKembar,slot:[[x,T,-1.55]]}]]})),rak:{...letakKembar,slot:[[-.8,.46,2.42],[.8,.46,2.42]]}},
        alat:{wesel:{di:K(0,T,-1.5),ry:90,skala:.95}},
        pasang:P=>({tampil(r,{awal,baca}){return tampilKembar(baca,awal)}})
      })
    },
    tata({varian}){
      aturCelah(0);aturSudut(SUDUT[0]);laju=0
      const a=awalBabak(naskah,'kubah',varian).b,b=awalBabak(naskah,'motor',varian).b
      tampilUtama(a,buka,true);tampilKembar(b,true);aturCelah(0);laju=.4
      for(const [h,i] of isiTetap)h.ganti(b.kiri.muatan[i])
    },
    tuntas(k,{keadaan,varian}){
      const {soal}=awalBabak(naskah,k.split('/')[1],varian),b=soal.baca(keadaan)
      if(k===akhir.kubah)tampilUtama(b,buka,true)
      if(k===akhir.motor)tampilKembar(b,true)
      if(k===akhir.putar){tampilUtama(b,putarKubah,true);aturCelah(1)}
    },
    adegan:{
      async 'E26/kubah:beres'(){M.kam.bingkai([[-4.6,.5,-8],[4.6,.5,-8],[0,7.4,-11]],{putar:8,angkat:8,longgar:1.05});M.percik(new Vector3(2,6.6,-8.6),{jumlah:30,sebar:3,naik:2,umur:1.3});for(const l of lampu)l.denyut(1);await M.gerak.jeda(1.6)},
      async 'E26/putar:beres'(){M.kam.bingkai([[-5,.5,-7],[3.6,.5,-8],[-1,7.4,-10]],{putar:-16,angkat:8,longgar:1.05});M.percik(new Vector3(TU[0],3.2,TU[1]),{jumlah:26,sebar:2,naik:2});await M.gerak.jeda(1.6)}
    },
    sentuhan:tiang.map((t,i)=>({di:t,jari:.6,bunyi:['nyala',{kuat:.6}],saat:()=>lampu[i].denyut(2)}))
  }
}
