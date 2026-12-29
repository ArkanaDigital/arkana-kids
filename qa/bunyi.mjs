// Mutu bunyi Petualangan di Chromium sungguhan. Semua efek dan latar dirender lewat rangkaian yang dipakai
// anak, lalu diukur. `node qa/bunyi.mjs --simpan folder` juga menulis WAV dan tabel ukurannya untuk didengar.
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {createAppServer} from '../server/index.mjs'

const {chromium}=createRequire(import.meta.url)('playwright')
const letakSimpan=process.argv.indexOf('--simpan'),folder=letakSimpan>0?process.argv[letakSimpan+1]:null
const server=createAppServer({publicOrigin:''})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--disable-webgl']})

// Berjalan di halaman: alat render dan alat ukur.
function siapkanLab(){
  const S=48000,putaran=new Set(),mulai=AudioBufferSourceNode.prototype.start
  AudioBufferSourceNode.prototype.start=function(...a){
    if(this.loop)putaran.add(this.buffer)
    return mulai.apply(this,a)
  }
  const db=v=>20*Math.log10(v+1e-9)
  function spektrum(x){
    let n=4096
    while(n<x.length&&n<65536)n*=2
    const re=new Float64Array(n),im=new Float64Array(n)
    re.set(x.subarray(0,n))
    for(let i=1,j=0;i<n;i++){
      let b=n>>1
      for(;j&b;b>>=1)j^=b
      j^=b
      if(i<j)[re[i],re[j]]=[re[j],re[i]]
    }
    for(let l=2;l<=n;l*=2)for(let k=0;k<l/2;k++){
      const c=Math.cos(2*Math.PI*k/l),s=-Math.sin(2*Math.PI*k/l)
      for(let i=k;i<n;i+=l){
        const p=i+l/2,a=re[p]*c-im[p]*s,b=re[p]*s+im[p]*c
        re[p]=re[i]-a;im[p]=im[i]-b;re[i]+=a;im[i]+=b
      }
    }
    return {n,daya:i=>re[i]**2+im[i]**2}
  }
  // Titik berat spektrum dalam Hz: makin tinggi makin terang bunyinya.
  function sentroid(x){
    const {n,daya}=spektrum(x)
    let a=0,b=0
    for(let i=1;i<n/2;i++){a+=daya(i)*i*S/n;b+=daya(i)}
    return a/b
  }
  function ukur([x,y]){
    let puncak=0,awal=-1,jumlah=0,keras=0,klik=0
    const w=.15*S,sah=x.every(Number.isFinite)&&y.every(Number.isFinite)
    for(let i=0;i<x.length;i++)puncak=Math.max(puncak,Math.abs(x[i]),Math.abs(y[i]))
    for(let i=0;i<x.length;i++){
      if(awal<0&&Math.abs(x[i])>=.1*puncak)awal=i
      jumlah+=(x[i]**2+y[i]**2)/2
      if(i>=w)jumlah-=(x[i-w]**2+y[i-w]**2)/2
      keras=Math.max(keras,jumlah)
      if(i)klik=Math.max(klik,Math.abs(x[i]-x[i-1]))
    }
    const ujung=Math.max(...x.subarray(-.05*S).map(Math.abs))
    return {sah,puncak:db(puncak),rms:db(Math.sqrt(keras/w)),awal:awal/S*1000,ujung:db(ujung),sentroid:sentroid(x),klik:klik/puncak}
  }
  const wav=([x,y])=>{
    const a=new Int16Array(x.length*2)
    for(let i=0;i<x.length;i++){a[2*i]=x[i]*32767;a[2*i+1]=y[i]*32767}
    let s=''
    const u=new Uint8Array(a.buffer)
    for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768))
    return btoa(s)
  }
  Object.assign(window,{putaran,ukur,wav,db,async render(detik,isi,biji=7){
    const {buatBunyi}=await import('/petualangan/bunyi.mjs'),{pengacak}=await import('/petualangan/logika.mjs')
    const ctx=new OfflineAudioContext(2,Math.round(detik*S),S)
    const b=buatBunyi({AudioContext:function(){return ctx},document:{hidden:false},acak:pengacak(biji),ketat:true},{enabled:true})
    if(!await b.siap())throw Error('siap() gagal')
    isi(b)
    const hasil=await ctx.startRendering()
    b.tutup()
    return [hasil.getChannelData(0),hasil.getChannelData(1)]
  }})
}

// Kumpulkan semua pelanggaran dulu supaya satu kali jalan menunjukkan semuanya.
const masalah=[],harus=(syarat,pesan)=>{if(!syarat)masalah.push(pesan)}
const bulat=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,typeof v==='number'?+v.toFixed(k==='klik'?3:1):v]))
const simpan=(nama,base64)=>{
  if(!folder)return
  const isi=Buffer.from(base64,'base64'),kepala=Buffer.alloc(44)
  kepala.write('RIFF');kepala.writeUInt32LE(36+isi.length,4);kepala.write('WAVEfmt ',8);kepala.writeUInt32LE(16,16)
  kepala.writeUInt16LE(1,20);kepala.writeUInt16LE(2,22);kepala.writeUInt32LE(48000,24);kepala.writeUInt32LE(192000,28)
  kepala.writeUInt16LE(4,32);kepala.writeUInt16LE(16,34);kepala.write('data',36);kepala.writeUInt32LE(isi.length,40)
  writeFileSync(join(folder,nama+'.wav'),Buffer.concat([kepala,isi]))
}

try{
  if(folder)mkdirSync(folder,{recursive:true})
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  const base='http://127.0.0.1:'+server.address().port+'/'
  const konteks=await browser.newContext({viewport:{width:390,height:780},isMobile:true,hasTouch:true,locale:'id-ID'})
  const page=await konteks.newPage(),galat=[]
  page.on('pageerror',e=>galat.push(e.message))
  await page.goto(base+'manifest.webmanifest')
  await page.evaluate(siapkanLab)
  const pakaiWav=!!folder

  // 1. Setiap efek dan setiap bahan.
  const efek=await page.evaluate(async pakaiWav=>{
    const {daftarBunyi,daftarBahan,racik}=await import('/petualangan/bunyi.mjs'),t={}
    for(const [nama,bahan] of [...daftarBunyi.map(n=>[n]),...daftarBahan.map(b=>['ketuk',b])]){
      const x=await render(racik(nama,{bahan}).length/32000*1.1+.3,b=>b.main(nama,{bahan}))
      t[bahan?`${nama} ${bahan}`:nama]={...ukur(x),wav:pakaiWav&&wav(x)}
    }
    return t
  },pakaiWav)
  // Bunyi yang sering berulang atau hanya mengiringi sengaja lebih pelan.
  const lirih=new Set(['seret','langkah','dekat','putar','tanda','angkat','tolak','padam','loncat'])
  for(const [nama,u] of Object.entries(efek)){
    simpan(nama.replace(' ','-'),u.wav);delete u.wav
    const [bawah,atas]=lirih.has(nama)?[-37,-22]:[-30,-17]
    harus(u.sah,`${nama}: ada nilai yang bukan angka`)
    harus(u.puncak<=-3,`${nama}: puncak ${u.puncak} dBFS`)
    harus(u.rms>=bawah&&u.rms<=atas,`${nama}: ${u.rms} dBFS di luar ${bawah}…${atas}`)
    harus(u.awal<=30,`${nama}: baru terdengar sesudah ${u.awal} ms`)
    harus(u.ujung<=-80,`${nama}: ujungnya belum sunyi, ${u.ujung} dBFS`)
  }

  // 2. Kayu paling gelap, lalu batu, logam, dan kaca paling terang. Diambil dari beberapa versi.
  const terang=await page.evaluate(async()=>{
    const {daftarBahan}=await import('/petualangan/bunyi.mjs'),t={}
    for(const bahan of daftarBahan){
      t[bahan]=0
      for(const biji of [1,2,3,4])t[bahan]+=ukur(await render(1,b=>b.main('ketuk',{bahan}),biji)).sentroid/4
    }
    return t
  })
  const urutan=['kayu','batu','logam','kaca']
  for(let i=1;i<4;i++)harus(terang[urutan[i]]>1.2*terang[urutan[i-1]],JSON.stringify(terang))

  // 3. Latar enam detik, sambungan putarannya, dan redaman saat guru bicara.
  const latar=await page.evaluate(async pakaiWav=>{
    const {daftarSuasana,daftarBahan}=await import('/petualangan/bunyi.mjs'),t={}
    for(const nama of daftarSuasana){
      const x=await render(6,b=>b.suasana(nama,{lama:.4}))
      const pelan=await render(6,b=>{b.redam(true);b.suasana(nama,{lama:.4})})
      t[nama]={...ukur(x),redam:ukur(pelan).rms-ukur(x).rms,wav:pakaiWav&&wav(await render(20,b=>b.suasana(nama)))}
    }
    for(const bahan of daftarBahan){
      const x=await render(6,b=>b.mesinHidup('m',{bahan,laju:.6}))
      t['mesin '+bahan]={...ukur(x),wav:pakaiWav&&wav(x)}
    }
    const sambungan=[...putaran].map(b=>{
      const x=b.getChannelData(0),n=x.length
      let jumlah=0
      for(let i=1;i<n;i++)jumlah+=(x[i]-x[i-1])**2
      return Math.abs(x[0]-x[n-1])/Math.sqrt(jumlah/n)
    })
    return {t,sambungan}
  },pakaiWav)
  const tengah=a=>[...a].sort((x,y)=>x-y)[a.length>>1],puncakEfek=tengah(Object.values(efek).map(u=>u.puncak))
  for(const [nama,u] of Object.entries(latar.t)){
    simpan((nama.startsWith('mesin')?'':'suasana-')+nama.replace(' ','-'),u.wav);delete u.wav
    const mesin=nama.startsWith('mesin')
    harus(u.sah,`${nama}: ada nilai yang bukan angka`)
    harus(u.rms>=(mesin?-40:-50)&&u.rms<=(mesin?-24:-32),`${nama}: ${u.rms} dBFS`)
    harus(u.puncak<=puncakEfek-(mesin?4:10),`${nama}: puncak ${u.puncak}, efek ${puncakEfek}`)
    if(!mesin)harus(u.redam<-7&&u.redam>-14,`${nama}: redam ${u.redam} dB`)
  }
  harus(latar.sambungan.length>=10,'putaran tidak tertangkap')
  harus(Math.max(...latar.sambungan)<4,`loncatan di sambungan putaran ${latar.sambungan}`)

  // 4. Keadaan terburuk: latar, tiga mesin dan semua efek sekuat-kuatnya bersamaan tetap aman di telinga.
  const ramai=await page.evaluate(async()=>{
    const {daftarBunyi}=await import('/petualangan/bunyi.mjs')
    const x=await render(4,b=>{
      b.suasana('teluk',{lama:.1})
      for(const bahan of ['air','logam','batu'])b.mesinHidup(bahan,{bahan,laju:1,kuat:1.5})
      for(let i=0;i<3;i++)for(const n of daftarBunyi)b.main(n,{kuat:1.5,tunda:.7*i})
    })
    return ukur(x)
  })
  harus(ramai.sah&&ramai.puncak<=-3,`puncak saat ramai ${ramai.puncak} dBFS`)

  // 5. Waktu nyata dengan sentuhan sungguhan: menunggu gestur, berbunyi, tidur saat dijeda dan saat suara mati.
  // Dipasang sebagai skrip awal, karena page.evaluate sendiri sudah dianggap sentuhan oleh Chromium.
  const main=await konteks.newPage()
  main.on('pageerror',e=>galat.push(e.message))
  await main.addInitScript(async()=>{
    const {buatBunyi}=await import('/petualangan/bunyi.mjs'),{connect}=AudioNode.prototype
    // Dengarkan apa yang benar-benar sampai ke pengeras suara.
    AudioNode.prototype.connect=function(ke,...a){
      if(ke instanceof AudioDestinationNode){
        window.ctx=ke.context
        window.telinga=new AnalyserNode(ke.context,{fftSize:8192})
        connect.call(this,window.telinga)
      }
      return connect.call(this,ke,...a)
    }
    window.sound={enabled:true}
    window.bunyi=buatBunyi(window,sound)
    window.terdengar=()=>{const x=new Float32Array(8192);telinga.getFloatTimeDomainData(x);return Math.max(...x.map(Math.abs))}
    for(const jenis of ['pointerdown','pointerup'])addEventListener(jenis,()=>{bunyi.siap()})
    addEventListener('click',()=>{bunyi.main('tigaKetuk')},{once:true})
    console.log('sebelum sentuhan',await bunyi.siap(),!!window.ctx)
  })
  const [pesan]=await Promise.all([main.waitForEvent('console'),main.goto(base+'manifest.webmanifest')])
  harus(pesan.text()==='sebelum sentuhan false false',`sebelum anak menyentuh layar: ${pesan.text()}`)
  await main.touchscreen.tap(100,300)
  await main.waitForFunction(()=>window.telinga&&terdengar()>.02,null,{timeout:5000,polling:30})
  await main.evaluate(()=>{bunyi.suasana('hujan',{lama:.2})})
  await main.waitForFunction(()=>terdengar()>.002&&terdengar()<.15,null,{timeout:5000})
  await main.evaluate(()=>bunyi.jeda())
  await main.waitForFunction(()=>ctx.state==='suspended')
  assert.equal(await main.evaluate(()=>bunyi.lanjut()),true)
  await main.evaluate(()=>{sound.enabled=false})
  await main.waitForFunction(()=>ctx.state==='suspended')
  assert.equal(await main.evaluate(()=>{const b=bunyi.main('letak');bunyi.tutup();return b}),false)
  await main.waitForFunction(()=>ctx.state==='closed')
  assert.deepEqual(galat,[])

  const semua=Object.fromEntries([...Object.entries(efek),...Object.entries(latar.t),['ramai',ramai]].map(([k,u])=>[k,bulat(u)]))
  if(folder)writeFileSync(join(folder,'ukuran.json'),JSON.stringify({ukuran:semua,terang:bulat(terang),sambungan:latar.sambungan},null,1))
  assert.deepEqual(masalah,[])
  const jangkau=(a,k)=>`${Math.min(...a.map(u=>u[k])).toFixed(0)}…${Math.max(...a.map(u=>u[k])).toFixed(0)}`
  const e=Object.values(efek),l=Object.entries(latar.t).filter(([n])=>!n.startsWith('mesin')).map(([,u])=>u)
  console.log(`${e.length} efek (puncak ${jangkau(e,'puncak')} dBFS, mulai ≤ ${Math.max(...e.map(u=>u.awal)).toFixed(0)} ms), ${l.length} latar (puncak ${jangkau(l,'puncak')}), saat paling ramai ${ramai.puncak.toFixed(1)} dBFS, sambungan putaran dan sentuhan pertama lulus.`)
}finally{
  await browser.close()
  server.close()
}
