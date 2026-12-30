import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,statSync,existsSync} from 'node:fs'
import {voiceClips} from '../web/voice-map.mjs'
import {muatEpisode,episode} from '../web/petualangan/naskah.mjs'
import {tanda,tandaMain} from '../web/petualangan/tanda.mjs'
import {ucapanTanda} from '../web/petualangan/kartu.mjs'
import {sapaan,ajakan} from '../web/petualangan/peta.mjs'
import {pemain} from '../web/petualangan/logika.mjs'
import {puzzle} from '../web/rute.mjs'
import {target} from '../web/target.mjs'
import {tracks} from '../web/misi.mjs'
const read=name=>JSON.parse(readFileSync(new URL('../audio/'+name+'.json',import.meta.url)))
const {packs,paths,withdrawn}=read('voices')
const sources=read('sources')
const files=new Set(Object.values(paths))
const check=(role,line)=>{
  const ids=voiceClips(role,line)
  assert.ok(ids.length,role+' '+line)
  for(const path of ids)assert.ok(files.has('web/assets/'+path+'.mp3'),path)
}
test('each source has exactly one clip per line with contiguous master offsets',()=>{
  const seen=new Set()
  for(const p of packs){
    let end=0
    assert.deepEqual(p.flags,[])
    for(const [id,start,duration] of p.clips){
      assert.equal(start,end)
      assert.ok(duration>=90&&paths[id]&&!seen.has(id),id)
      end+=duration
      seen.add(id)
    }
    assert.equal(p.duration_ms,end)
    assert.equal(p.bytes,end*48+44)
  }
  assert.deepEqual(seen,new Set(Object.keys(paths)))
  assert.equal(seen.size,files.size)
  const list=sources.flatMap(x=>x.lines)
  assert.equal(list.length,seen.size)
  assert.deepEqual(new Set(list),seen)
  assert.equal(sources.length,new Set(sources.map(x=>x.generation_id)).size)
})
test('recorded phrases and reused excerpts have the same duration as their source cuts',()=>{
  const lengths=new Map(packs.flatMap(p=>p.clips.map(([key,,ms])=>[key,ms])))
  for(const {lines,cuts,excerpts} of sources){
    if(cuts){
      assert.equal(cuts.length,lines.length)
      let previous=0
      for(const [i,[start,end,gain]] of cuts.entries()){
        assert.ok(start>=previous&&gain>0&&Number.isFinite(gain),lines[i])
        assert.equal(end-start,lengths.get(lines[i]),lines[i])
        previous=end
      }
    }
    for(const [key,[origin,start,end]] of Object.entries(excerpts||{})){
      assert.ok(lines.includes(origin)&&lines.includes(key))
      assert.ok(start>=0&&end<=lengths.get(origin))
      assert.equal(end-start,lengths.get(key),key)
    }
  }
})
test('42 episodes, all scripted roles and 84 Tanda recordings',async()=>{
  assert.equal(Object.keys(episode).length,42)
  for(const id in episode){
    for(const s of (await muatEpisode(id)).alur){
      for(const k of [...(Array.isArray(s.kata)?s.kata:[]),...(s.buka||[]),...(s.tutup||[])])check(k.oleh,k.kata)
      if(s.jenis==='jelajah')check('guru',s.kata)
      if(s.jenis==='coba')check('guru',s.tugas)
    }
    const t=tanda[id]
    for(const line of ucapanTanda(t))check('guru',line)
  }
})
test('map greetings, free play journals and feedback after every possible first action',async()=>{
  for(const line of sapaan)check('kila',line)
  check('kila',ajakan([]).kata)
  for(let bab=1;bab<=6;bab++)for(const status of ['berjalan','siap','terkunci']){
    if(bab===1&&status==='terkunci')continue
    check('kila',ajakan([{bab,status}]).kata)
  }
  for(const card of Object.values(tandaMain))for(const line of ucapanTanda(card))check('guru',line)
  for(const id in episode)for(const step of (await muatEpisode(id)).alur){
    if(step.jenis!=='coba')continue
    const q=step.soal
    for(let varian=0;varian<q.varian;varian++)for(const a of q.mungkin(q.awal(varian))){
      const h=pemain(q,{varian}).lakukan(a)
      if(!h.state)continue
      if(h.umpan?.kata)check('guru',h.umpan.kata)
      if(!h.beres)for(const line of q.petunjuk(h.state))check('kila',line)
    }
  }
})
test('free play, level hints and pulau compound instructions',()=>{
  for(const [game,fn] of Object.entries({laut:puzzle,angkasa:target,pasar:target,kereta:puzzle,ingatan:puzzle,kastel:target,timbang:target,pola:puzzle})){
    for(let g=0;g<=6;g++)for(let m=1;m<=5;m++){
      const q=fn(game,g,m)
      check('guru',q.prompt)
      for(let k=1;k<=3;k++)check('guru',q.guide(k).text)
    }
  }
  for(const {missions} of tracks)for(const m of missions){
    check('guru',m.prompt+' Seret kubus dari baki ke papan atau kembalikan ke baki. Ketuk petak untuk pasang atau ambil.')
    check('guru',m.explain)
  }
  assert.deepEqual(voiceClips('guru','Tidak dikenal 123 abc'),[])
  assert.deepEqual(voiceClips('guru','constructor'),[])
  assert.deepEqual(voiceClips('kila','Alhamdulillah, misimu berhasil!'),[])
})
test('all shipped voice clips match the expected encoded length',()=>{
  for(const p of packs)for(const [id,,ms] of p.clips){
    if(withdrawn.includes(id)){
      assert.equal(existsSync(new URL('../'+paths[id],import.meta.url)),false,id)
      continue
    }
    const n=statSync(new URL('../'+paths[id],import.meta.url)).size
    assert.ok(Math.abs(n-ms*8)<1800,id+': duration mismatch')
  }
})
