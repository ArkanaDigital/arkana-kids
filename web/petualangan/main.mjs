// Pintu masuk satu episode: memuat dunia, menjalankan cerita, dan memulihkannya bila gambar 3D terputus.
import {buatHud,ikon,aman} from './hud.mjs'
import {musim as daftarMusim,episode as daftar,letakEpisode,muatEpisode} from './naskah.mjs'
import {aksesEpisode,tautanEpisode} from './akses.mjs'
import {buatBunyi} from './bunyi.mjs'

let gaya
/** CSS petualangan hanya dimuat saat dipakai, supaya halaman latihan tetap ringan. */
export function muatGaya(){
  return gaya??=new Promise(r=>{
    const l=document.createElement('link')
    l.rel='stylesheet';l.href=new URL('./petualangan.css',import.meta.url).href
    l.onload=l.onerror=()=>r()
    document.head.append(l)
  })
}
const suasana=['teluk','cincin','nebula','prisma','awan','hujan','malam']
const kurangiGerak=()=>matchMedia('(prefers-reduced-motion:reduce)').matches
/** Kaitan QA. Hanya aktif bila alamat halaman memuat ?uji, dan tidak mengubah aturan main. */
export function modeUji(){
  const q=new URLSearchParams(location.search)
  if(!q.has('uji'))return null
  const saklar=Object.fromEntries((q.get('tanpa')||'').split(',').filter(Boolean).map(n=>[n,0]))
  return {mutu:q.get('mutu')||'sedang',saklar,arah:q.has('arah')?Number(q.get('arah')):undefined,laju:Number(q.get('laju'))||1,varian:q.has('varian')?Number(q.get('varian')):undefined,henti:q.has('henti')}
}

export function mainkan(id,api){
  const {buku,catatan,page,sound,showDialog,simpanan}=api,info=daftar[id],{musim,bab}=letakEpisode(id),tentang=daftarMusim[musim],uji=modeUji()
  const peta='#/arena/'+musim
  let mati=false,M=null,cerita=null,hud=null,tiket=0,bunyi=null,lepasUkur=null,mulaiCerita=null
  page(info.judul,'<section id="petualangan" aria-label="Petualangan"></section>')
  const wadah=document.querySelector('#petualangan')
  const env=globalThis
  try{bunyi=buatBunyi(env,sound)}catch(e){console.warn('Bunyi petualangan tidak tersedia',e)}
  const akses=(m,b)=>aksesEpisode({buku,catatan,simpanan},m,b)
  const bangunkanSuara=()=>{bunyi?.siap?.();sound.prepare?.()}
  wadah.addEventListener('pointerdown',bangunkanSuara,true)
  wadah.addEventListener('pointerup',bangunkanSuara,true)

  function bersihkan(){
    lepasUkur?.();lepasUkur=null
    cerita?.henti();cerita=null
    M?.bongkar();M=null
  }

  async function muat(titik){
    const kini=++tiket
    bersihkan()
    const a=akses(musim,bab)
    hud=buatHud(wadah,{judul:info.judul,bab:`${buku.levels[musim].name} · Bab ${bab}`,keluar:peta})
    await muatGaya()
    if(!a.boleh){
      hud.tirai(a.alasan,{tombol:[{teks:a.tombol,ke:a.ke,utama:true},{teks:'Peta',ke:peta}]})
      return
    }
    hud.tirai('Menyiapkan dunia…',{persen:12})
    let naskah,dunia,mesin,isiTanda,Tokoh
    try{
      ;[naskah,dunia,mesin,Tokoh,isiTanda]=await Promise.all([
        muatEpisode(id),import(`./musim${musim}/dunia.mjs`),import('./mesin/dunia.mjs'),import('./mesin/tokoh.mjs'),import('./tanda.mjs').catch(()=>({}))])
    }catch(e){
      if(mati||kini!==tiket)return
      console.error(e)
      hud.tirai(navigator.onLine?'Dunianya belum bisa dibuka.':'Dunia ini belum tersimpan. Sambungkan internet, lalu coba lagi.',{gagal:true,tombol:[{aksi:'lagi',teks:'Coba lagi',utama:true,klik:()=>muat(titik)},{teks:'Kembali ke peta',ke:peta}]})
      return
    }
    if(mati||kini!==tiket)return
    hud.tirai('Menata cahaya…',{persen:46})
    await new Promise(r=>setTimeout(r,30))
    let D,tokoh
    const catat=[],cap=n=>catat.push([n,Math.round(performance.now())])
    cap('mulai')
    try{
      M=mesin.buatDunia(hud.kanvas,{lapisan:hud.lapisan,mutu:uji?.mutu||simpanan.pilihan('mutu',null)||undefined,uji,diam:kurangiGerak(),hilang:()=>pulihkan('Gambar dunianya terputus. Perjalananmu tersimpan.')})
      const ukur=()=>{M?.ukur();if(M){M.kam.aturAman(hud.aman());M.kam.ulang()}}
      lepasUkur=pasangUkur(hud,ukur)
      M.ukur()
      cap('mesin')
      const selesai=e=>!!simpanan.episode(e)?.tamat
      M.bunyi=(n,o)=>{try{bunyi?.main(n,o)}catch(e){console.warn(e)}}
      D=await dunia.default(M,{episode:id,selesai})
      M.D=D
      cap('dunia')
      hud.tirai('Memanggil Kila…',{persen:78})
      await new Promise(r=>setTimeout(r,16))
      if(mati||kini!==tiket)return bersihkan()
      tokoh={kila:Tokoh.buatKila(M),tera:Tokoh.buatTera(M),lipat:D.lipat===false?null:Tokoh.buatLipat(M)}
      for(const t of Object.values(tokoh))if(t){t.akar.visible=false;M.adegan.add(t.akar);t.aturPolos(document.documentElement.dataset.faces==='off'||polos())}
      cap('tokoh')
      M.siapkan(D)
      cap('teduh')
      D.keadaan?.(selesai,id)
      D.siap?.({M,tokoh,episode:id})
      const {tanda}=isiTanda
      const {buatCerita}=await import('./cerita.mjs'),bekal={M,D,hud,episode:naskah,info,musim,bab,id,simpanan,tanda,bunyi,sound,tokoh,selesai,penutup}
      mulaiCerita=()=>cerita=buatCerita(bekal)
      mulaiCerita()
    }catch(e){
      console.error(e)
      if(mati||kini!==tiket)return
      bersihkan()
      hud.tirai('Perangkat ini belum bisa menampilkan dunia 3D.',{gagal:true,tombol:[{aksi:'lagi',teks:'Coba lagi',utama:true,klik:()=>muat(titik)},{teks:'Kembali ke peta',ke:peta}]})
      return
    }
    if(mati||kini!==tiket)return bersihkan()
    pasangKendali(tokoh)
    M.kam.aturAman(hud.aman())
    hud.tirai('Dunianya siap.',{persen:100})
    const simpan=titik||simpanan.episode(id)?.titik,kali=simpanan.episode(id)?.kali||0
    const berangkat=t=>{
      bangunkanSuara()
      hud.bukaTirai()
      simpanan.buka(id)
      if(!uji?.henti)M.mulai()
      bunyi?.aturSuasana?.(simpanan.pilihan('suasana',true))
      bunyi?.suasana?.(D.suasana||suasana[musim])
      if(uji){pasangUji();globalThis.petualangan.waktu=catat}
      cerita.jalankan(t).catch(e=>{console.error(e);pulihkan('Ada yang tersangkut. Perjalananmu tersimpan.')})
    }
    const baru=()=>{simpanan.ulang(id);berangkat({langkah:0,varian:uji?.varian??kali})}
    if(titik)return berangkat(titik)
    if(simpan&&simpan.langkah>0)hud.tirai('Perjalananmu masih menunggu.',{tombol:[{aksi:'lanjut',teks:'Lanjutkan',utama:true,klik:()=>berangkat(simpan)},{aksi:'baru',teks:'Dari awal',klik:baru}]})
    else hud.tirai(info.tujuan||'Siap berangkat?',{tombol:[{aksi:'mulai',teks:'Bismillah, mulai',utama:true,klik:baru}]})
  }
  const polos=()=>{try{return localStorage.getItem('arkana.ja1.faces.v1')==='off'}catch{return false}}

  function pulihkan(pesan){
    if(mati)return
    const t=cerita?.titik||simpanan.episode(id)?.titik
    cerita?.henti()
    hud.tirai(pesan,{gagal:true,tombol:[{aksi:'pulih',teks:'Pulihkan',utama:true,klik:()=>muat(t)},{teks:'Kembali ke peta',ke:peta}]})
  }

  function pasangKendali(tokoh){
    hud.dengar.onclick=()=>{bangunkanSuara();sound.speak(hud.dengar)}
    hud.tombolTengah.onclick=()=>{cerita?.pusatkan();hud.tombolTengah.hidden=true}
    M.simpanBuang(M.tiapTokoh(()=>{const g=!M.kam.tergeser;if(hud.tombolTengah.hidden!==g)hud.tombolTengah.hidden=g}))
    hud.saatUbah=()=>{M?.kam.aturAman(hud.aman());M?.kam.ulang()}
    hud.tombolAtur.onclick=()=>{
      const sw=(aksi,teks,ya)=>`<button type="button" role="switch" aria-checked="${ya}" data-pt="${aksi}">${teks} <span aria-hidden="true"></span></button>`
      const isi=()=>`${sw('guru','Suara guru',sound.teacher)}${sw('pelan','Bacakan pelan',sound.slow)}${sw('efek','Bunyi benda',sound.enabled)}${sw('suasana','Suasana angkasa',simpanan.pilihan('suasana',true))}${sw('wajah','Wajah dan anggota gerak',!polos())}
        <p class="sound-note">Kalau wajah dimatikan, Kila, Tera dan Lipat menjadi lentera, kompas dan kapal biasa.</p>
        <div class="modal-actions"><a class="btn outline" href="${peta}">Keluar ke peta</a></div>`
      showDialog('Pengaturan',isi())
      const p=document.querySelector('#panel')
      p.onclick=e=>{
        const b=e.target.closest('[data-pt]')
        if(!b)return
        const n=b.dataset.pt
        if(n==='guru')sound.toggleTeacher()
        else if(n==='pelan')sound.setSlow(!sound.slow)
        else if(n==='efek')sound.toggle()
        else if(n==='suasana'){const ya=!simpanan.pilihan('suasana',true);simpanan.aturPilihan('suasana',ya);bunyi?.aturSuasana?.(ya)}
        else if(n==='wajah'){const ya=polos();try{localStorage.setItem('arkana.ja1.faces.v1',ya?'on':'off')}catch{}for(const t of Object.values(tokoh))t?.aturPolos(!ya)}
        b.setAttribute('aria-checked',String({guru:sound.teacher,pelan:sound.slow,efek:sound.enabled,suasana:simpanan.pilihan('suasana',true),wajah:!polos()}[n]))
      }
    }
  }

  function penutup(){
    const naik=bab<6?{musim,bab:bab+1}:null,b=naik&&akses(naik.musim,naik.bab),e=cerita,t=simpanan.daftarTanda().length
    const pr=naik?`<p>${b.boleh?'Perjalanan berikutnya sudah terbuka.':aman(b.alasan)}</p>`:'<p>Satu musim selesai. Masih ada jenjang lain yang menunggu.</p>'
    hud.sembunyi()
    bunyi?.main?.('berhasil')
    const p=hud.panel(`<p class="pt-tanda-label">${aman(info.judul)}</p><h2>Alhamdulillah, sampai!</h2>
      <ul class="pt-hasil"><li>Kamu menolong sampai selesai.</li><li>${t} tanda tersimpan di jurnalmu.</li></ul>${pr}
      <div class="pt-panel-tombol"><button type="button" class="pt-kecil" data-t="lagi">Main dengan angka lain</button><a class="pt-kecil" href="${peta}">Peta</a>${naik?`<a class="pt-utama" href="${b.ke}">${aman(b.boleh?'Lanjut ke episode berikutnya':b.tombol)}</a>`:`<a class="pt-utama" href="${peta}">Lihat peta</a>`}</div>`,{label:'Episode selesai',kelas:'pt-panel-akhir'})
    p.querySelector('[data-t=lagi]').onclick=()=>{e?.henti();const kali=simpanan.episode(id)?.kali||0;simpanan.ulang(id);muat({langkah:0,varian:kali})}
  }

  function pasangUji(){
    if(uji.laju!==1)M.laju=uji.laju
    globalThis.petualangan={M,id,hud,simpanan,get cerita(){return cerita},soal:s=>cerita.soal?.langkah(s),maju:M.maju,statistik:M.statistik,
      /** Langsung ke satu langkah tanpa memuat ulang dunia. */
      lompat(t){cerita.henti();mulaiCerita().jalankan({varian:0,...t})}}
  }

  const sembunyi=()=>{if(document.hidden)bunyi?.jeda?.();else bunyi?.lanjut?.()}
  document.addEventListener('visibilitychange',sembunyi)
  muat()
  return {destroy(){
    mati=true
    document.removeEventListener('visibilitychange',sembunyi)
    sound.stop()
    bersihkan()
    try{bunyi?.tutup?.()}catch{}
    if(globalThis.petualangan?.id===id)delete globalThis.petualangan
  }}
}

function pasangUkur(hud,ukur){
  let raf=0
  const jadwal=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(ukur)}
  const o=new ResizeObserver(jadwal)
  o.observe(hud.wadah);o.observe(hud.kartu)
  return ()=>{cancelAnimationFrame(raf);o.disconnect()}
}
export {ikon,tautanEpisode}
