// Teka-teki Lipat: dengarkan petunjuknya, lalu pilih satu dari tiga mainan.
import {tabung} from '../../petualangan/mesin/bentuk.mjs'
import {infoMainan,mainan} from '../daftar.mjs'
import {bunyiMainan} from '../mainan.mjs'
import {acak,aman,sesi,titikJejak} from './alat.mjs'

const banyak=6
/** Enam teka-teki untuk satu sesi. Pilihannya dari rak yang berbeda supaya tidak menjebak. */
export function susunTeka(s){
  const urut=acak(48,Math.floor(s/8)+1),mulai=(s%8)*banyak
  return Array.from({length:banyak},(_,i)=>{
    const jawab=mainan[urut[(mulai+i)%48]],lain=[]
    for(const k of acak(48,s*31+i+5)){const m=mainan[k];if(m.rak!==jawab.rak&&!lain.some(x=>x.rak===m.rak))lain.push(m);if(lain.length===2)break}
    const letak=(s*5+i*7)%3,pilih=[...lain];pilih.splice(letak,0,jawab)
    return {jawab:jawab.id,pilih:pilih.map(m=>m.id)}
  })
}
export async function mainBonus(alat,L){
  const {bunyi,sound,signal,ikon}=alat,tegak=()=>innerWidth<innerHeight
  const D=await alat.dunia(L,{suasana:'sore',angkat:14,titik:()=>tegak()?[[-1.62,0,1.2],[1.62,0,1.2],[-1.5,2.4,-1.4],[1.5,2.4,-1.4]]:[[-3,0,1.2],[3,0,1.2],[-2.4,2.1,-1.6],[2.4,2.1,-1.6]],aman:aman(130,92)})
  if(!D)return
  const {M}=D
  D.kunciKamera=true
  for(const [n,x] of [['kila',-1.55],['tera',1.55]])D.tokoh[n].akar.position.set(x,0,-1.15)
  D.tokoh.lipat.akar.position.set(0,-.66,-3)
  const X=[-1.13,0,1.13],Z=[.5,.72,.5]
  X.forEach((x,i)=>D.rakit(r=>r.pasang('mainan',tabung(.55,.5,.2,{sisi:34}),{warna:['#ffb69a','#ffdc82','#a9dcc0'][i]}),{x,z:Z[i]}))
  let ke=0,soal=[],benda=[],sibuk=true
  const teka=()=>({role:'lipat',text:infoMainan[soal[ke].jawab].teka,clip:'voices/teka-'+soal[ke].jawab})
  const tombol=()=>{L.bawah.innerHTML=titikJejak(banyak,ke)+`<div class="bn-pilihan"><button data-dengar>${ikon('suara',26)} Dengar lagi</button></div>`}
  L.bawah.addEventListener('click',e=>{if(e.target.closest('[data-dengar]')&&!sibuk)L.ucap(teka(),{manual:true})},{signal})
  async function tampil(){
    sibuk=true
    for(const g of benda){D.atur(g,null);D.pergi(g).then(()=>D.hapus(g))}
    await L.tidur(420);if(signal.aborted)return
    benda=soal[ke].pilih.map((id,i)=>{const g=D.mainan(id,{warna:(ke+i)%3,besar:.88});D.tambah(g,[X[i],.2,Z[i]],{jangkau:60,ketuk:()=>pilih(i)});D.muncul(g,{tunda:i*.12});return g})
    tombol();bunyi.siapkan(...soal[ke].pilih.map(id=>bunyiMainan[id]))
    sibuk=false
    L.ucap(teka())
  }
  async function pilih(i){
    if(sibuk)return
    const id=soal[ke].pilih[i],g=benda[i]
    if(id!==soal[ke].jawab){
      M.gerak.dari(.5,(k,t)=>{g.position.x=X[i]+.09*Math.sin(t*28)*(1-t)},{ease:'rata',atas:g});sound.play('retry')
      if(await L.kata('teka-2',{simpan:false})&&!sibuk&&!signal.aborted)L.ucap(teka())
      return
    }
    sibuk=true;sound.play('right');M.percik(D.pusat(g),{jumlah:22,sebar:2,naik:2.6});D.senang('lipat');D.senang('kila')
    benda.forEach((o,j)=>j!==i&&D.pergi(o))
    D.ke(g,[0,.2,.9],.6,{tinggi:.5}).then(()=>{bunyi.main(bunyiMainan[id],{kuat:.55});g.userData.aksi()})
    await L.kata('teka-3',{simpan:false});if(signal.aborted)return
    await L.ucap({role:'kila',text:infoMainan[id].kata,clip:'voices/mainan-'+id});if(signal.aborted)return
    ke++;tombol()
    if(ke<banyak)return tampil()
    D.rayakan();sound.play('win');await L.kata('teka-4')
    if(!signal.aborted)L.usai({lagi:mulai})
  }
  async function mulai(){ke=0;soal=susunTeka(sesi('teka'));tombol();for(const g of benda)D.hapus(g);benda=[];await L.kata('teka-1');if(!signal.aborted)await tampil()}
  await D.mulai()
  if(signal.aborted)return
  if(L.kanvas.bonus)L.kanvas.bonus.game={get ke(){return ke},jawab(){if(sibuk)return false;pilih(soal[ke].pilih.indexOf(soal[ke].jawab));return true},salah(){if(!sibuk)pilih((soal[ke].pilih.indexOf(soal[ke].jawab)+1)%3)}}
  mulai()
}
