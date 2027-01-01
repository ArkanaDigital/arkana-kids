// Hewan robot mainan: badan bulat dan kotak, mata dari lampu. Jumlah kakinya selalu benar supaya bisa dihitung anak.
// Seperti robot, tidak dipakai di kisah nabi dan sahabat, dan matanya hilang pada pengaturan tanpa wajah.
import {Group} from '../petualangan/mesin/tiga.mjs'
import {bola,kotak,pahat,tabung,tali} from '../petualangan/mesin/bentuk.mjs'
import {perakitBersih} from '../bonus/mainan.mjs'

const {PI}=Math,gelap='#2a3a48',paruh='#f0932b'
// p memasang bagian badan (warna mainan), kaki memasang satu kaki per titik, mata memasang dua lampu. Hewan menghadap z positif.
const model={
  ikan({p,mata}){
    p(bola(.3,{sisi:26}),{sx:.5,sy:.8,sz:1.15,y:.12,warna:'#ef8b3b'}).p(pahat([[0,0],[-.2,.2],[-.13,0],[-.2,-.2]].map(([x,y])=>[x*1.25,y*1.1]),.07,{r:.015}),{ry:-PI/2,y:.36,z:-.3,warna:'#f3b83a'})
      .p(pahat([[-.13,0],[.14,0],[-.05,.17]],.05,{r:.01}),{ry:-PI/2,y:.56,warna:'#f3b83a'})
    for(const s of [-1,1])p(bola(.1,{sisi:12}),{x:s*.15,y:.24,z:.06,sx:.25,sy:.7,rz:s*.5,warna:'#f3b83a'})
    for(const z of [-.05,.1])p(bola(.302,{sisi:22}),{y:.12,z,sx:.5,sy:.78,sz:.06,warna:'#fff6e4'})
    mata(.1,.4,.24,.032)
  },
  burung({p,kaki,mata}){
    p(bola(.22,{sisi:22}),{y:.2,sz:1.2,warna:'#3f83cf'}).p(bola(.15,{sisi:18}),{y:.48,z:.13,warna:'#3f83cf'}).p(bola(.15,{sisi:16}),{y:.19,z:.1,sx:.9,sy:1.1,warna:'#dbeefb'})
      .p(tabung(.05,.005,.14,{sisi:12}).rotateX(PI/2),{y:.6,z:.26,warna:paruh}).p(kotak(.16,.04,.26,{r:.02}),{y:.38,z:-.34,rx:.35,warna:'#2b5f9e'})
    for(const s of [-1,1])p(bola(.17,{sisi:14}),{x:s*.21,y:.25,z:-.05,sx:.3,sy:.75,sz:1.35,rz:s*.25,warna:'#2b5f9e'})
    kaki([[-.08,.03],[.08,.03]],{t:.22,r:.018,warna:paruh,tapak:.1});mata(.07,.64,.25)
  },
  ayam({p,kaki,mata}){
    p(bola(.26,{sisi:22}),{y:.2,sz:1.15,warna:'#fff6e4'}).p(bola(.15,{sisi:18}),{y:.56,z:.2,warna:'#fff6e4'}).p(tabung(.15,.1,.24,{sisi:16}),{y:.42,z:.17,rx:.15,warna:'#fff6e4'})
      .p(tabung(.05,.005,.12,{sisi:12}).rotateX(PI/2),{y:.69,z:.33,warna:paruh}).p(bola(.045,{sisi:10}),{y:.58,z:.34,sy:1.2,warna:'#e2553d'})
    for(const i of [0,1,2])p(bola(.055,{sisi:10}),{y:.8+(i===1?.03:0),z:.13+i*.07,warna:'#e2553d'})
    for(const i of [-1,0,1])p(bola(.15,{sisi:12}),{y:.38+(i?0:.05),x:i*.07,z:-.32,sx:.3,sy:1.1,sz:.7,rx:-.5,warna:i?'#2f7a5a':'#3f9a72'})
    for(const s of [-1,1])p(bola(.17,{sisi:14}),{x:s*.23,y:.26,z:-.02,sx:.3,sy:.8,sz:1.2,warna:'#f2dcae'})
    kaki([[-.1,.02],[.1,.02]],{t:.24,r:.022,warna:paruh,tapak:.13});mata(.085,.72,.31)
  },
  anakayam({p,kaki,mata}){
    p(bola(.2,{sisi:20}),{y:.12,sz:1.08,warna:'#ffd24a'}).p(bola(.15,{sisi:18}),{y:.38,z:.08,warna:'#ffd24a'}).p(tabung(.04,.005,.09,{sisi:12}).rotateX(PI/2),{y:.52,z:.21,warna:paruh})
    for(const s of [-1,1])p(bola(.1,{sisi:12}),{x:s*.18,y:.2,sx:.3,sy:.8,sz:1.1,warna:'#f0b92e'})
    kaki([[-.07,.02],[.07,.02]],{t:.15,r:.018,warna:paruh,tapak:.1});mata(.07,.54,.2)
  },
  kambing({p,kaki,mata}){
    p(kotak(.34,.3,.62,{r:.12,ruas:3}),{y:.34,warna:'#f4ead6'}).p(kotak(.16,.3,.18,{r:.07,ruas:2}),{y:.5,z:.26,rx:.35,warna:'#f4ead6'}).p(kotak(.2,.2,.32,{r:.07,ruas:2}),{y:.68,z:.44,rx:.15,warna:'#f4ead6'})
      .p(kotak(.15,.12,.09,{r:.04,ruas:2}),{y:.69,z:.6,rx:.15,warna:'#d9bb93'}).p(tabung(.03,.05,.13,{sisi:10}),{y:.58,z:.5,warna:'#fffaf0'}).p(bola(.06,{sisi:10}),{y:.56,z:-.34,sy:1.4,warna:'#fffaf0'})
    for(const s of [-1,1])p(tali([[s*.05,.86,.4],[s*.08,1.02,.33],[s*.11,1.04,.2],[s*.13,.96,.12]],{r:.028,sisi:8,ruas:14}),{warna:'#8f7355'}).p(bola(.06,{sisi:10}),{x:s*.15,y:.74,z:.36,sx:1.5,sy:.5,rz:-s*.3,warna:'#e4cba3'})
    kaki([[-.11,.2],[.11,.2],[-.11,-.2],[.11,-.2]],{t:.38,r:.045,warna:'#e4cba3',tapak:.1});mata(.07,.8,.52)
  },
  kucing({p,kaki,mata}){
    p(kotak(.3,.26,.56,{r:.11,ruas:3}),{y:.24,warna:'#ef8b3b'}).p(kotak(.34,.28,.26,{r:.1,ruas:3}),{y:.43,z:.33,warna:'#ef8b3b'}).p(kotak(.15,.1,.06,{r:.03,ruas:2}),{y:.45,z:.45,warna:'#fff6e4'}).p(bola(.025,{sisi:8}),{y:.52,z:.485,warna:'#e07a8c'})
      .p(tali([[0,.42,-.26],[0,.5,-.42],[.03,.68,-.46],[.06,.82,-.4]],{r:.04,sisi:9,ruas:16}),{warna:'#d6752a'})
    for(const s of [-1,1])p(tabung(.075,.004,.13,{sisi:4}),{x:s*.1,y:.69,z:.33,ry:PI/4,warna:'#d6752a'})
    for(const z of [-.12,.04])p(kotak(.31,.05,.05,{r:.02}),{y:.455,z,warna:'#c9661f'})
    kaki([[-.1,.19],[.1,.19],[-.1,-.2],[.1,-.2]],{t:.27,r:.042,warna:'#ef8b3b',tapak:.1});mata(.085,.585,.465)
  },
  unta({p,kaki,mata}){
    p(kotak(.32,.3,.62,{r:.13,ruas:3}),{y:.54,warna:'#d9a566'}).p(bola(.19,{sisi:18}),{y:.68,z:-.03,sx:.75,sy:1.15,warna:'#c98f50'})
      .p(tali([[0,.72,.26],[0,.72,.42],[0,.9,.48],[0,1.1,.47]],{r:.075,sisi:12,ruas:16}),{warna:'#d9a566'}).p(kotak(.17,.17,.34,{r:.07,ruas:2}),{y:1.06,z:.54,rx:.1,warna:'#d9a566'}).p(kotak(.14,.11,.08,{r:.04,ruas:2}),{y:1.06,z:.7,warna:'#e9c793'})
      .p(tali([[0,.72,-.3],[0,.6,-.38],[0,.46,-.37]],{r:.022,sisi:7,ruas:8}),{warna:'#a8743a'})
    for(const s of [-1,1])p(bola(.035,{sisi:8}),{x:s*.08,y:1.22,z:.42,sy:1.6,warna:'#c98f50'})
    kaki([[-.1,.2],[.1,.2],[-.1,-.2],[.1,-.2]],{t:.58,r:.042,warna:'#c98f50',tapak:.12});mata(.07,1.17,.62)
  },
  katak({p,kaki,mata}){
    p(bola(.26,{sisi:22}),{y:.07,sy:.68,sz:1.15,warna:'#5cae50'}).p(bola(.2,{sisi:18}),{y:.05,z:.1,sy:.6,warna:'#d6ecb4'})
    for(const s of [-1,1])p(bola(.075,{sisi:14}),{x:s*.12,y:.36,z:.13,warna:'#5cae50'}).p(bola(.13,{sisi:14}),{x:s*.24,y:.06,z:-.14,sx:.7,sz:1.3,warna:'#4a9640'})
    kaki([[-.16,.25],[.16,.25],[-.3,-.18],[.3,-.18]],{t:.12,r:.04,warna:'#4a9640',tapak:.15});mata(.12,.45,.195,.034)
  },
  lebah({p,kaki,mata}){
    p(bola(.22,{sisi:22}),{y:.24,z:-.08,sz:1.4,sy:.95,warna:'#f7c52f'}).p(bola(.15,{sisi:16}),{y:.33,z:.28,warna:gelap})
    for(const [z,s] of [[-.26,.8],[-.1,1.01],[.06,.93]])p(bola(.222*s,{sisi:20}),{y:.24+.222*.95*(1-s),z,sz:.17,sy:.95,warna:gelap})
    for(const s of [-1,1])p(bola(.17,{sisi:14}),{x:s*.2,y:.56,z:-.04,sx:1.3,sy:.18,sz:.75,rz:s*.35,warna:'#dff1fb'}).p(tali([[s*.05,.6,.34],[s*.08,.7,.42],[s*.09,.72,.48]],{r:.012,sisi:6,ruas:8}),{warna:gelap}).p(bola(.022,{sisi:8}),{x:s*.09,y:.7,z:.48,warna:gelap})
    kaki([[-.13,.1],[.13,.1],[-.15,-.06],[.15,-.06],[-.13,-.22],[.13,-.22]],{t:.28,r:.02,warna:gelap,tapak:.055});mata(.07,.47,.405,.03)
  }
}
/** Robot hewan, kira-kira setinggi 0,6 sampai 1,2. Mengembalikan Group dengan userData {lonjak(), aturPolos(ya)}. */
export function buatHewan(M,nama,{polos=false,besar=1}={}){
  const akar=new Group(),wajah=new Group(),r=perakitBersih(M),w=perakitBersih(M)
  const p=(g,l)=>(r.pasang('mainan',g,l),{p})
  model[nama]({p,
    kaki(titik,{t,r:R,warna,tapak}){for(const [x,z] of titik)p(tabung(R,R*1.15,t,{sisi:12}),{x,z,warna}).p(kotak(tapak,.045,tapak*1.25,{r:.018}),{x,z:z+tapak*.15,warna:gelap})},
    mata(x,y,z,R=.028){for(const s of [-1,1])w.pasang('lampu',bola(R,{sisi:12}).translate(0,-R,0),{x:s*x,y,z,bahan:{terang:1.7,warna:'#bff3ff',pancar:'#7fe0ff'}})}})
  r.jadi(akar,{diam:false,nama});w.jadi(wajah,{diam:false,nama:'mata'});akar.add(wajah)
  const aturPolos=ya=>{wajah.visible=!ya}
  aturPolos(polos);akar.scale.setScalar(besar)
  Object.assign(akar.userData,{besar,aturPolos,lonjak(t=.22){const y=akar.position.y;return M.gerak.dari(.5,(_,k)=>{akar.position.y=y+t*Math.abs(Math.sin(k*PI*2))*(1-k*.5)},{atas:akar,saat:'lonjak'})}})
  return akar
}
