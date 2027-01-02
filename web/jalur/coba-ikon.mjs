// Ikon kendali dan gambar tebakan Lab Kila. Semua digambar sendiri.
const garis={
  kaca:'M10.5 3.5a7 7 0 1 1 0 14 7 7 0 0 1 0-14ZM15.6 15.6 21 21M7.5 10.5a3 3 0 0 1 3-3',
  api:'M12 21.5c-4 0-6.6-2.7-6.6-6.2 0-3 2-4.7 3.3-7 .5 1.7 1.4 2.4 2.3 2.7C10.7 7.5 12 4.5 14.5 2.5c-.2 3.5 4.1 6.3 4.1 12 0 4.2-2.7 7-6.6 7Z',
  dingin:'M12 2.5v19M3.8 7.2l16.4 9.6M20.2 7.2 3.8 16.8M9.5 4 12 6.5 14.5 4M9.5 20l2.5-2.5 2.5 2.5',
  tetes:'M12 2.8c3.5 4.6 6.3 8 6.3 11.7a6.3 6.3 0 0 1-12.6 0C5.7 10.8 8.5 7.4 12 2.8Z',
  udara:'M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7a2.3 2.3 0 1 1-2.3 2.3',
  angin:'M2.5 9h12a3 3 0 1 0-3-3.2M2.5 13h16a3 3 0 1 1-3 3.2M2.5 17h7',
  petir:'M13.5 2 5 13.5h6L9.5 22 19 9.5h-6.2Z',
  awan:'M7 18.5a4.5 4.5 0 0 1-.4-9 6 6 0 0 1 11.6 1.3 3.9 3.9 0 0 1-.6 7.7Z',
  hujan:'M7 14.5a4 4 0 0 1-.3-8 5.5 5.5 0 0 1 10.6 1.2 3.5 3.5 0 0 1-.6 6.8ZM8 18l-1 3m5.5-3-1 3M17 18l-1 3',
  matahari:'M12 7.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9ZM12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8',
  bulan:'M20 14.5A8.7 8.7 0 0 1 9.5 4 8.7 8.7 0 1 0 20 14.5Z',
  putar:'M4.5 9a8.3 8.3 0 1 1-.3 5M4 3.5V9h5.5',
  bola:'M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17ZM7.5 9.5A5.5 5.5 0 0 1 11 7',
  perahu:'M3 13.5h18c-1 4-3.5 6.5-6.5 6.5h-5c-3 0-5.5-2.5-6.5-6.5Z',
  pompa:'M12 9.5v5M7 9.5h10M12 9.5V4M8.5 4h7M8 14.5h8v6H8Z',
  lepas:'M12 3v11M7.5 7.5 12 3l4.5 4.5M5 18.5h14',
  balon:'M12 2.5c3.8 0 6.3 2.7 6.3 6.3 0 4-3.3 7.7-6.3 7.7S5.7 12.8 5.7 8.8c0-3.6 2.5-6.3 6.3-6.3ZM10.8 16.5h2.4l.8 2h-4ZM12 18.5c0 1.5 1.5 1.5 1 3.5',
  beban:'M9 7.5a3 3 0 1 1 6 0M7 7.5h10l2.5 13h-15Z',
  magnet:'M5 4v8a7 7 0 0 0 14 0V4h-4.5v8a2.5 2.5 0 0 1-5 0V4ZM5 8h4.5M14.5 8H19',
  lilit:'M3 12h2.5M18.5 12H21M6 17c-1.5-3-.5-10 1.5-10s2 10 .2 10M10.5 17c-1.5-3-.5-10 1.5-10s2 10 .2 10M15 17c-1.5-3-.5-10 1.5-10s2 10 .2 10',
  gunung:'M2.5 20.5 9.5 8h5l7 12.5ZM10.5 8c-.5-2 1-2.5.5-4.5M14 8c.5-1.5-.5-2 .5-4',
  waktu:'M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17ZM12 7.5V12l3.2 2',
  pintu:'M4 3.5v17M20 3.5v17M4 8h16M4 12.5h16M8 16.5c1.3-1 2.7-1 4 0s2.7 1 4 0',
  kincir:'M12 11.5V21.5M12 9.5 12 2M12 9.5l6.5 3.8M12 9.5l-6.5 3.8M9 21.5h6',
  lampu:'M9 20.5h6M10 17.5h4M7.7 13a6 6 0 1 1 8.6 0c-1.3 1.2-2.3 2.5-2.3 4.5h-4c0-2-1-3.3-2.3-4.5Z',
  jauh:'M4 20 20 4M12 4h8v8M4 12v8h8',
  planet:'M12 6.5a5.5 5.5 0 1 1 0 11 5.5 5.5 0 0 1 0-11ZM7 14.5c-3 2-4.5 3.8-4 4.6.9 1.3 6.2-.9 11.5-4.6S23 6.3 22 5c-.5-.8-2.5-.3-5.2 1',
  miring:'M3 17.5 21 6.5M12 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6Z',
  hati:'M12 20.5C6 16 3 12.7 3 9a4.7 4.7 0 0 1 9-2 4.7 4.7 0 0 1 9 2c0 3.7-3 7-9 11.5Z',
  tidur:'M3 18.5v-12M3 15h18v3.5M21 15v-2.5a3.5 3.5 0 0 0-3.5-3.5H11v6M6.8 9a1.7 1.7 0 1 1 0 3.4 1.7 1.7 0 0 1 0-3.4',
  lari:'M14.5 3a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6M5 9.5 9 7.5l4 1-2.5 5 4 2.5-1 5M13 8.5l2 3 3.5.5M10.5 13.5 8.5 17H4.5',
  sendok:'M7 3c2.2 0 3.5 2 3.5 4.3S9.2 11 7 11 3.5 9.6 3.5 7.3 4.8 3 7 3ZM9 10.3 20.5 21.5',
  botol:'M10 2.5h4M10.5 2.5V8L6 18.5a2 2 0 0 0 1.8 2.8h8.4a2 2 0 0 0 1.8-2.8L13.5 8V2.5M7.7 15h8.6',
  lilin:'M9 11h6v10.5H9ZM12 11V9M12 2.5c1.7 2 2.5 3 2.5 4.2a2.5 2.5 0 0 1-5 0c0-1.2.8-2.2 2.5-4.2Z',
  tutup:'M4 13.5h16M6 13.5a6 6 0 0 1 12 0M12 7.5V5M4 17h16',
  encer:'M3 15c3-3 5 2 9-.5s6-2 9 .5M3 19.5c3-3 5 2 9-.5s6-2 9 .5M12 3v6M9 6.5 12 9.5l3-3',
  bersih:'M4 20.5h16M6 20.5 8 9h8l2 11.5M10 9V3.5h4V9M10 13v7.5M14 13v7.5'
}
export const ikonLab=(n,u=24)=>`<svg class="icon" aria-hidden="true" width="${u}" height="${u}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round"><path d="${garis[n]}"/></svg>`

const air='<path d="M4 42c6-5 11 5 18 0s12 5 18 0 12 5 20 0v18H4Z" fill="#4fb3d9"/>',bingkai=s=>`<svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true">${s}</svg>`
const kotak=(x,y,w,h,f,r=4)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/>`,bulat=(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`
const sinar=(x,y,r)=>Array.from({length:8},(_,i)=>{const a=i*Math.PI/4,c=Math.cos(a),s=Math.sin(a);return `<path d="M${(x+c*(r+3)).toFixed(1)} ${(y+s*(r+3)).toFixed(1)}L${(x+c*(r+8)).toFixed(1)} ${(y+s*(r+8)).toFixed(1)}" stroke="#f2a72c" stroke-width="4" stroke-linecap="round"/>`}).join('')
const layar=f=>kotak(6,10,52,40,'#33505f',5)+kotak(10,14,44,32,f,2)
const robot=(x,y,s,f='#3d5564')=>`<g transform="translate(${x} ${y}) scale(${s})" fill="${f}"><rect x="-7" y="-26" width="14" height="11" rx="3"/><rect x="-9" y="-13" width="18" height="15" rx="4"/><rect x="-7" y="3" width="5" height="9" rx="2"/><rect x="2" y="3" width="5" height="9" rx="2"/></g>`
const gambar={
  kayu:kotak(8,20,48,24,'#c98f52')+'<path d="M13 28h38M13 36h38" stroke="#9c6a38" stroke-width="2.5"/>',
  batu:'<path d="M12 44c-3-10 6-22 19-23s23 11 20 22c-2 7-36 8-39 1Z" fill="#8b97a1"/><path d="M22 32c3-4 8-5 12-4" stroke="#c6d0d7" stroke-width="3" stroke-linecap="round" fill="none"/>',
  apung:air+'<path d="M16 34h32c-2 9-8 12-16 12s-14-3-16-12Z" fill="#e2553d"/>',
  tenggelam:air+'<path d="M16 48h32c-2 8-8 10-16 10s-14-2-16-10Z" fill="#e2553d"/><path d="M32 16v16m-6-6 6 7 6-7" stroke="#33505f" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  malam:kotak(4,4,56,56,'#1b2f6e',12)+'<path d="M42 38A16 16 0 1 1 28 16a13 13 0 0 0 14 22Z" fill="#ffe9a8"/><circle cx="46" cy="18" r="2.5" fill="#fff"/><circle cx="16" cy="48" r="2" fill="#fff"/>',
  siang:kotak(4,4,56,56,'#8fd0f2',12)+sinar(32,32,11)+bulat(32,32,11,'#ffc63f'),
  naik:air+'<path d="M32 38V12m-8 8 8-9 8 9" stroke="#e2553d" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  tetap:air+sinar(32,18,8)+bulat(32,18,8,'#ffc63f'),
  kuning:layar('#ffd93b'),cokelat:layar('#8a5a34'),
  besar:kotak(40,6,20,52,'#f1ead9',2)+robot(50,44,1.1)+robot(18,48,.55,'#e2553d')+'<path d="M3 32h5" stroke="#f2a72c" stroke-width="5" stroke-linecap="round"/>',
  kecil:kotak(40,6,20,52,'#f1ead9',2)+robot(50,50,.45)+robot(18,48,.55,'#e2553d')+'<path d="M3 32h5" stroke="#f2a72c" stroke-width="5" stroke-linecap="round"/>'
}
export const gambarTebak=n=>bingkai(gambar[n])
