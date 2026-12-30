import assert from 'node:assert/strict'
import test from 'node:test'
import {units,sources} from '../web/jalur/lab-data.mjs'
import {lines} from '../web/jalur/dialog.mjs'
import {labIds} from '../web/jalur/progres.mjs'
import {panel} from '../web/jalur/lab-art.mjs'
import {lesson,initial,restore,report,measure,heat,light,brake,pump,water,validParams,remaining,evaluate} from '../web/jalur/lab-model.mjs'

const ids=Array.from({length:7},(_,g)=>labIds(g)).flat()
const tuples=knobs=>knobs.reduce((all,list)=>all.flatMap(x=>list.slice(1).map((_,i)=>[...x,i])),[[]])
const task=(id,tool)=>lesson(id).find(t=>t.tool===tool)
const allLines=new Set()

test('28 kegiatan sesuai peta, setiap tujuan memiliki bukti, tindakan dan panduan',()=>{
  assert.equal(ids.length,28)
  assert.deepEqual(new Set(ids),new Set(Object.keys(units)))
  for(const id of ids){
    const u=units[id]
    assert.equal(u.id,id)
    for(const k of ['title','source','prerequisite','skill','placement','question','result','action','effect','home'])assert.ok(u[k]?.length,id+' '+k)
    for(const key of u.refs)assert.match(sources[key][1],/^https:\/\//)
  }
})
for(const id of ids)test(id+' • coba, koreksi, simpan dan terapkan pada tiga putaran',()=>{
  for(const variant of [0,1,2]){
    const steps=lesson(id,variant)
    let state=restore(steps,{})
    const history=[]
    for(const [index,t] of steps.entries()){
      assert.equal(state.step,index)
      for(const n of [...t.voice,...t.cards||[],t.fail,t.success,t.demo,t.short?19:null].filter(Boolean)){
        const key=id.slice(0,2)+'-'+String(n).padStart(2,'0')
        assert.ok(lines[key]?.text,key)
        allLines.add(key)
      }
      let selected
      if(t.kind==='trial'){
        for(const p of tuples(t.knobs)){
          const result=measure(t.tool,p,variant)
          assert.equal(result,measure(t.tool,p,variant))
          assert.doesNotMatch(result,/undefined|NaN/)
          const svg=panel(t.tool,p,true,variant)
          assert.doesNotMatch(svg,/undefined|NaN|<image|<script/)
        }
        for(const goals of [t.goals,...t.variants||[]]){
          for(const p of goals)assert.ok(validParams(t,p))
          assert.equal(evaluate(t,goals),true)
          assert.equal(evaluate(t,goals.slice(1)),false)
          assert.ok(remaining(t,goals.slice(1)).length)
        }
        selected=t.goals
      }else if(t.kind==='order'){
        selected=t.options.map((_,i)=>i)
        assert.ok(!evaluate(t,selected.slice(1)))
        if(t.cycle)selected.push(selected.shift())
        if(t.either)selected.reverse()
      }else{
        const answer=t.byCriterion?variant%2:t.criterion?variant%2:t.answer??0
        if(!t.criterion&&!t.guess)assert.equal(evaluate(t,[(answer+1)%t.options.length],variant%2),false)
        selected=[answer]
      }
      assert.ok(evaluate(t,selected,variant%2))
      state={...state,selected,params:t.kind==='trial'?selected.at(-1):state.params,ready:true}
      const saved=report(steps,state,variant)
      assert.deepEqual(restore(steps,JSON.parse(JSON.stringify(saved))),state)
      if(index<steps.length-1){
        history.push(selected)
        state={...state,...initial(steps,index+1),history:[...history]}
      }else{
        assert.ok(saved.records.length&&saved.evidence)
        assert.ok(saved.process&&saved.concept)
        assert.equal(saved.transfer,'mandiri')
        assert.equal(report(steps,{...state,help:1},variant).transfer,'dibantu')
      }
    }
  }
})
test('semua baris S kecuali penutup dan Tanda berada dalam kegiatan',()=>{
  for(const key of Object.keys(lines).filter(k=>/^S\d-/.test(k))){
    const offset=+key[1]<4?13:17,n=+key.slice(-2)
    if(n<offset||n>offset+3)assert.ok(allLines.has(key),key)
  }
})
test('catatan rusak kembali ke awal kegiatan, masukan dari penyimpanan tidak menjadi teks',()=>{
  const steps=lesson('S4-F')
  const start=restore(steps,{})
  for(const saved of [{step:99},{params:['<b>']},{selected:[[false]]},{step:1,history:[[]]},{guide:-1}]){
    assert.deepEqual(restore(steps,{...start,...saved}),start)
  }
  const dirty={...start,records:[{params:'x'}],evidence:'x'}
  assert.deepEqual(restore(steps,dirty),start)
})
test('prabaca dan kelas 1 • spons, pita, awan, talang dan kain',()=>{
  assert.match(measure('drop',[0]),/spons/)
  assert.match(measure('ribbon',[1]),/7 cm/)
  assert.equal(lesson('S0-B').at(-1).reverse,true)
  assert.equal(lesson('S0-E').at(-1).art,'cloud')
  assert.equal(lesson('S0-F')[3].short,true)
  assert.equal(measure('gutter',[2,1]),measure('gutter',[0,0]))
  assert.notEqual(measure('gutter',[0,1]),measure('gutter',[0,0]))
  assert.equal(measure('cover',[0,0]),'Kain basah • isi kering')
  assert.match(measure('cover',[0,1]),/isi basah/)
})
test('dua baki • takaran tetap, pasangan tak adil ditolak dan dua atap bisa dipakai',()=>{
  assert.equal(measure('roof',[0,0]),'3 petak dari garis semula')
  assert.equal(measure('roof',[0,1]),'1 petak dari garis semula')
  assert.equal(evaluate(task('S2-B','seed'),[[0,0],[1,1]]),false)
  assert.equal(evaluate(task('S2-B','seed'),[[0,1],[1,1]]),true)
  for(let q=0;q<=4;q++)assert.equal(measure('share',[q]).match(/\d/g).reduce((s,n)=>s+Number(n),0),4)
  assert.equal(measure('shelter',[1,0,0,1]),'Baki terkena hujan')
  assert.equal(measure('shelter',[1,0,1,1]),'Cahaya masuk')
})
test('magnet • tiga ulangan per jarak, beda bahan dan kutub',()=>{
  assert.equal(measure('magnet',[0,0]),'Terangkat')
  assert.equal(measure('magnet',[0,1]),'Tetap di baki')
  assert.equal(measure('magnet',[1,0]),'Tetap di baki')
  assert.ok(remaining(task('S3-F','magnet'),[[0,0],[0,1],[1,0]]).length===4)
  assert.equal(measure('pole',[0]),'Tolak')
  assert.equal(measure('pole',[1]),'Tarik')
})
test('peti • cermin, dua pembacaan cahaya identik, suhu dan waktu',()=>{
  assert.match(light([0,0,0,1]),/tertahan/)
  assert.match(light([0,1,0,1]),/aktif/)
  assert.equal(measure('lux',[0]),measure('lux',[1]))
  assert.deepEqual(heat([0,0,0],0),{start:24,rise:4,end:28})
  assert.deepEqual(heat([1,0,0],0),{start:24,rise:2,end:26})
  assert.equal(heat([0,0,0],1).start,22)
  assert.equal(evaluate(task('S4-F','heat'),[[0,1,0],[1,0,0]]),false)
  assert.equal(evaluate(task('S4-F','heat'),[[0,0,0],[1,0,1]]),false)
})
test('pompa • arus dan debit terpisah, saringan dan neraca air',()=>{
  assert.deepEqual(pump([0,1,1,1]),{current:false,litres:0})
  assert.deepEqual(pump([1,0,1,1]),{current:true,litres:0})
  assert.deepEqual(pump([1,1,1,1]),{current:true,litres:1})
  assert.equal(measure('filter',[0]),'Pasir kasar tertahan')
  assert.equal(measure('filter',[1]),'Garam terlarut lolos')
  for(const v of [0,1,2])for(const cold of [0,1])assert.equal(water(cold,v).reduce((s,x)=>s+x),100)
})
test('konvoi • rem, turunan, karat dan koreksi jalur',()=>{
  assert.equal(brake(0,150,0,0),0)
  assert.equal(brake(2,150,0,0),.5)
  assert.deepEqual([0,1].flatMap(s=>[150,300].map(m=>brake(4,m,s,0))),[2,4,4,4])
  assert.equal(brake(4,300,0,1),8)
  assert.notEqual(measure('rust',[1,0]),measure('rust',[1,1]))
  assert.match(measure('route',[0,1]),/→ 4/)
  assert.match(measure('route',[1,1]),/tetap/)
})
test('hasil lama tidak meloloskan uji terakhir yang keliru, koreksi memulihkan langkah',()=>{
  for(const [id,tool,bad] of [
    ['S0-F','lightbox',[0]],['S1-F','gutter',[2,0]],['S2-E','share',[4]],
    ['S2-K','shelter',[1,0,0,1]],['S4-F','heat',[1,1,1]],['S6-E','route',[0,0]]
  ]){
    const t=lesson(id).findLast(s=>s.tool===tool)
    for(const group of [t.goals,...t.variants||[]]){
      const selected=[...group,bad]
      assert.equal(evaluate(t,group),true)
      assert.equal(evaluate(t,selected),false)
      const [retry]=remaining(t,selected)
      assert.ok(retry)
      assert.equal(evaluate(t,[...selected,retry]),true)
      const saved={...restore([t],{}),params:bad,selected,ready:true}
      assert.equal(restore([t],saved).ready,false)
      const fixed={...saved,params:group[0],selected:[...selected,group[0]]}
      assert.equal(restore([t],fixed).ready,true)
      assert.deepEqual(report([t],fixed,0).records.map(r=>r.result),group.map(p=>measure(tool,p)))
      assert.equal(report([t],fixed,0,true).records.length,group.length+2)
    }
  }
})
test('kondisi aktif harus cocok dengan kelompok lengkap dan kontrol saat ini',()=>{
  const t=task('S2-K','shelter')
  const another=t.variants[0]
  assert.equal(evaluate(t,[...t.goals,another[0]]),false)
  assert.equal(evaluate(t,[...t.goals,...another]),true)
  const saved={...restore([t],{}),params:another[0],selected:t.goals,ready:true}
  assert.equal(restore([t],saved).ready,false)
})
test('catatan lama tetap bisa dilanjutkan meski ada uji tambahan sesudah bukti sah',()=>{
  const t=task('S4-F','heat'),steps=[t,lesson('S4-F')[4]]
  const past=[...t.goals,[1,1,1]]
  const saved={...restore(steps,{}),...initial(steps,1),history:[past]}
  const restored=restore(steps,saved)
  assert.equal(restored.step,1)
  assert.equal(report(steps,restored,0,true).records.length,3)
  assert.deepEqual(report(steps,restored,0).records.map(r=>r.result),['24 → 28 °C • naik 4 °C','24 → 26 °C • naik 2 °C'])
})
