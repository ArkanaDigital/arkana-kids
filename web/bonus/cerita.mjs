// Pemutar cerita: tokoh bergerak di halaman, mainan menjadi properti, dan anak menolong dengan mengetuk atau menggeser.
import {cerita,infoMainan} from './daftar.mjs'
import {daftarCerita,langkahCerita} from './naskah.mjs'
import {inggris} from './naskah-en.mjs'
import {inggrisKah,pilihBahasa} from './bahasa.mjs'
import {bunyiMainan} from './mainan.mjs'

const waktu=id=>/^C(07|12|13|24)$/.test(id)?(id==='C07'?'sore':'malam'):/^C(16|20)$/.test(id)?'sore':'pagi'
const ajak={id:{ketuk:n=>`Ketuk ${n.toLowerCase()}`,geser:n=>`Geser ${n.toLowerCase()} ke lingkaran`},en:{ketuk:n=>`Tap the ${n.toLowerCase()}`,geser:n=>`Drag the ${n.toLowerCase()} to the circle`}}

export async function putarCerita(alat,id){
  const {hadiah,bunyi,sound,ikon,signal,escapeText}=alat,info=cerita.find(c=>c.id===id),langkah=langkahCerita(id),en=inggris[id].split('\n')
  let bahasa=inggrisKah()?'en':'id'
  const L=alat.rangka({judul:info.nama,pulang:'#/pintu',labelPulang:'daftar cerita',mode:'cerita'})
  let D=await alat.dunia(L,{suasana:waktu(id),angkat:15,longgar:1.03,
    titik:()=>innerWidth<innerHeight?[[-2.35,0,1.1],[2.35,0,1.1],[-2.35,1.7,-1.2],[2.35,1.7,-1.2]]:[[-3,0,1.2],[3,0,1.2],[-3,1.9,-1.4],[3,1.9,-1.4]],
    aman:(l,t)=>({atas:t<430?64:Math.max(130,t*.2),bawah:t<430?68:Math.max(84,t*.14)})})
  if(!D)return
  const {M}=D,benda=new Map(),kata=langkah.filter(l=>l.jenis==='kata').length
  let i=0,jeda=false,putaran=0,tunggu=null
  L.bawah.innerHTML=`<div class="bn-putar"><button data-mundur aria-label="Ulangi dari awal">${ikon('ulang')}</button><button data-putar aria-label="Jeda">${ikon('jeda')}</button>
    <span class="track" aria-hidden="true"><span></span></span><button data-lompat aria-label="Kalimat berikutnya">${ikon('kanan')}</button><button data-bahasa aria-label="Ganti bahasa"></button></div>`
  const q=s=>L.bawah.querySelector(s),maju=()=>{q('.track span').style.width=Math.round(100*i/langkah.length)+'%'}
  const labelBahasa=()=>{q('[data-bahasa]').innerHTML=bahasa==='id'?'ID':'EN';q('[data-bahasa]').setAttribute('aria-label',bahasa==='id'?'Bahasa Indonesia. Ketuk untuk bahasa Inggris':'English. Tap for Indonesian')}
  labelBahasa()
  // Nomor kalimat dipakai bersama oleh naskah Indonesia dan Inggris.
  let n=0
  for(const l of langkah)if(l.jenis==='kata')l.ke=n++
  /** Simpan suara cerita ini supaya bisa diputar lagi tanpa internet. */
  const ingatSuara=()=>navigator.serviceWorker?.ready.then(r=>r.active?.postMessage({remember:langkah.filter(l=>l.jenis==='kata').map(l=>'/assets/'+baris(l).clip+'.mp3')})).catch(()=>{})
  const baris=l=>bahasa==='id'?l:{role:l.role,text:en[l.ke],clip:'voices/cerita-en-'+l.kunci}

  const batasi=p=>{p.x=Math.max(-2.7,Math.min(2.7,p.x));p.z=Math.max(-1.35,Math.min(1.6,p.z));return p}
  function muncul(l){
    if(benda.has(l.benda))return
    const g=D.mainan(l.benda,{besar:l.besar*1.12})
    D.tambah(g,[l.x,0,l.z],{jangkau:46,ketuk(){if(tunggu?.benda===l.benda&&tunggu.jenis==='ketuk')return tunggu.beres();main(l.benda,.35)}})
    benda.set(l.benda,g);D.muncul(g);bunyi.main('plup',{kuat:.35})
    // Tokoh memberi ruang bila bendanya muncul tepat di tempatnya.
    for(const s of ['kila','tera']){const p=D.tokoh[s].akar.position;if(Math.hypot(p.x-l.x,p.z-l.z)<.7){const x=p.x+(p.x>=l.x?.75:-.75);D.jalan(s,Math.max(-2.3,Math.min(2.3,x)),Math.min(.6,p.z+.35))}}
  }
  const main=(b,kuat=.5)=>{const g=benda.get(b);if(!g)return;M.bangun(3);bunyi.main(bunyiMainan[b],{kuat});return g.userData.aksi()}

  /** Anak menolong. Lingkaran cahaya menandai bendanya; petunjuknya diulang bila lama tidak disentuh. */
  function tolong(l){
    return new Promise(selesai=>{
      const g=benda.get(l.benda)
      if(!g)return selesai()
      const nama=bahasa==='id'?infoMainan[l.benda].nama:infoMainan[l.benda].en,lebar=Math.max(.75,D.kotak(g).max.x-D.kotak(g).min.x),p=g.position,sisa=[D.pendar(p.x,.035,p.z,lebar*.95,{pola:'cincin',kuat:1.5})]
      const denyut=M.ambien?.(t=>{const k=1+.05*Math.sin(t*4);g.scale.setScalar(l0*k)}),l0=g.userData.besar||1
      if(l.jenis==='geser')sisa.push(D.pendar(l.x,.03,l.z,lebar*1.15,{pola:'cincin',kuat:1.9,warna:'#8ff0c8'}),D.pendar(l.x,.028,l.z,lebar*.8,{kuat:.5,warna:'#8ff0c8'}))
      const petunjuk=document.createElement('div')
      petunjuk.className='bn-tolong';petunjuk.textContent=ajak[bahasa][l.jenis](nama)
      L.el.append(petunjuk)
      const letakkan=()=>{const [x,y]=D.diLayar(D.pusat(g)),r=L.el.getBoundingClientRect();petunjuk.style.translate=`${Math.max(96,Math.min(r.width-96,x-r.left))}px ${Math.max(120,y-r.top-Math.max(44,r.height*.07))}px`}
      letakkan();const lepasLetak=setInterval(letakkan,250)
      let usai=false
      const beres=async()=>{
        if(usai)return
        usai=true;tunggu=null;clearInterval(lepasLetak);denyut?.();g.scale.setScalar(l0);petunjuk.remove();sisa.forEach(f=>f());D.atur(g,{jangkau:46,ketuk:()=>main(l.benda,.35)})
        sound.play('right');M.percik(D.pusat(g),{jumlah:14,sebar:1.6,naik:2.2})
        main(l.benda,.6);await L.tidur(850);selesai()
      }
      tunggu={benda:l.benda,jenis:l.jenis,beres,batal(){usai=true;clearInterval(lepasLetak);denyut?.();g.scale.setScalar(l0);petunjuk.remove();sisa.forEach(f=>f());tunggu=null}}
      if(l.jenis==='geser')D.atur(g,{jangkau:52,ketuk(){sound.play('take')},tarik:{batas:batasi,mulai(){sound.play('take');petunjuk.hidden=true},lepas(q,{turun}){
        turun()
        if(Math.hypot(q.x-l.x,q.z-l.z)<.85){D.ke(g,[l.x,0,l.z],.3).then(beres)}
        else{petunjuk.hidden=false;sound.play('place')}
      }}})
    })
  }

  async function jalan(dari=i){
    const p=++putaran,batal=()=>p!==putaran||signal.aborted
    i=dari
    while(i<langkah.length){
      if(batal())return
      maju()
      const l=langkah[i]
      if(l.jenis==='kata'){
        const ok=await L.ucap(baris(l),{manual:true})
        if(batal())return
        if(ok===false)return
        await L.tidur(l.role==='guru'?420:260)
      }else if(l.jenis==='muncul'){muncul(l);await L.tidur(250)}
      else if(l.jenis==='pergi'){const g=benda.get(l.benda);benda.delete(l.benda);if(g){D.atur(g,null);await D.pergi(g);D.hapus(g)}}
      else if(l.jenis==='gerak'){main(l.benda);await L.tidur(700)}
      else if(l.jenis==='jalan'){M.bangun(4);D.jalan(l.siapa,l.x,l.siapa==='lipat'?Math.min(l.z,-2.7):l.z);await L.tidur(300)}
      else await tolong(l)
      if(batal())return
      i++
    }
    maju()
    D.rayakan();sound.play('win')
    await L.kata('cerita-2')
    if(batal())return
    const urut=daftarCerita.indexOf(id),lanjut=daftarCerita.slice(urut+1).find(c=>hadiah.terbuka(c))
    L.usai({judul:'Tamat',teks:escapeText(info.nama),lagi:ulang})
    if(lanjut){const a=document.createElement('a');a.className='bn-lain';a.href='#/cerita/'+lanjut;a.innerHTML='Cerita berikutnya '+ikon('kanan',19);L.tutup.firstElementChild.append(a)}
  }
  function bersihkan(){tunggu?.batal();L.diam();for(const g of benda.values())D.hapus(g);benda.clear();for(const [s,x,z] of [['kila',-1.6,-.6],['tera',1.6,-.6]]){D.tokoh[s].akar.position.set(x,0,z);D.tokoh[s].akar.rotation.y=x<0?.3:-.3}}
  function ulang(){bersihkan();setJeda(false);jalan(0)}
  function setJeda(ya){jeda=ya;const b=q('[data-putar]');b.innerHTML=ikon(ya?'main':'jeda');b.setAttribute('aria-label',ya?'Lanjutkan':'Jeda')}
  L.bawah.addEventListener('click',e=>{
    const b=e.target.closest('button')
    if(!b)return
    sound.prepare()
    if(b.matches('[data-mundur]'))return ulang()
    if(b.matches('[data-putar]')){
      setJeda(!jeda)
      if(jeda){putaran++;L.diam()}else{tunggu?.batal();jalan(i)}
    }
    if(b.matches('[data-lompat]')){
      if(tunggu)return tunggu.beres()
      if(langkah[i]?.jenis==='kata'){putaran++;L.diam();setJeda(false);jalan(i+1)}
    }
    if(b.matches('[data-bahasa]')){
      bahasa=bahasa==='id'?'en':'id';labelBahasa()
      pilihBahasa(bahasa);ingatSuara()
      if(!jeda){putaran++;L.diam();tunggu?.batal();jalan(i)}
    }
  },{signal})
  D.ketukTokoh=n=>D.senang(n)
  for(const s of ['kila','tera']){D.tokoh[s].akar.position.z=-.6;D.tokoh[s].akar.scale.setScalar(1)}
  // Benda pembuka sudah ada sebelum cerita dimulai.
  await D.mulai()
  if(signal.aborted)return
  ingatSuara()
  bunyi.siapkan('plup',...new Set(langkah.filter(l=>l.benda).map(l=>bunyiMainan[l.benda])))
  if(L.kanvas.bonus)L.kanvas.bonus.game={langkah,benda,get ke(){return i},jawab(){L.kanvas.bonus.game.lompat();return true},lompat(){if(tunggu)tunggu.beres();else if(langkah[i]?.jenis==='kata'){putaran++;L.diam();jalan(i+1)}},get tunggu(){return tunggu}}
  if(navigator.userActivation?.hasBeenActive===false)setJeda(true)
  else jalan(0)
  return ()=>{putaran++;tunggu?.batal()}
}
