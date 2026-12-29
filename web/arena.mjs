import {initFaces} from './wajah.mjs'
import {preview} from './amati.mjs'
import {gestures} from './gerak.mjs'
import {drawPieces,illustrate,scenery,guides,animateMove} from './adegan.mjs'
import {puzzle} from './rute.mjs'
import {target} from './target.mjs'
import {toy} from './bobot-toy.mjs'

const games=[
  ['laut','Laut Bintang','Arah dan rute',puzzle],
  ['angkasa','Roket Angka','Atur bahan bakar',target],
  ['pasar','Pasar Ceria','Jumlah dan paket',target],
  ['kereta','Kereta Angka','Urutan bilangan',puzzle],
  ['ingatan','Kotak Kejutan','Cari pasangan',puzzle],
  ['kastel','Kastel Ajaib','Tinggi menara',target],
  ['timbang','Timbang Tepat','Berat dan satuan',target],
  ['pola','Jejak Pola','Pola berulang',puzzle],
  ['pulau','Pulau Kubus','Susun kubus']
]
const steps=[1,2,3,4,5]
const key='arkana.ja1.arena.v1'
const label=g=>g?'Kelas '+g:'TK B'
const gradeOptions=(levels,g)=>levels.map(l=>`<option value="${l.grade}" ${l.grade===g?'selected':''}>${l.name}</option>`).join('')
const route=(game,g,n)=>game==='pulau'?`#/pulau/${g}/${n}`:`#/main/${game}/${g}/${n}`
const hub=g=>'#/arena/'+g
const slot=(game,g,n)=>[game,g,n].join('-')
let log={}
try{
  const data=JSON.parse(localStorage.getItem(key))
  if(data&&typeof data==='object'&&!Array.isArray(data))log=data
}catch{/* Continue in memory. */}
const earned=(game,g,n,cubes)=>game==='pulau'?!!cubes[g+'-'+n]?.earned:log[slot(game,g,n)]?.star===true
export const starCount=(g,cubes)=>games.reduce((s,[id])=>s+steps.filter(n=>earned(id,g,n,cubes)).length,0)
const pages=new Map()
const illustration=i=>`<span class="cover-art" style="--col:${i%3};--row:${Math.floor(i/3)}" aria-hidden="true"></span>`

export function lobby(g,{book,cubes,page,icon,pager,paginate,sound}){
  const tiles=games.map(([game,name,summary],i)=>{
    const done=n=>earned(game,g,n,cubes)
    const pending=steps.find(n=>!done(n)),count=steps.filter(done).length
    const saved=log[slot(game,g,pending)]
    return `<a class="world" data-game="${game}" href="${route(game,g,pending||1)}">
      ${illustration(i)}
      <div class="world-info"><h2>${name}</h2><span>${summary}</span>
        <div class="world-stars" aria-label="${count} dari 5 bintang">${steps.map(n=>`<span class="${done(n)?'earned':''}">${icon('star',19)}</span>`).join('')}</div>
        <b>${!pending?'Main lagi':saved?.moves?.length||count?'Lanjut misi '+pending:'Mulai'}</b>
      </div>
    </a>`
  }).join('')
  page('Arena 3D',`<section class="lobby">
    <div class="lobby-head"><a class="back" href="#/" aria-label="Peta belajar">${icon('back',22)}</a>
      <h1>Arena <em>3D</em></h1>
      <span class="star-total">${icon('star',21)} ${starCount(g,cubes)}/45</span>
      <label class="arc-grade"><select aria-label="Pilih jenjang">${gradeOptions(book.levels,g)}</select>${icon('right',16)}</label>
    </div>
    <div class="worlds tiles">${tiles}</div>
    ${pager()}
  </section>`)
  document.querySelector('.arc-grade select').onchange=e=>{location.hash=hub(e.target.value)}
  const list=document.querySelector('.worlds')
  for(const [i,a] of [...list.children].entries())a.onclick=()=>{pages.set(g,i)}
  return {destroy:paginate(list,document.querySelector('.pager'),i=>{
    pages.set(g,i)
    sound.play('tap')
  },pages.get(g)||0)}
}

const seal='<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 1l5.6 6h8.2v8.2L40 20l-6.2 5.6v8.2h-8.2L20 39l-5.6-5.2H6.2v-8.2L0 20l6.2-4.8V7h8.2Z"/><circle cx="20" cy="20" r="7.5"/></svg>'
const bulb='<svg viewBox="0 0 24 24" aria-hidden="true" class="bob-i"><path fill="#fff9c3" d="M9 16c0-2-4-3-4-8A7 7 0 0 1 19 8c0 5-4 6-4 8z"/><path d="M9 19h6M11 22h2M12 16v-5L10 9m2 2 2-2"/></svg>'

export function playGame(game,g,n,api){
  const {page,icon,listen,sound,toast,cubes,simpanan}=api
  const entry=games.find(row=>row[0]===game)
  if(!entry?.[3]){location.replace(hub(g));return}
  const [,name,,factory]=entry
  const active=slot(game,g,n),memory=log[active]
  let star=memory?.star===true
  let moves=Array.isArray(memory?.moves)&&(game!=='angkasa'||memory.lab)?memory.moves:[]
  let sample=Array.isArray(memory?.sample)?memory.sample:null
  let shown
  let mission,won,reminder,live=true,flat=false,three
  let displayed=[],level=0,hint,spoken,prior
  function replay(){
    mission=factory(game,g,n)
    won=false
    let used=0
    for(const id of moves){
      if(typeof id!=='string'||won)break
      const result=mission.tap(id)
      if(!result.ok)break
      used++
      won=!!result.done
    }
    moves=moves.slice(0,used)
  }
  function save(){
    log[active]={star,moves,sample,lab:true}
    try{localStorage.setItem(key,JSON.stringify(log))}
    catch{toast('Progres tersimpan selama halaman ini terbuka.')}
  }
  replay()
  const stars=steps.map(i=>`<a data-mission="${i}" href="${route(game,g,i)}" class="${earned(game,g,i,cubes)?'earned':''}"
    aria-label="Misi ${i}${earned(game,g,i,cubes)?', selesai':''}" ${i===n?'aria-current="step"':''}>${i}${icon('star',18)}</a>`).join('')
  document.body.dataset.view='game'
  page(name,`<section id="arcade" data-game="${game}">
    <div class="game-head">
      <a href="${hub(g)}" class="back bob-round" aria-label="Arena 3D">${icon('back',24)}</a>
      <div class="arc-title"><h1>${name}</h1><span>${label(g)} · Misi ${n} dari 5</span></div>
      <button class="mode bob-round" aria-label="Gunakan tampilan 2D" hidden>2D</button>
      <button class="bob-round" data-action="faces"></button>
      <button class="bob-round" data-action="sound" aria-label="Pengaturan suara" aria-haspopup="dialog">${icon('sound',22)}</button>
    </div>
    <nav class="game-steps" aria-label="Pilih misi">
      ${game==='timbang'?'<a class="bob-link" href="#/neraca" aria-label="Timbang Tepat, buat lima">Buat 5</a>':''}
      ${stars}
      ${game==='timbang'?'<a class="dua-link" href="#/dua" aria-label="Timbang Tepat, dua piring">Dua Piring</a>':''}
    </nav>
    <div class="play-info">
      <div class="bob-piece" aria-hidden="true" data-toy="${guides[game]}" data-mood="wave">${toy(guides[game])}</div>
      <div class="arc-help"><p id="objective" aria-live="polite"></p>${listen('')}</div>
    </div>
    <section class="theatre" aria-label="Papan permainan">
      <div class="stage" data-mode="2d">
        <div class="set" aria-hidden="true">${scenery(game)}</div>
        <div class="pieces"></div>
        <div class="badges" aria-hidden="true"></div>
        <svg aria-hidden="true" class="arc-path" preserveAspectRatio="none"></svg>
        <div class="arc-float" aria-hidden="true" hidden><i></i><b></b></div>
      </div>
      <button class="arc-sign" aria-label="Lihat tanda dari ${name}" aria-haspopup="dialog" hidden>${seal}<span>Lihat tanda</span></button>
    </section>
    <div class="game-foot">
      <div id="score" role="status"></div>
      <div class="arc-controls">
        <button data-do="undo" class="bob-round" aria-label="Batalkan langkah" title="Batal">${icon('back',23)}</button>
        <button class="arc-hint">${bulb}<span>Petunjuk</span></button>
        <a class="arc-next" hidden></a>
        <button class="arc-compare" data-do="compare">Simpan</button>
        <button data-do="reset" class="bob-round" aria-label="Ulangi misi" title="Ulangi">${icon('reset',24)}</button>
      </div>
    </div>
    <div class="sparkles" aria-hidden="true"></div>
  </section>`)
  const root=document.querySelector('#arcade')
  const $=s=>root.querySelector(s)
  const field=$('.stage'),board=$('.pieces')
  const speech=$('.listen'),mode=$('.mode'),next=$('.arc-next'),undo=$('[data-do=undo]'),score=$('#score')
  const compare=$('.arc-compare'),sign=$('.arc-sign')
  const ask=$('.arc-hint'),friend=$('.bob-piece')
  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  const clearFaces=initFaces(root,$('[data-action=faces]'),()=>three?.refresh())
  const mood=value=>{friend.dataset.mood=value}
  function praise(){
    const layer=$('.sparkles')
    layer.replaceChildren()
    if(motion.matches)return
    for(let i=0;i<28;i++){
      const dot=document.createElement('i')
      dot.style.cssText=`left:${2+(i*31)%96}%;animation-delay:${(i%7)*.075}s;--drift:${(i*13)%85-42}px`
      layer.append(dot)
    }
  }
  function say(message,tone=''){
    $('#objective').textContent=message
    root.dataset.tone=tone
    speech.dataset.ucap=message
    speech.setAttribute('aria-label','Dengarkan atau hentikan petunjuk')
  }
  function clearHint(){
    level=0
    hint=null
    ask.querySelector('span').textContent='Petunjuk'
    illustrate(field,{})
  }
  function paint(tapped,answer={}){
    const view=shown=mission.view()
    compare.classList.toggle('saved',!!sample)
    compare.textContent=sample?'Tukar':'Simpan'
    compare.title=sample?'Tukar dengan percobaan tersimpan':'Simpan susunan untuk dibandingkan'
    compare.setAttribute('aria-label',compare.title)
    const focus=document.activeElement?.dataset?.piece
    score.className=won?'win':''
    score.textContent=won?answer.message||'Misi selesai! Kamu dapat satu bintang.':view.status
    if(view.balance?.right){
      const weights=view.items.filter(item=>item.state==='selected').map(item=>item.label)
      // Show the child's actual sum, including equivalent ways to balance.
      if(won||weights.length>1){
        const {left,right}=view.balance
        const sign=left===right?'=':left>right?'>':'<'
        score.textContent=view.items[0].label+' '+sign+' '+weights.join(' + ')
      }
    }
    const tone=won?'win':answer.tone||(!answer.message?'':'retry')
    say(won?'Alhamdulillah, '+name+' misi '+n+' selesai!':answer.message||mission.prompt,tone)
    mood(won?'win':tone==='heavy'||tone==='retry'?'heavy':tapped?'land':'wave')
    next.hidden=sign.hidden=!won
    undo.disabled=(!moves.length&&!prior)
    ask.hidden=won
    undo.title=won?'Coba cara lain':'Batal'
    undo.setAttribute('aria-label',won?'Coba cara lain dari langkah terakhir':'Batalkan langkah')
    if(won){
      const a=$('[aria-current=step]')
      a.classList.add('earned')
      a.setAttribute('aria-label','Misi '+n+', selesai')
      const step=steps.find(i=>i>n&&!earned(game,g,i,cubes))||steps.find(i=>!earned(game,g,i,cubes))
      next.href=step?route(game,g,step):hub(g)
      next.textContent=step?'Lanjut misi '+step:'Pilih game'
    }
    const old=displayed
    displayed=drawPieces(field,view,tapped,won,motion.matches,tone)
    if(three&&!flat)three.show(displayed,tapped,shown)
    if(tapped&&answer.ok&&!motion.matches&&field.dataset.mode==='2d')animateMove(field,game,tapped,old,displayed)
    if(focus){
      const target=board.querySelector('[data-piece="'+focus+'"]:enabled')||board.querySelector('button:enabled')||next
      target.focus({preventScroll:true})
    }
  }
  function cancel(){
    clearTimeout(reminder);clearTimeout(spoken)
    clearHint()
    sound.stop()
  }
  function feedback(message,tone='retry'){
    clearTimeout(spoken)
    say(message,tone)
    mood('heavy')
    clearTimeout(reminder)
    reminder=setTimeout(()=>say(mission.prompt),4300)
    sound.result(speech,{cue:'retry',clip:'coba',follow:message})
  }
  function choose(id){
    if(won)return
    cancel()
    const before=mission.prompt
    const answer=mission.tap(id)
    won=!!answer.done
    if(answer.ok){moves.push(id);prior=null}
    if(won)star=true
    save()
    paint(id,answer)
    if(won){
      praise()
      sound.result(speech,{cue:'win',clip:'misi'})
    }else if(!answer.ok||answer.tone==='retry'||answer.tone==='heavy'){
      feedback(answer.message,answer.tone)
    }else{
      const right=answer.tone==='success'||game==='ingatan'&&displayed.some(i=>i.id===id&&i.state==='success')
      sound.play(right?'right':'place')
      if(before!==mission.prompt){
        say(mission.prompt)
        sound.narrate(speech,{fallback:'soal'})
      }else if(answer.message){
        spoken=setTimeout(()=>sound.narrate(speech),320)
        reminder=setTimeout(()=>say(mission.prompt),4300)
      }
    }
  }
  board.onclick=e=>{
    const piece=e.target.closest('[data-piece]')
    if(piece&&!piece.disabled)choose(piece.dataset.piece)
  }
  const drag=gestures(field,{game,choose,feedback,items:()=>displayed,clearHint,mood,
    carry:(item,pos)=>{
      if(shown?.castle||shown?.baskets)preview(field,shown,item,pos?.dy)
      if(!flat)three?.carry(item,pos)
    },
    paused:()=>won,rotate:angle=>{if(!flat)three?.rotate(angle)}})
  function reset(all){
    drag.cancel()
    cancel()
    $('.sparkles').replaceChildren()
    if(all){
      if(moves.length)prior=moves
      moves=[]
    }else{
      moves=prior||moves.slice(0,-1)
      prior=null
    }
    replay();save();paint()
    if(all&&sound.teacher)sound.narrate(speech,{fallback:'soal'})
    else sound.play('take')
  }
  compare.onclick=()=>{
    drag.cancel()
    cancel()
    const previous=sample
    sample=[...moves]
    if(previous||won){
      moves=previous||[]
      prior=null
      $('.sparkles').replaceChildren()
      replay()
    }
    save()
    paint()
    say(previous?'Perhatikan apa yang berubah. Ketuk Tukar untuk melihat susunan tadi.':
      'Tersimpan! Coba cara lain, lalu ketuk Tukar untuk membandingkan.','hint')
    sound.play('place')
    sound.narrate(speech)
    reminder=setTimeout(()=>say(won?'Misi selesai!':mission.prompt),4700)
  }
  undo.onclick=()=>reset(false)
  // A quiet invitation after the win. It never opens by itself and never blocks the next mission.
  sign.onclick=async()=>{
    clearTimeout(spoken)
    sound.stop()
    try{
      const {bukaJurnal}=await import('./petualangan/jurnal.mjs')
      if(!live)return
      simpanan?.temukan(game)
      await bukaJurnal(api,g,{langsung:game})
    }catch{toast('Tandanya belum bisa dibuka. Coba lagi saat tersambung internet.')}
  }
  $('[data-do=reset]').onclick=()=>reset(true)
  ask.onclick=()=>{
    if(won)return
    clearTimeout(reminder);clearTimeout(spoken)
    level=level%3+1
    hint=mission.guide(level)
    say(hint.text,'hint')
    mood('wave')
    illustrate(field,hint,motion.matches)
    ask.querySelector('span').textContent=['Petunjuk','Bantu lagi','Contohkan','Petunjuk'][level]
    sound.narrate(speech)
  }
  const resize=window.ResizeObserver&&new ResizeObserver(()=>{if(hint)illustrate(field,hint,motion.matches)})
  resize?.observe(field)
  for(const button of [speech,$('[data-action=sound]')])button.addEventListener('click',()=>clearTimeout(spoken))
  // The flat board stays playable whenever the 3D world is loading, unsupported or lost.
  function release(){
    three?.destroy()
    three=null
    field.dataset.mode='2d'
    mode.hidden=true
  }
  mode.onclick=()=>{
    drag.cancel()
    flat=!flat
    field.dataset.mode=flat?'2d':'3d'
    mode.textContent=flat?'3D':'2D'
    mode.setAttribute('aria-label','Gunakan tampilan '+mode.textContent)
    if(flat)three.pause()
    else three.show(displayed,undefined,shown)
  }
  async function load(){
    if(!window.WebGL2RenderingContext||!window.ResizeObserver||navigator.connection?.saveData)return
    try{
      const {panggung}=await import('./petualangan/bebas/panggung.mjs')
      const world=live&&await panggung(root,{game,sound,simpanan,putus:release})
      if(!world)return
      if(!live)return world.destroy()
      three=world
      mode.hidden=false
      field.dataset.mode='3d'
      three.show(displayed,undefined,shown)
    }catch(error){
      console.warn('Main bebas memakai tampilan 2D',error)
      release()
    }
  }
  paint()
  if(!won)sound.narrate(speech,{fallback:'soal'})
  load()
  return {destroy(){
    live=false
    resize?.disconnect()
    drag.destroy()
    clearFaces()
    cancel()
    release()
  }}
}
