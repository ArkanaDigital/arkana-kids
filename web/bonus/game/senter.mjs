// Cari dengan Senter: halaman gelap, lima mainan tertinggal. Geser cahayanya, lalu ketuk mainan yang ketemu.
import {kataMainan} from '../bahasa.mjs'
import {acak,aman,sesi,titikJejak} from './alat.mjs'

const kumpulan=['bola','mobil','gasing','yoyo','balok','cincin','kitiran','teko','roket','perahu','kejutan','lentera','kereta','truk','pesawat','eskrim']
const letak=[[-2.3,-.55],[2.35,-.5],[-2.5,1.5],[2.45,1.7],[-.2,-.6],[-1.2,2.9],[1.35,2.8],[.9,1],[-.9,.9]],{hypot,max,min}=Math
export async function mainBonus(alat,L){
  const {bunyi,sound,signal}=alat,tegak=()=>innerWidth<innerHeight
  const D=await alat.dunia(L,{suasana:'malam',angkat:tegak()?40:30,titik:()=>tegak()?[[-2.5,0,3.5],[2.5,0,3.5],[-2.8,.9,-1.1],[2.8,.9,-1.1]]:[[-3.1,0,3.4],[3.1,0,3.4],[-3.3,1.3,-1.3],[3.3,1.3,-1.3]],aman:aman(118,40)})
  if(!D)return
  const {M}=D
  D.kunciKamera=true
  const gelap=document.createElement('div');gelap.className='bn-gelap';L.kanvas.after(gelap)
  const kotak=D.mainan('kotak',{besar:1.05});D.tambah(kotak,[0,0,2.15])
  let x=.5,y=.45,tx=.5,ty=.45,benda=[],dapat=0,main=false,lamaDiam=0,bicaraBayang=false
  const jari=()=>max(74,min(innerWidth,innerHeight)*.2)
  const lukis=()=>{gelap.style.background=`radial-gradient(circle ${jari()*1.35}px at ${x*100}% ${y*100}%,#fff3c800 0,#fff3c812 48%,#04081f99 74%,#04081fcc 100%)`}
  const arah=e=>{const r=L.kanvas.getBoundingClientRect();tx=(e.clientX-r.left)/r.width;ty=(e.clientY-r.top)/r.height}
  const diLampu=(o,k=1)=>{const r=L.kanvas.getBoundingClientRect(),[a,b]=D.diLayar(D.pusat(o.g),r);return hypot(a-r.left-x*r.width,b-r.top-y*r.height)<jari()*k}
  const jejak=()=>{L.bawah.innerHTML=titikJejak(5,dapat)}
  let mula=null
  D.usap={mulai(e){if(!main)return false;arah(e);mula=[e.clientX,e.clientY];return true},gerak(e){arah(e)},lepas(e){
    if(hypot(e.clientX-mula[0],e.clientY-mula[1])>14)return
    const r=L.kanvas.getBoundingClientRect(),o=benda.filter(o=>!o.simpan).map(o=>{const [a,b]=D.diLayar(D.pusat(o.g),r);return {o,d:hypot(a-e.clientX,b-e.clientY)}}).sort((a,b)=>a.d-b.d)[0]
    if(o&&o.d<58&&(o.o.terang||diLampu(o.o,1.3)))simpan(o.o)
  }}
  const lepas=M.tiap((dt,w)=>{
    x+=(tx-x)*min(1,dt*9);y+=(ty-y)*min(1,dt*9);lukis()
    if(!main)return
    lamaDiam+=dt
    for(const o of benda){
      if(o.simpan)continue
      const ya=diLampu(o,.72)
      if(ya){o.lama+=dt;o.g.rotation.y=o.r+.14*Math.sin(w*9)*min(1,o.lama*2)}
      if(ya&&!o.terang&&o.lama>.35){o.terang=true;lamaDiam=0;sound.play('take');if(!o.cincin)o.cincin=D.pendar(o.g.position.x,.035,o.g.position.z,.8,{pola:'cincin',kuat:1.5});if(!dapat)L.kata('sen-2')}
    }
    if(lamaDiam>14&&!bicaraBayang&&main){bicaraBayang=true;lamaDiam=0;const o=benda.find(o=>!o.simpan);if(o)o.g.userData.aksi();L.kata('sen-3')}
  })
  async function simpan(o){
    if(o.simpan||!main)return
    o.simpan=true;o.cincin?.();lamaDiam=0;bicaraBayang=false;dapat++
    bunyi.main('plup',{kuat:.6});M.percik(D.pusat(o.g),{jumlah:14,sebar:1.6,naik:2.2});jejak()
    L.ucap(kataMainan(o.id),{simpan:false})
    const s=o.g.scale.x
    M.gerak.dari(.8,k=>o.g.scale.setScalar(s*(1-.5*k)),{atas:o.g,saat:'ukuran'})
    await D.ke(o.g,[(dapat-3)*.13,.12+.05*(dapat%2),2.15],.8,{tinggi:1.5});bunyi.main('taruh',{kuat:.5})
    // Dua mainan bisa tersimpan hampir bersamaan. Penutupnya cukup sekali.
    if(dapat<5||!main||signal.aborted)return
    main=false;await L.tidur(900);if(signal.aborted)return
    gelap.classList.add('terang');D.rayakan();sound.play('win');await L.kata('sen-4')
    if(!signal.aborted)L.usai({lagi:mulai})
  }
  async function mulai(){
    const s=sesi('senter'),pilih=acak(kumpulan.length,s+2).slice(0,5),tempat=acak(letak.length,s+9).slice(0,5)
    for(const o of benda){o.cincin?.();D.hapus(o.g)}
    gelap.classList.remove('terang');dapat=0;jejak();x=tx=.5;y=ty=tegak()?.72:.6
    benda=pilih.map((k,i)=>{const id=kumpulan[k],g=D.mainan(id,{warna:i%3,besar:.95}),[a,b]=letak[tempat[i]],r=(i-2)*.35;g.rotation.y=r;D.tambah(g,[a,0,b]);return {id,g,r,lama:0,terang:false,simpan:false}})
    main=true;lamaDiam=0
    await L.kata('sen-1')
  }
  lukis()
  await D.mulai()
  if(signal.aborted)return
  bunyi.siapkan('plup','taruh')
  if(L.kanvas.bonus)L.kanvas.bonus.game={get dapat(){return dapat},get benda(){return benda},jawab(){const o=benda.find(o=>!o.simpan);if(!o||!main)return false;simpan(o);return true}}
  mulai()
  return lepas
}
