// Pemutar game Tauhid, Ibadah dan kisah. Naskahnya di tauhid-naskah.mjs dan ibadah-naskah.mjs, bendanya di kisah-benda.mjs, tempatnya di kisah-latar.mjs.
// Anak menggeser, mengetuk dan memilih. Tidak ada skor: jawaban yang keliru dijelaskan dan boleh dicoba lagi.
import {Vector3} from '../petualangan/mesin/tiga.mjs'
import {bola,cincin,tabung} from '../petualangan/mesin/bentuk.mjs'
import {buatHujan,serbukBintang} from '../petualangan/mesin/cuaca.mjs'
import {acak} from '../bonus/game/alat.mjs'
import {buatBenda,bunyiUntuk,slotMainan} from './kisah-benda.mjs'
import {latar,siapkanBanjir} from './kisah-latar.mjs'
import {urai} from './kisah-langkah.mjs'
import {jari} from './jari.mjs'

const {min,max,hypot,abs,sin,cos,round,PI}=Math
// Pengali warna akhir gambar untuk tiap waktu. Malam menggelapkan nada tengah saja, jadi lampu dan api tetap hangat.
const waktu={
  pagi:{p:1,t:[1,1,1],m:[1,1,1],a:[0,0,0],j:1,v:0,b:0},
  fajar:{p:.74,t:[1.12,.93,.9],m:[1,1,1],a:[.03,.008,.025],j:.95,v:.05,b:.25},
  sore:{p:.88,t:[1.13,.95,.76],m:[1,1,1],a:[.022,.004,.012],j:1.03,v:.06,b:0},
  malam:{p:.4,t:[.95,.97,1.06],m:[.66,.84,1.26],a:[0,.012,.06],j:1.02,v:.12,b:1},
  mendung:{p:.66,t:[.93,.98,1.03],m:[1,1,1],a:[.004,.008,.014],j:.6,v:.06,b:0},
  badai:{p:.4,t:[.84,.94,1.04],m:[1,1,1],a:[.004,.012,.024],j:.55,v:.14,b:0},
  pekat:{p:.075,t:[.7,.84,1.1],m:[1,1,1],a:[0,.008,.026],j:.6,v:.5,b:0}
}
const warnaZona=['#3f83cf','#ef8b3b','#8d66cf'],langit=new Set(['matahari','rembulan','bintang']),hias=new Set([...langit,'belahan'])

export async function mount(alat,L,ctx){
  const {bunyi,sound,ikon,signal,escapeText}=alat,{id}=ctx,K=urai(id),{langkah,babak}=K,game='AI'.includes(id[0])
  const tegak=()=>innerHeight>innerWidth*1.05,banjirAda=langkah.some(l=>l.apa==='banjir'),tempat=latar[K.latar]
  const titik=()=>tegak()?[[-2,0,1.5],[2,0,1.5],[-2,1.7,-1.1],[2,1.7,-1.1]]:[[-3,0,2.2],[3,0,2.2],[-3,2.1,-1.3],[3,2.1,-1.3]]
  // Saat ada benda langit, bingkainya lebih tinggi supaya langitnya luas dan tidak tertutup teks.
  const adaLangit=()=>[...langit].some(k=>benda.has(k)),bidang=()=>adaLangit()?titik().map(([x,y,z])=>[x*(tegak()?.8:1),y&&(tegak()?4.6:4.4),z]):titik()
  // Kamera menunduk di halaman, mendatar di negeri kisah, dan mendongak saat ada benda langit.
  const benda=new Map(),tengadah=langkah.some(l=>l.jenis==='ketuk'&&langit.has(l.benda)),miring=()=>adaLangit()?tengadah?tegak()?-1:-6:3:benda.has('belahan')?27:K.latar==='halaman'?(tegak()?25:17):tegak()?12:10
  const D=await alat.dunia(L,{suasana:tempat?tempat.suasana:K.tetap?K.waktu:'pagi',latar:tempat?(M,S)=>{tempat.bangun(M,S,{kini:game});if(banjirAda)siapkanBanjir(M,S)}:true,
    angkat:miring(),longgar:1.01,
    titik:bidang,
    aman:(l,t)=>({atas:t<430?58:max(128,t*.19),bawah:t<430?72:max(90,t*.15)})})
  if(!D)return
  const {M}=D,taruhan=new Set(),lebar=new Map()
  const hujan=langkah.some(l=>l.apa==='hujan')?buatHujan(M,{jumlah:1100,titik:r=>[r.antara(-4,4),.02,r.antara(-2,3)]}):null
  const bintang=langkah.some(l=>['malam','fajar'].includes(l.ke))?serbukBintang(M,{jumlah:80,luas:[-17,4,-26,17,15,-16],warna:['#ffffff','#dbe8ff','#ffeec4'],besar:2.2,kuat:0}):null
  const lampuHalaman=K.latar==='halaman'&&!K.tetap?[-3.65,3.65].flatMap(x=>[[.03,1.7,false],[1.52,.62,true]].map(([y,r,t])=>{D.pendar(x,y,-.7,r,{kuat:2,tegak:t});const m=D.isi.children.at(-1);m.visible=false;return m})):[]
  // Kila adalah lentera, jadi ia bercahaya saat gelap.
  for(const [y,r,t] of [[.04,1.5,false],[.62,1.25,true]]){D.pendar(0,y,t?-.12:0,r,{kuat:t?1.5:2,tegak:t},D.tokoh.kila.akar);const m=D.tokoh.kila.akar.children.at(-1);m.visible=false;lampuHalaman.push(m)}
  hujan?.atur(0)
  let i=0,jeda=false,putaran=0,tunggu=null,cuaca={hujan:0,banjir:0},kini=waktu.pagi,henti=null

  // Bilah bawah
  L.bawah.innerHTML=`<div class="ks-panel" hidden></div><div class="bn-putar"><button data-mundur aria-label="Ulangi bagian ini">${ikon('ulang')}</button><button data-putar aria-label="Jeda">${ikon('jeda')}</button>
    <span class="track" aria-hidden="true"><span></span>${babak.slice(1).map(b=>`<i style="left:${round(100*b.ke/langkah.length)}%"></i>`).join('')}</span><button data-lompat></button></div>`
  L.el.insertAdjacentHTML('beforeend','<p class="ks-babak" hidden></p>')
  const q=s=>L.bawah.querySelector(s),panel=q('.ks-panel'),plang=L.q('.ks-babak')
  const maju=()=>{q('.track span').style.width=round(100*i/langkah.length)+'%'}
  const tombolMaju=()=>{const b=q('[data-lompat]'),t=!!tunggu;b.classList.toggle('ks-bantu',t);b.innerHTML=t?ikon('lampu')+' Bantu':ikon('kanan');b.setAttribute('aria-label',t?'Bantu aku':'Kalimat berikutnya');q('[data-putar]').disabled=t}
  const setJeda=ya=>{jeda=ya;const b=q('[data-putar]');b.innerHTML=ikon(ya?'main':'jeda');b.setAttribute('aria-label',ya?'Lanjutkan':'Jeda');L.el.classList.toggle('ks-diam',ya)}
  const tutupPanel=()=>{panel.hidden=true;panel.innerHTML='';panel.className='ks-panel'}

  // Suasana
  const u=M.pasca.u,rona={p:u.uPajanan.value,t:u.uTerang.value.toArray(),m:u.uTengah.value.toArray(),a:u.uAngkat.value.toArray(),j:u.uJenuh.value,v:u.uVinyet.value}
  function lukisWaktu(w){
    kini=w;u.uPajanan.value=rona.p*w.p;u.uTerang.value.set(...rona.t.map((n,k)=>n*w.t[k]));u.uTengah.value.set(...rona.m.map((n,k)=>n*w.m[k]));u.uAngkat.value.set(...rona.a.map((n,k)=>n+w.a[k]));u.uJenuh.value=rona.j*w.j;u.uVinyet.value=rona.v+w.v
    bintang?.atur(w.b*1.7);for(const m of lampuHalaman)m.visible=w.p<.5
  }
  function keWaktu(nama,detik=0){
    const a=kini,b=waktu[nama],c=(x,y,k)=>x+(y-x)*k
    henti?.stop?.()
    if(!detik)return lukisWaktu(b)
    henti=M.gerak.dari(detik,k=>lukisWaktu({p:c(a.p,b.p,k),t:a.t.map((n,x)=>c(n,b.t[x],k)),m:a.m.map((n,x)=>c(n,b.m[x],k)),a:a.a.map((n,x)=>c(n,b.a[x],k)),j:c(a.j,b.j,k),v:c(a.v,b.v,k),b:c(a.b,b.b,k)}),{ease:'sinus'})
    return henti
  }
  let tetes=null
  const apung=()=>cuaca.banjir>0?max(0,-1+1.5*cuaca.banjir):0
  function lukisCuaca(){
    hujan?.atur(cuaca.hujan)
    if(cuaca.hujan>.2&&!tetes&&!M.uji)tetes=bunyi.main('hujan',{kuat:.28,ulang:true})
    if(cuaca.hujan<=.2&&tetes){tetes();tetes=null}
    if(!banjirAda)return
    const y=-1+1.5*cuaca.banjir
    M.air.aturY(cuaca.banjir>0?y:-9);M.air.muka.visible=cuaca.banjir>0;M.air.aturPantulan(cuaca.banjir>.6&&M.mutu.cermin>0?1:0)
    const k=benda.get('bahtera');if(k){k.position.y=max(0,y-.16);k.userData.ganjal.visible=k.position.y<.05}
  }
  M.ambien(t=>{const k=benda.get('bahtera');if(k&&cuaca.banjir>.66)k.rotation.z=.055*sin(t*1.15),k.rotation.x=.03*sin(t*.9)})
  async function keCuaca(apa,n,detik=0){
    const a=cuaca[apa]
    if(apa==='banjir'&&n>0)M.air.petakan()
    if(!detik){cuaca[apa]=n;lukisCuaca()}
    else await M.gerak.dari(detik,k=>{cuaca[apa]=a+(n-a)*k;lukisCuaca()},{ease:'sinus'})
    if(apa==='banjir'){if(n>0)M.air.petakan();const k=benda.get('bahtera');if(k&&!n)k.rotation.set(0,0,0)}
  }

  // Benda dan tokoh
  const dasarLaut=(x,z,nama='')=>K.latar==='laut'&&z<-1.15?(/^(kapal|perahu)/.test(nama)?-.4:nama==='belahan'?-.5:-.28):0
  const efek=(kode,kuat=.5)=>{if(kode!=='lonceng:kain')bunyi.main(bunyiUntuk(kode),{kuat:kode==='lonceng:besar'?1:kode==='lonceng:kecil'?.3:kuat,laju:kode==='lonceng:kecil'?1.5:1});else bunyi.main('bel',{kuat:.03})}
  const main=(kode,kuat)=>{const g=benda.get(kode);if(!g||taruhan.has(kode))return;M.bangun(3);efek(kode,kuat);return g.userData.aksi?.()}
  const biasa=kode=>{const g=benda.get(kode);if(g)D.atur(g,hias.has(kode)||kode==='alas'?null:{jangkau:40,sambil:true,ketuk:()=>main(kode,.3)})}
  function taruh({benda:kode,x,z,besar,putar=0},cepat){
    if(benda.has(kode))return
    // Benda langit ditaruh jauh di belakang bukit supaya terbit dan terbenamnya sungguhan.
    const atas=langit.has(kode),g=buatBenda(M,kode,besar*(atas?7:1.08),{polos:D.polos});g.rotation.y=putar*PI/180
    D.tambah(g,atas?[x*7,tengadah?!tegak()?kode==='matahari'?-4.5:-9:innerHeight<700&&kode!=='matahari'?-4:0:0,-66]:[x,dasarLaut(x,z,kode),z]);benda.set(kode,g);biasa(kode)
    if(atas||kode==='belahan')D.bingkai(bidang,{angkat:miring()},cepat)
    const k=D.kotak(g);lebar.set(kode,min(1.3,max(.42,(k.max.x-k.min.x)/2)))
    if(!cepat&&!hias.has(kode)){D.muncul(g);bunyi.main('plup',{kuat:.25})}
    if(!hias.has(kode))for(const s of ['kila','tera']){const t=D.tokoh[s].akar;if(t.visible&&hypot(t.position.x-x,t.position.z-z)<.35+lebar.get(kode))pindahTokoh(s,cepat)}
  }
  function cabut(kode,cepat){
    const g=benda.get(kode)
    if(!g)return
    benda.delete(kode);D.atur(g,null)
    if(langit.has(kode)||kode==='belahan')D.bingkai(bidang,{angkat:miring()},cepat)
    if(cepat)D.hapus(g);else D.pergi(g,{detik:.3}).then(()=>D.hapus(g))
  }
  const tahap=(kode,n,detik=0)=>{const g=benda.get(kode);if(!g?.userData.atur)return;const a=g.userData.tahap||0;g.userData.tahap=n;if(!detik)return void g.userData.atur(n);return M.gerak.dari(detik,k=>g.userData.atur(a+(n-a)*k),{ease:'sinus',atas:g,saat:'tahap'})}
  // Tokoh mencari tempat yang kosong di sisinya sendiri.
  const calon=game?[[1.62,-1],[1.7,.1],[1.5,1.1]]:[[1.5,-.2],[1.55,.8],[1.1,1.35],[1.7,-1],[.8,1.7],[1.9,-1.8]]
  const kosong=(x,z)=>[...benda].every(([k,g])=>hias.has(k)||taruhan.has(k)||hypot(g.position.x-x,g.position.z-z)>.4+lebar.get(k))
  function pindahTokoh(s,cepat){
    const t=D.tokoh[s].akar,a=s==='kila'?-1:1,[x,z]=calon.find(([x,z])=>kosong(a*x,z))||calon[0]
    if(cepat){t.position.set(a*x,0,z);t.rotation.y=-a*.3}else D.jalan(s,a*x,z)
  }
  function tokoh(siapa,cepat){
    for(const s of ['kila','tera','lipat']){
      const t=D.tokoh[s].akar,ada=siapa.includes(s)
      if(s==='lipat'){t.visible=ada&&['halaman','laut'].includes(K.latar);if(K.latar==='laut'){t.position.x=-2.5;t.position.z=-3.6}continue}
      if(ada===t.visible)continue
      if(ada){t.visible=true;if(!cepat)t.position.set(s==='kila'?-3.4:3.4,0,.6);pindahTokoh(s,cepat)}
      else if(cepat)t.visible=false
      else D.jalan(s,s==='kila'?-3.6:3.6,.6,.8).then(()=>{t.visible=false})
    }
  }
  /** Benda sampai di tujuannya: ditaruh di atasnya, di sampingnya, di sekelilingnya, atau masuk ke dalamnya. */
  async function kirim(kode,ke,gaya,cepat){
    const g=benda.get(kode),t=benda.get(ke)
    if(!g||!t)return
    D.atur(g,null);taruhan.add(kode)
    const d=t.userData,n=d.isiKe=(d.isiKe??-1)+1,slot=d.slot?.length?d.slot:slotMainan[ke.split(':')[0]],p=t.position
    const jalan=(a,s=1,masuk=false)=>{const s0=g.scale.x;if(cepat){g.position.set(...a);g.scale.setScalar(s0*s);return}if(s!==1)M.gerak.dari(.45,k=>g.scale.setScalar(max(.001,s0*(1+(s-1)*k))),{atas:g,saat:'ukuran'});return D.ke(g,a,.45,{tinggi:masuk?.55:.3})}
    if(gaya==='samping')await jalan([p.x-.1,0,p.z+.95])
    else if(gaya==='keliling'){const a=PI*(.12+.76*((n+.5)/4)),r=lebar.get(ke)*.7+.55;await jalan([p.x-cos(a)*r,0,p.z+sin(a)*r])}
    else if(slot){
      const [x,y,z,s=1]=slot[min(n,slot.length-1)],b=t.localToWorld(new Vector3(x,y,z))
      D.isi.worldToLocal(b);await jalan(b.toArray(),s*(t.scale.x||1))
      if(g.parent)t.attach(g)
    }else{
      await jalan([p.x,p.y+.35,p.z],.12,true)
      benda.delete(kode);taruhan.delete(kode);D.hapus(g)
    }
    d.terima?.();if(cepat)return
    efek(ke,.45);M.percik(new Vector3(p.x,.5,p.z+.2),{jumlah:7,sebar:.9,naik:1.6})
  }

  // Penunjuk bagi yang belum bisa membaca: gelang cahaya, tangan yang memberi contoh, dan ajakan di atas bendanya.
  const pos=g=>{const a=g.userData.tanda;return a?g.localToWorld(new Vector3(...a)):D.pusat(g)},layar=p=>{const [x,y]=D.diLayar(p),r=L.el.getBoundingClientRect();return [x-r.left,y-r.top]}
  function ajakan(teks,di,turun=0){
    const e=document.createElement('div');e.className='bn-tolong';e.textContent=teks;L.el.append(e)
    const letak=()=>{const p=di();if(!p)return;const [x,y]=layar(p),w=e.offsetWidth/2+8,atas=L.q('.bn-kata').hidden?70:L.q('.bn-kata').offsetTop+L.q('.bn-kata').offsetHeight+e.offsetHeight+18;e.style.translate=`${max(w,min(L.el.clientWidth-w,x))}px ${max(atas,y+turun-max(40,L.el.clientHeight*.065))}px`}
    letak();const t=setInterval(letak,200)
    return {e,lepas(){clearInterval(t);e.remove()}}
  }
  /** Letak tarikan yang diminta, juga dipakai qa/kisah.mjs untuk menggesernya dengan jari. */
  const arah=(dari,ke)=>{if(tunggu)tunggu.arah=()=>[dari,ke].map(f=>{const p=f?.();return p&&D.diLayar(p)})}
  function contoh(dari,ke){
    arah(dari,ke)
    const e=document.createElement('div');e.className='ks-jari';e.innerHTML=jari;L.el.append(e)
    let hidup=true,gerak=null
    const ulang=async()=>{
      await L.tidur(900)
      while(hidup&&!signal.aborted){
        const a=dari(),b=ke?.()
        if(a){
          const [x,y]=layar(a),[x1,y1]=b?layar(b):[x,y],T=(p,q,s)=>`translate(${p-14}px,${q-4}px) scale(${s})`
          gerak=e.animate?.(b?[{opacity:0,transform:T(x,y,1.25)},{opacity:1,transform:T(x,y,1),offset:.18},{opacity:1,transform:T(x1,y1,1),offset:.8},{opacity:0,transform:T(x1,y1,1.2)}]:[{opacity:0,transform:T(x,y,1.3)},{opacity:1,transform:T(x,y,1.15),offset:.3},{opacity:1,transform:T(x,y,.92),offset:.5},{opacity:1,transform:T(x,y,1.12),offset:.7},{opacity:0,transform:T(x,y,1.2)}],{duration:b?1900:1300,easing:'ease-in-out'})
          await L.tidur(b?1900:1300)
        }
        await L.tidur(2600)
      }
    }
    ulang()
    return {sembunyi(){gerak?.cancel();hidup=false},lepas(){hidup=false;gerak?.cancel();e.remove()}}
  }
  const suara=b=>{if(b.clip&&!document.hidden)sound.dialogue(L.q('.bn-ulang'),b,true)}
  const gelang=(x,z,r,hijau)=>D.pendar(x,dasarLaut(x,z)?-.2:.035,z,r,{pola:'cincin',kuat:hijau?1.9:1.5,warna:hijau?'#8ff0c8':'#ffcf7a'})
  const batas=p=>{p.x=max(-2.2,min(2.2,p.x));p.z=max(K.latar==='laut'?-4.4:-1.5,min(2.1,p.z));return p}
  /** Rangka satu giliran anak. atur({sisa,beres}) memasang kendali dan mengembalikan bantu(). */
  function giliran(l,atur){
    return new Promise(ok=>{
      const sisa=[];let usai=false
      const tutup=()=>{usai=true;for(const f of sisa.splice(0))f?.();tunggu=null;tombolMaju()}
      const beres=()=>{if(usai)return;tutup();ok(true)}
      tunggu={l,jenis:l.jenis,batal(){if(usai)return;tutup();ok(false)},bantu(){}}
      tunggu.bantu=atur({sisa,beres,mati:()=>usai})||(()=>{})
      tombolMaju()
    })
  }
  const denyut=(sisa,g)=>{const s=g.userData.besar||g.scale.x||1,lepas=M.ambien(t=>g.scale.setScalar(s*(1+.045*sin(t*4))));sisa.push(()=>{lepas?.();g.scale.setScalar(s)})}
  const hore=p=>{sound.play('right');M.percik(p,{jumlah:14,sebar:1.6,naik:2.2})}
  const penanda=(x,z)=>D.rakit(r=>r.pasang('kuningan',tabung(.13,.1,.06,{sisi:16})).pasang('lampu',bola(.12,{sisi:16}),{y:.07,bahan:{terang:2.2}}).pasang('kuningan',cincin(.12,.018,{sisi:18,ruas:6}),{y:.17}),{x,y:dasarLaut(x,z),z,s:1.25})

  const lakukan={
    ketuk:l=>giliran(l,({sisa,beres,mati})=>{
      const orang=D.tokoh[l.benda],g=orang?.akar||benda.get(l.benda)
      let n=0,kunci=0
      if(!g)return beres()
      const r=orang?.8:lebar.get(l.benda)*1.7,di=()=>orang?g.position.clone().setY(1.5):pos(g),e=ajakan(l.ajakan.text,()=>orang?g.position.clone().setY(1.9):langit.has(l.benda)?di():D.kotak(g).getCenter(new Vector3()).setY(D.kotak(g).max.y),langit.has(l.benda)?150:0),c=contoh(()=>orang?g.position.clone().setY(.8):di())
      suara(l.ajakan);if(!hias.has(l.benda))sisa.push(gelang(g.position.x,g.position.z,r));sisa.push(e.lepas,c.lepas)
      const satu=async()=>{
        if(mati()||performance.now()-kunci<260)return
        kunci=performance.now();n++;c.sembunyi()
        if(orang){D.senang(l.benda,1);bunyi.main('pegas',{kuat:.35})}else main(l.benda,.6)
        if(l.sasaran)tahap(l.sasaran,l.dari+(l.sampai-l.dari)*n/l.kali,.35)
        e.e.hidden=n>=l.kali
        if(l.kali>1)e.e.textContent=n+' dari '+l.kali
        if(n>=l.kali){const kunci2=tunggu;D.ketukTokoh=null;await L.tidur(orang?900:700);if(tunggu===kunci2){if(!orang)hore(di());beres()}}
      }
      if(orang){D.ketukTokoh=k=>{if(k===l.benda&&n<l.kali)satu()};sisa.push(()=>{D.ketukTokoh=null})}
      else{D.atur(g,{jangkau:70,ketuk:()=>n<l.kali&&satu()});sisa.push(()=>biasa(l.benda))}
      return ()=>n<l.kali&&satu()
    }),
    geser:l=>giliran(l,({sisa,beres,mati})=>{
      const g=benda.get(l.benda),r=lebar.get(l.benda),y=dasarLaut(l.x,l.z,l.benda)||(l.benda==='bahtera'?g.position.y:0)
      if(!g)return beres()
      const e=ajakan(l.ajakan.text,()=>pos(g)),c=contoh(()=>pos(g),()=>new Vector3(l.x,y+.3,l.z))
      suara(l.ajakan);denyut(sisa,g);sisa.push(D.pendar(l.x,y+.05,l.z,r*1.6,{pola:'cincin',kuat:1.9,warna:'#8ff0c8'}),D.pendar(l.x,y+.045,l.z,r*1.1,{kuat:.5,warna:'#8ff0c8'}),e.lepas,c.lepas)
      const sampai=async()=>{if(mati())return;D.atur(g,null);e.e.hidden=true;await D.ke(g,[l.x,y,l.z],.5,{tinggi:/^(perahu|bahtera|kapal)/.test(l.benda)?0:.2});if(mati())return;efek(l.benda,.5);hore(pos(g));await L.tidur(350);beres()}
      D.atur(g,{jangkau:76,ketuk(){sound.play('take')},tarik:{angkat:/^(perahu|bahtera)/.test(l.benda)?.03:.28,batas,mulai(){sound.play('take');e.e.hidden=true;c.sembunyi()},lepas(p,{turun,e:ev}){const [x,y1]=D.diLayar(new Vector3(l.x,y+.05,l.z));if(hypot(p.x-l.x,p.z-l.z)<.95||hypot(ev.clientX-x,ev.clientY-y1)<max(60,innerWidth*.12))sampai();else{turun();e.e.hidden=false;sound.play('place')}}}})
      sisa.push(()=>biasa(l.benda))
      return sampai
    }),
    antar:l=>giliran(l,({sisa,beres,mati})=>{
      const sisaBarang=l.barang.filter(b=>benda.has(b)&&!taruhan.has(b)),satuSatu=l.tujuan.length===l.barang.length&&l.barang.length>1
      let bebas=satuSatu?l.tujuan.filter(t=>benda.has(t)&&benda.get(t).userData.isiKe===undefined):l.tujuan.filter(t=>benda.has(t)),sibuk=0
      if(!sisaBarang.length||!bebas.length)return beres()
      const cincinTuju=new Map(),e=ajakan(l.ajakan.text,()=>sisaBarang[0]&&pos(benda.get(sisaBarang[0]))),c=contoh(()=>sisaBarang[0]&&pos(benda.get(sisaBarang[0])),()=>bebas[0]&&pos(benda.get(bebas[0])))
      suara(l.ajakan);sisa.push(e.lepas,c.lepas,()=>{for(const f of cincinTuju.values())f();for(const b of l.barang)if(benda.has(b)&&!taruhan.has(b))biasa(b)})
      for(const t of bebas){const g=benda.get(t);cincinTuju.set(t,D.pendar(g.position.x,g.position.y+.04,g.position.z,lebar.get(t)*1.75,{pola:'cincin',kuat:1.8,warna:'#8ff0c8'}))}
      const antarkan=async(b,t)=>{
        if(mati()||!sisaBarang.includes(b))return
        sisaBarang.splice(sisaBarang.indexOf(b),1);sibuk++;e.e.hidden=true
        if(satuSatu){bebas=bebas.filter(x=>x!==t);cincinTuju.get(t)?.();cincinTuju.delete(t)}
        sound.play('place');await kirim(b,t,l.gaya);sibuk--
        if(mati())return
        if(!sisaBarang.length&&!sibuk){hore(pos(benda.get(t)||D.tokoh.kila.akar));await L.tidur(450);return beres()}
        e.e.textContent=sisaBarang.length+' lagi';e.e.hidden=false
      }
      const terdekat=(p,ev)=>{
        let hasil=null,dekat=Infinity
        for(const t of bebas){
          const g=benda.get(t),a=hypot(p.x-g.position.x,p.z-g.position.z)/(lebar.get(t)+.55),[x,y]=D.diLayar(pos(g)),s=ev?hypot(ev.clientX-x,ev.clientY-y)/max(62,innerWidth*.13):9,d=min(a,s)
          if(d<1&&d<dekat){dekat=d;hasil=t}
        }
        return hasil
      }
      for(const b of sisaBarang){
        const g=benda.get(b)
        D.atur(g,{jangkau:60,ketuk(){sound.play('take');g.userData.aksi?.()},tarik:{batas,mulai(){sound.play('take');e.e.hidden=true;c.sembunyi()},lepas(p,{kembali,e:ev}){const t=terdekat(p,ev);if(t)antarkan(b,t);else{kembali();sound.play('place');e.e.hidden=false}}}})
      }
      return ()=>sisaBarang.length&&bebas.length&&antarkan(sisaBarang[0],bebas[0])
    }),
    tuju:l=>giliran(l,({sisa,beres,mati})=>{
      const g=benda.get(l.benda),rumah=g.position.clone(),sisaTuju=l.tujuan.filter(t=>benda.has(t)&&!benda.get(t).userData.terisi),cincinTuju=new Map()
      let sibuk=false
      if(!sisaTuju.length)return beres()
      const e=ajakan(l.ajakan.text,()=>pos(g)),c=contoh(()=>pos(g),()=>sisaTuju[0]&&pos(benda.get(sisaTuju[0])))
      suara(l.ajakan);sisa.push(e.lepas,c.lepas,()=>{for(const f of cincinTuju.values())f();biasa(l.benda)})
      for(const t of sisaTuju){const p=benda.get(t).position;cincinTuju.set(t,D.pendar(p.x,.04,p.z,lebar.get(t)*1.8,{pola:'cincin',kuat:1.8,warna:'#8ff0c8'}))}
      const isi=async t=>{
        if(mati()||sibuk)return
        sibuk=true;e.e.hidden=true
        const a=benda.get(t),p=a.position,kanan=p.x+.62>2.1?-1:1
        g.scale.x=abs(g.scale.x)*kanan
        await D.ke(g,[p.x+.62*kanan,.12,p.z+.1],.4,{tinggi:.35});if(mati())return
        efek(l.benda,.6);await g.userData.tuang?.();if(mati())return
        a.userData.terisi=true;sisaTuju.splice(sisaTuju.indexOf(t),1);cincinTuju.get(t)?.();cincinTuju.delete(t)
        if(/^kendi/.test(t))tahap(t,1,.4);else a.userData.aksi?.()
        sound.play('right');sibuk=false
        if(!sisaTuju.length){g.scale.x=abs(g.scale.x);await D.ke(g,rumah.toArray(),.5,{tinggi:.3});return beres()}
        e.e.textContent=sisaTuju.length+' lagi';e.e.hidden=false
      }
      D.atur(g,{jangkau:70,jika:()=>!sibuk&&!!sisaTuju.length,ketuk(){sound.play('take')},tarik:{batas,mulai(){sound.play('take');e.e.hidden=true;c.sembunyi()},lepas(p,{turun,e:ev}){
        const t=sisaTuju.map(t=>{const b=benda.get(t),[x,y]=D.diLayar(pos(b));return [t,min(hypot(p.x-b.position.x,p.z-b.position.z)/1.05,hypot(ev.clientX-x,ev.clientY-y)/70)]}).sort((a,b)=>a[1]-b[1])[0]
        if(t?.[1]<1)isi(t[0]);else{turun();e.e.hidden=false}
      }}})
      return ()=>sisaTuju.length&&isi(sisaTuju[0])
    }),
    bolak:l=>giliran(l,({sisa,beres,mati})=>{
      const [a,b]=l.tujuan.map(t=>benda.get(t)),di=g=>[g.position.x*.82,g.position.z+.95],o=penanda(...di(a)),c=contoh(()=>pos(o),()=>{const [x,z]=di(n%2?a:b);return new Vector3(x,.2,z)})
      let n=0,sibuk=false,lepas=null
      const e=ajakan(l.ajakan.text,()=>pos(n%2?a:b).setY(1.3)),pendar=D.pendar(0,.05,0,.6,{kuat:.8},o)
      const tandai=()=>{lepas?.();const [x,z]=di(n%2?a:b);lepas=D.pendar(x,.035,z,.62,{pola:'cincin',kuat:1.9,warna:'#8ff0c8'})}
      const lari=async()=>{
        if(mati()||sibuk)return
        sibuk=true;c.sembunyi();const [x,z]=di(n%2?a:b)
        const p=o.position.clone();await M.gerak.dari(.75,(_,k)=>{o.position.set(p.x+(x-p.x)*k,.12*abs(sin(k*PI*6)),p.z+(z-p.z)*k+.35*sin(k*PI))},{ease:'rata',atas:o});if(mati())return
        n++;sibuk=false;bunyi.main('plup',{kuat:.4,laju:1+n*.05});e.e.textContent=n+' dari '+l.kali
        if(n>=l.kali){hore(pos(o));lepas?.();lepas=null;await L.tidur(700);return beres()}
        tandai()
      }
      suara(l.ajakan);tandai();sisa.push(e.lepas,c.lepas,()=>lepas?.(),()=>D.hapus(o),()=>l.tujuan.forEach(biasa))
      for(const [k,g] of [a,b].entries())D.atur(g,{jangkau:70,ketuk:()=>{if(n%2===(k?0:1))lari()}})
      D.atur(o,{jangkau:60,jika:()=>!sibuk,ketuk:lari,tarik:{batas,mulai(){c.sembunyi()},lepas(p){const [x,z]=di(n%2?a:b);if(hypot(p.x-x,p.z-z)<.95)lari();else{const [q,w]=di(n%2?b:a);D.ke(o,[q,0,w],.3)}}}})
      return lari
    }),
    jejak:l=>giliran(l,({sisa,beres,mati})=>{
      const T=l.titik,y=(x,z)=>dasarLaut(x,z)+(dasarLaut(x,z)?.12:0),o=penanda(...T[0]);o.position.y=y(...T[0])
      let n=0,sibuk=false,tanda=[]
      const jalur=[]
      // Titik kecil di antara tujuan memperlihatkan seluruh jalannya.
      T.forEach(([x,z],k)=>{if(!k)return;const [a,b]=T[k-1],m=max(2,round(hypot(x-a,z-b)/.28));for(let j=1;j<m;j++){const f=j/m,px=a+(x-a)*f,pz=b+(z-b)*f;jalur.push({ke:k,f,lepas:D.pendar(px,y(px,pz)+.045,pz,.1,{kuat:1.25,warna:'#fff0c4'})})}})
      const lukis=()=>{for(const f of tanda)f();tanda=[];const p=T[n+1];if(p)tanda.push(D.pendar(p[0],y(...p)+.05,p[1],.46,{pola:'cincin',kuat:2,warna:'#8ff0c8'}))}
      const e=ajakan(l.ajakan.text,()=>pos(o)),c=contoh(()=>pos(o),()=>T[n+1]&&new Vector3(T[n+1][0],y(...T[n+1])+.15,T[n+1][1]))
      suara(l.ajakan);lukis();D.pendar(0,.05,0,.6,{kuat:.8},o)
      sisa.push(e.lepas,c.lepas,()=>tanda.forEach(f=>f()),()=>jalur.forEach(j=>j.lepas()),()=>D.hapus(o))
      const lewat=()=>{for(const j of jalur)if(j.ke<=n&&!j.sudah){j.sudah=true;j.lepas()}}
      const tiba=async()=>{n++;lewat();lukis();e.e.hidden=true;bunyi.main('balok',{kuat:.22,laju:.9+.08*n});if(n>=T.length-1){D.atur(o,null);hore(pos(o));await L.tidur(500);beres()}}
      // Dasar laut lebih rendah dari pantai. Titik di bawah jari dicari di dasar yang sebenarnya.
      const lantai=q=>{const c=M.kamera.position;let {x,z}=q;for(let j=0;j<5;j++){const k=(c.y-y(x,z))/(c.y-q.y);x=c.x+(q.x-c.x)*k;z=max(-5.6,c.z+(q.z-c.z)*k)}return {x,z}}
      const maju1=async()=>{if(mati()||sibuk||n>=T.length-1)return;sibuk=true;c.sembunyi();const [x,z]=T[n+1],p=o.position.clone(),q=y(x,z);await M.gerak.dari(max(.35,hypot(x-p.x,z-p.z)*.45),(_,k)=>{o.position.set(p.x+(x-p.x)*k,p.y+(q-p.y)*k+.09*abs(sin(k*PI*3)),p.z+(z-p.z)*k)},{ease:'rata',atas:o});sibuk=false;if(!mati())await tiba()}
      D.atur(o,{jangkau:80,jika:()=>!sibuk,ketuk:maju1,tarik:{angkat:.06,batas(p){p.x=max(-2.3,min(2.3,p.x));p.z=max(-5.6,min(2.1,p.z));return p},mulai(){sound.play('take');e.e.hidden=true;c.sembunyi()},
        gerak(q){if(sibuk||mati())return;const t=T[n+1],p=lantai(q);o.position.set(p.x,y(p.x,p.z)+.06,p.z);if(t&&hypot(p.x-t[0],p.z-t[1])<.42)tiba()},
        lepas(){if(mati()||n>=T.length-1)return;const [x,z]=T[n];if(hypot(o.position.x-x,o.position.z-z)>.05)D.ke(o,[x,y(x,z),z],.3);e.e.hidden=false}}})
      const lama=D.ketukKosong;D.ketukKosong=(ev,sinar)=>{const t=T[n+1];if(!t)return;const [x,yy]=D.diLayar(new Vector3(t[0],y(...t),t[1]));if(hypot(ev.clientX-x,ev.clientY-yy)<60)maju1()};sisa.push(()=>{D.ketukKosong=lama})
      return maju1
    }),
    urut:l=>giliran(l,({sisa,beres,mati})=>{
      // Benda disentuh menurut urutannya. Bila naskah menyebut alat, alat itu yang digeser ke tiap benda.
      const alat=l.alat&&benda.get(l.alat),rumah=alat?.position.clone(),sisaUrut=[...l.urut],nomor=[]
      let n=0,sibuk=false
      const di=k=>benda.get(k)&&pos(benda.get(k)),e=ajakan(l.ajakan.text,()=>alat?pos(alat):di(sisaUrut[0])),c=alat?contoh(()=>!sibuk&&pos(alat),()=>di(sisaUrut[0])):contoh(()=>!sibuk&&di(sisaUrut[0]))
      const letak=()=>{for(const [b,g] of nomor){const a=g.userData.nomor,[x,y]=layar(a?g.localToWorld(new Vector3(...a)):D.kotak(g).getCenter(new Vector3()).setY(D.kotak(g).max.y+.22));b.style.translate=`calc(${x}px - 50%) calc(${y}px - 50%)`}},jam=setInterval(letak,200)
      suara(l.ajakan);sisa.push(e.lepas,c.lepas,()=>{clearInterval(jam);for(const [b] of nomor)b.remove();l.urut.forEach(biasa);if(alat){alat.scale.x=abs(alat.scale.x);biasa(l.alat);D.ke(alat,rumah.toArray(),.4,{tinggi:.3})}})
      const coba=async k=>{
        if(mati()||sibuk||!sisaUrut.includes(k))return
        sibuk=true;c.sembunyi();e.e.hidden=true
        const g=benda.get(k)
        if(alat){
          const p=pos(g),kanan=p.x+.62>2.1||p.x<-.05?-1:1
          alat.scale.x=abs(alat.scale.x)*kanan
          await D.ke(alat,[p.x+.62*kanan,max(0,p.y-.45),p.z+.15],.4,{tinggi:.3});if(mati())return
        }
        if(k!==sisaUrut[0]){
          bunyi.main('klik',{kuat:.4})
          if(alat)await D.ke(alat,rumah.toArray(),.4,{tinggi:.3})
          if(mati())return
          await L.ucap(l.umpan,{manual:true});if(mati())return
          sibuk=false;e.e.hidden=false
          return
        }
        if(alat){efek(l.alat,.6);await alat.userData.tuang?.();if(mati())return}
        sisaUrut.shift();n++;main(k,.5);D.atur(g,null)
        if(l.urut.length>2){const b=document.createElement('b');b.className='ks-nomor';b.textContent=n;L.el.append(b);nomor.push([b,g]);letak()}
        if(!sisaUrut.length){hore(di(k));await L.tidur(900);return beres()}
        sound.play('right');sibuk=false;e.e.textContent=n+' dari '+l.urut.length;e.e.hidden=false
      }
      for(const k of l.urut)D.atur(benda.get(k),{jangkau:70,jika:()=>!sibuk,ketuk:()=>coba(k)})
      if(alat)D.atur(alat,{jangkau:70,jika:()=>!sibuk,ketuk(){sound.play('take')},tarik:{batas,mulai(){sound.play('take');e.e.hidden=true;c.sembunyi()},lepas(p,{turun,e:ev}){
        const [k,d]=sisaUrut.map(k=>{const [x,y]=D.diLayar(di(k));return [k,hypot(ev.clientX-x,ev.clientY-y)]}).sort((a,b)=>a[1]-b[1])[0]
        if(d<max(70,innerWidth*.14))coba(k);else{turun();e.e.hidden=false}
      }}})
      // Untuk qa/kisah.mjs: benda yang belum gilirannya, dan berapa yang sudah.
      Object.assign(tunggu,{lain:()=>!sibuk&&sisaUrut.length>1?D.diLayar(di(sisaUrut.at(-1))):null,sudah:()=>n})
      return ()=>!sibuk&&sisaUrut.length&&coba(sisaUrut[0])
    }),
    susun:l=>giliran(l,({sisa,beres,mati})=>{
      let n=0,urut=acak(l.potong.length,i+3);if(urut.every((v,k)=>v===k))urut=urut.reverse()
      panel.className='ks-panel ks-susun';panel.hidden=false
      panel.innerHTML=`<div class="ks-baris">${l.potong.map(()=>'<span></span>').join('')}</div><div class="ks-potong">${urut.map(k=>`<button data-k="${k}">${escapeText(l.potong[k])}</button>`).join('')}</div>`
      const pasang=async b=>{
        if(mati()||n>=l.potong.length)return
        const s=panel.querySelectorAll('.ks-baris span')[n];s.textContent=l.potong[n];s.className='isi';b.disabled=true;n++;sound.play('place')
        if(n===l.potong.length){panel.classList.add('ks-ya');sound.play('right');await L.tidur(1300);beres()}
      }
      panel.onclick=ev=>{const b=ev.target.closest('button');if(!b)return;sound.prepare();if(l.potong[b.dataset.k]===l.potong[n])pasang(b);else{b.classList.remove('ks-goyang');void b.offsetWidth;b.classList.add('ks-goyang');bunyi.main('klik',{kuat:.4})}}
      sisa.push(()=>{panel.onclick=null;tutupPanel()})
      return ()=>pasang(panel.querySelector(`.ks-potong [data-k="${n}"]:not(:disabled)`))
    }),
    pilih:l=>giliran(l,({sisa,beres,mati})=>{
      let giliranSuara=0,pilih=false
      const urut=acak(l.pilihan.length,i+id.charCodeAt(1)*3)
      panel.className='ks-panel ks-pilih';panel.hidden=false
      panel.innerHTML=urut.map(k=>`<button data-k="${k}">${escapeText(l.pilihan[k].jawab.text)}</button>`).join('')
      const tombol=k=>panel.querySelector(`[data-k="${k}"]`)
      // Pertanyaan lalu tiap pilihan dibacakan. Sentuhan anak menghentikannya.
      const bacakan=async()=>{const g=++giliranSuara;if(await L.ucap(l.tanya,{manual:true})===false)return;for(const k of urut){const p=l.pilihan[k];if(g!==giliranSuara||mati())return;if(!p.jawab.clip)continue;tombol(k)?.classList.add('ks-baca');await sound.dialogue(L.q('.bn-ulang'),p.jawab,true);tombol(k)?.classList.remove('ks-baca')}}
      const jawab=async k=>{
        if(mati()||pilih)return
        const p=l.pilihan[k],b=tombol(k),g=++giliranSuara;L.diam();panel.querySelectorAll('.ks-baca').forEach(x=>x.classList.remove('ks-baca'))
        if(p.benar){
          pilih=true;b.classList.add('ks-ya');sound.play('right');for(const s of ['kila','tera'])if(D.tokoh[s].akar.visible)D.senang(s,1)
          await L.tidur(350);if(mati())return;panel.classList.add('ks-reda');await L.ucap(p.umpan,{manual:true})
          if(!mati()&&g===giliranSuara){await L.tidur(250);beres()}
        }else{
          b.classList.add('ks-bukan');bunyi.main('klik',{kuat:.4});await L.ucap(p.umpan,{manual:true})
          if(!mati()&&g===giliranSuara)b.disabled=true
        }
      }
      panel.onclick=ev=>{const b=ev.target.closest('button');if(b){sound.prepare();jawab(+b.dataset.k)}}
      sisa.push(()=>{giliranSuara++;panel.onclick=null;tutupPanel()})
      bacakan()
      let sudah=0
      return ()=>{const k=l.pilihan.findIndex(p=>p.benar);if(pilih){giliranSuara++;L.diam();return beres()}if(sudah++||M.uji)jawab(k);else tombol(k).classList.add('ks-petunjuk')}
    }),
    pilah:l=>giliran(l,({sisa,beres,mati})=>{
      const Z=l.zona,tiga=Z.length>2,X=tiga?[-1.34,0,1.34]:[-1.05,1.05],zp=1.45,isi=Z.map(()=>0),pads=Z.map((z,k)=>D.rakit(r=>r.pasang('mainan',tabung(.66,.62,.09,{sisi:40}),{warna:warnaZona[k]}).pasang('mainan',tabung(.55,.55,.02,{sisi:36}),{y:.09,warna:'#fff6e4'}),{x:X[k],z:zp,s:tiga?.86:1})),alas=D.rakit(r=>r.pasang('mainan',tabung(.5,.44,.16,{sisi:34}),{warna:'#fff1d0'}).pasang('mainan',tabung(.52,.52,.05,{sisi:34}),{y:.15,warna:'#f3b83a'}),{z:-.35})
      const label=Z.map((z,k)=>{const b=document.createElement('button');b.className='ks-zona';b.style.background=warnaZona[k];b.textContent=z.nama.text;b.dataset.zona=k;L.el.append(b);b.onclick=()=>{sound.prepare();coba(k)};return b})
      const letak=()=>label.forEach((b,k)=>{const di=k=>layar(new Vector3(X[k],0,zp+.62)),[x,y]=di(k);b.style.maxWidth=di(1)[0]-di(0)[0]-6+'px';const w=b.offsetWidth/2+4,s=L.el.clientWidth;b.style.translate=`${max(w,min(s-w,x))}px ${min(L.el.clientHeight-b.offsetHeight-74,y)}px`})
      letak();const jam=setInterval(letak,200)
      let n=-1,kini=null,sibuk=true,semua=[],c=null,g0=0
      const berikut=async()=>{
        n++
        if(n>=l.barang.length){sound.play('right');await L.tidur(600);return beres()}
        const b=l.barang[n];kini=buatBenda(M,b.benda,1,{polos:D.polos});semua.push(kini);D.tambah(kini,[0,.2,-.35]);D.muncul(kini);bunyi.main('plup',{kuat:.35})
        D.atur(kini,{jangkau:80,jika:()=>!sibuk,ketuk(){kini.userData.aksi?.();L.ucap(b.kata,{manual:true})},tarik:{bidang:'layar',mulai(){sound.play('take');c?.sembunyi()},lepas(p,{e:ev,awal}){
          const k=label.map((e,k)=>{const r=e.getBoundingClientRect(),[x,y]=D.diLayar(new Vector3(X[k],.1,zp));return [k,min(hypot(ev.clientX-x,ev.clientY-y),hypot(ev.clientX-(r.left+r.right)/2,ev.clientY-(r.top+r.bottom)/2))]}).sort((a,b)=>a[1]-b[1])[0]
          if(k[1]<max(70,innerWidth*.12))coba(k[0]);else D.ke(kini,[0,.2,-.35],.35)
        }}})
        sibuk=false
        const benar=Z.findIndex(z=>b.zona[z.kode].ya)
        if(!n){c=contoh(()=>pos(kini),()=>new Vector3(X[0],.2,zp));sisa.push(c.lepas)}
        arah(()=>!sibuk&&pos(kini),()=>new Vector3(X[benar],.2,zp))
        await L.ucap(b.kata,{manual:true})
      }
      const coba=async k=>{
        if(mati()||sibuk||!kini)return
        sibuk=true;c?.sembunyi();const g=++g0,h=l.barang[n].zona[Z[k].kode],b=kini
        await D.ke(b,[X[k]+(isi[k]%2?.2:-.2)*(isi[k]>0),.11,zp-.05+.12*(isi[k]%2)],.4,{tinggi:.4});if(mati())return
        if(h.ya){D.atur(b,null);isi[k]++;const s=b.scale.x;M.gerak.dari(.3,t=>b.scale.setScalar(s*(1-.38*t)),{atas:b,saat:'ukuran'});hore(pos(b));await L.ucap(h.umpan,{manual:true});if(!mati()&&g===g0){await L.tidur(250);if(!mati())berikut()}}
        else{bunyi.main('klik',{kuat:.4});await L.ucap(h.umpan,{manual:true});if(mati())return;await D.ke(b,[0,.2,-.35],.45,{tinggi:.4});sibuk=false}
      }
      sisa.push(()=>{clearInterval(jam);label.forEach(b=>b.remove());for(const g of [...pads,alas,...semua])D.hapus(g)})
      ;(async()=>{for(const [k,z] of Z.entries()){if(!z.nama.clip||mati())break;label[k].classList.add('ks-baca');await sound.dialogue(L.q('.bn-ulang'),z.nama,true);label[k].classList.remove('ks-baca')}if(!mati())berikut()})()
      return ()=>{if(sibuk||n<0||n>=l.barang.length)return void(L.diam());const k=Z.findIndex(z=>l.barang[n].zona[z.kode].ya);coba(k)}
    })
  }

  /** Terapkan hasil satu langkah tanpa gerak, untuk melanjutkan dari awal sebuah bagian. */
  function langsung(l){
    if(l.jenis==='tambah')taruh(l,true)
    else if(l.jenis==='hapus')cabut(l.benda,true)
    else if(l.jenis==='tahap')tahap(l.benda,l.ke)
    else if(l.jenis==='sikap')benda.get(l.benda)?.userData.sikap(l.ke)
    else if(l.jenis==='tokoh')tokoh(l.siapa,true)
    else if(l.jenis==='waktu')keWaktu(l.ke)
    else if(l.jenis==='cuaca')keCuaca(l.apa,l.ke)
    else if(l.jenis==='jalan'){D.tokoh[l.siapa].akar.position.set(l.x,0,l.z)}
    else if(l.jenis==='ketuk'&&l.sasaran)tahap(l.sasaran,l.sampai)
    else if(l.jenis==='geser'){const g=benda.get(l.benda);g?.position.set(l.x,l.benda==='bahtera'?g.position.y:dasarLaut(l.x,l.z,l.benda),l.z)}
    else if(l.jenis==='antar'){const t=[...l.tujuan];for(const b of l.barang)kirim(b,t.length===l.barang.length&&t.length>1?l.tujuan[l.barang.indexOf(b)]:t[0],l.gaya,true)}
    else if(l.jenis==='tuju')for(const t of l.tujuan){const g=benda.get(t);if(g){g.userData.terisi=true;if(/^kendi/.test(t))tahap(t,1)}}
  }
  function kosongkan(){
    tunggu?.batal();L.diam();tutupPanel();henti?.stop?.()
    // Benda yang menempel pada benda lain ikut terhapus bersama induknya.
    for(const [k,g] of [...benda])if(g.parent!==D.isi)benda.delete(k)
    for(const g of benda.values())D.hapus(g)
    benda.clear();taruhan.clear();lebar.clear();cuaca={hujan:0,banjir:0};lukisCuaca();keWaktu(K.tetap?'pagi':K.waktu)
    for(const s of ['kila','tera','lipat']){D.tokoh[s].akar.visible=false;M.gerak.hentikan?.(D.tokoh[s].akar)}
  }
  function susunSampai(ke){kosongkan();for(let k=0;k<ke;k++)langsung(langkah[k]);M.bangun(3)}

  async function jalan(dari=i){
    const p=++putaran,batal=()=>p!==putaran||signal.aborted
    i=dari
    while(i<langkah.length){
      if(batal())return
      maju()
      const l=langkah[i]
      if(l.jenis==='kata'){
        const ok=await L.ucap(l.baris,{manual:true})
        if(batal()||ok===false)return
        await L.tidur(l.baris.role==='guru'?380:260)
      }else if(l.jenis==='babak'){
        ctx.save({babak:l.no})
        plang.textContent=l.judul;plang.hidden=false;plang.classList.remove('ks-lewat');void plang.offsetWidth;plang.classList.add('ks-lewat')
        await L.tidur(l.no?1100:700)
      }else if(l.jenis==='tambah'){taruh(l);await L.tidur(170)}
      else if(l.jenis==='hapus'){cabut(l.benda);await L.tidur(120)}
      else if(l.jenis==='tahap'){tahap(l.benda,l.ke,l.detik);await L.tidur(min(1400,l.detik*450))}
      else if(l.jenis==='sikap'){benda.get(l.benda)?.userData.sikap(l.ke,l.detik);await L.tidur(l.detik*900)}
      else if(l.jenis==='gerak'){main(l.benda);await L.tidur(1200)}
      else if(l.jenis==='tokoh'){tokoh(l.siapa);await L.tidur(l.siapa.length?500:150)}
      else if(l.jenis==='jalan'){D.jalan(l.siapa,l.x,l.z);await L.tidur(400)}
      else if(l.jenis==='waktu'){keWaktu(l.ke,l.detik);await L.tidur(min(1500,l.detik*500))}
      else if(l.jenis==='cuaca'){keCuaca(l.apa,l.ke,l.detik);await L.tidur(l.apa==='banjir'?l.detik*700:500)}
      else await lakukan[l.jenis](l)
      if(batal())return
      i++
    }
    maju();ctx.save({babak:0})
    D.rayakan();sound.play('win');await L.tidur(1900)
    if(!batal())ctx.finish({babak:0})
  }
  const babakKini=()=>babak.findLastIndex(b=>b.ke<=i)
  function keBabak(n){putaran++;susunSampai(babak[n].ke);setJeda(false);jalan(babak[n].ke)}
  function lompat(){
    if(tunggu)return tunggu.bantu()
    if(langkah[i]?.jenis==='kata'){putaran++;L.diam();setJeda(false);jalan(i+1)}
  }
  L.bawah.addEventListener('click',e=>{
    const b=e.target.closest('.bn-putar button')
    if(!b)return
    sound.prepare()
    // Tekan sekali mengulang bagian ini. Di awal bagian, tekan lagi untuk ke bagian sebelumnya.
    if(b.matches('[data-mundur]')){const n=max(0,babakKini());keBabak(i-babak[n].ke<3?max(0,n-1):n)}
    if(b.matches('[data-putar]')&&!tunggu){setJeda(!jeda);if(jeda){putaran++;L.diam()}else jalan(i)}
    if(b.matches('[data-lompat]'))lompat()
  },{signal})
  D.ketukTokoh=null
  for(const s of ['kila','tera'])D.tokoh[s].akar.scale.setScalar(.92)
  bunyi.siapkan('plup','taruh','klik',...new Set(langkah.filter(l=>l.jenis==='tambah').map(l=>bunyiUntuk(l.benda))))
  const mulai=Number.isInteger(ctx.state.babak)&&babak[ctx.state.babak]?ctx.state.babak:0
  tombolMaju();susunSampai(babak[mulai].ke)
  await D.mulai()
  if(signal.aborted)return
  if(L.kanvas.bonus)L.kanvas.bonus.game={langkah,babak,benda,taruhan,get ke(){return i},get tunggu(){return tunggu},lompat,keBabak,susunSampai,jeda(){putaran++;L.diam();tunggu?.batal()}}
  jalan(babak[mulai].ke)
  if(navigator.userActivation?.hasBeenActive===false&&!M.uji){putaran++;L.diam();setJeda(true)}
  return ()=>{putaran++;tunggu?.batal();tetes?.()}
}
