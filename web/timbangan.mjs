// The pivot, both handles and the playable weights share the 10 × 7 board.
// Convert to SVG units only when drawing the mechanical parts.
const arm = 2.66, pivot = 3.29, rim = 2.54
const balanceArm = side => `
  <g transform="translate(${side * arm * 100} 0)">
    <g class="tmb-bearing">
      <path d="M-16 3V-48H16V3Z" fill="url(#tmb-steel)" stroke="#124b87" stroke-width="5"/>
      <circle r="22" fill="url(#tmb-glass)" stroke="#124882" stroke-width="5"/>
      <circle r="11" fill="url(#tmb-gold)" stroke="#b85a1e" stroke-width="3"/>
      <circle cx="-3" cy="-4" r="4" fill="#fffbd3"/>
      <g transform="translate(0 ${(rim-pivot)*100})">
        ${side>0?`<g class="tmb-rack">
          <path d="M-181 -6V-151H181V-6" fill="none" stroke="#115085" stroke-width="14" stroke-linejoin="round"/>
          <path d="M-181 -6V-151H181V-6" fill="none" stroke="#4bf2e5" stroke-width="6" stroke-linejoin="round"/>
          <rect x="-193" y="-163" width="386" height="20" rx="10" fill="url(#tmb-gold)" stroke="#a24919" stroke-width="4"/>
          <path d="M-179 -156H179" fill="none" stroke="#fffcb0" stroke-width="4"/>
        </g>`:''}
        <path d="M-205 3Q-192 60 -112 63H112Q192 60 205 3Z" fill="url(#tmb-glass)" stroke="#0c508e" stroke-width="5"/>
        <path d="M-177 30Q-156 47 -116 47H116Q156 47 177 30" fill="none" stroke="#7af5ec" stroke-width="6" stroke-linecap="round"/>
        <path d="M-180 11L-167 30M-155 12L-144 36M180 11L167 30M155 12L144 36" fill="none" stroke="#fff8" stroke-width="6"/>
        <path d="M-210 -8H210V8C210 38 -210 38 -210 8Z" fill="url(#tmb-gold)" stroke="#aa4a13" stroke-width="5"/>
        <ellipse cy="-6" rx="210" ry="22" fill="#fff9ac" stroke="#b95c1b" stroke-width="5"/>
        <ellipse cy="-6" rx="194" ry="15" fill="url(#tmb-copper)"/>
        <ellipse cy="-2" rx="163" ry="11" fill="#ffc73d"/>
        <path d="M-184 13Q-143 18 -120 18M128 17L161 15" stroke="#fffbc8" stroke-width="6" stroke-linecap="round"/>
      </g>
    </g>
  </g>`

export function timbangan(){
  return `<div class="tmb-set">
    <div class="tmb-desk"></div>
    <div class="tmb-rests"></div>
    <svg class="tmb-machine" viewBox="0 0 1000 700" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="tmb-glass" x2="0" y2="1">
          <stop stop-color="#9ffdfc"/><stop offset=".35" stop-color="#28e8e9"/><stop offset=".75" stop-color="#07b6da"/><stop offset="1" stop-color="#0070bb"/>
        </linearGradient>
        <linearGradient id="tmb-steel">
          <stop stop-color="#0671ba"/><stop offset=".26" stop-color="#9effef"/><stop offset=".61" stop-color="#0dd1df"/><stop offset="1" stop-color="#0575b6"/>
        </linearGradient>
        <linearGradient id="tmb-gold" x2="0" y2="1">
          <stop stop-color="#fffab7"/><stop offset=".27" stop-color="#ffed57"/><stop offset=".66" stop-color="#ffbe21"/><stop offset="1" stop-color="#fc7919"/>
        </linearGradient>
        <linearGradient id="tmb-copper" x2="0" y2="1">
          <stop stop-color="#bf571f"/><stop offset="1" stop-color="#ffab18"/>
        </linearGradient>
      </defs>
      <g transform="translate(500 ${pivot*100})">
        <ellipse cy="91" rx="174" ry="15" fill="#8a381956"/>
        <path d="M-53 -3H53Q56 41 105 56V75H-105V56Q-56 41 -53 -3Z" fill="url(#tmb-steel)" stroke="#124882" stroke-width="6"/>
        <rect x="-115" y="46" width="230" height="33" rx="15" fill="url(#tmb-gold)" stroke="#af4e19" stroke-width="5"/>
        <rect x="-146" y="63" width="292" height="28" rx="14" fill="url(#tmb-glass)" stroke="#0c508e" stroke-width="6"/>
        <g class="tmb-arm">
          <rect x="-271" y="-19" width="542" height="39" rx="17" fill="url(#tmb-gold)" stroke="#a44b19" stroke-width="5"/>
          <path d="M-246 -8H246" stroke="#ffffc3" stroke-width="6"/>
          <path d="M-246 10H246" stroke="#ed7627" stroke-width="5"/>
          ${balanceArm(-1)}${balanceArm(1)}
        </g>
      </g>
    </svg>
    <svg class="tmb-dial" style="top:${pivot/7*100}%" viewBox="-86 -86 172 172" aria-hidden="true">
      <circle r="82" fill="url(#tmb-glass)" stroke="#0c508e" stroke-width="6"/>
      <circle r="68" fill="url(#tmb-gold)" stroke="#b55d16" stroke-width="4"/>
      <circle r="56" fill="#fffce1" stroke="#ee8624" stroke-width="4"/>
      <path d="M-43 2A45 45 0 0 1 43 2" fill="none" stroke="#ffbb5f" stroke-width="9" stroke-linecap="round"/>
      ${Array.from({length:9},(_,i)=>`<path transform="rotate(${(i-4)*18})" d="M0 -37V-48" stroke="${i===4?'#03ab83':'#0a5892'}" stroke-width="${i===4?12:5}" stroke-linecap="round"/>`).join('')}
      <g class="tmb-needle">
        <path d="M-9 7L-3 -40Q0 -48 3 -40L9 7Z" fill="#ff574c" stroke="#bc2c40" stroke-width="3"/>
        <circle cy="6" r="13" fill="#105f9f"/><circle cy="6" r="7" fill="#7df6ee"/>
      </g>
      <path d="M-15 33H15" stroke="#1190bc" stroke-width="6" stroke-linecap="round"/>
    </svg>
    <div class="tmb-readout"><span></span><b></b><div class="tmb-beads"></div></div>
    <b class="tmb-amount"></b><b class="tmb-amount"></b>
    <div class="tmb-drop">
      <svg viewBox="0 0 60 62" aria-hidden="true"><path d="M19 9Q19 4 25 4H35Q41 4 41 9V28L48 23Q52 19 56 24L58 28Q60 32 55 37L35 56Q30 61 25 56L5 37Q0 32 2 28L5 24Q9 19 13 23L19 28Z" stroke="#c46414" fill="url(#tmb-gold)" stroke-width="3.5"/><path d="M25 12V27" stroke="#fffad6" stroke-width="5" stroke-linecap="round"/></svg>
      Taruh di sini
    </div>
  </div>`
}

function place(node,x,y){
  node.style.left=x*10+'%'
  node.style.top=y/7*100+'%'
}

function updateRest(rests,choice,i){
  let slot=rests.children[i]
  if(!slot){
    slot=document.createElement('div')
    slot.className='tmb-rest'
    slot.append(document.createElement('b'))
    rests.append(slot)
  }
  place(slot,choice.x,5.93)
  slot.dataset.empty=String(choice.state==='selected')
  slot.firstChild.textContent=choice.label
}

function readout(rig,left,right,grams){
  const diff=left-right
  const meter=rig.querySelector('.tmb-readout')
  rig.dataset.lean=diff>0?'left':diff<0?'right':'even'
  meter.firstElementChild.textContent=diff>0?'Kurang':diff<0?'Lebih':'Seimbang'
  meter.children[1].textContent=diff ? Math.abs(diff)+(grams?' g':'') : '='
  const beads=meter.lastElementChild
  // Only use countable beads for small, unitless numbers. Never round a mass.
  beads.replaceChildren()
  if(!grams&&Math.max(left,right)<=10){
    for(let i=0;i<Math.max(left,right);i++){
      const bead=document.createElement('i')
      if(i<right)bead.className=i>=left?'tmb-extra':'tmb-fill'
      beads.append(bead)
    }
  }
}

export function weigh(field,view,tilt){
  const {items,balance:{left,right}}=view
  const selected=items.filter(p=>p.state==='selected')
  const count=selected.length
  const rig=field.querySelector('.tmb-set')
  const rests=rig.querySelector('.tmb-rests')
  const amounts=rig.querySelectorAll('.tmb-amount')
  const drop=rig.querySelector('.tmb-drop')
  while(rests.childElementCount>items.length-2)rests.lastElementChild.remove()
  // The small end of the dial is intentionally sensitive to small differences.
  const angle=Math.atan(2.6*tilt)/Math.atan(2.6)*10.5
  const radians=angle*Math.PI/180
  const dx=arm*Math.cos(radians),dy=arm*Math.sin(radians)
  const x=5+dx,y=rim-dy
  field.dataset.weighing=count
  rig.style.setProperty('--tmb-roll',angle+'deg')
  rig.style.setProperty('--tmb-point',-6*angle+'deg')
  place(drop,x,y-.97)
  drop.hidden=!!count
  readout(rig,left,right,items[1].label.endsWith(' g'))
  let slot=0
  return items.map(item=>{
    if(item.id==='pan0'||item.id==='pan1'){
      const index=Number(item.id==='pan1')
      const amount=amounts[index]
      const cx=index?x:5-dx,cy=index?y:rim+dy
      place(amount,cx,cy+.44)
      amount.textContent=item.label
      // Once loaded, put the disabled drop target BELOW the weights. A hit
      // test at a selected weight's centre must always pick up the weight.
      if(index)return {...item,x:cx,y:count?cy+.44:cy-.87,size:1.48,model:'kosong',label:null,tile:false,total:true}
      return {...item,x:cx,y:cy-.83,size:2.15,label:null,tile:false}
    }
    updateRest(rests,item,slot++)
    const i=selected.indexOf(item)
    if(i<0)return {...item,y:5.22,size:items.length===6?2.16:2.4,tile:false}
    const size=[0,2.15,1.94,1.36,1.35][count]
    const offset=count===4?(i%2-.5)*2.04:(i-(count-1)/2)*(count===3?1.44:1.99)
    const lift=(count===4&&i<2?1.53:count>=3?.09:0)+.43*size
    return {...item,x:x+offset,y:y-lift,size,tile:false}
  })
}
