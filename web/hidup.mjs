// Body-relative anchors in a 100 × 100 local frame, shared by the sprite
// fallback and the instanced 3D rig. Keep expressions clear of stems and roofs.
// [face y, shoulder half-span, feet y, face scale, face x]
const standard=[50,30,81,1,50]
const anchors={
  kapal:[63,30,78,.85,50],mercusuar:[59,12,85,.72,50],peti:[60,33,81,1,50],
  roket:[58,15,78,.82,49],planet:[49,24,69,.86,50],satelit:[49,22,68,.86,50],
  kereta:[53,32,78,.94,53],gerbong:[54,32,75,.93,49],jembatan:[51,30,65,.83,50],
  kristal:[55,25,79,.91,50],bintang:[49,22,75,.92,50],mahkota:[58,26,75,.87,50],
  kunci:[40,16,75,.8,58],hadiah:[55,31,82,1.04,50],buku:[51,25,80,.96,50],
  pensil:[50,13,74,.81,51],tas:[56,27,79,1,50],bola:[47,29,79,1,50],
  layang:[40,18,66,.85,48],apel:[56,29,82,1.04,50],jeruk:[53,30,82,1.04,50],
  pir:[58,24,82,1,49],semangka:[46,28,65,.92,50],stroberi:[53,26,78,.94,50],
  nanas:[59,23,83,.91,50],donat:[54,28,81,1,50],roti:[48,32,64,.85,50],
  kue:[58,29,78,.97,50],susu:[56,22,83,.96,48],pohon:[53,23,77,.85,50],
  batu:[52,25,70,.91,50],kotak:[51,32,82,1,49],menara:[57,31,82,1,50],
  jangkar:[55,21,76,.84,50],payung:[35,30,74,.9,50],kubus:[47,30,78,1,50]
}
export const body=model=>anchors[model]||standard
export function persona(model,mood='idle'){
  const [y,shoulder,base,k,x]=body(model)
  const pair=fn=>fn(-1)+fn(1)
  const armY=Math.min(y+6,base-7)
  return `<svg aria-hidden="true" class="persona" data-mood="${mood}" viewBox="0 0 100 100" fill="none" stroke-linecap="round" stroke-linejoin="round">
  ${pair(side=>`<g transform="translate(${50+side*shoulder},${armY}) scale(${side},1)">
     <g class="p-arm"><path d="M0 0Q10 1 11 11" stroke="#19264e" stroke-width="4.8"/>
     <g transform="translate(12,11)" stroke="#34325f" stroke-width="1.6"><path d="M-4-3Q-3-8 2-6Q9-5 6 3Q5 8-2 6Q-9 2-4-3" fill="#fffaf0"/><path d="M-4 2Q0 6 5 1" stroke="#88bbe9" stroke-width="2"/></g></g>
   </g><g transform="translate(${50+side*10},${base}) scale(${side},1)">
     <g class="p-leg"><path d="M0 0L2 9" stroke="#232349" stroke-width="5"/><ellipse cx="4" cy="10" rx="7.6" ry="5.2" fill="#24356b" stroke="#171e40" stroke-width="1.4"/><path d="M3 8Q6 6 8 9" stroke="#7cc4ff" stroke-width="2.4"/></g>
   </g>`)}
  <g transform="translate(${x} ${y}) scale(${k})">
    ${pair(side=>`<ellipse cx="${side*17}" cy="6" rx="5.5" ry="3.1" fill="#ff6586" stroke="#ffa5a0" stroke-width=".7"/>
    <g class="p-eyes"><ellipse cx="${side*11}" cy="-2" rx="6.7" ry="8" fill="#15173a" stroke="#fff" stroke-width="2"/>
    <circle cx="${side*11-2}" cy="-5" r="2.7" fill="white"/><circle cx="${side*11+2}" cy="1" r="1.6" fill="#71d6ff"/></g>
    <path class="p-joy" d="M${side*11-5} 0q5-11 10 0" stroke="#171937" stroke-width="4"/>`)}
    <g class="p-smile"><path d="M-6 6Q0 8 6 6Q1 21-6 6" fill="#411c37" stroke="#2a142c" stroke-width="1.8"/><path d="M-2 10Q0 13 2 10" stroke="#ff7088" stroke-width="2"/></g>
    <ellipse class="p-oh" cy="10" rx="4.2" ry="5" fill="#491935" stroke="#ffba97" stroke-width="1.1"/>
  </g></svg>`
}
