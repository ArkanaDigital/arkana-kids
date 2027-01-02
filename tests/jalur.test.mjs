import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,statSync,existsSync} from 'node:fs'
import {ids,subjectOf,codeId,canPlay,openRecords,labIds} from '../web/jalur/progres.mjs'
import {lines} from '../web/jalur/dialog.mjs'
import {codes} from '../web/jalur/qr.mjs'
import {paketJalur} from '../src/paket.mjs'
import {effect} from '../web/jalur/efek.mjs'
import {voiceClips} from '../web/voice-map.mjs'
import jsQR from '../web/vendor/jsQR.js'

const file=path=>new URL('..'+path,import.meta.url)
const json=path=>JSON.parse(readFileSync(file(path),'utf8'))
test('Setiap QR dan kode membuka tepat satu kegiatan. Tidak bisa membuka alamat sembarang',()=>{
  assert.equal(new Set(ids).size,108)
  assert.deepEqual(Object.keys(codes),ids)
  for(const id of ids){
    const bytes=Buffer.from(codes[id],'base64')
    const size=164,pixels=new Uint8ClampedArray(size*size*4).fill(255)
    for(let n=0;n<1089;n++)if(bytes[n>>3]&(128>>(n%8))){
      const x=4*(n%33+4),y=4*(Math.floor(n/33)+4)
      for(let i=0;i<4;i++)for(let j=0;j<4;j++){
        const p=((y+j)*size+x+i)*4
        pixels.fill(0,p,p+3)
      }
    }
    const url=jsQR(pixels,size,size)?.data
    assert.equal(url,'https://kids.arkana.app/#/jelajah/'+id)
    assert.equal(codeId(url),id)
    assert.equal(codeId(id.toLowerCase()),id)
  }
  for(const x of [null,3,'S1','F3','F7','S0-L','T9','JA1-TK-01-01','E01','../T0','https://example.org/#/jelajah/T0','https://kids.arkana.app/#/jelajah/S5-F?x'])assert.equal(codeId(x),undefined)
})

test('Profil lama, kelas langsung, catatan rusak, ulang tanpa hadiah ganda, tanpa akses ke storage',()=>{
  const store=new Map([['arkana.ja1.adventure.v1','E30'],['arkana.ja1.progress.v1','JA1']])
  const db={setItem:(k,v)=>store.set(k,v),getItem:k=>store.get(k)}
  const {get,save,last,done,load}=openRecords(db)
  assert.equal(done('F3'),false)
  assert.throws(()=>save('E30',{}))
  for(const g of [6,4,5]){
    const f='F'+g
    for(const key of labIds(g)){
      assert(!canPlay(f,done))
      assert(canPlay(key,done))
      save(key,{evidence:'Termometer'},true)
    }
    assert(canPlay(f,done))
    save(f,{scene:'pos'})
    assert.equal(last('ipa'),f)
    assert.deepEqual(get(f).state,{scene:'pos'})
    save(f,{scene:'selesai'},true)
    save(f,{},false,true)
    assert(done(f))
    assert.equal(get(f).variant,1)
    assert.equal(load(f).scene,'selesai')
  }
  // Kegiatan Meja Kila pindah ke IPA. Catatan lamanya tetap terbaca.
  save('T0',{tahap:1})
  assert.equal(last('ipa'),'T0')
  assert.ok(!last('tauhid'))
  save('N3',{babak:1})
  assert.equal(last('tauhid'),'N3')
  assert.equal(last('ipa'),'T0')
  store.set('arkana.jalur.v1.S6-B','{')
  assert.equal(get('S6-B').damaged,true)
  assert.equal(get('T0').state.tahap,1)
  assert.equal(store.get('arkana.ja1.adventure.v1'),'E30')
  assert.equal(store.get('arkana.ja1.progress.v1'),'JA1')
  const memory=openRecords({getItem(){throw Error()},setItem(){throw Error()}})
  memory.save('S4-E',{test:1})
  assert.equal(memory.get('S4-E').state.test,1)
  assert.equal(subjectOf(memory.last('ipa')),'ipa')
})

test('Satu sumber sesuai peran untuk tiap ujaran, durasi sesuai dan klip yang ditarik tidak ikut',()=>{
  const {takes}=json('/audio/jalur.json'),bonus=json('/audio/bonus.json').takes
  const old=json('/audio/voices.json')
  const voices={guru:'uQyqjJGSy9EJK7ZcWe4B',kila:'5l6xLjFwWxPqtJwR4gpT',tera:'9FTRiYGus1Go14CGxTDt',lipat:'DLkCLDaZuSgOgQL6EJUi'},emma='oClOrzqamOXmtcB8iqTj'
  const seen=new Set(),phrases=new Set()
  for(const {role,voice_id,duration,cuts} of takes){
    assert.equal(voice_id,voices[role])
    let last=0
    for(const [id,start,end,gain] of cuts){
      assert(!seen.has(id))
      seen.add(id)
      assert.equal(lines[id].role,role)
      assert(start>=last&&end>start&&end<=duration*1000+100&&gain>0)
      const size=statSync(file('/web/assets/'+lines[id].clip+'.mp3')).size
      assert(Math.abs(size-(end-start)*8)<1800,id)
      last=end
    }
  }
  assert.equal(seen.size,468)
  // Materi Bahasa direkam bersama bonus. Kalimat bahasa Inggris dibacakan penutur Inggris.
  const kunci=Object.fromEntries(Object.entries(lines).map(([k,l])=>[l.clip.slice(7),k]))
  for(const {role,voice_id,cuts} of bonus)for(const [id] of cuts){
    if(!id.startsWith('jalur-'))continue
    const key=kunci[id]
    assert(key&&!seen.has(key),id)
    seen.add(key)
    assert.equal(lines[key].role,role==='emma'?'guru':role)
    if(lines[key].role==='guru')assert.equal(voice_id,/^(word-|B[3-6]-[KD])/.test(key)?emma:voices.guru,key)
  }
  for(const [key,{role,text,clip}] of Object.entries(lines)){
    assert(!phrases.has(role+text))
    phrases.add(role+text)
    assert.doesNotMatch(text,/[\u0600-\u06ff<>]/)
    if(!seen.has(key))assert.deepEqual(voiceClips(role,text),[clip])
  }
  assert.equal(phrases.size,Object.keys(lines).length)
  assert.equal(old.withdrawn.length,51)
  const live=readFileSync(file('/web/voice-map.mjs'),'utf8')
  for(const id of old.withdrawn){
    assert(!existsSync(file('/'+old.paths[id])))
    assert(!live.includes('"voices/'+id+'"'))
  }
})
test('Paket memuat adegan, efek dan suara kegiatan, ukuran selalu cocok',async()=>{
  const manifest=json('/web/jalur/paket.json')
  assert.deepEqual(Object.keys(manifest),ids)
  for(const id of ids){
    const pack=await paketJalur(id)
    assert.deepEqual(manifest[id],pack,id)
    // Panggung 3D dan potret kartunya ikut diunduh supaya tampilan offline sama dengan daring.
    for(const path of ['/vendor/papan-3d.mjs','/jalur/potret/'+id+'.webp',{F:'/jalur/final-dunia.mjs',B:'/bonus/dunia.mjs',R:'/bonus/dunia.mjs',L:'/bonus/dunia.mjs',A:'/bonus/dunia.mjs',N:'/bonus/dunia.mjs',H:'/bonus/dunia.mjs',I:'/bonus/dunia.mjs',X:'/bonus/dunia.mjs',Y:'/bonus/dunia.mjs'}[id[0]]||'/jalur/panggung.mjs'])assert(pack.files.includes(path),id+' '+path)
    assert.equal(pack.files.includes('/jalur/alat-bengkel.mjs'),id[0]==='T')
    // Nama rekaman suku kata dan efek boleh memuat "kunci" atau "api".
    assert(!pack.files.some(p=>/api|kunci|\.json/.test(p)&&!p.startsWith('/assets/voices/')))
    for(const [k,l] of Object.entries(lines))if(k.startsWith(id.slice(0,2)+'-'))assert(pack.files.includes('/assets/'+l.clip+'.mp3'),k)
  }
  for(const key of ['knock','double','bell','water','engine','wind']){
    const b=effect({sampleRate:24000,createBuffer:(_,n)=>{const data=new Float32Array(n);return {getChannelData:()=>data}}},key).getChannelData()
    assert(b.some(v=>Math.abs(v)>.01))
    assert(b.every(v=>Math.abs(v)<1))
  }
})
