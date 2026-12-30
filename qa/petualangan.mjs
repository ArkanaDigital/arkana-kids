// Uji satu episode petualangan di peramban sungguhan. Waktu dimajukan sendiri, jadi hasilnya selalu sama.
//
//   node qa/petualangan.mjs E01 main            mainkan sampai tamat lewat tombol dan penyelesai naskah
//   node qa/petualangan.mjs E01 jari            selesaikan tiap babak dengan seret, ketuk dan papan ketik
//                                               rinci=1 menulis tiap gerakannya
//   node qa/petualangan.mjs E01 rupa            potret tiap langkah menjadi satu lembar gambar
//   node qa/petualangan.mjs E01 beban           panggilan gambar dan segitiga di tiap langkah
//   node qa/petualangan.mjs E01 pulih           tinggalkan lalu lanjutkan, putuskan gambar 3D lalu pulihkan, di tengah percobaan
//   node qa/petualangan.mjs E01 sembilan        sembilan pasang gambar dengan satu teknik dimatikan. tanpa=kabut,warna sebagian, tanpa=lembar menyusunnya
//
// Opsi kunci=nilai: l=390 t=844 mutu=sedang|hemat|tinggi arah=6 varian=0 langkah=2,4 diam=1 polos=1 tanpa=kabut keluar=folder
// Beberapa episode sekaligus: E01,E02 atau musim0 atau semua. `rupa langkah=babak gabung=1` menyatukan potretnya dalam satu lembar.
import {createRequire} from 'node:module'
import {mkdir,readFile} from 'node:fs/promises'
import {once} from 'node:events'
import {createAppServer} from '../server/index.mjs'
import {letakEpisode,muatEpisode,idEpisode} from '../web/petualangan/naskah.mjs'
const {chromium}=createRequire(import.meta.url)('playwright')

const [,,daftarId='E01',perintah='main',...sisa]=process.argv
const ringan=['main','jari','pulih'].includes(perintah)
const o={l:390,t:844,mutu:ringan?'kilat':'sedang',arah:ringan||perintah==='beban'?0:6,varian:0,keluar:'test-results/petualangan',...Object.fromEntries(sisa.map(x=>x.split('=')))}
for(const k of ['l','t','arah','varian'])o[k]=Number(o[k])
const semua=daftarId==='semua'?Array.from({length:42},(_,i)=>idEpisode(Math.floor(i/6),i%6+1)):/^musim\d$/.test(daftarId)?Array.from({length:6},(_,i)=>idEpisode(Number(daftarId[5]),i+1)):daftarId.split(',')
const mulai=Date.now(),cat=(...x)=>console.log(((Date.now()-mulai)/1000).toFixed(1).padStart(6),...x)
const saklar=['geometri','bayangan','tekstur','normal','lapuk','hias','kabut','warna','pantulan']

await mkdir(o.keluar,{recursive:true})
const app=createAppServer({publicOrigin:''})
app.listen(0,'127.0.0.1')
await once(app,'listening')
const asal=`http://127.0.0.1:${app.address().port}/`
const peramban=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,
  args:process.env.FINAL_GPU==='metal'?['--use-angle=metal','--enable-gpu']:['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']})
let gagal=0

/** Pengganti waitForFunction. Cara bawaan Playwright memakai eval, yang dilarang CSP aplikasi. */
async function tunggu(p,uji,bekal,{timeout=150000}={}){
  for(const batas=Date.now()+timeout;Date.now()<batas;await new Promise(r=>setTimeout(r,80)))if(await p.evaluate(uji,bekal))return
  throw new Error('Terlalu lama menunggu '+uji)
}

/** Buka satu episode sampai dunianya siap, lalu hentikan putaran gambar supaya waktunya dipegang uji. */
async function buka(id,{tanpa=o.tanpa||'',tirai}={}){
  const {musim,bab}=letakEpisode(id)
  const c=await peramban.newContext({viewport:{width:o.l,height:o.t},deviceScaleFactor:1,hasTouch:true,reducedMotion:o.diam?'reduce':'no-preference',locale:'id-ID'})
  await c.addInitScript(`localStorage.setItem('arkana.ja1.adventure.v1',JSON.stringify({versi:1,episode:{},tanda:[],pilihan:{kunciPendamping:{nilai:true,pada:1}},terakhir:null}));
    localStorage.setItem('arkana.ja1.sound.v1',JSON.stringify({effects:false,teacher:false}));${o.polos?"localStorage.setItem('arkana.ja1.faces.v1','off');":''}`)
  const p=await c.newPage(),galat=[]
  p.setDefaultTimeout(150000)
  p.on('console',m=>{if(['error','warning'].includes(m.type())&&!/GPU stall|Automatic fallback|GL Driver Message/.test(m.text()))galat.push(m.type()+': '+m.text().slice(0,900))})
  p.on('pageerror',e=>galat.push('pageerror: '+String(e.stack).slice(0,900)))
  p.on('response',r=>{if(r.status()>=400)galat.push(r.status()+' '+r.url().replace(asal,''))})
  await p.goto(`${asal}?uji&mutu=${o.mutu}&arah=${o.arah}&varian=${o.varian}&henti${tanpa?'&tanpa='+tanpa:''}#/petualangan/${musim}/${bab}`)
  await p.waitForSelector('.pt-tirai .pt-utama')
  if(/belum bisa dibuka/.test(await p.textContent('.pt-tirai')))throw new Error(id+' dunianya gagal dibuat: '+(galat[0]||'tanpa pesan'))
  if(tirai)await p.screenshot({path:tirai})
  await p.click('.pt-tirai .pt-utama')
  await tunggu(p,'!!globalThis.petualangan?.cerita')
  await p.evaluate(()=>{
    petualangan.M.berhenti()
    globalThis.uji={
      /** Majukan waktu tanpa menggambar, lalu gambar sekali. */
      async lari(d){const M=petualangan.M;for(let t=0;t<d;t+=.1){M.detak(.0333);M.detak(.0333);M.detak(.0334);await new Promise(r=>setTimeout(r,0))}M.gambar&&M.maju(0)},
      async diam(d){const M=petualangan.M;for(let t=0;t<d;t+=.1){M.detak(.0333);M.detak(.0333);M.detak(.0334);await new Promise(r=>setTimeout(r,0))}},
      keadaan(){
        const c=petualangan.cerita,k=document.querySelector('.pt-kartu')
        return {langkah:c?.langkah,tempat:c?.tempat,mode:k.hidden?null:k.dataset.mode,tugas:document.querySelector('.pt-tugas').textContent,kata:document.querySelector('.pt-kata').textContent,oleh:k.dataset.oleh,
          panel:!!document.querySelector('.pt-panel [data-t=lanjut]'),akhir:!!document.querySelector('.pt-panel-akhir'),coba:!!c?.main,beres:!!c?.main?.beres,tombol:[...document.querySelectorAll('.pt-tombol button')].map(b=>b.dataset.aksi)}
      }
    }
  })
  return {c,p,galat,lari:d=>p.evaluate(d=>uji.lari(d),d),diam:d=>p.evaluate(d=>uji.diam(d),d),keadaan:()=>p.evaluate(()=>uji.keadaan()),
    potret:nama=>p.screenshot({path:`${o.keluar}/${nama}.png`}),tekan:async q=>{const x=await p.$(q);if(x)await x.click({timeout:4000}).catch(()=>{})}}
}

/** Lompat ke satu langkah dan lewati ucapan pembukanya sampai percobaannya bisa dimainkan. */
async function lompat(u,langkah,l,varian=o.varian){
  await u.p.evaluate(t=>{petualangan.lompat(t)},{langkah,varian,...(l.tempat?{tempat:l.tempat}:{})})
  for(let i=0;i<14;i++){
    await u.diam(.5)
    const s=await u.keadaan()
    if(l.jenis!=='coba'||s.coba&&s.mode==='coba')return
    await u.p.evaluate(()=>petualangan.cerita.maju())
  }
}
const kata=a=>a?[a.jenis,a.benda||a.wadah||a.alat,a.ke,a.nilai].filter(x=>x!==undefined).join(' '):'tidak ada'

async function main(id,u){
  let macet=0,lalu=''
  // Mode guru mati. Satu ketukan harus memutar rekaman, ketukan berikutnya menghentikannya.
  const periksaSuara=new Set(id==='E01'?['.pt-dengar','.pt-panel-tanda [data-t=dengar]']:[])
  for(let i=0;i<400;i++){
    const s=await u.keadaan(),t=JSON.stringify([s.langkah,s.mode,s.kata,s.tugas,s.panel])
    macet=t===lalu?macet+1:0;lalu=t
    if(macet>14){await u.p.evaluate(()=>uji.lari(0));await u.potret(id+'-macet');throw new Error('Macet di '+t)}
    if(s.akhir){
      if(periksaSuara.size)throw new Error('Tombol suara belum diuji: '+[...periksaSuara].join(', '))
      cat(id,'tamat');return
    }
    const tombol=s.panel?'.pt-panel-tanda [data-t=dengar]':'.pt-dengar'
    if((s.panel||s.mode==='cerita')&&periksaSuara.delete(tombol)){
      const b=u.p.locator(tombol)
      await b.tap({timeout:5000})
      await u.p.waitForSelector(tombol+'[data-speaking=true]',{timeout:5000})
      await b.tap({timeout:5000})
      if(await b.getAttribute('aria-pressed')!=='false')throw new Error('Suara masih diputar: '+tombol)
    }
    if(s.panel){await u.diam(.6);await u.tekan('.pt-panel [data-t=lanjut]');await u.diam(.2);continue}
    if(s.mode==='cerita'&&s.tombol.includes('lanjut')){cat(`[${s.langkah}] ${s.oleh}: ${s.kata}`);await u.diam(.6);await u.tekan('.pt-tombol [data-aksi=lanjut]');await u.diam(.5);continue}
    if(s.mode==='jelajah'){cat(`[${s.langkah}] jalan: ${s.tugas}`);await u.diam(.6);await u.tekan('.pt-tombol [data-aksi=jalan]');await u.diam(6);continue}
    if(s.mode==='coba'&&s.coba&&!s.beres){
      const h=await u.p.evaluate(()=>{const c=petualangan.cerita,a=petualangan.soal(c.main.keadaan);if(!a)return null;const r=c.babak.kirim(a);return {a,r:r?.umpan?.kata||r?.tolak||''}})
      if(!h)throw new Error('Penyelesai naskah berhenti sebelum beres di langkah '+s.langkah)
      cat(`[${s.langkah}] ${kata(h.a)} -> ${h.r}`)
      await u.diam(1.2)
      continue
    }
    await u.diam(.8)
  }
  throw new Error('Terlalu banyak langkah')
}

/** Semua cara bermain yang dijanjikan: seret, ketuk dua kali, dan papan ketik, bergantian. */
async function jari(id,u,alur){
  const cdp=await u.c.newCDPSession(u.p),kirim=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,id:1}]})
  const ketuk=async q=>{await kirim('touchStart',q.x,q.y);await kirim('touchEnd');await u.diam(.4)}
  const seret=async(a,b)=>{await kirim('touchStart',a.x,a.y);for(let i=1;i<=8;i++)await kirim('touchMove',a.x+(b.x-a.x)*i/8,a.y+(b.y-a.y)*i/8);await u.diam(.2);await kirim('touchMove',b.x,b.y);await kirim('touchEnd')}
  for(const [i,l] of alur.entries()){
    if(l.jenis!=='coba'||o.langkah&&!o.langkah.split(',').includes(String(i)))continue
    await lompat(u,i,l)
    await u.diam(2.2)
    // Tombol −/+, Kemas dan Buka mengikuti bendanya, dan letaknya baru ditulis saat gambar dibuat.
    await u.lari(0)
    const nama=`${id} [${i}] ${l.id}`
    // Jarak antarbenda 30 px di ponsel biasa. Layar kecil dan rebah memakai batas WCAG 2.2 (24 px).
    for(const m of await u.p.evaluate(dekat=>{
      // Tiap sasaran harus bisa diraih di titik tengahnya sendiri dan tidak tertutup tulisan.
      const {M}=petualangan,S=M.sentuh,x=[],L=M.canvas.clientWidth,T=M.canvas.clientHeight,p=[]
      for(const el of document.querySelectorAll('.pt-sasaran:not([hidden])')){
        const s=S.ambil(el.dataset.id),q=s&&S.layar(s.titik())
        if(!s||s.jenis==='wadah')continue
        const c=petualangan.cerita,w=s.jenis==='benda'&&c.main.keadaan.b[s.id.slice(2)]?.[0]
        if(w&&!c.babak.terbingkai(w))continue
        if(q.x<6||q.y<6||q.x>L-6||q.y>T-6)x.push(`${el.dataset.id} di luar layar (${q.x|0},${q.y|0})`)
        else{
          const d=document.elementFromPoint(q.x,q.y)
          const g=d?.closest('.pt-gelembung')
          if(g?g.dataset.id.split(':')[1]!==s.id.slice(2):d&&d!==M.canvas&&!d.classList.contains('pt-sasaran'))x.push(`${el.dataset.id} tertutup ${g?'tombol '+g.dataset.id:d.className||d.tagName}`)
          const k=S.cari(q.x,q.y)
          if(k&&k.id!==s.id)x.push(`${el.dataset.id} direbut ${k.id}`)
        }
        for(const [n,a] of p){const j=Math.hypot(a.x-q.x,a.y-q.y);if(j<dekat)x.push(`${el.dataset.id} terlalu dekat ${n} (${j|0}px)`)}
        p.push([el.dataset.id,{x:q.x,y:q.y}])
      }
      return x
    },o.l<360||o.t<450?24:30)){cat(nama,'JANGKAUAN',m);gagal++}
    let n=0,sama=0
    for(;n<90;n++){
      // Kartu yang membesar membuat kamera membingkai ulang. Beri peramban kesempatan mengukurnya, lalu tunggu kameranya diam.
      await u.p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(r)))));await u.lari(.9)
      const s=await u.p.evaluate(()=>{const c=petualangan.cerita;if(!c.main||c.main.beres)return null;const a=petualangan.soal(c.main.keadaan);return {a,k:JSON.stringify(c.main.keadaan)}})
      if(!s)break
      // Kartu bisa berubah tinggi dan kameranya ikut bergeser, jadi sasaran berikutnya diperiksa lagi tiap giliran.
      const tutup=await u.p.evaluate(a=>{
        const {M}=petualangan,S=M.sentuh,s=S.ambil(a.alat?'a:'+a.alat:'b:'+a.benda)
        if(!s)return null
        const q=S.layar(s.titik()),d=document.elementFromPoint(q.x,q.y),g=d?.closest('.pt-gelembung')
        return g&&g.dataset.id.split(':')[1]!==s.id.slice(2)?`${s.id} tertutup tombol ${g.dataset.id}`:d&&!g&&d!==M.canvas&&!d.classList.contains('pt-sasaran')?`${s.id} tertutup ${d.className||d.tagName}`:null
      },s.a)
      if(tutup){cat(nama,'JANGKAUAN',tutup,'pada gerakan',n+1);gagal++}
      const {a}=s,cara=a.jenis==='pindah'?['seret','ketuk','kunci'][n%3]:'ketuk'
      const q=await u.p.evaluate(a=>{const {M,cerita:c}=petualangan,S=M.sentuh,L=id=>{const s=S.ambil(id);if(!s)return null;const q=S.layar(s.titik());return {x:q.x,y:q.y}};
        return {dari:L('b:'+a.benda),ke:a.ke&&(()=>{const q=S.layar(c.babak.slot(a.ke,a.slot));return {x:q.x,y:q.y}})(),alat:L('a:'+a.alat)}},a)
      if(a.jenis==='pindah'){
        if(!q.dari)throw new Error(nama+': benda tidak tampil '+a.benda)
        if(cara==='seret')await seret(q.dari,{x:q.ke.x,y:Math.min(o.t-4,q.ke.y+44)})
        else if(cara==='ketuk'){await ketuk(q.dari);const w=await u.p.evaluate(a=>{const {M,cerita:c}=petualangan,S=M.sentuh,q=S.layar(S.ambil('w:'+a.ke).titik());const r=c.babak.r.isi(a.ke),d=a.slot!==undefined&&r.find(i=>c.main.keadaan.b[i][1]===a.slot);if(d){const e=S.layar(S.ambil('b:'+d).titik());return {x:e.x,y:e.y}}return {x:q.x,y:q.y}},a);await ketuk(w)}
        else{
          // Papan ketik: fokus ke tombol kembaran lalu Enter, persis yang dipakai pembaca layar.
          await u.p.focus(`.pt-sasaran[data-id="b:${a.benda}"]`);await u.p.keyboard.press('Enter');await u.diam(.3)
          const d=await u.p.evaluate(a=>{const c=petualangan.cerita;return a.slot===undefined?null:c.babak.r.isi(a.ke).find(i=>c.main.keadaan.b[i][1]===a.slot)||null},a)
          await u.p.focus(d?`.pt-sasaran[data-id="b:${d}"]`:`.pt-sasaran[data-id="w:${a.ke}"]`);await u.p.keyboard.press('Enter')
        }
      }else if(a.jenis==='kemas')await u.tekan(`.pt-gelembung[data-id="kemas:${a.wadah}"]`)
      else if(a.jenis==='buka'){await ketuk(q.dari);await u.lari(0);await u.tekan('.pt-gelembung[data-id=buka]')}
      else if(a.jenis==='tekan')await ketuk(q.alat)
      else{
        const naik=await u.p.evaluate(a=>a.nilai>petualangan.cerita.main.keadaan.a[a.alat],a),b=await u.p.$(`.pt-gelembung[data-id="${naik?'tambah':'kurang'}:${a.alat}"]`)
        if(b)await b.click({timeout:4000}).catch(e=>cat(nama,'tombol alat tertutup',e.message.split('\n')[0]))
        else await ketuk(q.alat)
      }
      await u.diam(1.1)
      if(o.rinci)cat(nama,n+1,cara,kata(a),'→',await u.p.evaluate(()=>document.querySelector('.pt-kata').textContent))
      const lagi=await u.p.evaluate(()=>petualangan.cerita.main?JSON.stringify(petualangan.cerita.main.keadaan):'beres')
      if(lagi===s.k){
        if(++sama>2){await u.lari(0);await u.potret(`${id}-${i}-jari-gagal`);cat(nama,'GAGAL',cara,kata(a),'tidak mengubah apa pun, lihat potret');gagal++;break}
        cat(nama,'diulang:',cara,kata(a))
      }else sama=0
    }
    if(n>=90){cat(nama,'GAGAL: 90 gerakan belum beres');gagal++}
    cat(nama,'selesai dengan',n,'gerakan')
  }
}

/** Satu lembar berisi semua langkah, supaya komposisi satu episode bisa dinilai sekali lihat. */
/** `langkah=2,4` memilih nomor langkah, `langkah=babak` memilih semua percobaan dan tandanya. */
const dipilih=(i,l)=>!o.langkah||(o.langkah==='babak'?l.jenis==='coba'||l.jenis==='tanda':o.langkah.split(',').includes(String(i)))
const potretSemua=[]
async function rupa(id,u,alur){
  const f=[],ambil=async nama=>{await u.lari(0);const x=`${id}-${o.mutu==='sedang'?'':o.mutu+'-'}${nama}`;await u.potret(x);f.push(x)}
  for(const [i,l] of alur.entries()){
    if(!dipilih(i,l))continue
    await lompat(u,i,l)
    if(l.jenis==='coba'){
      await u.diam(2.4);await ambil(`${i}a-${l.id}`)
      // Keadaan akhir memperlihatkan akibat perhitungan di dunia.
      const n=await u.p.evaluate(async()=>{const c=petualangan.cerita;let n=0;while(c.main&&!c.main.beres&&n++<120){const a=petualangan.soal(c.main.keadaan);if(!a)break;const h=c.main.lakukan(a);c.babak.tampil(h.state,h.kejadian,{langsung:true})}return n})
      await u.diam(1.4);await ambil(`${i}b-${l.id}-${n}`)
    }else if(l.jenis==='tanda'){await u.diam(1.6);await u.p.evaluate(()=>{document.querySelector('.pt-panel').style.opacity=.0});await ambil(`${i}-tanda`)}
    else if(l.jenis==='jelajah'){await u.diam(2);await ambil(`${i}-jalan-${l.ke}`)}
    else for(const [n] of l.kata.entries()){
      await u.diam(n?2.6:2.2)
      if(!o.hemat||n===0||n===l.kata.length-1)await ambil(`${i}-${l.id||'cerita'}-${n}`)
      await u.p.evaluate(()=>petualangan.cerita.maju())
    }
  }
  if(o.gabung){potretSemua.push(...f);return}
  await lembar(f,`${id}-lembar${o.mutu==='sedang'?'':'-'+o.mutu}${o.l>o.t?'-rebah':''}`)
}
async function lembar(f,nama,kolom=o.l>o.t?3:6){
  const p=await peramban.newPage({viewport:{width:1500,height:900}}),g=Math.floor((1500-8*(kolom+1))/kolom)
  const isi=await Promise.all(f.map(async n=>`<figure><img src="data:image/png;base64,${(await readFile(`${o.keluar}/${n}.png`)).toString('base64')}"><figcaption>${n}</figcaption></figure>`))
  await p.setContent(`<style>body{margin:0;padding:8px;display:grid;grid-template-columns:repeat(${kolom},${g}px);gap:8px;background:#fff;font:11px sans-serif}figure{margin:0}img{width:100%;display:block}</style>${isi.join('')}`)
  await p.screenshot({path:`${o.keluar}/${nama}.png`,fullPage:true})
  await p.close()
  cat('lembar',`${o.keluar}/${nama}.png`)
}

async function beban(id,u,alur){
  for(const [i,l] of alur.entries()){
    if(l.jenis==='tanda'||!dipilih(i,l))continue
    await lompat(u,i,l);await u.diam(1.5)
    const h=await u.p.evaluate(()=>{
      const {M}=petualangan,{mutu}=M,i=M.renderer.info.render,simpan={...mutu},ukur=(bayang,cermin)=>{mutu.tiapBayang=1;mutu.tiapCermin=cermin?1:1e9;M.bayangKotor=!!bayang;M.renderer.shadowMap.needsUpdate=false;M.gambar();return [i.calls,i.triangles]}
      ukur(1,1)
      const a=ukur(0,0),b=ukur(1,0),c=ukur(0,1)
      Object.assign(mutu,simpan)
      const berat={}
      M.adegan.traverseVisible(x=>{if(!x.isMesh&&!x.isPoints)return;let q=x,n=x.name;while(!n&&q.parent){q=q.parent;n=q.name}
        const t=(x.geometry.index?.count??x.geometry.attributes.position.count)/3*(x.isInstancedMesh?x.count:1);const k=berat[n||'?']??=[0,0];k[0]++;k[1]+=t})
      return {bagi:[simpan.tiapBayang,simpan.tiapCermin],utama:a,bayang:[b[0]-a[0],b[1]-a[1]],cermin:[c[0]-a[0],c[1]-a[1]],berat:Object.entries(berat).sort((p,q)=>q[1][1]-p[1][1]).slice(0,12).map(([n,[j,t]])=>`${n} ${j}×/${Math.round(t/1000)}k`)}
    })
    // Bayangan dan pantulan tidak digambar tiap bingkai, jadi yang dihitung adalah beban rata-rata satu bingkai.
    const rata=n=>Math.round(h.utama[n]+h.bayang[n]/h.bagi[0]+h.cermin[n]/h.bagi[1]),j=rata(0),t=rata(1)
    cat(`${id} [${i}] ${l.id||l.ke||l.jenis}: ${j} panggilan, ${Math.round(t/1000)}k segitiga`,`(utama ${h.utama[0]}/${Math.round(h.utama[1]/1000)}k, bayang ${h.bayang[0]}/${Math.round(h.bayang[1]/1000)}k, cermin ${h.cermin[0]}/${Math.round(h.cermin[1]/1000)}k)`)
    if(o.rinci)console.log('       ',h.berat.join(' · '))
    if(j>320||t>450000){cat(id,'MELEBIHI ANGGARAN 320 panggilan atau 450 ribu segitiga');gagal++}
  }
}

/** Perjalanan yang ditinggalkan atau terputus harus kembali ke percobaan dan susunan yang sama. */
async function pulih(id,u,alur){
  const {musim,bab}=letakEpisode(id),potongan=()=>u.p.evaluate(()=>{const c=petualangan.cerita;return JSON.stringify([c.langkah,c.tempat,c.main?.keadaan,c.main?.riwayat?.length])})
  const coba=alur.map((l,i)=>[i,l]).filter(([,l])=>l.jenis==='coba')
  for(const [n,[i,l]] of [coba[0],coba.at(-1)].entries()){
    await lompat(u,i,l)
    await u.diam(1.5)
    // Satu gerakan yang belum menyelesaikan babak, bila ada.
    await u.p.evaluate(()=>{const c=petualangan.cerita,a=petualangan.soal(c.main.keadaan);const h=a&&c.babak.kirim(a);if(h?.beres)c.babak.tampil(c.main.batal().state,[])})
    await u.diam(1.2)
    const awal=await potongan()
    if(n===0){
      await u.p.evaluate(()=>{location.hash='#/arena/'+location.hash.split('/')[2]})
      await tunggu(u.p,()=>!document.querySelector('#petualangan'))
      await u.p.evaluate(h=>{location.hash=h},`#/petualangan/${musim}/${bab}`)
      await u.p.waitForSelector('.pt-tirai [data-aksi=lanjut]')
      await u.p.click('.pt-tirai [data-aksi=lanjut]')
    }else{
      await u.p.evaluate(()=>petualangan.M.renderer.getContext().getExtension('WEBGL_lose_context').loseContext())
      await u.p.waitForSelector('.pt-tirai [data-aksi=pulih]')
      await u.p.evaluate(()=>{globalThis.petualanganLama=petualangan.cerita})
      await u.p.click('.pt-tirai [data-aksi=pulih]')
    }
    await tunggu(u.p,()=>!!globalThis.petualangan?.cerita&&petualangan.cerita!==globalThis.petualanganLama&&document.querySelector('.pt-tirai').hidden)
    await u.p.evaluate(()=>petualangan.M.berhenti())
    for(let k=0;k<12;k++){await u.diam(.5);const s=await u.keadaan();if(s.coba&&s.mode==='coba')break;await u.p.evaluate(()=>petualangan.cerita.maju())}
    const akhir=await potongan(),kanvas=await u.p.evaluate(()=>document.querySelectorAll('#petualangan canvas').length)
    const nama=`${id} [${i}] ${l.id} ${n?'terputus':'ditinggalkan'}`
    if(awal!==akhir||kanvas!==1){gagal++;cat(nama,'BERBEDA',awal,'→',akhir,kanvas,'kanvas')}
    else cat(nama,'kembali ke susunan yang sama')
  }
}

/** Pasangan gambar dengan dan tanpa satu teknik. `tanpa=kabut,warna` hanya memotret sebagian, `tanpa=lembar` menyusun yang sudah ada. */
async function sembilan(id,alur){
  const i=Number(o.langkah??alur.findIndex(l=>l.jenis==='coba')),pilih=o.tanpa?o.tanpa.split(','):['lengkap',...saklar]
  for(const n of pilih){
    if(n==='lembar')continue
    const u=await buka(id,{tanpa:n==='lengkap'?'':n})
    await lompat(u,i,alur[i]);await u.diam(2.4);await u.lari(0)
    // Waktu simulasi tidak memajukan transisi CSS pada layar pembuka.
    await u.p.locator('.pt-tirai').waitFor({state:'hidden'})
    await u.potret(`${id}-teknik-${n}`)
    cat(id,'tanpa',n,u.galat.join(' | '))
    if(u.galat.length)gagal++
    await u.c.close()
  }
  if(!o.tanpa||pilih.includes('lembar'))await lembar(['lengkap',...saklar].map(n=>`${id}-teknik-${n}`),`${id}-sembilan`,5)
}

try{
  for(const id of semua){
    const {alur}=await muatEpisode(id)
    if(perintah==='sembilan'){await sembilan(id,alur);continue}
    const u=await buka(id,{tirai:perintah==='rupa'?`${o.keluar}/${id}-tirai.png`:''}).catch(e=>{gagal++;cat(id,'GAGAL',e.message)})
    if(!u)continue
    cat(id,'dunia siap',await u.p.evaluate(()=>petualangan.waktu.map(([n,t],i,a)=>i?`${n} ${t-a[i-1][1]}`:'').filter(Boolean).join(', ')),'ms')
    try{
      if(perintah==='main')await main(id,u)
      else if(perintah==='jari')await jari(id,u,alur)
      else if(perintah==='rupa')await rupa(id,u,alur)
      else if(perintah==='beban')await beban(id,u,alur)
      else if(perintah==='pulih')await pulih(id,u,alur)
      else throw new Error('Perintah tidak dikenal: '+perintah)
    }catch(e){gagal++;cat(id,'GAGAL',e.message)}
    for(const g of new Set(u.galat)){gagal++;cat(id,'GALAT',g)}
    await u.c.close()
  }
  if(potretSemua.length)await lembar(potretSemua,`tinjau-${semua[0]}-${semua.at(-1)}${o.l>o.t?'-rebah':''}`)
}finally{await peramban.close();app.close()}
cat(gagal?gagal+' masalah':'bersih')
process.exitCode=gagal?1:0
