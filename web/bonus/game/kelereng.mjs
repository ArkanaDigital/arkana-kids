// Luncur Kelereng: atur papan miring supaya kelereng sampai ke lonceng. Geraknya dihitung sungguhan di bidang tegak.
import {bintang,bola,bubut,cincin,kotak,lengkungProfil,tabung} from '../../petualangan/mesin/bentuk.mjs'
import {aman,titikJejak} from './alat.mjs'
import {gelanggang,langkahKelereng,putarBerikut,susunan} from './kelereng-isi.mjs'

const warnaPapan=['#e2553d','#3f83cf','#f3b83a','#58ab62','#8d66cf']
export async function mainBonus(alat,L){
  const {bunyi,sound,signal,ikon}=alat
  const D=await alat.dunia(L,{suasana:'pagi',angkat:4,titik:[[-2.15,-.05,.2],[2.15,-.05,.2],[-2.15,4.15,.2],[2.15,4.15,.2]],aman:aman(118,104)})
  if(!D)return
  const {M}=D,{l,t,r}=gelanggang
  D.kunciKamera=true
  for(const [n,x] of [['kila',-2.75],['tera',2.75]])D.tokoh[n].akar.position.set(x,0,.35)
  // Papan pajang dengan bingkai, corong di atas dan alas penampung.
  D.rakit(q=>{
    q.pasang('mainan',kotak(l*2+.3,t+.35,.08,{r:.05}),{y:-.05,z:-.24,warna:'#ffe9c4'})
    for(const s of [-1,1])q.pasang('kayu',kotak(.14,t+.4,.42,{r:.04}),{x:s*(l+.09),y:-.05,z:-.02})
    q.pasang('kayu',kotak(l*2+.32,.16,.5,{r:.05}),{y:-.06,z:-.02}).pasang('kayu',kotak(l*2+.32,.12,.42,{r:.04}),{y:t+.28,z:-.02})
  })
  const lonceng=D.rakit(q=>{q.pasang('mainan',bubut(lengkungProfil([[.2,.01],[.25,0],[.17,.08],[.15,.2],[.1,.33],[.02,.34]],12),{sisi:24}),{warna:'#f2b021'}).pasang('kuningan',cincin(.05,.016,{sisi:14,ruas:6}).rotateX(Math.PI/2),{y:.39}).pasang('kuningan',bola(.05,{sisi:10}),{y:-.01})},{z:-.02,s:1.35})
  const corong=D.rakit(q=>q.pasang('mainan',bubut([[.12,0],[.13,.1],[.26,.26],[.28,.26],[.15,.08],[.14,0]],{sisi:22}),{warna:'#2b9a9b'}),{y:t-.02,z:0})
  const bolaK=D.rakit(q=>{q.pasang('kaca',bola(r,{sisi:22}),{warna:'#3fa0ff',bahan:{kaca:[.75,.98],kasar:.03}}).pasang('mainan',bintang(r*.62,.03,{n:5,dalam:r*.26,r:.005}),{warna:'#ffca54',z:-.015})})
  let S=null,papan=[],ke=0,jalan=false,sibuk=false,bebas=false,bunyiPutar=null,macet=0
  const gambar=p=>{p.g.position.set(p.x,p.y,0);p.g.rotation.z=p.a}
  function pasang(n){
    for(const p of papan)D.hapus(p.g)
    ke=n;bebas=n>=susunan.length
    const s=bebas?{corong:-1.2,lonceng:[1.25,.5],papan:[[-.9,3,-.35,1.4],[.6,2.2,.35,1.4],[-.6,1.5,-.35,1.4],[.4,.8,0,1.2]]}:susunan[n]
    S={...s};papan=s.papan.map(([x,y,a,p],i)=>{
      const g=D.rakit(q=>{q.pasang('mainan',kotak(p,.13,.34,{r:.05,ruas:2}),{y:-.065,warna:warnaPapan[(i+n)%5]});for(const e of [-1,1])q.pasang('kuningan',tabung(.035,.035,.03,{sisi:10}).rotateX(Math.PI/2),{x:e*(p/2-.12),z:.17});q.pasang('polos',cincin(.05,.012,{sisi:14,ruas:5}).rotateX(Math.PI/2),{z:.18,warna:'#ffffff'})})
      const o={g,x,y,a,p}
      D.atur(g,{jangkau:44,jika:()=>!jalan,ketuk(){o.a=putarBerikut(o.a);const a0=g.rotation.z;M.gerak.dari(.28,k=>{g.rotation.z=a0+(o.a-a0)*k},{ease:'lenting',atas:g});bunyi.main('taruh',{kuat:.6})},
        tarik:{bidang:'layar',polos:true,mulai(){sound.play('take')},gerak(q){o.x=Math.max(-l+.25,Math.min(l-.25,q.x));o.y=Math.max(.5,Math.min(t-.55,q.y));gambar(o)},lepas(){sound.play('place')}}})
      gambar(o);return o
    })
    lonceng.position.set(S.lonceng[0],S.lonceng[1]-.2,-.02);corong.position.x=S.corong
    taruhBola();tombol()
  }
  function taruhBola(){jalan=sibuk=false;macet=0;S.b={x:S.corong,y:t+.12,vx:0,vy:0};bolaK.position.set(S.b.x,S.b.y+.05,0);bolaK.scale.setScalar(1);bolaK.visible=true}
  const tombol=()=>{
    L.bawah.innerHTML=(bebas?'':titikJejak(susunan.length,ke))+`<div class="bn-pilihan"><button data-lepas ${jalan?'disabled':''}>${ikon('main',26)} Lepaskan</button>${bebas?`<button data-usai>${ikon('bintang',26)} Selesai</button>`:''}</div>`
  }
  function lepaskan(){if(jalan||sibuk)return;jalan=true;tombol();bunyi.main('kelereng',{kuat:.35});M.bangun(8)}
  L.bawah.addEventListener('click',e=>{
    if(e.target.closest('[data-lepas]'))lepaskan()
    if(e.target.closest('[data-usai]'))selesai()
  },{signal})
  const lepas=M.tiap(dt=>{
    if(!jalan)return
    const h=langkahKelereng(S.b,papan,S.lonceng,Math.min(.05,dt))
    bolaK.position.set(S.b.x,S.b.y,0);bolaK.rotation.z-=S.b.vx*dt/r
    if(h.bentur>1.2)bunyi.main('taruh',{kuat:Math.min(.4,h.bentur*.09),laju:1.6})
    macet=Math.hypot(S.b.vx,S.b.vy)<.05?macet+dt:0
    if(h.kena)kena()
    else if(S.b.y<r+.02||macet>.8)meleset()
  })
  async function kena(){
    jalan=false;sibuk=true
    bunyi.main('bel');M.percik(lonceng.position.clone().setZ(.3),{jumlah:22,sebar:2,naik:2.6})
    M.gerak.dari(1.3,(k,t)=>{lonceng.rotation.z=.5*Math.sin(t*22)*(1-t)},{ease:'rata',atas:lonceng})
    D.senang('kila');D.senang('tera');D.pergi(bolaK)
    if(bebas){L.kata('kel-3',{simpan:false});await L.tidur(1600);if(!signal.aborted){taruhBola();tombol()}return}
    await Promise.all([L.kata('kel-3'),L.tidur(1500)])
    if(signal.aborted)return
    if(ke===1)await L.kata('kel-6')
    if(signal.aborted)return
    pasang(ke+1)
    if(bebas)L.kata('kel-5')
  }
  async function meleset(){
    jalan=false;bunyi.main('kelereng',{kuat:.25,laju:.8})
    L.kata('kel-4');await D.pergi(bolaK,{detik:.3})
    if(!signal.aborted){taruhBola();D.muncul(bolaK,{detik:.3}).then(()=>bolaK.scale.setScalar(1));tombol()}
  }
  function selesai(){D.rayakan();sound.play('win');L.usai({lagi:mulai})}
  async function mulai(){pasang(0);if(await L.kata('kel-1')&&!signal.aborted&&!jalan&&ke===0)L.kata('kel-2')}
  await D.mulai()
  if(signal.aborted)return
  bunyi.siapkan('kelereng','taruh','bel')
  if(L.kanvas.bonus)L.kanvas.bonus.game={lepaskan,buka:pasang,jawab(){const s=susunan[ke];if(!s)return false;s.jawab.forEach(([x,y,a],i)=>{Object.assign(papan[i],{x,y,a});gambar(papan[i])});lepaskan();return true},get ke(){return ke},get jalan(){return jalan}}
  mulai()
  return lepas
}
