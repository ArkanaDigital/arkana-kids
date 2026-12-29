// Satu rakitan yang digambar berkali-kali: satu panggilan gambar untuk tiap bahannya. Dipakai lantai menara dan kubus modul.
import {Color,InstancedMesh} from '../mesin/tiga.mjs'
import {perakit} from '../mesin/bentuk.mjs'

const putih=new Color('#ffffff')
/** isi(R) memasang bagian-bagiannya. Hasilnya: mulai(), taruh(matriks,warna), usai(). */
export function barisan(M,isi,n,{bayang=true,peta=false,cermin=true,induk=M.adegan}={}){
  const R=perakit(M,{ao:false})
  isi(R)
  // Semua bahan satu baris memakai letak yang sama, jadi datanya cukup dikirim sekali.
  let letak,warna,i=0
  const daftar=R.jadi(null,{diam:false}).map(a=>{
    const x=new InstancedMesh(a.geometry,a.material,n)
    x.setColorAt(0,putih)
    if(letak){x.instanceMatrix=letak;x.instanceColor=warna}else{letak=x.instanceMatrix;warna=x.instanceColor}
    x.count=0;x.frustumCulled=false;x.castShadow=bayang&&a.castShadow;x.receiveShadow=true;x.userData.tanpaPeta=!peta
    if(!cermin)x.layers.set(1)
    induk.add(x)
    return x
  })
  return {mulai(){i=0},
    taruh(m,c=putih){if(i<n){m.toArray(letak.array,i*16);c.toArray(warna.array,i*3);i++}},
    usai(){
      for(const x of daftar){x.count=i;x.visible=i>0}
      for(const [a,k] of [[letak,16],[warna,3]]){a.clearUpdateRanges();a.addUpdateRange(0,i*k);a.needsUpdate=true}
    }}
}
