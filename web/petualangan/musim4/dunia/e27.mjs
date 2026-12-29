// E27 · Dua roda bertemu. Di dalam kubah yang terbuka separuh: pita panjang di kiri, meja bayangan di kanan.
// Keliling tiap roda sama dengan jumlah klik satu putarannya, jadi lubangnya jatuh persis di kelipatannya.
import {Group,InstancedMesh,Mesh,Object3D,PlaneGeometry,Vector3} from '../../mesin/tiga.mjs'
import {TAU,perakit,kotak,tabung,bubut,bola,cincin,tali,pahat} from '../../mesin/bentuk.mjs'
import * as p from '../../mesin/perabot.mjs'
import {buatLampu,buatSuluh} from '../../mesin/lampu.mjs'
import {rad,latar,terasLayang,awalBabak,sifatAwan,ubinMalam,pelat,diBusur} from '../dunia.mjs'
import naskah from '../e27.mjs'

const {PI,ceil,floor,min,max,abs,sin,cos}=Math
// Pita mulai di (X0,Z0) dan memanjang ke belakang. Meja bayangan berpusat di X1, permukaannya TM, baris pertamanya di ZF.
const X0=-3.9,Z0=4.2,X1=4.2,TM=.7,ZF=2.2,RU=11,PZ=-2,CELAH=158,JINGGA='#ff9a38',BIRU='#4aa6f2'

export default function bangun(M,{selesai}){
  latar(M,{selesai,tanpa:['kubah','sunyi','barat','antena'],biji:8,gumpal:10,langit:{zenit:'#0c0a34',tengah:'#3d3795',ufuk:'#f2a27c',nebula:['#6b4fd0','#c56b9c'],bintang:1.3,lebarUfuk:.16,cahayaLangit:1.05,matahari:{putar:-142,angkat:33,warna:'#ffc98e',kuat:3.1},
    planet:[{putar:1,angkat:8,jari:14,jenis:'samudra',warna:['#2c5fa8','#79b58c','#eef4ff'],udara:'#bfe0ff',biji:4,laju:.002,bulan:[{jari:3.4,orbit:1.8,laju:.2,fase:.4,miring:.34,warna:'#f3e6cf'},{jari:2.3,orbit:2.7,laju:.11,fase:2.6,miring:.2,warna:'#d9b6e6'}]}],
    kabut:{jauh:.0045,rendah:0,surut:.2,mulai:26,warna:'#6f5f9e',cahaya:'#ffb98c'}},awan:{terang:'#cfa9b8',teduh:'#4f4a96'},warna:'#d8b4bf',teduh:'#5d579f'})
  M.aturAir({jenis:'lantai',y:.018,pusat:[0,PZ],bundar:10.4,petak:22,kilap:.3})
  const adegan=M.adegan,R=perakit(M)
  terasLayang(M,R,{z:PZ,r:13,sabuk:[0,10.6],bahan:ubinMalam,pagar:[[62,298]],taman:90,dalam:6})
  // Dinding dan cangkang kubah hanya di belakang, terbuka di celah tempat bulan terlihat.
  R.di({z:PZ},r=>{
    const lapis=j=>Array.from({length:12},(_,i)=>{const a=i/11*66*rad;return [j*cos(a),2.5+8.2*sin(a)*j/RU]}),bilah=(a,b)=>{
      r.pasang('marmer',pelat(RU-.3,RU,2.5,{dari:a,ke:b}),{warna:'#cfc4dc'});r.pasang('kuningan',pelat(RU-.42,RU+.06,.14,{dari:a,ke:b}),{y:2.42})
      r.pasang('cat',bubut([...lapis(RU),...lapis(RU-.16).reverse()],{sisi:max(3,floor((b-a)/7)),mulai:a*rad,busur:(b-a)*rad}),{warna:'#3b3a8c'})
    }
    bilah(78,CELAH-16);bilah(CELAH+16,282)
    for(const a of [78,95,112,127,CELAH-16,CELAH+16,192,210,228,246,264,282])r.pasang('kuningan',tali(lapis(RU-.2).map(([x,y])=>[x*sin(a*rad),y,x*cos(a*rad)]),{r:.085,sisi:7,ruas:16}))
    for(const a of [95,112,192,210,228,246]){const [x,,z]=diBusur(RU-.32,a);p.bukaan(r,{jenis:'jendela',l:.9,t:1.6,tebal:.14,x,z,y:.45,ry:a*rad+PI,nyala:true})}
  })
  const tiang=[[-7.6,2.8],[-.2,-5.6],[8.6,2.6]].map(([x,z],i)=>p.tiangLentera(R,{x,z,ry:i%2?PI:0,tinggi:2.5,nyala:null}))

  // Lemari laci panjang di sisi pita ---------------------------------------------------------------------------
  R.pasang('kayuGelap',kotak(.95,.86,15.4,{r:.05,serat:'z'}),{x:X0+1.72,z:Z0-8.2});R.pasang('kuningan',kotak(1.05,.07,15.5,{r:.02,serat:'z'}),{x:X0+1.72,y:.84,z:Z0-8.2})
  for(let i=0;i<17;i++){R.pasang('kayuMuda',kotak(.82,.03,.72,{r:.01}),{x:X0+1.72,y:.9,z:Z0-1-i*.9});R.pasang('kuningan',bola(.07,{sisi:9}),{x:X0+1.72,y:.94,z:Z0-1-i*.9})}
  // Meja bayangan, tangganya di kiri, papan bingkai di belakangnya.
  R.pasang('marmer',kotak(6.2,TM-.1,6.3,{r:.07}),{x:X1,z:-.55,warna:'#d9cfe0'});R.pasang('cat',kotak(6.3,.1,6.4,{r:.03}),{x:X1,y:TM-.1,z:-.55,warna:'#2c2968'})
  for(let i=0;i<3;i++)R.pasang('marmer',kotak(.4,.2+.2*i,1.3,{r:.03}),{x:X1-4.1+.38*i,z:-2.35})
  R.pasang('kayuGelap',kotak(6,2.3,.18,{r:.06}),{x:X1,y:1.15,z:-4.1});R.pasang('kuninganTempa',kotak(6.2,.14,.3,{r:.04}),{x:X1,y:3.42,z:-4.1});for(const s of [-1,1])R.pasang('kuningan',tabung(.09,.08,3.6,{sisi:9}),{x:X1+s*2.9,z:-4.1})
  // Peti terkunci di depan meja.
  R.di({x:X1-2.3,z:3.55},r=>{r.pasang('kayu',kotak(1.3,.62,.9,{r:.05}));for(const x of [-.5,.5])r.pasang('kuningan',kotak(.1,.66,.96,{r:.02}),{x})})
  R.jadi(adegan,{nama:'dalam kubah'})
  const lampu=tiang.map(t=>buatLampu(M,{di:t,s:.8,nyala:1,pendar:1}))
  buatSuluh(M,{di:[X0,5.4,2],warna:'#ffcf94',kuat:26,jarak:14});buatSuluh(M,{di:[X1,5.6,1.2],warna:'#ffd9a4',kuat:26,jarak:13})
  const tutupPeti=new Group();{const r=perakit(M,{ao:false});r.pasang('kayu',kotak(1.36,.18,.96,{r:.05}),{z:.48});for(const x of [-.5,.5])r.pasang('kuningan',kotak(.1,.22,1,{r:.02}),{x,z:.48});r.pasang('kuninganTempa',bola(.11,{sisi:10}),{y:-.02,z:.98});r.jadi(tutupPeti,{nama:'tutup peti',diam:false})}
  tutupPeti.position.set(X1-2.3,.62,3.1);adegan.add(tutupPeti)
  const isiPeti=new Group();{const r=perakit(M,{ao:false});for(const [i,n] of [4,6,9].entries()){r.pasang('kuningan',cincin(.34,.04,{sisi:26,ruas:6}),{x:-.36+i*.36,y:.62,z:0,rx:PI/2,rz:.2*i-.2});for(let k=0;k<n;k++)r.pasang('kuningan',kotak(.018,.34,.018,{r:0}),{x:-.36+i*.36,y:.66,rz:TAU*k/n,s:1});r.pasang('kaca',tabung(.33,.33,.02,{sisi:26}).rotateX(PI/2),{x:-.36+i*.36,y:.66})}r.jadi(isiPeti,{nama:'cakram',diam:false})}
  isiPeti.position.set(X1-2.3,.1,3.55);isiPeti.visible=false;adegan.add(isiPeti)
  const bukaPeti=(n,langsung)=>{isiPeti.visible=!!n;const a=tutupPeti.rotation.x,b=n?-1.9:0;if(langsung)tutupPeti.rotation.x=b;else M.gerak.dari(.8,k=>{tutupPeti.rotation.x=a+(b-a)*k},{ease:'pantul',atas:tutupPeti})}

  M.benda.daftarkan('pasak',r=>{
    for(const s of [-1,1]){r.pasang('kuningan',tabung(.1,.085,.6,{sisi:12}),{x:s*.55});r.pasang('mainan',tabung(.17,.17,.12,{sisi:16,r:.03}),{x:s*.55,y:.5,warna:s<0?JINGGA:BIRU})}
    r.pasang('kayuMuda',kotak(1.5,.2,.3,{r:.09}),{y:.62});r.pasang('kuningan',cincin(.2,.05,{sisi:20,ruas:7}),{y:1,rx:PI/2})
  })

  // Pita, roda dan lubangnya. Disusun ulang tiap varian karena keliling rodanya berbeda ----------------------------
  const stasiun=new Group(),o=new Object3D();adegan.add(stasiun)
  let J=null
  function susunRoda(v){
    if(J?.v===v)return
    for(const m of [...stasiun.children])stasiun.remove(m)
    const {kecil,besar,ujung}=awalBabak(naskah,'jejak',v).b,S=ujung<30?.45:ujung<40?.37:.34,r=perakit(M,{ao:false}),pj=ujung*S+1,z=k=>Z0-k*S
    r.pasang('kertas',kotak(2.06,.07,pj,{r:.01}),{x:X0,z:Z0-pj/2+.5,warna:'#f1e2c2'});for(const s of [-1,1])r.pasang('kuningan',kotak(.09,.16,pj+.1,{r:.02,serat:'z'}),{x:X0+s*1.08,z:Z0-pj/2+.5})
    r.pasang('mainan',kotak(2,.02,.09,{r:0}),{x:X0,y:.065,z:Z0,warna:'#e4573f'})
    r.jadi(stasiun,{nama:'pita'})
    const deret=(geo,bahan,n,letak)=>{const m=new InstancedMesh(geo,bahan,max(1,n));m.frustumCulled=false;for(let i=0;i<n;i++){letak(i);o.updateMatrix();m.setMatrixAt(i,o.matrix)}stasiun.add(m);return m}
    o.rotation.set(0,0,0);o.scale.setScalar(1)
    deret(kotak(1.94,.008,.02,{r:0}),M.bahan('polos',{warna:'#c3a877'}),ujung,i=>o.position.set(X0,.068,z(i+1)))
    const baris=[[kecil,-1,JINGGA],[besar,1,BIRU]].map(([n,s,w])=>{
      const banyak=floor(ujung/n),rj=n*S/TAU,g=new Group(),b=perakit(M,{ao:false})
      const lubang=deret(tabung(.15,.15,.012,{sisi:18}),M.bahan('polos',{warna:'#1b1440'}),banyak,i=>o.position.set(X0+s*.55,.07,z((i+1)*n))),tepi=deret(cincin(.17,.03,{sisi:20,ruas:5}),M.bahan('mainan',{warna:w}),banyak,i=>o.position.set(X0+s*.55,.06,z((i+1)*n)))
      const angka=Array.from({length:banyak},(_,i)=>{const h=M.angka.tulisan((i+1)*n,{tinggi:.36,warna:s<0?'#ffbe72':'#9fd2ff'});h.rotation.x=-.9;h.position.set(X0+s*1.42-(s>0?0:.02),s>0?.98:.2,z((i+1)*n));stasiun.add(h);return h})
      b.pasang('mainan',tabung(rj,rj,.34,{sisi:36,r:.03}).rotateZ(PI/2),{x:.17,warna:w});b.pasang('kuningan',tabung(rj*.36,rj*.36,.44,{sisi:18}).rotateZ(PI/2),{x:.22})
      b.pasang('mainan',kotak(.36,rj*.62,.09,{r:0}),{y:-rj*.98,warna:'#fff3d6'});b.pasang('mainan',tabung(.1,.1,.09,{sisi:12}),{y:-rj-.05,warna:'#e4573f'})
      b.jadi(g,{nama:'roda',diam:false})
      return {n,rj,lubang,tepi,angka,g,s,w}
    })
    const kereta=new Group(),b=perakit(M,{ao:false}),t=max(baris[0].rj,baris[1].rj)*2+.35
    for(const s of [-1,1]){const q=baris[s<0?0:1];b.pasang('kuninganTempa',kotak(.08,t-q.rj+.1,.12,{r:.02}),{x:s*.9,y:q.rj});b.pasang('kuninganTempa',tabung(.05,.05,.4,{sisi:8}).rotateZ(PI/2),{x:s*.9+.02,y:q.rj+.07});b.pasang('cat',kotak(.86,.5,.12,{r:.05}),{x:s*.52,y:t+.1,z:.1,warna:'#2c2968'})}
    b.pasang('kuninganTempa',kotak(2,.14,.24,{r:.04}),{y:t});b.jadi(kereta,{nama:'kereta roda',diam:false})
    for(const q of baris){q.g.position.set(q.s*.55,q.rj+.07,0);const h=M.angka.tulisan(q.n,{tinggi:.4,warna:q.s<0?'#ffbe72':'#9fd2ff'});h.position.set(q.s*.52,t+.35,.18);kereta.add(q.g,h)}
    stasiun.add(kereta)
    J={v,S,z,ujung,baris,kereta,klik:0}
    // Laci yang meluncur keluar di tempat pasak.
    const laci=new Group(),c=perakit(M,{ao:false});c.pasang('kayu',kotak(1,.42,.62,{r:.03}),{x:.4,y:.24});c.pasang('kuningan',bola(.08,{sisi:10}),{x:.96,y:.4});c.jadi(laci,{nama:'laci',diam:false})
    const harta=new Group(),d=perakit(M,{ao:false});for(let i=0;i<3;i++)d.pasang('lampu',tabung(.13,.13,.05,{sisi:16}),{x:.1+.3*i,y:.68,bahan:{terang:2}});d.jadi(harta,{nama:'isi laci',diam:false});laci.add(harta);stasiun.add(laci)
    J.laci=laci;J.harta=harta
  }
  /** Letakkan kedua roda di klik `k`, dengan lubang yang sudah tercetak sampai `jejak`. */
  function aturRoda(k,jejak){
    J.klik=k;J.kereta.position.set(X0,0,J.z(k))
    for(const q of J.baris){q.g.rotation.x=-k*J.S/q.rj;const n=floor(jejak/q.n+1e-6);q.lubang.count=q.tepi.count=n;q.angka.forEach((h,i)=>{h.visible=i<n})}
  }
  function aturLaci(b,langsung){
    const buka=b.laci!=='tutup',a=J.laci.position.x,ke=X0+(buka?2.05:1.2)
    J.harta.visible=b.laci==='isi'
    if(b.pasak!==null)J.laci.position.z=J.z(b.pasak)
    J.laci.visible=buka
    if(langsung||!buka){J.laci.position.x=ke;return 0}
    M.bunyi?.('pintu');M.gerak.dari(.7,k=>{J.laci.position.x=X0+1.2+(ke-X0-1.2)*k},{ease:'pantul',atas:J.laci});if(b.laci==='isi')M.percik(new Vector3(X0+2.4,1,J.laci.position.z),{jumlah:18,sebar:1.2,naik:1.6})
    return .7
  }
  function pasangJejak(P,jauh){
    const b0=P.konfig.baca0,w=M.sentuh.ambil('w:pita'),v=new Vector3()
    if(w){
      w.titik=()=>v.set(X0,.1,J.z(J.ujung/2));w.jari=J.ujung*J.S/2
      w.ketuk=(cara,p)=>{
        let slot=cara==='kunci'?Math.round(J.klik):-1,dekat=4900
        if(slot<0)for(let i=0;i<=J.ujung;i++){const q=M.sentuh.layar(new Vector3(X0,.1,J.z(i))),d=(q.x-p.x)**2+(q.y-p.y)**2;if(d<dekat){dekat=d;slot=i}}
        if(slot>=0)P.coba({jenis:'pindah',benda:'pasak',ke:'pita',slot})
      }
    }
    return {tampil(r,{awal,baca:b}){
      const g=P.benda('pasak'),a=J.klik,c=b.klik
      jauh.z=J.z(max(b0.temu+4,min(J.ujung,b.jejak+3)))
      if(b.pasak!==null&&g){g.position.y=b.kaki.every(Boolean)?-.02:b.kaki.some(Boolean)?.1:.14;g.rotation.z=b.kaki[0]===b.kaki[1]?0:b.kaki[0]?.15:-.15}
      else if(g)g.rotation.z=0
      if(awal||M.diam){aturRoda(c,b.jejak);aturLaci(b,true);M.kam.ulang?.(false);return}
      let lama=0
      if(a!==c){
        lama=min(2.4,.1*abs(c-a)+.2)
        const dulu=J.baris.map(q=>q.lubang.count)
        let cap=dulu[0]+dulu[1]
        M.gerak.dari(lama,k=>{
          const x=a+(c-a)*k;aturRoda(x,max(min(b.jejak,x),...J.baris.map((q,i)=>dulu[i]*q.n)))
          J.baris.forEach((q,i)=>{if(q.lubang.count<dulu[i]){q.lubang.count=q.tepi.count=dulu[i];q.angka.forEach((h,j)=>{h.visible=j<dulu[i]})}})
          const kini=J.baris[0].lubang.count+J.baris[1].lubang.count
          if(kini>cap){const temu=kini-cap>1||J.baris.every(q=>q.lubang.count*q.n===J.baris[0].lubang.count*J.baris[0].n);cap=kini;M.bunyi?.(temu?'tigaKetuk':'ketuk',{bahan:'logam',kuat:.7});if(temu){M.kam.hentak(.03);M.percik(new Vector3(X0,.4,J.z(J.klik)),{jumlah:14,sebar:1.2,naik:1.4})}}
        },{ease:'halus',atas:J.kereta}).then(()=>aturRoda(c,b.jejak))
        M.bunyi?.('putar');M.kam.ulang()
      }
      return lama+aturLaci(b,false)
    }}
  }

  // Meja bayangan: keping mengalir, Kila mencetak bayangannya ---------------------------------------------------------
  const keping=new InstancedMesh(kotak(1,.42,1,{r:.1}),M.bahan('mainan',{warna:'#ffb23e'}),30),lubangPetak=new InstancedMesh(kotak(1,.06,1,{r:0}),M.bahan('polos',{warna:'#e4573f'}),30)
  for(const m of [keping,lubangPetak]){m.frustumCulled=false;m.castShadow=m.receiveShadow=true;adegan.add(m)}
  const tulisL=M.angka.tulisan('5',{tinggi:.46,warna:'#ffe9bd'}),tulisB=M.angka.tulisan('5',{tinggi:.46,warna:'#9fd2ff'});adegan.add(tulisL,tulisB);tulisL.rotation.x=tulisB.rotation.x=-.8
  const bingkai=[],terbang=new Mesh(new PlaneGeometry(1,1),M.bahan('lampu',{unik:true,warna:'#ffe2a0',pancar:'#ffcf7a',terang:1.1,sisi:2,tanpaBayang:true}));terbang.visible=false;adegan.add(terbang)
  const dinding=new Group();adegan.add(dinding)
  let N=24,q=.23,L=5,letak=[]
  const tujuan=(i,l)=>[X1+(i%l-(l-1)/2)*q,TM,ZF-floor(i/l)*q]
  const tulisPetak=(m,a)=>{a.forEach(([x,y,z],i)=>{o.position.set(x,y,z);o.rotation.set(0,0,0);o.scale.setScalar(q*.9);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.count=a.length;m.instanceMatrix.needsUpdate=true}
  function aturPetak(l,langsung){
    const ke=Array.from({length:N},(_,i)=>tujuan(i,l)),dari=letak.length===N?letak:ke,b=ceil(N/l),akhir=()=>{letak=ke;tulisPetak(keping,ke);tulisPetak(lubangPetak,Array.from({length:l*b-N},(_,i)=>tujuan(N+i,l)))}
    L=l;tulisL.ganti(l);tulisB.ganti(b);tulisL.position.set(X1,TM+.1,ZF+q/2+.36);tulisB.position.set(X1+l*q/2+.4,TM+.1,ZF-(b-1)*q/2)
    if(langsung){akhir();return 0}
    lubangPetak.count=0;M.bunyi?.('seret',{bahan:'batu',kuat:.5})
    M.gerak.dari(.55,(k,t)=>{letak=ke.map((p,i)=>{const e=min(1,max(0,t*1.5-.5*i/N)),s=e*e*(3-2*e),a=dari[i];return [a[0]+(p[0]-a[0])*s,TM+sin(e*PI)*.18,a[2]+(p[2]-a[2])*s]});tulisPetak(keping,letak)},{ease:'rata',atas:keping}).then(akhir)
    return .6
  }
  function susunBingkai(n){
    for(const m of [...dinding.children])dinding.remove(m)
    bingkai.length=0
    const r=perakit(M,{ao:false}),l=min(1.36,5.6/n)
    for(let i=0;i<n;i++){
      const x=X1+(i-(n-1)/2)*l,h=M.angka.tulisan('?',{tinggi:.32,warna:'#ffe9bd',maks:l-.2}),b=new Mesh(terbang.geometry,M.bahan('lampu',{warna:'#ffe2a0',pancar:'#ffc56a',terang:.9,sisi:2,tanpaBayang:true}))
      for(const [a,c,w,t] of [[0,-.56,l-.1,.07],[0,.52,l-.1,.07],[-l/2+.08,-.56,.07,1.15],[l/2-.08,-.56,.07,1.15]])r.pasang('kuningan',kotak(w,t,.1,{r:.015}),{x:x+a,y:2.72+c,z:-3.95})
      h.position.set(x,1.74,-3.94);b.position.set(x,2.72,-3.96);b.visible=false;dinding.add(h,b);bingkai.push({x,h,b,l,sisi:null})
    }
    r.jadi(dinding,{nama:'bingkai'})
  }
  function isiBingkai(bentuk){
    for(const f of bingkai){f.sisi=null;f.b.visible=false;f.h.ganti('?')}
    bentuk.forEach((b,i)=>catat(bingkai[i],b))
  }
  const catat=(f,{sisi,lebar})=>{const t=N/lebar,u=min((f.l-.32)/lebar,.86/t);f.sisi=sisi;f.b.scale.set(lebar*u,t*u,1);f.b.visible=true;f.h.ganti(`${lebar} × ${t}`)}
  async function sorot(k,b,kila){
    kila?.aturCahaya(2);M.bunyi?.('nyala')
    const f=bingkai.find(f=>f.sisi===k.sisi&&k.hasil!=='celah')||bingkai.find(f=>!f.sisi)||bingkai[0],l=k.lebar,t=k.baris,u=min((f.l-.32)/l,.86/t),a=new Vector3(X1,TM+.6,ZF-(t-1)*q/2),c=new Vector3(f.x,2.72,-3.9)
    terbang.visible=true
    await M.gerak.dari(.8,s=>{terbang.position.lerpVectors(a,c,s);terbang.position.y+=sin(s*PI)*.6;terbang.rotation.x=-PI/2*(1-s);terbang.scale.set(l*(q+(u-q)*s),t*(q+(u-q)*s),1)},{ease:'halus',atas:terbang})
    if(k.hasil==='baru'){catat(f,{sisi:k.sisi,lebar:l});M.bunyi?.('letak',{bahan:'kaca'});M.percik(c,{jumlah:14,sebar:.9,naik:1})}
    else if(k.hasil==='sama'){const z=f.b.scale.x*terbang.scale.y>f.b.scale.y*terbang.scale.x?PI/2:0;await M.gerak.dari(.4,s=>{terbang.rotation.z=z*s},{atas:terbang});M.gerak.goyang(f.h,{kuat:.1,detik:.4});M.bunyi?.('letak',{bahan:'kaca',kuat:.6})}
    else{M.bunyi?.('tolak');await M.gerak.dari(.45,s=>{terbang.position.y=2.72-2.4*s;terbang.rotation.z=.5*s},{ease:'masuk',atas:terbang})}
    terbang.visible=false;terbang.rotation.z=0;kila?.aturCahaya(1)
  }

  const muat=v=>{const b=awalBabak(naskah,'petak',v).b;N=b.keping;q=5.55/N;letak=[];susunBingkai(b.bingkai);isiBingkai([]);aturPetak(b.lebar,true);return b}
  return {
    ...sifatAwan,pasca:{...sifatAwan.pasca,pajanan:1},teduh:{pusat:new Vector3(0,0,PZ),jari:11},
    titik:{
      kubah:{di:[-.3,0,6.6],hadap:-22,nama:'dalam kubah',tera:[1.1,0,6.9,-42],kamera:{putar:6,angkat:9,dekat:8,titik:[[-3,.5,2],[3.5,6,-8]]}},
      roda:{di:[X0-2.1,0,Z0-.6],hadap:40,nama:'pita dua roda',tera:[X0-2.15,0,Z0-2.2,30],kamera:{putar:-6,angkat:14,dekat:7,titik:[[X0+1,1,Z0-2]],jelajah:{tegak:{putar:0,angkat:34},rebah:{putar:0,angkat:30}}},ikut:{putar:4,angkat:26,jarak:9}},
      laci:{di:[X1-2.2,TM,-2.35],hadap:12,nama:'meja bayangan',tera:[X1+2.2,TM,-2.35,-12],kamera:{putar:0,angkat:12,dekat:7,titik:[[X1-2.3,.3,3.6],[X1,3.4,-4]],jelajah:{tegak:{putar:4,angkat:32},rebah:{putar:0,angkat:28}}},ikut:{putar:2,angkat:26,jarak:9},
        tanda:{titik:[[.6,1.5,-12.4],[5,1.5,-12.4],[2.8,9.4,-10]],putar:0,angkat:5}}
    },
    jalan:[['kubah','roda',[[-3.4,0,6.3],[X0-2,0,5.6]]],['roda','laci',[[X0-1.6,0,6],[-1,0,6.2],[.5,0,2],[.1,0,-2.3],[X1-3.2,TM,-2.35]]]],
    babak:{
      'E27/jejak':({varian})=>{
        susunRoda(varian)
        const b=awalBabak(naskah,'jejak',varian).b;let temu=b.kecil;while(temu%b.besar)temu+=b.kecil
        const jauh=new Vector3(X0,.9,J.z(temu+4))
        // Pusat pita ada di garis berangkat selama disiapkan, supaya pasak jatuh ke klik yang terdekat dari jari.
        let siap=false
        return {baca0:{temu},tinggal:true,
          kamera:{putar:0,angkat:44,wadah:['baki'],titik:[[X0-2.5,.6,Z0+1.1],[X0+2.3,.6,Z0+1.1],jauh],rebah:{angkat:40}},
          wadah:{baki:{slot:[[X0+1.62,.06,Z0+1.25]]},pita:{slot:(i,r,id)=>[X0,.05,J.z(id||siap?i:0)],kolom:J.ujung+1,soket:false}},
          alat:{sumbu:{di:[X0-1.55,0,Z0+1.3],skala:.9}},
          pasang(P){siap=true;return pasangJejak(P,jauh)}}
      },
      'E27/petak':()=>({
        kamera:{putar:0,angkat:36,wadah:['lebar','sorot'],titik:[[X1-2.9,3.4,-4],[X1+2.9,3.4,-4],[X1-2.9,.2,3.5],[X1+2.9,.2,3.5]],rebah:{angkat:32}},
        alat:{lebar:{di:[X1+.35,0,3.6],panjang:1.7},sorot:{di:[X1+2.5,.05,3.55]}},
        pasang:P=>({tampil(r,{kejadian,awal,baca:b}){
          if(awal){isiBingkai(b.bentuk);aturPetak(b.lebar,true);return}
          const k=kejadian.find(k=>k.jenis==='bayangan')
          if(k){sorot(k,b,P.tokoh.kila);return 1.3}
          if(b.lebar!==L)return aturPetak(b.lebar,M.diam)
        }})
      })
    },
    tata({varian}){susunRoda(varian);aturRoda(0,0);aturLaci({laci:'tutup',pasak:null},true);muat(varian);bukaPeti(0,true);terbang.visible=false},
    tuntas(k,{keadaan,varian,langsung}){
      const {soal}=awalBabak(naskah,k.split('/')[1],varian),b=soal.baca(keadaan)
      if(k==='E27/jejak'){aturRoda(b.klik,b.jejak);aturLaci(b,true)}
      if(k==='E27/petak'){if(langsung){aturPetak(b.lebar,true);isiBingkai(b.bentuk)}bukaPeti(1,langsung)}
    },
    adegan:{
      async 'E27/petak:beres'(){M.bunyi?.('berhasil',{kuat:.5});M.percik(new Vector3(X1-2.3,1.2,3.5),{jumlah:26,sebar:1.6,naik:2.2});for(const l of lampu)l.denyut(1);await M.gerak.jeda(.9)}
    },
    sentuhan:tiang.map((t,i)=>({di:t,jari:.6,bunyi:['nyala',{kuat:.6}],saat:()=>lampu[i].denyut(2)}))
  }
}
