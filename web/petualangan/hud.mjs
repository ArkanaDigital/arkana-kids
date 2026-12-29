// Tulisan dan tombol di atas dunia 3D. Hanya DOM: bisa dibaca pembaca layar dan dipakai papan ketik.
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

const potret={
  kila:'<path d="M12 2.2a1.8 1.8 0 0 1 1.8 1.8L18 8H6l4.2-4A1.8 1.8 0 0 1 12 2.2Z" fill="#b8683f"/><path d="M7 8.6h10c1.6 2.7 1.6 6 0 9H7c-1.6-3-1.6-6.3 0-9Z" fill="#ffc463"/><path d="M7.4 18.2h9.2l.8 2.4H6.6Z" fill="#b8683f"/><circle cx="9.8" cy="12.4" r="1.2" fill="#2a1a12"/><circle cx="14.2" cy="12.4" r="1.2" fill="#2a1a12"/><path d="M10.3 15q1.7 1.5 3.4 0" fill="none" stroke="#2a1a12" stroke-width="1" stroke-linecap="round"/>',
  tera:'<circle cx="12" cy="12.8" r="8.6" fill="#d9a441"/><circle cx="12" cy="12.8" r="7" fill="#fff4da"/><path d="M12 2v2.6" stroke="#2f74bd" stroke-width="2.4" stroke-linecap="round"/><circle cx="9.6" cy="11.4" r="1.2" fill="#1d2a3c"/><circle cx="14.4" cy="11.4" r="1.2" fill="#1d2a3c"/><path d="m12 13.2 2.6 3.6L12 15.8l-2.6 1Z" fill="#e4513b"/>',
  lipat:'<path d="M2.5 14.5h19l-3.6 5.5H6.1Z" fill="#b9c8d6"/><path d="M12 3v10.5H5.5Z" fill="#fff4da"/><path d="M12 3v11" stroke="#8d5c34" stroke-width="1.6"/><circle cx="16" cy="16.8" r="1" fill="#1d2a3c"/><circle cx="18.3" cy="16.3" r=".8" fill="#1d2a3c"/>',
  guru:'<path d="M12 6.2C9 4.2 6 4 3.5 5v13c2.5-1 5.5-.8 8.5 1.2 3-2 6-2.2 8.5-1.2V5C18 4 15 4.2 12 6.2Z" fill="#fff4da" stroke="#d9a441" stroke-width="1.4"/><path d="M12 6.2v13" stroke="#d9a441" stroke-width="1.4"/>'
}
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
    <div class="pt-tirai"><div class="pt-muat"><p class="pt-bismillah" lang="ar" dir="rtl">بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ</p><h2>${aman(judul)}</h2><p class="pt-pesan" role="status">Menyiapkan dunia…</p><span class="pt-bilah"><i></i></span><div class="pt-muat-tombol"></div></div></div>`
  const $=q=>wadah.querySelector(q),kartu=$('.pt-kartu'),dengar=$('.pt-dengar'),tirai=$('.pt-tirai')
  let klik=new Map(),modeKini=''
  $('.pt-tombol').addEventListener('click',e=>{const b=e.target.closest('button');if(b)klik.get(b.dataset.aksi)?.()})
  $('.pt-muat-tombol').addEventListener('click',e=>{const b=e.target.closest('button');if(b)klik.get(b.dataset.aksi)?.()})

  const H={wadah,kanvas:$('.pt-kanvas'),lapisan:$('.pt-lapisan'),dengar,kartu,tombolAtur:$('.pt-atur'),tombolTengah:$('.pt-tengah'),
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
      if(kartu.dataset.lama!==oleh){$('.pt-potret').innerHTML=`<svg viewBox="0 0 24 24">${potret[oleh]||potret.guru}</svg>`;kartu.dataset.lama=oleh}
      $('.pt-oleh b').textContent=nama[oleh]||''
      const t=$('.pt-tugas');t.textContent=tugas;t.hidden=!tugas
      const k=$('.pt-kata');k.textContent=kata;k.hidden=!kata
      dengar.dataset.ucap=kata||tugas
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
    tirai(pesan,{tombol,persen,gagal=false}={}){
      tirai.hidden=false;tirai.classList.remove('pt-buka')
      tirai.classList.toggle('pt-gagal',gagal)
      if(pesan!==undefined)$('.pt-pesan').textContent=pesan
      if(persen!==undefined)$('.pt-bilah i').style.width=persen+'%'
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
