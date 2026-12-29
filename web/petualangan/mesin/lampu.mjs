// Lampu yang bisa menyala dan padam, pendar yang selalu menghadap kamera, dan jejak cahaya di lantai.
// Tidak memakai sumber cahaya sungguhan, jadi puluhan lampu tetap ringan di ponsel. Suluh adalah pengecualiannya.
import {Color,Group,Mesh,PlaneGeometry,PointLight,Vector3} from './tiga.mjs'
import {bubut,lengkungProfil} from './bentuk.mjs'
import {pegas} from './gerak.mjs'

const kacaLentera=()=>bubut(lengkungProfil([[.1,0],[.15,.1],[.15,.32],[.12,.43]],10),{sisi:12})

/** Satu putaran kecil per bingkai untuk semua pendar di dunia ini. */
function papanIklan(M){
  if(M.menghadap)return M.menghadap
  const isi=new Set(),p=new Vector3()
  M.simpanBuang(M.sebelumGambar(k=>{for(const o of isi){if(!o.visible||!o.parent)continue;o.quaternion.copy(k.quaternion);const q=o.parent.getWorldQuaternion(o.userData.q??=o.quaternion.clone()).invert();o.quaternion.premultiply(q)}}))
  return M.menghadap={tambah(o){isi.add(o)},hapus(o){isi.delete(o)},p}
}
/** Pendar bulat yang menghadap kamera. */
export function buatPendar(M,{jari=.6,warna='#ffc067',kuat=1,pola='bulat'}={}){
  const m=new Mesh(new PlaneGeometry(jari*2,jari*2),M.pendar({warna,kuat,pola}))
  m.userData.tanpaPeta=true;m.castShadow=m.receiveShadow=false;m.renderOrder=7
  papanIklan(M).tambah(m)
  return m
}

/**
 * buatLampu(M,{di,bentuk,warna,pancar,terang,pendar,tanah:[x,y,z,jari],nyala,induk})
 *   -> {g,titik,nyala,atur(0..1,{detik,tunda}),denyut()}
 * `bentuk` adalah geometri kacanya. Bawaannya kaca lentera yang pas dengan lentera(R,{nyala:null}).
 */
export function buatLampu(M,{di=[0,0,0],bentuk,warna='#ffe2ad',padam='#4e463e',pancar='#ffb65c',terang=4.6,pendar=.75,tanah=null,nyala=0,s=1,induk=M.adegan}={}){
  const g=new Group(),b=M.bahan('lampu',{unik:true,pancar,terang:0}),k=new Mesh(bentuk||kacaLentera(),b)
  g.position.set(...(di.isVector3?di.toArray():di));g.scale.setScalar(s)
  k.userData.tanpaPeta=true
  g.add(k)
  const tengah=new Vector3()
  k.geometry.computeBoundingBox();k.geometry.boundingBox.getCenter(tengah)
  const halo=pendar?buatPendar(M,{jari:pendar,warna:pancar,kuat:0}):null
  if(halo){halo.position.copy(tengah);g.add(halo)}
  let lantai=null
  if(tanah){
    lantai=new Mesh(new PlaneGeometry(tanah[3]*2,tanah[3]*2).rotateX(-Math.PI/2),M.pendar({warna:pancar,kuat:0}))
    lantai.position.set(tanah[0],tanah[1]+.02,tanah[2]);lantai.userData.tanpaPeta=true;lantai.renderOrder=1
    induk.add(lantai)
  }
  induk.add(g)
  const A=new Color(padam),B=new Color(warna)
  const L={g,nyala:0,get titik(){return g.localToWorld(tengah.clone())},
    pasang(n){L.nyala=n;b.color.copy(A).lerp(B,Math.min(1,n));b.emissiveIntensity=terang*n;if(halo){halo.material.uniforms.uKuat.value=.5*n;halo.visible=n>.01}if(lantai){lantai.material.uniforms.uKuat.value=.42*n;lantai.visible=n>.01}},
    /** Nyalakan atau padamkan. Lampu yang baru menyala berkedip sekali seperti sumbu yang baru dapat api. */
    atur(n,{detik=.5,tunda=0}={}){
      const a=L.nyala
      if(!detik){M.gerak.hentikan(g);L.pasang(n);return Promise.resolve(true)}
      if(Math.abs(a-n)<.01)return Promise.resolve(true)
      return M.gerak.dari(detik,(_,t)=>L.pasang(n>a?a+(n-a)*Math.min(1,t*1.5)*(t<.62?1-.45*Math.sin(t*22)**2:1)+.35*n*Math.sin(Math.min(1,t)*Math.PI)*(t>.62?1:0):a+(n-a)*t),{ease:'rata',tunda,atas:g,saat:'lampu'}).then(ya=>{if(ya)L.pasang(n);return ya})
    },
    denyut(kali=1){const a=L.nyala;return M.gerak.dari(.45*kali,(_,t)=>L.pasang(a*(1+.9*Math.abs(Math.sin(t*Math.PI*kali)))),{ease:'rata',atas:g,saat:'lampu'}).then(()=>L.pasang(a))},
    lepas(){if(halo)M.menghadap.hapus(halo);g.removeFromParent();lantai?.removeFromParent()}}
  L.pasang(nyala)
  return L
}
/**
 * Cahaya sungguhan tanpa bayangan untuk dunia yang gelap. Tiap suluh menambah beban semua permukaan,
 * jadi paling banyak dua per dunia dan harus dibuat di dalam `bangun`. Kila sudah membawa suluhnya sendiri.
 */
export function buatSuluh(M,{induk=M.adegan,di=[0,0,0],warna='#ffc27a',kuat=14,jarak=9,luruh=1.6,nyala=1}={}){
  if(M.mutu.nama==='hemat'||M.mutu.nama==='kilat')return {cahaya:null,nyala,pasang(){},atur:()=>Promise.resolve(true)}
  const c=new PointLight(new Color(warna),kuat*nyala,jarak,luruh)
  c.position.set(...(di.isVector3?di.toArray():di))
  induk.add(c)
  const L={cahaya:c,nyala,pasang(n){L.nyala=n;c.intensity=kuat*n},
    atur(n,{detik=.6,tunda=0}={}){const a=L.nyala;if(!detik){L.pasang(n);return Promise.resolve(true)}return M.gerak.dari(detik,k=>L.pasang(a+(n-a)*k),{tunda,atas:c})}}
  return L
}
export {pegas}
