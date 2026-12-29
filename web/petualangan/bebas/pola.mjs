// Jejak Pola · Sabuk Kristal. Sabuk batu dan kuningan melingkar dua kali di atas teras marmer, di antara asteroid.
// Depannya menjadi dua baris papan. Di bawah tiap tempat tertanam permata berbentuk tandanya, dan cahayanya menjalar
// sampai tempat pertama yang masih kosong atau tidak mengikuti pola. Saat selesai sabuknya berputar siang dan malam.
import {CatmullRomCurve3,Color,Euler,Group,InstancedMesh,Matrix4,PlaneGeometry,Quaternion,Vector3} from '../mesin/tiga.mjs'
import {TAU,batu,bintang,bola,bubut,cincin,kotak,kristal,lingkaran,pahat,perakit,tabung} from '../mesin/bentuk.mjs'
import * as p from '../mesin/perabot.mjs'
import {tabur} from '../mesin/hias.mjs'
import {buatPendar} from '../mesin/lampu.mjs'
import {serbukBintang} from '../mesin/cuaca.mjs'
import {arah} from '../mesin/langit.mjs'
import {kembar} from './angkasa.mjs'

const {PI,sin,cos,abs,min,max,atan2,asin,floor,round}=Math
const TERAS=-2.7,POROS=-1.7,RUAS=.52
const NYALA=['#45bcff','#ff7d5a','#b78cff','#35e6a8'].map(c=>new Color(c)),PADAM=['#15466f','#74291f','#402876','#0d543e'].map(c=>new Color(c))

export default function bangun(M,P){
  M.aturLangit({zenit:'#080420',tengah:'#2a1566',ufuk:'#6b3589',bawah:'#33195c',lebarUfuk:.16,nebula:['#ff6fb5','#6a4dff'],awan:.85,bintang:4.4,biji:21,pantulTanah:'#6b4a8e',
    matahari:{putar:-126,angkat:33,warna:'#ffe2cc',kuat:4.4},cahayaLangit:1.25,kabut:{jauh:.002,rendah:0,surut:.5,mulai:45,warna:'#5a2f86',cahaya:'#ffc8dc'}})
  const planet=M.langit.planet({jari:27,jenis:'gas',warna:['#8a4cc0','#ffc0cf','#4b2a96'],udara:'#ffb6d8',biji:4,pita:13,condong:.5})
  M.aturAir({jenis:'lantai',y:TERAS+.006,pusat:[0,1.5],bundar:8.42,petak:20,kilap:.3})

  // Teras bundar berubin bintang di atas asteroid, dua tiang lentera, dan batu melayang yang ditumbuhi kristal.
  const S=perakit(M),WARNA=['#ff9fd0','#b48cff','#8fd8ff','#ffd0e6','#c9a6ff'],mengilap={kasar:.24,lapuk:[0,.12,0,.6],debu:'#fff0fa'},gersang={lapuk:[0,.35,0,.5],debu:'#b9a4dc'}
  S.pasang('ubin',tabung(8.5,8.5,.3,{sisi:72,r:.03}),{y:TERAS-.3,z:1.5,warna:'#a892d6'})
  S.pasang('kuningan',bubut([[8.42,0],[8.7,0],[8.76,.06],[8.76,.2],[8.66,.27],[8.42,.27]],{sisi:72}),{y:TERAS-.24,z:1.5})
  S.pasang('marmer',bubut([[0,0],[6.2,.1],[7.6,.7],[8.3,1.5],[8.6,1.75],[8.6,1.9],[0,1.9]],{sisi:48}),{y:TERAS-2.15,z:1.5,warna:'#5d4a86'})
  S.pasang('batuKarang',batu(5.6,{biji:5,rincian:4,pipih:.5,kasar:.6}),{y:TERAS-6.6,z:1.5,warna:'#5c4a7c',bahan:gersang})
  for(const [x,y,z,s,b] of [[-6.4,5,-12,1.5,1],[6.6,-.9,-11,1.3,2],[-11,1.5,-10,1.9,3],[13.5,-.6,-13,2.1,4]]){
    S.pasang('batuKarang',batu(s,{biji:60+b,rincian:3,pipih:.8,kasar:.6}),{x,y,z,ry:b,warna:'#7c689e',bahan:gersang})
    for(let j=0;j<5;j++){const a=j*1.3+b;S.pasang('es',kristal(s*.2,s*(.9+.35*sin(j*2.1+b)),{biji:j+b*5}),{x:x+s*.55*cos(a),y:y+s*.35,z:z+s*.4*sin(a),rz:-.5*cos(a),rx:.5*sin(a),warna:WARNA[(j+b)%5],bahan:mengilap})}
  }
  S.jadi(M.adegan,{nama:'teras'})
  let api
  const tiang=kembar(M,R=>{api=p.tiangLentera(R,{tinggi:2.7,lengan:.5,s:1.05})},2),pijar=[0,1].map(()=>{const o=buatPendar(M,{jari:1,warna:'#ffb070',kuat:.55});M.adegan.add(o);return o})
  M.adegan.add(tabur(M,{geometri:kristal(.3,1.5,{biji:4}),bahan:M.bahan('es',{warna:'#ffffff',...mengilap}),jumlah:46,biji:3,cermin:true,nama:'kristal',
    letak:(r,i)=>{const a=-PI*(.06+.88*((i+r())/37)),j=r.antara(7.3,8.2);return {x:cos(a)*j,z:1.5+sin(a)*j,y:TERAS-.06,s:r.antara(.35,1.15)*(.55+.6*abs(cos(a))),rx:r.antara(-.3,.3),rz:r.antara(-.3,.3),warna:r.pilih(WARNA)}}}))
  // Sabuk asteroid jauh melintas di atas baris pertama, supaya tidak terlihat seperti isi tempat yang kosong.
  M.adegan.add(tabur(M,{geometri:batu(1,{biji:9,rincian:2,kasar:.7}),bahan:M.bahan('batuKarang',{warna:'#ffffff',...gersang}),jumlah:90,biji:5,nama:'asteroid',
    letak:r=>{const a=r.antara(-.75,.75),j=r.antara(46,92);return {x:sin(a)*j,z:-cos(a)*j,y:2.6+(j+15)*r.antara(.07,.12)+sin(a)*j*.09,s:r.antara(.3,1)**2*2,rx:r()*6,warna:r.pilih(['#8a74b0','#a58bc4','#6d5a94'])}}}))
  serbukBintang(M,{jumlah:360,luas:[-120,-58,-155,120,70,-130],besar:8,kuat:1.5,warna:['#ffe6f4','#d9ccff','#ffffff'],biji:9}).t.renderOrder=-50
  serbukBintang(M,{jumlah:46,luas:[-7,-2,-6,7,6,2],besar:.8,kuat:.6,warna:['#ffd0e8','#ffe9c0'],biji:3})

  // Sabuknya: ruas batu berpinggir kuningan, dudukan bercapit, dan permata di mukanya.
  const sabuk=new Group(),x4=new Matrix4(),tak=new Quaternion(),e=new Euler(),v=new Vector3(),u=new Vector3(),w=new Vector3(),singgung=new Vector3()
  sabuk.position.z=POROS;M.adegan.add(sabuk)
  const ruas=kembar(M,R=>{
    R.pasang('batu',kotak(RUAS-.015,.68,.26,{r:.035}),{y:-.76,warna:'#8a76bd',bahan:{lapuk:[0,.3,0,.8],debu:'#e8d4f0'}})
    R.pasang('kuningan',kotak(RUAS+.01,.075,.74,{r:.02}),{y:-.075});R.pasang('kuningan',kotak(RUAS+.01,.07,.36,{r:.02}),{y:-.8})
    for(const z of [-.14,.14])R.pasang('kuningan',pahat([[-.055,0],[0,-.08],[.055,0],[0,.08]],.03,{r:.008}),{y:-.42,z})
  },150,{induk:sabuk})
  // Ujungnya ditutup pelat rata. Apa pun yang membulat di belakang baris akan terlihat seperti isi tempat yang kosong.
  const ujung=kembar(M,R=>{R.pasang('kuningan',kotak(.08,.9,.82,{r:.03}),{y:-.85})},2,{induk:sabuk})
  const tempat=kembar(M,R=>{
    R.pasang('kuningan',cincin(.5,.035,{sisi:28,ruas:7}),{y:-.01});R.pasang('karet',tabung(.47,.47,.02,{sisi:26}),{warna:'#1c1236'})
    for(let i=0;i<4;i++){const a=PI/4+i*PI/2;R.pasang('kuningan',kotak(.09,.16,.045,{r:.012}),{x:.52*cos(a),z:.52*sin(a),ry:PI/2-a})}
  },8,{induk:sabuk,bayang:false})
  const siap=(geo,b,urut)=>{const m=new InstancedMesh(geo,b,8);m.count=0;m.frustumCulled=false;m.userData.tanpaPeta=true;if(urut)m.renderOrder=urut;sabuk.add(m);return m}
  const polos=M.bahan('polos',{warna:'#ffffff',kasar:.1}),logam=M.bahan('kuningan')
  const permata=[pahat(lingkaran(.29,28),.12,{r:.035}),pahat([[-.34,-.25],[.34,-.25],[0,.34]],.12,{r:.03}),pahat([[-.265,-.265],[.265,-.265],[.265,.265],[-.265,.265]],.12,{r:.035}),bintang(.36,.12,{n:5,dalam:.17,r:.025})]
    .map((g,i)=>{const m={isi:siap(g,polos),bingkai:siap(g,logam)};m.isi.setColorAt(0,PADAM[i]);return m})
  const cahaya=siap(new PlaneGeometry(1.7,1.7),M.pendar({warna:'#ffd9a0',kuat:.62}),4),lubang=siap(new PlaneGeometry(1.7,1.7),M.pendar({warna:'#e9d4ff',kuat:.5,pola:'cincin'}),6)
  const denyut=buatPendar(M,{jari:1.15,warna:'#ffe6a8',kuat:1.5}),tanda=buatPendar(M,{jari:1.02,warna:'#ffd36a',kuat:.8,pola:'cincin'})
  denyut.visible=tanda.visible=false;sabuk.add(denyut,tanda)
  const alas=kembar(M,R=>{
    R.pasang('marmer',bubut([[0,0],[.86,0],[.88,.05],[.74,.1],[.7,.2],[.8,.26],[.8,.3],[0,.3]],{sisi:36}),{warna:'#d3c0ee'})
    R.pasang('kuningan',cincin(.76,.03,{sisi:36,ruas:7}),{y:.27})
  },4)

  // Bingkai depan: gugus kristal di kiri, bola langit dengan garis edar bertingkat di kanan.
  const depan=[0,1].map(i=>{
    const g=new Group(),R=perakit(M)
    if(i){
      R.pasang('marmer',bubut([[0,0],[.62,0],[.64,.08],[.5,.16],[.34,.3],[.3,.62],[.42,.74],[.42,.82],[0,.82]],{sisi:32}),{warna:'#cbb6e6'})
      R.pasang('kuningan',bubut([[.28,0],[.46,0],[.47,.04],[.46,.08],[.28,.08]],{sisi:32}),{y:.8});R.pasang('kuningan',tabung(.05,.035,.5,{sisi:12}),{y:.86})
    }else{
      R.pasang('batuKarang',batu(1.15,{biji:71,rincian:3,pipih:.5,kasar:.6}),{y:.05,warna:'#6a588c',bahan:gersang})
      for(const [x,z,r,t,a,b] of [[0,0,.32,1.8,.06,1],[-.5,.2,.22,1.15,.4,2],[.52,.12,.24,1.3,-.36,3],[-.18,.6,.16,.75,.2,4],[.34,.62,.15,.62,-.24,5]])R.pasang('es',kristal(r,t,{biji:b}),{x,z,y:.25,rz:a,warna:WARNA[b%5],bahan:mengilap})
    }
    R.jadi(g,{nama:'depan'});M.adegan.add(g)
    return g
  })
  const edar=new Group(),E=perakit(M,{ao:false})
  for(const [r,rx,rz] of [[.64,PI/2,0],[.57,.5,.3],[.5,-.7,.9]])E.pasang('kuningan',cincin(r,.026,{sisi:46,ruas:7}),{rx,rz})
  E.pasang('lampu',bola(.14,{sisi:18}),{y:-.14,warna:'#ffe0b0',bahan:{pancar:'#ffb060',terang:1.5}})
  E.jadi(edar,{nama:'edar',diam:false});edar.position.y=1.98;depan[1].add(edar)
  M.ambien(t=>{edar.rotation.y=t*.16})

  const lintas=new CatmullRomCurve3([new Vector3(),new Vector3(1,0,0)],false,'centripetal')
  let slot=[],contoh=[],nyala=0,tinggi=1,gelap=0,raya=false
  function gambar(){
    const n=[0,0,0,0];let l=0,c=0
    slot.forEach((s,i)=>{
      const r=s.it.role??0,g=permata[r],y=s.y-.42*tinggi,z=s.z-POROS
      g.bingkai.setMatrixAt(n[r],x4.makeScale(1.28*tinggi,1.28*tinggi,.7).setPosition(s.x,y,z+.13))
      g.isi.setMatrixAt(n[r],x4.makeScale(tinggi,tinggi,1).setPosition(s.x,y,z+.18));g.isi.setColorAt(n[r]++,(i<nyala?NYALA:PADAM)[r])
      if(i<nyala){const k=.9+.9*gelap;cahaya.setMatrixAt(c++,x4.makeScale(k,k,1).setPosition(s.x,y,z+.17))}
      if(s.it.model==='tanya'&&!(tanda.visible&&i===nyala)){const k=.8;lubang.setMatrixAt(l++,x4.makeScale(k,k,1).setPosition(s.x,s.y+.68,z))}
    })
    permata.forEach((g,i)=>{for(const m of [g.isi,g.bingkai]){m.count=n[i];m.instanceMatrix.needsUpdate=true}g.isi.instanceColor.needsUpdate=true})
    cahaya.count=c;lubang.count=l;cahaya.instanceMatrix.needsUpdate=lubang.instanceMatrix.needsUpdate=true
  }
  /** Putar sabuk beserta semua benda di atasnya mengelilingi porosnya. */
  function putar(a){
    const c=cos(a),s=sin(a)
    sabuk.rotation.y=a
    for(const {b} of slot)if(b){const {di,hadap}=b.tuju,z=di.z-POROS;b.g.position.set(di.x*c+z*s,di.y,POROS-di.x*s+z*c);b.g.rotation.y=hadap+a}
  }
  function malam(n){gelap=n;M.langit.terang(1-.84*n)}
  /** Tandai tempat cahayanya berhenti: emas bila kosong, jingga bila bendanya belum mengikuti pola. */
  function tandai(getar){
    const s=slot[nyala],kosong=s?.it.model==='tanya'
    tanda.visible=!!s;gambar()
    if(!s)return
    tanda.position.set(s.x,s.y+.68,s.z-POROS+.05);tanda.material.uniforms.uWarna.value.set(kosong?'#ffd36a':'#ff8a4a')
    if(!kosong&&getar){M.bunyi('tolak',{bahan:'kaca',kuat:.4});if(s.b)M.gerak.goyang(s.b.badan,{kuat:.14,detik:.5})}
  }
  function menjalar(henti,tunda){
    const akhir=min(henti,slot.length-1),kunci=L.kunci
    nyala=0;tanda.visible=false;gambar()
    M.gerak.dari(.2+.12*(akhir+1),k=>{
      const f=k*akhir,i=min(floor(f),max(0,akhir-1)),a=slot[i].u,b=slot[min(i+1,slot.length-1)].u,n=min(henti,floor(f+.001)+1)
      lintas.getPointAt(min(1,a+(b-a)*(akhir?f-i:0)),denyut.position);denyut.position.y-=.3;denyut.position.z+=.7;denyut.visible=true
      if(n>nyala){nyala=n;M.bunyi('letak',{bahan:'kaca',kuat:.22,nada:min(12,n*2-6)});gambar()}
    },{ease:'sinus',tunda,atas:denyut,saat:'gelombang'}).then(ya=>{if(!ya||raya||kunci!==L.kunci)return;denyut.visible=false;nyala=henti;gambar();tandai(true)})
  }

  const L={
    kamera:{angkat:9,fov:52,angkatRebah:10,fovRebah:36},
    rona:'nebula',pasca:{pajanan:1.1,vinyet:.34,mekar:.24},suasana:'prisma',
    teduh:{pusat:new Vector3(0,-1,0),jari:11},
    sorot:()=>[0,.4,.4,8.6],
    bidang:i=>i.id.startsWith('pilih')?{lantai:TERAS+.3}:'papan',
    besar:new Proxy({},{get:()=>1.13}),
    // Tempat yang tandanya lengkap memakai cincin hijau panggung, kecuali selagi sabuknya berputar.
    cincin:i=>raya||i.state!=='success'?null:'success',
    tata(){
      const turun=.36*1.76*P.satuan/P.vy,[a,b]=[1.18,3.35].map(y=>P.di(5,y+turun)),h=a.y-b.y,DLM=-3.6
      tinggi=P.tegak?1:.84
      lintas.points=[[-1.4,0,DLM],[-3.9,0,DLM+.35],[-5,0,(a.z+DLM)/2],[-4.25,0,a.z-.22],[-3.1,0,a.z],[0,0,a.z],[3.1,0,a.z],[4.25,0,a.z-.22],[5,.1,(a.z+DLM)/2],[3.9,.24,DLM+.35],[1.4,.42,DLM],[-1.4,.58,DLM],[-3.9,.76,DLM+.35],[-5,.9,(b.z+DLM)/2],
        [-4.25,1,b.z-.22],[-3.1,1,b.z],[0,1,b.z],[3.1,1,b.z],[4.25,1,b.z-.22],[5,1,(b.z+DLM)/2],[3.9,1,DLM+.35],[1.4,1,DLM]].map(([x,k,z])=>new Vector3(x,a.y-h*k,z-POROS))
      lintas.updateArcLengths()
      const l=lintas.getLength(),n=min(150,round(l/RUAS))
      for(let i=0;i<n;i++){
        lintas.getPointAt((i+.5)/n,w);lintas.getTangentAt((i+.5)/n,singgung)
        ruas.atur(i,x4.compose(w,tak.setFromEuler(e.set(0,atan2(-singgung.z,singgung.x),asin(max(-1,min(1,singgung.y))),'YZX')),u.set(l/n/RUAS*1.03,tinggi,1)))
      }
      ruas.jadi(n)
      for(let i=0;i<2;i++){lintas.getPointAt(i,w);ujung.taruh(i,{x:w.x,y:w.y,z:w.z,s:tinggi,ry:i?-.14:.14})}
      ujung.jadi(2)
      contoh=lintas.getSpacedPoints(420)
      // Di layar rebah tiangnya berdiri di luar sabuk, jadi lenteranya tidak masuk ke cincin tempat terakhir.
      for(const i of [0,1]){const a=i?1:-1,x=a*(P.tegak?5.15:6.6);tiang.taruh(i,{x,y:TERAS,z:-2.7,ry:i?PI:0});pijar[i].position.set(x-a*(api?.x??.5),TERAS+(api?.y??2.4),-2.7)}
      tiang.jadi(2)
      planet.userData.asal=arah(...(P.tegak?[8.4,5.4]:[22,4.4])).multiplyScalar(300)
      for(const [i,g] of depan.entries()){P.lantai(i?5+P.lebar/2-(P.tegak?.5:.95):5-P.lebar/2+(P.tegak?.55:.95),P.tegak?8.05:6.75,TERAS,0,g.position);g.scale.setScalar((P.tegak?.72:.9)*P.skala(g.position))}
    },
    mulai(){for(const o of [L,denyut])M.gerak.hentikan(o);slot=[];nyala=0;raya=false;L.kunci=L.seret=null;denyut.visible=tanda.visible=false;putar(0);malam(0);gambar()},
    tampil({items,view,tapped,awal,benda}){
      const G=view.pattern?.groups||[],isi=items.filter(i=>i.id.startsWith('pola')),kunci=items.map(i=>i.id+i.model+(i.state||'')).join(),turun=.36*1.76*P.satuan/P.vy
      const bekas=L.seret&&L.seret.t===M.waktu?L.seret:null,tetap=awal&&kunci===L.kunci
      L.kunci=kunci;L.seret=null
      slot=isi.map(it=>{
        const d=P.di(it.x,it.y+turun);let u=0,j=1e9
        contoh.forEach((c,i)=>{const q=(c.x-d.x)**2+(c.y-d.y)**2+(c.z+POROS-d.z)**2;if(q<j){j=q;u=i/(contoh.length-1)}})
        return {it,x:d.x,y:d.y,z:d.z,u,b:benda(it.id)}
      })
      slot.forEach((s,i)=>tempat.taruh(i,{x:s.x,y:s.y,z:s.z-POROS}));tempat.jadi(slot.length)
      const pilihan=items.filter(i=>i.id.startsWith('pilih'))
      pilihan.forEach((it,i)=>{const {di}=P.letak(it);alas.taruh(i,{x:di.x,y:TERAS,z:di.z,s:P.skala(di)*P.satuan,sy:1})});alas.jadi(pilihan.length)
      gambar()
      // Layar yang hanya berubah ukuran tidak memutus gelombang atau perayaannya.
      if(tetap){if(!denyut.visible&&!raya)tandai();return}
      for(const o of [L,denyut])M.gerak.hentikan(o)
      denyut.visible=raya=false;putar(0);malam(0)
      const rusak=isi.findIndex(i=>i.model==='tanya'||G[i.role]?.conflict),henti=rusak<0?slot.length:rusak
      if(awal||M.diam){nyala=henti;gambar();tandai();return}
      const m=/^(tukar|fill)(\d+)-(\d+)$/.exec(tapped||''),terbang=(b,dari,tinggi)=>{M.gerak.hentikan(b.g);b.g.scale.setScalar(b.tuju.s);b.g.position.copy(dari);M.gerak.lompat(b.g,b.tuju.di,{tinggi,detik:.42,ukuran:b.tuju.s,mendarat:()=>L.mendarat(b)})}
      if(m){
        const a=slot[+m[2]],c=slot[+m[3]]
        if(m[1]==='tukar')for(const [s,dari] of [[a,c],[c,a]]){if(s?.b&&dari)terbang(s.b,bekas?.nama===s.b.nama?bekas.di:v.set(dari.x,dari.y,dari.z).clone(),.8)}
        else if(c?.b&&bekas)terbang(c.b,bekas.di,.2)
      }
      menjalar(henti,tapped?.startsWith('pilih')||m?.[1]==='tukar'?.46:.16)
    },
    pindah(b,t,{pulang}){if(pulang)L.seret={nama:b.nama,di:b.g.position.clone(),t:M.waktu};return false},
    kirim:item=>item.id.startsWith('pola'),
    angkat(){M.bunyi('angkat',{bahan:'kaca',kuat:.5})},
    mendarat(b){
      M.bunyi('letak',{bahan:'batu',kuat:.6});M.kam.hentak(.02)
      M.gerak.dari(.36,(_,k)=>{const r=Math.exp(-k*3.2)*cos(k*PI*3)*(1-k);b.badan.scale.set(1+.1*r,1-.14*r,1+.1*r)},{ease:'rata',atas:b.badan,saat:'pantul'}).then(()=>b.badan.scale.setScalar(1))
    },
    menang(){
      M.gerak.hentikan(denyut);denyut.visible=tanda.visible=false;raya=true
      const n=slot.length;let percik=0
      M.gerak.dari(.55,k=>{const j=max(1,round(k*n));if(j>nyala){nyala=j;M.bunyi('letak',{bahan:'kaca',kuat:.3,nada:min(12,j*2-4)})}},{ease:'rata',tunda:.3,atas:L,saat:'nyala'})
      M.bunyi('putar',{bahan:'batu',kuat:.8,tunda:.85})
      // Satu putaran penuh: siang, malam dengan permata yang bersinar sendiri, lalu siang lagi.
      M.gerak.dari(2.5,k=>{
        putar(k*TAU);malam(sin(PI*k)**2);gambar()
        if(k>.86&&!percik++)for(const s of slot)M.percik(v.set(s.x,s.y+.9,s.z+.2),{jumlah:7,warna:['#fff1c4','#ffb8dc','#c9b0ff'],sebar:1.3,naik:2,umur:1.2,berat:1.4})
      },{ease:'sinus',tunda:.8,atas:L,saat:'putar'}).then(ya=>{if(ya){raya=false;putar(0);malam(0);gambar();M.bunyi('letak',{bahan:'batu',kuat:.7})}})
    }
  }
  M.ambien(t=>{const k=1+.07*sin(t*3.4);tanda.scale.setScalar(k)})
  return L
}
