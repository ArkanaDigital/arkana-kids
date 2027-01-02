// Rangka Lab Kila: percobaan bebas dengan tombol, tuas dan benda yang digeser. Tiap benda bisa dilihat dari dekat, lalu lewat kaca pembesar.
// Tiap lab satu berkas di coba/. Naskahnya di coba-naskah.mjs.
import {Vector3} from '../petualangan/mesin/tiga.mjs'
import {muatGaya} from '../petualangan/lingkungan.mjs'
import {gambarTebak,ikonLab} from './coba-ikon.mjs'
import {buatLensa} from './coba/lensa.mjs'
import {jari} from './jari.mjs'
import {ambilSoal} from './karya-suara.mjs'

const {min,max,hypot,round}=Math
const V=p=>p?.isVector3?p.clone():p?.isObject3D?p.getWorldPosition(new Vector3()):new Vector3(...p)

export async function mount(alat,L,ctx){
  const {id}=ctx,{bunyi,sound,signal,ikon,escapeText}=alat,tegak=innerHeight>innerWidth*1.05,rendah=innerHeight<430
  const [lab,isi]=await Promise.all([import('./coba/'+id.toLowerCase()+'.mjs'),ambilSoal(id),muatGaya('/jalur/coba.css')])
  if(signal.aborted)return
  const opsi={angkat:24,...lab.panggung({tegak,rendah})},bersih=[]
  // Ruang untuk takarir di atas; bilah bawah diukur sendiri karena isinya berganti.
  const ruangAtas=()=>innerHeight<520&&innerWidth>innerHeight?64:innerWidth<350?140:122
  const D=await alat.dunia(L,{longgar:1.01,...opsi,aman:()=>({atas:ruangAtas(),bawah:max(opsi.bawah||0,L.bawah.offsetHeight+4)})})
  if(!D)return
  const {M}=D
  let ke=isi.misi[ctx.state.soal]?ctx.state.soal:0,mati=false,S=null,tugas=null,beres=null,lanjut=null,fokus=null,ucapan=0,sentuh=performance.now(),contohKini=null,menebak=false,bebas=false
  const dilihat=new Set(Array.isArray(ctx.state.lihat)?ctx.state.lihat:[]),simpan=soal=>ctx.save({soal,lihat:[...dilihat]})

  L.bawah.classList.add('cb-bawah')
  L.bawah.innerHTML=`<div class="cb-misi"><span class="cb-titik" aria-hidden="true"></span><button class="cb-tugas" data-tugas></button><button class="cb-bulat" data-petunjuk aria-label="Petunjuk">${ikon('lampu',24)}</button><button class="cb-lanjut" data-lanjut hidden>Lanjut ${ikon('kanan',20)}</button></div>
    <div class="cb-dekat" hidden><button data-kembali aria-label="Kembali">${ikon('kiri',22)}<span>Kembali</span></button><strong></strong><button data-dalam aria-pressed="false">${ikonLab('kaca',24)}<span>Lebih dalam</span></button></div>
    <div class="cb-tebak" hidden></div><div class="cb-kendali"></div>`
  const q=s=>L.bawah.querySelector(s),baris={misi:q('.cb-misi'),dekat:q('.cb-dekat'),tebak:q('.cb-tebak'),kendali:q('.cb-kendali')}
  const muat=new ResizeObserver(()=>{if(!S)return;M.kam.aturAman({bawah:max(opsi.bawah||0,L.bawah.offsetHeight+4),atas:ruangAtas()});M.kam.ulang()})
  muat.observe(L.bawah)
  const tata=()=>{
    const selesai=!bebas&&!q('[data-lanjut]').hidden
    baris.dekat.hidden=!fokus||menebak;baris.misi.hidden=menebak||!!fokus&&!selesai;baris.tebak.hidden=!menebak;baris.kendali.hidden=menebak
    L.el.toggleAttribute('data-dekat',!!fokus);L.el.toggleAttribute('data-menebak',menebak)
  }

  // --- Kendali: tekan, tahan, sakelar, geser ---
  const kendali=new Map()
  function pasangKendali(daftar){
    baris.kendali.innerHTML=daftar.map(o=>{
      const nama=escapeText(o.nama),w=`style="--w:${o.warna||'#e2553d'}"`
      if(o.jenis==='geser')return `<label class="cb-geser" ${w} data-kotak="${o.kode}"><span>${nama}</span><span class="cb-rel">${o.kiri?ikonLab(o.kiri,24):''}<input type="range"${o.tengah?' data-tengah':''} data-kendali="${o.kode}" min="${o.min??0}" max="${o.maks??100}" step="${o.langkah||1}" value="${o.nilai??0}" aria-label="${nama}">${o.kanan?ikonLab(o.kanan,24):''}</span></label>`
      if(o.jenis==='sakelar')return `<button class="cb-sakelar" ${w} data-kotak="${o.kode}" data-kendali="${o.kode}" role="switch" aria-checked="${!!o.nilai}"><i>${o.ikon?ikonLab(o.ikon,22):''}</i><span>${nama}</span></button>`
      return `<button class="cb-tekan" ${w} data-kotak="${o.kode}" data-kendali="${o.kode}" data-jenis="${o.jenis}"><i>${ikonLab(o.ikon,30)}</i><span>${nama}</span></button>`
    }).join('')
    for(const o of daftar){
      const e=baris.kendali.querySelector(`[data-kendali="${o.kode}"]`),k={...o,e,nilai:o.nilai??(o.jenis==='geser'?o.min??0:false)}
      kendali.set(o.kode,k)
      const ubah=n=>{if(n===k.nilai&&o.jenis!=='tekan')return;k.nilai=n;tergugah();o.ubah?.(n)}
      if(o.jenis==='geser'){
        const lukis=()=>{const a=o.min??0,b=o.maks??100;const n=(k.nilai-a)/(b-a);e.style.setProperty('--k',n);if(o.tengah){e.style.setProperty('--a',Math.min(.5,n));e.style.setProperty('--b',Math.max(.5,n));e.toggleAttribute('data-kurang',n<.5)}e.setAttribute('aria-valuetext',o.baca?o.baca(k.nilai):String(k.nilai))}
        k.lukis=lukis;lukis()
        let klik=k.nilai
        e.addEventListener('input',()=>{ubah(+e.value);lukis();const b=(o.maks??100)-(o.min??0);if(Math.abs(k.nilai-klik)>=(o.langkah>b/12?o.langkah:b/12)){klik=k.nilai;bunyi.main('klik',{kuat:.18,laju:.9+.5*(k.nilai-(o.min??0))/b})}},{signal})
      }else if(o.jenis==='tahan'){
        const tekan=e1=>{if(k.nilai||e.disabled)return;e1.preventDefault?.();sound.prepare?.();e.classList.add('turun');bunyi.main('klik',{kuat:.35});ubah(true)},naik=()=>{if(!k.nilai)return;e.classList.remove('turun');ubah(false)}
        e.addEventListener('pointerdown',x=>{try{e.setPointerCapture(x.pointerId)}catch{}tekan(x)},{signal})
        for(const n of ['pointerup','pointercancel','lostpointercapture','blur'])e.addEventListener(n,naik,{signal})
        e.addEventListener('keydown',x=>{if((x.key===' '||x.key==='Enter')&&!x.repeat)tekan(x)},{signal});e.addEventListener('keyup',naik,{signal})
        e.addEventListener('contextmenu',x=>x.preventDefault(),{signal})
        k.naik=naik
      }else e.addEventListener('click',()=>{
        sound.prepare?.();bunyi.main(o.jenis==='sakelar'?'klik':'taruh',{kuat:.4})
        if(o.jenis==='sakelar'){const n=!k.nilai;e.setAttribute('aria-checked',n);ubah(n)}else ubah(true)
      },{signal})
      atur(o.kode,o)
    }
  }
  /** Ubah kendali dari dalam lab. Tidak memanggil ubah(). */
  function atur(kode,{nilai,mati:m,nama,sembunyi}={}){
    const k=kendali.get(kode)
    if(nilai!==undefined&&nilai!==k.nilai){k.nilai=nilai;if(k.jenis==='geser'){k.e.value=nilai;k.lukis()}else if(k.jenis==='sakelar')k.e.setAttribute('aria-checked',!!nilai)}
    if(m!==undefined&&k.e.disabled!==!!m){k.e.disabled=!!m;if(m)k.naik?.()}
    if(nama)k.e.closest('[data-kotak]').querySelector('span').textContent=nama
    if(sembunyi!==undefined)k.e.closest('[data-kotak]').hidden=sembunyi
  }

  // --- Lihat dekat dan kaca pembesar ---
  let lensa
  function lihat(k){
    if(mati||menebak||fokus===k||!S.benda[k])return
    lensa.tutup();fokus=k;tergugah();bunyi.main('pita',{kuat:.25});tata()
    const b=S.benda[k];baris.dekat.querySelector('strong').textContent=isi.benda[k][0];q('[data-dalam]').setAttribute('aria-pressed','false')
    bingkaiDekat()
    dilihat.add(k);simpan(min(ke,isi.misi.length-1));pin.get(k)?.e.classList.add('sudah')
    b.lihat?.();P.kata(k+'-1')
  }
  const sudut=[[-1,-1,1],[1,-1,1],[-1,1,-1],[1,1,-1]]
  const bingkaiDekat=()=>{const b=S.benda[fokus],r=b.r||.5;D.bingkai(()=>{const c=V(typeof b.titik==='function'?b.titik():b.titik||b.g);return sudut.map(([x,y,z])=>new Vector3(c.x+x*r,c.y+y*r,c.z+z*r*.5))},{angkat:b.angkat??min(opsi.angkat,22),putar:(typeof b.putar==='function'?b.putar():b.putar)||0,dekat:.55,longgar:1.06,rebah:null})}
  function kembali(){
    if(!fokus)return
    const k=fokus;fokus=null;lensa.tutup();tata();S.benda[k].usai?.();D.bingkai(opsi.titik,{angkat:opsi.angkat,putar:opsi.putar||0,rebah:opsi.rebah,dekat:3.2})
    bunyi.main('pita',{kuat:.18,laju:.8});M.bangun(4)
  }
  function dalam(){
    const b=S.benda[fokus],buka=!lensa.terbuka
    q('[data-dalam]').setAttribute('aria-pressed',buka);tergugah()
    if(buka){lensa.buka(b.lensa,()=>V(typeof b.titik==='function'?b.titik():b.titik||b.g));bunyi.main('gelas',{kuat:.35,laju:1.2});b.dalam?.();P.sudahDalam=fokus;P.kata(fokus+'-2')}
    else{lensa.tutup();bunyi.main('gelas',{kuat:.2,laju:.9})}
  }

  // --- Contoh jari ---
  const tengah=e=>{const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}
  const layar=p=>D.diLayar(V(p))
  function urai(l){
    if(!l)return null
    const cari=s=>{const e=L.el.querySelector(s);return e&&!e.disabled&&e.offsetParent!==null?e:null}
    if(l.lihat){if(fokus)return fokus===l.lihat?null:urai({tombol:'[data-kembali]'});const u=urai({tombol:`[data-benda="${l.lihat}"]`});return u&&{...u,halus:!!S.benda[l.lihat].halus}}
    if(l.dalam)return lensa.terbuka?null:urai({tombol:'[data-dalam]'})
    if(l.seret){if(fokus)return urai({tombol:'[data-kembali]'});return {jenis:'seret',dari:layar(l.seret[0]),ke:layar(l.seret[1])}}
    if(l.geser){
      const e=cari(`[data-kendali="${l.geser}"]`);if(!e)return null
      const r=e.getBoundingClientRect(),a=+e.min,b=+e.max,x=n=>r.x+17+(r.width-34)*(n-a)/(b-a)
      return {jenis:'geser',dari:[x(+e.value),r.y+r.height/2],ke:[x(l.ke),r.y+r.height/2]}
    }
    const e=cari(l.tombol||`[data-kendali="${l.tekan||l.tahan||l.sakelar}"]`)
    return e&&{jenis:l.tahan?'tahan':'tekan',dari:tengah(e),lama:l.lama}
  }
  const langkahKini=()=>{
    if(!q('[data-lanjut]').hidden)return {tombol:'[data-lanjut]'}
    if(menebak)return {tombol:'.cb-tebak button'}
    return tugas?.langkah?.()
  }
  function tunjukkan(){
    const l=urai(langkahKini())
    if(!l)return
    contohKini?.()
    const r=L.el.getBoundingClientRect(),e=document.createElement('div'),[x,y]=[l.dari[0]-r.left,l.dari[1]-r.top],[x1,y1]=l.ke?[l.ke[0]-r.left,l.ke[1]-r.top]:[x,y]
    e.className='ks-jari';e.innerHTML=jari;L.el.append(e)
    const T=(p,q,s)=>`translate(${p-14}px,${q-4}px) scale(${s})`
    const a=e.animate?.(l.ke?[{opacity:0,transform:T(x,y,1.25)},{opacity:1,transform:T(x,y,1),offset:.18},{opacity:1,transform:T(x1,y1,1),offset:.8},{opacity:0,transform:T(x1,y1,1.2)}]:
      l.jenis==='tahan'?[{opacity:0,transform:T(x,y,1.3)},{opacity:1,transform:T(x,y,.9),offset:.2},{opacity:1,transform:T(x,y,.9),offset:.85},{opacity:0,transform:T(x,y,1.2)}]:
      [{opacity:0,transform:T(x,y,1.3)},{opacity:1,transform:T(x,y,1.15),offset:.3},{opacity:1,transform:T(x,y,.92),offset:.5},{opacity:1,transform:T(x,y,1.12),offset:.7},{opacity:0,transform:T(x,y,1.2)}],{duration:l.ke||l.jenis==='tahan'?1900:1300,iterations:2,easing:'ease-in-out'})
    const habis=contohKini=()=>{a?.cancel();e.remove();if(contohKini===habis)contohKini=null}
    if(a)a.onfinish=habis;else setTimeout(habis,2600)
  }
  const tergugah=()=>{sentuh=performance.now();M.bangun(20)}
  L.el.addEventListener('pointerdown',()=>{tergugah();contohKini?.()},{signal,capture:true})
  const jam=setInterval(()=>{if(!document.hidden&&(tugas||menebak)&&!fokus&&performance.now()-sentuh>12000&&!contohKini&&!M.uji){sentuh=performance.now();tunjukkan()}},1000)

  L.bawah.addEventListener('click',e=>{
    const ada=s=>e.target.closest(s)
    if(ada('[data-petunjuk]')){sound.prepare?.();tunjukkan()}
    else if(ada('[data-lanjut]'))lanjut?.()
    else if(ada('[data-kembali]'))kembali()
    else if(ada('[data-dalam]'))dalam()
    else if(ada('[data-tugas]')){const k=ke<isi.misi.length?'m'+(ke+1)+'-tugas':'bebas';P.kata(k)}
  },{signal})

  const ulang=new Map()
  const P={D,M,L,id,tegak,rendah,bunyi,sound,isi,Vector3,signal,sudahDalam:null,
    get mati(){return mati||signal.aborted},get fokus(){return fokus},get misi(){return ke},get diterangkan(){return lensa.terbuka},
    rakit:(fn,letak,induk)=>D.rakit(fn,letak,induk),
    tulis(teks,[x,y,z],{rx=0,ry=0,induk=D.isi,...o}={}){const t=M.angka.tulisan(teks,o);t.position.set(x,y,z);t.rotation.set(rx,ry,0);induk.add(t);return t},
    pendar:(...a)=>D.pendar(...a),
    /** Benda yang digeser tangan. Ketukan singkat tetap membuka lihat dekat. o: tarik dari dunia.mjs, ditambah benda, jika, jangkau. */
    seret(g,{benda,jika,jangkau=60,mulai,lepas,...tarik}){D.atur(g,{jika:()=>!menebak&&(!jika||jika()),jangkau,ketuk:()=>benda&&lihat(benda),
      tarik:{...tarik,mulai(x){tergugah();sound.play('take');mulai?.(x)},lepas(p,x){tergugah();lepas?lepas(p,x):x.turun()},
      // Sentuhan yang dibatalkan peramban sama dengan dilepas di tempat semula.
      batal(){lepas?.(g.position,{turun(){},kembali(){}})}}})},
    atur,nilai:k=>kendali.get(k).nilai,
    main:(n,o)=>bunyi.main(n,o),
    /** Bunyi berulang selama nyala benar, misalnya air mengalir atau mesin. */
    dengung(nama,nyala,{kuat=.3,laju=1}={}){const h=ulang.get(nama);if(nyala&&!h)ulang.set(nama,bunyi.main(nama,{kuat,laju,ulang:true}));else if(!nyala&&h){h();ulang.delete(nama)}},
    percik:(p,o)=>M.percik(V(p),o),
    jeda:ms=>L.tidur(ms/(M.laju||1)),
    async kata(...kode){const g=++ucapan;for(const k of kode.flat().filter(Boolean)){const b=isi.baris[k];if(!b)throw Error('Baris '+id+' '+k);if(await L.ucap(b)===false||g!==ucapan)return false}return true},
    lihat,kembali,tergugah
  }

  // --- Dunia lab ---
  lensa=buatLensa(P);P.lensa=lensa
  S=lab.bangun(P)
  pasangKendali(S.kendali)
  const pin=new Map()
  for(const [k,[nama]] of Object.entries(isi.benda)){
    const b=S.benda[k];if(!b)throw Error('Benda '+id+' '+k)
    for(const g of [b.g].flat().filter(Boolean))if(!b.seret)D.atur(g,{jangkau:b.jangkau||34,jika:()=>!menebak,ketuk:()=>lihat(k)})
    const e=document.createElement('button');e.className='cb-pin'+(b.halus?' cb-halus':'')+(dilihat.has(k)?' sudah':'');e.dataset.benda=k;e.setAttribute('aria-label','Lihat '+nama+' dari dekat');e.innerHTML='<i>'+ikonLab('kaca',20)+'</i>';e.onclick=()=>{sound.prepare?.();lihat(k)}
    L.el.insertBefore(e,L.bawah);pin.set(k,{e,b,x:0,y:0})
  }
  D.ketukKosong=()=>{if(fokus)kembali()}
  bersih.push(M.sebelumGambar(()=>{
    const r=D.canvas.getBoundingClientRect(),atas=ruangAtas()-8,bawah=r.height-L.bawah.offsetHeight-2,ada=[]
    for(const p of pin.values()){
      const tampil=!fokus&&!menebak&&(!p.b.jika||p.b.jika())
      if(tampil){
        const c=V(p.b.pin?(typeof p.b.pin==='function'?p.b.pin():p.b.pin):typeof p.b.titik==='function'?p.b.titik():p.b.titik||p.b.g),[x,y]=D.diLayar(c,r)
        p.x=x-r.left;p.y=y-r.top;p.ya=c.project(M.kamera).z<1&&p.x>-20&&p.x<r.width+20&&p.y>atas-30&&p.y<bawah+30
        p.x=max(24,min(r.width-24,p.x));p.y=max(atas+22,min(bawah-22,p.y))
        if(p.ya&&(!p.b.halus||p.b.seret))ada.push(p)
      }else p.ya=false
    }
    // Tanda yang berdekatan saling menggeser supaya semuanya bisa dipencet. Benda halus yang bisa diseret tetap di tempatnya, tanda lain yang menyingkir.
    for(let n=0;n<4;n++)for(let i=0;i<ada.length;i++)for(let j=i+1;j<ada.length;j++){const a=ada[i],b=ada[j],dx=b.x-a.x||.1,dy=b.y-a.y,d=hypot(dx,dy);if(d<46){const s=(46-d)/d,ka=a.b.halus?0:b.b.halus?1:.5,kb=b.b.halus?0:a.b.halus?1:.5;a.x-=dx*s*ka;a.y-=dy*s*ka;b.x+=dx*s*kb;b.y+=dy*s*kb}}
    for(const p of pin.values()){if(p.e.hidden===p.ya)p.e.hidden=!p.ya;if(p.ya)p.e.style.transform=`translate(${round(p.x)}px,${round(p.y)}px)`}
  }))
  bersih.push(M.tiapTokoh((dt,t)=>{
    if(performance.now()-sentuh<45000)M.bangun(1)
    S.tiap?.(dt,t);lensa.tiap(dt,t)
    if(fokus&&S.benda[fokus].ikut)M.kam.ulang()
    if(tugas&&beres&&tugas.cek())beres()
  }))

  const titik=()=>{q('.cb-titik').innerHTML=isi.misi.map((_,i)=>`<i class="${i<ke?'ya':i===ke?'kini':''}"></i>`).join('')}
  const pil=(teks,tebakan)=>{titik();q('[data-tugas]').innerHTML=`<b>${escapeText(teks)}</b>${tebakan?`<small>Tebakanmu: ${escapeText(tebakan)}</small>`:''}`;q('[data-tugas]').classList.remove('cb-baru');void q('[data-tugas]').offsetWidth;q('[data-tugas]').classList.add('cb-baru')}
  /** Tebakan apa pun diterima. Yang dicari adalah kebiasaan menebak sebelum mencoba. */
  const tebak=(m,n)=>new Promise(ok=>{
    menebak=true;if(fokus)kembali();tata()
    const urut=(id.charCodeAt(0)+ +id[1]+n)%2?[1,0]:[0,1]
    baris.tebak.innerHTML=`<p>Tebak dulu, ya</p><div>${urut.map(i=>`<button data-k="${i}">${m.gambar?gambarTebak(m.gambar[i]):''}<span>${escapeText(m.opsi[i])}</span></button>`).join('')}</div>`
    baris.tebak.onclick=async e=>{
      const b=e.target.closest('button[data-k]');if(!b||!menebak)return
      baris.tebak.onclick=null;sound.prepare?.();sound.play('take');b.classList.add('pilih');await P.jeda(450);menebak=false;tata();ok(+b.dataset.k)
    }
    P.kata('m'+(n+1)+'-tebak');M.bangun(4)
  })
  async function jalan(){
    for(;ke<isi.misi.length;ke++){
      const n=ke,m=isi.misi[n],s=S.misi[n]
      simpan(n);titik();tergugah()
      let pilihan=null
      if(m.tebak){pilihan=await tebak(m,n);if(P.mati)return}
      s.siap?.();pil(m.ringkas,pilihan===null?'':m.opsi[pilihan]);tata()
      P.kata('m'+(n+1)+'-tugas')
      await new Promise(r=>{beres=r;tugas=s})
      tugas=beres=null
      if(P.mati)return
      await s.sesudah?.();if(P.mati)return
      sound.play('right');P.percik(s.titik?typeof s.titik==='function'?s.titik():s.titik:opsi.pusat||[0,.8,0],{jumlah:18,sebar:1.8,naik:2.4});for(const t of ['kila','tera'])if(D.tokoh[t]?.akar.visible)D.senang(t,1.4)
      q('[data-lanjut]').hidden=false;q('[data-petunjuk]').hidden=true;tata()
      const bicara=P.kata(pilihan===null?null:pilihan===0?'cocok':'beda','m'+(n+1)+'-jelas',n||dilihat.size?null:'ketuk')
      await new Promise(r=>{lanjut=r;signal.addEventListener('abort',r,{once:true});if(M.uji?.laju>1)bicara.then(r)})
      lanjut=null;if(P.mati)return
      L.diam();ucapan++;q('[data-lanjut]').hidden=true;q('[data-petunjuk]').hidden=false;if(fokus)kembali();tata()
    }
    // Setelah tiga misi anak bebas mencoba; halaman Tanda dibuka saat ia menekan Selesai.
    titik();simpan(0);sound.play('win');D.rayakan?.();pil('Bebas mencoba');S.bebas?.()
    const b=q('[data-lanjut]');b.innerHTML='Selesai '+ikon('bintang',20);b.hidden=false;b.classList.add('cb-usai');q('[data-petunjuk]').hidden=true;bebas=true;tata();P.kata('bebas')
    await new Promise(r=>{lanjut=r})
    if(!P.mati)ctx.finish({soal:0,lihat:[...dilihat]})
  }
  tata();titik()
  bunyi.siapkan('klik','taruh','pita','gelas',...(S.bunyi||[]))
  await D.mulai()
  if(signal.aborted)return
  if(L.kanvas.bonus)L.kanvas.bonus.lab={S,P,total:isi.misi.length,get ke(){return ke},get bebas(){return bebas},langkah:()=>urai(langkahKini()),lihat,kembali,dalam}
  tergugah()
  jalan().catch(e=>{if(!P.mati)console.error(e)})
  return ()=>{mati=true;clearInterval(jam);muat.disconnect();contohKini?.();for(const f of ulang.values())f();for(const f of bersih)f();lensa.buang();S.buang?.()}
}
