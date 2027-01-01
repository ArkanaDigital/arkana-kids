import {malam,units,sources} from './lab-data.mjs'
import {panel} from './lab-art.mjs'
import {layar} from './layar.mjs'
import {lesson,initial,restore,evaluate,remaining,report,labels,measure} from './lab-model.mjs'

const word=(n)=>'Langkah '+(n+1)
const lineId=(g,n)=>'S'+g+'-'+String(n).padStart(2,'0')
const button=(key,label,cls='',attrs='')=>'<button type="button" data-lab="'+key+'" class="'+cls+'" '+attrs+'>'+label+'</button>'
const active=value=>'aria-pressed="'+value+'"'
function permute(n,seed){
  const list=Array.from({length:n},(_,i)=>i)
  for(let i=n-1;i>0;i--){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    const index=(seed>>>13)%(i+1)
    ;[list[i],list[index]]=[list[index],list[i]]
  }
  return list
}
function pair(rows){
  const samples=rows.slice(-2)
  return '<div class="lab-pair">'+samples.map(r=>'<div><small>'+r.params+'</small><b>'+r.result+'</b></div>').join('')+'</div>'
}
function table(records){
  if(!records.length)return '<p>Belum ada catatan alat. Ketuk alat untuk mencoba.</p>'
  return '<table><thead><tr><th>Uji</th><th>Kondisi</th><th>Hasil</th></tr></thead><tbody>'+
    records.map((r,i)=>'<tr><td>'+(i+1)+'</td><td>'+r.params+'</td><td>'+r.result+'</td></tr>').join('')+'</tbody></table>'
}

export function mount(root,ctx){
  const unit=units[ctx.id],g=unit.grade,variant=ctx.variant||0
  const steps=lesson(ctx.id,variant)
  const criterion=steps.findIndex(t=>t.criterion)
  let state=restore(steps,ctx.state)
  let feedback=ctx.state?.version&&!state.step&&ctx.state.step?'Catatan tidak lengkap. Coba dari awal kegiatan ini.':''
  let demo=false,undo=null,playing=false,serial=0,playingTimer
  let lastTap=-1,marked=false
  const spoken=ns=>{
    if(!ns?.length)return
    const ticket=++serial
    playing=true
    clearTimeout(playingTimer)
    const release=()=>{if(serial===ticket)playing=false}
    playingTimer=setTimeout(release,30000)
    Promise.resolve(ctx.say(...ns.map(n=>lineId(g,n)))).finally(release)
  }
  const pentas=layar(root,ctx,{pelajaran:ctx.id[3],malam:malam.has(ctx.id),muat:()=>import('./alat-ipa.mjs')})
  const contoh=t=>state.params.map((n,i)=>i?n:(n+1)%(t.knobs[0].length-1))
  /** Isi meja 3D untuk langkah ini. Datanya sama dengan yang dipakai gambar dan tombolnya. */
  function meja({alat,urut}){
    const t=task(),coba=t.kind==='trial',benda=(tool,x,uji,lain,recolor=t.recolor)=>({kunci:[tool,x,recolor].join(),sejenis:tool,keadaan:x,w:lain?.coba&&alat[tool].wc||alat[tool].w,uji,
      bangun:K=>alat[tool].bangun(K,x,variant,recolor),...lain})
    if(demo)return [t.kind==='trial'?benda(t.tool,contoh(t),true):benda('gutter',[0,0],true)]
    if(t.tap||t.art)return susunan(t).map(i=>{
      const pilih=t.tap?state.selected.some(x=>x[0]===i):state.selected.includes(i),tool=t.tap?t.tool:t.art
      return benda(tool,tool==='cover'?[i,Number(!!t.transfer)]:[i],t.tap?pilih:!t.guess,{aksi:'choice-'+i,pilih,coba})
    })
    if(t.kind==='trial')return [benda(t.tool,state.params,marked&&!!state.selected.at(-1)?.every((n,i)=>n===state.params[i]),{aksi:'test',coba,mundur:true})]
    if(t.kind==='order')return [{kunci:state.step+':'+state.selected+state.ready,sejenis:'urut'+state.step,keadaan:state.selected,w:urut.w,coba:!state.ready,
      bangun:K=>urut.bangun(K,{kartu:t.options,pilih:state.selected,siklus:t.cycle&&state.ready,acak:susunan(t)})}]
    // Soal pilihan memakai alat yang terakhir dicoba sebagai bukti. Sebelum percobaan pertama, alatnya belum diuji.
    const lalu=steps.slice(0,state.step).findLastIndex(x=>x.kind==='trial'),a=steps[lalu]||steps.find(x=>x.kind==='trial')
    if(!a)return [benda('tanya',[],false)]
    if(a.tap)return a.knobs[0].slice(1).map((_,i)=>benda(a.tool,[i],lalu>=0,null,a.recolor))
    return [benda(a.tool,lalu<0?a.start||a.knobs.map(()=>0):state.history[lalu].at(-1),lalu>=0,null,a.recolor)]
  }
  const save=()=>ctx.save(report(steps,state,variant))
  const view=()=>report(steps,state,variant)
  const task=()=>steps[state.step]
  const pilihan=t=>t.tap?t.knobs[0].slice(1):t.options
  const susunan=t=>t.fixed||t.reverse||t.cards?pilihan(t).map((_,i)=>t.reverse?pilihan(t).length-i-1:i):
    permute(pilihan(t).length,(g+5)*47+state.step*29+variant*137)
  function choices(t){
    const options=pilihan(t),order=susunan(t)
    const art=t.tap?t.tool:t.art
    return '<div class="lab-choices '+(art?'lab-pictures':'')+(art==='ramp'&&t.transfer?' lab-reverse':'')+'">'+order.map(i=>{
      const pos=t.tap?state.selected.findIndex(x=>x[0]===i):state.selected.indexOf(i)
      const checked=pos!==-1,chosen=t.kind==='order'?pos+1:'✓'
      const params=art==='cover'?[i,Number(!!t.transfer)]:[i]
      const drawing=art?panel(art,params,t.tap?checked:!t.guess,variant,t.recolor):''
      return button('choice-'+i,drawing+'<span>'+(checked?'<b>'+chosen+'</b>':'')+options[i]+'</span>',
        'lab-choice'+(lastTap===i?' lab-last':''),active(checked))
    }).join('')+'</div>'
  }
  function controls(t){
    const {params,selected}=state
    const done=selected.at(-1)?.every((n,i)=>n===params[i])
    const after=marked&&done
    return '<div class="lab-instrument">'+panel(t.tool,params,after,variant,t.recolor)+
      (after?'<output>'+measure(t.tool,params,variant)+'</output>':'<small>'+labels(t,params)+'</small>')+'</div>'+
      '<div class="lab-knobs">'+t.knobs.map(([name,...list],i)=>'<div role="group" aria-label="'+name+'"><b>'+name+'</b>'+
        list.map((value,j)=>button('set-'+i+'-'+j,t.tool==='lightbox'?['← ','→ '][j]+value:value,'lab-option',active(params[i]===j))).join('')+'</div>').join('')+
        button('test','▶ &nbsp;'+(t.move||'Uji alat'),'btn lab-test')+'</div>'
  }
  function puzzle(t,records){
    if(t.kind==='trial'&&!t.tap)return '<div class="lab-bench">'+controls(t)+'</div>'
    let cue=''
    if(t.kind==='order'){
      const arranged=state.selected.map(i=>t.options[i])
      cue='<div class="lab-chain">'+(arranged.join(' → ')||'Pilih kartu pertama')+
        (t.cycle&&state.ready?' ↻':'')+'</div>'
      if(t.either&&arranged.length)cue+='<p>'+(
        state.ready?'Wadah satu berisi klip, wadah dua kerikil, wadah tiga pasir.':
        state.selected[0]?'Pasir lolos. Klip dan kerikil masih bersama.':'Klip menempel. Kerikil dan pasir masih bersama.')+'</p>'
    }
    if(t.byCriterion)cue+='<p>Patokan dari rak • <b>'+steps[criterion].options[state.history[criterion][0]]+'</b></p>'
    if(t.tap||t.art)return choices(t)+cue
    let preview=''
    if(!cue&&records.length){
      const last=records.at(-1),trials=records.filter(r=>r.step===last.step)
      preview=pair(trials)
    }else if(!records.length&&!cue){
      const instrument=steps.find(a=>a.kind==='trial')
      if(instrument)preview='<div class="lab-preview">'+panel(instrument.tool,instrument.start||instrument.knobs.map(()=>0))+'</div>'
    }
    return preview+cue+choices(t)
  }
  function tips(t){
    if(!state.guide)return ''
    const tip=state.guide===1?t.hint:!demo?'Periksa lagi • '+t.hint:'Lihat contoh gerakan. Giliranmu setelah ini.'
    let example=''
    if(demo){
      // Tunjukkan cara memakai kontrol di papan lain. Tidak menambahkan pengamatan.
      if(t.kind==='trial'){
        const params=contoh(t)
        example='<div class="lab-example">'+panel(t.tool,params,true,variant,t.recolor)+'<span>Contoh · '+labels(t,params)+'</span></div>'
      }else{
        example='<div class="lab-example">'+panel('gutter',[0,0],true)+'<span>Contoh · perhatikan tetesnya. '+(t.kind==='order'?'Talang → Cangkir':'Lalu pilih gambar yang cocok.')+'</span></div>'
      }
    }
    return '<aside class="lab-tip">'+tip+example+'</aside>'
  }
  function guide(t){
    if(t.kind!=='trial'||t.tap||state.ready)return ''
    const pending=remaining(t,state.selected)
    if(!pending.length)return ''
    if(t.variants){
      if(t.tool==='beam')return 'Gunakan satu posisi lampu dan layar untuk ketiga catatan. Cermin datar saat uji lurus.'
      return 'Coba satu susunan lengkap. Kamu juga boleh memakai cara lain.'
    }
    return 'Masih perlu dicatat • '+labels(t,pending[0])
  }
  function notebook(r){
    return '<details class="lab-book"><summary>Buku catatan · '+r.records.length+' pengamatan</summary>'+
      '<h3>'+unit.story+'</h3><p>'+unit.intro+'</p><p><strong>'+unit.question+'</strong></p>'+
      (r.prediction?'<p>Dugaan awalku • '+r.prediction+'</p>':'')+table(r.records)+
      '<p>'+unit.action+'</p><a href="#/lembar/'+ctx.id+'">Buka lembar kegiatan dan kode QR</a></details>'+
      '<details class="lab-book"><summary>Untuk pendamping</summary><p><strong>'+unit.prerequisite+'</strong> '+unit.skill+'</p>'+
      '<p>'+unit.result+'</p><p><strong>Di rumah</strong> · '+unit.home+'</p>'+
      '<p>Angka dan diagram adalah contoh untuk belajar. Waktu simulasi dipercepat. Bagan kehidupan menunjukkan hubungan fungsi, tanpa meniru bentuk makhluk hidup.</p>'+
      '<p><strong>Adaptasi Arkana</strong> · '+unit.placement+' '+unit.source+'.</p>'+
      unit.refs.map(key=>'<a target="_blank" rel="noopener noreferrer" href="'+sources[key][1]+'">'+sources[key][0]+' ↗</a>').join('')+'</details>'
  }
  function draw(focus,ulang){
    const t=task(),i=state.step,last=i===steps.length-1
    const snap=view(),records=snap.records,rows=records.filter(r=>r.step===i)
    const opened=Array.from(root.querySelectorAll('details'),node=>node.open)
    let navigation=''
    if(state.ready){
      const finalStep=last||t.short
      navigation='<div class="lab-affirm">'+(last?'<b>'+unit.effect+'</b>':t.guess?'Dugaan dicatat. Mari kita uji.':t.short?'Koper terkunci.':'✓ '+(t.kind==='trial'?'Catatan lengkap':'Cocok'))+'</div>'+
        '<div class="lab-go">'+(t.short?button('next','Coba lagi →','btn outline'):'')+
        button(finalStep?'finish':'next',finalStep?'✓ Simpan':'Lanjut →','btn')+'</div>'
    }
    root.innerHTML='<section class="lab-wrap'+(!g?' lab-young':'')+'" data-unit="'+ctx.id+'" data-step="'+i+'">'+
      '<div class="lab-meta"><span>'+(t.guess?'Dugaan':t.transfer?'Tantangan baru':t.kind==='trial'?'Meja uji':'Bukti')+' · '+word(i)+' / '+steps.length+'</span><span>Simulasi</span></div>'+
      '<progress value="'+(i+Number(state.ready))+'" max="'+steps.length+'" aria-label="Kemajuan"></progress>'+
      '<h2 tabindex="-1">'+t.q+'</h2>'+(pentas.aktif&&!state.ready&&(t.kind==='trial'||t.kind==='order'&&!t.art)?'<p class="lab-geser">Geser barangnya di meja, atau pakai tombol.</p>':'')+puzzle(t,records)+
      (rows.length?pair(rows):'')+
      '<div class="lab-notice" aria-live="polite">'+(feedback?'<p>'+feedback+'</p>':'')+
        ((!feedback&&guide(t))?'<small>'+guide(t)+'</small>':'')+'</div>'+tips(t)+navigation+
      '<div class="lab-tools">'+button('help','? Petunjuk')+
      (undo||state.selected.length?button('undo','↶ Batalkan'):'')+button('retry','↻ Ulangi')+'</div>'+
      (ctx.alat?'<small data-bekal>'+ctx.alat.nama+(ctx.alat.punya?' milik tim.':' pinjaman bengkel. Kita kembalikan setelah kegiatan.')+'</small>':'')+
      notebook(report(steps,state,variant,true))+'</section>'
    root.querySelectorAll('details').forEach((node,n)=>node.open=!!opened[n])
    const terlihat=pentas.tampil(meja,{ulang,langsung:focus===undefined})
    if(focus){
      const hit=focus==='top'?root.querySelector('h2'):root.querySelector('[data-lab="'+focus+'"]')
      hit?.focus({preventScroll:true})
      if(focus==='top')root.parentNode.scrollTop=root.scrollTop=0
      else if(hit?.getBoundingClientRect().bottom>innerHeight-10)hit.scrollIntoView({block:'nearest'})
    }
    return terlihat
  }
  function patch(next,focus,voice,fx,ulang){
    const beres=!state.ready&&next.ready
    state={...state,...next}
    save()
    const terlihat=draw(focus,ulang)
    if(beres&&!task().guess)terlihat.then(()=>{if(!ctx.signal.aborted)pentas.rayakan()})
    // Di panggung 3D bunyinya menunggu bola sampai di bel.
    if(pentas.aktif&&fx&&['knock','bell'].includes(fx)){
      terlihat.then(()=>{if(!document.hidden&&!ctx.signal.aborted)ctx.fx(fx)})
      spoken(voice)
      return
    }
    const roll=fx&&['knock','bell'].includes(fx)&&root.querySelector('.lab-last .lab-run .lab-board .lab-travel')
    if(roll&&matchMedia('(prefers-reduced-motion:no-preference)').matches){
      roll.addEventListener('animationend',()=>{if(!document.hidden&&roll.isConnected)ctx.fx(fx)},{once:true})
    }else if(fx)ctx.fx(fx)
    spoken(voice)
  }
  function addTest(t,params){
    let selected=[...state.selected,params]
    if(selected.length>64){
      // Pertahankan bukti yang diperlukan dan sepuluh uji terakhir.
      const needed=[t.goals,...t.variants||[]].flat().map(x=>x.join())
      selected=selected.filter((r,i)=>{
        const at=needed.indexOf(r.join())
        if(at>=0)needed.splice(at,1)
        return at>=0||i>=selected.length-10
      })
    }
    const ready=evaluate(t,selected),previous=state.selected.at(-1)
    const changed=previous?t.knobs.filter((_,i)=>previous[i]!==params[i]).map(row=>row[0]):[]
    const progress=remaining(t,selected).length<remaining(t,state.selected).length
    if(!ready&&!t.tap&&(!progress||changed.length>1&&!t.variants)){
      feedback=changed.length>1?'Dua hal atau lebih berubah • '+changed.join(', ')+'. Samakan satu dahulu.':t.hint
    }
    const fx=t.tool==='roll'&&params[0]?'tap':t.fx||'place'
    const line=t.cards?.[params[0]]||(ready?t.success:feedback&&t.fail)
    marked=true
    patch({params,selected,ready,revisions:state.revisions+Number(!!feedback)},ready?state.step===steps.length-1?'finish':'next':t.tap?'choice-'+params[0]:'test',
      line?[line]:[],fx,t.tap?'choice-'+params[0]:'test')
  }
  function choose(t,index){
    lastTap=index
    if(t.tap)return addTest(t,[index])
    const selected=t.kind==='order'?state.selected.includes(index)?state.selected.filter(n=>n!==index):[...state.selected,index]:[index]
    const ready=evaluate(t,selected,state.history[criterion]?.[0])
    const wrong=!ready&&(t.kind==='pick'||selected.length===t.options.length)
    if(wrong)feedback=t.hint
    const line=ready?t.success:wrong?t.fail:null
    patch({selected:wrong?[]:selected,ready,revisions:state.revisions+Number(wrong)},
      ready?state.step===steps.length-1||t.short?'finish':'next':'choice-'+index,
      line?t.short&&ready?[line,19]:[line]:[],wrong?'retry':t.fx||(ready?'right':'place'))
  }
  function act(event){
    const node=event.target.closest('[data-lab]')
    if(!node||ctx.signal.aborted)return
    const key=node.dataset.lab,[op,a,b]=key.split('-'),t=task()
    const skip=root.parentNode?.querySelector('[data-skip]:not([hidden])')
    if(playing&&skip&&!['help','retry','undo'].includes(op)){
      skip.focus({preventScroll:true})
      skip.scrollIntoView({block:'nearest'})
      return
    }
    feedback=''
    demo=false
    lastTap=-1
    if(op==='finish'){
      if(state.ready&&(t.short||state.step===steps.length-1)){
        ctx.stop()
        const completed=view()
        ctx.finish({...completed,evidence:unit.effect+' '+completed.evidence})
      }
      return
    }
    if(op==='next'){
      if(!state.ready||state.step===steps.length-1)return
      undo=null
      marked=false
      const next=steps[state.step+1]
      if(!next.voice.length)ctx.cue?.(...t.voice.slice(-1).map(n=>lineId(g,n)))
      patch({...initial(steps,state.step+1),history:[...state.history,state.selected]},'top',next.voice)
      return
    }
    if(op==='undo'){
      marked=false
      if(undo){state=undo;undo=null;save();draw('top');return}
      const selected=state.selected.slice(0,-1)
      const params=t.kind==='trial'?(selected.at(-1)||initial(steps,state.step).params):state.params
      patch({selected,params,ready:!!selected.length&&evaluate(t,selected,state.history[criterion]?.[0])},'top')
      return
    }
    if(op==='help'){
      const guide=Math.min(3,state.guide+1)
      demo=guide===3
      const line=guide===1?t.fail:guide===3?t.demo:null
      patch({guide,help:Math.max(state.help,guide)},'help',line?[line]:guide===1?t.voice:[])
      return
    }
    undo=state
    if(op==='retry'){
      marked=false
      patch({...initial(steps,state.step),revisions:state.revisions+1},'top',t.voice)
    }else if(op==='set'){
      marked=false
      const params=state.params.slice()
      params[+a]=+b
      patch({params,ready:false},key,[],'tap')
    }else if(op==='test')addTest(t,state.params)
    else if(op==='choice')choose(t,+a)
  }
  root.addEventListener('click',act)
  marked=state.selected.length>0
  draw()
  if(!Object.keys(ctx.state||{}).length)spoken(task().voice)
  else{
    const previous=steps.slice(0,state.step+1).findLast(t=>t.voice.length)
    ctx.cue?.(...(previous?.voice||[]).map(n=>lineId(g,n)))
  }
  return ()=>{
    clearTimeout(playingTimer)
    root.removeEventListener('click',act)
    pentas.buang()
    ctx.stop()
  }
}
