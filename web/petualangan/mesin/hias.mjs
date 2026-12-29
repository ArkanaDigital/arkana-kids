// Hiasan bertaburan. Ribuan rumput, kerikil dan bunga digambar dengan satu panggilan lewat InstancedMesh.
import {InstancedMesh,Matrix4,Quaternion,Euler,Vector3,Color,Float32BufferAttribute} from './tiga.mjs'
import {pengacak} from '../logika.mjs'
import {rumpun,batu,bola,bubut,pahat,titikBintang} from './bentuk.mjs'

/**
 * tabur(M,{geometri,bahan,jumlah,letak(rng,i)}) dengan `letak` mengembalikan {x,y,z,ry,rx,rz,s,sy,warna} atau null.
 * Jumlahnya mengikuti kemampuan perangkat.
 */
export function tabur(M,{geometri,bahan,jumlah,letak,biji=1,bayang=false,terima=true,cermin=M.mutu.nama==='tinggi',nama='taburan'}){
  const n=M.saklar.hias?Math.round(jumlah*M.mutu.hiasan):0,rng=pengacak(biji*131+7)
  const m=new InstancedMesh(geometri,bahan,Math.max(1,n)),x=new Matrix4(),q=new Quaternion(),e=new Euler(),p=new Vector3(),s=new Vector3(),w=new Color()
  let jadi=0,coba=0
  while(jadi<n&&coba++<n*6){
    const l=letak(rng,jadi)
    if(!l)continue
    q.setFromEuler(e.set(l.rx||0,l.ry??rng()*6.283,l.rz||0,'YXZ'))
    s.setScalar(l.s??1);if(l.sy)s.y*=l.sy
    m.setMatrixAt(jadi,x.compose(p.set(l.x,l.y,l.z),q,s))
    m.setColorAt(jadi,w.set(l.warna||'#ffffff'))
    jadi++
  }
  m.count=jadi
  m.name=nama
  // Lapisan 1 tidak ikut digambar di pantulan air. Rumput kecil di sana hampir tidak terlihat.
  if(!cermin)m.layers.set(1)
  m.castShadow=bayang
  m.receiveShadow=terima
  m.instanceMatrix.needsUpdate=true
  if(m.instanceColor)m.instanceColor.needsUpdate=true
  m.computeBoundingSphere()
  m.matrixAutoUpdate=false
  return m
}

/** Pangkal gelap, ujung terang, supaya rumpun terlihat bertumpuk tanpa bayangan tambahan. */
export function gradasi(g,bawah,atas,tinggi){
  const a=g.attributes.position,c=[],A=new Color(bawah),B=new Color(atas),w=new Color()
  for(let i=0;i<a.count;i++){w.copy(A).lerp(B,Math.min(1,Math.max(0,a.getY(i)/tinggi)));c.push(w.r,w.g,w.b)}
  g.setAttribute('color',new Float32BufferAttribute(c,3))
  return g
}

/** Rumput bergoyang di permukaan `tinggi(x,z)`. `boleh(x,z)` membatasi tempatnya. */
export function rumput(M,{jumlah=500,luas,tinggi,boleh=()=>true,warna=['#8fb04a','#b2c95c','#cfd06a','#9dbd58'],besar=1,biji=1}){
  const g=gradasi(rumpun({helai:10,biji}),'#6f7f45','#ffffff',.3)
  const b=M.bahan('daun',{warna:'#ffffff',vertex:true,angin:.55,tembus:'#b9cf5a'})
  return tabur(M,{geometri:g,bahan:b,jumlah,biji,nama:'rumput',letak(r){
    const [x0,z0,x1,z1]=luas,x=r.antara(x0,x1),z=r.antara(z0,z1)
    return boleh(x,z)?{x,y:tinggi(x,z)-.02,z,s:besar*r.antara(.6,1.25),warna:r.pilih(warna)}:null
  }})
}

export function kerikil(M,{jumlah=160,luas,tinggi,boleh=()=>true,warna=['#8a8a92','#a39a8c','#75757f'],besar=1,biji=2,bahan='batu'}){
  return tabur(M,{geometri:batu(.1,{biji,rincian:1,pipih:.6}),bahan:M.bahan(bahan,{warna:'#ffffff'}),jumlah,biji,bayang:M.mutu.nama==='tinggi',nama:'kerikil',letak(r){
    const [x0,z0,x1,z1]=luas,x=r.antara(x0,x1),z=r.antara(z0,z1)
    return boleh(x,z)?{x,y:tinggi(x,z)-.015,z,s:besar*r.antara(.4,1.7)*(r()<.1?2:1),rx:r.antara(-.3,.3),warna:r.pilih(warna)}:null
  }})
}

/** Bunga delapan kelopak dari dua persegi, sama dengan bintang di ubin dan lentera. */
export function bunga(M,{jumlah=60,luas,tinggi,boleh=()=>true,warna=['#ffd66b','#ff9e7a','#e9f1ff','#c9a4ff'],besar=1,biji=3}){
  const g=pahat(titikBintang(.075,8,.045),.018,{r:.006,rebah:true}).rotateX(.35).translate(0,.24,0)
  return tabur(M,{geometri:g,bahan:M.bahan('daun',{warna:'#ffffff',angin:.9,tembus:'#806040'}),jumlah,biji,nama:'bunga',letak(r){
    const [x0,z0,x1,z1]=luas,x=r.antara(x0,x1),z=r.antara(z0,z1)
    return boleh(x,z)?{x,y:tinggi(x,z)-.03,z,s:besar*r.antara(.8,1.4),warna:r.pilih(warna)}:null
  }})
}
export {bola,bubut}
