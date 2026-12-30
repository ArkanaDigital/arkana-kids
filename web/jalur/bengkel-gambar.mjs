// Ilustrasi meja. Benda yang bergerak tetap menunjukkan perubahan saat suara dimatikan.
import {posisi,baru,bocor,salinan,arsip} from './bengkel-model.mjs'

const gambar=(isi,w=320,h=115)=>`<svg aria-hidden="true" viewBox="0 0 ${w} ${h}" fill="none" stroke="#173551" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5">${isi}</svg>`
const tulisan=(x,y,label,ukuran=13,warna='#173551')=>`<text x="${x}" y="${y}" text-anchor="middle" stroke="none" fill="${warna}" font-size="${ukuran}" font-weight="900">${label}</text>`
const lingkar=(x,y,r,warna)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${warna}"/>`
const balok=(x,y,w,h,warna,r=6)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${warna}"/>`
const garis=(d,fill='none',extra='')=>`<path d="${d}" fill="${fill}" ${extra}/>`
const g=(x,y,isi,rotasi=0)=>`<g transform="translate(${x} ${y}) rotate(${rotasi})">${isi}</g>`
const emas='#ffca54',krem='#fff8df',hijau='#71d7bd',biru='#59c6ee',bata='#ed8e60'
const jarum=(x,y,arah)=>g(x,y,garis('M0 -23 8 4 0 1 -8 4Z',bata)+garis('M0 20 6 4 0 1 -6 4Z',krem)+lingkar(0,1,3,emas),arah*90)
const tetes=(x,y)=>g(x,y,garis('M0 -9Q-12 6 0 8Q12 6 0 -9',biru))
const stoples=(x,y,penuh)=>g(x,y,balok(-13,-10,26,21,penuh?hijau:krem)+balok(-15,-12,30,6,penuh?emas:'#f2ead7',3)+(penuh?garis('M-2 -7V3H3V-7',bata):garis('M-8 -2H8','none','stroke-dasharray="3 4"')))

export function benda(s,nama){
  let isi=''
  if(nama==='kendi'||nama==='tegak'){
    const tegak=nama==='tegak',level=s.kendi
    const isiAir=level===2?'M24 31H54L65 58Q71 78 40 77Q9 78 15 58Z':'M18 53H62L65 58Q71 78 40 77Q9 78 15 58Z'
    isi=g(48,42,g(-39,-42,
      garis('M25 29C1 16 -3 56 18 57','none','stroke-width="7"')+
      garis('M26 25L17 13H73L54 28Q54 36 65 56Q75 79 40 79Q5 79 15 56Q26 36 26 25',krem)+
      (tegak||!level?'':garis(isiAir,biru,'stroke="none"'))+
      garis('M23 22H58M27 29H52','none','stroke-width="4"')+
      garis('M25 54L29 45','none','stroke="#fff" stroke-width="5"')),
      tegak?0:17)
    if(tegak)isi+=garis('M76 42V12M66 22 76 12 86 22','none','stroke="#00736d" stroke-width="5"')
    else if(level)isi+=tetes(87,52)
  }else if(nama==='a'||nama==='b'){
    if(s.id==='T0'){
      const kotak=s.varian===2
      isi=garis(kotak?'M15 30H81V70Q81 77 74 77H22Q15 77 15 70Z':'M18 16H78L69 77H27Z','#fff')+
        (s[nama]?garis(kotak?'M17 45H79V70Q79 75 73 75H23Q17 75 17 70Z':'M24 36H72L67 75H29Z',biru,'stroke="none"'):'')+
        garis(kotak?'M8 45H89':'M12 36H84','none','stroke="#006c67" stroke-dasharray="6 5" stroke-width="3"')+
        (s[nama]?garis('M39 53L47 61L60 46','none','stroke="#173551" stroke-width="4"'):'')
    }else{
      const n=s[nama]
      isi=balok(8,29,80,48,bata)+balok(10,32,76,39,krem)+
        [0,1].map(i=>n>i?stoples(29+i*38,52,true):balok(14+38*i,39,30,26,'#ded5be')).join('')+
        (n>=3?stoples(28,24,true):'')+(n===4?stoples(67,24,true):'')+
        g(48,s.beres?33:n>2?10:21,balok(-43,-5,86,10,emas),n>2?10:0)
    }
  }else if(nama==='baki'){
    isi=garis('M6 45H90L76 72H20Z',krem)+garis('M11 53H85L75 70H21Z',biru,'stroke="none"')+garis('M62 36C67 11 35 8 30 27M25 17L30 28L41 22','none','stroke-width="5"')
  }else if(nama==='utuh'||nama==='kosong')isi=`<g transform="translate(48 47) scale(2.25)">${stoples(0,0,nama==='utuh')}</g>`
  return gambar(isi,96,88)
}

function lentera(s){
  return gambar(garis('M137 20H43V91H80 M118 91H245V20H188')+
    (s.kabel?garis('M75 20H110','none','stroke="#007972" stroke-width="6"')+balok(67,15,11,10,emas,2)+balok(108,15,11,10,emas,2):balok(66,12,50,16,krem)+garis('M64 20H75M107 20H122'))+
    (s.daya?balok(72,78,58,26,hijau)+balok(130,85,7,12,emas,1)+tulisan(83,96,'−')+tulisan(117,96,'+',15):balok(73,79,59,24,krem)+garis('M69 92H82M121 92H135'))+
    (s.beres?lingkar(162,51,49,'#ffe696'):'')+
    lingkar(161,17,13,emas)+balok(137,21,48,64,s.beres?'#ffe783':'#abcdd5',13)+
    garis('M132 33L148 14H174L190 33Z',bata)+balok(131,80,60,12,emas)+
    garis('M161 45Q143 72 161 72Q179 72 161 45',s.beres?'#fff':'#bdd3df')+
    lingkar(245,53,13,krem)+garis(s.beres?'M245 64V41':'M245 64L257 44','none','stroke-width="5"')+tulisan(246,108,s.beres?'Menyala':'Sakelar'))
}

function jam(s){
  const roda=(x,y,r)=>g(x,y,
    Array.from({length:10},(_,i)=>g(0,0,balok(-3,-r-4,6,10,emas,2),i*36)).join('')+lingkar(0,0,r,emas)+lingkar(0,0,5,krem)+garis(`M0 -6V-${r-3}`))
  return gambar(lingkar(81,57,46,emas)+lingkar(81,57,39,krem)+
    garis(s.beres?'M81 26V57L103 57':'M81 26V57L101 68','none','stroke-width="4"')+lingkar(81,57,4,bata)+
    (s.beres?garis('M25 26Q4 57 25 88M137 26Q159 57 137 88'):'')+
    balok(151,17,150,81,s.terbuka?'#92b4c6':bata,15)+
    (s.terbuka?roda(188,56,23)+roda(s.roda?235:272,56,18)+(s.kunci?garis('M184 55H192M188 49V63','none','stroke-width="4"'):''):tulisan(226,62,'Tutup jam')))
}

function peta(s){
  if(s.tahap===0)return gambar([0,1].map(i=>{
    const x=10+i*153
    return balok(x,10,139,88,s.peta===i?'#bdedd7':krem)+garis(`M${x+10} 70q18 -25 42 -5t58 -6`,'none','stroke="#91cfda" stroke-width="6"')+
      tulisan(x+28,34,'Peta '+(i?'B':'A'))+tulisan(x+32,89,s.cap?(i===baru(s)?'14 Jun':'12 Jun'):'•••')+
      (s.sorot?jarum(x+98,47,i===baru(s)?1+s.varian:0):balok(x+65,18,63,52,'#4d687d'))
  }).join('')+(s.peta>=0?lingkar(156,78,30,'#fff')+jarum(156,78,s.putaran):''))
  if(s.tahap===1)return gambar(lingkar(71,53,36,emas)+jarum(71,53,s.arah+(s.jauh?0:.7))+
    g(71,53,garis('M-5 -30L0 -38L5 -30Z',bata),90*s.arah)+tulisan(71,107,'Kompas')+
    balok(s.jauh?198:113,34,46,30,bata)+balok(s.jauh?221:136,34,23,30,'#99d1e3')+
    tulisan(s.jauh?221:136,54,'N  S')+lingkar(276,53,30,krem)+jarum(276,53,s.varian+1)+tulisan(271,107,'Peta'))
  const bentuk=(x)=>baru(s)?garis(`M${x} 23l25 46h-50Z`,emas):balok(x-22,25,44,44,emas)
  return gambar(bentuk(67)+tulisan(67,100,'Peta')+balok(166,12,140,92,'#37526b')+
    (s.pantul?garis('M120 78L266 22V83Z','#fff2b2','stroke="none"')+bentuk(250):tulisan(236,64,'Lampu padam',14,'#fff')))
}

function lembar(s){
  return gambar([s.asli,salinan(s)].map((n,i)=>{
    const x=12+i*154
    return balok(x,11,134,92,krem)+balok(x-5,6,144,10,bata)+balok(x-5,98,144,10,bata)+
      (n<0?tulisan(x+67,61,'Tak tersedia'):tulisan(x+67,34,i?'Salinan':'Arsip')+
      tulisan(x+67,55,arsip[n][0]+' · Alat '+arsip[n][1])+tulisan(x+67,82,!i&&!n&&!s.salin?'… cm':arsip[n][2]+' cm',19,'#006c67'))
  }).join(''))
}

function arus(s){
  return gambar([0,1].map(i=>{
    const x=16+i*155,rapat=s.cincin===i,lihat=!i||s.panel
    return tulisan(x+64,17,i?'Belakang · 13 Jun':'Depan · 12 Jun')+
      garis(`M${x+8} 51h112`,'none','stroke-width="17"')+
      garis(`M${x+8} 51h112`,'none','stroke="#59c6ee" stroke-width="11"')+
      (lihat?balok(x+57,37,14,28,rapat?emas:krem,3)+(i===bocor(s)&&!rapat?tetes(x+64,77):''):balok(x+39,28,51,55,'#bf9569'))+
      lingkar(x+13,51,20,krem)+lingkar(x+117,51,20,krem)+tulisan(x+13,55,'4 L')+
      tulisan(x+117,55,s.cincin!==-1&&!s.cek?'…':i===bocor(s)&&!rapat?'2 L':'4 L')+tulisan(x+13,93,'Masuk',12)+tulisan(x+117,93,'Tiba',12)
  }).join(''))
}

function rute(s){
  const pilih=s.jalur>=0?s.jalur:s.rencana
  return gambar(garis('M6 21H314V102H6Z','#cdeaf4','stroke="none"')+
    garis('M26 59L129 59L264 27','none',`stroke="${pilih===0?'#00736d':'#8398aa'}" stroke-width="5"`)+
    garis('M129 59Q211 128 264 27','none',`stroke="${pilih===1?'#00736d':'#8398aa'}" stroke-width="5" stroke-dasharray="7 8"`)+
    lingkar(26,59,10,bata)+lingkar(129,59,13,emas)+balok(248,14,32,26,s.izin&&s.tertutup?bata:hijau)+
    tulisan(37,88,'Pangkal')+tulisan(129,89,'Pos aman')+tulisan(158,30,'Dekat')+tulisan(221,106,'Luar')+
    tulisan(265,57,'Dermaga')+(s.ukur?g(s.angin?188:205,s.angin?84:41,lingkar(0,0,12,bata)+garis('M-5 -5L5 5M5 -5L-5 5')):'')+
    g(s.peti&&!s.tertutup?264:s.pos?129:26,s.peti&&!s.tertutup?27:59,balok(-11,-9,22,18,emas,2)+garis('M0 -8V8')))
}
export function adegan(s){
  const uk=(t,catatan='')=>`<div class="th-layar">${t}${catatan?`<p>${catatan}</p>`:''}</div>`
  switch(posisi(s)){
    case 'T1-0':return uk(lentera(s),s.daya&&s.kabel?s.beres?'Lentera menyala.':'Kedua bagian terpasang.':'Ada celah pada rangkaian.')
    case 'T1-1':return uk(jam(s),s.beres?'Ting!':!s.terbuka?'Jam terhenti.':!s.kunci?'Pemutar terlepas.':s.roda?'Gigi roda bersentuhan.':'Gigi roda belum bertemu.')
    case 'T2-0':return uk(gambar(Array.from({length:4-s.a-s.b},(_,i)=>stoples(160+(i-(3-s.a-s.b)/2)*42,19,true)).join('')||tulisan(160,24,s.beres?'Siap berangkat':'Semua bekal sudah masuk'),320,40))
    case 'T2-1':return uk(gambar(tulisan(60,22,'Rak wadah')+tulisan(248,22,'Bekal tersimpan')+Array.from({length:s.rak},(_,i)=>stoples(30+i*38,50,false)).join('')+Array.from({length:s.simpan},(_,i)=>stoples(226+i*40,50,true)).join(''),320,75))
    case 'T3-0':
    case 'T3-1':
    case 'T3-2':return uk(peta(s),s.tahap===0?'Cocokkan tanda pada tanggal terbaru.':s.tahap===1?s.jauh?'Magnet jauh.':'Magnet di dekat jarum.':s.beres?'Kapal merapat.':'Gunakan penanda cadangan.')
    case 'T4-0':return uk(lembar(s))
    case 'T4-1':return uk(`<div class="th-laporan">12 Jun · Suhu ${s.belum?'belum diketahui':'…'} ${s.arsip?'· Arsip kosong':''}</div>${s.ukur?'<div class="th-laporan">13 Jun · 24 °C</div>':''}`)
    case 'T5-0':
    case 'T5-1':return uk(arus(s),s.tahap===1?'Dugaan yang perlu dibahas · Dapatkah meter menunjukkan niat seseorang?':s.cek&&!s.beres?'Periksa kedua sambungan.':'Pengukuran selama satu menit.')
    case 'T5-2':return uk(arus(s),`Salinan · ${bocor(s)?'13 Jun, belakang':'12 Jun, depan'} · ${s.laporan} L`)
    case 'T6-0':return uk(rute(s),`Dekat · ${s.tanda?'Penanda aktif':'Perlu penanda'}<br>Luar · ${s.bekal?'Bekal tersedia':'Perlu bekal cadangan'}`)
    case 'T6-1':return uk(rute(s),!s.ukur?'Periksa dari tempat terlindung.':s.angin?'Angin kencang di luar. Penanda dekat aktif.':'Penanda dekat padam. Angin tenang di luar.')
    case 'T6-2':return uk(rute(s),!s.izin?'Izin belum diperiksa.':!s.tertutup?s.peti?'Dermaga · Peti diterima':'Dermaga terbuka.':s.alat?'Alat kembali · Jemput besok pagi':s.peti?'Peti dititipkan di pos aman.':'Dermaga ditutup.')
    default:return ''
  }
}
