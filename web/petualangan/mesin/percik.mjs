// Percikan bintang dan debu. Satu InstancedMesh untuk semua, jadi perayaan tidak menambah beban gambar.
import {InstancedMesh,Matrix4,Quaternion,Vector3,Euler,Color,DynamicDrawUsage} from './tiga.mjs'
import {bintang,bola} from './bentuk.mjs'
import {pengacak} from '../logika.mjs'

export function buatPercik(M){
  const N=M.mutu.nama==='hemat'?40:110,rng=pengacak(77),x=new Matrix4(),q=new Quaternion(),e=new Euler(),s=new Vector3(),nol=new Matrix4().makeScale(0,0,0)
  const buat=(g,b)=>{const m=new InstancedMesh(g,b,N);m.instanceMatrix.setUsage(DynamicDrawUsage);m.frustumCulled=false;m.castShadow=m.receiveShadow=false;for(let i=0;i<N;i++){m.setMatrixAt(i,nol);m.setColorAt(i,new Color('#fff'))}m.visible=false;m.userData.tanpaPeta=true;M.adegan.add(m);return {m,isi:[],ke:0}}
  const jenis={bintang:buat(bintang(.075,.02,{r:.004}),M.bahan('lampu',{warna:'#ffffff',pancar:'#ffd27a',terang:2.2})),debu:buat(bola(.05,{sisi:7}),M.bahan('polos',{warna:'#ffffff',kasar:1}))}
  M.simpanBuang(M.tiapTokoh(dt=>{
    for(const j of Object.values(jenis)){
      if(!j.isi.length)continue
      for(const p of j.isi){
        p.t+=dt
        const k=p.t/p.umur
        if(k<0)continue
        if(k>=1){j.m.setMatrixAt(p.i,nol);p.usai=true;continue}
        p.v.y-=p.berat*dt;p.v.multiplyScalar(Math.exp(-p.hambat*dt))
        p.p.addScaledVector(p.v,dt)
        const u=p.s*(k<.15?k/.15:1-((k-.15)/.85)**2)
        j.m.setMatrixAt(p.i,x.compose(p.p,q.setFromEuler(e.set(p.r.x*p.t,p.r.y*p.t,p.r.z*p.t)),s.setScalar(Math.max(0,u))))
      }
      j.isi=j.isi.filter(p=>!p.usai)
      j.m.instanceMatrix.needsUpdate=true
      if(j.m.instanceColor)j.m.instanceColor.needsUpdate=true
      j.m.visible=j.isi.length>0
      M.bangun(.3)
    }
  }))
  /** percik(titik,{jumlah,jenis:'bintang'|'debu',warna,sebar,naik,umur,ukuran}) */
  return function percik(titik,{jumlah=14,jenis:n='bintang',warna=['#fff1c4','#ffd27a','#bff2ee'],sebar=1.6,naik=2.4,umur=.95,ukuran=1,berat=n==='debu'?.6:3.2,hambat=n==='debu'?3.5:.8,tunda=0}={}){
    if(M.diam)jumlah=Math.min(5,jumlah)
    else jumlah=Math.ceil(jumlah*M.mutu.hiasan)
    const j=jenis[n]
    for(let i=0;i<jumlah;i++){
      const a=rng()*6.283,r=sebar*Math.sqrt(rng()),k=j.ke++%N
      j.isi=j.isi.filter(p=>p.i!==k)
      j.isi.push({i:k,t:-tunda-rng()*.08,umur:umur*rng.antara(.7,1.25),p:new Vector3().copy(titik),v:new Vector3(Math.cos(a)*r,naik*rng.antara(.45,1),Math.sin(a)*r),
        r:new Vector3(rng.antara(-4,4),rng.antara(-4,4),rng.antara(-4,4)),s:ukuran*rng.antara(.6,1.3),berat,hambat})
      j.m.setColorAt(k,new Color(rng.pilih(warna)))
    }
    M.bangun(umur+.5)
  }
}
