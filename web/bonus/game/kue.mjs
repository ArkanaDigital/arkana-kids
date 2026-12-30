// Dapur Kue: tuang bahan, aduk, panggang, hias, potong sama besar, lalu bagikan.
import {Raycaster,Vector3} from '../../petualangan/mesin/tiga.mjs'
import {bintang,bola,bubut,cincin,kotak,lengkungProfil,tabung,tali} from '../../petualangan/mesin/bentuk.mjs'
import {aman,titikJejak} from './alat.mjs'

const {sin,cos,PI,hypot,atan2,abs,min,max}=Math,A=.5,mangkukDi=[0,A,.55]
const hiasan=[['stroberi','Stroberi'],['krim','Krim'],['ceri','Ceri'],['bintang','Bintang'],['daun','Mint']]
const jejakAngka=['tuang','aduk','panggang','hias','bagi']
export async function mainBonus(alat,L){
  const {bunyi,sound,signal,ikon}=alat,tegak=()=>innerWidth<innerHeight
  const D=await alat.dunia(L,{suasana:'pagi',angkat:tegak()?36:30,titik:()=>tegak()?[[-1.36,.3,1.3],[1.36,.3,1.3],[-1.3,1.5,-.8],[1.3,1.5,-.8]]:[[-2.1,.35,1.25],[2.1,.35,1.25],[-2,1.35,-.9],[2,1.35,-.9]],aman:aman(120,100)})
  if(!D)return
  const {M}=D
  D.kunciKamera=true
  for(const [n,x] of [['kila',-.95],['tera',.95]])D.tokoh[n].akar.position.set(x,.12,-.85)
  D.tokoh.lipat.akar.position.set(0,-.66,-3.2)
  const lm=tegak()?2.55:3.3
  D.rakit(r=>{
    r.pasang('kayu',kotak(lm+.4,.1,1.75,{r:.04}),{y:A-.1}).pasang('kain',kotak(lm,.012,1.5,{r:.004}),{y:A-.004,warna:'#fff3df'})
    for(let i=0;i<8;i++)r.pasang('kain',kotak(.2,.014,1.5,{r:.004}),{x:(i-3.5)*lm/7.45,y:A-.003,warna:'#ffc9b0'})
    for(const x of [-lm/2-.05,lm/2+.05])for(const z of [-.7,.7])r.pasang('kayuGelap',tabung(.07,.055,A-.08,{sisi:10}),{x,z})
  },{z:.45})
  const T=(fn,[x,y,z],o)=>{const g=D.rakit(fn);D.tambah(g,[x,y,z],o);return g}
  let tahap='',benda=[],mangkuk=null,adonan=null,sendok=null,putar=0,kue=[],hias='stroberi',jumlahHias=0,piring=[],sudah=0,henti=null
  const bersih=(...a)=>a.flat().filter(Boolean).forEach(g=>{D.atur(g,null);D.pergi(g,{detik:.25}).then(()=>D.hapus(g))})
  const tombol=(isi='')=>{L.bawah.innerHTML=titikJejak(5,jejakAngka.indexOf(tahap))+(isi?`<div class="bn-pilihan">${isi}</div>`:'')}

  // 1. Bahan dituang satu per satu.
  const bahan={
    tepung:r=>r.pasang('kain',kotak(.4,.5,.26,{r:.09,ruas:2}),{warna:'#f4e3c1'}).pasang('mainan',bintang(.11,.02,{r:.004}),{y:.24,z:.13,warna:'#58ab62'}).pasang('kain',kotak(.3,.07,.14,{r:.03}),{y:.49,warna:'#e5cf9f'}),
    susu:r=>r.pasang('mainan',bubut(lengkungProfil([[0,0],[.16,0],[.17,.3],[.09,.42],[.08,.52],[0,.52]],14),{sisi:20}),{warna:'#ffffff'}).pasang('mainan',tabung(.09,.09,.07,{sisi:16}),{y:.52,warna:'#3f83cf'}).pasang('mainan',tabung(.174,.174,.12,{sisi:20,r:0}),{y:.13,warna:'#9fd0f5'}),
    telur:r=>{r.pasang('mainan',bola(.15,{sisi:18}),{y:.24,sy:1.25,warna:'#f6d9b4'}).pasang('mainan',bubut([[0,0],[.1,0],[.05,.05],[.06,.07],[.15,.2],[.13,.2],[.04,.08]],{sisi:20}),{warna:'#f2a72c'})},
    gula:r=>{r.pasang('kaca',bubut([[.15,0],[.17,.03],[.17,.32],[.15,.32],[.15,.03],[0,.03]],{sisi:20}),{warna:'#e6f6fb',bahan:{kaca:[.25,.85],kasar:.05}}).pasang('polos',tabung(.145,.145,.22,{sisi:18}),{y:.03,warna:'#ffffff'}).pasang('mainan',tabung(.18,.18,.06,{sisi:20}),{y:.32,warna:'#ee8f98'})}
  }
  const bunyiBahan={tepung:'taruh',susu:'tuang',telur:'krak',gula:'taruh'},warnaBahan={tepung:['#ffffff','#f7ead0'],susu:['#ffffff','#e8f4ff'],telur:['#ffd54a','#fff4d0'],gula:['#ffffff','#ffe6ee']}
  function mulaiTuang(){
    tahap='tuang';tombol()
    mangkuk=T(r=>r.pasang('mainan',bubut(lengkungProfil([[.02,0],[.24,0],[.26,.04],[.46,.3],[.5,.42],[.46,.42],[.42,.3],[.2,.07],[0,.06]],20),{sisi:34}),{warna:'#58b5c9'}).pasang('mainan',cincin(.485,.022,{sisi:34,ruas:7}),{y:.4,warna:'#ffffff'}),mangkukDi)
    adonan=D.rakit(r=>{r.pasang('mainan',tabung(.36,.4,.1,{sisi:30}),{warna:'#f3d7a0'});for(let i=0;i<9;i++)r.pasang('mainan',cincin(.05+.035*i,.013,{sisi:20,ruas:5,busur:2.2}),{y:.098,ry:i*1.9,warna:i%2?'#fbeac4':'#e9c583'})},{y:.1},mangkuk);adonan.scale.set(.6,.02,.6);adonan.visible=false
    D.muncul(mangkuk).then(()=>mangkuk.scale.setScalar(1))
    benda=Object.keys(bahan).map((k,i)=>{
      const x=tegak()?[-1.02,-.92,.92,1.02][i]:[-1.45,-.95,.95,1.45][i],z=[.95,.18,.18,.95][i],g=T(bahan[k],[x,A,z]);g.userData.nama=k
      D.atur(g,{jangkau:44,ketuk:()=>tuang(g),tarik:{angkat:.5,batas:q=>{q.x=max(-1.7,min(1.7,q.x));q.z=max(-.3,min(1.4,q.z));return q},mulai(){sound.play('take')},lepas(p,{turun}){if(hypot(p.x,p.z-.55)<.75)tuang(g);else turun()}}})
      D.muncul(g,{tunda:.1*i});return g
    })
    L.kata('kue-1')
  }
  async function tuang(g){
    if(g.userData.pakai)return
    g.userData.pakai=true;D.atur(g,null)
    const k=g.userData.nama,s=g.position.x<0?-1:1
    await D.ke(g,[s*.42,A+.78,.5],.45,{tinggi:.2})
    if(signal.aborted)return
    bunyi.main(bunyiBahan[k],{kuat:.7})
    const r0=g.rotation.z
    M.gerak.dari(.4,q=>{g.rotation.z=r0+s*2*q},{atas:g,saat:'miring'})
    for(let i=0;i<4;i++){M.percik(new Vector3(s*.1,A+.55,.55),{jumlah:7,sebar:.5,naik:.1,umur:.45,ukuran:.9,jenis:'debu',warna:warnaBahan[k]});await L.tidur(110)}
    adonan.visible=true;sudah++
    const a=adonan.scale.y,b=sudah/4,l0=adonan.scale.x
    M.gerak.dari(.4,q=>{adonan.scale.set(l0+(.55+.45*b-l0)*q,a+(b-a)*q,l0+(.55+.45*b-l0)*q)},{atas:adonan})
    await D.pergi(g);D.hapus(g)
    if(sudah===4&&tahap==='tuang'&&!signal.aborted)mulaiAduk()
  }

  // 2. Mengaduk: jari berputar di sekitar mangkuk.
  function mulaiAduk(){
    tahap='aduk';tombol();putar=0;sound.play('right')
    sendok=D.rakit(r=>r.pasang('kayu',tabung(.028,.034,.85,{sisi:10}),{y:.02}).pasang('kayu',bola(.1,{sisi:14,pipih:.45}),{y:.02,rx:PI/2,sy:1.4}),{x:.2,y:A+.16,z:.55});D.muncul(sendok)
    L.kata('kue-2')
    let a0=0,lama=0
    const sudut=e=>{const r=L.kanvas.getBoundingClientRect(),[x,y]=D.diLayar(new Vector3(0,A+.3,.55),r);return atan2(e.clientY-y,e.clientX-x)}
    D.usap={mulai(e){if(tahap!=='aduk')return false;a0=sudut(e);return true},gerak(e){
      let d=sudut(e)-a0;d-=2*PI*Math.round(d/2/PI);a0+=d;aduk(d)
      const w=performance.now();if(abs(d)>.03&&w-lama>650){lama=w;bunyi.main('aduk',{kuat:.55,laju:.95+Math.random()*.15})}
    },lepas(e){aduk(.4)}}
    pose(0)
  }
  const pose=a=>{sendok.position.set(.2*cos(a),A+.16,.55+.2*sin(a));sendok.rotation.set(.3*sin(a),0,-.3*cos(a))}
  function aduk(d){
    if(tahap!=='aduk')return
    putar+=abs(d);pose(putar);adonan.rotation.y=-putar*.8;M.bangun(2)
    if(putar>PI*6){D.usap=null;mulaiPanggang()}
  }

  // 3. Loyang masuk oven.
  let oven=null,pintu=null,loyang=null
  async function mulaiPanggang(){
    tahap='panggang';tombol();sound.play('right');bersih(sendok)
    await D.ke(mangkuk,[-3.4,A,.55],.5);D.hapus(mangkuk);if(signal.aborted)return
    oven=T(r=>{r.pasang('mainan',kotak(1.15,.86,.8,{r:.08,ruas:2}),{warna:'#e2553d'}).pasang('polos',kotak(.86,.5,.06,{r:.04}),{y:.14,z:.38,warna:'#3a2a24'}).pasang('besi',kotak(1.0,.05,.7,{r:.02}),{y:.85,warna:'#dfe5ea'});for(let i=0;i<3;i++)r.pasang('kuningan',tabung(.045,.045,.04,{sisi:14}).rotateX(PI/2),{x:-.3+.3*i,y:.75,z:.4})},[.62,A,.15])
    pintu=D.rakit(r=>r.pasang('kaca',kotak(.88,.52,.04,{r:.04}),{warna:'#ffd9a0',bahan:{kaca:[.3,.8],kasar:.08}}).pasang('kuningan',tabung(.02,.02,.6,{sisi:8}).rotateZ(-PI/2),{x:-.3,y:.45,z:.05}),{y:.13,z:.43},oven);pintu.rotation.x=1.45
    loyang=T(r=>r.pasang('besi',bubut([[0,0],[.36,0],[.4,.2],[.37,.2],[.34,.02],[0,.02]],{sisi:30}),{warna:'#c9d2da'}).pasang('mainan',tabung(.345,.36,.13,{sisi:28}),{y:.02,warna:'#f3d7a0'}),[-.72,A,.8],{jangkau:60,ketuk:panggang,tarik:{angkat:.25,batas:q=>{q.x=max(-1.4,min(1.4,q.x));q.z=max(-.2,min(1.3,q.z));return q},mulai(){sound.play('take')},lepas(p,{turun}){if(p.x>.1)panggang();else turun()}}})
    D.muncul(oven);D.muncul(loyang,{tunda:.15});L.kata('kue-3')
  }
  let dipanggang=false
  async function panggang(){
    if(dipanggang)return
    dipanggang=true;D.atur(loyang,null)
    await D.ke(loyang,[.62,A+.16,.95],.5,{tinggi:.25});await D.ke(loyang,[.62,A+.17,.22],.4);if(signal.aborted)return
    loyang.visible=false;bunyi.main('pintu',{kuat:.4});await M.gerak.dari(.4,k=>{pintu.rotation.x=1.45*(1-k)});if(signal.aborted)return
    const cahaya=D.pendar(.62,A+.4,.62,.75,{tegak:true,kuat:1.2,warna:'#ff9a3c'}),detak=bunyi.main('jam',{kuat:.4,ulang:true});henti=detak
    await M.gerak.dari(3.4,(k,t)=>{oven.scale.set(1+.012*sin(t*60),1+.016*sin(t*44),1)},{ease:'rata'});detak();cahaya();if(signal.aborted)return
    bunyi.main('bel',{kuat:.7});M.gerak.dari(.4,k=>{pintu.rotation.x=1.45*k});M.percik(new Vector3(.62,A+.6,.7),{jenis:'debu',jumlah:14,sebar:.6,naik:1,warna:['#ffffff','#fff1dc']})
    await L.tidur(500);bersih(oven,loyang);await D.ke(oven,[3.6,A,.15],.5);if(signal.aborted)return
    mulaiHias()
  }

  // 4. Menghias bebas. Kue terdiri dari empat potong yang sama besar.
  const R=.62,tinggi=.42
  function buatKue(){
    kue=[0,1,2,3].map(i=>{
      const a=i*PI/2,g=D.rakit(r=>{
        for(const [y,t,w,j] of [[0,.15,'#e8b878',0],[.15,.05,'#ff9fae',.006],[.2,.15,'#e8b878',0]])r.pasang('mainan',bubut([[0,y],[R+j,y],[R+j,y+t],[0,y+t]],{sisi:14,mulai:a,busur:PI/2}),{warna:w})
        r.pasang('mainan',bubut([[0,.35],[R+.025,.33],[R+.03,.38],[R-.02,tinggi],[0,tinggi]],{sisi:14,mulai:a,busur:PI/2}),{warna:'#fff6ea'})
        for(let k=0;k<3;k++){const b=a+PI/12+k*PI/6;r.pasang('mainan',bola(.055,{sisi:9}),{x:(R+.005)*sin(b),y:.32-.03*(k%2),z:(R+.005)*cos(b),sy:1.5,warna:'#fff6ea'})}
      })
      D.tambah(g,[0,A+.05,.55]);return g
    })
  }
  const modelHias={
    stroberi:r=>r.pasang('mainan',bubut(lengkungProfil([[0,0],[.075,.03],[.08,.08],[.03,.17],[0,.175]],8),{sisi:12}),{warna:'#dc3f33'}).pasang('mainan',bintang(.055,.014,{n:5,dalam:.02,r:0,rebah:true}),{y:.0,warna:'#5b9a48'}),
    krim:r=>{for(let i=0;i<4;i++)r.pasang('mainan',cincin(.065-.017*i,.03-.003*i,{sisi:16,ruas:7}),{y:i*.036,warna:'#ffd3dc'})},
    ceri:r=>r.pasang('mainan',bola(.07,{sisi:14}),{y:.06,warna:'#b3202c',bahan:{kasar:.15}}).pasang('mainan',tali([[0,.12,0],[.02,.19,0],[.07,.25,.01]],{r:.009,sisi:5,ruas:8}),{warna:'#4d8a3f'}),
    bintang:r=>r.pasang('mainan',bintang(.09,.035,{n:5,dalam:.042,r:.012,rebah:true}),{warna:'#ffca3a'}),
    daun:r=>{for(const s of [-1,1])r.pasang('mainan',bola(.075,{sisi:10,pipih:.22}),{x:s*.06,y:.02,sz:.6,rz:s*.25,warna:'#5fb25b'})}
  }
  const sinar=new Raycaster();sinar.layers.enableAll()
  let piringBesar=null
  function mulaiHias(){
    tahap='hias';jumlahHias=0
    piringBesar=T(r=>r.pasang('marmer',bubut([[.3,0],[.78,.03],[.84,.06],[.78,.05],[0,.045]],{sisi:38})),[0,A,.55]);buatKue()
    D.muncul(piringBesar);kue.forEach(g=>D.muncul(g))
    tombolHias();L.kata('kue-4')
    D.ketukKosong=(e,ray)=>{if(tahap==='hias')taruhHias(ray)}
  }
  const tombolHias=()=>tombol(hiasan.map(([k,n])=>`<button data-hias="${k}" aria-pressed="${hias===k}">${n}</button>`).join('')+(jumlahHias>2?`<button data-sudah>${ikon('main',22)} Sudah</button>`:''))
  function taruhHias(ray){
    sinar.ray.copy(ray)
    const h=sinar.intersectObjects(kue,true)[0]
    if(!h||jumlahHias>=26)return
    const p=h.point.clone(),d=hypot(p.x,p.z-.55)
    if(h.point.y<A+.05+tinggi-.09){const k=(R-.07)/max(d,.01);p.x*=k;p.z=.55+(p.z-.55)*k}
    const a=(atan2(p.x,p.z-.55)+PI*2)%(PI*2),i=Math.floor(a/(PI/2))%4,g=D.rakit(modelHias[hias],{x:p.x,y:tinggi-.005,z:p.z-.55,ry:a+jumlahHias},kue[i])
    D.muncul(g,{detik:.3}).then(()=>g.scale.setScalar(1));bunyi.main('plup',{kuat:.55,laju:1.1});jumlahHias++
    if(jumlahHias===3)tombolHias()
  }

  // 5. Dipotong sama besar, lalu dibagikan.
  async function potong(){
    if(tahap!=='hias')return
    tahap='bagi';D.ketukKosong=null;tombol()
    L.kata('kue-5');await L.tidur(700);if(signal.aborted)return
    bunyi.main('lap',{kuat:.4})
    await Promise.all(kue.map((g,i)=>{const a=(i+.5)*PI/2;return D.ke(g,[.13*sin(a),A+.05,.55+.13*cos(a)],.5)}))
    await L.tidur(900);if(signal.aborted)return
    const letak=[['Tera',1,-.02],['Lipat',-1,-.02],['Tetangga',-1,1.05],['Kamu',1,1.05]].map(([n,x,z])=>[n,x*(lm>3?1.3:.92),z])
    piring=letak.map(([n,x,z],i)=>{
      const g=T(r=>r.pasang('mainan',bubut([[.2,0],[.36,.025],[.4,.05],[.36,.045],[0,.035]],{sisi:28}),{warna:['#ffdc82','#c9b4f0','#ffb69a','#a9dcc0'][i]}),[x,A,z]),e=document.createElement('span')
      e.className='bn-nama';e.textContent=n;L.el.append(e);D.muncul(g,{tunda:i*.08})
      const taruh=()=>{const [a,b]=D.diLayar(new Vector3(x,A,z+.4)),r=L.el.getBoundingClientRect();e.style.translate=`${a-r.left}px ${b-r.top}px`};taruh();setTimeout(taruh,500)
      return {g,x,z,e,isi:false,taruh}
    })
    kue.forEach((g,i)=>D.atur(g,{jangkau:44,ketuk:()=>beri(g,piring.find(p=>!p.isi)),tarik:{angkat:.35,batas:q=>{q.x=max(-1.7,min(1.7,q.x));q.z=max(-.4,min(1.4,q.z));return q},mulai(){sound.play('take')},lepas(p,{kembali}){
      const a=(i+.5)*PI/2,cx=p.x+.4*sin(a),cz=p.z+.4*cos(a),q=piring.filter(o=>!o.isi).sort((m,n)=>hypot(m.x-cx,m.z-cz)-hypot(n.x-cx,n.z-cz))[0]
      if(q&&hypot(q.x-cx,q.z-cz)<.75)beri(g,q);else kembali()}}}))
    L.kata('kue-6')
  }
  async function beri(g,p){
    if(!p||g.userData.diberi)return
    g.userData.diberi=true;p.isi=true;D.atur(g,null)
    const i=kue.indexOf(g),a=(i+.5)*PI/2
    M.gerak.dari(.6,k=>g.scale.setScalar(1-.14*k),{atas:g,saat:'ukuran'})
    await D.ke(g,[p.x-.3*sin(a),A+.05,p.z-.3*cos(a)],.6,{tinggi:.4});bunyi.main('taruh',{kuat:.5});M.percik(new Vector3(p.x,A+.4,p.z),{jumlah:9,sebar:1.2,naik:1.6})
    const n=piring.indexOf(p);if(n===0)D.senang('tera');if(n===1)D.senang('lipat');if(n===3)D.senang('kila')
    if(piring.every(o=>o.isi)&&tahap==='bagi'&&!signal.aborted){tahap='selesai';D.rayakan();sound.play('win');await L.kata('kue-7');if(!signal.aborted)L.usai({lagi:mulai})}
  }
  L.bawah.addEventListener('click',e=>{
    const b=e.target.closest('button')
    if(b?.dataset.hias){hias=b.dataset.hias;sound.play('tap');tombolHias()}
    if(b?.matches('[data-sudah]'))potong()
  },{signal})
  function mulai(){
    for(const p of piring){p.e.remove();D.hapus(p.g)}
    for(const g of [...kue,piringBesar])if(g)D.hapus(g)
    kue=[];piring=[];piringBesar=null;sudah=0;dipanggang=false;hias='stroberi';mulaiTuang()
  }
  const letakNama=()=>piring.forEach(p=>p.taruh());addEventListener('resize',()=>setTimeout(letakNama,400),{signal})
  await D.mulai()
  if(signal.aborted)return
  bunyi.siapkan('tuang','taruh','krak','aduk','bel','plup')
  if(L.kanvas.bonus)L.kanvas.bonus.game={get tahap(){return tahap},get kue(){return kue},jawab(){
    if(tahap==='tuang'){const g=benda.find(g=>!g.userData.pakai);if(g)tuang(g);return !!g}
    if(tahap==='aduk'){aduk(1);return true}
    if(tahap==='panggang'){if(!loyang||dipanggang)return false;panggang();return true}
    if(tahap==='hias'){if(jumlahHias<9){const a=jumlahHias*2.4,r=D.sinar.ray,v=new Vector3(.38*sin(a),A+.47,.55+.38*cos(a));r.origin.copy(M.kamera.position);r.direction.copy(v).sub(r.origin).normalize();hias=hiasan[jumlahHias%5][0];taruhHias(r)}else potong();return true}
    if(tahap==='bagi'){const g=kue.find(g=>!g.userData.diberi);if(!piring.length||!g)return false;beri(g,piring.find(p=>!p.isi));return true}
    return false}}
  mulai()
  return ()=>{henti?.();for(const p of piring)p.e.remove()}
}
