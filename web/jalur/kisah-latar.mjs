// Tempat-tempat kisah: gurun, pantai, Madinah lama dan bukit berbatu. Semuanya tanpa orang dan tanpa hewan.
import {batu,derau,gunung,kotak,lembut,perakit,pulau} from '../petualangan/mesin/bentuk.mjs'
import {kerikil,rumput} from '../petualangan/mesin/hias.mjs'
import {suasana} from '../bonus/dunia.mjs'
import {palem,rumahTanah} from './kisah-benda.mjs'

const {hypot,abs,sin,max}=Math
const dasar=suasana.pagi
/** Langit siang yang hangat untuk negeri kering. Malam, senja dan badai diatur kisah.mjs lewat warna akhir gambar. */
export const langitGurun={...dasar,langit:{...dasar.langit,zenit:'#3f8fd2',tengah:'#9ccbe2',ufuk:'#f3dcb4',bawah:'#d8b98a',awan:.1,cahayaLangit:1.18,nebula:['#ffffff','#ffe9c6'],matahari:{putar:-44,angkat:46,warna:'#ffeac2',kuat:3.5}},kabut:{warna:'#ecd3ab',cahaya:'#fff0cf'},
  rona:{angkat:[.002,.002,.004],tengah:[1.05,1.02,.99],terang:[1.06,1.02,.95],jenuh:1.16,kontras:1.06}}

const polos={lapuk:[0,0,0,0]}
function hamparan(M,S,{tinggi,warna='#e6bf85',bahan='pasir',pantul='#e0bd86'}){
  M.aturLangit({...S.langit,biji:5,pantulTanah:pantul,kabut:{jauh:.006,rendah:.004,surut:.35,mulai:16,...S.kabut}})
  const R=perakit(M),t=pulau(58,{biji:7,tinggi,tepi:.04,dalam:5,cincinan:46,sisi:110,gelombang:.05})
  R.pasang(bahan,t.atas,{warna,bahan:polos})
  return R
}
const jauh=(R,daftar,warna)=>{for(const [x,z,s,b,p=.8] of daftar)R.pasang('batuKarang',batu(s,{biji:b,rincian:3,pipih:p}),{x,y:-s*.22,z,warna:warna[b%warna.length],bahan:{...polos,skala:.05}})}
const taburan=(M,tinggi,{batuan=['#b99a75','#a5835f','#cdb08a'],semak=['#a8a05a','#8f9a52','#bcae68'],n=70}={})=>{
  const luas=[-13,-15,13,5],boleh=(x,z)=>abs(x)>3||z<-2.6
  M.adegan.add(kerikil(M,{jumlah:n*2,luas,tinggi,boleh,warna:batuan,besar:.9}),rumput(M,{jumlah:n,luas,tinggi,boleh:(x,z)=>(abs(x)>3.3||z<-3.4)&&derau(x*.6,3,z*.6)>.52,besar:.75,warna:semak}))
}
const bukitPasir=(x,z,n=1)=>n*lembut(3.4,15,max(-z,abs(x)-1.2))*(.35+2.3*gunung(x*.075+4,1.7,z*.11,2)**1.6+.5*abs(sin(x*.21+z*.13)))-.02

export const latar={
  gurun:{suasana:langitGurun,bangun(M,S){
    const R=hamparan(M,S,{tinggi:bukitPasir})
    jauh(R,[[-19,-33,6.5,3,.95],[-11,-42,5,5,.7],[14,-38,6.5,8,.85],[24,-30,7,2,1],[-2,-50,6,6,.42]],['#c39a78','#b58b6c','#cda683'])
    for(const [x,z,s,b] of [[-4.6,-3.6,.6,4],[4.9,-4.4,.75,7],[5.6,-3.7,.4,9],[-5.4,-4.4,.35,2]])R.pasang('batuKarang',batu(s,{biji:b,rincian:3,datar:.5}),{x,y:-.06,z,warna:'#b98f6b',bahan:polos})
    R.jadi(M.adegan,{nama:'gurun'});taburan(M,bukitPasir)
  }},
  madinah:{suasana:langitGurun,bangun(M,S){
    const t=(x,z)=>bukitPasir(x,z,.22),R=hamparan(M,S,{tinggi:t,warna:'#deb583'})
    // Dua hamparan batu hitam di kejauhan, seperti yang mengapit Madinah.
    jauh(R,[[-24,-36,8,3,.5],[-12,-44,9,5,.45],[14,-42,10,8,.5],[27,-34,8,2,.55]],['#6f625c','#7b6c63','#655a57'])
    for(const [x,z,s,ry,b] of [[-4.6,-5,1.75,.35,1],[-1.5,-7.2,1.7,.1,0],[1.7,-6.6,1.95,-.12,1],[5,-5.2,1.7,-.4,0],[-7.6,-8.2,1.9,.4,0],[7.9,-8.6,2,-.4,1]])rumahTanah(R,{x,y:t(x,z)-.03,z,s,ry,tangga:!!b,warna:b?'#d8a877':'#cf9d6b'})
    for(const [x,z,s,b] of [[-3.1,-4.2,1.35,1],[3.4,-4.4,1.5,3],[-6.3,-5.6,1.7,2],[6.6,-6.2,1.6,4],[.2,-9.4,1.8,5],[-3.6,-9.8,1.7,6],[4.2,-9.6,1.9,7]])palem(R,{x,y:t(x,z)-.04,z,s,biji:b,buah:s>1.4&&z>-7})
    R.jadi(M.adegan,{nama:'madinah'});taburan(M,t,{n:46,semak:['#8fa04e','#a3ab58','#7f9548']})
  }},
  gua:{suasana:langitGurun,bangun(M,S){
    const t=(x,z)=>.16*(gunung(x*.35,2,z*.35,2)-.5)*lembut(2.4,4,hypot(x,z))+lembut(2.2,11,-z)*2.4+lembut(3.2,10,abs(x))*1.3-.02
    const R=hamparan(M,S,{tinggi:t,warna:'#c7a27d',pantul:'#c9a682'})
    jauh(R,[[-18,-26,10,3,1.1],[-6,-30,11,5,1.2],[9,-28,12,8,1.15],[21,-24,10,2,1.1]],['#9d7f69','#8f735f','#ab8c74'])
    for(const [x,z,s,b,p] of [[-3.5,-2.3,1.35,4,.95],[3.7,-2.5,1.5,7,.95],[-2.2,-3.6,1.7,9,1.05],[2.1,-3.9,1.8,2,1.1],[0,-4.6,2.1,6,1.15],[-5.4,-1.2,1.1,3,.8],[5.6,-1,1.2,5,.8],[-4.4,1.2,.5,8,.7],[4.5,1.4,.55,11,.7]])R.pasang('batuKarang',batu(s,{biji:b,rincian:3,pipih:p}),{x,y:t(x,z)-.12,z,warna:['#a5866d','#94765f','#b09077'][b%3],bahan:polos})
    R.jadi(M.adegan,{nama:'bukit'});taburan(M,t,{n:40})
  }},
  laut:{suasana:'pagi',bangun(M,S,{kini}){
    M.aturLangit({...S.langit,biji:5,pantulTanah:'#d8c69a',kabut:{jauh:.005,rendah:.005,surut:.4,mulai:18,...S.kabut}})
    M.aturAir({y:-.5,pusat:[0,-14],petak:56,dangkal:S.air[0],dalam:S.air[1],ombak:.6,jernih:.9})
    const R=perakit(M),p=pulau(7.2,{biji:12,tinggi:()=>0,tepi:.06,dalam:2.4,landai:.8,gelombang:.03,cincinan:24,sisi:84,bentuk:a=>1/hypot(Math.cos(a)*.72,sin(a)*(sin(a)<0?1.85:1))})
    R.pasang('pasir',p.atas,{z:2.7,warna:'#ecc98f',bahan:polos}).pasang('pasir',p.tebing,{z:2.7,warna:'#d9b67e'})
    for(const [x,z,s,b] of [[-4.1,-.1,.55,3],[-4.7,.7,.35,5],[4.2,-.2,.6,6],[4.9,.6,.3,8]])R.pasang('batu',batu(s,{biji:b,rincian:3,datar:.5}),{x,y:-.1,z})
    palem(R,{x:-4.4,y:-.06,z:1.4,s:1.35,biji:2});palem(R,{x:4.6,y:-.06,z:1.7,s:1.25,biji:4})
    R.jadi(M.adegan,{nama:'pantai'})
    // Daratan seberang, tujuan perahu.
    const J=perakit(M)
    J.di({x:-1.2,y:-.55,z:-9.4},r=>{const q=pulau(3.4,{biji:3,tinggi:()=>.35,dalam:1.8,landai:.75,cincinan:12,sisi:40});r.pasang(kini?'rumput':'pasir',q.atas,{warna:kini?'#9cc061':'#dcc08c'}).pasang('pasir',q.tebing);palem(r,{x:-1.2,y:.3,z:.2,s:1.2,biji:1});palem(r,{x:1.1,y:.3,z:-.3,s:1.35,biji:3});if(kini)r.pasang('mainan',kotak(.9,.55,.7,{r:.05}),{x:.1,y:.3,z:-.2,warna:'#f3ecdd'}).pasang('mainan',kotak(1.05,.14,.85,{r:.05}),{x:.1,y:.84,z:-.2,warna:'#e2553d'})})
    for(const [x,z,s,b] of [[-15,-27,3.6,3],[13,-29,4.4,8]])J.pasang('batuKarang',batu(s,{biji:b,rincian:3,pipih:.55}),{x,y:-.5-s*.3,z,warna:'#93b3b6',bahan:{...polos,skala:.05}})
    J.jadi(M.adegan,{nama:'seberang'})
  }}
}
/** Air bah di gurun: laut yang tersembunyi di bawah pasir sampai aturBanjir menaikkannya. */
export function siapkanBanjir(M,S){
  M.aturAir({y:-9,pusat:[0,-14],petak:60,dangkal:'#6f9fa0',dalam:'#2a5566',ombak:1.1,jernih:.55})
  M.air.aturPantulan(0);M.air.muka.visible=false
}
