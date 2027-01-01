// Benda kecil untuk game IPA lanjutan. Semuanya berdiri di y=0 dan muat dalam kotak kira-kira 0,55.
import {bola,bubut,cincin,kotak,lengkungProfil,pahat,tabung,tali,batu,papan} from '../../petualangan/mesin/bentuk.mjs'

const {PI,cos,sin}=Math,TAU=PI*2
/** Helai daun melengkung: pangkal di (0,0,0), ujung sejauh p, naik setinggi t. */
export const helai=(p=.4,l=.07,t=.15)=>{
  const g=bola(1,{sisi:14}).translate(0,-1,0).scale(p/2,.012,l).translate(p/2,0,0),a=g.attributes.position
  for(let i=0;i<a.count;i++){const x=a.getX(i)/p;a.setY(i,a.getY(i)+t*sin(x*PI*.8)-.02*Math.abs(a.getZ(i)/l))}
  g.computeVertexNormals();return g
}
const model={
  bunga(r){
    r.pasang('daun',tali([[0,0,0],[.02,.2,.01],[-.01,.42,.03]],{r:.022,sisi:8,ruas:12}),{warna:'#4f9a45'})
    for(const s of [-1,1])r.pasang('daun',helai(.24,.06,.1),{y:.1+.05*s,ry:s*1.2+.3,warna:'#66b04f'})
    for(let i=0;i<8;i++)r.pasang('mainan',bola(.085,{sisi:12}).translate(0,-.085,0),{x:.15*cos(TAU*i/8),y:.45+.15*sin(TAU*i/8),z:.05,sz:.35,warna:i%2?'#f2779a':'#f58fae'})
    r.pasang('mainan',bola(.08,{sisi:14}).translate(0,-.08,0),{y:.45,z:.075,sz:.6,warna:'#f7c52f'})
  },
  bel(r){r.pasang('kuningan',bubut(lengkungProfil([[.25,.02],[.235,.06],[.17,.16],[.13,.3],[.07,.38],[0,.4]],22),{sisi:30})).pasang('kuningan',bola(.05,{sisi:14}),{y:.02}).pasang('kayu',tabung(.035,.045,.16,{sisi:14}),{y:.39,warna:'#8f4f2a'})},
  jeruk(r){r.pasang('mainan',bola(.21,{sisi:26}),{sy:.93,warna:'#f5922f',bahan:{kasar:.5,timbul:1.6,skala:.5}}).pasang('daun',helai(.2,.06,.07),{y:.37,ry:.5,warna:'#4f9a45'}).pasang('kayuTua',tabung(.016,.012,.06,{sisi:7}),{y:.375})},
  kurma(r){r.pasang('mainan',tabung(.28,.24,.05,{sisi:32}),{warna:'#fff6e4'});for(const [x,y,z,a] of [[-.1,.05,.05,.4],[.09,.05,.08,-.5],[0,.05,-.1,1.4],[0,.15,.01,.1]])r.pasang('mainan',bola(.075,{sisi:16}).translate(0,-.075,0).scale(1.55,.9,.9),{x,y:y+.07,z,ry:a,warna:y>.1?'#7a3c1a':'#8f4a22',bahan:{kasar:.35}})},
  es(r){for(const [x,y,z,a] of [[-.12,0,.02,.2],[.13,0,-.03,-.3],[.01,.23,0,.5]])r.pasang('es',kotak(.23,.23,.23,{r:.035,ruas:2}),{x,y,z,ry:a,warna:'#d6f0fb',bahan:{pancar:'#8fd0ee',terang:.2}})},
  jam(r){
    r.pasang('mainan',tabung(.22,.22,.12,{sisi:34}).rotateX(PI/2).translate(0,.28,-.06),{warna:'#e2553d'}).pasang('mainan',tabung(.18,.18,.012,{sisi:32}).rotateX(PI/2).translate(0,.28,.06),{warna:'#fff6e4'})
    for(let i=0;i<12;i++)r.pasang('mainan',kotak(.014,i%3?.02:.036,.008,{r:0}),{x:.15*sin(TAU*i/12),y:.28+.15*cos(TAU*i/12)-.015,z:.076,warna:'#22394a'})
    r.pasang('mainan',kotak(.022,.12,.01,{r:0}),{y:.28,z:.082,warna:'#22394a'}).pasang('mainan',kotak(.018,.09,.01,{r:0}),{y:.28,z:.088,rz:-1.1,warna:'#22394a'})
    for(const s of [-1,1])r.pasang('kuningan',bola(.07,{sisi:14}),{x:s*.14,y:.44,sy:.7}).pasang('kuningan',tabung(.02,.02,.1,{sisi:8}),{x:s*.13,rz:s*.35})
  },
  bola(r){r.pasang('mainan',bola(.24,{sisi:30}),{warna:'#e2553d'}).pasang('mainan',cincin(.235,.022,{sisi:40}),{y:.24,warna:'#fff6e4',rz:.3})},
  roti(r){r.pasang('mainan',bola(.2,{sisi:22}),{sx:1.45,sy:.72,warna:'#d08a3c',bahan:{kasar:.9}});for(const x of [-.14,0,.14])r.pasang('mainan',kotak(.035,.02,.17,{r:.01}),{x,y:.272-Math.abs(x)*.2,rz:-x*.9,ry:.35,warna:'#f4d79d'})},
  kain(r){for(let i=0;i<3;i++)r.pasang('kain',kotak(.5-.03*i,.075,.36-.02*i,{r:.03,ruas:2}),{y:i*.075,ry:.05*(i-1),warna:['#5aa7c9','#8cc6dd','#c6e4ef'][i]})},
  teh(r){r.pasang('mainan',tabung(.27,.22,.03,{sisi:32}),{warna:'#fff6e4'}).pasang('mainan',bubut(lengkungProfil([[.1,.03],[.15,.06],[.19,.2],[.2,.28],[.18,.28],[.16,.2],[0,.19]],18),{sisi:30}),{warna:'#f7f1e4'}).pasang('madu',tabung(.172,.172,.012,{sisi:26}),{y:.22,warna:'#b5622a',bahan:{terang:.25}}).pasang('mainan',cincin(.07,.02,{sisi:20}).rotateX(PI/2),{x:.22,y:.16,warna:'#f7f1e4'})},
  spons(r){r.pasang('mainan',kotak(.46,.2,.32,{r:.05,ruas:2}),{warna:'#f7c52f',bahan:{kasar:1.5}});for(let i=0;i<9;i++)r.pasang('mainan',bola(.026,{sisi:9}),{x:-.16+(i%3)*.16,y:.175,z:-.09+Math.floor(i/3)*.09,sy:.5,warna:'#d99c1b'})},
  kubus(r){r.pasang('mainan',kotak(.4,.4,.4,{r:.04,ruas:2}),{warna:'#3f83cf'})},
  sendok(r){r.pasang('besi',bola(.12,{sisi:20}),{x:-.2,sy:.3,sx:1.25,warna:'#c9d3da'}).pasang('besi',tali([[-.1,.045,0],[.1,.08,0],[.36,.04,0]],{r:.024,sisi:9,ruas:14}),{warna:'#c9d3da'})},
  batu(r){r.pasang('batu',batu(.26,{biji:4,pipih:.75}),{warna:'#9a968f'})},
  kayu(r){r.pasang('kayu',tabung(.07,.06,.56,{sisi:14}).rotateZ(PI/2).translate(.28,.07,0),{warna:'#b98049'}).pasang('kayuMuda',tabung(.056,.056,.012,{sisi:14}).rotateZ(PI/2),{x:.29,y:.07})},
  rumput(r){for(let i=0;i<11;i++)r.pasang('daun',helai(.34+.05*(i%3),.03,.22),{x:.05*cos(i*2.4),z:.05*sin(i*2.4),ry:i*2.4,rz:.5+.08*(i%3),warna:i%2?'#58a545':'#7cc35c'})},
  biji(r){r.pasang('mainan',tabung(.24,.2,.05,{sisi:30}),{warna:'#fff6e4'});for(let i=0;i<16;i++){const a=i*2.4,R=.045*Math.sqrt(i);r.pasang('mainan',bola(.038,{sisi:10}),{x:R*cos(a),z:R*sin(a),y:.05+.05*(1-R/.2),sx:1.25,ry:a,warna:i%3?'#eab54a':'#f6d481'})}},
  cacing(r){r.pasang('mainan',tali([[-.24,.05,.02],[-.13,.13,-.02],[0,.05,.03],[.12,.12,-.02],[.24,.05,.02]],{r:.045,sisi:12,ruas:34}),{warna:'#e0849a'}).pasang('mainan',bola(.047,{sisi:12}).translate(0,-.047,0),{x:.24,y:.05,z:.02,warna:'#e0849a'}).pasang('mainan',bola(.047,{sisi:12}).translate(0,-.047,0),{x:-.24,y:.05,z:.02,warna:'#e0849a'}).pasang('mainan',cincin(.045,.014,{sisi:14}).rotateZ(PI/2),{x:.1,y:.11,warna:'#f0adbd'})},
  ikan(r){r.pasang('mainan',bola(.15,{sisi:20}),{sx:1.5,sz:.55,y:.02,warna:'#6fb3d6'}).pasang('mainan',pahat([[0,0],[-.15,.13],[-.1,0],[-.15,-.13]],.05,{r:.012}),{x:-.2,y:.17,warna:'#4f94b8'}).pasang('mainan',pahat([[-.08,0],[.09,0],[-.03,.1]],.04,{r:.01}),{y:.3,warna:'#4f94b8'})},
  tulang(r){r.pasang('mainan',tabung(.045,.045,.34,{sisi:14}).rotateZ(PI/2).translate(.17,.09,0),{warna:'#fff6e4'});for(const x of [-.18,.18])for(const z of [-.055,.055])r.pasang('mainan',bola(.07,{sisi:12}),{x,y:.02,z,warna:'#fff6e4'})}
}
export const punya=n=>!!model[n]
export const buat=(r,n,l)=>l?r.di(l,q=>model[n](q)):model[n](r)
export {papan}
