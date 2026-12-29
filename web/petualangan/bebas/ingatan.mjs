// Kotak Kejutan · Gudang Tanpa Bobot. Peti kayu bersabuk kuningan melayang tertambat tali di gudang orbit,
// di depan jendela bundar yang menghadap planet es. Semua peti tertutup satu rupa, satu ayunan dan satu bunyi.
// Lampu di bingkai jendela menghitung pasangan yang sudah ketemu, lalu menyala penuh melingkar saat semuanya lengkap.
import {Color,Euler,Group,InstancedMesh,Matrix4,PlaneGeometry,Quaternion,Vector3} from '../mesin/tiga.mjs'
import {TAU,bola,bubut,cincin,kotak,lingkaran,pahat,perakit,tabung} from '../mesin/bentuk.mjs'
import * as p from '../mesin/perabot.mjs'
import {serbukBintang} from '../mesin/cuaca.mjs'
import {arah} from '../mesin/langit.mjs'
import {kembar} from './angkasa.mjs'

const {PI,sin,cos,round}=Math
const LANTAI=-4.75,JARI=6.3,JY=1.1,JZ=-7

export default function bangun(M,P){
  M.aturLangit({zenit:'#02121a',tengah:'#06303c',ufuk:'#12595c',bawah:'#0a3944',lebarUfuk:.26,nebula:['#2fe0b0','#2a7fd0'],awan:.8,bintang:5,biji:33,pantulTanah:'#8a6a48',
    matahari:{putar:132,angkat:40,warna:'#ffe6c2',kuat:4.2},cahayaLangit:1.3,kabut:{jauh:.0016,rendah:0,surut:.5,mulai:40,warna:'#1d6a70',cahaya:'#d8fff0'}})
  const planet=M.langit.planet({jari:22,jenis:'es',warna:['#9fdcec','#ffffff','#4f9cc4'],udara:'#c8fff4',biji:12,condong:.35,cincin:{dalam:1.45,luar:2.2,warna:'#ffe0a8',miring:.5,guling:.3}})
  M.aturAir({jenis:'lantai',y:LANTAI+.012,pusat:[0,9.6],luas:33,petak:24,kilap:.34})
  // Lantai mengilapnya hanya selebar jendela. Di kiri dan kanannya lantai papan biasa.
  M.air.muka.scale.x=.4
  serbukBintang(M,{jumlah:380,luas:[-110,-60,-150,110,75,-130],besar:11,kuat:2.4,warna:['#ffffff','#c8fff0','#fff0d0'],biji:5}).t.renderOrder=-50
  serbukBintang(M,{jumlah:54,luas:[-6,-4,-5,6,6,1.5],besar:.7,kuat:.55,warna:['#ffe6b8','#c8fff0'],biji:7})

  // Dinding papan dengan jendela bundar, rusuk kayu, lantai logam yang memantulkan semuanya.
  const R=perakit(M),kering={lapuk:[0,.25,0,.6]}
  R.pasang('kayuTua',pahat([[-24,-6.4],[24,-6.4],[24,15],[-24,15]],.4,{lubang:[lingkaran(JARI+.1,72)],r:0}),{y:JY,z:JZ-.4,warna:'#765441',bahan:kering})
  R.pasang('kuningan',cincin(JARI,.3,{sisi:84,ruas:12}),{y:JY,z:JZ,rx:PI/2});R.pasang('kuningan',cincin(JARI-.44,.06,{sisi:84,ruas:7}),{y:JY,z:JZ+.1,rx:PI/2})
  for(let i=0;i<24;i++){const a=TAU*(i+.5)/24;R.pasang('kuningan',bola(.11,{sisi:10}),{x:(JARI+.52)*cos(a),y:JY+(JARI+.52)*sin(a)-.11,z:JZ+.12})}
  for(const s of [-1,1]){
    for(const x of [7.5,9.4,11.3,13.2])R.pasang('kayuTua',kotak(.22,13,.2,{r:.03}),{x:s*x,y:LANTAI,z:JZ+.12,warna:'#5f4230',bahan:kering})
    R.pasang('tembaga',tabung(.12,.12,12,{sisi:12}),{x:s*7.4,y:-2.6,z:JZ+.4,rz:-s*PI/2});R.pasang('tembaga',tabung(.08,.08,12,{sisi:12}),{x:s*7.4,y:-3.1,z:JZ+.4,rz:-s*PI/2})
    p.tong(R,{x:s*8.3,y:LANTAI,z:-4.6,s:1.9,ry:s});p.tong(R,{x:s*9.9,y:LANTAI,z:-5.1,s:1.7,ry:2});p.tong(R,{x:s*9.1,y:LANTAI+1.42,z:-4.9,s:1.5,ry:3})
    p.rodaGigi(R,{r:.62,gigi:14,tebal:.14,x:s*9.4,y:.9,z:JZ+.3})
  }
  for(const z of [-4.3,-1.6]){R.pasang('kayu',cincin(8.3,.25,{sisi:72,ruas:9}),{y:JY-.4,z,rx:PI/2,warna:'#a8743f',bahan:kering});for(let i=0;i<14;i++){const a=TAU*i/14;R.pasang('kuningan',kotak(.5,.56,.6,{r:.04}),{x:8.3*cos(a),y:JY-.4+8.3*sin(a)-.28,z,bahan:kering})}}
  R.pasang('besi',kotak(44,.3,20.6,{r:0}),{y:LANTAI-.3,z:3.4,warna:'#66738c',bahan:{skala:.3}})
  for(const s of [-1,1])R.pasang('kayuTua',kotak(15.6,.1,20.6,{r:.02}),{x:s*14.45,y:LANTAI-.06,z:3.4,warna:'#6b4a35',bahan:kering})
  for(const x of [-6.6,-2.2,2.2,6.6])R.pasang('kuningan',kotak(.1,.016,20,{r:0}),{x,y:LANTAI,z:3.2})
  R.jadi(M.adegan,{nama:'gudang'})

  // Bingkai depan: tong terikat di kiri, penggulung tali di kanan. Tidak ada peti hiasan supaya tidak disangka kotak permainan.
  const depan=[0,1].map(i=>{
    const g=new Group(),Q=perakit(M),gulung=(x,y,z,n)=>{for(let j=0;j<n;j++)Q.pasang('kain',cincin(.4-.012*(j%2),.075,{sisi:26,ruas:7}),{x,y:y+j*.125,z,warna:j%2?'#d8b98a':'#c7a672'})}
    if(i){
      Q.pasang('kayuTua',kotak(1.5,.16,1.1,{r:.03}),{warna:'#7c573a'})
      for(const x of [-.55,.55])Q.pasang('kuningan',pahat([[-.36,0],[.36,0],[.13,.86],[-.13,.86]],.1,{r:.02}),{x,y:.14,ry:PI/2})
      Q.pasang('kain',tabung(.3,.3,.9,{sisi:22}),{x:-.45,y:.78,rz:-PI/2,warna:'#d8b98a'});for(const x of [-.47,.41])Q.pasang('kuningan',tabung(.44,.44,.06,{sisi:26}),{x,y:.78,rz:-PI/2})
      p.rodaGigi(Q,{r:.42,gigi:12,tebal:.1,x:.76,y:.78,ry:PI/2});gulung(-1.15,0,.25,3)
    }else{p.tong(Q,{s:1.75,ry:.5});p.tong(Q,{x:1.0,z:.25,s:1.35,ry:2});gulung(.5,0,1.0,3)}
    Q.jadi(g,{nama:'depan'});M.adegan.add(g)
    return g
  })
  const gantungan=kembar(M,Q=>{p.lentera(Q,{s:1.25,gantung:true});Q.pasang('kain',tabung(.022,.022,7,{sisi:6,r:0}),{y:.35,warna:'#c7a672'})},2)

  const x4=new Matrix4(),y4=new Matrix4(),z4=new Matrix4(),q=new Quaternion(),e=new Euler(),v=new Vector3(),u=new Vector3(),w=new Vector3(),TEGAK=new Vector3(0,1,0)
  const siap=(geo,b,n,urut)=>{const m=new InstancedMesh(geo,b,n);m.count=0;m.frustumCulled=false;m.userData.tanpaPeta=true;if(urut)m.renderOrder=urut;M.adegan.add(m);return m}
  const petiBadan=kembar(M,Q=>{
    for(const z of [-.36,.36])for(let i=0;i<3;i++)Q.pasang('kayu',kotak(.98,.2,.06,{r:.014}),{y:.01+i*.205,z,warna:i%2?'#cf9557':'#bf854a'})
    for(const x of [-.46,.46])for(let i=0;i<3;i++)Q.pasang('kayu',kotak(.06,.2,.68,{r:.014}),{x,y:.01+i*.205,warna:i%2?'#bf854a':'#ad7341'})
    Q.pasang('kayu',kotak(.92,.05,.7),{warna:'#4f3320'})
    for(const x of [-.31,.31])for(const z of [-.4,.4])Q.pasang('kuningan',kotak(.09,.64,.03,{r:.01}),{x,z,y:-.01})
    for(const x of [-.49,.49])for(const z of [-.385,.385])Q.pasang('kuningan',kotak(.08,.65,.08,{r:.018}),{x,z,y:-.015})
  },12)
  const petiTutup=kembar(M,Q=>{
    for(const [z,y,c] of [[.13,0,'#bf854a'],[.39,.035,'#d59c5e'],[.65,0,'#bf854a']])Q.pasang('kayu',kotak(1.03,.1,.265,{r:.016}),{y,z,warna:c})
    for(const x of [-.31,.31])Q.pasang('kuningan',kotak(.1,.03,.82,{r:.01}),{x,y:.125,z:.39})
    Q.pasang('kuningan',kotak(.17,.16,.04,{r:.014}),{y:-.06,z:.8});Q.pasang('kuningan',tabung(.028,.028,.9,{sisi:8}),{x:-.45,rz:-PI/2})
  },12)
  const rel=kembar(M,Q=>Q.pasang('kuningan',tabung(.055,.055,16.6,{sisi:12}),{x:-8.3,rz:-PI/2}),3),tambat=siap(tabung(.024,.024,1,{sisi:6,r:0}),M.bahan('kain',{warna:'#e0c394'}),24)
  const cahaya=siap(new PlaneGeometry(1.8,1.8),M.pendar({warna:'#ffb95c',kuat:.55}),12,5),serasi=siap(new PlaneGeometry(2.3,2.3),M.pendar({warna:'#8dffd0',kuat:.6}),12,5)
  const lampu=siap(new PlaneGeometry(1.5,1.5),M.pendar({warna:'#ffc067',kuat:1.2}),12,6)
  const bohlam=siap(bola(.21,{sisi:16}),M.bahan('polos',{warna:'#ffffff',kasar:.25}),12),REDUP=new Color('#54371d'),TERANG=new Color('#fff0c2'),warna=new Color()
  let lampuKini=0,lampuTuju=0,raya=0
  const nyalakan=n=>{
    lampuKini=n
    for(let i=0;i<12;i++){const a=PI/2-TAU*i/12,k=Math.max(0,Math.min(1,n-i)),x=JARI*cos(a),y=JY+JARI*sin(a),s=.01+1.7*k;lampu.setMatrixAt(i,x4.makeScale(s,s,1).setPosition(x,y,JZ+.62));bohlam.setMatrixAt(i,x4.makeTranslation(x,y-.21,JZ+.34));bohlam.setColorAt(i,warna.lerpColors(REDUP,TERANG,k))}
    lampu.count=bohlam.count=12;lampu.instanceMatrix.needsUpdate=bohlam.instanceMatrix.needsUpdate=bohlam.instanceColor.needsUpdate=true
  }

  const slot=[]
  /** Semua peti, tutup, tali dan isinya digambar dari satu hitungan. Ayunannya sama untuk semua supaya isinya tidak bocor. */
  function gambar(t){
    const ay=M.diam?0:.032*sin(t*.9),ol=M.diam?0:.035*sin(t*.63)
    let c=0,h=0,k=0
    slot.forEach((s,i)=>{
      const {b,t:T,buka}=s,tutup=b.nama==='hadiah',S=tutup?b.g.scale.x:T.s,di=tutup?b.g.position:T.di,ombak=raya*.09*sin(t*5-i*.8),kecil=1-.14*buka,naik=ay+ombak-.2*buka
      x4.compose(v.set(di.x,di.y+naik*S,di.z),q.setFromEuler(e.set(ol*.5,T.hadap+ol,tutup?b.badan.rotation.z:0)),u.setScalar(S*kecil))
      petiBadan.atur(i,x4)
      petiTutup.atur(i,z4.multiplyMatrices(x4,y4.makeRotationX(-1.95*buka).setPosition(0,.625,-.39)))
      for(const x of [-.34,.34]){
        // Tali dari rel ke dasar peti. Ujung atasnya mengikuti ayunan petinya.
        w.set(x,0,0).applyMatrix4(x4);v.set(T.di.x+x*1.5*T.s,T.di.y-.62*T.s,T.di.z-.95);u.copy(w).sub(v)
        const l=u.length()
        tambat.setMatrixAt(k++,y4.compose(v,q.setFromUnitVectors(TEGAK,u.multiplyScalar(1/l)),u.set(1,l,1)))
      }
      if(tutup){b.badan.position.y=naik;b.badan.scale.setScalar(kecil);b.badan.rotation.set(ol*.5,ol,b.badan.rotation.z)}
      else{
        const n=s.naik,r=T.s/b.tuju.s
        b.badan.position.set(0,(-.1+.43*n+ay+ombak)*r,.08*r);b.badan.scale.setScalar(Math.max(.01,.28+.72*n));b.badan.rotation.y=(1-n)*2.6+s.putar+ol
      }
      if(buka>.02)cahaya.setMatrixAt(c++,y4.makeScale(buka*T.s*.95,buka*T.s*.8,1).setPosition(T.di.x,T.di.y+.42*T.s,T.di.z-.15))
      if(s.cocok>.02){const z=s.cocok*T.s*(M.diam?1:1+.05*sin(t*1.8));serasi.setMatrixAt(h++,y4.makeScale(z,z,1).setPosition(T.di.x,T.di.y+.62*T.s,T.di.z-.5))}
    })
    petiBadan.jadi(slot.length);petiTutup.jadi(slot.length)
    tambat.count=k;cahaya.count=c;serasi.count=h
    for(const m of [tambat,cahaya,serasi])m.instanceMatrix.needsUpdate=true
  }

  const L={
    kamera:{angkat:6,fov:52,angkatRebah:12,fovRebah:36},
    rona:'netral',pasca:{pajanan:1.06,vinyet:.36,mekar:.22},suasana:'orbit',
    teduh:{pusat:new Vector3(0,0,-3),jari:12},
    sorot:()=>[0,0,-1,8.6],
    besar:new Proxy({},{get:(_,n)=>n==='hadiah'?1:.76}),
    hadap:{hadiah:-.17},
    rupa:{hadiah(){const g=new Group();g.userData.ukur=[1,.9,.8];g.userData.wajah={x:0,y:.33,z:.425,s:.0118,tangan:false};return g}},
    cincin:()=>null,
    tata(){
      planet.userData.asal=arah(...(P.tegak?[7.4,4.4]:[12,-2.6])).multiplyScalar(300)
      for(const [i,g] of depan.entries()){P.lantai(i?5+P.lebar/2-1.1:5-P.lebar/2+.95,P.tegak?7.75:6.95,LANTAI,0,g.position);g.scale.setScalar((P.tegak?.95:.8)*P.skala(g.position));g.rotation.y=i?-.35:.2}
      for(const i of [0,1])gantungan.taruh(i,{x:(i?1:-1)*(P.tegak?4.5:7),y:P.tegak?6.3:2.5,z:-3.2,ry:i})
      gantungan.jadi(2)
    },
    mulai(){for(const s of slot)M.gerak.hentikan(s);M.gerak.hentikan(L);slot.length=0;L.kunci=null;raya=lampuTuju=0;nyalakan(0);M.langit.terang(1)},
    tampil({items,awal,benda}){
      const kunci=items.map(i=>i.model+(i.state||'')).join(),tetap=awal&&kunci===L.kunci,baru=slot.length!==items.length,pasang=x=>x.state==='success'
      L.kunci=kunci
      if(baru)slot.length=0
      let cocokBaru=false
      items.forEach((it,i)=>{
        const s=slot[i]??={buka:0,naik:0,cocok:0,putar:0,terbuka:false,serasi:false},buka=it.model!=='hadiah'
        s.it=it;s.b=benda(it.id);s.t=P.letak({...it,model:'hadiah'})
        if(tetap)return
        if(awal||baru||M.diam){M.gerak.hentikan(s);s.buka=s.naik=buka?1:0;s.cocok=pasang(it)?1:0}
        else{
          if(buka&&!s.terbuka)bukaPeti(s)
          else if(!buka&&s.terbuka)tutupPeti(s)
          if(pasang(it)&&!s.serasi){cocokBaru=true;M.gerak.dari(.6,k=>{s.cocok=k},{ease:'sinus',tunda:.75,atas:s,saat:'cocok'})}
          // Urungkan: petinya tetap terbuka, tetapi pasangannya sudah tertutup lagi.
          else if(buka&&s.serasi&&!pasang(it)){const c=s.cocok;M.gerak.dari(.4,k=>{s.cocok=c*(1-k)},{ease:'sinus',atas:s,saat:'cocok'})}
        }
        s.terbuka=buka;s.serasi=pasang(it)
      })
      // Rel tambat mengikuti baris peti, juga saat layar diputar.
      const baris=[...new Set(slot.map(s=>round(s.t.di.y*100)))].slice(0,3)
      baris.forEach((y,i,a)=>{rel.atur(i,x4.makeTranslation(0,y/100-.62*slot[0].t.s,-.95+slot[0].t.di.z));if(i===a.length-1)rel.jadi(a.length)})
      if(tetap)return
      const n=12*items.filter(pasang).length/items.length,ganti=n!==lampuTuju
      lampuTuju=n
      if(awal||M.diam){M.gerak.hentikan(L);raya=0;nyalakan(n)}
      else if(ganti){const a=lampuKini;M.gerak.dari(.7,k=>nyalakan(a+(n-a)*k),{ease:'rata',tunda:cocokBaru?.8:0,atas:L,saat:'lampu'});if(cocokBaru)M.bunyi('nyala',{kuat:.6,tunda:.8})}
      gambar(M.waktu)
    },
    pindah(b){if(b.nama==='hadiah')return false;return true},
    angkat(){M.bunyi('angkat',{bahan:'kayu',kuat:.5})},
    hilang(b){
      if(b.nama==='hadiah'||M.diam){b.g.removeFromParent();return true}
      // Bendanya turun lagi ke dalam peti sebelum tutupnya merapat.
      const y=b.badan.position.y,z=b.badan.scale.x
      M.gerak.hentikan(b.g);M.gerak.hentikan(b.badan)
      M.gerak.dari(.5,k=>{b.badan.position.y=y*(1-k)-.1*k;b.badan.scale.setScalar(z*(1-.74*k));b.badan.rotation.y=-1.8*k},{ease:'masuk',tunda:.1,atas:b.g}).then(()=>b.g.removeFromParent())
      return true
    },
    menang(){
      const a=lampuKini
      for(const {b} of slot)M.gerak.hentikan(b.badan)
      M.gerak.hentikan(L)
      // Lampu jendela menyala melingkar, lalu semua pasangan berputar serempak di tengah debu bintang.
      M.gerak.dari(1.1,k=>nyalakan(a+(12-a)*k),{ease:'rata',tunda:.7,atas:L,saat:'lampu'})
      M.gerak.dari(2.6,(_,k)=>{raya=sin(k*PI);M.langit.terang(1+.3*raya)},{ease:'rata',tunda:.9,atas:L,saat:'raya'}).then(ya=>{if(ya){raya=0;M.langit.terang(1)}})
      M.gerak.dari(2.4,k=>{for(const s of slot)s.putar=k*TAU},{ease:'sinus',tunda:1,atas:L,saat:'putar'}).then(()=>{for(const s of slot)s.putar=0})
      slot.forEach((s,i)=>M.percik(v.set(s.t.di.x,s.t.di.y+s.t.s*.7,.3),{jumlah:7,warna:['#ffe2a0','#fff6dc','#8dffd0'],sebar:1.5,naik:1.6,umur:2.2,berat:-.25,hambat:.7,tunda:1.2+i*.09}))
      for(let i=0;i<3;i++)M.bunyi('nyala',{kuat:.7,nada:i*4,tunda:.8+i*.35})
    }
  }
  function bukaPeti(s){
    M.gerak.hentikan(s);s.naik=0
    M.bunyi('buka',{bahan:'kayu',kuat:.75})
    M.gerak.dari(.42,k=>{s.buka=k},{ease:'lenting',atas:s,saat:'buka'})
    M.gerak.dari(.95,k=>{s.naik=k},{ease:'lenting',tunda:.16,atas:s,saat:'naik'})
    M.percik(v.set(s.t.di.x,s.t.di.y+.5*s.t.s,s.t.di.z+.1),{jumlah:16,warna:['#ffe2a0','#fff6dc','#b8fff0'],sebar:1.5,naik:1.7,umur:1.3,ukuran:.9,berat:-.05,hambat:1.5,tunda:.14})
  }
  function tutupPeti(s){
    const a=s.buka,c=s.cocok
    M.gerak.hentikan(s);M.gerak.hentikan(s.b.g);s.b.g.scale.setScalar(s.b.tuju.s)
    M.gerak.dari(.5,k=>{s.buka=a*(1-k);s.cocok=c*(1-k)},{ease:'masuk',tunda:.5,atas:s,saat:'buka'}).then(ya=>{if(ya)M.bunyi('letak',{bahan:'kayu',kuat:.5})})
  }
  M.tiapTokoh((dt,t)=>{if(slot.length)gambar(t)})
  nyalakan(0)
  return L
}
