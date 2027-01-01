import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {rekaman,sidik} from '../web/petualangan/tilawah.mjs'
import {ayat,ayatAsma} from '../web/petualangan/tanda-ayat.mjs'
import {tanda,tandaMain,bismillah} from '../web/petualangan/tanda.mjs'
import {ayatHtml} from '../web/petualangan/kartu.mjs'
import {rujukan} from '../web/jalur/tauhid-sumber.mjs'
import {rujukanKarya,rujukanTauhid} from '../web/jalur/tauhid-dalil.mjs'

const read=path=>readFileSync(new URL('../'+path,import.meta.url))
const manifest=JSON.parse(read('audio/tilawah.json'))
const base='/assets/tilawah/'
const {Y89:paket,integrity}=JSON.parse(read('web/petualangan/tilawah.json'))
test('Tilawah Yasser Al-Dosari · satu salinan asli per rentang, sumber dan durasi tercatat',()=>{
  assert.equal(manifest.reciter,'yasser-dosari/r1')
  assert.equal(manifest.recitation,89)
  assert.equal(Object.keys(manifest.surahs).length,48)
  let bytes=0
  const files=[]
  for(const [n,{source,sha256,clips}] of Object.entries(manifest.surahs)){
    assert.equal(source,'https://server11.mp3quran.net/yasser/'+n.padStart(3,'0')+'.mp3')
    assert.match(sha256,/^[a-f0-9]{64}$/)
    for(const x of clips){
      assert.ok(x.startMs>=0&&x.offset>=0&&x.endMs>x.startMs)
      assert.ok(x.startMs<=x.timings[0]+1&&x.endMs>=x.timings[1]-1&&x.words>0,x.file)
      assert.deepEqual(rekaman({nomorSurah:+n,ayat:String(x.first)}),{file:x.file,surah:+n,awal:x.first,akhir:x.last})
      const path=base+x.file+'.mp3',data=read('web'+path)
      files.push(path)
      assert.equal(data.length,x.bytes)
      assert.equal(createHash('sha256').update(data).digest('hex'),x.sha256)
      assert.equal(sidik[x.file],x.sha256)
      assert.equal(integrity[path],'sha256-'+createHash('sha256').update(data).digest('base64'))
      bytes+=data.length
    }
  }
  assert.equal(files.length,83)
  assert.deepEqual({bytes,files:files.sort()},paket)
  assert.deepEqual(readdirSync(new URL('../web'+base,import.meta.url)).filter(f=>f.endsWith('.mp3')).map(f=>base+f).sort(),files)
})
test('Semua rujukan, ayat pengiring, paket episode dan paket tiga jalur memakai klip yang tepat',()=>{
  const utama=new Set(),cakupan=new Set(),dipakai=new Set()
  const cek=(a,p)=>{
    const r=rekaman(a)
    const [first,last=first]=a.ayat.split('–').map(Number)
    assert.ok(r&&r.awal<=first&&r.akhir>=last)
    dipakai.add(r.file)
    if(p)assert.ok(p.files.includes(base+r.file+'.mp3'))
    const html=ayatHtml(a)
    assert.ok(html.includes('data-tilawah="'+r.file+'"'))
    for(let i=r.awal;i<=r.akhir;i++){
      const key=a.nomorSurah+':'+i
      if(i>=first&&i<=last)utama.add(key)
      cakupan.add(key)
      assert.ok(html.includes(ayat(a.surah,a.nomorSurah,String(i)).arab[0]),key)
    }
  }
  cek(bismillah)
  const packs=JSON.parse(read('web/petualangan/paket.json'))
  for(const [id,t] of Object.entries({...tanda,...tandaMain})){
    cek(t.ayat,packs[id])
    if(t.asma)cek(ayatAsma(t.asma),packs[id])
  }
  for(const [id,p] of Object.entries(JSON.parse(read('web/jalur/paket.json')))){
    for(const a of (rujukanKarya[id]||rujukanKarya[id[0]]||rujukanTauhid[id]||rujukan[id.slice(0,2)])[0])cek(a,p)
  }
  assert.deepEqual([utama.size,cakupan.size,dipakai.size],[106,131,83])
  assert.equal(rekaman({nomorSurah:112,ayat:'1–4'}).file,'112-1-4')
  assert.equal(rekaman({nomorSurah:112,ayat:'1'}).file,'112-1-4')
  assert.equal(rekaman({nomorSurah:1,ayat:'7'}),undefined)
})
