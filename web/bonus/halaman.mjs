// Halaman bermain: kado dibuka di sini, mainannya ditata di rumput, digeser, dan bergerak saat disentuh.
import {Plane,Vector3} from '../petualangan/mesin/tiga.mjs'
import {infoMainan,mainan,rakMainan,urutMainan} from './daftar.mjs'
import {fakta} from './fakta.mjs'
import {bunyiMainan} from './mainan.mjs'
import {inggrisKah} from './bahasa.mjs'
import {diHalaman} from './dunia.mjs'
import {muatHalaman} from './hadiah.mjs'

const besar=1,{hypot}=Math
/** Daerah untuk menata: cukup sempit supaya semua mainan tetap terlihat di ponsel tegak. */
const batasi=q=>{q.x=Math.max(-2.4,Math.min(2.4,q.x));q.z=Math.max(-.85,Math.min(3.35,q.z));return q}
const tempat=[[0,1.1],[-1.5,1.4],[1.5,1.4],[0,2.55],[-1.55,2.75],[1.55,2.75],[-2.4,.3],[2.4,.3],[-2.4,1.8],[2.4,1.8],[-.75,-.1],[.85,-.1],[-2.4,3.2],[2.4,3.2]]

export async function halaman(alat){
  const {hadiah,bunyi,sound,ikon,potret,signal,escapeText,toast,openLesson}=alat
  const L=alat.rangka({judul:'Halaman',pulang:'#/',labelPulang:'belajar',mode:'halaman'})
  const tegak=()=>innerWidth<innerHeight
  const D=await alat.dunia(L,{suasana:hadiah.malam?'malam':'pagi',angkat:tegak()?43:33,longgar:1.01,
    titik:()=>tegak()?[[-2.6,0,3.7],[2.6,0,3.7],[-3,.8,-1.1],[3,.8,-1.1]]:[[-3.3,0,3.5],[3.3,0,3.5],[-3.5,1.2,-1.4],[3.5,1.2,-1.4]],
    aman:(l,t)=>({atas:t<430?54:104,bawah:L.bawah.offsetHeight+6})})
  if(!D)return
  const {M}=D,terpasang=new Map(),dikenal=new Set(),bangun=()=>M.bangun(3)
  let kado=null,sibuk=false

  // Tajuk: pintu, siang-malam, album, semua bergerak.
  L.alat.innerHTML=`<button data-semua aria-label="Gerakkan semua mainan">${ikon('main')}</button><button data-malam aria-label="${hadiah.malam?'Ganti jadi pagi':'Ganti jadi malam'}">${ikon(hadiah.malam?'matahari':'bulan')}</button>
    <button data-album aria-label="Album koleksi">${ikon('kotak')}</button><a href="#/pintu" class="bn-kepintu" aria-label="Pintu bonus">${ikon('pintu')}<b class="lencana" hidden></b></a>`
  const lencana=()=>{const b=L.q('.lencana'),n=hadiah.kunci;b.hidden=!n;b.textContent=n;b.parentElement.setAttribute('aria-label',n?`Pintu bonus, ${n} kunci`:'Pintu bonus')}

  const simpan=()=>hadiah.tata([...terpasang].map(([id,g])=>({id,x:g.position.x,z:g.position.z})))
  const longgar=(id,x,z)=>[...terpasang].every(([k,g])=>k===id||hypot(g.position.x-x,g.position.z-z)>1.1)
  const lowong=()=>tempat.find(([x,z])=>longgar('',x,z)&&(!kado||hypot(x,z-1.1)>1))||[Math.random()*4-2,Math.random()*3]
  const warna=id=>Math.max(0,hadiah.punya(urutMainan.indexOf(id))-1)

  function taruh(id,x,z,{muncul=true}={}){
    const g=D.mainan(id,{warna:warna(id),besar})
    g.rotation.y=-x*.07
    D.tambah(g,[x,0,z],{jangkau:44,ketuk:()=>sentuh(id),tarik:{batas:batasi,
      mulai(){sound.play('take');L.el.dataset.geser='ya'},
      lepas(p,{turun,e}){
        delete L.el.dataset.geser
        if(e.clientY>L.bawah.getBoundingClientRect().top)return masukLaci(id)
        // Geser sedikit bila mendarat di atas mainan lain.
        for(let i=0;i<14&&!longgar(id,p.x,p.z);i++){
          const [k]=[...terpasang.values()].filter(o=>o!==g).sort((a,b)=>a.position.distanceTo(p)-b.position.distanceTo(p)),dx=p.x-k.position.x||.2,dz=p.z-k.position.z||.1,d=hypot(dx,dz)
          p.x+=dx/d*.24;p.z+=dz/d*.24;batasi(p)
        }
        turun().then(()=>{sound.play('place');simpan()})
      }}})
    terpasang.set(id,g)
    if(muncul)D.muncul(g)
    return g
  }
  function masukLaci(id){
    const g=terpasang.get(id)
    if(!g)return
    terpasang.delete(id);D.atur(g,null);simpan();laci();sound.play('take')
    D.pergi(g).then(()=>D.hapus(g))
  }
  const baris=(id,jenis)=>({role:/en/.test(jenis)?'guru':jenis==='fakta'?'tera':'kila',clip:`voices/${jenis}-${id}`,
    text:jenis==='mainan'?infoMainan[id].kata:jenis==='mainan-en'?infoMainan[id].en+'. '+infoMainan[id].kalimat:jenis==='fakta'?fakta[id][0]:fakta[id][1]})
  function gerakkan(id,kuat=.75){
    const g=terpasang.get(id)
    if(!g)return
    bangun();bunyi.main(bunyiMainan[id],{kuat});return g.userData.aksi()
  }
  async function sentuh(id){
    gerakkan(id,.55)
    kartu(id)
    if(!dikenal.has(id)){dikenal.add(id);await L.tidur(260);L.ucap(()=>baris(id,inggrisKah()?'mainan-en':'mainan'))}
  }

  // Kartu mainan yang baru disentuh.
  function kartu(id,{baru=false}={}){
    const i=infoMainan[id]
    L.bawah.innerHTML=`<div class="bn-kartu">${potret(id)}<div><h2>${escapeText(i.nama)}</h2><p lang="en">${escapeText(i.en)}</p></div>
      <div class="bn-aksi"><button data-dengar>${ikon('suara')} Indonesia</button><button data-en lang="en">${ikon('suara')} English</button>
      <button data-fakta>${ikon('lampu')} ${inggrisKah()?'Did you know?':'Tahukah kamu?'}</button><button data-tutup aria-label="${baru&&hadiah.siap?'Buka kado berikutnya':'Kembali ke laci'}">${baru&&hadiah.siap?ikon('kado')+' Kado lagi':ikon('kotak')+' Laci'}</button></div></div>`
    let bahasa=inggrisKah()?'fakta-en':'fakta'
    L.bawah.onclick=e=>{
      const b=e.target.closest('button')
      if(!b)return
      if(b.matches('[data-dengar]')){gerakkan(id,.3);L.ucap(baris(id,'mainan'),{manual:true})}
      else if(b.matches('[data-en]')){gerakkan(id,.3);L.ucap(baris(id,'mainan-en'),{manual:true})}
      else if(b.matches('[data-fakta]')){L.ucap(baris(id,bahasa),{manual:true});bahasa=bahasa==='fakta'?'fakta-en':'fakta';b.innerHTML=ikon('lampu')+(bahasa==='fakta'?' Tahukah kamu?':' Did you know?')}
      else{L.diam();L.sembunyi();laci();siapkanKado()}
    }
    D.ukur()
  }

  // Laci koleksi: ketuk untuk menaruh, atau geser ke rumput.
  function laci(){
    const ada=urutMainan.filter((id,i)=>hadiah.punya(i)&&!terpasang.has(id))
    L.bawah.innerHTML=`<div class="bn-laci" aria-label="Laci mainan">${ada.map(id=>`<button data-ambil="${id}" aria-label="Taruh ${escapeText(infoMainan[id].nama)}">${potret(id)}</button>`).join('')||
      `<p>${terpasang.size?'Semua mainanmu sedang di halaman.':kado?'Tarik pita kadonya, yuk!':'Laci masih kosong. Selesaikan satu kegiatan untuk mendapat kado.'}</p>`}</div>`
    L.bawah.onclick=e=>{const b=e.target.closest('[data-ambil]');if(b&&!b.dataset.geser)ambil(b.dataset.ambil)}
    D.ukur()
  }
  function ambil(id,titik){
    if(terpasang.size>=muatHalaman){L.kata('halaman-penuh');return}
    const [x,z]=titik||lowong()
    taruh(id,x,z);sound.play('place');simpan();laci()
  }
  // Menggeser gambar dari laci ke rumput.
  let bawa=null
  const tanah=new Plane(new Vector3(0,1,0),0)
  L.bawah.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-ambil]');if(b)bawa={b,id:b.dataset.ambil,x:e.clientX,y:e.clientY,p:e.pointerId}},{signal})
  addEventListener('pointermove',e=>{
    if(!bawa||e.pointerId!==bawa.p)return
    if(!bawa.salin){
      if(bawa.y-e.clientY<16||Math.abs(e.clientX-bawa.x)>(bawa.y-e.clientY)*1.6)return
      bawa.salin=bawa.b.querySelector('img').cloneNode();bawa.salin.className='bn-melayang';bawa.b.dataset.geser='ya';L.el.append(bawa.salin);sound.play('take')
    }
    bawa.salin.style.translate=`${e.clientX}px ${e.clientY}px`
  },{signal})
  const lepas=e=>{
    if(!bawa||e.pointerId!==bawa.p)return
    const {salin,id,b}=bawa;bawa=null
    if(!salin)return
    salin.remove();setTimeout(()=>delete b.dataset.geser)
    if(e.type==='pointercancel'||e.clientY>L.bawah.getBoundingClientRect().top)return
    const q=D.bidik(e).intersectPlane(tanah,new Vector3())
    if(q){batasi(q);ambil(id,longgar(id,q.x,q.z)?[q.x,q.z]:undefined)}
  }
  addEventListener('pointerup',lepas,{signal});addEventListener('pointercancel',lepas,{signal})

  // Kado mendarat di tengah. Pita ditarik ke atas atau diketuk.
  async function siapkanKado(){
    if(kado||!hadiah.siap)return
    kado=D.mainan('kado',{warna:hadiah.dibuka%3,besar:1.5})
    // Beri ruang di tengah halaman.
    for(const [id,g] of [...terpasang])if(hypot(g.position.x,g.position.z-1.1)<1.1){terpasang.delete(id);const [x,z]=lowong();terpasang.set(id,g);D.ke(g,[x,0,z],.5,{tinggi:.4}).then(simpan)}
    const tutup=kado.userData.tutup,y0=tutup.position.y
    let naik=0
    D.tambah(kado,[0,3.4,1.1],{jangkau:60,ketuk:()=>bukaKado(),tarik:{bidang:'layar',polos:true,
      gerak(p){naik=Math.max(0,Math.min(1,(p.y-kado.position.y)/.7));tutup.position.y=y0+naik*.3;tutup.rotation.z=-naik*.35},
      lepas(){if(naik>.35)bukaKado();else M.gerak.dari(.25,k=>{tutup.position.y=y0+naik*.3*(1-k);tutup.rotation.z=-naik*.35*(1-k)},{atas:tutup})}}})
    if(L.bawah.querySelector('.bn-laci p'))laci()
    await D.ke(kado,[0,0,1.1],.9,{ease:'pantul'})
    sound.play('place');M.percik(new Vector3(0,.1,1.1),{jumlah:10,sebar:1.4,naik:1.2})
    if(!signal.aborted&&kado&&!sibuk)L.kata(hadiah.dibuka?'kado-tarik':'halaman-sapa').then(ya=>{if(ya&&kado&&!sibuk&&hadiah.dibuka===0)L.kata('kado-tarik')})
  }
  async function bukaKado(){
    if(sibuk||!kado)return
    const isi=hadiah.buka()
    if(!isi)return
    sibuk=true;L.sembunyi();L.diam();bangun()
    const kotak=kado,tutup=kotak.userData.tutup,y0=tutup.position.y,id=urutMainan[isi.ke]
    D.atur(kotak,null);bunyi.main('pita')
    // Kado berisi warna baru: mainan lamanya diganti.
    const lama=terpasang.get(id)
    if(lama){terpasang.delete(id);D.hapus(lama)}
    M.gerak.dari(.75,(k,t)=>{tutup.position.set(.9*k,y0+1.5*Math.sin(Math.PI*t*.72),-.5*k);tutup.rotation.set(-.8*k,1.4*k,-2.2*k)},{ease:'rata',atas:tutup}).then(()=>D.pergi(tutup,{detik:.25}))
    await D.jeda(.35)
    M.percik(new Vector3(0,.9,1.1),{jumlah:26,sebar:2.2,naik:3});sound.play('win')
    const [x,z]=terpasang.size>=muatHalaman?[0,1.1]:[0,1.9]
    const g=taruh(id,0,1.1,{muncul:false})
    g.position.y=.5;D.muncul(g,{detik:.6});D.ke(g,[x,.02,z],.8,{tinggi:1.5}).then(()=>g.position.y=0)
    const kunci=D.mainan('kunci',{besar:.8});kunci.position.set(0,.7,1.1);D.isi.add(kunci);D.muncul(kunci,{detik:.4,tunda:.15})
    D.ke(kunci,[.95,.95,1.7],.8,{tinggi:1})
    D.senang('kila',2.4);D.senang('tera',2.4)
    await D.jeda(.85)
    if(signal.aborted)return
    kado=null;D.pergi(kotak).then(()=>D.hapus(kotak))
    lencana();kartu(id,{baru:true});dikenal.add(id)
    bunyi.main(bunyiMainan[id],{kuat:.6});g.userData.aksi()
    const putar=M.gerak.dari(1.6,k=>{kunci.rotation.y=k*6.283},{ease:'halus',atas:kunci}).then(()=>{bunyi.main('kunci',{kuat:.5});return D.ke(kunci,[1.6,3.6,-1],.7)}).then(()=>D.hapus(kunci))
    if(terpasang.size>muatHalaman){await L.tidur(900);const [k]=terpasang.keys();const o=terpasang.get(k);terpasang.delete(k);D.pergi(o).then(()=>D.hapus(o))}
    simpan();sibuk=false
    if(await L.ucap(baris(id,'mainan'))===false)return
    await putar
    if(isi.rak>=0){D.rayakan();await L.kata('kado-rak')}
    else if(hadiah.pertama('kunci'))await L.kata('kado-kunci')
    else if(hadiah.dibuka===2)L.kata('halaman-taruh')
  }

  L.alat.addEventListener('click',async e=>{
    const b=e.target.closest('button')
    if(!b)return
    if(b.matches('[data-semua]')){
      if(!terpasang.size)return
      sound.play('tap');L.kata('halaman-semua')
      let i=0
      for(const id of terpasang.keys()){setTimeout(()=>{if(!signal.aborted)gerakkan(id,.32)},i++*160)}
    }
    if(b.matches('[data-malam]')){hadiah.aturMalam(!hadiah.malam);hadiah.pertama('kabar-'+(hadiah.malam?'malam':'siang'));sessionStorage?.setItem('arkana.halaman','ganti');openLesson('#/halaman')}
    if(b.matches('[data-album]'))album()
  },{signal})

  // Album: tiap rak memperlihatkan bayangan mainan yang belum datang.
  function album(){
    const n=urutMainan.filter((_,i)=>hadiah.punya(i)).length
    alat.showDialog('Album koleksi',`<div class="bn-album"><p>${n} dari ${mainan.length} mainan</p>${rakMainan.map((r,k)=>`<h3>${r}</h3><div>${mainan.filter(m=>m.rak===k).map(m=>{
      const p=hadiah.punya(urutMainan.indexOf(m.id))
      return `<button data-lihat="${m.id}" ${p?'':'disabled'} aria-label="${p?escapeText(m.nama)+(p>1?`, ${p} warna`:''):'Belum datang'}">${potret(m.id)}<span>${p?escapeText(m.nama):'?'}</span></button>`}).join('')}</div>`).join('')}</div>`)
    document.querySelector('#panel .bn-album').onclick=e=>{
      const b=e.target.closest('[data-lihat]')
      if(!b)return
      alat.hideDialog()
      const id=b.dataset.lihat
      if(!terpasang.has(id)){if(terpasang.size>=muatHalaman){L.kata('halaman-penuh');return}ambil(id)}
      sentuh(id)
    }
  }

  const p=new Vector3()
  for(const {id,x,z} of hadiah.letak)if(infoMainan[id]&&hadiah.punya(urutMainan.indexOf(id))&&!terpasang.has(id)){p.set(x,0,z);batasi(p);taruh(id,p.x,p.z,{muncul:false})}
  if(hadiah.malam)for(const g of terpasang.values())g.userData.nyala?.(true)
  lencana();laci()
  await D.mulai()
  if(signal.aborted)return
  bunyi.siapkan('pita','kunci',...[...terpasang.keys()].slice(0,6).map(id=>bunyiMainan[id]))
  let ganti;try{ganti=sessionStorage.getItem('arkana.halaman');sessionStorage.removeItem('arkana.halaman')}catch{}
  if(hadiah.siap)siapkanKado()
  else if(ganti)L.kata(hadiah.malam?'halaman-malam':'halaman-siang')
  else if(hadiah.pertama('sapa-halaman'))L.kata('halaman-sapa')
  if(L.kanvas.bonus)L.kanvas.bonus.game={terpasang,bukaKado,taruh,ambil,sentuh,siapkanKado}
}
export {diHalaman}
