import test from 'node:test'
import assert from 'node:assert/strict'
import {buatBunyi,daftarBahan,daftarBunyi,daftarSuasana,racik,racikPutaran} from '../web/petualangan/bunyi.mjs'
import {pengacak} from '../web/petualangan/logika.mjs'

// Web Audio tiruan. Jamnya digerakkan tes. Simpul, sambungan dan perubahan nilainya dicatat.
class Param{
  #nilai
  constructor(nilai){this.#nilai=nilai;this.rencana=[];this.terkunci=false}
  get value(){return this.#nilai}
  set value(v){
    assert.ok(!this.terkunci,'nilai yang melompat saat berbunyi terdengar sebagai klik')
    this.#nilai=v
  }
  setTargetAtTime(nilai,t,tetapan){
    assert.ok([nilai,t,tetapan].every(Number.isFinite)&&t>=0&&tetapan>0,`setTargetAtTime(${nilai},${t},${tetapan})`)
    this.rencana.push({nilai,t,tetapan})
  }
  get tujuan(){return this.rencana.length?this.rencana.at(-1).nilai:this.#nilai}
}
function tiruan({keadaan='suspended',bangunkan=c=>{c.state='running'},...lain}={}){
  const konteks=[]
  class AudioContext{
    constructor(){
      Object.assign(this,{state:keadaan,currentTime:0,sampleRate:48000,simpul:[],sumber:[]})
      this.destination=this.buat('tujuan')
      konteks.push(this)
    }
    buat(jenis,param={}){
      const n={jenis,ke:new Set(),
        connect(k){
          assert.ok(k?.ke,'sambungan ke simpul yang tidak ada')
          Object.values(param).forEach(p=>{p.terkunci=true})
          n.ke.add(k)
          return k
        },
        disconnect(){n.ke.clear()}}
      for(const [k,v] of Object.entries(param))param[k]=n[k]=new Param(v)
      this.simpul.push(n)
      return n
    }
    createGain(){return this.buat('volume',{gain:1})}
    createWaveShaper(){return this.buat('batas')}
    createBiquadFilter(){return this.buat('saringan',{frequency:350,Q:1})}
    createStereoPanner(){return this.buat('kirikanan',{pan:0})}
    createBuffer(kanal,length,sampleRate){
      const data=new Float32Array(length)
      return {length,sampleRate,duration:length/sampleRate,getChannelData:()=>data}
    }
    createBufferSource(){
      const c=this,s=c.buat('sumber',{playbackRate:1})
      return Object.assign(s,{loop:false,mulai:null,akhir:Infinity,usai:false,
        start(t=0){
          assert.equal(s.mulai,null,'sumber hanya bisa dimulai sekali')
          assert.ok(s.buffer.getChannelData(0).some(v=>v!==0),'penyangga kosong')
          s.mulai=max(t,c.currentTime)
          if(!s.loop)s.akhir=s.mulai+s.buffer.duration/s.playbackRate.value
          c.sumber.push(s)
        },
        stop(t=0){
          assert.notEqual(s.mulai,null)
          s.akhir=Math.min(s.akhir,max(t,c.currentTime))
        }})
    }
    async resume(){return bangunkan(this)}
    async suspend(){this.state='suspended'}
    async close(){this.state='closed'}
    maju(dt){
      if(this.state!=='running')return
      this.currentTime+=dt
      for(const s of this.sumber)if(!s.usai&&s.akhir<=this.currentTime){s.usai=true;s.onended?.()}
    }
    get bunyi(){return this.sumber.filter(s=>!s.usai)}
    get tersambung(){return this.simpul.filter(n=>n.ke.size).length}
  }
  return {konteks,env:{AudioContext,document:{hidden:false},acak:pengacak(1),ketat:true,...lain}}
}
const max=Math.max
const napas=()=>new Promise(ya=>setImmediate(ya))

// Bunyi yang sudah bangun, dengan jam audio dan jam browser yang berjalan bersama.
async function mulai(t,opsi={}){
  t.mock.timers.enable({apis:['setInterval','setTimeout','Date'],now:1e6})
  const {env,konteks}=tiruan(opsi),sound=opsi.sound||{enabled:true},b=buatBunyi(env,sound),pewaktu=new Set()
  const {setInterval:pasang,clearInterval:lepas}=globalThis
  t.mock.method(globalThis,'setInterval',(...a)=>{const id=pasang(...a);pewaktu.add(id);return id})
  t.mock.method(globalThis,'clearInterval',id=>{pewaktu.delete(id);lepas(id)})
  t.after(()=>b.tutup())
  const jalan=detik=>{for(let i=0;i<Math.round(detik*50);i++){konteks.at(-1)?.maju(.02);t.mock.timers.tick(20)}}
  if(opsi.siap!==false)assert.equal(await b.siap(),true)
  const ctx=konteks[0]
  return {b,ctx,env,konteks,sound,pewaktu,jalan,dasar:ctx?.tersambung,...ctx&&saluran(ctx)}
}
// Efek dan latar punya pengatur sendiri, lalu bertemu di volume sebelum pembatas.
function saluran(ctx){
  const menuju=k=>ctx.simpul.filter(n=>n.ke.has(k)),[volume]=menuju(ctx.simpul.find(n=>n.jenis==='batas'))
  const [efek,latar]=menuju(volume)
  return {volume,efek,latar}
}

const puncak=x=>x.reduce((a,v)=>max(a,Math.abs(v)),0)

test('daftar bunyi, bahan dan suasana sesuai kontrak',()=>{
  assert.deepEqual([...daftarBunyi].sort(),`ketuk tigaKetuk tigaKedip angkat seret dekat letak tolak kemas buka penuh nyala
    padam putar jembatan pintu langkah loncat cipratan layar mesin rantai tuang koin maju berhasil tanda surat jurnal`.split(/\s+/).sort())
  assert.deepEqual([...daftarBahan].sort(),'kayu logam kaca air batu kain kertas es'.split(' ').sort())
  assert.deepEqual([...daftarSuasana].sort(),'teluk cincin nebula prisma awan hujan malam orbit'.split(' ').sort())
})

test('setiap efek dari setiap bahan bersih, tidak menghentak, dan sunyi di kedua ujungnya',()=>{
  for(const nama of daftarBunyi)for(const bahan of [undefined,...daftarBahan]){
    const x=racik(nama,{bahan,acak:pengacak(5)}),di=`${nama} ${bahan||'bawaan'}`
    assert.ok(x.every(Number.isFinite),di)
    assert.ok(puncak(x)>.1&&puncak(x)<=.5,`${di}: puncak ${puncak(x)}`)
    assert.ok(Math.abs(x[0])<.02&&x.at(-1)===0,`${di}: ujung ${x[0]} dan ${x.at(-1)}`)
    assert.ok(x.length>1000&&x.length<4*32000,`${di}: ${x.length} sampel`)
  }
  assert.deepEqual(racik('cipratan',{acak:pengacak(8)}),racik('cipratan',{acak:pengacak(8)}),'biji yang sama, bunyi yang sama')
  assert.notDeepEqual(racik('cipratan',{acak:pengacak(8)}),racik('cipratan',{acak:pengacak(9)}))
  assert.ok(racik('tuang',{lama:3,acak:pengacak(2)}).length>2*racik('tuang',{lama:1,acak:pengacak(2)}).length)
})

test('ujung putaran menyambung ke awalnya',()=>{
  for(const nama of [undefined,...daftarBahan,'hujan']){
    const x=racikPutaran(nama,pengacak(4)),selisih=x.map((v,i)=>v-x.at(i-1))
    const biasa=Math.sqrt(selisih.reduce((a,v)=>a+v*v,0)/x.length)
    assert.ok(puncak(x)<=.5&&x.every(Number.isFinite))
    assert.ok(Math.abs(selisih[0])<4*biasa,`${nama||'derau'}: loncatan ${selisih[0]}, biasanya ${biasa}`)
  }
})

test('suara mati atau halaman tersembunyi: tidak ada konteks, simpul atau pewaktu',async t=>{
  const {b,konteks,sound,env,pewaktu}=await mulai(t,{siap:false})
  for(const matikan of [()=>{sound.enabled=false},()=>{sound.enabled=true;env.document.hidden=true}]){
    matikan()
    assert.equal(await b.siap(),false)
    for(const n of b.daftar)assert.equal(b.main(n),false)
    b.suasana('hujan');b.mesinHidup('kincir',{bahan:'air'}).atur({laju:1});b.redam(true);b.redam(false);b.jeda()
    assert.equal(await b.lanjut(),false)
  }
  assert.equal(konteks.length,0)
  assert.equal(pewaktu.size,0)
})

test('siap aman diulang, menunggu sentuhan, dan tidak melempar kalau Web Audio tidak ada',async t=>{
  const aktif={hasBeenActive:false},{b,konteks}=await mulai(t,{siap:false,navigator:{userActivation:aktif}})
  assert.equal(await b.siap(),false)
  assert.equal(konteks.length,0,'konteks sebelum sentuhan hanya membuat browser mengeluh')
  aktif.hasBeenActive=true
  assert.deepEqual(await Promise.all([b.siap(),b.siap(),b.siap()]),[true,true,true])
  assert.equal(konteks.length,1)
  const {volume}=saluran(konteks[0]),simpul=konteks[0].simpul.length
  await b.siap()
  assert.equal(konteks[0].simpul.length,simpul)
  assert.equal(volume.gain.rencana.length,0,'sentuhan yang berulang tidak menumpuk perubahan volume')
  for(const AudioContext of [undefined,class{constructor(){throw Error('terlalu banyak konteks')}}]){
    const lain=buatBunyi({AudioContext,document:{hidden:false}},{enabled:true})
    assert.equal(await lain.siap(),false)
    assert.equal(lain.main('ketuk'),false)
    lain.tutup()
  }
})

test('seret dan putar dibatasi walau dipanggil tiap bingkai, urutan yang ditunda tetap utuh',async t=>{
  const {b,ctx,jalan}=await mulai(t)
  let n=0,m=0
  for(let i=0;i<100;i++){n+=b.main('seret',{bahan:'batu'});m+=b.main('putar');jalan(.02)}
  assert.ok(n>=12&&n<=17,`seret ${n} kali dalam 2 detik`)
  assert.ok(m>=20&&m<=29,`putar ${m} kali dalam 2 detik`)
  jalan(2)
  const awal=ctx.sumber.length
  for(let i=0;i<5;i++)assert.equal(b.main('ketuk',{tunda:.1*i}),true)
  assert.deepEqual(ctx.sumber.slice(awal).map(s=>+(s.mulai-ctx.currentTime).toFixed(3)),[0,.1,.2,.3,.4])
})

test('paling banyak 14 efek sekaligus, yang pelan mengalah lebih dulu tanpa klik',async t=>{
  const {b,ctx,jalan}=await mulai(t)
  b.main('ketuk',{kuat:.02})
  const pelan=ctx.bunyi[0]
  for(const n of daftarBunyi.filter(n=>n!=='ketuk').slice(0,14))assert.equal(b.main(n),true)
  const [volume]=pelan.ke
  assert.equal(volume.gain.tujuan,0)
  assert.ok(pelan.akhir>ctx.currentTime+.03,'dipelankan dulu baru dihentikan')
  for(const n of daftarBunyi)b.main(n)
  jalan(.08)
  assert.ok(ctx.bunyi.length<=14,`${ctx.bunyi.length} suara`)
})

test('langkah Kila bergantian tinggi dan rendah, nada dan kuat dijepit',async t=>{
  const {b,ctx,jalan}=await mulai(t)
  for(let i=0;i<6;i++){b.main('langkah',{bahan:'es'});jalan(.3)}
  const laju=ctx.sumber.map(s=>s.playbackRate.value)
  laju.forEach((v,i)=>assert.ok(i%2===+(laju[0]<1)?v>1:v<1,laju.join()))
  b.main('ketuk',{nada:99,kuat:99,pan:-9})
  const s=ctx.sumber.at(-1),[g]=s.ke,[p]=g.ke
  assert.ok(s.playbackRate.value<2.1&&g.gain.value<=1.7)
  assert.equal(p.pan.value,-1)
})

test('racikan disimpan: bunyi yang sama tidak diracik ulang setiap kali',async t=>{
  const {b,ctx,jalan}=await mulai(t)
  for(let i=0;i<40;i++){b.main('letak',{bahan:'kayu'});b.main('tuang',{lama:.9+.001*i});jalan(.25)}
  const penyangga=new Set(ctx.sumber.map(s=>s.buffer))
  assert.ok(ctx.sumber.length>70)
  assert.ok(penyangga.size<=6,`${penyangga.size} penyangga`)
  // Yang lama menganggur dilepas supaya memori ponsel tidak terus bertambah.
  for(let i=0;i<120;i++)for(const n of ['ketuk','koin','angkat']){b.main(n,{bahan:daftarBahan[i%8]});jalan(.08)}
  b.main('letak',{bahan:'kayu'})
  assert.ok(!penyangga.has(ctx.sumber.at(-1).buffer))
})

test('racikan berat disiapkan sebelum sentuhan pertama, kecuali suara dimatikan',async t=>{
  for(const enabled of [true,false]){
    const acak=pengacak(3)
    let n=0
    const {b,konteks,sound,jalan}=await mulai(t,{siap:false,sound:{enabled},acak:()=>{n++;return acak()}})
    jalan(3)
    assert.equal(konteks.length,0)
    assert.equal(n>500,enabled,`${n} angka acak dipakai`)
    sound.enabled=true
    assert.equal(await b.siap(),true)
    if(!enabled)jalan(3)
    n=0
    for(const nama of ['berhasil','tanda','tigaKetuk','tigaKedip'])assert.equal(b.main(nama),true)
    b.suasana('teluk')
    assert.ok(n<60,`${n}: masih meracik saat dibutuhkan`)
    assert.equal(konteks[0].bunyi.length,7)
    b.tutup()
    t.mock.timers.reset()
  }
  let n=0
  const {b,jalan}=await mulai(t,{siap:false,acak:()=>{n++;return .5}})
  b.tutup()
  jalan(3)
  assert.equal(n,0,'episode yang sudah ditutup tidak meracik apa pun')
})

test('redam halus, tahan panggilan berulang, dan bertahan selama masih ada sumber yang bicara',async t=>{
  const {b,efek,latar}=await mulai(t)
  // web/suara.mjs menyalakan aria-pressed di setiap kalimat, tetapi mematikannya hanya sekali.
  for(let i=0;i<4;i++)b.redam(true)
  assert.ok(efek.gain.tujuan<1&&latar.gain.tujuan<efek.gain.tujuan)
  const {tetapan}=efek.gain.rencana.at(-1)
  assert.ok(tetapan>.03&&tetapan<.3)
  b.redam(true,'jurnal');b.redam(false)
  assert.ok(efek.gain.tujuan<1,'jurnal masih bicara')
  b.redam(false,'jurnal')
  assert.equal(efek.gain.tujuan,1);assert.equal(latar.gain.tujuan,1)
  const n=efek.gain.rencana.length
  b.redam(false);b.redam(false,'jurnal')
  assert.equal(efek.gain.rencana.length,n)
  b.redam(true)
  assert.ok(efek.gain.tujuan<1,'kelebihan melepas tidak menunda redaman berikutnya')
})

test('guru yang sudah bicara sebelum audio bangun tetap diredamkan',async t=>{
  const {b,konteks}=await mulai(t,{siap:false})
  b.redam(true)
  await b.siap()
  const {efek,latar}=saluran(konteks[0])
  assert.ok(efek.gain.tujuan<1&&latar.gain.tujuan<1)
})

test('nama yang salah melempar di tes, tetapi hanya peringatan saat dimainkan anak',async t=>{
  const {b,env,ctx}=await mulai(t)
  assert.throws(()=>b.main('gong'),/gong/)
  assert.throws(()=>b.main('ketuk',{bahan:'emas'}),/emas/)
  assert.throws(()=>b.suasana('pasar'),/pasar/)
  assert.throws(()=>b.mesinHidup('x',{bahan:'emas'}),/emas/)
  const awas=t.mock.method(console,'warn',()=>{})
  env.ketat=false
  assert.equal(b.main('gong'),false)
  b.suasana('pasar')
  assert.equal(ctx.sumber.length,0)
  assert.equal(b.main('ketuk',{bahan:'emas'}),true,'bahan yang salah memakai bahan bawaan')
  b.mesinHidup('x',{bahan:'emas'})
  assert.equal(ctx.sumber.length,2)
  b.main('gong')
  assert.equal(awas.mock.callCount(),3,'nama yang sama cukup diperingatkan sekali')
})

test('suasana berganti dengan memudar dan melepas simpul lama',async t=>{
  const {b,ctx,jalan,dasar}=await mulai(t),putaran=()=>ctx.bunyi.filter(s=>s.loop)
  for(const n of daftarSuasana){
    const lama=putaran()
    b.suasana(n,{lama:1})
    if(n==='hujan')assert.equal(putaran().length,lama.length,'putaran khusus diracik satu per giliran, bukan sekaligus')
    jalan(.1)
    const baru=putaran().filter(s=>!lama.includes(s))
    assert.ok(baru.length>=2&&baru.length<=3,`${n}: ${baru.length} lapis`)
    b.suasana(n)
    assert.equal(putaran().length,lama.length+baru.length,'nama yang sama tidak menumpuk')
    jalan(2.5)
    assert.deepEqual(putaran(),baru,`${n} menggantikan yang lama`)
    jalan(12)
    assert.ok(ctx.tersambung-dasar<=40,`${n}: ${ctx.tersambung-dasar} simpul`)
  }
  b.suasana(null)
  jalan(4)
  assert.equal(ctx.bunyi.length,0)
  assert.equal(ctx.tersambung,dasar)
})

test('latar tidak pernah membentuk ketukan tetap atau mengulang putaran yang sama persis',async t=>{
  const {b,ctx,jalan}=await mulai(t)
  b.suasana('cincin')
  jalan(60)
  const waktu=ctx.sumber.filter(s=>!s.loop).map(s=>s.mulai),selang=waktu.slice(1).map((v,i)=>v-waktu[i])
  assert.ok(selang.length>=20&&selang.every(v=>v>.2))
  const rata=selang.reduce((a,v)=>a+v)/selang.length
  assert.ok(Math.sqrt(selang.reduce((a,v)=>a+(v-rata)**2,0)/selang.length)/rata>.3)
  for(const s of ctx.sumber.filter(s=>s.loop)){
    const laju=s.playbackRate.rencana.map(r=>r.nilai)
    assert.ok(new Set(laju).size>4&&max(...laju)<1.3*Math.min(...laju),laju.join())
  }
})

test('latar bisa mati sendiri, efek tetap berbunyi',async t=>{
  const {b,ctx,jalan}=await mulai(t),putaran=()=>ctx.bunyi.filter(s=>s.loop).length
  assert.equal(b.suasanaAktif,true)
  b.aturSuasana(false)
  assert.equal(b.suasanaAktif,false)
  b.suasana('teluk')
  jalan(1)
  assert.equal(putaran(),0)
  assert.equal(b.main('ketuk'),true)
  b.aturSuasana(true)
  assert.equal(putaran(),3,'latar yang diminta tadi langsung kembali')
  b.aturSuasana(false)
  jalan(2)
  assert.equal(putaran(),0)
})

test('mesin hidup: paling banyak tiga, halus, dan hemat perubahan',async t=>{
  const {b,ctx,jalan}=await mulai(t),hidup=()=>ctx.bunyi.filter(s=>s.loop).length
  const kincir=b.mesinHidup('kincir',{bahan:'air',laju:.2,kuat:.3})
  b.mesinHidup('kereta',{bahan:'logam',laju:.8});b.mesinHidup('roda',{bahan:'kayu',laju:.7})
  assert.equal(hidup(),3)
  assert.equal(b.mesinHidup('kincir',{bahan:'air',laju:.2,kuat:.3}),kincir,'id yang sama, mesin yang sama')
  b.mesinHidup('angin',{bahan:'kain',laju:.9})
  jalan(1)
  assert.equal(hidup(),3,'yang paling pelan berhenti')
  kincir.atur({laju:1})
  jalan(.1)
  assert.equal(hidup(),3,'mesin yang sudah berhenti tidak hidup lagi')
  const m=b.mesinHidup('kereta',{bahan:'logam',laju:0}),s=ctx.sumber[1],[saringan]=s.ke,[volume]=saringan.ke
  assert.equal(volume.gain.tujuan,0,'laju nol berarti diam')
  const awal=s.playbackRate.rencana.length
  for(let i=0;i<=120;i++){m.atur({laju:.5+.0001*i});jalan(.02)}
  assert.ok(s.playbackRate.rencana.length-awal<=3,'perubahan yang tidak terdengar dilewati')
  m.atur({laju:.6,kuat:.8})
  const lalu=s.playbackRate.tujuan
  m.atur({laju:.5,kuat:1})
  assert.ok(s.playbackRate.tujuan<lalu,'laju turun sementara kuat naik tetap terdengar')
  m.atur({laju:1})
  assert.ok(s.playbackRate.tujuan>lalu&&volume.gain.tujuan>0)
  b.mesinHidup('kereta',{bahan:'batu',laju:.5})
  m.henti();m.henti()
  jalan(2)
  assert.equal(s.usai,true)
  assert.equal(hidup(),3,'bahan baru menggantikan mesin lama')
  for(const id of ['kereta','roda','angin'])b.mesinHidup(id,{bahan:{kereta:'batu',roda:'kayu',angin:'kain'}[id]}).henti()
  jalan(1.2)
  assert.equal(hidup(),0)
})

test('jeda menidurkan audio, lanjut membangunkannya dengan latar yang diminta terakhir',async t=>{
  const {b,ctx,jalan,volume}=await mulai(t)
  b.suasana('teluk')
  jalan(1)
  b.jeda()
  assert.equal(volume.gain.tujuan,0)
  assert.equal(ctx.state,'running','memudar dulu')
  jalan(.1)
  assert.equal(ctx.state,'suspended')
  b.suasana('malam')
  assert.equal(await b.lanjut(),true)
  assert.equal(ctx.state,'running')
  assert.ok(volume.gain.tujuan>0)
  jalan(4)
  assert.equal(ctx.bunyi.filter(s=>s.loop).length,2)
  b.jeda();await b.lanjut();jalan(.5)
  assert.equal(ctx.state,'running','jeda yang dibatalkan tidak menidurkan')
})

test('mematikan suara membungkam semuanya, menyalakannya lagi tidak kehilangan latar',async t=>{
  const {b,ctx,jalan,sound,volume}=await mulai(t)
  b.suasana('hujan');b.mesinHidup('kincir',{bahan:'air'})
  jalan(1)
  sound.enabled=false
  jalan(1)
  assert.equal(volume.gain.tujuan,0)
  assert.equal(ctx.state,'suspended')
  const simpul=ctx.simpul.length
  assert.equal(b.main('letak'),false)
  b.mesinHidup('kincir',{bahan:'air',laju:1});b.mesinHidup('roda',{bahan:'kayu'})
  assert.equal(ctx.simpul.length,simpul,'tidak ada simpul baru selama suara mati')
  sound.enabled=true
  assert.equal(await b.siap(),true)
  assert.ok(volume.gain.tujuan>0)
  assert.equal(ctx.bunyi.filter(s=>s.loop).length,5)
  sound.enabled=false
  await b.siap()
  assert.equal(volume.gain.tujuan,0,'siap() sesudah tombol suara ditekan langsung membungkam')
  const n=volume.gain.rencana.length
  await b.siap();b.jeda()
  assert.equal(volume.gain.rencana.length,n)
})

test('sentuhan pertama ikut berbunyi, tetapi tidak kalau audio terlambat bangun',async t=>{
  for(const [ms,jumlah] of [[200,1],[900,0]]){
    let bangun
    const {b,konteks}=await mulai(t,{siap:false,bangunkan:c=>new Promise(ya=>{bangun=()=>{c.state='running';ya()}})})
    const siap=b.siap()
    assert.equal(b.main('pintu'),false)
    t.mock.timers.tick(ms)
    bangun()
    assert.equal(await siap,true)
    assert.equal(konteks[0].sumber.length,jumlah)
    b.tutup()
    t.mock.timers.reset()
  }
  const {b,ctx,sound}=await mulai(t)
  sound.enabled=false
  b.main('pintu')
  sound.enabled=true
  await b.siap()
  assert.equal(ctx.sumber.length,0,'bunyi yang diminta saat suara mati tidak menyusul')
})

test('sesudah telepon di iPhone, konteks yang macet diganti dan semua bunyi kembali',async t=>{
  const audioSession={type:'auto'}
  let macet=false
  const {b,konteks,jalan}=await mulai(t,{navigator:{audioSession},bangunkan:c=>macet&&c===konteks[0]?new Promise(()=>{}):c.state='running'})
  assert.equal(audioSession.type,'playback')
  b.suasana('nebula');b.mesinHidup('kereta',{bahan:'logam'})
  jalan(1)
  macet=true
  konteks[0].state='interrupted'
  for(let i=0;i<2;i++){
    const siap=b.siap()
    t.mock.timers.tick(1500)
    assert.equal(await siap,false)
  }
  assert.equal(await b.siap(),true)
  assert.equal(konteks.length,2)
  assert.equal(konteks[0].state,'closed')
  assert.equal(konteks[0].tersambung,1,'hanya pembatas di ujung yang ikut tutup bersama konteksnya')
  assert.equal(konteks[1].bunyi.filter(s=>s.loop).length,4)
  assert.equal(audioSession.type,'playback')
  b.tutup()
  assert.equal(audioSession.type,'auto')
})

test('tutup melepas semuanya dan boleh dibuka lagi',async t=>{
  const {b,ctx,konteks,jalan,pewaktu}=await mulai(t)
  b.suasana('hujan');b.mesinHidup('a',{bahan:'batu'});b.main('berhasil');b.main('ketuk',{tunda:2});b.redam(true)
  jalan(.5)
  assert.equal(pewaktu.size,1)
  b.tutup()
  assert.equal(pewaktu.size,0)
  assert.equal(ctx.state,'closed')
  assert.equal(ctx.tersambung,1)
  assert.ok(ctx.sumber.every(s=>!s.ke.size))
  assert.equal(b.main('ketuk'),false)
  b.tutup()
  assert.equal(await b.siap(),true)
  assert.equal(konteks.length,2)
  assert.equal(konteks[1].bunyi.length,0,'latar dan mesin lama tidak terbawa')
  assert.equal(b.main('ketuk'),true)
})

test('biji yang sama memutar rangkaian yang sama',async t=>{
  const jejak=[]
  for(let i=0;i<2;i++){
    const {b,ctx,jalan}=await mulai(t)
    b.suasana('teluk');b.mesinHidup('roda',{bahan:'kayu'})
    for(const n of ['ketuk','cipratan','koin','tigaKedip']){b.main(n);jalan(.7)}
    jejak.push(ctx.sumber.map(s=>[s.mulai,s.buffer.length,s.playbackRate.value,puncak(s.buffer.getChannelData(0))]))
    b.tutup()
    t.mock.timers.reset()
  }
  assert.ok(jejak[0].length>8)
  assert.deepEqual(jejak[0],jejak[1])
})

test('dalam OfflineAudioContext seluruh jadwal latar dibuat di depan',async t=>{
  const {b,konteks}=await mulai(t,{siap:false,AudioContext:function(){
    const {env,konteks:k}=tiruan(),c=new env.AudioContext()
    konteks.push(k[0])
    return Object.assign(c,{startRendering(){},length:30*48000})
  }})
  assert.equal(await b.siap(),true)
  assert.equal(konteks[0].state,'suspended')
  b.suasana('cincin')
  await napas()
  assert.ok(konteks[0].sumber.some(s=>s.mulai>25))
})
