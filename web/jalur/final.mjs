import {awal,misi,mulai,tiba,pembatas} from './final-misi.mjs'
import {teras,clamp} from './final-model.mjs'
import {kendali,maju} from './final-kendali.mjs'

const kode=(id,n)=>id+'-'+String(n).padStart(2,'0')
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const judul=['Dua ketukan di balik kabut','Lonceng yang ketiga','Garis yang kembali']
const tujuan=['Antarkan peti tanpa melewati 28 °C dan terangi kedua dermaga.','Cari sumber tetesan, hidupkan pompa dan jaga aliran ke hilir.','Pimpin tiga kendaraan dan pulang bersama tanpa mengeruhkan teluk.']
const misiKelas=['S4-F','S5-F','S6-F']
function laporan(ctx,k){
  const satu=id=>{
    const list=ctx.load(id)?.records
    if(!Array.isArray(list))return ''
    return list.filter(r=>['lux','heat','pump','brake','starch','slope','route'].includes(r?.tool)).slice(-2)
      .map(r=>escape(id+' · '+r.params+' · '+r.result)+'<br>').join('')
  }
  const isi=satu(misiKelas[k-4])+(k===6?satu('S6-B')+satu('S6-E'):'')
  return (isi||['Sampel latihan A dan B sama terang. Suhu naik 4 dan 2 °C.<br>','Latihan · 1 L per 10 detik = 6 L per menit.<br>','Latihan · permukaan dapat mengubah jarak rem.<br>'][k-4])
}

// Penyimpanan berasal dari perangkat, bukan dari naskah. Tolak nilai asing
// sebelum menggunakannya pada alat, nomor dialog, atau markup.
function aman(state,id){
  if(state?.id!==id||state.versi!==1||![0,1,2].includes(state.v))return false
  if(typeof state.scene!=='string'||!state.scene.length)return false
  if(state.scene==='jalan'&&!state.jalan)return false
  if(state.jalan&&(!Number.isFinite(state.jalan.p)||state.jalan.p<0||state.jalan.p>1))return false
  function valid(v){
    if(typeof v==='string')return v.length<100&&!/[<>&"']/.test(v)
    if(typeof v==='number')return Number.isFinite(v)&&Math.abs(v)<=10000
    if(!v||typeof v==='boolean')return true
    return Object.values(v).every(valid)
  }
  return valid(state)
}

export function mount(root,ctx){
  const {id,signal}=ctx,k=+id[1],baru=()=>awal(id,ctx.variant,ctx.alat?.punya??false)
  let s=aman(ctx.state,id)?structuredClone(ctx.state):baru()
  let latihan=null
  if(aman(s.latihan,id)){
    latihan=s
    s=latihan.latihan
    delete latihan.latihan
  }
  if(s.jalan)s.jalan.speed=0
  let jeda=s.scene!=='awal'?'lanjut':null,atas=false,yaw=0,tinggi=0,auto=false
  let aksi=[],antre=[],hint=[],suara=0,bicara=false,teks='',demo='',dunia,hilang=false,putaran,stop=false
  const lab=laporan(ctx,k)
  const angka=(nama,n,min,max,step,set,unit='')=>'<div class="fn-setel"><b>'+nama+'</b>'+
    btn('−',()=>set(Math.max(min,n-step)),'','Kurangi '+nama)+'<output>'+n+unit+'</output>'+btn('+',()=>set(Math.min(max,n+step)),'','Tambah '+nama)+'</div>'
  function btn(label,run,kelas='',nama=''){
    const no=aksi.push(run)-1
    return '<button type="button" data-fn="'+no+'" class="'+kelas+'"'+(nama?' aria-label="'+nama+'"':'')+(kelas==='utama'?' data-fn-utama':'')+
      (kelas==='pilih'?' aria-pressed="true"':'')+'>'+label+'</button>'
  }
  const utama=(t,run)=>btn(t,run,'utama')
  function pilih(nama,list,index,run){
    return '<div class="fn-pilih"><b>'+nama+'</b>'+list.map((n,i)=>btn(n,()=>run(i),index===i?'pilih':'',nama+' · '+n)).join('')+'</div>'
  }
  const narasi=n=>typeof n==='string'?n:kode(id,n)
  function bilang(...ns){antre=ns.map(narasi)}
  function simpan(){
    if(signal.aborted||stop)return
    const data=latihan?{...latihan,latihan:s}:s
    ctx.save(data)
  }
  function diam(){
    suara++
    bicara=false
    ctx.stop()
  }
  function baca(){
    if(!antre.length||stop||signal.aborted)return
    const daftar=antre
    antre=[]
    const vers=++suara
    bicara=true
    if(!jeda)s.dialog=daftar
    simpan()
    const skip=root.parentElement.querySelector('[data-skip]')
    ctx.say(...daftar).finally(()=>{
      if(vers!==suara||signal.aborted||stop)return
      bicara=false
      if(skip===document.activeElement||!document.activeElement||document.activeElement===document.body)fokusAwal()
    })
    if(pad.mode==='stik'&&skip&&!skip.hidden)pad.fokus(skip)
  }
  function pusat(){
    yaw=tinggi=0
    atas=false
    dunia?.bangun()
  }
  function go(scene,...ns){
    s.scene=scene
    s.petunjuk=0
    demo=''
    teks=''
    auto=false
    pad.nol()
    pusat()
    bilang(...ns)
  }
  function jalan(jenis,fase,target,...ns){
    s.jalan={jenis,fase,target,p:0,lajur:0,speed:0,belok:0,terjauh:0,gerbang:0}
    if(['panas','pendek','teduh'].includes(jenis)){
      s.jalan.dasar=s.panaskan.slice()
      if(jenis==='panas')s.awalTutup=s.tutup
    }
    go('jalan',...ns)
  }
  const gui={btn,pilih,angka,utama,go,bilang,jalan,lab,info:t=>teks=t,teks:n=>ctx.line(narasi(n)).text,fx:n=>ctx.fx(n),
    akhir:()=>{stop=true;ctx.finish(s)}}
  const manual=()=>{auto=false}
  const bergerak=()=>!jeda&&s.scene==='jalan'&&s.jalan.p<1&&!s.jalan.tengah
  function kamera(x,y){
    if(jeda)return
    yaw+=x;tinggi=clamp(tinggi+y,-2,4)
    dunia?.bangun()
  }

  root.dataset.finalPlay=id
  root.innerHTML='<div class="fn-game"><div class="fn-dunia"><canvas data-fn-tekan="kamera" aria-label="Lintasan tiga dimensi"></canvas>'+
    '<div class="fn-hud"></div><div class="fn-input"></div><div class="fn-mini" hidden></div></div>'+
    '<div class="fn-sisi"><div class="fn-tools"></div><div class="fn-alat"></div><p class="fn-nota" role="status"></p>'+
    '<p class="fn-cara"></p></div></div>'
  const $=q=>root.querySelector(q)
  const prompt=$('.fn-alat'),hud=$('.fn-hud'),note=$('.fn-nota'),alat=$('.fn-input'),menu=$('.fn-tools'),petunjuk=$('.fn-cara')
  function skema(mode){
    root.dataset.fnMode=mode
    petunjuk.textContent=mode==='stik'?'Stik · × pilih · ○ kembali · L1/R1 alat · R2 uji · □ peta · Options jeda':
      mode==='papan'?'Panah atau WASD untuk bergerak. Tab memilih, Enter memakai. Esc untuk jeda.':
      'Geser layar untuk melihat. Gerakkan tuas atau ketuk tujuan untuk berkendara.'
  }
  function pusatkan(){
    pusat()
    if(!jeda&&s.scene==='latih-alat'){s.pusat=true;bilang('PS-07')}
  }
  const pad=kendali(root,{signal,manual,kamera,pusat:()=>{
    pusatkan()
    if(antre.length)tampil()
  },jalan:bergerak,skema,jeda:alasan=>{
    if(jeda&&!alasan)lanjut()
    else if(!jeda||alasan==='putus')pause(alasan)
  },peta:()=>{if(!jeda){atas=!atas;dunia?.bangun()}}})
  skema('sentuh')
  function pause(alasan='jeda'){
    if(signal.aborted||stop)return
    diam()
    jeda=alasan
    if(s.jalan)s.jalan.speed=0
    auto=false
    pad.nol()
    dunia?.jeda()
    if(alasan==='putus')bilang('PS-09','PS-10')
    if(alasan==='pemetaan')bilang('PS-11')
    tampil()
  }
  function lanjut(){
    diam()
    jeda=null
    pad.nol()
    if(s.dialog?.length&&s.dialog.every(n=>ctx.line(n)?.role))ctx.cue(...s.dialog)
    dunia?.lanjut()
    tampil()
  }
  function latih(){
    if(!latihan)latihan=s
    s=baru()
    jeda=null
    dunia?.lanjut()
    jalan('latihan',0,'Lingkaran latihan',pad.mode==='stik'?'PS-03':'PS-01','PS-02','PS-04','PS-05')
  }
  function kembali(){
    s=latihan
    latihan=null
    pad.nol()
    auto=false
    pusat()
    jeda=null
    dunia?.lanjut()
  }
  function bantu(){
    const n=Math.min(s.petunjuk++,2)
    const idHint=hint[n]||['UI-07','UI-08','UI-09'][n]
    if(typeof idHint==='function'){demo=idHint();bilang('UI-09')}
    else{
      bilang(idHint)
      demo=n===2?'Contoh · geser satu takik, lalu bandingkan hasilnya.':ctx.line(narasi(idHint)).text
    }
  }
  function latihanAlat(){
    return {judul:'Selaraskan dua garis',hint:['PS-06','PS-07','UI-09'],
      isi:'<p>Hentikan kendaraan. Pusatkan kamera. Geser tanda ke angka 2, lalu uji.</p>'+
        btn('Pusatkan kamera',pusatkan)+
        angka('Tanda',s.cap||0,0,4,1,i=>s.cap=i)+
        utama('Uji tanda',()=>{
          if(s.cap!==2||!s.pusat)return bilang('PS-07')
          go('latih-akhir','PS-08')
        })}
  }
  function mengemudi(){
    const j=s.jalan
    const jud=j.p===1?'Tiba di '+j.target:j.target
    if(j.tengah)return {judul:'Pos tengah',isi:'<p>Periksa turunan di depan. Sela '+s.sela+' m, laju '+s.laju+' m/s.</p>'+
      utama('Lanjut ke suar',()=>{j.tengah=false;j.cek=true})}
    if(j.p===1)return {judul:jud,isi:utama(latihan?'Buka alat latihan':k===5?'Tambatkan Lipat':'Buka pos',()=>{
      if(latihan)go('latih-alat','PS-06')
      else tiba(s,gui)
    })}
    const panas=j.dasar?'<p>Jaga suhu ≤ 28 °C. Paparan dihitung sesuai jarak tempuh.</p>':''
    return {judul:jud,hint:[pad.mode==='stik'?'PS-03':'PS-01','PS-02','PS-04'],
      isi:panas+(j.jenis==='tepi'?'<p>Pelankan sebelum arsiran. Batas aman 2 m/s.</p>'+pembatas(s,gui):'')+
        utama('Menuju '+j.target,()=>{auto=true;ctx.fx('engine')})+
        btn('Pusatkan',pusat)+btn('Gerbang terakhir',()=>{j.lajur=0;j.p=[0,.31,.66][j.gerbang];j.speed=0;auto=false;pusat()})}
  }
  function halaman(){
    if(jeda){
      const pesan={lanjut:'Lanjut dari tempat terakhir?',putus:'Stik terputus. Sambungkan atau lanjut lewat sentuh.',diam:'Kendaraan dihentikan.',pemetaan:'Pemetaan belum dikenal. Coba arah, silang dan lingkaran atau gunakan sentuh.',grafis:'Grafis terputus. Lanjutkan dengan peta atau coba 3D lagi.'}
      return {judul:'Jeda',isi:'<p>'+(pesan[jeda]||'Alat dan catatanmu tetap tersimpan.')+'</p>'+
        (jeda==='pemetaan'?'<p class="fn-cek">Tekan tombol untuk memeriksa nomor.</p>':'')+utama('Lanjut',lanjut)+(hilang?btn('Coba 3D lagi',()=>{muatDunia();lanjut()}):'')+
        (latihan?btn('Kembali ke misi',kembali):btn('Latihan kendali',latih))+
        btn('Jurnal',ctx.journal)+btn('Ke peta kelas',ctx.exit)}
    }
    if(s.scene==='awal')return {judul:judul[k-4],isi:'<p>'+tujuan[k-4]+'</p>'+
      (ctx.alat?'<p data-bekal>'+ctx.alat.nama+(s.punya?' milik tim.':' pinjaman. Kita kembalikan setelah misi.')+'</p>':'')+
      utama('Mulai misi',()=>{ctx.fx(k===4?'double':'bell');mulai(s,gui)})+btn('Latihan kendali',latih)+
      '<p class="fn-kecil">Simulasi fiksi. Alat dan angka hanya untuk belajar di sini.</p>'}
    if(s.scene==='jalan')return mengemudi()
    if(s.scene==='latih-alat')return latihanAlat()
    if(s.scene==='latih-akhir')return {judul:'Kendali siap',isi:'<p>Buka jeda untuk melihat jurnal. Kembali di sini untuk menyelesaikan latihan.</p>'+utama('Kembali ke misi',kembali)}
    return misi(s,gui)
  }
  function fokusAwal(){
    if(pad.mode==='stik'||pad.mode==='papan')pad.fokus(prompt.querySelector('button'))
  }
  let scene,refresh=0
  function tampil(){
    if(signal.aborted||stop)return
    const lama=document.activeElement?.dataset?.fn
    aksi=[]
    let page
    try{
      page=halaman()
      if(!page)throw Error('Catatan tidak lengkap')
    }catch{
      s=baru()
      jeda=null
      page=halaman()
      teks='Catatan ini tidak terbaca. Mulai dari pos awal.'
    }
    hint=page.hint||[]
    prompt.innerHTML='<small>SIMULASI · '+(latihan?'LATIHAN':id+' / '+(s.v+1))+'</small><h2>'+page.judul+'</h2>'+page.isi
    menu.innerHTML=jeda?'':btn('Ⅱ Jeda',()=>pause())+btn('Peta',()=>atas=!atas)+btn('Petunjuk',bantu)+(latihan?btn('Lewati latihan',kembali):'')
    const aktif=bergerak()
    // Jangan melepas elemen yang masih menangkap jari saat panel di sebelahnya berubah.
    if(aktif!==alat.hasChildNodes())alat.innerHTML=aktif?'<div class="fn-stik" data-fn-tekan="tuas" aria-label="Tuas kemudi"><i></i></div><button tabindex="-1" data-fn-tekan="rem">Rem</button><button tabindex="-1" data-fn-tekan="gas">Gas</button>':''
    note.textContent=teks||demo
    prompt.classList.toggle('fn-sorot',!!demo&&s.petunjuk>1)
    if(demo&&s.petunjuk>=3)note.insertAdjacentHTML('beforeend','<span class="fn-demo" aria-hidden="true"><i></i></span>')
    hud.hidden=!aktif
    const baru=jeda||s.scene+(s.jalan?.p===1?'-tiba':'')+(s.jalan?.tengah?'-cek':'')
    const sama=scene===baru
    scene=baru
    root.dataset.fnScene=scene
    if(!sama)prompt.scrollTop=0
    simpan()
    if(pad.mode==='stik'||pad.mode==='papan'){
      const tujuan=sama&&lama?root.querySelector('[data-fn="'+lama+'"]'):null
      if(tujuan)pad.fokus(tujuan)
      else fokusAwal()
    }
    dunia?.bangun()
    refresh=0
    baca()
  }
  root.addEventListener('click',e=>{
    const b=e.target.closest('[data-fn]')
    if(!b||!root.contains(b)||stop)return
    if(bicara&&b.closest('.fn-alat')&&!jeda){
      diam()
      note.textContent='Dialog dilewati. Pilih lagi untuk melanjutkan.'
      return
    }
    diam()
    demo=teks=''
    aksi[+b.dataset.fn]?.()
    tampil()
  },{signal})
  function detak(dt,input){
    const j=s.jalan,jenis=j.jenis
    const laju=jenis==='tepi'||jenis==='luar'?s.laju:jenis==='kembali'&&s.cara===2?2:5
    const gate=j.gerbang
    maju(j,{...input,otomatis:auto},dt,laju)
    if(gate!==j.gerbang){ctx.fx('knock');simpan()}
    if(j.dasar){
      const ruas=jenis==='teduh'?'TPTP':'PP'
      const grafik=teras(j.dasar.at(-1),s.tutup,ruas,j.terjauh*ruas.length)
      s.panaskan=j.dasar.concat(grafik.slice(1))
      if(grafik.at(-1)>28){go('lewat',16);tampil();return}
      if(grafik.at(-1)>=26&&!s.ingatan&&j.p<1){
        s.ingatan=true
        bilang(15)
        baca()
      }
    }
    if(j.p>=.5&&jenis==='luar'&&!j.cek){
      j.tengah=true
      j.speed=0
      auto=false
      pad.nol()
      tampil()
      return
    }
    if(j.p>=.52&&jenis==='tepi'&&!j.cek){
      j.cek=true
      s.indeks+=j.speed>2?3:1
      if(s.indeks>3){go('keruh',19);tampil();return}
    }
    if(j.p===1){
      ctx.fx('bell')
      auto=false
      pad.nol()
      tampil()
    }
  }
  let lalu=0,sisa=0,saveAt=0,bidik=0
  function putar(now){
    if(signal.aborted||stop)return
    putaran=requestAnimationFrame(putar)
    const dt=Math.min(.12,(now-lalu)/1000)
    lalu=now
    const input=pad.baca(now)
    if(jeda||document.hidden||document.querySelector('dialog[open]'))return
    if(s.scene==='cermin'&&Math.abs(input.x)>.15&&!bicara){
      if(now>=bidik){
        s.sudut=clamp(s.sudut+Math.sign(input.x),0,90)
        s.kunci=false
        bidik=now+230-150*Math.abs(input.x)
        tampil()
      }
    }else if(input.x||input.y)kamera(input.x*dt*2.6,input.y*dt*3)
    const aktif=bergerak()
    if(aktif&&!bicara&&!root.parentElement.querySelector('[data-skip]:not([hidden])')){
      sisa+=dt
      while(sisa>=1/60&&bergerak()&&!bicara){
        detak(1/60,input)
        sisa-=1/60
      }
      if(now-saveAt>450&&s.jalan.speed){simpan();saveAt=now}
    }
    if(aktif&&now-refresh>75){
      const j=s.jalan
      hud.textContent=(j.tersangkut?'Geser ke tengah · ':'')+Math.round(j.p*100)+'% · '+Math.abs(j.speed).toFixed(1)+' m/s · '+j.gerbang+'/2 ▯'+
        (j.dasar?' · '+s.panaskan.at(-1).toFixed(1)+' °C':'')+(auto?' · Dipandu':'')
      refresh=now
    }
    if(dunia)dunia.ubah(s,aktif&&!!s.jalan.speed,yaw,tinggi,ctx.plain,atas)
    else{
      const p=s.jalan?.p||0
      $('.fn-mini').style.setProperty('--laju',(10+p*78)+'%')
      $('.fn-mini').style.setProperty('--belok',(50+(s.jalan?.lajur||0)*12)+'%')
    }
  }
  const mini=$('.fn-mini')
  let urutan=0
  async function muatDunia(){
    const n=++urutan
    mini.hidden=false
    mini.innerHTML='<span>Pos tujuan</span><i></i><b>Gerbang 2</b><b>Gerbang 1</b>'
    let canvas=$('canvas')
    try{
      const {dunia:buat}=await import('./final-dunia.mjs')
      if(signal.aborted||stop||n!==urutan)return
      if(hilang){canvas.replaceWith(canvas.cloneNode());canvas=$('canvas')}
      dunia=buat(canvas,k,()=>{
        if(signal.aborted||stop)return
        hilang=true
        mini.hidden=false
        dunia?.tutup()
        dunia=null
        pause('grafis')
      })
      hilang=false
      mini.hidden=true
      dunia.ubah(s,false,yaw,tinggi,ctx.plain,atas)
      if(jeda)requestAnimationFrame(()=>{if(jeda)dunia?.jeda()})
    }catch{
      dunia?.tutup()
      dunia=null
      hilang=true
      mini.hidden=false
      note.textContent='3D belum tersedia. Peta lintasan tetap bisa dimainkan.'
    }
  }
  bilang(jeda?'UI-04':kode('UI',11+k))
  tampil()
  muatDunia()
  putaran=requestAnimationFrame(putar)
  window.addEventListener('pagehide',simpan,{signal})
  return ()=>{
    stop=true
    cancelAnimationFrame(putaran)
    pad.nol()
    dunia?.tutup()
    delete root.dataset.finalPlay
  }
}
