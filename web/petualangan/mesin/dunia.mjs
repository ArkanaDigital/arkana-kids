// Mesin lengkap siap pakai: inti ditambah kamera, sentuhan, angka, benda dan percikan.
import {buatMesin,pilihMutu} from './inti.mjs'
import {buatKamera} from './kamera.mjs'
import {buatSentuh} from './sentuh.mjs'
import {buatAngka} from './angka.mjs'
import {buatBenda} from './benda.mjs'
import {buatPercik} from './percik.mjs'

export function buatDunia(canvas,{lapisan,mutu=pilihMutu(),uji=null,diam=false,hilang}={}){
  const M=buatMesin(canvas,{mutu,uji,diam,hilang})
  M.lapisan=lapisan||document.createElement('div')
  M.kam=buatKamera(M)
  M.angka=buatAngka(M)
  M.benda=buatBenda(M)
  M.sentuh=buatSentuh(M,M.lapisan)
  M.percik=buatPercik(M)
  M.simpanBuang(()=>M.benda.buang())
  /** Panggil sekali sesudah dunia diam terpasang: menghitung teduh, garis air, dan warna akhir. */
  M.siapkan=(D={})=>{
    M.adegan.updateMatrixWorld()
    const mesh=[]
    M.adegan.traverse(x=>{if(x.isMesh&&x.geometry.attributes?.ao&&!x.userData.tanpaTeduh)mesh.push(x)})
    if(mesh.length)M.teduhkan(mesh,D.teduh)
    M.air?.petakan()
    M.pasca.warna(D.rona||'senja',D.pasca)
  }
  return M
}
