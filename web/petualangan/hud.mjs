// Tulisan dan tombol di atas dunia 3D. Hanya DOM: bisa dibaca pembaca layar dan dipakai papan ketik.
import {ayat} from './tanda-ayat.mjs'
import {potret} from './potret.mjs'
import {aturBilah,bilah} from '../muat.mjs'
const gambar={
  keluar:'M6 6l12 12M18 6 6 18',
  atur:'M4 7h9m4 0h3M4 17h3m4 0h9M15 4.6v4.8M9 14.6v4.8',
  lanjut:'M5 12h13m-5-6 6 6-6 6',
  petunjuk:'M9 18h6m-5 3h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.2 1.1 2.2h5c0-1 .4-1.6 1.1-2.2A6 6 0 0 0 12 3Z',
  batal:'M9 7 4 12l5 5M4.5 12H15a5 5 0 0 1 0 10h-2',
  ulang:'M4 10a8.4 8.4 0 1 1 1 7M4 4v6h6',
  dengar:'M4 9v6h4l5 4V5L8 9Zm12-1c3 3 3 6 0 8m2-11c5 5 5 9 0 14',
  henti:'M7 7h10v10H7Z',
  tengah:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 2v4m0 12v4M2 12h4m12 0h4',
  jalan:'M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Zm0-9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z'
}
export const ikon=(n,s=22)=>`<svg class="pt-i" aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="${gambar[n]}"/></svg>`
export const aman=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')

const nama={kila:'Kila',tera:'Tera',lipat:'Lipat',guru:'Cerita'}

/** Kerangka halaman. `wadah` adalah elemen tempat permainan dipasang. */
export function buatHud(wadah,{judul,bab,langkah=1,keluar='#/arena'}){
  wadah.innerHTML=`<canvas class="pt-kanvas" aria-hidden="true"></canvas>
    <div class="pt-lapisan" aria-label="Benda di dunia"></div>
    <div class="pt-atas">
      <a class="pt-bulat-btn pt-keluar" href="${keluar}" aria-label="Kembali ke peta">${ikon('keluar')}</a>
      <div class="pt-judul"><h1>${aman(judul)}</h1><p><span class="pt-bab">${aman(bab)}</span><span class="pt-titik" aria-hidden="true">${'<i></i>'.repeat(langkah)}</span></p></div>
      <button type="button" class="pt-bulat-btn pt-atur" aria-label="Pengaturan" aria-haspopup="dialog">${ikon('atur')}</button>
    </div>
    <button type="button" class="pt-bulat-btn pt-tengah" aria-label="Kembalikan pandangan" hidden>${ikon('tengah')}</button>
    <div class="pt-kartu" hidden>
      <div class="pt-oleh"><span class="pt-potret" aria-hidden="true"></span><b></b></div>
      <div class="pt-isi" aria-live="polite" aria-atomic="true"><p class="pt-tugas"></p><p class="pt-kata"></p></div>
      <div class="pt-tombol"></div>
      <button type="button" class="pt-dengar" aria-label="Dengarkan" aria-pressed="false"><span>${ikon('dengar',20)}</span><span>${ikon('henti',20)}</span></button>
    </div>
    <div class="pt-tirai"><div class="pt-muat"><p class="pt-bismillah" lang="ar" dir="rtl">${ayat('Al-Fatihah',1,'1').arab[0]}</p><h2>${aman(judul)}</h2><p class="pt-pesan" role="status">Menyiapkan dunia…</p><span class="pt-bilah">${bilah()}</span><div class="pt-muat-tombol"></div></div></div>`
  const $=q=>wadah.querySelector(q),kartu=$('.pt-kartu'),dengar=$('.pt-dengar'),tirai=$('.pt-tirai')
  let klik=new Map(),modeKini='',polos=false,tergambar=''
  const gambarPotret=oleh=>{const k=oleh+polos;if(tergambar!==k){$('.pt-potret').innerHTML=potret(oleh,polos);tergambar=k}}
  $('.pt-tombol').addEventListener('click',e=>{const b=e.target.closest('button');if(b)klik.get(b.dataset.aksi)?.()})
  $('.pt-muat-tombol').addEventListener('click',e=>{const b=e.target.closest('button');if(b)klik.get(b.dataset.aksi)?.()})

  const H={wadah,kanvas:$('.pt-kanvas'),lapisan:$('.pt-lapisan'),dengar,kartu,tombolAtur:$('.pt-atur'),tombolTengah:$('.pt-tengah'),
    /** Wajah pembicara ikut hilang bersama wajah tokoh 3D-nya. */
    aturPolos(ya){polos=ya;if(kartu.dataset.oleh)gambarPotret(kartu.dataset.oleh)},
    maju(i,total){
      const t=$('.pt-titik')
      if(total&&t.children.length!==total)t.innerHTML='<i></i>'.repeat(total)
      ;[...t.children].forEach((e,j)=>{e.className=j<i?'sudah':j===i?'kini':''});
    },
    /**
     * Isi kartu bawah. {oleh,kata,tugas,mode:'cerita'|'jelajah'|'coba',tombol:[{aksi,teks,ikon,utama,klik,mati}]}
     * `kata` juga yang dibacakan suara guru.
     */
    tulis({oleh='guru',kata='',tugas='',mode='cerita',tombol,nada=''}){
      kartu.hidden=false
      kartu.dataset.mode=mode;kartu.dataset.nada=nada;kartu.dataset.oleh=oleh
      gambarPotret(oleh)
      $('.pt-oleh b').textContent=nama[oleh]||''
      const t=$('.pt-tugas');t.textContent=tugas;t.hidden=!tugas
      const k=$('.pt-kata');k.textContent=kata;k.hidden=!kata
      dengar.dataset.ucap=kata||tugas
      dengar.dataset.oleh=oleh
      dengar.hidden=!(kata||tugas)
      if(tombol)H.tombol(tombol)
      if(modeKini!==mode){modeKini=mode;H.saatUbah?.()}
      kartu.classList.remove('pt-segar');void kartu.offsetWidth;kartu.classList.add('pt-segar')
    },
    tombol(daftar){
      klik=new Map(daftar.map(t=>[t.aksi,t.klik]))
      const fokus=document.activeElement?.dataset?.aksi
      $('.pt-tombol').innerHTML=daftar.map(t=>`<button type="button" data-aksi="${t.aksi}" class="${t.utama?'pt-utama':'pt-kecil'}"${t.mati?' disabled':''}${t.label?` aria-label="${aman(t.label)}"`:''}>${t.ikon?ikon(t.ikon):''}<span>${aman(t.teks)}</span></button>`).join('')
      if(fokus)$(`.pt-tombol [data-aksi="${fokus}"]`)?.focus({preventScroll:true})
    },
    aturTombol(aksi,{mati,ajak}={}){const b=$(`.pt-tombol [data-aksi="${aksi}"]`);if(!b)return;if(mati!==undefined)b.disabled=mati;if(ajak!==undefined)b.classList.toggle('pt-ajak',ajak)},
    sembunyi(){kartu.hidden=true;modeKini='';H.saatUbah?.()},
    fokus(){$('.pt-tombol .pt-utama')?.focus({preventScroll:true})},
    /** Bagian layar yang tertutup kartu dan bilah atas, dalam piksel. */
    aman(){
      const r=wadah.getBoundingClientRect(),a=$('.pt-atas').getBoundingClientRect(),h={kiri:14,kanan:14,atas:a.bottom-r.top+10,bawah:18}
      if(!kartu.hidden){
        const k=kartu.getBoundingClientRect()
        // Pada layar rebah kartunya di samping, jadi yang tertutup adalah sisi kiri.
        if(k.width<r.width*.62&&k.left-r.left<r.width*.2&&r.width>r.height)h.kiri=k.right-r.left+12
        else h.bawah=r.bottom-k.top+12
      }
      return h
    },
    tirai(pesan,{tombol,persen,gagal=false,tajuk=judul}={}){
      tirai.hidden=false;tirai.classList.remove('pt-buka')
      tirai.classList.toggle('pt-gagal',gagal)
      $('.pt-muat h2').textContent=tajuk
      if(pesan!==undefined)$('.pt-pesan').textContent=pesan
      if(persen!==undefined){const b=$('.pt-bilah .muat');b.removeAttribute('data-muat');aturBilah(b,persen)}
      $('.pt-bilah').hidden=!!tombol||gagal
      const T=$('.pt-muat-tombol')
      T.innerHTML=(tombol||[]).map(t=>t.ke?`<a class="${t.utama?'pt-utama':'pt-kecil'}" href="${t.ke}">${aman(t.teks)}</a>`:`<button type="button" class="${t.utama?'pt-utama':'pt-kecil'}" data-aksi="${t.aksi}">${aman(t.teks)}</button>`).join('')
      if(tombol)klik=new Map(tombol.filter(t=>t.klik).map(t=>[t.aksi,t.klik]))
      T.querySelector('.pt-utama')?.focus({preventScroll:true})
    },
    bukaTirai(){tirai.classList.add('pt-buka');setTimeout(()=>{if(tirai.classList.contains('pt-buka'))tirai.hidden=true},700)},
    /** Panel besar untuk tanda kebesaran Allah dan akhir episode. Isinya HTML yang sudah aman. */
    panel(html,{kelas='',label=''}={}){
      H.tutupPanel()
      const p=document.createElement('section')
      p.className='pt-panel '+kelas;p.setAttribute('role','dialog');p.setAttribute('aria-label',label);p.tabIndex=-1
      p.innerHTML=html
      wadah.append(p)
      p.focus({preventScroll:true})
      return p
    },
    tutupPanel(){$('.pt-panel')?.remove()}
  }
  return H
}
