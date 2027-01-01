// Penghubung antara halaman kegiatan dan panggung 3D. Selama panggung belum siap, atau bila WebGL tidak tersedia,
// halaman tetap bisa dimainkan dengan tombol dan gambar SVG yang sudah ada.
import {akarMeja,muatkan,tunggu} from '../muat.mjs'
let tersedia
function bisaTiga(){
  if(tersedia!==undefined)return tersedia
  try{
    const g=document.createElement('canvas').getContext('webgl2')
    g?.getExtension('WEBGL_lose_context')?.loseContext()
    tersedia=!!g
  }catch{tersedia=false}
  return tersedia
}

/** layar(root,ctx,{pelajaran,malam,muat}) -> {aktif,tampil(susun,opsi),tunjuk,rayakan,buang} */
export function layar(root,ctx,{pelajaran,malam,muat}){
  const main=root.parentNode,takarir=main.querySelector('[data-caption]'),lewati=main.querySelector('[data-skip]')
  const tombol=aksi=>root.querySelector(`[data-lab="${aksi}"],[data-th="${aksi}"]`)
  let P=null,alat=null,kini=null,mati=false,sinyal=null,ro,mo
  const L={aktif:bisaTiga(),
    /** susun(alat) mengembalikan isi meja. Janji selesai saat hasil percobaannya tampak. */
    tampil(susun,opsi){
      kini={susun,opsi}
      return P?P.atur(susun(alat),opsi):Promise.resolve()
    },
    tunjuk(aksi){sinyal=aksi;P?.tunjuk(aksi)},
    rayakan(){P?.rayakan()},
    buang(){
      mati=true;ro?.disconnect();mo?.disconnect()
      P?.buang();P=null
      kanvas?.remove();bilah?.remove();root.classList.remove('tiga')
    }}
  let kanvas,bilah
  if(!L.aktif)return L
  // Kembali ke gambar datar bila panggung gagal dibuat atau konteks grafisnya hilang di tengah kegiatan.
  const datar=e=>{
    if(mati)return
    if(e)console.warn('Panggung 3D tidak tersedia',e)
    L.buang();L.aktif=false;L.tampil=()=>Promise.resolve();L.tunjuk=()=>{}
  }
  kanvas=document.createElement('canvas')
  kanvas.className='jl-tiga';kanvas.setAttribute('aria-hidden','true')
  root.before(kanvas)
  // Tombolnya sudah bisa dipakai selagi mejanya diunduh. Bilah yang tadi melanjutkan di tempat meja itu.
  muatkan(akarMeja(pelajaran))
  kanvas.insertAdjacentHTML('afterend',tunggu('Menyiapkan mejanya…','jl-tunggu'))
  bilah=kanvas.nextElementSibling
  root.classList.add('tiga')
  ;(async()=>{
    const [{panggung},benda]=await Promise.all([import('./panggung.mjs'),muat(),document.fonts?.load?.('900 40px Nunito').catch(()=>{})])
    if(mati)return
    alat=benda
    P=panggung(kanvas,{pelajaran,malam,polos:main.dataset.faces==='off',hilang:()=>datar(),
      ketuk:aksi=>tombol(aksi)?.click(),
      // Benda yang diletakkan menekan tombolnya sendiri, jadi aturan, suara dan simpanannya sama dengan ketukan.
      async seret(semua){
        if(lewati&&!lewati.hidden){lewati.click();await new Promise(r=>setTimeout(r))}
        for(const aksi of semua)tombol(aksi)?.click()
      }})
    ro=new ResizeObserver(()=>P?.ukur());ro.observe(kanvas)
    P.ukur()
    if(kini)P.atur(kini.susun(alat),{...kini.opsi,ulang:null,langsung:true})
    P.tunjuk(sinyal)
    const pantau=()=>{P?.aturPolos(main.dataset.faces==='off');P?.bicara(lewati&&!lewati.hidden?takarir?.querySelector('b')?.textContent.toLowerCase():'')}
    mo=new MutationObserver(pantau)
    mo.observe(main,{attributes:true,attributeFilter:['data-faces']})
    if(takarir)mo.observe(takarir.parentNode,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden']})
    await P.mulai()
    if(!mati){bilah.remove();kanvas.dataset.siap=''}
  })().catch(datar)
  return L
}
