// Cuci Mobil: gosok lumpur dengan spons, bilas busanya, tutup keran, lalu keringkan.
import {Quaternion,Raycaster,Vector2,Vector3} from '../../petualangan/mesin/tiga.mjs'
import {bola,bubut,cincin,kotak,tabung,tali} from '../../petualangan/mesin/bentuk.mjs'
import {aman,sesi,titikJejak} from './alat.mjs'

const antrean=[['mobil','truk','kereta'],['pesawat','mobil','heli'],['truk','kereta','perahu']],{sin,cos,min,max,random,PI}=Math
const Y=new Vector3(0,1,0)
export async function mainBonus(alat,L){
  const {bunyi,sound,signal,ikon}=alat
  const D=await alat.dunia(L,{suasana:'pagi',angkat:20,titik:[[-1.55,0,1.4],[1.55,0,1.4],[-1.5,1.9,-.3],[1.5,1.9,-.3]],aman:aman(118,104)})
  if(!D)return
  const {M}=D
  D.kunciKamera=true
  for(const [n,x] of [['kila',-1.75],['tera',1.75]])D.tokoh[n].akar.position.set(x,0,-.7)
  // Alas cuci basah dan keran air.
  D.rakit(r=>{r.pasang('mainan',tabung(1.55,1.5,.07,{sisi:44}),{y:0,warna:'#8fd3dd'});for(let i=0;i<5;i++)r.pasang('mainan',kotak(2.3-.22*Math.abs(i-2)*Math.abs(i-2),.015,.05,{r:.006}),{y:.072,z:(i-2)*.42,warna:'#6ab9c8'})},{z:.35})
  const keran=D.rakit(r=>{r.pasang('kuningan',tabung(.07,.06,.62,{sisi:12})).pasang('kuningan',tali([[0,.58,0],[0,.72,0],[.09,.79,0],[.2,.74,0],[.22,.64,0]],{r:.045,sisi:9,ruas:16})).pasang('batu',tabung(.16,.14,.08,{sisi:16}),{warna:'#c9c2b4',bahan:{lapuk:[0,0,0,0]}})},{x:-1.32,y:0,z:-.35,s:1.15})
  const putaran=D.rakit(r=>{r.pasang('mainan',cincin(.09,.026,{sisi:18,ruas:8}),{warna:'#e2553d'}).pasang('mainan',kotak(.17,.03,.03,{r:.01}),{warna:'#e2553d',y:-.01}).pasang('mainan',kotak(.03,.03,.17,{r:.01}),{warna:'#e2553d',y:-.01})},{y:.82},keran)
  const alatCuci={
    spons:D.rakit(r=>{r.pasang('mainan',kotak(.36,.16,.24,{r:.05,ruas:2}),{warna:'#ffd54a'});for(let i=0;i<9;i++)r.pasang('polos',bola(.05+.02*(i%3),{sisi:9}),{x:-.15+.15*(i%3),y:-.02+.03*(i%2),z:-.09+.09*Math.floor(i/3),warna:'#ffffff'})}),
    semprot:D.rakit(r=>{r.pasang('mainan',tabung(.05,.07,.3,{sisi:14}).rotateX(PI/2),{warna:'#3f83cf'}).pasang('mainan',kotak(.07,.22,.09,{r:.03}),{y:-.18,z:.08,warna:'#e2553d'}).pasang('karet',tali([[0,-.16,.1],[.1,-.4,.2],[.3,-.5,.3]],{r:.03,sisi:7,ruas:12}))}),
    lap:D.rakit(r=>r.pasang('kain',kotak(.42,.05,.32,{r:.024,ruas:2}),{warna:'#ff9e7a'}).pasang('kain',kotak(.3,.05,.22,{r:.024,ruas:2}),{y:.045,warna:'#ffb69a'}))
  }
  for(const g of Object.values(alatCuci)){g.visible=false;g.traverse(x=>{x.raycast=()=>{}})}
  let mobil=null,noda=[],tahap='',ke=0,daftar=[],tunda=0,henti=null,usapTerakhir=0
  const sinar=new Raycaster(),normal=new Vector3(),arah=new Vector3()
  sinar.layers.enableAll()

  /** Sebar noda di sisi yang terlihat kamera, berjauhan satu sama lain. */
  function sebarNoda(){
    D.M.adegan.updateMatrixWorld(true);M.kamera.updateMatrixWorld()
    const calon=[],b=D.kotak(mobil),p=new Vector3()
    for(let i=0;i<=16;i++)for(let j=0;j<=12;j++){
      p.set(b.min.x+(b.max.x-b.min.x)*i/16,b.min.y+(b.max.y-b.min.y)*j/12,b.max.z).project(M.kamera)
      sinar.setFromCamera(new Vector2(p.x,p.y),M.kamera)
      const h=sinar.intersectObject(mobil,true).find(h=>!h.object.userData.tanpaPeta)
      if(h&&h.face&&h.point.y>.14){normal.copy(h.face.normal).transformDirection(h.object.matrixWorld);if(normal.dot(sinar.ray.direction)<-.12)calon.push({p:h.point.clone(),n:normal.clone()})}
    }
    const pilih=[]
    while(pilih.length<15&&calon.length){
      let q=0,jauh=-1
      calon.forEach((c,i)=>{const d=pilih.length?min(...pilih.map(o=>o.p.distanceTo(c.p))):random();if(d>jauh){jauh=d;q=i}})
      if(pilih.length&&jauh<.14)break
      pilih.push(calon.splice(q,1)[0])
    }
    noda=pilih.map(({p,n},i)=>{
      const g=D.rakit(r=>{
        r.pasang('polos',bola(.13,{sisi:12,pipih:.26}),{warna:i%3?'#7a5636':'#8d6843',sx:1+.25*sin(i*3)})
        for(let k=0;k<4;k++)r.pasang('polos',bola(.045+.02*(k%2),{sisi:8,pipih:.3}),{x:.13*cos(k*1.7+i),z:.12*sin(k*1.7+i),warna:'#7a5636'})
      })
      const busa=D.rakit(r=>{for(let k=0;k<6;k++)r.pasang('polos',bola(.05+.028*(k%3),{sisi:10}),{x:.1*cos(k*1.1+i),y:.015+.012*(k%2),z:.1*sin(k*1.1+i),warna:k%4?'#ffffff':'#dff4ff',bahan:{terang:.25}})})
      const air=D.rakit(r=>{for(let k=0;k<4;k++)r.pasang('kaca',bola(.028+.012*(k%2),{sisi:9,pipih:.7}),{x:.1*cos(k*1.6+i),z:.1*sin(k*1.6+i),warna:'#bfeaff',bahan:{kaca:[.55,.95],kasar:.02}})})
      const q=mobil.getWorldQuaternion(new Quaternion()).invert().multiply(new Quaternion().setFromUnitVectors(Y,n))
      for(const x of [g,busa,air]){mobil.attach(x);x.position.copy(mobil.worldToLocal(p.clone()));x.quaternion.copy(q);x.traverse(m=>{m.raycast=()=>{}})}
      busa.scale.setScalar(.001);air.scale.setScalar(.001);busa.visible=air.visible=false
      return {p,kotor:1,busa:0,basah:0,g,b:busa,a:air,u:.85+.35*random()}
    })
    for(const o of noda)o.g.scale.setScalar(o.u)
  }
  const sisa=()=>noda.filter(o=>tahap==='gosok'?o.kotor>0:tahap==='bilas'?o.busa>0:tahap==='lap'?o.basah>0:false)
  const tombol=()=>{
    const isi=tahap==='tutup'?`<button data-keran>${ikon('tutup',26)} Tutup keran</button>`:''
    L.bawah.innerHTML=titikJejak(daftar.length,ke)+`<div class="bn-pilihan">${[['gosok','Spons'],['bilas','Air'],['lap','Lap']].map(([k,n])=>`<button data-alat aria-pressed="${tahap===k}" ${tahap===k?'':'disabled'}>${n}</button>`).join('')}${isi}</div>`
  }
  L.bawah.addEventListener('click',e=>{if(e.target.closest('[data-keran]'))tutupKeran()},{signal})
  D.atur(keran,{jangkau:52,ketuk:()=>tahap==='tutup'?tutupKeran():bunyi.main('keran',{kuat:.4})})
  function pakai(nama){for(const [k,g] of Object.entries(alatCuci))g.visible=k===nama}
  function kerja(ray,dt=.03){
    const hit=(sinar.ray.copy(ray),sinar.intersectObject(mobil,true).find(h=>!h.object.userData.tanpaPeta)),nm={gosok:'spons',bilas:'semprot',lap:'lap'}[tahap]
    if(!nm)return
    const q=hit?hit.point:ray.at(M.kamera.position.distanceTo(mobil.position),new Vector3()),g=alatCuci[nm]
    pakai(nm)
    arah.copy(ray.direction).negate()
    if(nm==='semprot'){g.position.copy(q).addScaledVector(arah,1.1);g.position.y-=.25;g.lookAt(q.clone().addScaledVector(arah,8).setY(q.y+1.4));if((tunda-=dt)<0){tunda=.05;M.percik(q,{jumlah:3,sebar:1.1,naik:.7,umur:.35,ukuran:.7,warna:['#d6f4ff','#8fdcff']})}}
    else{g.position.copy(q).addScaledVector(arah,.12);g.rotation.set(.5,0,.15*sin(performance.now()/60))}
    let kena=false
    const jari=nm==='semprot'?.36:.3
    for(const o of noda){
      if(o.p.distanceTo(q)>jari)continue
      if(tahap==='gosok'&&o.kotor>0){o.kotor=max(0,o.kotor-dt*3.4);o.busa=max(o.busa,1-o.kotor);kena=true}
      if(tahap==='bilas'&&o.busa>0){o.busa=max(0,o.busa-dt*4);o.basah=1;kena=true}
      if(tahap==='lap'&&o.basah>0){o.basah=max(0,o.basah-dt*5);kena=true;if(!o.basah)M.percik(o.p,{jumlah:4,sebar:.7,naik:.8,umur:.5,ukuran:.6})}
      o.g.scale.setScalar(max(.001,o.u*o.kotor));o.g.visible=o.kotor>0
      o.b.scale.setScalar(max(.001,o.u*1.25*o.busa));o.b.visible=o.busa>0
      o.a.scale.setScalar(max(.001,o.u*o.basah));o.a.visible=o.basah>0
    }
    const w=performance.now()
    if(kena&&w-usapTerakhir>(nm==='semprot'?1e9:330)){usapTerakhir=w;bunyi.main(nm==='spons'?'spons':'lap',{kuat:.5,laju:.9+random()*.25})}
    if(!sisa().length)lanjut()
  }
  D.usap={mulai(e,ray){
    if(!['gosok','bilas','lap'].includes(tahap))return false
    if(tahap==='bilas'){henti?.();henti=bunyi.main('semprot',{kuat:.45,ulang:true})}
    kerja(ray);return true},
    gerak(e,ray){kerja(ray,.035)},lepas(){pakai('');henti?.();henti=null}}
  async function lanjut(){
    henti?.();henti=null;pakai('');sound.play('right')
    if(tahap==='gosok'){tahap='bilas';tombol();putaran.rotation.y=1.2;bunyi.main('keran',{kuat:.5});return L.kata('cuci-2')}
    if(tahap==='bilas'){
      tahap='tutup';tombol();air(true)
      return L.kata('cuci-3')
    }
    if(tahap==='lap'){
      tahap='';tombol();M.percik(D.pusat(mobil),{jumlah:26,sebar:2.2,naik:2.6});mobil.userData.nyala?.(true);D.senang('kila');D.senang('tera')
      const m=mobil;ke++;tombol()
      await Promise.all([L.kata('cuci-5'),(async()=>{bunyi.main('klakson',{kuat:.5});await m.userData.aksi()})()])
      if(signal.aborted)return
      await D.ke(m,[4.6,0,.35],1.1,{ease:'masuk'});D.hapus(m)
      if(signal.aborted)return
      if(ke<daftar.length){L.kata('cuci-6');return masuk()}
      D.rayakan();sound.play('win');await L.kata('cuci-7')
      if(!signal.aborted)L.usai({lagi:mulai})
    }
  }
  let alir=null
  const tetes=D.rakit(r=>r.pasang('kaca',tabung(.045,.03,.7,{sisi:10}),{warna:'#a9e4ff',bahan:{kaca:[.5,.9],kasar:.05}}),{x:.22,y:-.06,z:0},keran);tetes.visible=false
  function air(ya){tetes.visible=ya;alir?.();alir=ya?bunyi.main('keran',{kuat:.35,ulang:true}):null;M.bangun(3)}
  function tutupKeran(){
    if(tahap!=='tutup')return
    tahap='lap';bunyi.main('derit',{kuat:.3,laju:1.4});M.gerak.dari(.5,k=>{putaran.rotation.y=1.2+3*k}).then(()=>{air(false);sound.play('right')})
    tombol();L.kata('cuci-4')
  }
  async function masuk(){
    const g=mobil=D.mainan(daftar[ke],{warna:ke,besar:1.55});g.rotation.y=-.5
    D.tambah(g,[-4.4,.07,.35]);bunyi.main('mesin',{kuat:.4})
    await D.ke(g,[0,.07,.35],1.2)
    if(signal.aborted)return
    sebarNoda();tahap='gosok';tombol()
  }
  async function mulai(){ke=0;daftar=antrean[sesi('cuci')%antrean.length];tombol();L.kata('cuci-1');await masuk()}
  D.ukur()
  await D.mulai()
  if(signal.aborted)return
  bunyi.siapkan('spons','semprot','lap','keran')
  if(L.kanvas.bonus)L.kanvas.bonus.game={get tahap(){return tahap},get ke(){return ke},get noda(){return noda},tutupKeran,
    jawab(){if(tahap==='tutup'){tutupKeran();return true}const o=sisa()[0];if(!o)return false;const r=D.sinar.ray;r.origin.copy(M.kamera.position);r.direction.copy(o.p).sub(r.origin).normalize();for(let i=0;i<12&&sisa().includes(o);i++)kerja(r,.05);if(sisa().includes(o)){for(const k of ['kotor','busa','basah'])if(o[k]>0){o[k]=.0001;break}}return true}}
  await mulai()
  return ()=>{henti?.();alir?.()}
}
