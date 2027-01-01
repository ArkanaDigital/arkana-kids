// Gerbang Putar: meja putar seperempat-seperempat, labirin dengan perintah, lalu diagram batang berskala.
import {batu,kotak,pahat,tabung,cincin} from '../../petualangan/mesin/bentuk.mjs'
import {buatRobot} from '../robot.mjs'
import {diagramBatang,juring,warnaNama} from './alat.mjs'

const {PI,abs}=Math
export const panggung=({tegak})=>({bawah:150,angkat:tegak?44:40,titik:tegak?[[-1.5,0,1.6],[1.5,0,1.6],[-1.3,1.3,-1.3],[1.3,1.3,-1.3]]:[[-2.3,0,1.6],[2.3,0,1.6],[-2.2,1.3,-1.3],[2.2,1.3,-1.3]]})
const arah=[[-1,0],[0,1],[1,0],[0,-1]]
/** Perintah pertama pada jalan terpendek dari (b,k) menghadap h ke gerbang. */
export function perintah(denah,[b,k,h]){
  const awal=[b,k,h].join(),dari=new Map([[awal,null]]),antre=[[b,k,h]]
  while(antre.length){
    const [b,k,h]=antre.shift()
    if(denah[b][k]==='G'){let s=[b,k,h].join(),t=null;while(dari.get(s)){[s,t]=dari.get(s)}return t}
    const maju=[b+arah[h][0],k+arah[h][1],h]
    for(const [n,t] of [[maju,'maju'],[[b,k,(h+3)%4],'kiri'],[[b,k,(h+1)%4],'kanan']]){
      const isi=denah[n[0]]?.[n[1]]
      if(isi&&isi!=='#'&&!dari.has(n.join())){dari.set(n.join(),[[b,k,h].join(),t]);antre.push(n)}
    }
  }
  return null
}

export const babak=P=>[async s=>{
  const {D,tegak}=P,zc=.15,R=1.15
  const meja=P.sekali(()=>{
    D.tokoh.kila.akar.position.set(tegak?-1.25:-2.15,0,-1.25);D.tokoh.tera.akar.position.set(tegak?1.25:2.15,0,-1.25)
    P.rakit(r=>{
      r.pasang('batu',tabung(R+.16,R+.1,.1,{sisi:56}),{warna:'#b9c4b0'}).pasang('mainan',tabung(R+.04,R+.04,.03,{sisi:56}),{y:.1,warna:'#fff6e4'})
      for(let i=0;i<8;i++)r.di({y:.13,ry:i*PI/4},q=>q.pasang('mainan',kotak(i%2?.16:R,.008,i%2?.03:.045,{r:0}),{x:i%2?R-.1:R/2,warna:i%2?'#9fb6b3':'#2b7f86'}))
    },{z:zc},{tetap:true})
    const putaran=P.rakit(r=>r.pasang('mainan',tabung(.42,.42,.05,{sisi:40}),{y:.14,warna:'#2b9a9b'}).pasang('mainan',pahat([[0,.34],[-.17,0],[.17,0]],.05,{rebah:true,r:.01}),{y:.14,z:-.66,warna:'#e2553d'}).pasang('mainan',kotak(.1,.05,.32,{r:.01}),{y:.14,z:-.53,warna:'#e2553d'}),{z:zc},{tetap:true})
    const robot=buatRobot(D.M,{polos:D.polos,besar:.95});robot.position.y=.19;robot.rotation.y=PI;putaran.add(robot)
    // Jejak putaran: satu juring untuk tiap 15 derajat, ke kiri dan ke kanan.
    const juringan=[-1,1].map(a=>Array.from({length:24},(_,i)=>{const g=P.rakit(r=>r.pasang('mainan',juring(R-.03,0,15.2,.012).rotateX(-PI/2),{warna:a<0?'#ffc44d':'#8fc7f2',bahan:{pancar:a<0?'#ffb020':'#5aa7e6',terang:.25}}),{y:.128,z:zc},{tetap:true});g.visible=false;return g}))
    return {putaran,robot,juringan,hadap:0}
  })
  let d=0
  const mula=meja.hadap,terapkan=x=>{d=x;meja.putaran.rotation.y=(mula+d)*PI/180;meja.juringan.forEach((g,k)=>{const a=k?1:-1;g.forEach((w,i)=>{w.visible=Math.sign(d)===a&&abs(d)>i*15+7;w.rotation.y=(mula+90+(a>0?i*15:-(i+1)*15))*PI/180})})}
  terapkan(0);P.kata(P.pembuka,s.kata)
  const akhir=await P.putar({pusat:[0,.14,zc],sudut:()=>d,atur:terapkan,langkah:45,batas:[-360,360],tombol:90,r:.85,pegangan:mula+90,
    sasaran:()=>s.putar,benar:x=>x===s.putar||abs(s.putar)===180&&abs(x)===180,
    salah:x=>!x?null:(x-s.putar)%360===0?'lawan':Math.sign(x)===Math.sign(s.putar)&&abs(x)<abs(s.putar)&&abs(s.putar)>180?null:'kurang'})
  if(P.mati)return
  meja.hadap=(mula+(akhir??s.putar))%360;P.hore([0,1.1,zc]);meja.robot.userData.aksi()
  if(s.umpan)await P.cerita(s.umpan);else await P.jeda(1700)
  meja.juringan.flat().forEach(g=>{g.visible=false})
},async s=>{
  const {D,M,tegak}=P,U=tegak?.68:.74,z0=-1.05,X=k=>(k-1.5)*U,Z=b=>z0+b*U
  P.sekali(()=>{
    P.bingkai(tegak?[[-1.45,0,1.5],[1.45,0,1.5],[-1.4,.7,-1.5],[1.4,.7,-1.5]]:[[-2.2,0,1.35],[2.2,0,1.35],[-2.1,.7,-1.45],[2.1,.7,-1.45]],{angkat:tegak?58:54})
    D.tokoh.kila.akar.position.set(tegak?-1.1:-2.1,0,tegak?-1.95:-1);D.tokoh.tera.akar.position.set(tegak?1.1:2.1,0,tegak?-1.95:-1)
    P.rakit(r=>{r.pasang('batu',kotak(U*4+.24,.06,U*4+.24,{r:.04}),{warna:'#b9c4b0'});for(let b=0;b<4;b++)for(let k=0;k<4;k++)r.pasang('mainan',kotak(U-.05,.03,U-.05,{r:.03}),{x:X(k),y:.055,z:(b-1.5)*U,warna:(b+k)%2?'#f4e3c0':'#fff3d8'})},{z:z0+1.5*U},{tetap:true})
  })
  let di
  P.rakit(r=>s.denah.forEach((baris,b)=>[...baris].forEach((c,k)=>{
    const x=X(k),z=Z(b)
    if(c==='S')di=[b,k]
    if(c==='#')r.pasang('mainan',kotak(U-.1,.34,U-.1,{r:.1,ruas:3}),{x,y:.08,z,warna:'#4f9a45'}).pasang('daun',batu(U*.36,{biji:b*4+k+2,datar:.7}),{x,y:.4,z,warna:'#6cb556'})
    if(c==='G')for(const a of [-1,1])r.pasang('mainan',tabung(.05,.05,.95,{sisi:14}),{x:x+a*(U*.42),y:.08,z,warna:'#e2553d'});if(c==='G')r.pasang('mainan',cincin(U*.42,.05,{sisi:30,busur:PI}).rotateX(PI/2),{x,y:1,z,warna:'#e2553d'}).pasang('mainan',tabung(U*.36,U*.36,.012,{sisi:36}),{x,y:.086,z,warna:'#ffd66b',bahan:{pancar:'#ffc44d',terang:.4}})
  })))
  const robot=buatRobot(M,{polos:D.polos,besar:tegak?.58:.62}),sudut=h=>PI-h*PI/2
  let h=s.hadap,hadap=sudut(h),sibuk=false
  P.pakai(robot,[X(di[1]),.085,Z(di[0])]);robot.rotation.y=hadap
  P.kata(P.pembuka,s.kata)
  await P.giliran(beres=>{
    P.tombol([['kiri','Putar kiri'],['maju','Maju'],['kanan','Putar kanan']].map(([kode,label])=>({kode,label,teks:kode==='maju'?'Maju':'',ikon:panah[kode]})),async k=>{
      if(sibuk)return
      sibuk=true
      if(k==='maju'){
        const n=[di[0]+arah[h][0],di[1]+arah[h][1]],isi=s.denah[n[0]]?.[n[1]],a=[X(di[1]),.085,Z(di[0])],b=[X(n[1]),.085,Z(n[0])]
        if(!isi||isi==='#'){
          await M.gerak.dari(.4,(_,t)=>{const q=.16*Math.sin(PI*t);robot.position.set(a[0]+(b[0]-a[0])*q,a[1],a[2]+(b[2]-a[2])*q)},{atas:robot});P.keliru('pagar')
        }else{
          P.bunyi.main('klik',{kuat:.25});di=n
          await M.gerak.dari(.55,(q,t)=>{robot.position.set(a[0]+(b[0]-a[0])*q,a[1],a[2]+(b[2]-a[2])*q);robot.userData.langkah(t)},{atas:robot});robot.userData.atur('berdiri')
        }
      }else{
        const a=hadap,d=k==='kiri'?1:-1;h=(h+(d>0?3:1))%4;hadap=a+d*PI/2;P.bunyi.main('klik',{kuat:.2,laju:1.3})
        await M.gerak.dari(.35,q=>{robot.rotation.y=a+(hadap-a)*q},{atas:robot,saat:'putar'})
      }
      sibuk=false
      if(!P.mati&&s.denah[di[0]][di[1]]==='G'){sibuk=true;beres()}
    })
    const t=k=>k&&{tombol:`[data-perintah="${k}"]`}
    return {langkah:()=>sibuk?null:t(perintah(s.denah,[...di,h])),
      keliru(){const n=s.denah[di[0]+arah[h][0]]?.[di[1]+arah[h][1]];return sibuk?null:t(!n||n==='#'?'maju':'kiri')}}
  })
  if(P.mati)return
  P.hore([X(di[1]),1,Z(di[0])]);robot.rotation.y=0;robot.userData.aksi()
  if(s.umpan)await P.cerita(s.umpan);else await P.jeda(1700)
},async s=>{
  const {D,M,tegak}=P,w={Biru:warnaNama.biru,Merah:warnaNama.merah,Hijau:warnaNama.hijau},lebar=tegak?2.3:2.8
  P.sekali(()=>{
    P.bingkai(tegak?[[-1.55,0,.9],[1.45,0,.9],[-1.55,2.5,-1],[1.45,2.5,-1]]:[[-2.5,0,1.1],[2.5,0,1.1],[-2.4,2.5,-1],[2.4,2.5,-1]],{angkat:tegak?22:18})
    D.tokoh.kila.akar.visible=D.tokoh.tera.akar.visible=!tegak
    D.tokoh.kila.akar.position.set(-2.2,0,-.9);D.tokoh.tera.akar.position.set(2.2,0,-.9)
    P.sisaBabak(()=>{D.tokoh.kila.akar.visible=D.tokoh.tera.akar.visible=true})
  })
  const G=diagramBatang(P,{kolom:s.data.map(([nama])=>({nama,warna:w[nama]})),maks:s.maks,skala:s.skala,langkah:s.langkah,lebar,tinggi:2,tetap:false})
  s.data.forEach(([nama,n],i)=>{
    const r=buatRobot(M,{warna:w[nama],polos:D.polos,besar:.52});P.pakai(r,[G.X(i),0,.05])
    P.rakit(q=>q.pasang('mainan',kotak(.5,.3,.05,{r:.04,ruas:2}),{warna:'#fff6e4'}),{x:G.X(i),z:.52,rx:-.35});P.tulis(n,[G.X(i),.155,.505],{rx:-.35,tinggi:.25,warna:'#12344a'})
    if(s.beda)G.atur(i,n)
  })
  P.kata(P.pembuka,s.kata)
  if(s.beda)await P.pilih({opsi:s.opsi.map(teks=>({teks})),benar:s.opsi.indexOf(s.jawab),salah:'salahbaca'})
  else await G.isi(s.data.map(d=>d[1]),{salah:'belumpas'})
  if(P.mati)return
  if(s.umpan)await P.cerita(s.umpan);else await P.jeda(700)
}]
const garis=d=>`<svg viewBox="0 0 32 32" width="30" height="30" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`
const panah={maju:garis('M16 27V6M7 14l9-9 9 9'),kiri:garis('M25 26V17a7 7 0 0 0-7-7H7M13 4l-7 6 7 6'),kanan:garis('M7 26V17a7 7 0 0 1 7-7h11M19 4l7 6-7 6')}
