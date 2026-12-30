// Dua kegiatan Bahasa di halaman yang sama dengan bonus. Kereta Kata (K) menyusun gerbong, Dengar dan Taruh (D) mengikuti perintah.
import {Box3,Vector3} from '../petualangan/mesin/tiga.mjs'
import {bola,bubut,kotak,tabung} from '../petualangan/mesin/bentuk.mjs'
import {buatBendaBahasa} from '../bonus/mainan.mjs'
import {acak,aman,titikJejak} from '../bonus/game/alat.mjs'
import {bahasa,barisBahasa,kunciKata,perSet} from './bahasa-isi.mjs'

const {PI,max,min,hypot}=Math
const warnaGerbong=['#e2553d','#3f83cf','#f3b83a','#58ab62','#8d66cf','#ef8b3b']
const babakAwal=(ctx,n)=>Number.isInteger(ctx.state.babak)&&ctx.state.babak>0&&ctx.state.babak<n?ctx.state.babak:0
/** Satu sesi memakai satu set. Selesai satu set, "Main lagi" membuka set berikutnya. */
function sesi(ctx){
  const {en,latar,babak}=bahasa[ctx.id],set=ctx.state.set===1?1:0,awal=set*perSet
  return {latar,babak:babak.slice(awal,awal+perSet),baris:ke=>barisBahasa[ctx.id+(awal+ke+1)],pandu:k=>barisBahasa[(en?'en-':'')+k],
    simpan:ke=>ctx.save({babak:ke,set}),tamat(){const s={babak:0,set:1-set};ctx.save(s);ctx.finish(s)}}
}
/** 'apel:hijau*2' menjadi dua apel. */
const uraiBenda=s=>{const [kode,n]=s.split('*');return Array.from({length:+n||1},()=>kode)}

export function mount(alat,L,ctx){return ctx.id[3]==='K'?kereta(alat,L,ctx):taruh(alat,L,ctx)}

/** Bilah bawah yang sama untuk keduanya: jejak babak, arti, petunjuk dan tombol lanjut. */
function bilah(alat,L,{jumlah,petunjuk,lanjut}){
  const {signal,ikon}=alat
  L.bawah.addEventListener('click',e=>{
    if(e.target.closest('[data-petunjuk]'))petunjuk()
    if(e.target.closest('[data-lanjut]'))lanjut?.()
  },{signal})
  return ({ke,arti='',tombol=''})=>{
    L.bawah.innerHTML=titikJejak(jumlah,ke)+(arti?`<p class="bh-arti">${alat.escapeText(arti)}</p>`:'')+
      `<div class="bn-pilihan bh-satu">${tombol?`<button data-lanjut class="bh-lanjut">${ikon('main',24)} ${tombol}</button>`:`<button data-petunjuk>${ikon('lampu',24)} Petunjuk</button>`}</div>`
  }
}

async function kereta(alat,L,ctx){
  const {bunyi,sound,signal}=alat,{id}=ctx,S=sesi(ctx),{babak,pandu}=S,suku=+id[1]<2
  const tegak=innerHeight>innerWidth*1.05,W=tegak?4.3:6.8,kiri=-W/2+.08
  const D=await alat.dunia(L,{suasana:id[1]%2?'sore':'pagi',angkat:tegak?30:25,longgar:1.01,aman:aman(118,bahasa[id].en?132:112),
    titik:[[-W/2,0,2.9],[W/2,0,2.9],[-W/2,1.25,-1],[W/2,1.25,-1]]})
  if(!D)return
  const {M}=D,relZ=.35,relY=.07
  D.tokoh.kila.akar.position.set(-W*.38,0,-.95);D.tokoh.tera.akar.position.set(-W*.12,0,-1.1)
  D.rakit(r=>{
    for(let i=0;i<40;i++)r.pasang('kayuTua',kotak(.1,.03,.52,{r:.01}),{x:-5.5+i*.28})
    for(const s of [-1,1])r.pasang('besi',kotak(11.2,.045,.045,{r:.008}),{y:.03,z:s*.17})
  },{z:relZ})
  // Peron: benda yang menunggu dijemput, cukup tinggi supaya terlihat di balik kereta.
  const PERON=.46,px=W*.2,pr=tegak?.72:1
  D.rakit(r=>{r.pasang('batu',tabung(.92,.86,.1,{sisi:36})).pasang('kayu',tabung(.8,.84,.3,{sisi:36}),{y:.08}).pasang('mainan',tabung(.88,.88,.08,{sisi:36}),{y:PERON-.08,warna:'#fff1d0'})},{x:px,z:-.98,s:pr})
  const roda=(r,x,j=.1)=>{for(const z of [-.2,.2])r.pasang('mainan',tabung(j,j,.06,{sisi:16}).rotateX(PI/2),{x,y:j,z:z-.03,warna:'#2c3a4d'}).pasang('kuningan',tabung(.03,.03,.075,{sisi:8}).rotateX(PI/2),{x,y:j,z:z-.037})}
  const lok=D.rakit(r=>{
    roda(r,-.28,.12);roda(r,.02,.12);roda(r,.3,.12)
    r.pasang('polos',kotak(.88,.1,.42,{r:.03}),{y:.16,warna:'#2c3a4d'}).pasang('mainan',tabung(.2,.2,.52,{sisi:22}).rotateZ(PI/2),{x:.12,y:.46,warna:'#2b9a9b'})
      .pasang('mainan',kotak(.34,.52,.46,{r:.05}),{x:.24,y:.24,warna:'#2b9a9b'}).pasang('mainan',kotak(.44,.07,.56,{r:.03}),{x:.24,y:.75,warna:'#e2553d'})
      .pasang('lampu',kotak(.18,.16,.48,{r:.02}),{x:.24,y:.52,bahan:{terang:.55}}).pasang('kuningan',tabung(.21,.21,.04,{sisi:22}).rotateZ(PI/2),{x:-.36,y:.46})
      .pasang('mainan',bubut([[.05,0],[.06,.16],[.11,.26],[.09,.27],[.04,.17],[0,.17]],{sisi:16}),{x:-.2,y:.62,warna:'#e2553d'}).pasang('kuningan',bola(.06,{sisi:12}),{x:-.0,y:.66}).pasang('lampu',bola(.055,{sisi:10}),{x:-.42,y:.46,bahan:{terang:1.6}})
      .pasang('mainan',kotak(.1,.12,.44,{r:.03}),{x:-.46,y:.08,warna:'#e2553d'})
  },{y:relY,z:relZ,s:tegak?.82:1})
  const bayang=D.rakit(r=>r.pasang('kaca',kotak(1,.42,.4,{r:.06}),{y:.12,warna:'#fff7d8',bahan:{kaca:[.16,.5]}}),{y:relY,z:relZ})
  const LOK=tegak?.8:1,SELA=tegak?.05:.09,TEPI=tegak?.12:.2
  let ke=babakAwal(ctx,babak.length),rel=[],semua=[],tumpang=[],kunci=true,salah=0,bantu=0,ajak=true
  const cincin=[]
  const padam=()=>{while(cincin.length)cincin.pop()()}
  const lukis=bilah(alat,L,{jumlah:babak.length,petunjuk,lanjut:berangkat})

  function gerbong(teks,i,f){
    const h=D.M.angka.tulisan(teks,{tinggi:f,warna:'#12344a'}),l=max(.44,h.scale.x+TEPI),T=max(.46,h.scale.y+.08),g=D.rakit(r=>{
      roda(r,-l/2+.17,.09);roda(r,l/2-.17,.09)
      r.pasang('polos',kotak(l-.04,.07,.36,{r:.02}),{y:.12,warna:'#2c3a4d'}).pasang('mainan',kotak(l,T,.4,{r:.06}),{y:.17,warna:warnaGerbong[i%6]}).pasang('mainan',kotak(l-.06,T-.1,.03,{r:.04}),{y:.22,z:.2,warna:'#fffaf0',bahan:{pancar:'#fff3dc',terang:.3}})
        .pasang('kuningan',kotak(.12,.03,.05,{r:.01}),{x:-l/2-.03,y:.16})
    })
    h.position.set(0,.17+T/2,.24);g.add(h)
    return Object.assign(g.userData,{teks,l,t:T}),g
  }
  const tataRel=(langsung)=>{
    const T=LOK+semua.reduce((n,g)=>n+g.userData.l+SELA,0)
    let x=max(kiri,-T/2)
    const geser=(g,X)=>{const p=[X,relY,relZ];g.userData.tempat=X;if(langsung)g.position.set(...p);else if(hypot(g.position.x-X,g.position.z-relZ)>.01)D.ke(g,p,.32,{tinggi:g.position.z-relZ>.3?.3:0})}
    geser(lok,x+LOK/2);x+=LOK
    for(const g of rel){geser(g,x+g.userData.l/2+SELA*.7);ukuran(g,1);x+=g.userData.l+SELA}
    const sisa=semua.length-rel.length
    bayang.visible=sisa>0&&!kunci
    if(sisa){const l=semua.filter(g=>!rel.includes(g)).reduce((n,g)=>n+g.userData.l,0)/sisa;bayang.scale.x=l;bayang.position.x=x+l/2+SELA*.7}
  }
  // Di rumput gerbongnya lebih besar supaya tulisannya mudah dibaca, lalu mengecil saat masuk rangkaian.
  const ukuran=(g,s,detik=.3)=>{const a=g.scale.x;if(Math.abs(a-s)>.01)M.gerak.dari(detik,k=>g.scale.setScalar(a+(s-a)*k),{atas:g,saat:'ukuran'})}
  const pulang=g=>ukuran(g,g.userData.lega)||D.ke(g,g.userData.rumah,.45,{tinggi:.35})
  const suara=g=>sound.dialogue(L.q('.bn-ulang'),barisBahasa[kunciKata(id,g.userData.teks)],false)
  function sambung(g,x=Infinity){
    padam()
    rel=rel.filter(a=>a!==g)
    // Bandingkan dengan tempat tujuannya: gerbong sebelumnya bisa saja masih bergerak ke sana.
    let i=rel.findIndex(a=>x<a.userData.tempat);if(i<0)i=rel.length
    rel.splice(i,0,g);bunyi.main('gandeng');tataRel()
    if(rel.length===semua.length)setTimeout(periksa,750)
  }
  function lepaskan(g){if(rel.includes(g)){rel=rel.filter(a=>a!==g);tataRel()}pulang(g)}
  function pasang(){
    const [kata,benda,arti]=babak[ke]
    for(const g of [...semua,...tumpang])D.hapus(g)
    rel=[];salah=0;bantu=0;kunci=false;padam()
    // Ukuran huruf mengikuti ruang: semua gerbong harus muat di satu layar.
    const baca=kata.map(t=>tegak&&kata.length>3?t.replace(' ','\n'):t),lebar=baca.map(t=>{const h=M.angka.tulisan(t,{tinggi:1}),l=h.scale.x;h.material.dispose();return l}),n=kata.length
    const f=min(suku?.36:.3,(W-.16-LOK-n*(SELA+TEPI))/lebar.reduce((a,b)=>a+b,0))
    let urut=acak(n,ke*7+id.charCodeAt(1));if(urut.every((v,i)=>v===i))urut=urut.reverse()
    semua=kata.map((t,i)=>gerbong(baca[i],i+ke,f));semua.forEach((g,i)=>{g.userData.teks=kata[i]})
    const lega=min(tegak&&n>3?1.3:1.6,max(1,.27/f))
    // Halaman rumput: gerbong berbaris acak, pindah baris bila penuh.
    const baris=[[]];let isi=0
    for(const i of urut){const l=semua[i].userData.l*lega+.14;if(isi+l>W-.2&&baris.at(-1).length){baris.push([]);isi=0}baris.at(-1).push(i);isi+=l}
    baris.forEach((b,k)=>{
      let x=-b.reduce((a,i)=>a+semua[i].userData.l*lega+.14,0)/2
      for(const i of b){
        const g=semua[i],l=g.userData.l*lega;g.userData.lega=g.userData.besar=lega;g.userData.rumah=[x+l/2+.07,0,1.98+(lega-1)*.8+k*1.14*lega];x+=l+.14
        g.position.set(...g.userData.rumah);D.muncul(g,{tunda:.06*i})
        D.atur(g,{jangkau:46,jika:()=>!kunci||g.userData.boleh,
          ketuk(){if(g.userData.boleh)return bacakan();suara(g);if(rel.includes(g))M.gerak.dari(.4,(_,t)=>{g.position.y=relY+.16*Math.sin(t*PI)},{atas:g});else sambung(g)},
          tarik:{angkat:.22,batas:p=>{p.x=max(-W/2,min(W/2,p.x));p.z=max(.1,min(3.9,p.z));return p},mulai(){if(kunci)return;sound.play('take')},
            lepas(p){if(kunci)return tataRel();if(p.z<1.15){suara(g);sambung(g,p.x)}else lepaskan(g)}}})
      }
    })
    const kode=uraiBenda(benda)
    tumpang=kode.map((k,i)=>{const g=buatBendaBahasa(M,k,(kode.length>1?.8:1.05)*(tegak?.85:1));D.tambah(g,[(i-(kode.length-1)/2)*(tegak?.44:.56)+px,PERON*pr,-.98],{ketuk:()=>{g.userData.aksi?.();bunyi.main('plup',{kuat:.4})}});D.muncul(g,{tunda:.3+i*.1});return g})
    tataRel(true);lukis({ke,arti});S.simpan(ke)
    const x=lok.position.x;lok.position.x=W/2+1.4;D.ke(lok,[x,relY,relZ],1.1,{ease:'keluar'})
    M.bangun(3)
  }
  const betul=()=>{let i=0;while(i<rel.length&&rel[i].userData.teks===babak[ke][0][i])i++;return i}
  async function periksa(){
    if(kunci||rel.length<semua.length)return
    const n=betul()
    if(n===semua.length)return berhasil()
    salah++
    const lepas=rel.slice(n);rel=rel.slice(0,n)
    kunci=true
    await Promise.all(lepas.map(g=>M.gerak.dari(.45,(_,t)=>{g.position.x+=.018*Math.sin(t*26)*(1-t)},{atas:g})))
    if(signal.aborted)return
    kunci=false;lepas.forEach(pulang);tataRel()
    L.ucap(pandu('BK-1'),{simpan:false})
    if(salah>1)tunjuk()
  }
  const tunjuk=()=>{
    const g=semua.find(g=>!rel.includes(g)&&g.userData.teks===babak[ke][0][rel.length])
    if(!g)return
    padam();const [x,,z]=g.userData.rumah;cincin.push(D.pendar(x,.03,z,max(.6,g.userData.l*g.userData.lega*.7),{pola:'cincin',warna:'#ffe08a',kuat:1.2}))
    M.gerak.dari(1.2,(_,t)=>{g.position.y=.16*Math.abs(Math.sin(t*PI*3))*(1-t)},{ease:'rata',atas:g})
  }
  function petunjuk(){
    if(kunci)return
    const n=betul();for(const g of rel.slice(n)){rel=rel.filter(a=>a!==g);pulang(g)}
    tataRel();tunjuk()
    // Petunjuk kedua memperdengarkan kalimat utuh.
    if(++bantu>1)L.ucap(S.baris(ke),{simpan:false,manual:true})
  }
  let baca=0
  async function bacakan(){
    const kini=++baca,hop=(g,d)=>M.gerak.dari(.36,(_,t)=>{g.position.y=relY+.17*Math.sin(t*PI)},{ease:'rata',tunda:d,atas:g})
    if(suku)for(const g of rel){hop(g,0);await suara(g);await L.tidur(120);if(kini!==baca||signal.aborted)return}
    else rel.forEach((g,i)=>hop(g,.25+i*.42))
    await L.ucap(S.baris(ke))
  }
  async function berhasil(){
    kunci=true;bayang.visible=false;padam();sound.play('right')
    for(const g of rel)g.userData.boleh=true
    const nomor=ke
    await L.tidur(350)
    const atas=rel[Math.floor(rel.length/2)]
    tumpang.forEach((g,i)=>D.ke(g,[atas.position.x+(i-(tumpang.length-1)/2)*.5,relY+.17+max(...rel.map(g=>g.userData.t)),relZ],.7,{tinggi:.7}))
    M.percik(new Vector3(atas.position.x,1,.4),{jumlah:18,sebar:2,naik:2.4});D.senang('kila');D.senang('tera')
    lukis({ke:ke+1,arti:babak[ke][2],tombol:'Berangkat!'})
    await bacakan()
    if(ajak&&nomor===ke&&kunci&&!signal.aborted){ajak=false;L.ucap(pandu('BK-3'),{simpan:false})}
  }
  async function berangkat(){
    if(!semua[0]?.userData.boleh)return
    baca++
    for(const g of semua)g.userData.boleh=false
    lukis({ke:ke+1});L.bawah.querySelector('button').disabled=true
    bunyi.main('kereta');L.ucap(pandu('BK-2'),{simpan:false})
    const ikut=[lok,...rel,...tumpang],x0=ikut.map(g=>g.position.x)
    let asap=0
    await M.gerak.dari(2.3,(k,t)=>{
      ikut.forEach((g,i)=>{g.position.x=x0[i]-(W+2.6)*k})
      if(t>asap){asap+=.12;M.percik(new Vector3(lok.position.x-.2,1,relZ),{jumlah:3,jenis:'debu',warna:'#ffffff',sebar:.25,naik:.9,umur:.9,ukuran:.5})}
    },{ease:'masuk',atas:lok})
    if(signal.aborted)return
    if(++ke<babak.length)return pasang()
    D.rayakan();sound.play('win')
    await L.tidur(1300)
    S.tamat()
  }
  if(L.kanvas.bonus)L.kanvas.bonus.game={get babak(){return ke},buka(n){ke=n;pasang()},ukur:()=>semua.map(g=>{const b=new Box3().setFromObject(g),u=[b.min,b.max].map(p=>D.diLayar(new Vector3(p.x,p.y,b.max.z)));return [g.userData.teks,u[0][0],u[1][0],u[0][1],u[1][1]]}),get rel(){return rel.map(g=>g.userData.teks)},
    jawab(){if(semua[0]?.userData.boleh){berangkat();return 'berangkat'}const g=semua.find(g=>!rel.includes(g)&&g.userData.teks===babak[ke][0][rel.length]);if(!kunci&&g)sambung(g);return !!g},
    salah(){for(const g of [...semua].reverse())if(!rel.includes(g)&&!kunci)sambung(g)},
    letak:()=>semua.map(g=>[g.userData.teks,...D.diLayar(D.pusat(g))]),lok:()=>D.diLayar(D.pusat(bayang))}
  pasang();await D.mulai()
  if(signal.aborted)return
  bunyi.siapkan('gandeng','kereta','plup')
  L.ucap(barisBahasa[id.slice(0,2)+'-1'])
}

async function taruh(alat,L,ctx){
  const {bunyi,sound,signal}=alat,{id}=ctx,S=sesi(ctx),{babak,latar,pandu}=S
  const tegak=innerHeight>innerWidth*1.05,W=tegak?4.2:6.4,tiga=latar.length>1
  const D=await alat.dunia(L,{suasana:id[1]%2?'pagi':'sore',angkat:tegak?27:22,longgar:1.02,aman:aman(136,bahasa[id].en?132:112),
    titik:[[-W/2,0,2.5],[W/2,0,2.5],[-W/2,1.7,-1],[W/2,1.7,-1]]})
  if(!D)return
  const {M}=D,perabot={},zona={}
  const letak=tegak?{keranjang:[0,-.05,1.15],meja:[-1.2,-.4,.92],kotak:[.12,.85,.86],pohon:[1.25,-.6,1.2]}:{keranjang:[0,0,1.2],meja:[-1.85,-.25,1],kotak:[.1,.7,.95],pohon:[1.95,-.45,1.35]}
  for(const n of latar){
    const [x,z,s]=letak[n],g=perabot[n]=D.mainan(n,{warna:{kotak:'biru',meja:'kuning'}[n]||0,besar:s})
    D.tambah(g,[x,0,z],{jika:()=>true,ketuk(){g.userData.aksi?.();bunyi.main('taruh',{kuat:.35})}})
    const k=new Box3().setFromObject(g),l=(k.max.x-k.min.x)/2,d=(k.max.z-k.min.z)/2,atas=k.max.y
    // Tiap zona: titik sasaran jari, letak akhir benda.
    if(n==='keranjang')zona.keranjang=[[[x,.55*s,z],[x,.12*s,z]]]
    if(n==='meja')Object.assign(zona,{'meja-atas':[[[x,atas+.15,z],[x,atas,z+.1]]],'meja-bawah':[[[x,.25,z+.3],[x,0,z+.12]]],'meja-samping':[1,-1].map(p=>[[x+p*(l+.35),.2,z+.45],[x+p*(l+.35),0,z+.45]])})
    if(n==='kotak')Object.assign(zona,{'kotak-dalam':[[[x,.42*s,z],[x,.05*s,z]]],'kotak-samping':[1,-1].map(p=>[[x+p*(l+.4),.2,z+.1],[x+p*(l+.4),0,z+.1]])},id==='B6-D'?{}:{'kotak-belakang':[[[x,.55,z-d-.35],[x,0,z-d-.38]]]})
    if(n==='pohon')Object.assign(zona,{'pohon-bawah':[[[x,.3,z+.45],[x+.12,0,z+.5]]],'pohon-samping':[-1,1].map(p=>[[x+p*(l+.3),.25,z+.3],[x+p*(l+.3),0,z+.3]])})
  }
  if(id==='B6-D'){const x=(letak.meja[0]+letak.pohon[0])/2;zona.antara=[[[x,.3,-.45],[x,0,-.45]]]}
  D.tokoh.kila.akar.position.set(tiga?-.42:-1.5,0,-1.35);D.tokoh.tera.akar.position.set(tiga?.5:1.5,0,-1.35)
  let ke=babakAwal(ctx,babak.length),benda=[],sisa=[],kunci=true,salah=0,bantu=0,ada=null
  const lingkar=[]
  const padam=()=>{while(lingkar.length)lingkar.pop()();ada=null}
  const sorot=([x,y,z],r=.52)=>lingkar.push(D.pendar(x,y+.035,z,r,{pola:'cincin',warna:'#ffe08a',kuat:1.25}))
  const lukis=bilah(alat,L,{jumlah:babak.length,petunjuk})
  const perintah=()=>S.baris(ke)
  /** Sasaran terdekat dari letak benda di layar. Yang diminta menang bila jaraknya hampir sama. */
  function terdekat(p,minta){
    const [x,y]=D.diLayar(p),[ax]=D.diLayar(new Vector3(0,0,.5)),[bx]=D.diLayar(new Vector3(1,0,.5)),jauh=max(46,(bx-ax)*.8),c=[]
    for(const [nama,titik] of Object.entries(zona))for(const [sasar,akhir] of titik){const [u,v]=D.diLayar(new Vector3(...sasar)),d=hypot(u-x,v-y);if(d<jauh)c.push({nama,akhir,d})}
    c.sort((a,b)=>a.d-b.d)
    return c.find(z=>z.nama===minta&&z.d<c[0].d*1.7+12)||c[0]||null
  }
  const minta=()=>sisa[0]?.[1]
  function pasang(){
    const [,kode,target]=babak[ke]
    for(const g of benda)D.hapus(g)
    padam();salah=0;bantu=0;kunci=false;sisa=[...target]
    benda=kode.map((k,i)=>{
      const g=buatBendaBahasa(M,k,1),n=kode.length,rumah=[(i-(n-1)/2)*(tegak?1.22:1.4),0,2.05]
      g.userData.rumah=rumah;g.userData.indeks=i;D.tambah(g,rumah);D.muncul(g,{tunda:.15*i})
      const tengah=()=>new Vector3(0,.25,0).add(g.position)
      D.atur(g,{jangkau:50,jika:()=>!kunci,ketuk(){g.userData.aksi?.();bunyi.main('plup',{kuat:.45})},
        tarik:{bidang:'layar',polos:true,mulai(){sound.play('take');padam()},
          gerak(p){p.y=max(0,p.y);g.position.copy(p);const z=terdekat(tengah(),minta());if(z?.akhir!==ada?.akhir){padam();if(z)sorot(z.akhir);ada=z}},
          lepas(p){const z=terdekat(tengah(),minta());padam();if(z&&!kunci)nilai(g,z);else D.ke(g,rumah,.4,{tinggi:.1})}}})
      return g
    })
    lukis({ke});S.simpan(ke);M.bangun(3)
  }
  async function nilai(g,z){
    const i=g.userData.indeks,sama=sisa.every(s=>s[1]===sisa[0][1]),cocok=sisa.findIndex(([b,n],k)=>b===i&&n===z.nama&&(sama||k===0))
    if(cocok<0){
      salah++
      const kode=sisa.some(([b,n],k)=>k>0&&b===i&&n===z.nama)?'BD-4':sisa.some(([b])=>b===i)?'BD-3':'BD-1'
      bunyi.main('taruh',{kuat:.4});kunci=true
      await D.ke(g,z.akhir,.25)
      await L.tidur(260)
      D.ke(g,g.userData.rumah,.55,{tinggi:.5});kunci=false
      if(await L.ucap(pandu(kode),{simpan:false})&&!signal.aborted)L.ucap(perintah())
      if(salah>1)tunjuk()
      return
    }
    sisa.splice(cocok,1);D.atur(g,null)
    const isi=benda.filter(b=>b.userData.taruh===z.nama).length;g.userData.taruh=z.nama
    const [x,y,zz]=z.akhir
    kunci=!sisa.length
    await D.ke(g,[x+(isi?.3:babak[ke][2].filter(t=>t[1]===z.nama).length>1?-.22:0),y,zz],.3,{ease:'pantul'})
    bunyi.main('taruh');M.percik(new Vector3(x,y+.4,zz+.2),{jumlah:14,sebar:1.6,naik:2})
    if(signal.aborted)return
    if(sisa.length){await L.ucap(pandu('BD-5'),{simpan:false});return}
    sound.play('right');D.senang('kila');D.senang('tera');lukis({ke:ke+1,arti:babak[ke][3]});L.bawah.querySelector('button').disabled=true
    const awal=performance.now();await L.ucap(pandu('BD-2'),{simpan:false})
    await L.tidur(max(300,1500-(performance.now()-awal)))
    if(signal.aborted)return
    if(++ke<babak.length){await Promise.all(benda.map(b=>D.pergi(b)));if(signal.aborted)return;pasang();L.ucap(perintah());return}
    D.rayakan();sound.play('win')
    await L.tidur(1300)
    S.tamat()
  }
  function tunjuk(){
    if(!sisa.length)return
    padam();const g=benda[sisa[0][0]],[x,y,z]=g.userData.rumah;sorot([x,y,z],.6)
    M.gerak.dari(1.2,(_,t)=>{g.position.y=.2*Math.abs(Math.sin(t*PI*3))*(1-t)},{ease:'rata',atas:g})
    if(bantu>1||salah>2)sorot(zona[sisa[0][1]][0][1],.6)
  }
  function petunjuk(){
    if(kunci)return
    bantu++
    // Petunjuk pertama: dengar lagi, dan arti kalimatnya untuk bahasa Inggris. Berikutnya menunjuk benda, lalu tempatnya.
    if(babak[ke][3])lukis({ke,arti:babak[ke][3]})
    if(bantu>1||!babak[ke][3])tunjuk()
    L.ucap(perintah(),{manual:true})
  }
  if(L.kanvas.bonus)L.kanvas.bonus.game={get babak(){return ke},buka(n){ke=n;pasang()},ukur:()=>benda.map(g=>{const b=new Box3().setFromObject(g),u=[b.min,b.max].map(p=>D.diLayar(new Vector3(p.x,p.y,b.max.z)));return [g.userData.id,u[0][0],u[1][0],u[0][1]]}),get sisa(){return sisa},
    jawab(){if(kunci||!sisa.length)return false;const [i,n]=sisa[0];nilai(benda[i],{nama:n,akhir:zona[n][0][1]});return true},
    salah(){if(!kunci)nilai(benda[sisa[0][0]],{nama:'lain',akhir:Object.values(zona).at(-1)[0][1]})},
    letak:()=>benda.map(g=>[g.userData.id,...D.diLayar(D.pusat(g))]),tuju:n=>D.diLayar(new Vector3(...zona[n][0][0]))}
  pasang();await D.mulai()
  if(signal.aborted)return
  bunyi.siapkan('taruh','plup')
  if(await L.ucap(barisBahasa[id.slice(0,2)+'-2'])&&!signal.aborted)L.ucap(perintah())
}
