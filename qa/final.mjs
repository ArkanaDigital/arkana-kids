// node qa/final.mjs [sentuh|stik] [4|5|6] [peta] [lengkap]
// Opsi lengkap memakai satu skema dari lembar pertama sampai jurnal, tanpa isian awal.
// Profil lokal baru, empat laporan IPA sintetis per kelas. Stik adalah
// simulasi Gamepad API standar. Bukan bukti pengujian PS, iOS atau Android fisik.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {existsSync} from 'node:fs'
import {join} from 'node:path'
import {once} from 'node:events'
import {createRequire} from 'node:module'
import {createAppServer} from '../server/index.mjs'
import {labIds} from '../web/jalur/progres.mjs'
import {ujiLab} from './lab.mjs'

// FINAL_RECORD menunjuk direktori bukti. Rekam hanya tab lokal dengan profil
// sintetis, tanpa audio, lewat DevTools. FFmpeg diperlukan hanya untuk opsi ini.
async function rekam(page,k){
  if(!process.env.FINAL_RECORD)return
  const berkas=join(process.env.FINAL_RECORD,'final-F'+k+'.mp4')
  assert.equal(existsSync(berkas),false,'Gunakan direktori bukti kosong agar rekaman lama tidak tertimpa.')
  const ff=spawn('ffmpeg',['-loglevel','error','-n','-f','image2pipe','-framerate','10','-vcodec','mjpeg','-i','pipe:0',
    '-an','-vf','scale=360:-2','-vcodec','libx264','-crf','26','-pix_fmt','yuv420p','-preset','veryfast','-movflags','+faststart',berkas],
    {stdio:['pipe','ignore','inherit']})
  await once(ff,'spawn')
  const end=once(ff,'exit')
  const cdp=await page.context().newCDPSession(page)
  let last
  cdp.on('Page.screencastFrame',e=>{
    cdp.send('Page.screencastFrameAck',{sessionId:e.sessionId}).catch(()=>{})
    last=Buffer.from(e.data,'base64')
  })
  await cdp.send('Page.startScreencast',{format:'jpeg',quality:85,everyNthFrame:3})
  const interval=setInterval(()=>{if(last&&!ff.stdin.writableNeedDrain)ff.stdin.write(last)},100)
  const close=()=>{clearInterval(interval);ff.stdin.end()}
  page.once('close',close)
  return async()=>{
    await cdp.send('Page.stopScreencast')
    await cdp.detach()
    // Setelah gerakan berhenti, browser belum tentu mengirim bingkai
    // statis terakhir sebelum meninggalkan halaman Tanda.
    last=await page.screenshot({type:'jpeg',quality:85})
    await page.waitForTimeout(1000)
    page.off('close',close)
    close()
    assert.equal((await end)[0],0)
  }
}
const {chromium}=createRequire(import.meta.url)('playwright')
const args=process.argv.slice(2),pad=args.includes('stik'),tanpa=args.includes('peta')
const lengkap=args.includes('lengkap')
const server=createAppServer({publicOrigin:''})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,
  args:tanpa?['--disable-webgl']:process.env.FINAL_GPU==='metal'?['--use-angle=metal','--enable-gpu']:['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']})
try{
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  const url='http://127.0.0.1:'+server.address().port+(process.env.FINAL_GPU==='metal'?'/#/':'/?uji&mutu=kilat#/')
  const page=await browser.newPage({viewport:pad?{width:1160,height:780}:{width:390,height:844},hasTouch:true,locale:'id-ID',serviceWorkers:'block'})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error'&&!tanpa)errors.push(m.text().slice(0,120))})
  await page.addInitScript(pad=>{
    localStorage.setItem('arkana.ja1.sound.v1',JSON.stringify({teacher:false,effects:false}))
    if(!pad)return
    window.stik={index:0,id:'Simulasi',mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))}
    Object.defineProperty(navigator,'getGamepads',{value:()=>[window.stik]})
    const wait=()=>new Promise(r=>requestAnimationFrame(r))
    window.pencet=async i=>{
      const button=window.stik.buttons[i]
      Object.assign(button,{pressed:true,value:1})
      await wait();await wait()
      Object.assign(button,{pressed:false,value:0})
      await wait();await wait()
    }
  },pad)
  page.setDefaultTimeout(30000)
  const nama=x=>page.getByRole('button',{name:x,exact:true})
  const lihat=async x=>nama(x).waitFor()
  const aktifkan=async b=>{
    if(process.env.FINAL_RECORD)await page.waitForTimeout(210)
    try{
      if(!pad)await b.tap()
      else await b.evaluate(async target=>{
        for(let n=0;n<64;n++){
          if(document.activeElement===target)return window.pencet(0)
          await window.pencet(13)
        }
        throw Error('Tombol tidak terjangkau dari stik')
      })
    }catch(e){
      console.error('Aksi gagal',String(b),await page.locator('#utama').innerText().catch(()=>''))
      throw e
    }
  }
  const tombol=x=>aktifkan(nama(x))
  const pilih=async(...list)=>{for(const x of list)await tombol(x)}
  const tambah=async (nama,n)=>{for(let i=0;i<n;i++)await tombol('Tambah '+nama)}
  const jalan=async(tujuan,tambat='Buka pos',tengah=false)=>{
    await tombol('Menuju '+tujuan)
    if(tengah)await pilih('Lanjut ke suar','Menuju '+tujuan)
    await tombol(tambat)
  }
  const simpan=async k=>page.evaluate(k=>JSON.parse(localStorage.getItem('arkana.jalur.v1.F'+k)),k)
  async function pulih(k){
    const sebelum=await simpan(k)
    await page.reload()
    await lihat('Lanjut')
    assert.deepEqual((await simpan(k)).state.putaran,sebelum.state.putaran)
    await tombol('Lanjut')
  }
  await page.goto(url+'ipa/4')
  if(!lengkap)await page.evaluate(async()=>{
    const {openRecords,labIds}=await import('/jalur/progres.mjs')
    const records=openRecords(localStorage)
    for(const g of [4,5,6])for(const id of labIds(g))records.save(id,{},true)
  })
  for(const k of [4,5,6].filter(k=>!args.some(a=>/^\d$/.test(a))||args.includes(String(k)))){
    if(lengkap){
      const route=labIds(k)
      await page.goto(url+'lembar/'+route[0])
      await ujiLab(page,url,route,errors,aktifkan)
      await aktifkan(page.locator('a[href="#/jelajah/F'+k+'"]'))
    }else await page.goto(url+'jelajah/F'+k)
    await lihat('Latihan kendali')
    const punya=k>4&&!!(await simpan(k-1))?.done
    if(k>4)assert.match(await page.textContent('[data-bekal]'),punya?/milik tim/:/pinjaman/)
    if(!tanpa)await page.locator('.fn-mini[hidden]').waitFor({state:'attached'})
    const stop=await rekam(page,k)
    if(stop)await page.waitForTimeout(850)
    if(k===4){
      await tombol('Latihan kendali')
      await jalan('Lingkaran latihan','Buka alat latihan')
      if(pad)await page.evaluate(()=>window.pencet(11))
      else await tombol('Pusatkan kamera')
      assert.equal((await simpan(k)).state.latihan.pusat,true)
      await tambah('Tanda',2)
      await pilih('Uji tanda','Kembali ke misi')
    }
    await tombol('Mulai misi')
    if(k===4){
      await jalan('Lingkaran lampu')
      await pilih('Arah lampu · ↓','Baca sensor','Layar · Kanan','Baca sensor','Pasang penanda','Nyalakan pemanas','Berbintik · Dekat','Nyalakan pemanas','Tutup peti asli · Berbintik','Pasang dan berangkat')
      await jalan('Pondok ukur')
      assert.deepEqual((await simpan(k)).state.panaskan,[20,23,26])
      await pulih(k)
      await pilih('Pendek · panas, panas','Menuju Dermaga persegi','Kembali ke pondok','Dinginkan sekali −2 °C','Tutup · Beralur','Pendek · panas, panas')
      await jalan('Dermaga persegi')
      await pilih('Lampu · Timur','Kunci suar','Lihat dari garasi','Parkir di Timur')
      await jalan('Dudukan Timur')
      await tambah('Sudut cermin',10)
      await pilih('Uji pantulan','Sekat · Mendatar','Uji pantulan','Kunci cermin','Panggil kapal')
    }
    if(k===5){
      const sail=t=>jalan(t,'Tambatkan Lipat')
      await sail('Jendela ukur')
      await tambah('Prisma',3)
      await pilih('Kunci bacaan','Ikuti pipa')
      await sail('Percabangan')
      await pilih('Jepit dugaanmu · Titik','Ukur satu menit','Pipa Garis · Tutup','Ukur satu menit','Pipa Garis · Buka','Pasang gelang di · Garis','Ukur satu menit','Ke rumah kaca')
      await sail('Rumah ukur')
      await pilih('Jalankan simulasi','Tutup contoh · Dingin','Jalankan simulasi','Dasar','Uap','Embun','Miringkan tutup','Berlayar ke pompa')
      await sail('Rumah pompa')
      await pilih('Tutup sakelar dan uji','Jalur kembali · Tembaga','Tutup sakelar dan uji','Pindah kerikil ke baki','Tutup sakelar dan uji','Alihkan ke pembagi')
      await sail('Pintu pembagi')
      await tambah('A · Bengkel',1)
      await tambah('B · Kebun',1)
      await tambah('H · Hilir',2)
      await tambah('Pompa',1)
      await pilih('Alirkan satu menit','Alirkan satu menit')
      await pulih(k)
      await tambah('B · Kebun',1)
      await pilih('Alirkan satu menit','Alirkan satu menit')
    }
    if(k===6){
      await tambah('Putar cap',2)
      await tombol('Kunci tiga takik')
      await jalan('Lintasan uji')
      const rem=()=>pilih('Gas sampai tanda','Rem sekarang')
      await rem()
      await tombol('Permukaan · Pasir')
      await rem()
      await tombol('Tambah Peti')
      await rem()
      await tombol('Lintasan · Turun')
      await rem()
      await pilih('Permukaan · #1 & #2','Bawa ke peta','Pilih jalur · Luar')
      await tambah('Sela',7)
      await tombol('Berangkat')
      await jalan('Pos suar','Buka pos',true)
      await pulih(k)
      await pilih('Periksa sinyal Bak','Buka lipatan peta','Cara bantuan · Modul cadangan','Kembali ke Bak')
      assert.equal((await simpan(k)).state.energi,26)
      await pilih('Cara bantuan · Tarik perlahan','Kembali ke Bak')
      await jalan('Kantong aman Bak')
      await pilih('Pasang kabel','Uji tegangan','Uji rem setelah bantuan','Lewati pelampung keluar')
      await jalan('Pelampung keluar')
      await tombol('Arahkan ke dok')
      await jalan('Tiga pelat tambat')
      assert.equal((await simpan(k)).state.energi,8)
    }
    await pilih('Buka Tanda','Lanjut','Simpan dan selesai')
    await lihat('Main lagi')
    const p=await simpan(k)
    assert.ok(p.done&&p.result.tanda)
    if(k>4){
      assert.equal(p.result.punya,punya)
      assert.match(await page.textContent('[data-bekal]'),punya?/disimpan/:/dikembalikan/)
    }
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
    await stop?.()
    if(lengkap){
      await aktifkan(page.locator('a[href="#/jurnal/ipa"]'))
      await aktifkan(page.locator('a[href="#/tanda/F'+k+'"]'))
      assert.deepEqual(await simpan(k),p)
    }
    await tombol('Main lagi')
    await lihat('Mulai misi')
    assert.equal((await simpan(k)).state.v,1)
    console.log('F'+k, pad?'stik sintetis':'sentuh Chromium',tanpa?'peta':'WebGL',p.result.titipan,'lulus')
  }
  assert.deepEqual(errors,[])
}finally{
  await browser.close()
  server.close()
}
