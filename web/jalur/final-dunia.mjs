// Bentuk, cahaya, air dan tokoh yang sama dengan petualangan Jejak Angka.
// Mesin hanya membaca posisi. Hasil percobaan tidak bergantung pada GPU.
import {buatMesin,pilihMutu} from '../petualangan/mesin/inti.mjs'
import {Group,Vector3} from '../petualangan/mesin/tiga.mjs'
import {perakit,tabung,kotak,bola,cincin,batu,kubah} from '../petualangan/mesin/bentuk.mjs'
import {buatKila,buatLipat} from '../petualangan/mesin/tokoh.mjs'
import {air,cahaya,dermaga,sekat,deg,rem} from './final-model.mjs'

const {PI,cos,sin,atan2,min,max}=Math
const emas='#f1b645',nila='#364071',teal='#088a87',karang='#e34e3d',gading='#fff0d8'
const silinder=(r,t,sisi=16)=>tabung(r,r,t,{sisi,r:0})
const balok=(x,y,z)=>kotak(x,y,z,{r:0})
const ban=cincin(.235,.106,{sisi:16,ruas:8})

function kelompok(M,bangun,induk=M.adegan){
  const g=new Group(),r=perakit(M,{ao:false})
  induk.add(g)
  bangun(r)
  r.jadi(g)
  return g
}
function peti(r){
  r.pasang('kayu',kotak(.85,.62,.65))
  for(const x of [-.29,.29])r.pasang('kuningan',balok(.09,.65,.68),{x})
  r.pasang('cat',kotak(.3,.26,.03),{z:.34,y:.18,warna:teal})
  r.pasang('polos',balok(.16,.05,.02),{z:.36,y:.285})
}
function kendaraan(M,i,air){
  const roda=[],muatan=[]
  const g=kelompok(M,r=>{
    if(!air){
      r.pasang('cat',kotak(1.62,.38,2.6,{r:.17}),{y:.33,warna:[teal,karang,nila][i]})
      r.pasang('kuningan',kotak(1.66,.08,2.64),{y:.43})
      r.pasang('marmer',kotak(1.25,.68,1.08,{r:.17}),{y:.68,z:-.47})
      r.pasang('biru',kotak(1.31,.39,1.13,{r:.14}),{y:.85,z:-.46,warna:'#1d466c'})
      for(const x of [-.59,.59]){
        r.pasang('lampu',kotak(.23,.13,.08),{x,y:.54,z:1.3})
        r.pasang('kuningan',silinder(.05,.75),{x,y:.56,z:.88})
        r.pasang('cat',bola(.1),{x,y:1.3,z:.88,warna:karang})
      }
      r.pasang('karet',kotak(.96,.13,.9),{y:.7,z:.58})
      r.pasang('kuningan',cincin(.15,.04),{z:1.4,y:.27})
    }
  })
  if(!air)for(const x of [-.83,.83])for(const z of [-.85,.85]){
    const w=kelompok(M,r=>{
      r.pasang('karet',ban,{rz:PI/2,x:.106})
      r.pasang('kuningan',silinder(.18,.23),{rz:PI/2,x:.115})
      r.pasang('cat',balok(.27,.065,.31),{y:-.032})
    },g)
    w.position.set(x,.34,z)
    roda.push(w)
  }
  for(let j=0;j<3;j++){
    const b=kelompok(M,peti,g)
    b.position.set(0,.83+j*.64,.63)
    muatan.push(b)
  }
  return {g,roda,muatan}
}
function bangunan(r,k,x,z,s,ry){
  r.di({x,z,s,ry},a=>{
    const cat=k===4?nila:k===5?'#134973':'#cb462d'
    a.pasang('batu',tabung(3.15,2.8,3.1),{y:-2.7})
    a.pasang('marmer',tabung(2.5,2.1,5.6))
    for(const y of [.4,.7,3.4,5.1,5.5])a.pasang('kuningan',silinder(2.58-y*.065,.15,26),{y})
    a.pasang('cat',silinder(2.37,1.25,30),{y:3.65,warna:cat})
    for(let j=0;j<12;j++)a.di({ry:j*PI/6},q=>{
      q.pasang('lampu',kotak(.56,.8,.14),{y:3.91,z:2.33})
      q.pasang('kuningan',silinder(.09,2.57,8),{y:.8,z:2.4})
      q.pasang('cat',kotak(.74,1.54,.3),{y:1.24,z:2.28,warna:cat})
    })
    if(k===4){
      a.pasang('cat',bola(2.25,{busur:PI/2}),{y:3.42,warna:'#535090'})
      a.pasang('kuningan',cincin(2.25,.09),{y:5.6,rx:PI/2,busur:PI})
      a.di({y:6.41,rx:-1.03},q=>{
        q.pasang('kuningan',tabung(.48,.68,4))
        q.pasang('biru',silinder(.6,.28),{y:3.95})
        q.pasang('kuningan',cincin(.66,.08),{y:4.12})
      })
    }else if(k===5){
      a.pasang('biru',silinder(2.78,2.25,32),{y:5.58})
      a.pasang('kuningan',cincin(2.8,.12),{y:7.8})
      for(let i=0;i<3;i++)a.di({ry:(i-1)*.5},q=>{
        q.pasang('kuningan',bola(.4),{z:2.67,y:6.2})
      })
      a.pasang('cat',kubah(2.7,1.2),{y:7.83})
    }else{
      a.pasang('cat',tabung(2.32,.4,1.4),{y:5.63,warna:cat})
      a.pasang('kuningan',silinder(.05,1.75),{y:6.77})
      a.pasang('kain',balok(.87,.55,.05),{x:.42,y:7.84,warna:karang})
    }
  })
}
function gerbang(r,air){
  for(const x of [-2.63,2.63]){
    r.pasang('cat',tabung(.39,.34,.7),{x,y:-.18,warna:karang})
    r.pasang('kuningan',silinder(.13,air?1.6:3.8,10),{x,y:.35})
    r.pasang('lampu',bola(.19),{x,y:air?1.87:4.12})
    r.pasang('marmer',silinder(.37,.19),{x,y:.12})
  }
  if(!air){
    r.pasang('cat',kotak(5.6,.45,.43),{y:3.68,warna:teal})
    for(const x of [-.5,0,.5])r.pasang('lampu',balok(.21,.17,.04),{x,y:3.82,z:.23})
  }
}
function lintasan(k,jenis,v,fase){
  // Kanal berbentuk tapal kuda, tiap pos menempati satu lengkung berikutnya.
  const sisi=jenis==='luar'?(v===1?-1:1):jenis==='teduh'?-1:1
  return (p,j=0)=>{
    if(k===5){
      const a=((fase+p)/5-.5)*PI*1.4
      return {x:(18-j)*sin(a),z:-(18-j)*cos(a),ry:-PI/2-a}
    }
    const lebar=['luar','teduh'].includes(jenis)?4:jenis==='tepi'?1.2:1.85
    const ry=-atan2(sisi*lebar*PI*cos(p*PI),20)
    return {x:sisi*lebar*sin(p*PI)+j*cos(ry),z:10-20*p-j*sin(ry),ry}
  }
}
function jalan(M,k,jenis,v,fase){
  const rel=lintasan(k,jenis,v,fase),kanal=k===5
  const g=kelompok(M,r=>{
    const ruas=kanal?30:24
    for(let j=0;j<=ruas;j++){
      const f=kanal?j/6-fase:j/ruas
      const {x,z,ry}=rel(f)
      const pos={x,z,ry}
      if(!kanal){
        const bahan=jenis==='tepi'?'pasir':'marmer'
        r.pasang(bahan,balok(6.9,.57,1.82),{...pos,y:-.57-(j%2)*.005,warna:jenis==='tepi'?'#fad196':k===4?'#b6abc9':'#7d949d'})
        if(j%2===0&&j>0&&j<ruas)r.pasang('polos',balok(.12,.014,.66),pos)
      }
      for(const a of [-1,1]){
        const q=rel(f,a*(kanal?3.95:3.27))
        if(kanal){
          r.pasang('bata',balok(.63,1.4,4.05),{...q,y:-1.08})
          r.pasang('tembaga',silinder(.21,4.36,10),{...q,rx:PI/2,y:.54,x:q.x-2.18*sin(ry),z:q.z-2.18*cos(ry)})
        }else r.pasang('cat',balok(.27,.33,1.7),{...q,warna:j%4<2?teal:gading})
        if(j%3===0){
          r.pasang('kuningan',silinder(.086,.89,8),q)
          r.pasang('lampu',bola(.124,{sisi:8}),{...q,y:.88})
        }
      }
      if(j>0&&j<ruas&&j%6===0&&!kanal)
        r.pasang('marmer',silinder(1.5,7),{x,z,y:-7.3})
      if(k===4&&((jenis==='teduh'&&(j===3||j===15))||(jenis==='mulai'&&j===12)))r.di(pos,a=>{
        for(const x of [-3.1,3.1])a.pasang('marmer',balok(.29,4.32,4.3),{x})
        a.pasang('cat',balok(6.7,.27,4.3),{y:4.2,warna:nila})
        a.pasang('lampu',balok(2,.1,.16),{y:4.08,z:1.91})
      })
    }
    for(const f of [.31,.66])r.di(rel(f),a=>gerbang(a,kanal))
    if(kanal)r.di(rel(.6),a=>{
      for(const x of [-3.45,3.45])a.pasang('tembaga',silinder(.19,5),{x})
      a.pasang('tembaga',silinder(.19,7),{x:-3.5,y:5,rz:-PI/2})
    })
    for(const d of [1.45,1.65])r.pasang(d>1.5?'kuningan':'lampu',cincin(d,.065),{...rel(1),y:.081})
    if(!kanal){
      r.pasang('cat',silinder(4.3,.44,32),{...rel(1),y:-.46,warna:teal})
      r.pasang('cat',silinder(5,.44,32),{...rel(0),y:-.46,warna:teal})
      if(k===6){
        r.pasang('marmer',balok(15,.52,14),{y:-.57,z:16})
        for(const x of [-6,0,6])r.pasang('kuningan',balok(.13,.03,9),{x,y:-.05,z:16})
      }
      r.pasang('kuningan',cincin(4.92,.08),{...rel(0),y:-.15})
      r.pasang('kuningan',cincin(1.85,.03),{...rel(0),y:.01})
    }
    if(k===4||k===6)for(const i of [-1,1])bangunan(r,k,i*7.6,-13.4,i===1?1.1:.85,-i*.58)
    if(k===5){
      bangunan(r,5,0,0,1.66,0)
      for(let j=0;j<5;j++){
        const p=rel(j+1-fase,-7.5)
        bangunan(r,k,p.x,p.z,.66,p.ry)
      }
    }
  })
  return {g,rel}
}

function alatOptik(M){
  const timbul=(cb)=>kelompok(M,cb)
  const meja=timbul(r=>{
    r.pasang('cat',balok(8,.36,6),{x:3,y:-.38,z:-2,warna:'#296878'})
    r.pasang('marmer',silinder(1,.36),{x:2,z:-2})
    r.pasang('cat',bola(1,{busur:PI/2}),{x:2,z:-2,y:-.66,warna:nila})
    r.pasang('kuningan',silinder(.23,.36))
    r.pasang('lampu',bola(.19),{y:.3})
    for(const [x,y] of dermaga)r.pasang('kuningan',cincin(.6,.04),{x,z:-y})
    for(const [x,y,n] of [[4,4,3],[6,0,4]]){
      r.pasang('kuningan',silinder(.55,.14,n),{x,z:-y})
      r.pasang('biru',silinder(.4,.33,n),{x,z:-y,y:.14})
    }
  })
  meja.position.set(-3,.52,-16)
  const cermin=kelompok(M,r=>r.pasang('perak',balok(1.64,.95,.09)),meja)
  const penghalang=kelompok(M,r=>r.pasang('cat',silinder(.47,.95),{warna:karang}),meja)
  const sinar=[0,1].map(()=>kelompok(M,r=>r.pasang('lampu',balok(1,.054,.054)),meja))
  const suar=[0,1].map(()=>kelompok(M,r=>r.pasang('lampu',bola(.34)),meja))
  suar[0].position.set(6,.46,0)
  suar[1].position.set(4,.46,-4)
  return s=>{
    meja.visible=['persegi','cermin','panggil','tutup','renung','akhir'].includes(s.scene)
    if(!meja.visible)return false
    cermin.visible=s.cermin!=null
    if(cermin.visible){
      const [x,y]=dermaga[s.cermin]
      cermin.position.set(x,0,-y)
      cermin.rotation.y=s.sudut*deg
    }
    const [x,y]=sekat[s.sekat]
    penghalang.position.set(x,0,-y)
    const {jejak}=cahaya(s.arah,s.cermin,s.sudut,s.sekat)
    for(let i=0;i<2;i++){
      const p=jejak[i],q=jejak[i+1],g=sinar[i]
      g.visible=!!q
      if(!q)continue
      g.position.set((p[0]+q[0])/2,.46,-(p[1]+q[1])/2)
      g.rotation.y=atan2(q[1]-p[1],q[0]-p[0])
      g.scale.x=Math.hypot(q[1]-p[1],q[0]-p[0])
    }
    suar[0].visible=!!s.suar
    suar[1].visible=!!s.kunci
    return true
  }
}

// Sebuah model di atas dermaga. Katup, jarum dan tinggi tiap wadah
// membaca hasil pengukuran yang sama dengan grafik dua dimensi.
function pembagi(M){
  const rak=kelompok(M,r=>{
    r.pasang('cat',kotak(9,.5,5),{y:-.5,warna:teal})
    r.pasang('marmer',kotak(8.6,3.98,.35),{z:-1.3})
    for(const x of [-3.15,-1.05,1.05,3.15]){
      r.pasang('kuningan',kotak(1.9,.24,1.35),{x})
      r.pasang('cat',kotak(1.78,3.3,.24),{x,z:-.51,warna:nila})
      for(let i=0;i<=12;i++){
        r.pasang('marmer',balok(i%2?.2:.3,.036,.05),{x:x-.65,y:.25+i*.25,z:-.35})
      }
      for(const a of [-.85,.85])r.pasang('kuningan',silinder(.054,3.48,8),{x:x+a})
    }
    for(let i=0;i<4;i++){
      r.pasang('kuningan',silinder(.24,.19),{x:i*.91-1.36,z:1.65})
    }
  })
  rak.position.set(0,2.4,11)
  const cair=[0,1,2,3].map(i=>{
    const g=kelompok(M,r=>r.pasang('polos',kotak(1.1,1,.75),{warna:i<2?'#39b4ec':'#45daa8'}),rak)
    g.position.set((i-1.5)*2.1+.21,.24,.038)
    return g
  })
  const suar=[0,1,2,3].map(i=>{
    const g=kelompok(M,r=>r.pasang('lampu',bola(.19)),rak)
    g.position.set(i*.91-1.36,.15,1.65)
    return g
  })
  const roda=kelompok(M,r=>{
    r.pasang('kuningan',cincin(1,.14),{rx:PI/2,z:-.14})
    for(let i=0;i<6;i++)r.pasang('cat',kotak(.16,1.03,.42),{rz:i*PI/3,warna:karang})
    r.pasang('tembaga',bola(.26),{y:-.2})
  },rak)
  roda.position.set(0,1.41,1.1)
  let keadaan
  return s=>{
    rak.visible=['motor','katup','tutup','renung','akhir'].includes(s.scene)
    if(!rak.visible)return false
    const motor=s.scene==='motor'
    roda.visible=motor
    if(motor&&s.aktif&&s.motor.at(-1)?.roda)roda.rotation.z=M.waktu*-3
    if(keadaan!==s.putaran.length){
      keadaan=s.putaran.length
      const {isi,hilir}=air(s.v,s.putaran)
      cair.forEach((g,i)=>g.scale.y=.01+isi[i]*.25)
      suar.forEach((g,i)=>g.visible=hilir[i]>=2)
    }
    if(motor)suar.forEach(g=>g.visible=!!(s.aktif&&s.motor.at(-1)?.debit))
    else if(!s.putaran.length)suar.forEach(g=>g.visible=false)
    return true
  }
}

// Uji rem di lintasan tiruan. Visualisasi menyelesaikan tiap lintasan
// dengan posisi akhir yang sama, meskipun beberapa bingkai dilewati.
function mejaRem(M,mobil){
  const alas=kelompok(M,r=>{
    r.pasang('cat',kotak(13,.45,4.6),{y:-.45,warna:teal})
    for(let i=0;i<=8;i++){
      r.pasang('marmer',balok(.06,.035,3.7),{x:i-4})
      r.pasang('kuningan',silinder(.05,i%2?.28:.55,8),{x:i-4,z:1.87})
    }
    r.pasang('cat',balok(.08,2,.08),{x:-4,z:-1.6})
    r.pasang('kain',balok(.57,.41,.05),{x:-3.7,y:1.55,z:-1.6,warna:teal})
  })
  const pasir=kelompok(M,r=>r.pasang('pasir',balok(12.89,.01,4.35)),alas)
  const dugaan=kelompok(M,r=>{
    r.pasang('kuningan',silinder(.058,1.88))
    r.pasang('kain',balok(.56,.4,.055),{x:.28,y:1.45,warna:emas})
  },alas)
  const garis=kelompok(M,r=>r.pasang('cat',balok(1,.045,.21),{warna:karang}),alas)
  const ruang=new Vector3(),q=new Vector3()
  let hasil,waktu
  return (s,pandang,lebar)=>{
    alas.visible=s.scene==='uji'
    if(!alas.visible)return false
    const h=s.uji.at(-1)
    if(h!==hasil){hasil=h;waktu=M.waktu}
    const m=s.melaju||!h?s.model:h,{perlambatan:a,jarak}=rem(m)
    const t=M.diam?m.laju/a:min(m.laju/a,M.waktu-(waktu||0))
    const d=s.melaju||!h?0:min(jarak,m.laju*t-a*t*t/2)
    alas.position.set(0,6,-1)
    alas.rotation.z=m.turun?-.12:0
    pasir.visible=!!m.pasir
    dugaan.position.set((m.duga||s.duga)-4,0,-1.55)
    garis.position.set(-4+d*.5,.045,1.24)
    garis.scale.x=max(.01,d)
    q.set(d-4,.054,0).applyQuaternion(alas.quaternion).add(alas.position)
    mobil.g.position.copy(q)
    mobil.g.rotation.set(0,-PI/2,m.turun?-.12:0,'ZXY')
    mobil.muatan.forEach((b,i)=>b.visible=i<m.peti)
    for(const w of mobil.roda)w.rotation.x=-3*(s.melaju?M.waktu*m.laju:d)
    pandang.copy(alas.position)
    pandang.y+=.85
    ruang.set(0,12,lebar<1?14:10)
    M.kamera.position.copy(ruang)
    return true
  }
}

export function dunia(canvas,k,hilang){
  // Mutu mengikuti perangkat seperti dunia Matematika. Kemudi bergerak terus, jadi batas atasnya sedang.
  const mutu=pilihMutu()==='hemat'?'hemat':'sedang'
  const query=new URLSearchParams(location.search)
  const uji=query.has('uji')&&query.get('mutu')==='kilat'
  const M=buatMesin(canvas,{mutu:uji?'kilat':mutu,diam:matchMedia('(prefers-reduced-motion: reduce)').matches,hilang})
  try{
    const malam=k===4
    M.aturLangit({zenit:malam?'#23195f':'#1664a3',tengah:malam?'#7756bd':'#5bc2eb',ufuk:malam?'#ffc98c':'#ffedc8',awan:.36,bintang:malam?1:.03,
      matahari:{putar:-42,angkat:38,warna:'#ffdebc',kuat:3.9},cahayaLangit:1.19,
      planet:[{putar:21,angkat:14,jari:36,jenis:'gas',warna:['#cd957e','#fae4bb','#966baa'],cincin:{dalam:1.2,luar:1.9,warna:'#edd5bd',miring:.38,guling:-.23},biji:k}],
      kabut:{jauh:.004,rendah:.01,surut:.2,mulai:15,warna:malam?'#b79bd6':'#a9dcec'}})
    M.aturAir({y:k===5?0:malam?-6:-1.22,petak:60,ombak:malam?.23:.7,dalam:malam?'#7d6ab8':'#086879',dangkal:malam?'#cebce1':'#46c4b9'})
    M.pasca.warna(malam?{angkat:[.004,-.002,.014],tengah:[1.04,1.01,1.03],terang:[1.07,1.01,.97],jenuh:1.2,kontras:1.07}:{angkat:[0,.001,.006],tengah:[1.05,1.03,1],terang:[1.07,1.03,.97],jenuh:1.22,kontras:1.07},{pajanan:1.08,vinyet:.16})
    kelompok(M,r=>{
      for(let j=0;j<29;j++){
        const a=j*2.4,d=36+11*(1+sin(j*4)),x=d*cos(a),z=d*sin(a),h=3+8*(1+cos(j*7))
        r.pasang('batuKarang',batu(5,{biji:j+1,rincian:1,pipih:h/6}),{x,y:-2,z,warna:malam?'#7565a0':j%2?'#6590a6':'#7ea6ac'})
        if(j%6===1)bangunan(r,k,x,z,1.1,j)
      }
    })
    const optik=malam?alatOptik(M):null
    const tim=Array.from({length:k===6?3:1},(_,i)=>kendaraan(M,i,k===5))
    const tokoh=k===5||k===4?buatLipat(M):buatKila(M,{cahaya:false})
    const tempat=new Group()
    tempat.add(tokoh.akar)
    if(k===5||k===6)tim[0].g.add(tempat)
    else M.adegan.add(tempat)
    if(k===5||k===4)tempat.rotation.y=PI/2
    if(k===5)tempat.scale.setScalar(.67)
    if(k===6){tempat.position.set(0,1.35,-.4);tempat.scale.setScalar(.63)}
    const bak=k===5?pembagi(M):null
    const ujiRem=k===6?mejaRem(M,tim[0]):null
    let rute,tipe,lihatAtas,jarak=0,kemudi=false
    const pandang=new Vector3()
    const ro=new ResizeObserver(()=>M.ukur())
    ro.observe(canvas)
    M.ukur()
    M.mulai()
    function ubah(s,gerak,yaw,tinggi,polos,atas){
      const j=s.jalan,jenis=j?.jenis||'mulai',fase=j?.fase||0,key=jenis+'-'+s.v+'-'+fase
      if(tipe!==key){
        if(rute){
          M.adegan.remove(rute.g)
          rute.g.traverse(b=>b.geometry?.dispose())
        }
        rute=jalan(M,k,jenis,s.v,fase)
        tipe=key
        M.adegan.updateMatrixWorld()
        M.air.petakan()
      }
      const p=j?.p||0,lajur=j?.lajur||0,akhir=s.scene==='renung'||s.scene==='akhir'||s.scene==='tutup'
      if(tokoh.polos!==polos)tokoh.aturPolos(polos)
      if(malam){
        tempat.visible=!!s.suar
        tempat.position.set(s.kapal?1:5,1.1,s.kapal?-19:-23)
      }
      const depan=k===6&&s.scene!=='uji'?(jenis==='jemput'&&s.cara===1?1:s.depan):0
      const parkir=akhir||['bantuan','rem','bersama','rute'].includes(s.scene)
      const siap=k===6&&['awal','peta'].includes(s.scene)
      for(let i=0;i<tim.length;i++){
        const {g,roda,muatan}=tim[i],ke=i===depan?0:i===2?2:1
        const konvoi=['tepi','luar','kembali','dok'].includes(jenis)
        g.visible=ke===0||konvoi||parkir||siap
        const selisih=parkir?0:ke*max(.15,min(.27,(s.sela||2)/20))
        const q=rute.rel(p-selisih,parkir?[-2,2,0][i]:ke?0:lajur)
        if(siap&&ke){q.x=ke===1?-2.28:2.28;q.z=9.3;q.ry=0}
        g.position.set(q.x,0,q.z)
        g.rotation.set(0,q.ry-(ke?0:j?.belok||0),0)
        for(const w of roda)w.rotation.x=-p*65
        muatan.forEach((b,n)=>b.visible=malam?!n&&!!s.panaskan&&!s.terima:n<(s.peti?.[i]||0))
      }
      const {x,z,ry}=rute.rel(p,lajur),opt=optik?.(s)
      pandang.set(x,.88,z)
      const lebar=M.kamera.aspect
      M.kamera.fov=lebar<1?64:54
      M.kamera.updateProjectionMatrix()
      if(bak?.(s)){
        M.kamera.position.set(0,7,lebar<1?22:20)
        pandang.set(0,4.1,11)
      }else if(ujiRem?.(s,pandang,lebar)){
        // Kamera menghadap samping lintasan uji.
      }else if(opt){
        M.kamera.position.set(0,lebar<1?12:8.3,-14)
        pandang.set(0,.4,-18)
        if(s.v===2)M.kamera.position.set(9,3,-18)
      }else if(atas||parkir){
        M.kamera.position.set(x+sin(ry-.45)*5,akhir?8:12,z+cos(ry-.45)*5)

      }else{
        const a=ry+yaw
        jarak=lebar<1?5.55:6.15
        M.kamera.position.set(x+sin(a)*jarak,3.6+tinggi,z+cos(a)*jarak)
        pandang.x-=sin(a)*2.33
        pandang.z-=cos(a)*2.33
      }
      M.langit.sorot(pandang,13)
      M.kamera.lookAt(pandang)
      if(gerak||kemudi!==gerak||atas!==lihatAtas)M.bangun(.6)
      kemudi=gerak
      lihatAtas=atas
    }
    return {ubah,bangun:()=>M.bangun(),jeda:()=>M.berhenti(),lanjut:()=>M.mulai(),tutup:()=>{ro.disconnect();M.bongkar()}}
  }catch(e){M.bongkar();throw e}
}
