// Gerak: tween berurutan, pegas, dan lompatan benda. Semua berjalan di waktu mesin, jadi QA bisa memajukannya.
import {Vector3,Quaternion} from './tiga.mjs'

const {PI,sin,cos,min,max,exp,abs}=Math
export const laju={
  rata:t=>t,
  masuk:t=>t*t*t,
  keluar:t=>1-(1-t)**3,
  halus:t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2,
  sinus:t=>.5-.5*cos(PI*t),
  // Lewat sedikit lalu kembali, untuk benda yang menancap di tempatnya.
  lenting:t=>{const c=1.55,s=c+1;return 1+s*(t-1)**3+c*(t-1)**2},
  pantul:t=>{const n=7.5625,d=2.75;return t<1/d?n*t*t:t<2/d?n*(t-=1.5/d)*t+.75:t<2.5/d?n*(t-=2.25/d)*t+.9375:n*(t-=2.625/d)*t+.984375}
}

export function buatGerak(M){
  const hidup=new Set(),milik=new WeakMap()
  let henti=null
  const jalankan=()=>{henti??=M.tiap(dt=>{
    for(const g of [...hidup])g.maju(dt)
    if(!hidup.size){henti?.();henti=null}
  })}

  /**
   * Jalankan fn(k) dengan k dari 0 ke 1 selama `detik`. Mengembalikan janji yang juga punya .stop().
   * `atas` menandai pemilik: gerak baru pada pemilik yang sama menghentikan gerak lama.
   */
  function dari(detik,fn,{ease='halus',tunda=0,atas=null,saat='utama'}={}){
    const e=typeof ease==='function'?ease:laju[ease]
    if(atas){let k=milik.get(atas);if(!k)milik.set(atas,k={});k[saat]?.stop();}
    let t=-tunda,selesai
    const p=new Promise(r=>{selesai=r})
    const g={maju(dt){
      t+=dt
      if(t<0)return
      const k=detik>0?min(1,t/detik):1
      fn(e(k),k)
      if(k>=1)g.stop(true)
    }}
    p.stop=g.stop=(tuntas=false)=>{if(hidup.delete(g)){if(atas&&milik.get(atas)?.[saat]===g)milik.get(atas)[saat]=null;selesai(tuntas)}}
    if(atas)milik.get(atas)[saat]=g
    hidup.add(g)
    jalankan()
    M.bangun(detik+tunda+1)
    return p
  }
  const jeda=detik=>dari(detik,()=>{},{ease:'rata'})

  /** Pindahkan posisi, putaran dan ukuran sekaligus. `ke` boleh berisi sebagian. */
  function ke(o,{di,putar,ukuran},detik=.4,opsi={}){
    const a=o.position.clone(),q=o.quaternion.clone(),s=o.scale.clone()
    const b=di?(di.isVector3?di.clone():new Vector3(...di)):null,r=putar||null,u=ukuran===undefined?null:ukuran.isVector3?ukuran:new Vector3().setScalar(ukuran)
    return dari(detik,k=>{
      if(b)o.position.lerpVectors(a,b,k)
      if(r)o.quaternion.copy(q).slerp(r,min(1,max(0,k)))
      if(u)o.scale.lerpVectors(s,u,k)
    },{atas:o,...opsi})
  }

  /**
   * Lompatan melengkung dengan ancang-ancang dan pendaratan yang memipih.
   * Benda terlihat berbobot: jongkok sebentar, melambung, lalu menekan alasnya.
   */
  function lompat(o,tujuan,{tinggi,detik=.46,putar=null,tunda=0,ukuran=null,mendarat}={}){
    const a=o.position.clone(),b=tujuan.isVector3?tujuan.clone():new Vector3(...tujuan),q=o.quaternion.clone()
    const s0=o.userData.ukuran??=o.scale.clone(),s1=ukuran===null?s0:new Vector3().setScalar(ukuran),mulai=o.scale.clone()
    if(ukuran!==null)o.userData.ukuran=s1.clone()
    const j=a.distanceTo(b),h=tinggi??min(2.2,.45+j*.22),puncak=max(a.y,b.y)+h,A=.17,B=.78
    let jatuh=false
    return dari(detik,(_,k)=>{
      if(k<A){
        const t=sin(k/A*PI)
        o.scale.set(mulai.x*(1+.09*t),mulai.y*(1-.13*t),mulai.z*(1+.09*t))
      }else if(k<B){
        const t=(k-A)/(B-A),u=laju.sinus(t)
        o.position.lerpVectors(a,b,u)
        // Parabola lewat puncak yang sama walau tinggi awal dan akhir berbeda.
        const p=t<.5?1-(1-t*2)**2:1-(t*2-1)**2
        o.position.y=(t<.5?a.y:b.y)+(puncak-(t<.5?a.y:b.y))*p
        const r=.1*sin(t*PI*2)
        o.scale.lerpVectors(mulai,s1,t);o.scale.x*=1-r*.35;o.scale.z*=1-r*.35;o.scale.y*=1+r*.6
        if(putar)o.quaternion.copy(q).slerp(putar,u)
      }else{
        if(!jatuh){jatuh=true;mendarat?.()}
        const t=(k-B)/(1-B),r=exp(-t*3.2)*cos(t*PI*2.2)*(1-t)
        o.position.copy(b)
        if(putar)o.quaternion.copy(putar)
        o.scale.set(s1.x*(1+.12*r),s1.y*(1-.17*r),s1.z*(1+.12*r))
      }
      if(k>=1){o.position.copy(b);o.scale.copy(s1)}
    },{ease:'rata',atas:o,tunda})
  }

  /** Getaran kecil yang meluruh, untuk benda yang tidak bisa dipindah atau peti yang diketuk dari dalam. */
  function goyang(o,{kuat=.08,detik=.4,kali=3,sumbu='z'}={}){
    const a=o.rotation[sumbu]
    return dari(detik,(_,k)=>{o.rotation[sumbu]=a+kuat*sin(k*PI*2*kali)*(1-k)},{ease:'rata',atas:o,saat:'goyang'})
  }

  return {dari,jeda,ke,lompat,goyang,laju,
    hentikan(o){const k=milik.get(o);if(k)for(const g of Object.values(k))g?.stop()},
    get sibuk(){return hidup.size}}
}

/** Pegas teredam kritis untuk kamera, jarum dan ayunan. */
export function pegas(nilai=0,{kaku=9,redam=1}={}){
  const p={x:nilai,v:0,tuju:nilai,maju(dt){
    const w=kaku,n=max(1,Math.ceil(dt*60)),h=dt/n
    for(let i=0;i<n;i++){p.v+=((p.tuju-p.x)*w*w-2*redam*w*p.v)*h;p.x+=p.v*h}
    return p.x
  },get diam(){return abs(p.v)<1e-3&&abs(p.tuju-p.x)<1e-3},loncat(n){p.x=p.tuju=n;p.v=0}}
  return p
}
export const redam=(a,b,l,dt)=>a+(b-a)*(1-exp(-l*dt))
export {Quaternion,Vector3}
