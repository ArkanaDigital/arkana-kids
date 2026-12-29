// The face, limbs and accessories are separate from the toy's silhouette.
// Local origins let the body react without moving the hit area or its shadow.
const palettes = {
  citrus:['fff490','ffb544','ff691f','d9341f'],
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
  kompas:{
    look:52,
    art:`<circle cx="50" cy="11.5" r="8" stroke="#a14d18" stroke-width="7.5"/>
      <circle cx="50" cy="11.5" r="8" stroke="url(#_gold)" stroke-width="4.8"/>
      <path d="M44 10Q45 6 49 5" stroke="#fffbcd" stroke-width="2"/>
      <circle cx="50" cy="49" r="36.8" fill="url(#_gold)" stroke="#ba5b11" stroke-width="2"/>
      <circle cx="50" cy="47.5" r="35" fill="url(#_goldR)" stroke="#ffdb59" stroke-width="1.5"/>
      <path d="M20 38Q27 18 47 16" stroke="#ffffd2" stroke-width="3.8"/>
      <path d="M77 65Q70 76 56 79" stroke="#faab35" stroke-width="2.2"/>
      <circle cx="50" cy="48" r="29.7" fill="#075b83" stroke="#b55c11" stroke-width="1.4"/>
      <circle cx="50" cy="49" r="27" fill="url(#_seaR)" stroke="#38eddb" stroke-width="1.3"/>
      <path d="M26 48H30M70 48H74M32 31L35 34M65 34L68 31M32 65L34 63M66 63L68 65M50 73V70" stroke="#eefffb" stroke-width="2.6"/>
      <path d="M26 41Q29 32 38 28" stroke="#eafff2" stroke-width="2.3"/>
      <g transform="rotate(26 50 34)">
        <path d="M50 15L57 34L50 44L43 34Z" fill="#f6ffff" stroke="#125485" stroke-width="1.3"/>
        <path d="M50 15L57 34H43Z" fill="#f4324b" stroke="#b42f3b"/>
        <path d="M50 18V33L45 33Z" fill="#ff9659"/>
        <circle cx="50" cy="34" r="4.1" fill="url(#_goldR)" stroke="#854a3c" stroke-width="1.3"/>
      </g>`
  },
  koper:{
    look:49,
    art:`<path d="M36 25V17Q36 9 44 9H56Q64 9 64 17V25" stroke="#21304f" stroke-width="9.5"/>
      <path d="M36 25V17Q36 9 44 9H56Q64 9 64 17V25" stroke="url(#_blue)" stroke-width="6.5"/>
      <path d="M38 13Q39 8 54 9" stroke="#c5faff" stroke-width="2.2"/>
      <rect x="12" y="21" width="76" height="62" rx="12" fill="url(#_berry)" stroke="#ad3238" stroke-width="2"/>
      <rect x="13" y="21" width="71" height="57" rx="11" fill="url(#_citrusR)" stroke="#ce4925" stroke-width="1.2"/>
      <path d="M16 36V32Q16 24 25 24H72" stroke="#fff2ae" stroke-width="3"/>
      <path d="M24 22V80M76 22V80" stroke="#b6451e" stroke-width="7"/>
      <path d="M24 22V77M76 22V77" stroke="#db432a" stroke-width="4"/>
      <path d="M23 23V35M75 23V35" stroke="#ff996b" stroke-width="1.8"/>
      <path d="M19 29H29V37H19ZM71 29H81V37H71Z" fill="url(#_gold)" stroke="#b25026" stroke-width="1.4"/>
      <path d="M22 33H26M74 33H78" stroke="#b14d2b" stroke-width="2.6"/>
      <path d="M34 29H52" stroke="#fff7aa" stroke-width="2.4" stroke-dasharray="1 4"/>
      <g transform="rotate(-16 29 66)">
        <rect x="17" y="59" width="24" height="14" rx="2" fill="url(#_blue)" stroke="white" stroke-width="2"/>
        <path d="M19 71L25 62L30 68L34 64L39 71Z" fill="#e4fff4"/>
      </g>
      <circle cx="71" cy="66" r="9" fill="#027b92" stroke="#fffde9" stroke-width="2"/>
      <path d="M71 59L73 64H78L74 68L75 73L71 70L67 73L68 68L64 64H69Z" fill="#ffed72"/>`
  },
  kamera:{
    look:52,
    art:`<rect x="18" y="15" width="15" height="12" rx="4" fill="url(#_berry)" stroke="#9d1b4f" stroke-width="1.6"/>
      <rect x="69" y="13" width="12" height="12" rx="3" fill="url(#_gold)" stroke="#ad5213" stroke-width="1.6"/>
      <path d="M73 16V21M77 16V21" stroke="#fff2a8" stroke-width="1.4"/>
      <rect x="10" y="22" width="80" height="60" rx="12" fill="url(#_violet)" stroke="#4b2387" stroke-width="2.3"/>
      <path d="M10 39V32Q10 22 20 22H30L36 11Q37 8 42 8H58Q63 8 64 11L70 22H80Q90 22 90 32V39Z" fill="url(#_pearl)" stroke="#51378e" stroke-width="1.8"/>
      <path d="M14 34Q14 26 23 26H30" stroke="white" stroke-width="3"/>
      <rect x="38" y="13" width="24" height="10" rx="2.7" fill="#393367" stroke="#272656" stroke-width="1.6"/>
      <path d="M41 16H55L49 20H41Z" fill="#77edfe"/>
      <circle cx="78" cy="31" r="4.2" fill="url(#_berryR)" stroke="#b22652"/>
      <path d="M15 47V65Q15 74 20 74M85 53V69" stroke="#ddaeff" stroke-width="3.3"/>
      <circle cx="50" cy="55.5" r="29.5" fill="#41217a"/>
      <circle cx="50" cy="53" r="29.3" fill="url(#_ink)" stroke="#180f47" stroke-width="1.8"/>
      <circle cx="50" cy="53" r="26.4" stroke="#bbc9ff" stroke-width="1.4" stroke-dasharray="2 4"/>
      <circle cx="50" cy="53" r="23" fill="url(#_blueR)" stroke="#95f2ff" stroke-width="1.7"/>
      <path d="M34 41Q42 29 57 34L52 41Q44 39 34 41Z" fill="#cffcff" opacity=".82"/>
      <path d="M56 72Q64 69 67 63" stroke="#64e5ff" stroke-width="2.6"/>`
  },
  kapal:{
    look:56,
    art:`<path d="M50 28V7" stroke="#93502d" stroke-width="4"/>
      <path d="M51 7Q58 3 65 7Q70 10 76 7L73 18Q66 21 61 17Q56 15 51 18Z" fill="url(#_berry)" stroke="#b72844" stroke-width="1.5"/>
      <circle cx="50" cy="6" r="3.6" fill="url(#_goldR)"/>
      <path d="M21 46L27 23H73L79 46Z" fill="url(#_pearl)" stroke="#2363ab" stroke-width="2"/>
      <path d="M33 29H47V40H30ZM53 29H67L70 40H53Z" fill="url(#_sea)" stroke="#0f82a5" stroke-width="1.5"/>
      <path d="M35 32H41M56 32H61" stroke="#cbffff" stroke-width="2.5"/>
      <rect x="21" y="19" width="58" height="7" rx="3.5" fill="url(#_blue)" stroke="#1b57ae" stroke-width="1.4"/>
      <path d="M26 21H53" stroke="#aefaff" stroke-width="2"/>
      <path d="M10 43Q50 46 90 43Q86 73 69 82H31Q14 73 10 43Z" fill="url(#_goldR)" stroke="#c65519" stroke-width="2"/>
      <path d="M19 67Q50 79 81 67L76 75Q50 86 24 75Z" fill="#fff8df"/>
      <path d="M22 73Q50 83 78 73Q73 80 68 83H32Q27 80 22 73Z" fill="url(#_berry)" stroke="#bb3442" stroke-width="1.5"/>
      <path d="M12 43Q50 46 88 43" stroke="#12488c" stroke-width="8"/>
      <path d="M12 43Q50 46 88 43" stroke="#338df4" stroke-width="5"/>
      <path d="M14 41Q25 42 36 42" stroke="#a3eaff" stroke-width="2"/>
      <path d="M17 50L19 57" stroke="#fff7b5" stroke-width="3.6"/>`
  },
  roket:{
    look:48,
    art:`<path d="M38 75Q38 88 50 96Q62 88 62 75Z" fill="url(#_berry)" stroke="#d64c30" stroke-width="1.5"/>
      <path d="M43 77Q44 86 50 90Q56 86 57 77Z" fill="url(#_gold)"/>
      <path d="M29 45Q11 53 14 80Q15 85 19 81L36 69ZM71 45Q89 53 86 80Q85 85 81 81L64 69Z" fill="url(#_berryR)" stroke="#b22250" stroke-width="2"/>
      <path d="M23 55Q18 61 18 69" stroke="#ffb694" stroke-width="3"/>
      <rect x="32" y="68" width="36" height="13" rx="5" fill="url(#_ink)" stroke="#242346" stroke-width="1.6"/>
      <path d="M38 77H62" stroke="#8397da" stroke-width="2.7"/>
      <path d="M50 5C27 17 17 46 28 70Q50 76 72 70C83 46 73 17 50 5Z" fill="url(#_pearl)" stroke="#435ab0" stroke-width="2"/>
      <path d="M30 26Q38 10 50 5Q62 10 70 26Q50 19 30 26Z" fill="url(#_berryR)" stroke="#cb2742" stroke-width="1.6"/>
      <path d="M41 17L47 12" stroke="#ffcfac" stroke-width="3.7"/>
      <path d="M29 66Q50 72 71 66L70 72Q50 77 30 72Z" fill="url(#_gold)" stroke="#dc761b" stroke-width="1.4"/>
      <ellipse cx="50" cy="47" rx="27" ry="21" fill="url(#_blue)" stroke="#224ca0" stroke-width="1.8"/>
      <ellipse cx="50" cy="47" rx="23" ry="17.5" fill="url(#_seaR)" stroke="#e6ffff" stroke-width="1.8"/>
      <path d="M34 37Q39 33 46 33" stroke="#dafffd" stroke-width="3"/>`
  },
  kereta:{
    look:49,
    art:`<rect x="19" y="55" width="16" height="29" rx="5" fill="url(#_ink)"/>
      <rect x="65" y="55" width="16" height="29" rx="5" fill="url(#_ink)"/>
      <rect x="19" y="21" width="62" height="48" rx="7" fill="url(#_leafR)" stroke="#0b865c" stroke-width="2"/>
      <path d="M25 30H75V46H25Z" fill="url(#_blue)" stroke="#197e78" stroke-width="2"/>
      <path d="M29 34V38M71 34V38" stroke="#bafaff" stroke-width="3"/>
      <rect x="14" y="17" width="72" height="10" rx="5" fill="url(#_berry)" stroke="#b1243b" stroke-width="1.8"/>
      <path d="M20 20H34" stroke="#ffc4aa" stroke-width="2.8"/>
      <path d="M36 10L41 21V33H59V21L64 10Z" fill="url(#_ink)" stroke="#252043" stroke-width="2"/>
      <path d="M42 14L45 20" stroke="#8b95cb" stroke-width="3.2"/>
      <rect x="33" y="5" width="34" height="9" rx="4" fill="url(#_gold)" stroke="#b85b19" stroke-width="1.5"/>
      <path d="M38 8H51" stroke="#fff5b0" stroke-width="2.2"/>
      <ellipse cx="50" cy="49" rx="30" ry="25" fill="url(#_goldR)" stroke="#b95f15" stroke-width="1.8"/>
      <ellipse cx="50" cy="49" rx="25.5" ry="20" fill="url(#_pearl)" stroke="#e28c18" stroke-width="1.6"/>
      <path d="M32 36Q39 30 47 30" stroke="#fff" stroke-width="3"/>
      <rect x="14" y="66" width="72" height="12" rx="5" fill="url(#_berry)" stroke="#a61d4a" stroke-width="1.8"/>
      <path d="M22 71H27M73 71H78" stroke="#fff1ad" stroke-width="5"/>
      <path d="M36 68H64L70 83H30Z" fill="url(#_blue)" stroke="#213e8c" stroke-width="1.8"/>
      <path d="M42 72L40 79M50 72V79M58 72L60 79" stroke="#203761" stroke-width="3"/>`
  },
  kastel:{
    look:49,
    art:`<path d="M16 27H35V81H16ZM65 27H84V81H65Z" fill="url(#_violet)" stroke="#592fb0" stroke-width="2"/>
      <path d="M20 35V64M69 35V64" stroke="#e4baff" stroke-width="3"/>
      <path d="M12 29L25 7L39 29ZM61 29L75 7L88 29Z" fill="url(#_ribbon)" stroke="#a62587" stroke-width="1.8"/>
      <path d="M19 24L24 16M69 24L74 16" stroke="#ffd8f6" stroke-width="3"/>
      <circle cx="25" cy="8" r="4.6" fill="url(#_goldR)" stroke="#d07726"/>
      <circle cx="75" cy="8" r="4.6" fill="url(#_goldR)" stroke="#d07726"/>
      <path d="M13 30H37M63 30H87" stroke="#ffbe35" stroke-width="5"/>
      <path d="M25 82V23H35V30H44V20H56V30H65V23H75V82Z" fill="url(#_pearl)" stroke="#7045c8" stroke-width="2"/>
      <path d="M28 35H72" stroke="#ceb3ff" stroke-width="4"/>
      <path d="M28 34H44" stroke="#fff" stroke-width="2"/>
      <path d="M17 70H83V82H17Z" fill="url(#_violet)" stroke="#6134ad" stroke-width="1.5"/>
      <path d="M22 74H31M68 74H77" stroke="#dcbeff" stroke-width="2.8"/>
      <path d="M38 83V76A12 12 0 0 1 62 76V83Z" fill="url(#_gold)" stroke="#b35f26" stroke-width="1.5"/>
      <path d="M43 83V76A7 7 0 0 1 57 76V83Z" fill="url(#_violetR)" stroke="#713994" stroke-width="1.4"/>
      <path d="M50 71V82" stroke="#622d99" stroke-width="2"/>`
  },
  permata:{
    look:47,
    art:`<path d="M10 34L29 12H71L90 34L79 63L57 82Q50 87 43 82L21 63Z" fill="url(#_blue)" stroke="#3740b5" stroke-width="2.3"/>
      <path d="M10 34L29 12L31 35L21 63Z" fill="#80e5ff"/>
      <path d="M90 34L71 12L69 35L79 63Z" fill="url(#_violet)"/>
      <path d="M29 12H71L50 30Z" fill="url(#_pearl)"/>
      <path d="M31 35L29 12L50 30L71 12L69 35Z" fill="#65fff0"/>
      <path d="M21 63L38 66L50 85L33 73ZM79 63L62 66L50 85L67 73Z" fill="#4852d9"/>
      <path d="M38 66H62L50 85Z" fill="#34c6ef"/>
      <path d="M30 32L50 28L70 32L77 53L62 66H38L23 53Z" fill="url(#_seaR)"/>
      <path d="M11 34L30 32L50 28L70 32L89 34M29 13L50 28L71 13M23 53L30 32M38 66L50 84L62 66" stroke="#d2ffff" stroke-width="1.8" opacity=".8"/>
      <path d="M15 32L27 18M38 36L48 34" stroke="white" stroke-width="3.6"/>
      <path d="M79 5Q80 16 89 17Q80 18 79 28Q77 18 69 17Q77 16 79 5Z" fill="#fffeab" stroke="#ffbd30" stroke-width="1.5"/>
      <path d="M22 35Q23 42 29 43Q23 44 22 51Q21 44 15 43Q21 42 22 35Z" fill="white"/>`
  },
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
