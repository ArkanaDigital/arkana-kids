import {pulih,meja,langkah,tutup,posisi} from './bengkel-model.mjs'
import {adegan,benda} from './bengkel-gambar.mjs'
import {panel} from './tauhid-sumber.mjs'
import {layar} from './layar.mjs'
import {aman,ikon} from '../petualangan/hud.mjs'
export {pelajaran,tanda,suaraTanda} from './tauhid-sumber.mjs'

function perintah(s,t){
  if(s.beres)return ''
  if(s.id==='T0')return s.baki?3:s.tahap&&s.cerat<0?6:t.sorot==='tegak'?14:t.sorot==='tuang'?2:7
  if(posisi(s)==='T2-1'&&s.varian===2)return 6
  if(posisi(s)==='T4-0'&&s.varian===2)return 6
  return 4*s.tahap+2
}

function tombol(s,a,sorot){
  const objek=a.objek?benda(s,a.objek):''
  const opsi=a.aktif===undefined?'':` aria-pressed="${a.aktif}"`
  const kelas=a.objek?'th-objek':'th-aksi'
  if(s.beres)return objek?`<span class="th-objek">${objek}${a.label}</span>`:''
  return `<button type="button" data-th="${a.id}" class="${kelas}${sorot?' th-sorot':''}"${opsi}>${objek}${a.label}</button>`
}

export function mount(root,ctx){
  const {id,variant=0}=ctx
  let s=pulih(id,variant,ctx.state)
  let aktif=true,baca=0,tunggu=false,riwayat=[],sorot=false,peringatan=''
  const pentas=layar(root,ctx,{pelajaran:'T',muat:()=>import('./alat-bengkel.mjs')})
  const kode=n=>typeof n==='string'?n:id+'-'+String(n).padStart(2,'0')
  const kalimat=n=>ctx.line(kode(n)).text
  const kunci=nilai=>{
    tunggu=nilai
    for(const b of root.querySelectorAll('[data-th]'))b.disabled=nilai
  }
  async function ucap(daftar,kunciAksi=false,bunyi=''){
    const nomor=++baca,baris=daftar.map(kode)
    kunci(kunciAksi)
    try{
      // Suara berikutnya menghentikan efek. Beri waktu air dan bel berbunyi lebih dulu.
      if(bunyi){
        ctx.cue?.(...baris)
        const awal=ctx.generation?.()
        const mulai=await ctx.fx(bunyi)
        if(mulai)await new Promise(resolve=>setTimeout(resolve,bunyi==='bell'?740:480))
        if(!aktif||nomor!==baca||document.hidden||awal!==ctx.generation?.())return
      }
      await ctx.say(...baris)
    }
    finally{if(aktif&&baca===nomor)kunci(false)}
  }
  function hentikan(){
    baca++
    kunci(false)
    ctx.stop()
  }
  function gambar(fokus=''){
    const t=meja(s),belajar=posisi(s)==='T4-2'
    const tanpaSalinan=posisi(s)==='T4-0'&&s.varian===2
    const pesan=s.beres?(tanpaSalinan?'Catatan tetap kosong. Kita tidak perlu menebak.':kalimat(4*s.tahap+4)):peringatan||t.pesan
    const alat=t.alat.filter(x=>x.objek).map(a=>tombol(s,a,!s.beres&&(sorot||id==='T0')&&a.id===t.sorot)).join('')
    const tindakan=t.alat.filter(x=>!x.objek).map(a=>tombol(s,a,sorot&&a.id===t.sorot)).join('')
    const langkah=Array.from({length:t.jumlah},(_,i)=>`<i class="${i<s.tahap||i===s.tahap&&s.beres?'th-penuh':i===s.tahap?'th-ini':''}"></i>`).join('')
    root.innerHTML=`<section class="th-meja${belajar?' th-belajar':''}" aria-label="Titipan di Meja Kila">
      <div class="th-judul"><h2>${t.judul}</h2><span role="img" aria-label="Bagian ${s.tahap+1} dari ${t.jumlah}">${langkah}</span></div>
      <p class="th-pesan${s.beres?' th-tepat':''}" role="status">${aman(pesan)}</p>
      ${belajar?`<p>${aman(kalimat(12))}</p>${panel(id)}`:`<div class="th-bidang">${adegan(s)}${alat?`<div class="th-benda">${alat}</div>`:''}</div>`}
      <div class="th-tombol">
        ${s.beres?`<button type="button" class="th-lanjut" data-th="lanjut">${tutup(s)?'Buka Tanda':'Lanjut'} ${ikon('lanjut')}</button>`:tindakan}
      </div>
      <div class="th-alat">
        ${!s.beres&&!belajar?`<button type="button" data-th="petunjuk">${ikon('petunjuk')} Petunjuk</button>`:''}
        ${riwayat.length&&!belajar?`<button type="button" data-th="batal">${ikon('batal')} Batal</button>`:''}
        ${!belajar&&!s.beres?`<button type="button" data-th="ulang">${ikon('dengar')} Dengarkan cara</button>`:''}
      </div></section>`
    const tampak=pentas.tampil(a=>[a.meja(s)],{langsung:!fokus})
    pentas.tunjuk(!s.beres&&(sorot||id==='T0')?t.sorot:'')
    if(fokus){
      const target=root.querySelector(`[data-th="${fokus}"]`)||root.querySelector('[data-th]')
      target?.focus({preventScroll:true})
    }
    return tampak
  }
  function masuk(){
    const n=4*s.tahap,ke=posisi(s)
    let baris=[n+1,n+2]
    if(ke==='T2-1'&&s.varian===2)baris=[6]
    if(ke==='T4-0'&&s.varian===2)baris=[1,6]
    ucap(baris,true,ke==='T5-2'?'bell':'')
  }
  function simpan(baru,fokus=''){
    s=baru
    ctx.save(s)
    return gambar(fokus)
  }
  function tangani(event){
    const aksi=event.target.closest('[data-th]')?.dataset.th
    if(!aksi||!aktif||tunggu)return
    const t=meja(s)
    const n=4*s.tahap
    peringatan=''
    sorot=false
    if(aksi==='ulang'){
      ucap([perintah(s,t)])
      return
    }
    if(aksi==='petunjuk'){
      const bantuan=Math.min(3,s.bantuan+1)
      sorot=bantuan>1
      peringatan=bantuan===3?t.contoh:t.pesan
      simpan({...s,bantuan},aksi)
      if(bantuan<3)ucap([bantuan===1?perintah(s,t):'UI-08'])
      else{
        // Hanya peragakan tekan-lepas di salinan visual. Tidak ada operasi model.
        const b=root.querySelector('.th-sorot')
        if(b&&!matchMedia('(prefers-reduced-motion: reduce)').matches)b.animate([
          {transform:'scale(1)'},{transform:'scale(.92)',background:'#ffe4a0'},{transform:'scale(1)'}
        ],{duration:850,iterations:2})
        ucap(['UI-09'])
      }
      return
    }
    if(aksi==='batal'){
      if(!riwayat.length)return
      simpan(riwayat.pop(),aksi)
      ucap([id==='T0'?15:'UI-10'])
      return
    }
    if(aksi==='lanjut'&&(s.beres||posisi(s)==='T4-2')){
      hentikan()
      if(tutup(s)){
        ctx.finish({...s,beres:true})
        return
      }
      riwayat=[]
      simpan(langkah(s,'lanjut'),'mulai')
      masuk()
      return
    }
    const alat=t.alat.find(a=>a.id===aksi)
    if(!alat)return
    const hasil=langkah(s,aksi)
    if(!hasil){
      const bantuan=alat.gagal||n+3
      // Pada tahap prabaca, bedakan gelas yang belum dipilih dari tumpahan.
      const baris=id==='T0'&&!s.baki?perintah(s,t):bantuan
      peringatan=kalimat(baris)
      sorot=true
      gambar(aksi)
      ucap(alat.gagal===13?[13,3]:[baris])
      return
    }
    if(posisi(s)==='T4-2'){
      root.querySelector('.th-pesan').textContent=kalimat(alat.ucap)
      ucap([alat.ucap])
      return
    }
    hentikan()
    if(hasil.tahap!==s.tahap){
      riwayat=[]
      simpan(hasil,aksi)
      masuk()
      return
    }
    riwayat.push(s)
    if(riwayat.length>8)riwayat.shift()
    if(alat.gagal&&aksi==='uji'&&!hasil.beres){
      peringatan=kalimat(n+3)
      sorot=true
    }
    const tampak=simpan(hasil,hasil.beres?'lanjut':aksi)
    if(hasil.beres){
      tampak.then(()=>{if(aktif)pentas.rayakan()})
      const berhasil=posisi(s)==='T4-0'&&s.varian===2?5:n+4
      ucap([berhasil],false,alat.fx)
    }else if(alat.ucap)ucap([alat.ucap],false,alat.fx)
    else if(peringatan)ucap([n+3],false,alat.fx)
    else{
      ctx.cue?.(kode(perintah(s,meja(s))))
      ctx.fx(alat.fx||'place')
    }
  }
  function bukaSumber(event){
    if(event.target.tagName==='DETAILS'&&event.target.open)hentikan()
  }
  root.addEventListener('click',tangani)
  root.addEventListener('toggle',bukaSumber,true)
  gambar()
  if(!ctx.state?.v)masuk()
  else{
    const akhir=posisi(s)==='T4-0'&&s.varian===2?5:4*s.tahap+4
    ctx.cue?.(kode(s.beres?akhir:perintah(s,meja(s))))
  }
  return ()=>{
    aktif=false
    pentas.buang()
    ctx.stop()
    root.removeEventListener('click',tangani)
    root.removeEventListener('toggle',bukaSumber,true)
  }
}
