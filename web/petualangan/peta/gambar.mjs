// Gambar tanpa WebGL: lambang tiap tempat dan planet datar. Letaknya memakai proyeksi yang sama dengan dunia 3D,
// jadi tombolnya tidak bergeser saat dunia 3D selesai dimuat atau saat gambarnya terputus.
import {bola,tempat,proyeksi} from './tata.mjs'

const warna={k:'#fff1d6',m:'#d9573c',e:'#f3b844',b:'#3f86bd',t:'#2f8f97',g:'#3a2f3d',c:'#9a633c',h:'#74a64f',d:'#3f7a4a',u:'#7d62b5',
  a:'#9aa3b4',p:'#f5f8ff',n:'#ffe39a',s:'#bfe3f2',l:'#8fd6ee',o:'#e08a45',i:'#5c6778'}
// Tiap lambang: "warna:jalur|warna:jalur". @x,y,r adalah lingkaran. Alasnya di y=44.
const bentuk=[
  ['k:M10 22h18v16H10z|m:M7 23 19 12l12 11z|g:M16 29h6v9h-6z|b:M30 26h9v12h-9z|e:M30 26a4.5 4.5 0 0 1 9 0z|c:M4 38h40v3H4zM8 41h3v4H8zM22 41h3v4h-3zM37 41h3v4h-3z',
    'b:M5 38V22a19 14 0 0 1 38 0v16h-4V23a15 11 0 0 0-30 0v15z|k:M9 38V23a15 11 0 0 1 30 0v15z|n:@24,19,4|m:M12 29h12v8H12zM24 31h11v6H24z|g:M30 25h3v6h-3zM10 41h28v2H10z|g:@17,39,3|g:@30,39,3',
    'h:M2 44C8 30 16 26 24 26s16 4 22 18z|m:M24 8 34 32H14z|k:M24 8l4 24h-8z|b:M9 24l6 14H3z|e:M39 24l6 14H33z|n:@24,8,2',
    'c:M23 6h2v28h-2z|k:M21 10v20H8z|e:M27 12v18h11z|a:M6 33h36l-6 9H13z|e:M6 33h36v2H6z',
    'a:M14 44l2-5h16l2 5z|k:M18 39l2-22h8l2 22z|m:M19.3 26h9.4l.5 5H18.8z|n:M20 10h8v7h-8z|t:M18 10a6 5 0 0 1 12 0z|g:M17 17h14v2H17z|n:M30 12l12-4v9z',
    'e:M4 44c6-6 34-6 40 0z|c:M14 28h20v13H14z|o:M14 28c0-8 20-8 20 0z|e:M22 22h4v19h-4z|n:M16 26h16v3H16z|c:M11 16h2l-2 24H9z|h:M12 17C6 9 2 14 2 18c4-3 7-2 10-1zM12 17c1-8 9-8 11-3-4-1-8 0-11 3z'],
  ['b:M4 38c7-5 33-5 40 0v5H4z|m:M15 37l4-17h10l4 17z|k:M17 28h14l1 4H16z|g:M22 12h4v8h-4z|n:@24,10,4',
    'c:M10 44l6-18h4l-4 18zM38 44l-6-18h-4l4 18z|i:@24,22,14|b:@24,22,11|l:@24,22,7|e:@24,22,3',
    's:M2 34h12v10H2zM34 34h12v10H34z|b:M6 34C14 20 34 20 42 34h-4c-7-9-21-9-28 0z|i:M12 5h24v3H12zM23.200 8h1.600v9h-1.600z|e:M24 17a4 4 0 1 1-4 4h2.500a1.600 1.600 0 1 0 1.500-1.700z',
    'b:M6 44v-8h9v8zM24 44V24h9v20z|e:M15 44V30h9v14zM33 44V17h9v27z|p:M6 36h9v2H6zM15 30h9v2h-9zM24 24h9v2h-9zM33 17h9v2h-9z',
    's:M6 44V20l18-10 18 10v24z|b:M4 21 24 9l20 12v-4L24 5 4 17z|i:M12 26h24v18H12z|b:@18,38,5|e:@30,38,5|m:@24,30,4.5',
    'c:M8 20h3v24H8zM37 20h3v24h-3z|k:M8 32h32v12H8z|m:M5 12h38l3 10H2z|p:M13 12h7l-1 10h-8zM28 12h7l3 10h-8z|e:@18,30,3|h:@25,30,3|o:@32,30,3'],
  ['m:M8 20h20v14H8z|g:M28 14h12v20H28z|n:M31 17h6v7h-6z|e:M8 30h32v4H8z|g:M12 10h6v10h-6z|i:@14,38,5|i:@26,38,5|i:@36,38,5|n:@8,26,3',
    'm:M8 44V22L24 10l16 12v22z|k:M6 23 24 9l18 14-2 3L24 14 8 26z|g:M16 26h16v18H16z|n:@24,35,6',
    'c:M5 28h16v16H5zM27 28h16v16H27zM16 11h16v16H16z|e:M5 34h16v3H5zM27 34h16v3H27zM16 17h16v3H16z',
    'o:M14 44V10h4v34zM8 10h34v4H8z|i:M36 14h1.500v8H36zM6 14h8v7H6z|b:M28 22h17v11H28z|l:M30 24h6v3.500h-6zM37 24h6v3.500h-6zM30 28.500h6V32h-6zM37 28.500h6V32h-6z',
    'k:M6 40V24h36v16z|t:M3 24 10 14h28l7 10z|n:M12 28h6v6h-6zM30 28h6v6h-6z|g:M21 28h6v12h-6z|i:M2 40h44v4H2z|e:@24,19,3',
    'k:M16 44V16h16v28z|d:M13 17 24 5l11 12z|e:@24,23,6|p:@24,23,4.5|g:M23.300 19.500h1.400V23l2.500 1.500-.7 1.200-3.200-2zM21 35h6v9h-6z'],
  ['u:M6 10h36v4H6zM6 25h36v4H6zM6 40h36v4H6zM6 10h3v34H6zM39 10h3v34h-3z|l:M13 25l4-9 4 9zM28 40l4-9 4 9z|e:M26 25l4-9 4 9z|o:M14 40l4-9 4 9z',
    'i:M10 44l4-12h20l4 12z|a:@24,22,14|p:@24,22,10|l:M24 14l7 8-7 8-7-8z|e:@24,22,2',
    'i:M20 44l4-20 4 20z|e:@24,22,17|b:@24,22,13|l:M22 5h4v8h-4zM22 31h4v8h-4zM7 20h8v4H7zM33 20h8v4h-8z|p:@24,22,5',
    'l:M9 44V22h30v22z|b:M5 22 12 10h24l7 12z|p:M12 25h10v8H12z|e:M26 25h10v8H26z|u:M21 35h6v9h-6z',
    'c:M6 34h36v4H6zM9 38h3v6H9zM36 38h3v6h-3z|l:M22 10c5 6 5 18 0 24-5-6-5-18 0-24z|n:M4 21h14v2H4z|o:M27 21l17-8v3z|e:M27 21h17v2.500H27z|t:M27 23l17 8v-3z',
    'b:M17 44l3-24h8l3 24z|l:M24 3c7 5 7 13 0 18-7-5-7-13 0-18z|e:M15 20h18v3H15z|n:M34 10l10-3v8z'],
  ['p:M12 44V6h4v38zM32 44V6h4v38z|e:M10 4h28v4H10z|g:M23.500 8h1v12h-1z|b:M17 20h14v15H17z|n:M20 23h8v7h-8z',
    'p:M6 44V18h36v26z|e:@17,30,7|b:@31,29,5.5|p:@17,30,3|p:@31,29,2.5|g:M10 10h28v8H10z|n:M13 12h5v4h-5zM21.500 12h5v4h-5zM30 12h5v4h-5z',
    'e:@17,22,12|o:@17,22,8|e:@17,22,3|b:@33,30,9|l:@33,30,5.5|b:@33,30,2|i:M6 41h36v3H6z',
    'p:M10 44V22a14 16 0 0 1 28 0v22z|b:M14 42V22a10 12 0 0 1 20 0v20z|n:M14 22a10 12 0 0 1 10-12v13H14zM25 24h9v8h-9z|e:M23.200 10h1.600v32h-1.600zM14 23h20v1.600H14zM14 32h20v1.600H14z',
    'p:M4 36h40v6H4zM7 26h3v10H7zM15 26h3v10h-3zM30 26h3v10h-3zM38 26h3v10h-3zM6 24h36v2.500H6z|a:M4 41h40v3H4z|h:M18 24c-3-11 15-11 12 0z|c:M23 24h2v12h-2z',
    'p:M8 44V30h32v14z|b:M12 30a12 12 0 0 1 24 0z|e:M20 18l16-12 4 5-16 12z|l:M36 6l3-2 4 5-3 2z|g:M21 34h6v10h-6z'],
  ['i:M6 44V14h6v30zM36 44V14h6v30z|o:M4 10h40v5H4z|c:M13 18h22v14H13z|l:M13 34h22v10H13z|e:@24,12,4',
    'i:M6 44V26h14v18zM28 44V26h14v18zM12 6h24v3H12zM12 6h2.500v8H12zM33.500 6H36v8h-2.500z|o:@13,20,8|t:@35,20,8|e:@13,20,3|e:@35,20,3',
    'c:M34 44V20h10v24z|m:M32 21l7-9 7 9z|o:@18,26,15|k:@18,26,11.5|c:M17 11h2v30h-2zM3 25h30v2H3zM6.500 15.800 8 14.400l21.500 21.800-1.400 1.400zM28 14.400l1.500 1.400L8 37.600l-1.500-1.400z|e:@18,26,3|l:M2 41h32v3H2z',
    'o:M8 44V20h32v24z|i:M5 16h38v5H5zM30 4h6v12h-6z|n:@18,31,6|g:M17.300 26.500h1.400V31l3 2-.8 1.100-3.600-2.400z|t:M28 26h8v14h-8z|n:M30 33h4v7h-4z',
    'o:M9 42V14h30v28z|i:M7 12h34v4H7zM7 26h34v3H7zM7 40h34v4H7z|l:M20 18h8v20h-8z|b:M20 28h8v10h-8z|e:@24,9,3',
    'i:M14 44l3-20h2l-2 20zM34 44l-3-20h-2l2 20zM15 34h18v2H15z|o:M10 10h28v15H10z|t:M8 11 24 2l16 9z|l:M14 14h20v4H14z'],
  ['i:M8 44V28h32v16z|n:M12 32h10v8H12z|e:@32,36,4|a:M23 14h2v14h-2z|l:M12 8c4 8 20 8 24 0-2 12-22 12-24 0z|e:@24,9,2.5',
    'i:M22.500 20h3v24h-3zM16 41h16v3H16z|b:M5 8h38v16H5z|l:M7 10h8v5.500H7zM16.500 10H23v5.500h-6.500zM25 10h6.500v5.500H25zM33 10h8v5.500h-8zM7 17h8v5H7zM16.500 17H23v5h-6.500zM25 17h6.500v5H25zM33 17h8v5h-8z',
    'e:@24,24,19|g:@24,24,15|a:M22 8h4v32h-4zM8 22h32v4H8z|p:@24,24,7|n:@24,24,3.5',
    'i:M10 44V16h28v28z|a:M18 10h12v6H18z|n:M26 18l-9 14h6l-2 10 10-15h-6z|t:M7 40h34v4H7z',
    'a:M6 44V20a18 16 0 0 1 36 0v24h-8V22a10 10 0 0 0-20 0v22z|l:M14 44V22a10 10 0 0 1 20 0v22z|e:@24,7,3.5|n:M19 28h10v2.500H19zM19 34h10v2.500H19z',
    'b:M4 44V26h11v18z|e:M4 26a5.500 6 0 0 1 11 0z|k:M16 44V16h14v28z|m:M14 17l9-10 9 10z|t:M31 44V28h13v16z|o:M29 29l8.500-8L46 29z|n:M7 32h4v5H7zM20 24h6v6h-6zM35 34h5v5h-5z']
]
const isi=(g,i)=>bentuk[g][i].split('|').map(b=>{
  const [w,j]=[warna[b[0]],b.slice(2)]
  if(j[0]!=='@')return `<path fill="${w}" d="${j}"/>`
  const [x,y,r]=j.slice(1).split(',')
  return `<circle fill="${w}" cx="${x}" cy="${y}" r="${r}"/>`
}).join('')
/** Lambang satu tempat untuk kartu. */
export const lambang=(g,i)=>`<svg viewBox="0 0 48 48" aria-hidden="true">${isi(g,i)}</svg>`

// muka, tepi muka, bola terang, bola gelap, tanah, tepi tanah
const rona=[
  ['#1b8fc4','#6fe0da','#2f9fd0','#0b2a66','#7fae52','#b7e0c9'],
  ['#a9d8ee','#eefaff','#8fc8ea','#234a86','#dff1fa','#ffffff'],
  ['#5f9a4a','#a8cf6e','#5fa86a','#14463f','#7fb256','#c5e08a'],
  ['#2f58ae','#7fb4f2','#3f74d0','#141f5c','#5a78c8','#a9c8ff'],
  ['#e9eefb','#ffffff','#c9d6f4','#3f4f92','#d8dcea','#ffffff'],
  ['#c98a5c','#f0c79a','#c27a4a','#4a2a3a','#a56a45','#e9b98a'],
  ['#12386a','#3f7fb8','#1f4f8c','#070f2c','#3f5a7a','#6f9ac4']
]
const n=x=>x.toFixed(1)
/** Planet datar untuk layar l×t dilihat dari `kam`, kamera yang sama dengan dunia 3D. */
export function gambarPlanet(g,kam,l,t,keadaan){
  const [muka,tepi,terang,gelap,tanah,pinggir]=rona[g],p=q=>proyeksi(kam,q,l,t),c=p([0,-bola.turun,0]),r=kam.fokus*bola.jari/Math.sqrt(c.z**2-bola.jari**2)
  const lingkar=(x,z,j,y=0,k=48)=>Array.from({length:k},(_,i)=>{const a=i/k*Math.PI*2,q=p([x+j*Math.cos(a),y,z+j*Math.sin(a)]);return n(q.x)+' '+n(q.y)}).join('L')
  const urut=tempat[g].map((q,i)=>({q,i})).sort((a,b)=>a.q.z-b.q.z)
  const titik=tempat[g].map(q=>p([q.x,.3,q.z]))
  // Garis edarnya elips yang sama; cukup dihitung dari tengah dan dua sumbunya.
  const edar=Array.from({length:72},(_,i)=>{const a=i/72*Math.PI*2,q=p([5.7*Math.sin(a),.3,4.5*Math.cos(a)+.7]);return n(q.x)+' '+n(q.y)}).join('L')
  const bintang=Array.from({length:46},(_,i)=>`<circle cx="${n((i*.6180339887%1)*l)}" cy="${n((i*.7548776662%1)*t)}" r="${n(.6+(i*7%5)*.28)}" opacity="${(.35+(i*3%7)*.09).toFixed(2)}"/>`).join('')
  return `<svg class="peta-datar" viewBox="0 0 ${l} ${t}" width="${l}" height="${t}" aria-hidden="true"><defs>
    <radialGradient id="pd-b${g}" cx=".28" cy=".62" r=".85"><stop offset="0" stop-color="${terang}"/><stop offset=".75" stop-color="${gelap}"/></radialGradient>
    <radialGradient id="pd-h${g}"><stop offset=".84" stop-color="#8fd6ff" stop-opacity="0"/><stop offset=".868" stop-color="#bfeaff" stop-opacity=".75"/><stop offset="1" stop-color="#8fd6ff" stop-opacity="0"/></radialGradient>
    <radialGradient id="pd-m${g}" cx=".5" cy=".5" r=".6"><stop offset="0" stop-color="${tepi}"/><stop offset=".55" stop-color="${muka}"/></radialGradient></defs>
    <g fill="#fff">${bintang}</g>
    <circle cx="${n(c.x)}" cy="${n(c.y)}" r="${n(r*1.15)}" fill="url(#pd-h${g})"/>
    <circle cx="${n(c.x)}" cy="${n(c.y)}" r="${n(r)}" fill="url(#pd-b${g})"/>
    <path d="M${lingkar(0,0,bola.muka)}Z" fill="url(#pd-m${g})" stroke="${pinggir}" stroke-width="2"/>
    <path d="M${edar}Z" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2.5" stroke-dasharray="9 8"/>
    ${urut.map(({q,i})=>{
      const [x,z]=q.bangunan,a=p([x,.2,z+.4]),b=p([x,q.tinggi+.5,z]),h=Math.max(30,(a.y-b.y)*1.25),k=keadaan[i]==='terkunci'
      return `<path d="M${lingkar(x,z+.5,2,0,28)}Z" fill="${tanah}" stroke="${pinggir}" stroke-width="1.5"/><svg x="${n(a.x-h/2)}" y="${n(a.y-h*.92)}" width="${n(h)}" height="${n(h)}" viewBox="0 0 48 48"${k?' class="peta-padam"':''}>${isi(g,i)}</svg>`
    }).join('')}
    ${titik.map((q,i)=>keadaan[i]==='tamat'?`<circle cx="${n(q.x)}" cy="${n(q.y)}" r="${n(q.s*1.1)}" fill="#ffca54" opacity=".28"/>`:'').join('')}
  </svg>`
}
