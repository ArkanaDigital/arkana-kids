// The face, limbs and accessories are separate from the toy's silhouette.
// Local origins let the body react without moving the hit area or its shadow.
const palettes = {
  gold:['fff58e','ffca2c','f38a0f','cd5412'],
  sea:['8affec','14dac7','00a8b3','006d93'],
  berry:['ff9b76','ff4848','e52244','ac133d'],
  violet:['deabff','ab65ff','8343df','5926ad'],
  ribbon:['ffb6ee','ff76c1','f33289','b81469'],
  pearl:['ffffff','fffef4','e3f5ff','a4cded'],
  blue:['75e9ff','2ab6ff','2672e7','2242aa'],
  ink:['536293','363664','201c46','100e2c'],
  leaf:['e0fb62','95df34','3cb64b','0c864b']
}

function shading(name,radial=false){
  const stops=palettes[name].map((c,i)=>`<stop offset="${[0,.33,.78,1][i]}" stop-color="#${c}"/>`).join('')
  return radial
    ? `<radialGradient id="_${name}R" cx=".3" cy=".18" r=".88">${stops}</radialGradient>`
    : `<linearGradient id="_${name}" x1=".35" y1="0" x2=".56" y2="1">${stops}</linearGradient>`
}

const toys={
  peti:{
    look:57,
    art:`<rect x="14" y="24" width="72" height="59" rx="11" fill="#086f88"/>
      <rect x="15" y="32" width="70" height="49" rx="10" fill="url(#_seaR)"/>
      <path d="M18 67V42M82 67V42" stroke="#6af8da" stroke-width="2.6" opacity=".7"/>
      <path d="M14 39V31Q14 12 31 12H69Q86 12 86 31V39" fill="url(#_sea)" stroke="#067f96" stroke-width="1.5"/>
      <path d="M19 29Q20 16 32 16H66" stroke="#a2ffef" stroke-width="3"/>
      <path d="M25 33Q25 19 34 12M75 33Q75 19 66 12" stroke="#b46020" stroke-width="9"/>
      <path d="M25 33Q25 19 34 12M75 33Q75 19 66 12" stroke="url(#_gold)" stroke-width="7.4"/>
      <path d="M15 41H85" stroke="#09597b" stroke-width="8" opacity=".7"/>
      <rect x="11.5" y="32" width="77" height="9.5" rx="4" fill="url(#_gold)" stroke="#c56b14"/>
      <path d="M16 34H83" stroke="#fff9bb" stroke-width="1.8"/>
      <path d="M14 69H20Q27 69 27 77V82H22Q14 82 14 74ZM86 69H80Q73 69 73 77V82H78Q86 82 86 74Z" fill="url(#_gold)" stroke="#be6d12"/>
      <path d="M18 71H21M78 71H81" stroke="#fff3ae" stroke-width="2"/>
      <rect x="40" y="27" width="20" height="20" rx="5" fill="url(#_goldR)" stroke="#bd621d" stroke-width="1.7"/>
      <path d="M43 33Q43 30 46 30H54" stroke="#fff5a5" stroke-width="2"/>
      <path fill="#793546" d="M48.6 37a3.3 3.3 0 1 1 2.8 0l1.5 5h-5.8Z"/>`
  },
  lonceng:{
    look:49,
    art:`<circle cx="50" cy="16" r="10" stroke="#d36a0b" stroke-width="8"/>
      <circle cx="50" cy="16" r="10" stroke="url(#_gold)" stroke-width="6"/>
      <ellipse cx="50" cy="74" rx="36" ry="7.5" fill="#9f4310"/>
      <circle cx="50" cy="77" r="9" fill="url(#_goldR)" stroke="#c35317"/>
      <path d="M15 68C23 60 19 44 23 35C31 11 69 11 77 35C81 44 77 60 85 68Z" fill="url(#_goldR)" stroke="#e77a13" stroke-width="1.6"/>
      <path d="M28 42Q30 28 42 25" stroke="#fff8bd" stroke-width="5"/>
      <path d="M73 41Q76 49 75 56" stroke="#ffdd53" stroke-width="2.5"/>
      <path d="M43 17H57" stroke="#ed681b" stroke-width="6"/>
      <path d="M43 16H57" stroke="#ff9652" stroke-width="3"/>
      <path d="M21 62Q50 58 79 62L81 66Q50 63 19 66Z" fill="#e48510"/>
      <path d="M12 72Q12 66 21 65Q50 61 79 65Q88 66 88 72Q88 77 82 76Q50 73 18 76Q12 77 12 72Z" fill="url(#_gold)" stroke="#d76916" stroke-width="1.4"/>
      <path d="M17 70Q20 66 51 66" stroke="#fff7a4" stroke-width="3"/>`
  },
  apel:{
    look:50,
    art:`<path d="M50 34Q50 16 39 10" stroke="#99422a" stroke-width="6"/>
      <path d="M47 20L41 12" stroke="#db7a42" stroke-width="2"/>
      <path d="M51 24Q50 2 75 5Q73 26 51 24Z" fill="url(#_leafR)" stroke="#279358" stroke-width="1.6"/>
      <path d="M52 24Q58 15 68 10" stroke="#ddfb85" stroke-width="2"/>
      <path d="M50 26C20 12 8 38 17 62C23 81 33 89 48 82Q50 81 52 82C67 89 77 81 83 62C92 38 80 12 50 26Z" fill="url(#_berryR)" stroke="#c41742" stroke-width="1.8"/>
      <path d="M23 41Q26 30 35 30" stroke="#ffdfb2" stroke-width="5"/>
      <path d="M22 47V48" stroke="#ffdfb2" stroke-width="3"/>
      <path d="M44 29Q50 32 57 29" stroke="#bd2730" stroke-width="2.8"/>
      <path d="M76 33Q85 43 80 55" stroke="#ff8769" stroke-width="2.5"/>
      <path d="M64 78Q69 77 72 72" stroke="#fa4760" stroke-width="2.6"/>`
  },
  susu:{
    look:49,
    art:`<path d="M21 32L32 15H67L79 32V77Q79 83 73 83H27Q21 83 21 77Z" fill="url(#_pearl)" stroke="#375db4" stroke-width="1.7"/>
      <path d="M21 32L32 15H67L79 32Z" fill="url(#_blue)" stroke="#2662d8" stroke-width="1.4"/>
      <path d="M64 17L70 32H79L67 17ZM70 32V82Q79 82 79 76V32Z" fill="#417aca" opacity=".26"/>
      <rect x="30" y="8" width="39" height="10" rx="4" fill="url(#_pearl)" stroke="#416fca" stroke-width="1.4"/>
      <path d="M35 13H63" stroke="#75cafa" stroke-width="2" stroke-dasharray="2 4"/>
      <path d="M33 23H50" stroke="#b8faff" stroke-width="3"/>
      <path d="M21 67C36 74 53 61 66 66Q73 68 79 65V77Q79 83 73 83H27Q21 83 21 77Z" fill="url(#_blue)" stroke="#286ddd" stroke-width="1.3"/>
      <path d="M24 71Q33 75 43 71" stroke="#73eaff" stroke-width="2.6"/>
      <path d="M27 39V45" stroke="#fff" stroke-width="4"/>
      <path d="M55 76Q58 80 62 76Q65 73 59 69Q54 73 55 76" fill="#eefaff"/>`
  },
  kado:{
    look:54,
    art:`<rect x="18" y="27" width="64" height="55" rx="7" fill="url(#_violetR)" stroke="#602bab" stroke-width="1.7"/>
      <path d="M23 44V68Q23 75 28 75" stroke="#dfbaff" stroke-width="2.6" opacity=".76"/>
      <rect x="43" y="36" width="14" height="46" fill="url(#_ribbon)" stroke="#cd237d" stroke-width="1"/>
      <path d="M46 43V77" stroke="#ffd3fa" stroke-width="2" opacity=".6"/>
      <path d="M19 41H81" stroke="#5c218d" stroke-width="6" opacity=".5"/>
      <rect x="14" y="25" width="72" height="16" rx="5" fill="url(#_violet)" stroke="#6533b6" stroke-width="1.7"/>
      <path d="M18 32Q18 29 22 29H38" stroke="#ead2ff" stroke-width="3"/>
      <rect x="41" y="25" width="18" height="16" rx="1" fill="url(#_ribbon)"/>
      <path d="M47 23C44 3 20 1 21 15Q21 27 47 25ZM53 23C56 3 80 1 79 15Q79 27 53 25Z" fill="url(#_ribbon)" stroke="#b21a78" stroke-width="1.5"/>
      <path d="M41 21Q28 11 28 17Q28 22 41 21ZM59 21Q72 11 72 17Q72 22 59 21Z" fill="#c11470"/>
      <circle cx="50" cy="23" r="8" fill="url(#_ribbonR)" stroke="#c21874"/>
      <path d="M47 20L49 19" stroke="#fff2fb" stroke-width="2.6"/>`
  }
}

function side(mirror){
  return mirror?'translate(100) scale(-1 1)':''
}
function limbs(mirror){
  return `<g transform="${side(mirror)}" class="bob-person">
    <g class="bob-leg">
      <path d="M39 75L37 91" stroke="#372050" stroke-width="5.5"/>
      <path d="M40 94Q40 86 34 86Q24 85 24 94Q24 98 33 98Q40 98 40 94" fill="url(#_ink)"/>
      <path d="M27 91L31 89" stroke="#99b0ed" stroke-width="2.2"/>
    </g>
    <g class="bob-arm ${mirror?'bob-wave':'bob-open'}">
      <path d="M27 55Q10 54 8 68" stroke="#302141" stroke-width="4.7"/>
      <path d="M11 65C16 61 19 65 16 69L14 72C13 78 3 77 2 71Q2 63 11 65Z" fill="url(#_pearlR)" stroke="#6072ab" stroke-width="1.4"/>
    </g></g>`
}

function eye(mirror,blush){
  return `<g transform="${side(mirror)}">
    <ellipse cx="31" cy="7" rx="5.7" ry="3" fill="${blush}" opacity=".84"/>
    <g class="bob-eye">
      <ellipse cx="37.5" rx="5.8" ry="7.5" fill="url(#_ink)" stroke="#1d1642"/>
      <circle cx="${mirror?39:36}" cy="-2.9" r="2.35" fill="white"/>
      <circle cx="${mirror?36:39}" cy="3.2" r="1.18" fill="#95ccff"/>
    </g>
    <path class="bob-joy" d="M32 2Q37 -8 43 2" stroke="#25163d" stroke-width="3.6"/>
  </g>`
}

export function toy(id){
  if(!Object.hasOwn(toys,id))throw new RangeError('Mainan tidak tersedia')
  const {look,art}=toys[id]
  const blush=id==='apel'?'#ffad96':'#ff7590'
  const body=`${limbs(false)}${limbs(true)}
    <g class="bob-sway">${art}
      <g class="bob-person" transform="translate(0 ${look})">
        ${eye(false,blush)}${eye(true,blush)}
        <g class="bob-smile">
          <path d="M44 5Q50 7 56 5C55 16 45 16 44 5" fill="#351533" stroke="#351533" stroke-width="1.5"/>
          <path d="M46.2 10Q50 7 53.8 10Q50 15 46.2 10" fill="#ff7d97"/>
        </g>
        <ellipse class="bob-wow" cx="50" cy="9" rx="3.9" ry="4.8" fill="#301335"/>
      </g>
    </g>`
  const defs=Array.from(new Set(body.match(/#_\w+/g).map(ref=>ref.slice(2)))).map(k=>shading(k.replace(/R$/,''),k.endsWith('R'))).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" class="bobot-toy" viewBox="0 0 100 100" aria-hidden="true" fill="none" stroke-linejoin="round" stroke-linecap="round"><defs>${defs}</defs>${body}</svg>`.replaceAll('_','bob-'+id+'-')
}
