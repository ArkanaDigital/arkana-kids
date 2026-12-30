// Layang-layang: ikuti jari di atas teluk, ambil bintang, dan lewati awan hujan. Tidak ada kalah.
import {bintang,bola,kotak,pahat,tabung,tali} from '../../petualangan/mesin/bentuk.mjs'
import {aman} from './alat.mjs'

const {sin,cos,min,max,random,hypot,atan2}=Math,banyak=15
export async function mainBonus(alat,L){
  const {bunyi,sound,signal}=alat,tegak=()=>innerWidth<innerHeight,lebar=()=>tegak()?1.75:4.2,Y=[2.1,6]
  const D=await alat.dunia(L,{suasana:'pagi',angkat:-3,titik:()=>[[-lebar(),1.5,0],[lebar(),1.5,0],[-lebar(),6.3,0],[lebar(),6.3,0]],aman:aman(112,34)})
  if(!D)return
  const {M}=D
  D.kunciKamera=true
  const layang=D.rakit(r=>{
    r.pasang('kain',pahat([[0,-.62],[.46,.12],[0,.5]],.02,{r:.004}),{warna:'#e2553d'}).pasang('kain',pahat([[0,-.62],[0,.5],[-.46,.12]],.02,{r:.004}),{warna:'#ffca3a'})
      .pasang('kayu',kotak(.03,1.12,.02,{r:.004}),{y:-.62,z:-.025}).pasang('kayu',kotak(.9,.028,.02,{r:.004}),{y:.11,z:-.025}).pasang('mainan',bintang(.12,.02,{r:.004}),{y:.02,z:.02,warna:'#fff6df'})
  },{x:0,y:3.4,z:0})
  const ekor=Array.from({length:7},(_,i)=>D.rakit(r=>r.pasang('kain',pahat([[-.11,-.055],[.11,.055],[.11,-.055],[-.11,.055]],.018,{r:.003}),{warna:['#3f83cf','#58ab62','#ffca3a','#e2553d'][i%4]}),{y:3}))
  const benang=D.rakit(r=>r.pasang('kain',tabung(.012,.012,1,{sisi:5,r:0}),{warna:'#ffffff'}))
  const pangkal=D.tokoh.kila.akar.position
  const awanPutih=Array.from({length:tegak()?4:7},(_,i)=>D.rakit(r=>{for(let k=0;k<5;k++)r.pasang('mainan',bola([.34,.46,.52,.4,.28][k],{sisi:16}),{x:(k-2)*.4,y:.1*sin(k*2),sz:.7,warna:'#ffffff',bahan:{terang:.12}})},{x:(i/6*2-1)*5,y:2.4+(i*1.37)%3.8,z:-2.4-(i%3)*.8,s:.8+.25*(i%3)}))
  let main=false,poin=0,waktu=0,lagi=0,tx=0,ty=3.8,vx=0,vy=0,basah=0,benda=[],sapa=false
  const jejak=()=>{L.alat.innerHTML=`<span class="bn-angka" aria-label="${poin} dari ${banyak} bintang">${alat.ikon('bintang',22)} <b>${poin}</b></span>`}
  const arah=ray=>{const k=-ray.origin.z/ray.direction.z;tx=max(-lebar(),min(lebar(),ray.origin.x+ray.direction.x*k));ty=max(Y[0],min(Y[1],ray.origin.y+ray.direction.y*k))}
  D.usap={mulai(e,ray){if(!main)return false;arah(ray);return true},gerak(e,ray){arah(ray)},lepas(){}}
  addEventListener('keydown',e=>{const k={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];if(!k||!main)return;e.preventDefault();tx=max(-lebar(),min(lebar(),tx+k[0]*.6));ty=max(Y[0],min(Y[1],ty+k[1]*.6))},{signal})
  function datang(){
    const hujan=waktu>12&&random()<.3,y=Y[0]+.2+random()*(Y[1]-Y[0]-.3)
    if(hujan){const g=D.mainan('awan',{besar:1.05});D.isi.add(g);benda.push({g,x:lebar()+1.2,y:y-.7,hujan:true,v:1.05,dy:.75})}
    else{
      // Bintang datang berkelompok menurut garis lengkung, enak diikuti.
      const n=2+Math.floor(random()*3)
      for(let i=0;i<n;i++){const g=D.rakit(r=>r.pasang('mainan',bintang(.24,.09,{n:5,dalam:.115,r:.03}),{z:-.045,warna:'#ffca3a',bahan:{terang:.35}}));benda.push({g,x:lebar()+.6+i*.75,y:max(Y[0],min(Y[1],y+.5*sin(i*.9))),v:1.25,dy:0})}
    }
  }
  const lepas=M.tiap((dt,w)=>{
    // Layangan tertinggal sedikit dari jari, seperti ditarik benang.
    const kuat=basah>0?2.2:7,p=layang.position
    vx+=((tx-p.x)*kuat-vx*3.2)*dt;vy+=((ty-(basah>0?1.1:0)-p.y)*kuat-vy*3.2)*dt
    p.x+=vx*dt;p.y=max(Y[0]-.3,p.y+vy*dt)
    layang.rotation.z=max(-.7,min(.7,-vx*.22))+.06*sin(w*2.1);layang.rotation.y=.25*sin(w*1.3);basah=max(0,basah-dt)
    let ax=p.x+.62*sin(layang.rotation.z),ay=p.y-.62*cos(layang.rotation.z)
    ekor.forEach((g,i)=>{const q=g.position,k=min(1,dt*(13-i));const bx=ax-.06-.05*i*(1+vx*.2)+.07*sin(w*5-i*.8),by=ay-.2;q.x+=(bx-q.x)*k;q.y+=(by-q.y)*k;g.rotation.z=.6*sin(w*6-i);ax=q.x;ay=q.y})
    const dx=p.x-pangkal.x,dy=p.y-.75,dz=-pangkal.z,d=hypot(dx,dy,dz)
    benang.position.set(pangkal.x,.75,pangkal.z);benang.scale.set(1,d,1);benang.rotation.set(Math.atan2(dz,hypot(dx,dy)),0,-atan2(dx,dy),'ZXY')
    for(const g of awanPutih){g.position.x-=dt*.32;if(g.position.x<-lebar()-3)g.position.x=lebar()+3}
    if(!main)return
    waktu+=dt
    if((lagi-=dt)<0){lagi=1.7;datang()}
    for(const o of [...benda]){
      o.x-=o.v*dt;o.g.position.set(o.x,o.y+(o.hujan?0:.07*sin(w*2+o.x)),0);if(!o.hujan)o.g.rotation.y=w*1.6+o.x
      const h=hypot(o.x-p.x,o.y+o.dy-p.y)
      if(!o.hujan&&h<.62){benda.splice(benda.indexOf(o),1);ambil(o)}
      else if(o.hujan&&h<.7&&!o.kena){o.kena=true;basah=1.5;bunyi.main('hujan',{kuat:.5});M.percik(p.clone(),{jumlah:12,sebar:1.4,naik:.4,warna:['#bfe9ff','#7fc4ef']});L.kata(sapa?'lay-4':'lay-3',{simpan:false});sapa=true}
      else if(o.x<-lebar()-1.4){benda.splice(benda.indexOf(o),1);D.hapus(o.g)}
    }
    if(main&&(poin>=banyak||waktu>110))usai()
  })
  function ambil(o){
    poin++;jejak();bunyi.main('gelas',{kuat:.5,laju:1+.05*(poin%8)});M.percik(o.g.position.clone(),{jumlah:14,sebar:1.8,naik:1.6,umur:.6})
    D.pergi(o.g,{detik:.15}).then(()=>D.hapus(o.g))
    if(poin===1)L.kata('lay-2',{simpan:false})
  }
  async function usai(){
    main=false;for(const o of benda)D.pergi(o.g).then(()=>D.hapus(o.g));benda=[]
    sound.play('win');D.rayakan();await L.kata('lay-5')
    if(!signal.aborted)L.usai({teks:`${poin} bintang terkumpul`,lagi:mulai})
  }
  async function mulai(){poin=0;waktu=0;lagi=1;basah=0;main=true;jejak();L.kata('lay-1')}
  jejak()
  await D.mulai()
  if(signal.aborted)return
  bunyi.siapkan('gelas','hujan','kepak');bunyi.main('kepak',{kuat:.4})
  if(L.kanvas.bonus)L.kanvas.bonus.game={get poin(){return poin},jawab(){const o=benda.find(o=>!o.hujan&&o.x<lebar());if(!main)return false;if(o){benda.splice(benda.indexOf(o),1);ambil(o)}return true}}
  mulai()
  return lepas
}
