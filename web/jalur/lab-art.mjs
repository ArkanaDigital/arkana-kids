import {brake,heat,light,pump,water} from './lab-model.mjs'

// Papan 240 × 132. Semua ukuran diubah oleh parameter alat, termasuk saat luring.
const ink='#203e56',white='#fffdf5',yellow='#ffcb57',peach='#fa8961',aqua='#54c8c1',teal='#067670',blue='#54b6ec',grey='#aec6c7',purple='#927bca'
const colors=[yellow,aqua,peach,purple]
const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('')
const r=(x,y,w,h,c,rad=5,stroke=ink)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rad+'" fill="'+c+'" stroke="'+stroke+'"/>'
const circle=(x,y,rad,c,s=ink)=>'<circle cx="'+x+'" cy="'+y+'" r="'+rad+'" fill="'+c+'" stroke="'+s+'"/>'
const path=(d,c='none',s=ink,w=3)=>'<path d="'+d+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+w+'"/>'
const line=(x,y,u,v,c=ink,w=3)=>path('M'+x+' '+y+'L'+u+' '+v,'none',c,w)
const txt=(x,y,t,size=15,c=ink)=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" font-size="'+size+'" font-weight="900" text-anchor="middle" stroke="none">'+t+'</text>'
const dash=d=>'<g stroke-dasharray="4 7">'+path(d,'none','#658689',2)+'</g>'
const sun=(x,y)=>circle(x,y,14,yellow)+repeat(8,i=>'<g transform="rotate('+i*45+' '+x+' '+y+')">'+line(x,y-19,x,y-23,'#cf770a')+'</g>')
const drop=(x,y)=>'<g transform="translate('+x+' '+y+')">'+path('M0 -11Q-16 9 0 10Q16 9 0 -11Z',blue)+line(-3,2,-3,4,white,2)+'</g>'
const cup=(x,y,w,h,level,c=blue)=>r(x,y,w,h,white,4)+r(x+3,y+h-level-3,w-6,level,c,2,'none')+repeat(4,i=>line(x+w-10,y+7+i*(h-12)/4,x+w-1,y+7+i*(h-12)/4,ink,2))
const slide=(items,dx,dy,seconds=.7)=>'<g class="lab-travel" style="--lab-x:'+dx+'px;--lab-y:'+dy+'px;--lab-t:'+seconds+'s">'+items+'</g>'
const ball=(x,y)=>circle(x,y,14,peach)+circle(x-4,y-5,4,white,'none')
const ripple=(x,y)=>'<g class="lab-pulse">'+repeat(3,i=>path('M'+(x+4*i)+' '+(y-i*4)+'q'+(5+i*3)+' '+(6+i*4)+' 0 '+(12+i*8),'none',teal,2))+'</g>'
const sponge=(x,y)=>r(x,y,76,29,yellow,7)+repeat(9,i=>circle(x+9+i*7,y+(i%2?9:20),3,'#db8e39','none'))
const paper=(x,y,w,h,c)=>r(x,y,w,h,c,4)+repeat(3,i=>line(x+9,y+10+i*8,x+w-(i===2?25:10),y+10+i*8,ink,2))
const ticks=(x,y,n,w)=>repeat(n+1,i=>line(x+w*i,y,x+w*i,y+(i%5===0?10:5),ink,1.8))
const rays=(x,y)=>repeat(3,i=>line(x+9*i,y,x+9*i,y+10,'#d68519',3))
function chart(values,max,labels,active,colorset=colors){
  const step=182/values.length
  return line(29,15,29,101)+line(29,101,218,101)+txt(17,106,'0',12)+txt(15,21,max,12)+dash('M30 18H216')+
    values.map((v,i)=>{
      const h=82*v/max,x=31+(i+.5)*step
      return r(x-step*.31,100-h,step*.62,h,colorset[i%colorset.length],3,active===i?ink:'none')+txt(x,121,labels[i]||'',13)+txt(x,95-h,v,12)
    }).join('')
}
function sketch(tool,x,shown,v,recolor){
  const [a,b,c,d]=x
  switch(tool){
    case 'roll':case 'ramp':case 'slide':{
      const cube=tool==='slide'||(tool==='roll'&&a)
      // Ubah hanya kemiringan, pertahankan jarak tempuh di papan dan tinggi benda dari permukaannya.
      const move=!cube||(tool==='slide'&&a),degrees=tool==='ramp'&&!a?12:23
      const angle=degrees*Math.PI/180,dx=150*Math.cos(angle),dy=150*Math.sin(angle)
      const x=178-dx,y=103-dy,cx=x+14*Math.sin(angle),cy=y-14*Math.cos(angle)
      const speed=.9*Math.sqrt(Math.sin(23*Math.PI/180)/Math.sin(angle))
      const item=cube?'<g transform="rotate('+degrees+' '+cx+' '+cy+')">'+r(cx-14,cy-14,28,28,a?purple:aqua)+'</g>':ball(cx,cy)
      return '<g class="lab-board" style="--lab-t:'+speed+'s">'+path('M'+x+' '+y+'L178 103H'+x+'Z',tool==='slide'&&a?blue:'#edbe75')+
        line(16,115,218,115)+r(192+14*Math.sin(angle),82,21,27,yellow,10)+line(194,109,225,109)+
        (move&&shown?ripple(216,77):'')+slide(item,move?dx:0,move?dy:0,speed)+'</g>'
    }
    case 'lightbox':{
      const lx=a?201:37
      return path('M'+lx+' 25L13 112H228Z','#ffedb0','none')+circle(lx,25,17,yellow)+
        path(a?'M111 88L25 112H130Z':'M118 89L222 112H103Z','#70839a','none')+r(93,63,48,45,peach)+
        line(15,112,226,112)+(a?circle(178,99,11,teal)+circle(178,99,4,white):'')
    }
    case 'lock':return a?sun(120,52)+r(108,78,24,17,peach):r(48,35,144,74,yellow,13)+path('M97 35V21H143V35')+line(48,64,192,64)+circle(120,65,21,teal)+circle(120,65,8,white)
    case 'ribbon':{
      const h=a?91:52
      return line(27,112,210,112)+dash('M80 12V112')+r(99,111-h,42,h,a?teal:peach,4)+repeat(h/13,i=>line(100,104-13*i,111,104-13*i,white,2))
    }
    case 'damp':case 'drop':
      return (a?r(37,84,166,15,aqua):tool==='drop'?sponge(82,72):r(50,67,140,32,peach,8))+
        (shown?a?r(80,72,78,10,blue,8):r(97,71,46,14,'#4d919b',7,'none'):'')+slide(drop(120,26),0,44)
    case 'squeeze':return sponge(82,14)+(a?r(56,100,128,15,'#eba36f'):cup(84,68,72,55,shown?30:5))+slide(drop(120,52),0,24)
    case 'window':case 'cloud':case 'weather':{
      const night=tool!=='weather'&&a,cloud=(tool==='cloud'&&!a)||(tool==='weather'&&a<2)
      return r(31,8,178,114,night?'#284566':cloud?'#b4d3de':'#93dbef',14)+
        (night?circle(155,45,21,white,'none')+circle(163,38,19,'#284566','none')+repeat(8,i=>circle(54+16*i,27+(i*37)%61,2,white,'none')):sun(148,54))+
        (cloud?path('M74 68Q43 48 80 39Q95 13 119 40Q153 34 154 66Z',white):'')+
        (tool==='weather'&&a===1?repeat(5,i=>line(80+i*14,78,74+i*14,89,teal)):'')+
        r(81,94,78,24,white,8)+txt(120,111,tool==='weather'?['07.00','12.00','16.00','12.00'][a]:night?'20.00':'07.00')
    }
    case 'direction':case 'gutter':{
      const dir=tool==='direction'?a*2:a,jar=tool==='direction'?1:b
      return cup(jar?169:12,76,58,47,shown&&dir===jar*2?24:1)+paper(jar?18:164,79,57,38,white)+
        line(37,64-19*dir,203,26+19*dir,teal,9)+slide(drop(120,28),(dir-1)*83,dir===1?0:50)
    }
    case 'sort':return r(66,8,108,37,peach)+r(120,8,54,37,aqua)+txt(94,32,'U')+txt(147,32,'S')+
      slide(a===2?path('M81 105L93 73H129L157 105Z',grey):r(84,85,69,13,a?white:grey,7),0,a===0?-38:0)+line(46,114,194,114)
    case 'supply':return paper(62,16,116,44,white)+txt(120,86,'↓',25)+r(47,93,146,30,a?yellow:aqua)+txt(120,113,a?'Usus halus':'Akar',17)
    case 'plant':case 'life':
      return paper(59,18,122,96,white)+r(76,60,88,40,colors[a])+txt(120,86,tool==='plant'?['Akar','Batang','Daun','Bunga'][a]:['Mobil','Benih','Batu'][a],17)
    case 'cover':return paper(58,73,124,46,shown&&(a===1||(!a&&b))?'#91daea':white)+r(36,48,168,19,colors[(a+(recolor?1:0))%3])+
      repeat(b?6:3,i=>slide(drop((b?60:96)+i*24,20),0,shown&&a!==2?40:16))+
      (a===0?dash('M44 58H190'):a===1?line(55,61,185,61,ink,1.5):r(93,51,54,4,white,2,'none'))
    case 'roof':{
      const bend=shown?b?11:a?22:33:0
      return r(23,53,13,65,teal)+r(204,53,13,65,teal)+(b?r(112,53,16,65,teal):'')+
        repeat(4,i=>dash('M22 '+(53+11*i)+'H220'))+
        path(b?'M28 53Q72 '+(53+2*bend)+' 120 53Q168 '+(53+2*bend)+' 211 53':'M28 53Q120 '+(53+2*bend)+' 211 53','none','#b56c39',7)+
        [a?47:89,a?168:126].map(l=>r(l,26+Math.round(bend*(a?.6:.9)),24,23,yellow,3)).join('')
    }
    case 'seed':case 'leaves':{
      if(tool==='leaves'&&!a)return txt(120,74,'Data belum ada')
      const count=tool==='seed'?a?8:0:b?3:1
      return r(30,20,180,92,white)+repeat(10,i=>r(42+(i%5)*32,34+Math.floor(i/5)*35,26,26,shown&&i<count?teal:'#e3e9e5'))+
        repeat(shown?count:0,i=>txt(55+i%5*32,53+Math.floor(i/5)*35,'✓',15,white))
    }
    case 'bend':return (a===1?r(43,65,154,11,grey):path('M34 57Q118 '+(shown?120:57)+' 205 57','none',a?peach:aqua,12))+
      slide(drop(120,25),0,a===2?78:23)+line(40,119,200,119)
    case 'shelter':return r(58,61,10,55,teal)+r(168,61,10,55,teal)+(b?r(110,61,10,55,teal):'')+
      r(a&&d?138:29,48,a&&d?84:184,14,a?grey:blue)+(!c?repeat(6,i=>drop(48+28*i,25)):sun(64,23)+(!a||d?rays(79,74):''))+
      r(41,104,53,17,peach)+r(136,104,53,17,yellow)
    case 'soil':case 'rock':
      return r(40,35,160,46,a?'#b87358':'#eebe6f')+repeat(20,i=>circle(49+(i%10)*15,49+17*Math.floor(i/10),3,'#725748','none'))+
        repeat(4,i=>drop(74+i*30,20))+(tool==='soil'?cup(70,86,100,41,shown?a?8:27:0):r(79,90,82,8,blue))+(shown&&a?r(84,29,70,6,blue):'')
    case 'share':return cup(32,31,74,84,17*a)+cup(134,31,74,84,(4-a)*17)+txt(68,23,'A')+txt(171,23,'B')
    case 'magnet':return r(66,8,108,37,peach)+r(120,8,54,37,aqua)+txt(94,32,'U')+txt(147,32,'S')+
      slide(r(84,b?106:73,69,13,a?white:grey,7),0,!a&&!b?-27:0)+line(46,125,194,125)+txt(192,73,b?'10 mm':'2 mm',13)
    case 'pole':return r(12,51,80,32,peach)+r(149,51,80,32,a?aqua:peach)+txt(71,72,'U')+txt(169,72,a?'S':'U')+txt(120,73,a?'→←':'←→',21)
    case 'beam':{
      const y=42+a*43,blocked=a===b
      return r(12,y-13,28,26,yellow)+r(193,28+c*43,19,30,teal)+r(72,22+b*43,20,39,peach)+r(125,6,25,12,teal)+
        (shown?path('M41 '+y+(blocked?'H72':d?'H137V'+(d===1?'17':'119'):'H193'),'none','#dc8008',5):'')+
        (d?line(124,y+(d===1?13:-13),150,y+(d===1?-13:13),ink,6):'')+
        (shown&&light(x).includes('aktif')?ripple(161,10):'')
    }
    case 'lux':case 'heat':{
      const t=heat(x,v),y=106-7*((shown?t.end:t.start)-20)
      return r(29,52,112,60,'#efb178')+r(21,41,127,15,a?aqua:ink)+txt(85,89,a?'B':'A',22)+
        (tool==='lux'?repeat(6,i=>r(166,103-16*i,36,10,shown?yellow:grey,2)):
          r(171,12,18,94,white,9)+r(175,y,10,111-y,peach,5,'none')+circle(180,109,12,peach)+
          repeat(4,i=>line(192,106-i*28,201,106-i*28)+txt(216,110-i*28,20+i*4,12)))
    }
    case 'scale':return r(37,86,166,36,grey)+cup(a?52:91,a?38:7,a?136:58,a?47:78,a?24:60)+r(84,91,72,24,white)+txt(120,109,shown?(b?100:a?160:140)+' g':b?'0 g':'—')
    case 'air':return r(37,38,160,58,white)+r(17,57,22,17,a?peach:blue)+ticks(45,39,10,14)+
      slide(r(185,41,8,52,teal)+r(193,60,36,14,teal),a?-56:-126,0)
    case 'shadow':{
      const edge=[200,140,60][a],source=240-edge
      return line(15,104,226,104)+ticks(20,104,10,20)+r(116,66,8,33,peach)+
        (shown?dash('M'+source+' 33L'+edge+' 99')+line(120,99,edge,99,ink,7)+circle(edge,99,6,yellow):'')+sun(source,33)
    }
    case 'pump':{
      const {current,litres}=pump(x)
      return path('M38 65V28H88M145 28H202V67H38','none',current?aqua:grey,5)+line(88,28,145,a?28:9)+
        r(18,41,39,51,d?yellow:grey)+txt(37,71,d?'+':'−',22)+r(143,19,42,19,c?'#bf7553':white)+
        circle(116,67,21,current?aqua:grey)+txt(116,73,'M',17)+line(80,111,205,111,litres&&shown?blue:grey,11)+
        (b?'':r(127,100,17,22,peach))+(shown&&current?ripple(146,60):'')+(litres&&shown?drop(219,116):'')
    }
    case 'body':return chart([18,76,32,126,19,80],140,['N','D','N','D','N','D'],a*2,[aqua,yellow])
    case 'water':return water(a,v).map((t,i)=>cup(12+i*77,30,63,89,shown?t:i?0:80)+txt(43+i*77,20,shown?t+' mL':['Dasar','Gelas','Lain'][i],13)).join('')
    case 'filter':return path('M40 20H200L130 69H110Z',white)+dash('M78 47H162')+cup(71,78,98,45,shown?30:1)+
      repeat(8,i=>slide(circle(82+i*11,32,3,a?blue:'#b56c39','none'),0,a?71:9))
    case 'orbit':{
      const t=a*Math.PI/2
      return sun(39,65)+circle(146,66,56,ink)+path('M146 10A56 56 0 0 0 146 122Z',blue)+[1,-1].map((j,i)=>{
        const x=146-44*Math.cos(t)*j,y=66+44*Math.sin(t)*j
        return circle(x,y,13,i?yellow:white)+txt(x,y+5,i?'B':'A')
      }).join('')
    }
    case 'brake':{
      const dx=brake(a?4:2,b?300:150,c,d)*22
      return '<g transform="rotate('+(d?11:0)+' 32 68)">'+line(11,75,227,75,c?'#b56c39':ink,6)+ticks(32,80,8,22)+
        (shown?line(32,70,32+dx,70,peach,5):'')+slide(r(11,36,41,24,aqua)+circle(20,66,7,ink)+circle(44,66,7,ink)+(b?r(21,19,22,17,yellow):''),dx,0,.35+dx/110)+'</g>'
    }
    case 'spring':return r(24,19,16,94,grey)+path('M40 67'+repeat(6,()=> 'l'+(a?12:6)+' -21 '+(a?12:6)+' 21'),'none',teal,5)+r(a?184:112,39,34,55,yellow)+txt(a?144:87,100,'←',25)
    case 'starch':return b?txt(120,74,'Data belum ada'):(a?sun(120,32):r(68,18,104,25,ink))+r(38,71,164,42,white)+
      repeat(5,i=>r(51+i*29,80,21,22,shown&&a&&!b?purple:'#edd3a6'))+drop(196,44)
    case 'rust':return r(38,29,164,84,b?aqua:grey)+repeat(6,i=>r(48+i%3*50,39+Math.floor(i/3)*33,43,27,shown&&a&&!b&&i<4?'#ae5a35':white,3))+(a?drop(26,32)+drop(217,40):'')
    case 'slope':return path('M20 '+(a?36:65)+'L148 93H20Z','#c59664')+cup(148,63,79,63,shown?18:0)+
      repeat(b?8:4,i=>drop(30+i*21,18))+(shown?r(152,121-(a?3:1)*(b?8:4),71,(a?3:1)*(b?8:4),'#a4754a',2,'none'):'')
    case 'route':return path('M20 69Q92 6 219 69','none',a?grey:teal,7)+path('M20 69Q143 178 219 69','none',a?teal:grey,7)+circle(20,69,11,yellow)+circle(219,69,11,aqua)+txt(120,23,'Tepi')+txt(120,104,'Luar')+txt(120,72,shown?'Indeks '+((b?3:1)+(a?0:1)):'Bak',15)
    default:return paper(60,14,120,103,white)+r(80,60,80,44,aqua)+txt(120,91,'?',26)
  }
}
export function panel(tool,params,shown=false,variant=0,recolor=false){
  return '<svg class="lab-art'+(shown?' lab-run':'')+'" viewBox="0 0 240 132" aria-hidden="true" stroke="'+ink+'" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">'+sketch(tool,params,shown,variant,recolor)+'</svg>'
}
