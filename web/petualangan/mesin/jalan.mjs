// Jalur jalan kaki. Titik bernama dihubungkan ruas-ruas, lalu dicacah rapat supaya ketukan di mana pun
// pada jalan membawa Kila ke sana. Ruas berpintu tertutup sampai percobaannya selesai.
import {Vector3} from './tiga.mjs'

export function buatJalan(titik,ruas,terbuka=()=>true){
  const simpul=[],nama={}
  const tambah=p=>{simpul.push({p,ke:[]});return simpul.length-1}
  for(const [n,t] of Object.entries(titik))nama[n]=tambah(new Vector3(...t.di))
  const sambung=(a,b,pintu)=>{const j=simpul[a].p.distanceTo(simpul[b].p);simpul[a].ke.push([b,j,pintu]);simpul[b].ke.push([a,j,pintu])}
  for(const r of ruas){
    const [a,b,antara=[],pintu]=Array.isArray(r)?r:[r.dari,r.ke,r.lewat,r.pintu]
    if(nama[a]===undefined||nama[b]===undefined)throw new Error(`Jalan memakai titik yang tidak ada: ${a} – ${b}`)
    const p=[simpul[nama[a]].p,...antara.map(q=>new Vector3(...q)),simpul[nama[b]].p]
    let kini=nama[a]
    for(let i=0;i<p.length-1;i++){
      const n=Math.max(1,Math.round(p[i].distanceTo(p[i+1])/.45))
      for(let k=1;k<=n;k++){
        const akhir=i===p.length-2&&k===n,baru=akhir?nama[b]:tambah(p[i].clone().lerp(p[i+1],k/n))
        sambung(kini,baru,pintu);kini=baru
      }
    }
  }
  const terdekat=(q,n=Infinity)=>{let b=-1,m=n;simpul.forEach((s,i)=>{const d=s.p.distanceTo(q);if(d<m){m=d;b=i}});return b}
  function lintasan(dari,ke){
    const jarak=new Map([[dari,0]]),asal=new Map(),antre=[dari]
    while(antre.length){
      antre.sort((a,b)=>jarak.get(a)-jarak.get(b))
      const s=antre.shift()
      if(s===ke)break
      for(const [t,j,pintu] of simpul[s].ke){
        if(pintu&&!terbuka(pintu))continue
        const d=jarak.get(s)+j
        if(d<(jarak.get(t)??Infinity)){jarak.set(t,d);asal.set(t,s);if(!antre.includes(t))antre.push(t)}
      }
    }
    if(!jarak.has(ke))return null
    const l=[ke]
    while(l[0]!==dari)l.unshift(asal.get(l[0]))
    return l.map(i=>simpul[i].p.clone())
  }
  return {nama,simpul,terdekat,
    /** Jalan dari posisi mana pun ke titik bernama atau ke indeks simpul. null bila terhalang. */
    cari(posisi,ke){
      const a=terdekat(posisi),b=typeof ke==='number'?ke:nama[ke]
      if(a<0||b===undefined)return null
      const l=lintasan(a,b)
      // Jangan mundur ke simpul pertama kalau sudah berada di antaranya dan simpul kedua.
      if(l&&l.length>1&&posisi.distanceTo(l[1])<l[0].distanceTo(l[1]))l.shift()
      return l
    },
    /** Simpul yang paling dekat dengan ketukan di layar. */
    ketuk(layar,x,y,maks=90){
      let b=-1,m=maks
      simpul.forEach((s,i)=>{const q=layar(s.p,{});if(q.z>1)return;const d=Math.hypot(q.x-x,q.y-y);if(d<m){m=d;b=i}})
      return b
    }}
}
