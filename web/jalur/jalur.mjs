import {usePack} from './unduh.mjs'
import {menu} from './menu.mjs'
import {openRecords,ids,gradeName,subjectOf,activityIds,labIds,mapOf,canPlay,bekal,finals} from './progres.mjs'
import {lines} from './dialog.mjs'
import {units} from './lab-data.mjs'
import {tanda,pelajaran,suaraTanda,rujukan} from './tauhid-sumber.mjs'
import {jenisTauhid,temaTauhid,tauhid} from './tauhid-isi.mjs'
import {namaRiwayat,rujukanKarya,rujukanTauhid,tandaKarya,tandaTauhid} from './tauhid-dalil.mjs'
import {barisTanda} from './tauhid-suara.mjs'
import {potret} from '../petualangan/potret.mjs'
import {tunggu} from '../muat.mjs'
import {ayatHtml,rujukan as labelAyat} from '../petualangan/kartu.mjs'
import {ayat,nama} from '../petualangan/tanda-ayat.mjs'
import {daftar} from '../petualangan/tilawah.mjs'
import {facesVisible,initFaces} from '../wajah.mjs'
import {codes} from './qr.mjs'
import {bahasa} from './bahasa-isi.mjs'
import {karya,jenisKarya,labKila} from './karya-isi.mjs'
import {barisKarya} from './karya-suara.mjs'

const fields={B:'Biologi',F:'Fisika',E:'Bumi dan antariksa',K:'Bahan dan kimia'}
const book={ipa:'Tiga Ketukan di Teluk Pulang',tauhid:'Mengenal Allah',bahasa:'Kereta Kata dari Pelabuhan',ruang:'Ruang & Bentuk'}
const title=id=>(units[id]||bahasa[id]||pelajaran[id]||tauhid[id]||karya[id])?.title||finals[id]
const field=id=>id[0]==='B'?(id[1]<3?'Bahasa Indonesia':'Bahasa Inggris'):fields[id[3]]||(finals[id]?'Game akhir kelas':jenisTauhid[id[0]]||jenisKarya[id[0]]||'Bengkel Kila')
const dialog=k=>lines[k]||barisTanda(k)||barisKarya(k)
const play=id=>'#/jelajah/'+id
const card=id=>'#/tanda/'+id
const journal=id=>'#/jurnal/'+subjectOf(id)+'/'+id
let records
const style=name=>{
  if(document.querySelector('link[data-jalur="'+name+'"]'))return
  const link=document.createElement('link')
  link.rel='stylesheet';link.href='/jalur/'+name+'.css';link.dataset.jalur=name
  document.head.append(link)
}
function qr(id){
  const bytes=atob(codes[id])
  let d=''
  for(let n=0;n<1089;n++)if(bytes.charCodeAt(n>>3)&(128>>(n%8)))d+='M'+(n%33)+' '+Math.floor(n/33)+'h1v1h-1z'
  return `<svg viewBox="-4 -4 41 41" width="132" height="132" shape-rendering="crispEdges" role="img" aria-label="QR ${id}"><rect x="-4" y="-4" width="41" height="41" fill="white"/><path d="${d}"/></svg>`
}
function sheet(id){
  const info=units[id]||pelajaran[id]||bahasa[id]||tauhid[id]||karya[id]
  const [verses,reports=[]]=rujukanTauhid[id]||rujukanKarya[id]||rujukanKarya[id[0]]||rujukan[id.slice(0,2)]
  const refs=verses.map(a=>'QS '+a.surah+' '+a.nomorSurah+':'+a.ayat).concat(
    reports.map(r=>tauhid[id]?namaRiwayat(r):r.replace('bukhari:','Sahih Bukhari ').replace('muslim:','Sahih Muslim ')))
  return `<section class="jl-sheet">
    <div><div class="eyebrow">${gradeName(+id[1])} · ${field(id)}</div><h1>${title(id)}</h1>
    <p>${info?.question||info?.goal||'Apa yang berubah setelah kamu mencoba dua cara?'}</p></div>
    <figure>${qr(id)}<figcaption>${id}</figcaption></figure>
    <div><h3>Bersama pendamping</h3><p>${info?.home||'Coba dua rute. Bandingkan apa yang berubah pada alat ukur.'}</p></div>
    ${(bahasa[id]?['Kata yang aku susun atau dengar','Satu kalimat buatanku']:id[0]==='I'?['Gambar benda yang tadi aku pakai, tanpa menggambar nabi dan malaikat','Satu hal yang mau aku kerjakan bersama Ayah atau Ibu']:tauhid[id]?['Gambar bagian yang paling aku ingat, tanpa menggambar nabi dan sahabat','Satu hal yang mau aku lakukan karena kisah ini']:labKila(id)?['Dugaanku sebelum mencoba','Gambar yang terjadi waktu aku mencoba',karya[id].tanya]:karya[id]?['Gambar yang tadi kamu buat',karya[id].tanya]:pelajaran[id]?['Gambarkan benda yang kamu pakai','Apa yang dapat kita lakukan di rumah?']:['Dugaanku sebelum mencoba','Dua hasil yang aku amati','Apa yang akan kuubah?']).map(s=>`<div class="jl-write">${s}</div>`).join('')}
    <small>Rujukan pendamping · ${refs.join(' · ')}<br>Bahan belajar ini masih menunggu telaah ahli.</small>
  </section>`
}
function narrator(main,sound,signal){
  let last=[],token=0
  const output=main.querySelector('[data-caption]'),speaker=main.querySelector('[data-ulang]'),skip=main.querySelector('[data-skip]')
  function stop(){
    token++
    sound.stop()
    if(skip)skip.hidden=true
  }
  function caption(line){
    return potret(line.role,main.dataset.faces==='off')+'<span><b>'+line.role[0].toUpperCase()+line.role.slice(1)+'</b> '+line.text+'</span>'
  }
  async function queue(ids,manual=false,silent=false){
    if(signal.aborted||!speaker||!ids.length)return
    stop()
    last=ids
    const current=token
    if(silent||(!manual&&(!sound.teacher||navigator.userActivation?.hasBeenActive===false))){
      output.innerHTML=caption(dialog(ids.at(-1)))
      return
    }
    for(const key of ids){
      const line=dialog(key)
      if(!line)throw Error('Baris dialog tidak dikenal '+key)
      output.innerHTML=caption(line)
      skip.hidden=false
      const pending=line.clip?sound.dialogue(speaker,line,manual):new Promise(r=>setTimeout(r,1200+line.text.length*62)),stamp=sound.generation
      await pending
      if(current!==token||signal.aborted)return
      if(stamp!==sound.generation||document.hidden)break
    }
    skip.hidden=true
  }
  if(speaker){
    speaker.onclick=()=>queue(last,true)
    skip.onclick=stop
    // Dua jendela bisa tetap terlihat berdampingan saat pendamping membuka sumber.
    window.addEventListener('blur',stop,{signal})
    main.addEventListener('click',event=>{
      if(event.target.closest('.th-sumber a'))stop()
    },{signal})
  }
  signal.addEventListener('abort',stop)
  return {stop,generation:()=>sound.generation,say:(...ids)=>queue(ids.flat()),cue:(...ids)=>queue(ids.flat(),false,true)}
}
export function openPath({path,main,page,icon,sound,toast,openLesson,escapeText}){
  let storage
  try{storage=localStorage}catch{}
  records??=openRecords(storage,()=>toast('Progres tersimpan selama halaman ini terbuka.'))
  const {done,load,get,last}=records
  const controller=new AbortController(),{signal}=controller
  const [,mode,key,sub]=path.split('/')
  const isMap=Object.hasOwn(book,mode)
  const isJournal=mode==='jurnal'
  const subject=isMap?mode:isJournal?key:subjectOf(key||'')
  const valid=Object.hasOwn(book,subject)&&(
    isMap?/^\/[a-z]+(\/[0-6])?$/.test(path):
    isJournal?(!sub||(ids.includes(sub)&&subjectOf(sub)===subject))&&path.split('/').length<=4:
    ids.includes(key)&&sub===undefined)
  let cleanup,detach,voice
  const api={destroy(){controller.abort();cleanup?.();detach?.();delete main.dataset.faces}}
  const link=(url,label,primary=false)=>`<a href="${url}" class="btn${primary?'':' outline'}">${label}</a>`
  const back=(href,label='Kembali')=>`<a class="back" data-jalur-back href="${href}">${icon('back',17)} ${label}</a>`
  if(path==='/tilawah'){
    style('tauhid')
    const koleksi=daftar.map(({surah,awal,akhir})=>ayat(nama[surah],surah,awal===akhir?String(awal):awal+'–'+akhir))
    page('Tilawah',`${menu('tauhid',icon)}<section class="jl-book jl-read jl-tilawah">
      ${back('#/tauhid','Tauhid')}
      <div><div class="eyebrow">Yasser Al-Dosari · Hafs</div><h1>Tilawah</h1>
      <p>Dengarkan bersama pendamping. Simpan ${daftar.length} bacaan sekaligus untuk diputar tanpa internet.</p></div>
      <div class="jl-actions"><button class="btn" data-pack disabled>Periksa paket</button><span role="status" data-download></span></div>
      <div class="jl-pilih">
        <button aria-label="Bacaan sebelumnya">${icon('back')}</button>
        <select aria-label="Pilih surah dan ayat">${koleksi.map(a=>`<option${a.nomorSurah===112?' selected':''}>${escapeText(labelAyat(a).slice(3))}</option>`).join('')}</select>
        <button aria-label="Bacaan berikutnya">${icon('right')}</button>
      </div>
      <div class="th-sumber" aria-live="polite"></div>
      <small>Rekaman asli dari MP3Quran. Bacaan masih menunggu pemeriksaan dengar.</small>
    </section>`)
    const pilih=main.querySelector('.jl-pilih select')
    const ganti=()=>{
      sound.stop()
      main.querySelector('.th-sumber').innerHTML=ayatHtml(koleksi[pilih.selectedIndex])
    }
    pilih.onchange=ganti
    main.querySelectorAll('.jl-pilih button').forEach((b,i)=>b.onclick=()=>{
      pilih.selectedIndex=(pilih.selectedIndex+(i?1:-1)+koleksi.length)%koleksi.length
      ganti()
    })
    ganti()
    usePack(main,'Y89',signal)
    cleanup=()=>sound.stop()
    return api
  }
  if(!valid){
    page('Kode tidak dikenal','<div class="loading">Kode tidak ditemukan. '+back('#/','Pilih pelajaran')+'</div>')
    return api
  }
  const audioBar=`<div class="jl-audio"><div data-caption aria-live="polite"></div><button data-ulang aria-label="Dengarkan lagi">${icon('sound')}</button><button data-skip hidden>Lewati</button></div>`
  const render=(name,content)=>{
    page(name,content)
    // Peta dan Tanda juga menampilkan potret pembicara, tanpa tombol ganti mode.
    const button=main.querySelector('[data-polos]')
    if(button)detach=initFaces(main,button,()=>openLesson(play(key)))
    else main.dataset.faces=facesVisible()?'on':'off'
    voice=narrator(main,sound,signal)
  }
  const tile=(id,fromJournal=false)=>{
    const p=get(id),open=canPlay(id,done)
    const hint=fromJournal?'Baca Tanda':p.complete?'Selesai':!open?'Lihat syarat':Object.keys(p.state).length?'Lanjut':'Mulai'
    return `<article class="jl-tile" data-kind="${id[0]==='B'?'L':id[3]||id[0]}">
      <a href="${fromJournal?card(id):play(id)}"><img src="/jalur/potret/${id}.webp" alt="" width="640" height="400" loading="lazy" decoding="async"><div><small>${id[0]==='R'?gradeName(+id[1]):field(id)} · ${id}</small><h3>${title(id)}</h3>
      <span>${p.done?icon('check',16):''} ${hint} ${icon('right',15)}</span></div></a>
      ${fromJournal?'':`<a class="jl-paper" href="#/lembar/${id}" aria-label="Lembar dan unduhan ${id}">${icon('book',19)} Lembar &amp; unduhan</a>`}
    </article>`
  }
  style('tauhid')
  if(isMap&&subject==='ruang'){
    const g=+(key??last(subject)?.[1]??0),semua=Object.keys(karya).filter(id=>id[0]==='R'),progress=semua.filter(done).length,go='R'+g
    render(book[subject],`${menu(subject,icon)}<section class="jl-book">${back('#/','Matematika')}
      <header class="jl-cover ruang">
        <div class="jl-judul"><div class="eyebrow">Matematika · ${gradeName(g)}</div><h1>${title(go)}</h1><p>${karya[go].goal}</p>
        <div class="jl-actions">${link(play(go),done(go)?'Buka lagi':Object.keys(get(go).state).length?'Lanjut':'Mulai',true)}${link('#/jurnal/ruang','Jurnal Tanda')}</div></div>
        <div class="jl-art" aria-hidden="true"><img src="/jalur/potret/${go}.webp" alt="" width="640" height="400"></div>
      </header>
      <div class="jl-title"><h2>Semua kelas</h2><b>${progress} dari ${semua.length} selesai</b></div>
      <div class="jl-list">${semua.map(id=>tile(id)).join('')}</div>${audioBar}
    </section>`)
    voice.cue(go+'-pesan')
    return api
  }
  if(isMap){
    const recent=last(subject),g=+(key??recent?.[1]??0)
    const iman=subject==='tauhid',kata=subject==='bahasa',group=activityIds(subject,g),entry=group[0]
    const hero=kata?group.map(k=>bahasa[k].goal).join(' '):iman?temaTauhid[g][1]:units[entry].intro
    const progress=group.filter(done).length
    const resume=recent&&group.includes(recent)&&!get(recent).complete?recent:null
    const go=resume||group.find(id=>!done(id))||entry
    render(book[subject],`${menu(subject,icon)}<section class="jl-book">
      <header class="jl-cover ${subject}">
        <div class="jl-judul"><div class="eyebrow">${book[subject]}</div>
        <h1>${kata?(g<3?'Susun suku kata, lalu kalimat':'Ayo berbahasa Inggris'):iman?temaTauhid[g][0]:units[entry].story}</h1><p>${hero}</p>
        <div class="jl-actions">${link(play(go),resume?'Lanjut '+resume:progress===group.length?'Buka lagi':progress?'Lanjut belajar':'Mulai belajar',true)}
        ${link('#/jurnal/'+subject,'Jurnal Tanda')}
        ${iman?link('#/tilawah','Tilawah'):''}
        ${recent&&!group.includes(recent)?link(play(recent),'Lanjut '+recent):''}</div></div>
        <div class="jl-art" aria-hidden="true"><img src="/jalur/potret/${go}.webp" alt="" width="640" height="400"></div>
      </header>
      <div class="jl-title"><h2>Pilih jenjang</h2><small>Pratinjau untuk belajar bersama pendamping</small></div><nav class="jl-grades" aria-label="Pilih jenjang">${Array.from({length:7},(_,i)=>`<a href="#/${subject}/${i}" aria-label="${gradeName(i)}" aria-current="${i===g?'page':'false'}">${i?'<span>Kelas </span>'+i:'PAUD'}</a>`).join('')}</nav>
      <div class="jl-title"><h2>${gradeName(g)}</h2><b>${progress} dari ${group.length} selesai</b></div>
      ${subject==='ipa'?`<div class="jl-title"><h2>Lab Kila</h2><small>Pencet, geser, lalu lihat dari dekat</small></div><div class="jl-list">${group.filter(labKila).map(id=>tile(id)).join('')}</div><div class="jl-title"><h2>Percobaan dan perakitan</h2></div>`:''}
      <div class="jl-list">${group.filter(id=>id[0]!=='T'&&!labKila(id)).map(id=>tile(id)).join('')}</div>
      ${subject==='ipa'?`<div class="jl-title"><h2>Bengkel Kila</h2><small>Merakit dan memperbaiki dengan tangan</small></div><div class="jl-list">${tile('T'+g)}</div>`:''}${audioBar}
    </section>`)
    voice.say(kata?'BU-1':iman?'UI-03':'UI-02')
    return api
  }
  if(isJournal){
    const found=ids.filter(id=>subjectOf(id)===subject&&done(id))
    render('Jurnal Tanda',`<section class="jl-book">${back(sub?play(sub):'#/'+subject)}
      <h1>Jurnal Tanda</h1>
      <div class="jl-actions"><button class="btn outline" data-action="journal">Matematika</button>
      ${link('#/jurnal/ipa','IPA',subject==='ipa')}${link('#/jurnal/tauhid','Tauhid',subject==='tauhid')}${link('#/jurnal/bahasa','Bahasa',subject==='bahasa')}${link('#/jurnal/ruang','Ruang',subject==='ruang')}</div>
      <p>${found.length?'Buka kembali pengamatan dan renunganmu.':'Setelah satu kegiatan selesai, Tandanya bisa dibuka di sini.'}</p>
      <div class="jl-list">${found.map(id=>tile(id,true)).join('')}</div></section>`)
    return api
  }
  const id=key,g=+key[1],p=get(id),group=activityIds(subject,g)
  const exit=()=>openLesson(mapOf(id))
  if(mode==='lembar'){
    render(title(id),`<section class="jl-book">${back(mapOf(id),'Peta')}
      <div class="jl-actions">${link(play(id),'Buka kegiatan',true)}<button class="btn outline" data-print>Cetak</button><button class="btn outline" data-pack disabled>Periksa paket</button><span role="status" data-download></span></div>
      ${sheet(id)}${audioBar}</section>`)
    main.querySelector('[data-print]').onclick=()=>window.print()
    usePack(main,id,signal,()=>voice.say('UI-14'))
    voice.cue('UI-06')
    return api
  }
  if(!canPlay(id,done)){
    render(title(id),`<section class="jl-book">${back(mapOf(id),'Peta')}<h1>${title(id)}</h1>
      <p>Lengkapi empat kegiatan IPA ${gradeName(g)} untuk membuka garasi. Yang masih perlu dicoba</p>
      <div class="jl-list">${labIds(g).filter(k=>!done(k)).map(k=>tile(k)).join('')}</div></section>`)
    return api
  }
  if((mode==='tanda'&&p.done)||p.complete){
    const next=group.find(k=>!done(k))||(g<6?activityIds(subject,g+1)[0]:null)
    const ready=next&&finals[next]&&canPlay(next,done)
    const result=load(id)
    const alat=typeof result.punya==='boolean'&&bekal(id,result,done)
    render('Tanda · '+title(id),`<section class="jl-book jl-read">
      ${back(mapOf(id),'Peta')}<div class="eyebrow">Tanda · ${gradeName(g)}</div><h1>${title(id)}</h1>
      ${audioBar}
      <div class="jl-actions">
        ${next?link(play(next),ready?'Main '+title(next):'Lanjut · '+title(next),true):''}
        ${link('#/jurnal/'+subject,'Jurnal Tanda')}
        <button class="btn outline" data-again>Main lagi</button>
      </div>
      ${units[id]&&typeof result.evidence==='string'?'<p class="jl-evidence">Catatanku · '+escapeText(result.evidence)+'</p>':''}
      ${alat?'<p data-bekal>'+alat.nama+(alat.punya?' milik tim sudah disimpan.':' pinjaman sudah dikembalikan.')+'</p>':''}
      ${tauhid[id]?tandaTauhid(id):karya[id]?tandaKarya(id):tanda(id,result)}
    </section>`)
    main.querySelector('[data-again]').onclick=()=>{
      // Bahasa punya dua set. Catatan terakhirnya sudah menunjuk set berikutnya.
      records.save(id,bahasa[id]?p.state:{},false,true)
      openLesson(play(id))
    }
    main.querySelector('.th-sumber details')?.addEventListener('toggle',event=>{
      if(event.target.open)voice.stop()
    },{signal})
    const end=tauhid[id]||karya[id]?[id+'-pesan',id+'-tanya']:suaraTanda(id)
    if(units[id]&&labIds(g).every(done))end.push('S'+g+'-'+(g<4?16:20))
    if(ready)end.push('UI-'+(11+g))
    if(finals[id])voice.cue(...end)
    else voice.say(...end)
    return api
  }
  if(bahasa[id]||tauhid[id]||karya[id]){
    // Bahasa, Ruang, game Tauhid dan kisah memakai rangka layar penuh yang sama dengan Halaman dan bonus.
    let layar
    cleanup=()=>layar?.destroy()
    page(title(id),tunggu(bahasa[id]?'Menyiapkan kereta…':'Menyiapkan tempatnya…'))
    import('../bonus/bonus.mjs').then(({openBonus})=>{
      if(signal.aborted)return
      if(!p.damaged)records.save(id,p.state)
      layar=openBonus({path,main,sound,toast,openLesson,escapeText,pelajaran:{id,mode:tauhid[id]?'kisah':labKila(id)?'coba':karya[id]?'karya':'bahasa',judul:title(id),pulang:mapOf(id),state:p.state,
        save:state=>{if(!signal.aborted)records.save(id,state)},
        finish:state=>{if(signal.aborted)return;records.save(id,state,true);openLesson(card(id))}}})
    }).catch(error=>{
      console.error(error)
      if(!signal.aborted)main.innerHTML='<p class="loading">Kegiatan belum bisa dibuka. Coba sambungkan internet dan muat ulang.</p>'
    })
    return api
  }
  const type=finals[id]?'final':units[id]?'lab':'tauhid'
  const plain=()=>main.dataset.faces==='off'
  style(type)
  if(type!=='final')style('panggung')
  render(title(id),`<div class="jl-head">${back(mapOf(id),'Peta')}<b>${title(id)}</b>
    <a href="#/lembar/${id}" aria-label="Lembar dan unduhan">${icon('download')}</a>
    <button data-polos></button><a href="${journal(id)}" aria-label="Jurnal Tanda">${icon('book')}</a></div>
    ${audioBar}<div id="ruang-jalur" data-kind="${type}" tabindex="-1"></div>`)
  const root=main.querySelector('#ruang-jalur')
  root.innerHTML=tunggu('Menyiapkan mejanya…')
  const start=async()=>{
    try{
      const {mount}=await (type==='lab'?import('./lab.mjs'):type==='tauhid'?import('./bengkel.mjs'):import('./final.mjs'))
      if(signal.aborted)return
      const alat=bekal(id,p.state,done)
      const catat=state=>alat?{...state,punya:alat.punya}:state
      const context={id,signal,state:p.state,plain:plain(),variant:p.variant,exit,done,load,alat,
        journal:()=>openLesson(journal(id)),line:key=>lines[key],...voice,
        fx:key=>!signal.aborted&&sound.play(key),
        save:state=>{if(!signal.aborted)records.save(id,catat(state))},
        finish:state=>{
          if(signal.aborted)return
          records.save(id,catat(state??get(id).state),true)
          openLesson(card(id))
        }}
      if(!p.damaged)records.save(id,catat(p.state))
      cleanup=mount(root,context)
      if(p.damaged)toast('Catatan ini tidak terbaca. Kita mulai dari titik aman.')
    }catch(error){
      console.error(error)
      if(!signal.aborted)root.innerHTML=`<p class="loading">Kegiatan belum bisa dibuka. Coba sambungkan internet dan muat ulang.</p>`
    }
  }
  start()
  return api
}
