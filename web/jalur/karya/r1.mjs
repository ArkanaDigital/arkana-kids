// Kota Balok Ajaib: gedung dari bangun ruang, pagar berpola, lalu piktogram dari isi kota.
import {kotak,tabung} from '../../petualangan/mesin/bentuk.mjs'
import {acak} from '../../bonus/game/alat.mjs'
import {buatBangun,buatGedung,putih,ukuranGedung} from './alat.mjs'
import {soal} from '../karya-soal-ruang.mjs'

const {abs}=Math,bangunan=soal.R1.bangunan
export const panggung=({tegak})=>({angkat:tegak?22:18,titik:tegak?[[-1.35,0,1.9],[1.35,0,1.9],[-1.4,2.1,-.7],[1.4,2.1,-.7]]:[[-2.6,0,1.9],[2.6,0,1.9],[-2.5,2.1,-.7],[2.5,2.1,-.7]]})
const kaca={kaca:[.34,.75],kasar:.2}

export const babak=P=>[async s=>{
  const {D,tegak}=P,z0=-.55,bagian=bangunan[s.bangun]
  P.sekali(()=>{
    D.tokoh.kila.akar.position.set(tegak?-1.35:-2.1,0,-1.05);D.tokoh.tera.akar.position.set(tegak?1.35:2.1,0,-1.05)
    P.rakit(r=>r.pasang('batu',tabung(1.12,1.05,.09,{sisi:44}),{warna:'#cfc6b4'}).pasang('mainan',tabung(1.02,1.02,.03,{sisi:44}),{y:.08,warna:'#fff1d0'}),{z:z0},{tetap:true})
  })
  const alas=.11,tujuan=bagian.map(([jenis,x,y],i)=>({jenis,i,x,y,di:[x,alas+y+ukuranGedung[jenis][1]/2,z0],bayang:P.rakit(r=>buatGedung(r,jenis,'#ffffff','kaca',{bahan:kaca}),{x,y:alas+y,z:z0})}))
  // Bagian yang ditumpangi: yang puncaknya setinggi alas bagian ini dan letaknya beririsan.
  const penyangga=t=>tujuan.filter(b=>abs(b.y+ukuranGedung[b.jenis][1]-t.y)<.01&&abs(b.x-t.x)<(ukuranGedung[b.jenis][0]+ukuranGedung[t.jenis][0])/2)
  const jenis=[...bagian.map(b=>b[0]),...s.lebih],urut=acak(jenis.length,P.semuaKe+3),n=jenis.length,kolom=tegak?Math.min(3,n):n
  const barang=urut.map((k,i)=>{
    const b=Math.floor(i/kolom),isi=Math.min(kolom,n-b*kolom),x=((i%kolom)-(isi-1)/2)*(tegak?.88:.8),z=(tegak?.72:.8)+b*.86
    const g=P.rakit(r=>buatGedung(r,jenis[k]),{x,z,s:jenis[k]==='balok'?.56:.8});g.userData.besar=g.scale.x;D.muncul(g,{tunda:i*.06});return {g,jenis:jenis[k]}})
  P.kata(P.pembuka,s.kata)
  await P.seret({barang,tujuan,cukup:bagian.length,bidang:'layar',cocok:(b,t)=>b.jenis!==t.jenis?'bedabentuk':penyangga(t).every(p=>p.isi)?true:'bawah',
    async taruh(b,t){
      const s0=b.g.scale.x
      P.M.gerak.dari(.3,k=>b.g.scale.setScalar(s0+(1-s0)*k),{atas:b.g,saat:'ukuran'})
      await D.ke(b.g,[t.x,alas+t.y,z0],.42,{tinggi:.35});t.bayang.visible=false;P.bunyi.main('balok',{kuat:.55,laju:1+t.i*.07})
    }})
  if(P.mati)return
  for(const b of barang)if(!b.selesai)D.pergi(b.g)
  P.hore([0,1.9,z0]);await P.cerita(s.umpan)
},async s=>{
  const {D,tegak}=P,n=s.pola.length,U=tegak?.46:.72,S=tegak?.8:1.1,z0=-.2,X=i=>(i-(n-1)/2)*U,awal=n-s.kosong
  P.sekali(()=>{
    D.tokoh.kila.akar.position.set(tegak?-.8:-1.6,0,-1.15);D.tokoh.tera.akar.position.set(tegak?.8:1.6,0,-1.15)
    P.bingkai(tegak?[[-1.42,0,.4],[1.42,0,.4],[-1.1,1.3,-1.1],[1.1,1.3,-1.1],[0,0,1.9]]:[[-2.5,0,1.5],[2.5,0,1.5],[-2.3,1.3,-1.1],[2.3,1.3,-1.1]],{angkat:tegak?32:26})
    P.rakit(r=>r.pasang('kayu',kotak(n*U+.2,.1,.62,{r:.03})).pasang('mainan',kotak(n*U+.1,.02,.5,{r:0}),{y:.1,warna:'#fff6e4'}),{z:z0},{tetap:true})
  })
  for(let i=0;i<awal;i++)D.muncul(P.rakit(r=>buatBangun(r,s.pola[i]),{x:X(i),y:.12,z:z0,s:S}),{tunda:i*.12})
  const tujuan=s.pola.slice(awal).map((jenis,k)=>({jenis,k,di:[X(awal+k),.35,z0],bayang:P.rakit(r=>r.pasang('mainan',kotak(.36,.02,.36,{r:.01}),{warna:'#f3b83a'}),{x:X(awal+k),y:.122,z:z0,s:S})}))
  const isi=[...s.pola.slice(awal),...s.lebih],barang=acak(isi.length,P.semuaKe+1).map((k,i)=>{const g=P.rakit(r=>buatBangun(r,isi[k]),{x:(i-(isi.length-1)/2)*(tegak?.72:.95),z:1.2,s:tegak?1:1.15});D.muncul(g,{tunda:.5+i*.08});return {g,jenis:isi[k]}})
  P.kata(P.pembuka,s.kata)
  await P.seret({barang,tujuan,cukup:tujuan.length,cocok:(b,t)=>b.jenis===t.jenis?true:'bedapola',async taruh(b,t){t.bayang.visible=false;const s0=b.g.scale.x;P.M.gerak.dari(.3,k=>b.g.scale.setScalar(s0+(S-s0)*k),{atas:b.g,saat:'ukuran'});await D.ke(b.g,[X(awal+t.k),.12,z0],.4,{tinggi:.35});P.bunyi.main('balok',{kuat:.5})}})
  if(P.mati)return
  P.hore([0,.8,z0]);await P.jeda(1100)
},async s=>{
  const {D,tegak}=P,kota=P.isi.babak[2].soal[0].kota,nama=Object.keys(kota),z0=-1,lebar=tegak?2.3:3,X=j=>-lebar/2+.78+j*(lebar-.95)/3.4,Y=i=>1.72-i*.43
  const papan=P.sekali(mulai=>{
    D.tokoh.kila.akar.position.set(tegak?-1.45:-2.2,0,-.9);D.tokoh.tera.akar.position.set(tegak?1.45:2.2,0,-.9)
    P.bingkai(tegak?[[-1.5,0,.5],[1.5,0,.5],[-1.3,2.1,-1],[1.3,2.1,-1],[0,0,2.2]]:[[-2.6,0,1.9],[2.6,0,1.9],[-2.4,2.1,-1],[2.4,2.1,-1]],{angkat:tegak?26:20})
    P.rakit(r=>{r.pasang('kayu',kotak(lebar+.16,1.98,.08,{r:.04,ruas:2}),{y:.1}).pasang('mainan',kotak(lebar,1.84,.03,{r:.02}),{y:.17,z:.05,...putih})
      for(let i=1;i<4;i++)r.pasang('mainan',kotak(lebar-.1,.014,.01,{r:0}),{y:Y(i)+.215,z:.072,warna:'#cfdcd2'})
      r.pasang('mainan',kotak(.014,1.7,.01,{r:0}),{x:-lebar/2+.5,y:.22,z:.072,warna:'#2f4152'})
      nama.forEach((n,i)=>r.di({x:-lebar/2+.26,y:Y(i)-.13,z:.1,s:.56},q=>buatBangun(q,n)))},{z:z0},{tetap:true})
    const jumlah=Object.fromEntries(nama.map(n=>[n,0])),tempel=(n,j)=>{const i=nama.indexOf(n);return P.rakit(r=>buatBangun(r,n),{x:X(j),y:Y(i)-.13,z:z0+.1,s:.56},{tetap:true})}
    if(mulai)for(const n of nama)for(let j=0;j<kota[n];j++)tempel(n,j)
    return {tempel,jumlah}
  })
  P.kata(P.pembuka,s.kata)
  if(s.kota){
    const isi=nama.flatMap(n=>Array(kota[n]).fill(n)),L=tegak?[[-1.15,.1],[-.38,.15],[.38,.1],[1.15,.15],[-.8,.85],[0,.9],[.8,.85],[-1.1,1.6],[0,1.65],[1.1,1.6]]:[[-2.2,.2],[-1.35,.3],[-.45,.2],[.45,.3],[1.35,.2],[2.2,.3],[-1.7,1.15],[-.6,1.1],[.6,1.15],[1.7,1.1]]
    const urut=acak(isi.length,5),sasaran=isi.map((n,i)=>{const [x,z]=L[urut[i]],g=P.rakit(r=>buatBangun(r,n),{x,z,s:1.05});D.muncul(g,{tunda:i*.05});return {g,n}})
    await P.ketuk({sasaran,async kena(b){
      const i=nama.indexOf(b.n),j=papan.jumlah[b.n]++,s0=b.g.scale.x;P.bunyi.main('plup',{kuat:.4,laju:1+j*.08})
      P.M.gerak.dari(.5,k=>b.g.scale.setScalar(s0+(.56-s0)*k),{atas:b.g,saat:'ukuran'})
      await D.ke(b.g,[X(j),Y(i)-.13,z0+.1],.5,{tinggi:.5})
      papan.tempel(b.n,j);b.g.visible=false
    }})
    if(P.mati)return
    P.hore([0,1.8,z0]);await P.jeda(800);return
  }
  await P.pilih({opsi:s.opsi.map(teks=>({teks})),benar:s.opsi.indexOf(s.jawab),salah:'salahhitung'})
  if(!P.mati)await P.cerita(s.umpan)
}]
