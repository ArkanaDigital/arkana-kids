// Wajah kecil untuk mainan. Mata dan mulut ditempelkan ke permukaan bendanya, jadi tidak melayang saat dilihat miring.
// Tiga raut disiapkan sekali lalu dipakai bersama. Berganti raut hanya mengganti yang terlihat.
import {Group,Mesh,Raycaster,Vector3} from '../mesin/tiga.mjs'
import {perakit,bola,tali} from '../mesin/bentuk.mjs'
import {body} from '../../hidup.mjs'

const tinta='#1c1b36',gading='#fffaf0',pipi='#ff8f97'

export function buatWajah(M){
  const simpanan=new Map(),sinar=new Raycaster(),dari=new Vector3(),ke=new Vector3(0,0,-1)

  function rakit(contoh){
    const {ukur,nama,wajah}=contoh.userData,[l,t]=ukur,[fy,bahu,kaki,k,fx]=body(nama),S=Math.max(l,t)
    // Kerangka 100 × 100 milik gambar 2D: satu satuan dunia sama dengan 82 garisnya.
    const s=wajah?.s??S*k/82,X=wajah?.x??(fx-50)/82*S,Y=wajah?.y??t/2+(52-fy)/82*S
    contoh.updateMatrixWorld(true)
    const muka=(x,y,bawaan)=>{
      sinar.set(dari.set(x,y,S*2),ke)
      const h=sinar.intersectObject(contoh,true).find(o=>!o.object.material.transparent)
      return h?h.point.z:bawaan
    }
    const z0=wajah?.z??muka(X,Y,ukur[2]/2),z=(x,y)=>wajah?.z??Math.max(z0-6*s,muka(x,y,z0))
    const hasil={}
    for(const raut of ['tenang','senang','kaget']){
      const R=perakit(M,{ao:false}),m=(g,x,y,zz,w,o)=>R.pasang('polos',g,{x,y,z:zz,warna:w,bahan:{kasar:.22},...o})
      for(const a of [-1,1]){
        const ex=X+a*11*s,ey=Y+2*s,ez=z(ex,ey)
        R.pasang('polos',bola(1,{sisi:14}),{x:X+a*17.5*s,y:Y-5*s,z:z(X+a*17.5*s,Y-5*s),sx:5.4*s,sy:3.4*s,sz:1.3*s,warna:pipi,bahan:{kasar:.7}})
        if(raut==='senang')R.pasang('polos',tali([[ex-5*s,ey-1.5*s,ez+1.6*s],[ex,ey+4.4*s,ez+2.2*s],[ex+5*s,ey-1.5*s,ez+1.6*s]],{r:1.5*s,sisi:7,ruas:12}),{warna:tinta,bahan:{kasar:.22}})
        else{
          const h=raut==='kaget'?9.4:8.2
          m(bola(1,{sisi:18}),ex,ey,ez,gading,{sx:7.2*s,sy:(h+1.1)*s,sz:2.4*s})
          m(bola(1,{sisi:18}),ex,ey,ez+1.1*s,tinta,{sx:5.9*s,sy:h*.86*s,sz:2.6*s})
          m(bola(1,{sisi:10}),ex-1.9*s,ey+2.8*s,ez+3.1*s,'#ffffff',{sx:2.1*s,sy:2.4*s,sz:1.1*s})
          m(bola(1,{sisi:8}),ex+1.9*s,ey-3*s,ez+3.1*s,'#8fdcff',{sx:1.1*s,sy:1.2*s,sz:.8*s})
        }
        // Tangan kecil di samping badan. Letaknya ikut memberi tahu perasaannya.
        const [hx,hy]=raut==='senang'?[bahu+6,14]:raut==='kaget'?[bahu+9,3]:[bahu+3,-10],zt=wajah?.z??z0
        // Roket dan gerbong memasang tangan di depan agar tidak mengenai sirip atau roda.
        const tx=X+a*(wajah?.tangan===false?22:hx)*s,ty=Y+hy*s
        m(bola(1,{sisi:10}),tx,ty,wajah?.tangan===false?z(tx,ty):zt-3*s,gading,{sx:5*s,sy:5.4*s,sz:4.6*s})
        const px=X+a*12*s,py=Math.max(4*s,Y-(kaki-fy)*s)+(raut==='kaget'?a*3*s:0)
        m(bola(1,{sisi:10}),px,py,z(px,py),'#24356b',{sx:7*s,sy:4.6*s,sz:6*s})
      }
      const mz=z(X,Y-9*s)
      if(raut==='tenang')R.pasang('polos',tali([[X-6*s,Y-6*s,mz+1.2*s],[X,Y-10.4*s,mz+2*s],[X+6*s,Y-6*s,mz+1.2*s]],{r:1.25*s,sisi:7,ruas:12}),{warna:tinta,bahan:{kasar:.22}})
      else{
        const [a,b]=raut==='senang'?[6.2,4.6]:[3.9,5]
        m(bola(1,{sisi:16}),X,Y-9*s,mz,'#4a1830',{sx:a*s,sy:b*s,sz:1.8*s})
        m(bola(1,{sisi:10}),X,Y-(raut==='senang'?11.2:11)*s,mz+1*s,'#ff7d8c',{sx:a*.6*s,sy:b*.42*s,sz:1.3*s})
      }
      const g=new Group()
      hasil[raut]=R.jadi(g,{nama:'wajah',bayang:false,diam:false})
    }
    return hasil
  }

  return contoh=>{
    const nama=contoh.userData.nama
    if(!simpanan.has(nama))simpanan.set(nama,rakit(contoh))
    const g=new Group(),raut={},fase=Math.random()*5
    for(const [n,isi] of Object.entries(simpanan.get(nama))){raut[n]=new Group();for(const x of isi){const m=new Mesh(x.geometry,x.material);m.userData.tanpaPeta=true;m.receiveShadow=true;raut[n].add(m)}g.add(raut[n])}
    let kini='tenang'
    const tampil=n=>{for(const [k,x] of Object.entries(raut))x.visible=k===n}
    tampil(kini)
    return {g,
      rasa(mood){kini=mood==='win'||mood==='land'?'senang':mood==='heavy'||mood==='drag'?'kaget':'tenang';tampil(kini)},
      kedip(t){if(kini==='tenang')tampil((t+fase)%4.3<.13?'senang':'tenang')}}
  }
}
