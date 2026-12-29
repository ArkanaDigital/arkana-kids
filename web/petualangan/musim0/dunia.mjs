// Musim 0 · Langit Kota Balok. Satu teluk dengan beberapa kawasan. Kawasan episode yang sedang dimainkan
// dibangun rinci, sisanya terlihat dari jauh dan berubah sesudah episodenya selesai.
import {perakit,pulau} from '../mesin/bentuk.mjs'
import * as p from '../mesin/perabot.mjs'

/** Langit senja yang bergeser ke malam lalu fajar sepanjang musim. */
export function langitTeluk(M,ubah={}){
  return M.aturLangit({zenit:'#122257',tengah:'#4a86c0',ufuk:'#ffcf9e',bawah:'#2a7280',lebarUfuk:.13,nebula:['#a06be0','#45b9cc'],awan:.7,
    matahari:{putar:-62,angkat:30,warna:'#ffdcb0',kuat:4.6},cahayaLangit:1.45,
    planet:[{putar:44,angkat:12,jari:52,jenis:'gas',warna:['#d79a7a','#f8e2c0','#a06f6d'],cincin:{dalam:1.32,luar:2.15,warna:'#f4dfc2',miring:.3,guling:.22},bulan:[{jari:5,orbit:2.5,fase:2.6,warna:'#dfe6f2'}]}],
    kabut:{jauh:.0068,rendah:.012,surut:.5,mulai:14,warna:'#f3c9a4',cahaya:'#ffe6c2'},...ubah})
}

/**
 * Bangunan musim ini di kejauhan. `tanpa` (nama atau daftar nama) menyembunyikan kawasan yang sedang dimainkan
 * dari dekat. `letak` menimpa tempatnya, karena tiap episode memandang teluk dari sisi yang lain.
 * `bayang:false` bila semuanya di luar jangkauan bayangan.
 */
export function kejauhan(M,{selesai,tanpa='',letak:ubah={},bayang=true}){
  const S=perakit(M,{ao:false}),I=[pulau(5,{biji:21,tinggi:()=>.8,dalam:4}),pulau(3,{biji:31,tinggi:()=>.6,dalam:4})],sembunyi=[].concat(tanpa)
  const letak={mercusuar:[27,-20,1.6],bukit:[8,-34,2.3],stasiun:[-14,-34,2],harta:[41,-4,1.5],...ubah}
  for(const [i,[n,[x,z,s=1.6]]] of Object.entries(letak).entries())if(!sembunyi.includes(n))S.di({x,z,s},r=>{
    r.pasang('rumput',I[i%2].atas);r.pasang('batuKarang',I[i%2].tebing)
    if(n==='bukit')for(let k=0;k<4;k++)r.pasang('kain',p.tendaKecil(),{x:-1.5+k*1.05,z:(k%2)*.7-.3,y:.7,ry:k,s:.8+.1*k,warna:['#f0c26a','#e08a5a','#6fb0b5','#f3e4c2'][k]})
    if(n==='stasiun')p.rumah(r,{y:.7,l:2.4,t:1.1,d:1,atap:'pelana',warna:'#d9774a',dinding:'cat',nyala:selesai('E02')})
    if(n==='kota')for(const [x,z,l,t,atap,warna] of [[-2.2,.2,1.5,1.5,'kubah'],[-.2,-.8,1.3,1.9,'pelana','#d9774a'],[1.6,.4,1.6,1.2,'kubah'],[.6,1.4,1.1,.9,'pelana','#4b93a3']])p.rumah(r,{x,z,y:.6,l,t,d:1.1,atap,...(warna?{dinding:'cat',warna}:{}),nyala:selesai('E01')})
    if(n!=='mercusuar')p.pohon(r,{x:1.3,z:-.8,y:.6,s:1.2,biji:i,jenis:i%2?'cemara':'bundar'})
  })
  if(!sembunyi.includes('mercusuar')){const [x,z]=letak.mercusuar;p.mercusuar(S,{x,z,y:1,tinggi:7,r:1.15,nyala:selesai('E06')})}
  S.jadi(M.adegan,{nama:'kejauhan',bayang})
}

export default async function bangun(M,ctx){
  const nomor=ctx.episode.slice(1)
  const kawasan=await import(`./dunia/e${nomor}.mjs`)
  return kawasan.default(M,ctx)
}
