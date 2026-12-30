// Run separately with node qa/voice-bebas.mjs. No browser, account or audio generation.
// Exercise legal board changes, then resolve the text used by narration and manual replay.
import assert from 'node:assert/strict'
import {statSync} from 'node:fs'
import {voiceClips} from '../web/voice-map.mjs'
import {puzzle} from '../web/rute.mjs'
import {target} from '../web/target.mjs'
import {tracks,check,suggest} from '../web/misi.mjs'
import {guidance,resultKey,sum} from '../web/neraca.mjs'
import {stepFor,weigh,weights} from '../web/dua.mjs'
import {ucapanTanda} from '../web/petualangan/kartu.mjs'
import {tandaMain} from '../web/petualangan/tanda.mjs'

const lines=new Set(),clips=new Set(['guru/coba','guru/teliti','guru/misi']),missing=[]
let sample
function say(text,detail=''){
  if(lines.has(text))return
  assert.ok(text,sample+' '+detail)
  lines.add(text)
  const ids=voiceClips('guru',text)
  if(!ids.length)missing.push([sample,detail,text].filter(Boolean).join(' · '))
  for(const id of ids)clips.add(id)
}
function hints(q){
  for(let i=1;i<=3;i++)say(q.guide(i).text,'petunjuk '+i)
}
function answer(a){
  // The final answer is displayed as a score. The replay button instead reads the named win.
  if(!a.done&&a.message)say(a.message,'respons')
}
function sequence(g,n,game,ops){
  const q=puzzle(game,g,n)
  for(const id of ops){const r=q.tap(id);answer(r);if(r.done)return null}
  hints(q)
  return q
}
function maps(g,n){
  const todo=[[]],seen=new Set()
  for(const ops of todo){
    // Check hints even after returning to a familiar square. The shortest route
    // may now point to a square the ship has already visited.
    const {items,status}=sequence(g,n,'laut',ops).view()
    const k=items.map(i=>i.model+':'+i.label).join('|')+'#'+status.split(' · ')[0]
    if(seen.has(k))continue
    seen.add(k)
    for(const i of items.filter(i=>!i.disabled)){
      const r=puzzle('laut',g,n)
      for(const id of ops)r.tap(id)
      const a=r.tap(i.id)
      answer(a)
      if(a.ok&&!a.done)todo.push([...ops,i.id])
    }
  }
}
function memory(g,n){
  const ids=puzzle('ingatan',g,n).view().items.map(i=>i.id)
  const model=ids.map(id=>{
    const x=puzzle('ingatan',g,n)
    x.tap(id)
    return x.view().items.find(i=>i.id===id).model
  })
  // Each ordered pair covers side, row, object and match. Reopening a seen pair covers both memory clues.
  for(const a of ids)for(const b of ids)if(a!==b){
    const q=sequence(g,n,'ingatan',[a,b])
    if(q&&!q.view().items.some(i=>i.state==='success')){
      sequence(g,n,'ingatan',[a,b,a])
      // Revisit a familiar partner, then choose another pair to leave the first item familiar.
      for(const t of [a,b]){
        const mate=ids.find((k,i)=>k!==t&&model[i]===model[ids.indexOf(t)])
        sequence(g,n,'ingatan',[a,b,mate])
      }
    }
  }
}
function train(g,n){
  const items=puzzle('kereta',g,n).view().items.filter(i=>i.model==='gerbong')
  const value=i=>Number(i.label.replace('−','-').replace(',','.'))
  const ids=items.sort((a,b)=>(value(a)-value(b))*([3,5].includes(n)?-1:1)).map(i=>i.id)
  // First wrong wagon determines the clue. Every pair in either order covers adjacent-link feedback, also after a swap.
  for(const a of ids)for(const b of ids)sequence(g,n,'kereta',[a,b])
  for(let p=0;p<ids.length;p++)for(const id of ids.slice(p))sequence(g,n,'kereta',[...ids.slice(0,p),id])
}
function patterns(g,n){
  const q=puzzle('pola',g,n),all=q.view().items
  const cells=all.filter(i=>i.hole),opts=all.filter(i=>!i.hole)
  const clear=cells.filter(i=>!i.disabled).map(i=>i.id)
  const use=ops=>sequence(g,n,'pola',ops)
  for(const i of cells.keys()){
    if(!cells[i].disabled)for(let j=0;j<cells.length;j++)if(j!==i)use(['tukar'+i+'-'+j])
    const same=cells.flatMap((o,j)=>o.role===cells[i].role&&j!==i?[j]:[])
    const diff=cells.findIndex(o=>o.role!==cells[i].role)
    for(const a of opts.keys()){
      const put='fill'+a+'-'+i
      use([put])
      use([...clear,put,'fill'+a+'-'+diff])
      for(const j of same)use([...clear,put,'fill'+((a+1)%opts.length)+'-'+j])
      const group=same.map(j=>'fill'+a+'-'+j)
      use([...clear,...group,put])
      use([...clear,...group,put,'pola'+i])
      use([...clear,put,'pola'+i])
    }
  }
}

// Reversing a move exposes extra feedback. When a move ends a round or advances the
// rocket, replay the shortest path to restore the original board instead.
function explore(game,g,n){
  const key=({fuel,castle,items})=>fuel?[fuel.pos,fuel.amount].join('/'):
    castle?castle.heights.join('/'):items.filter(o=>o.state==='selected').map(o=>o.id).join('/')
  const todo=[[]],seen=new Set([key(target(game,g,n).view())])
  for(const path of todo){
    function replay(){
      const q=target(game,g,n)
      for(const id of path)q.tap(id)
      return q
    }
    let q=replay()
    hints(q)
    const {items,fuel}=q.view()
    for(const {id,disabled} of items){
      if(disabled)continue
      const a=q.tap(id)
      assert.ok(a.ok,sample)
      if(a.done){q=replay();continue}
      const next=q.view(),k=key(next)
      if(!seen.has(k)){seen.add(k);todo.push([...path,id])}
      if(next.fuel?.pos!==fuel?.pos){
        say(q.prompt,'pos berikutnya')
        q=replay()
      }else{
        answer(a)
        const i=id.at(-1)
        const inverse=game==='timbang'?id:fuel?'pick'+fuel.jets.indexOf(-fuel.jets[i]):
          (id.startsWith('pick')?'down':'pick')+i
        const undo=q.tap(inverse)
        assert.ok(undo.ok&&!undo.done,sample)
        answer(undo)
      }
    }
  }
}

function markets(g,n){
  // Only the first unfinished order gets hints. Complete earlier orders, then vary
  // the total and last package of this order, including remainders that cannot fit.
  const initial=target('pasar',g,n).view()
  const prefix=[]
  for(const [i,basket] of initial.baskets.entries()){
    const model=initial.items[i].model
    const packs=initial.items.filter(o=>o.id.startsWith('pick')&&o.model===model)
    const queue=[[]],seen=new Set()
    let solved
    for(const path of queue){
      const q=target('pasar',g,n)
      // Add this order first so it can pass its goal without winning the last round.
      for(const id of path)answer(q.tap(id))
      const view=q.view(),{total}=view.baskets[i],k=total+'/'+path.at(-1)
      if(seen.has(k))continue
      seen.add(k)
      for(const p of packs)if(!view.items.find(o=>o.id===p.id).disabled)queue.push([...path,p.id])
      if(total===basket.goal){solved=path;continue}
      for(const id of prefix)q.tap(id)
      hints(q)
      if(!total){
        q.tap(packs[0].id)
        answer(q.tap('order'+i))
      }
    }
    assert.ok(solved,sample)
    prefix.push(...solved)
  }
}

const names={laut:'Laut Bintang',angkasa:'Roket Angka',pasar:'Pasar Ceria',kereta:'Kereta Angka',
  ingatan:'Kotak Kejutan',kastel:'Kastel Ajaib',timbang:'Timbang Tepat',pola:'Jejak Pola'}
const routes={laut:maps,kereta:train,ingatan:memory,pola:patterns}
for(const [game,name] of Object.entries(names))for(let g=0;g<=6;g++)for(let n=1;n<=5;n++){
  sample=game+' '+g+'/'+n
  const q=(routes[game]?puzzle:target)(game,g,n)
  say(q.prompt,'awal')
  hints(q)
  say('Alhamdulillah, '+name+' misi '+n+' selesai!','baca setelah menang')
  if(routes[game])routes[game](g,n)
  else if(game==='pasar')markets(g,n)
  else explore(game,g,n)
}

// Static prompts from compare, drag feedback, and the audio settings panel.
sample='arena'
say('Tersimpan! Coba cara lain, lalu ketuk Tukar untuk membandingkan.')
say('Perhatikan apa yang berubah. Ketuk Tukar untuk melihat susunan tadi.')
say('Misi selesai!')
say('Halo! Yuk, kita belajar bersama. Hitung baloknya satu per satu.')
sample='pasar'
say('Cari pesanan dengan gambar yang sama.')
say('Paket itu belum masuk. Coba ukuran yang lain.')
sample='kastel'
say('Ketuk benda yang masih bisa dipilih, ya.')
sample='pola'
say('Ketuk petak lain, ya.')
for(const [name,card] of Object.entries(tandaMain)){
  sample='jurnal '+name
  for(const t of ucapanTanda(card))say(t)
}

// Live hints include the instructions for the current Pulau Kubus view.
const intro='Seret kubus dari baki ke papan atau kembalikan ke baki. '
const blank='Papan masih kosong. Pilih Pasang untuk mulai menyusun kubus.'
const examples='Pilih Tandai petak untuk mencobanya di papan 2D.'
const layer=['Putar papan untuk melihat tiap lapisan. ','Angka di petak menunjukkan tinggi tumpukan. '].map(s=>s+'Pilih Pasang atau Ambil untuk melanjutkan.')
for(const [g,{missions}] of tracks.entries())for(const [n,m] of missions.entries()){
  sample='pulau '+g+'/'+(n+1)
  const multi=m.max>1,first=intro+(multi?'Pilih Pasang atau Ambil untuk mengetuk.':'Ketuk petak untuk pasang atau ambil.')
  const plain=[first+(multi?' Angka menunjukkan tinggi tumpukan.':''),first+' Geser laut untuk memutar.']
  const boards=new Map()
  const add=h=>boards.set(h.join(','),h)
  add(m.initial)
  const len=m.initial.length
  for(let k=0;k<=len;k++){
    for(const direction of [-1,1])for(let h=0;h<m.max;h++){
      add(m.initial.map((_,i)=>h+Number((direction===1?i:len-1-i)<k)))
    }
    if(k<len){
      const d=m.initial.map(()=>multi?m.target/len:1)
      for(const val of [0,m.max]){
        const b=d.slice();b[k]=val;add(b)
        const single=d.map(()=>0);single[k]=val;add(single)
      }
    }
  }
  if(m.fullRows)for(let mask=0;mask<2**m.rows;mask++){
    const h=m.initial.map((_,i)=>mask>>Math.floor(i/m.cols)&1)
    add(h)
    h.forEach((v,i)=>{const z=[...h];z[i]=1-v;add(z)})
  }
  let solved=false
  for(const h of boards.values()){
    const tip=suggest(m,h)
    const result=check(m,h)
    if(result.ok){solved=true;say(result.message,'berhasil')}
    const clue=tip?tip.clue:'Bentukmu sudah pas. Simpan, lalu coba susunan lain. Apa yang berubah?'
    for(const how of [...plain,...(h.some(Boolean)?layer:[blank])]){
      say(m.prompt+' '+how,'baca soal')
      say(clue+' '+how,'petunjuk')
    }
    if(tip)say(tip.move+' '+examples,'contoh')
  }
  assert.ok(solved,sample)
}

// All orders of the four toys, including both recorded equations and replay prompts.
sample='neraca'
const toys=['lonceng','apel','susu','kado']
for(const t of ['Geser kembali ke meja di bawah.','Arahkan ke piring di kanan.','Ada cara lain untuk membuat 5?'])say(t)
function visit(tray){
  const t=sum(tray),k=resultKey(tray)
  say(t?'Kiri lima. Kanan '+t+'. '+guidance(tray,0):'Peti di kiri beratnya lima. Geser atau ketuk benda untuk mengisi timbangan kanan. Buat kedua sisi sama berat.','baca posisi')
  if(k){
    const math=k.split('+').join(' + ')+' = 5'
    for(const second of [true,false]){
      say('Seimbang! '+math+'. '+(second?'Kamu sudah menemukan dua cara.':'Bisakah kamu mencoba cara lain?'),'baca ulang')
      say(math+'. '+(second?'Dua cara sudah kamu temukan.':'Coba cari cara lain, yuk!'),'menang')
    }
  }else for(const stars of [[],['1+4'],['2+3'],['1+4','2+3']])for(let h=1;h<=3;h++)say(guidance(tray,h,stars),'petunjuk '+h)
  for(const id of toys)if(!tray.includes(id))visit([...tray,id])
}
visit([])

// All 3^6 distributions across two pans and the tray, with either discovery saved.
sample='dua'
const sideName={left:'kiri',right:'kanan',tray:'meja'}
say('Pilih piring kiri, kanan, atau meja.')
const pieces=Object.keys(weights)
for(let code=0;code<3**pieces.length;code++){
  const state={left:[],right:[]}
  for(const [i,id] of pieces.entries()){
    const j=Math.floor(code/3**i)%3
    if(j)state[j===1?'left':'right'].push(id)
  }
  const {left,right,remaining,key}=weigh(state)
  if(key){
    say('Seimbang! Kedua sisi sama berat.')
    say('Dua cara ditemukan! Kiri sebelas. Kanan sebelas. Hebat!','menang')
    for(const reason of ['Seimbang!','Cara yang sama!']){
      say(reason+' Kiri sebelas. Kanan sebelas. Bisakah kamu menemukan cara lain?','menang')
    }
    continue
  }
  if(remaining===6)say('Seret benda ke piring kiri atau kanan. Coba buat kedua sisi sama berat. Gunakan semua benda.')
  else if(left===right)say('Sudah rata! Masih ada '+remaining+' benda di meja.')
  else say('Kiri '+left+'. Kanan '+right+'. '+(left>right?'Kiri':'Kanan')+' lebih berat '+Math.abs(left-right)+'. '+(remaining?'Coba isi sisi lain.':'Coba pindahkan benda.'),'baca posisi')
  say(left===right?'Coba pasangkan satu benda berat dengan beberapa benda ringan.':'Perhatikan jarum. Sisi mana yang turun?','petunjuk 1')
  say('Semua benda beratnya 22. Bisakah setiap piring berisi 11?','petunjuk 2')
  for(const stars of [[],['4+7'],['1+3+7'],['4+7','1+3+7']]){
    const {id,from,to}=stepFor(state,stars)
    say('Pindahkan '+id+' dari '+sideName[from]+' ke piring '+sideName[to]+'.','petunjuk 3')
  }
}

for(const id of clips)assert.ok(statSync(new URL('../web/assets/'+id+'.mp3',import.meta.url)).size>0,id)
console.log('Main bebas:',lines.size,'teks unik,',clips.size,'klip,',missing.length,'belum tersedia')
assert.equal(missing.length,0,missing.slice(0,30).join('\n'))
