// E28 · Jendela yang sama terang. Matahari berdiri tepat di belakang dinding setinggi 45 derajat, jadi kolam cahaya di
// lantai adalah bayangan sungguhan dari garis bagi dan kipas penutupnya, dengan bentuk dan ukuran yang sama.
import {CylinderGeometry,Group,InstancedMesh,Mesh,Object3D,Vector3} from '../../mesin/tiga.mjs'
import {TAU,perakit,kotak,tabung,bubut,bola,cincin,tali,pahat,bintang,lingkaran} from '../../mesin/bentuk.mjs'
import * as p from '../../mesin/perabot.mjs'
import {buatLampu} from '../../mesin/lampu.mjs'
import {rad,latar,terasLayang,awalBabak,sifatAwan,menaraPutih,tamanGantung} from '../dunia.mjs'
import naskah from '../e28.mjs'

const {PI,floor,min,max,abs,sign,sin,cos}=Math
// Jendela berjari-jari RJ berpusat di (±XJ,HJ) pada dinding ZD. Meja kaca berpusat di (MX,MZ), ukurannya W × D.
const RJ=1.4,HJ=2.75,XJ=1.65,ZD=-5,KECIL=.75,MX=10.2,MZ=-1.2,W=3.2,D=5.4,TM=.82,BIRU='#3f8fe6'

/** Cakram bergaris bagi. Kacanya tidak berbayang, garis baginya berbayang. */
const cakram=(r,n,R,y=R)=>{
  r.pasang('kuningan',cincin(R-.06,.075,{sisi:46,ruas:7}),{rx:PI/2,y})
  for(let i=0;i<n;i++)r.pasang('kuningan',kotak(.085,R-.07,.05,{r:0}),{y,z:.08,rz:-i/n*TAU})
  r.pasang('kuninganTempa',tabung(.15,.15,.16,{sisi:16}),{rx:PI/2,y,z:-.03});r.pasang('lampu',tabung(R-.1,R-.1,.03,{sisi:40}),{rx:PI/2,y,z:-.1,warna:'#ffeec4',bahan:{pancar:'#ffdf9a',terang:.3,tanpaBayang:true}})
}

export default function bangun(M,{selesai}){
  latar(M,{selesai,tanpa:['galeri'],biji:13,gumpal:12,warna:'#f8e6da',teduh:'#a394c8',langit:{zenit:'#3d56b0',tengah:'#b9a3d0',ufuk:'#ffdca6',nebula:['#8f8fe0','#f0b48c'],lebarUfuk:.24,cahayaLangit:1,matahari:{putar:0,angkat:45,warna:'#ffe4b0',kuat:4.8},
    planet:[{putar:-13,angkat:15,jari:12,jenis:'batu',warna:['#e6cdb8','#b99aa8','#fff0dc'],biji:5}],
    kabut:{jauh:.0042,rendah:0,surut:.2,mulai:24,warna:'#dcc4d2',cahaya:'#ffe6b8'}},awan:{terang:'#f2d6c0',teduh:'#8f83c0'}})
  M.aturAir({jenis:'lantai',y:.018,pusat:[0,-2.4],bundar:4.9,petak:14,kilap:.14})
  const R=perakit(M),adegan=M.adegan,o=new Object3D()
  terasLayang(M,R,{x:4,z:-1,r:12.8,sabuk:[0,11.9],pagar:[[64,296]],taman:110,dalam:6})
  // Dinding dua jendela: tengara tempat ini.
  const atap=Array.from({length:15},(_,i)=>{const a=i/14*PI;return [5.6*cos(a),5.5+1.6*sin(a)]})
  R.pasang('marmer',pahat([[-5.6,0],[5.6,0],...atap],.46,{lubang:[lingkaran(RJ,44,-XJ,HJ),lingkaran(RJ,44,XJ,HJ)],r:0}),{z:ZD,warna:'#e4d8de'})
  R.pasang('kuningan',tali(atap.map(([x,y])=>[x,y+.06,ZD+.05]),{r:.13,sisi:8,ruas:46}))
  for(const s of [-1,1]){R.pasang('kuninganTempa',cincin(RJ+.09,.13,{sisi:50,ruas:9}),{x:s*XJ,y:HJ,z:ZD+.3,rx:PI/2});R.pasang('marmer',bubut([[.5,0],[.5,.3],[.36,.44],[.33,5.1],[.52,5.3],[.52,5.55],[0,5.55]],{sisi:20}),{x:s*5.3,z:ZD+.35,warna:'#efe4e6'});R.pasang('marmer',kotak(1.5,.5,.8,{r:.06}),{x:s*4.2,z:ZD+.6,warna:'#cdbfd2'});p.pohon(R,{x:s*4.2,z:ZD+.6,y:.5,s:1.1,biji:3+s,jenis:'cemara'})}
  R.pasang('mainan',bintang(.55,.12,{r:.02}),{y:6.2,z:ZD+.34,warna:'#ffcf6a'});R.pasang('kuningan',tabung(.16,.16,.5,{sisi:16}),{y:5.05,z:ZD+.3,rx:PI/2})
  R.pasang('marmer',kotak(7.2,.07,4.5,{r:0}),{z:-2.35,warna:'#d6c8b8'});for(const s of [-1,1]){R.pasang('kuningan',kotak(7.3,.085,.07,{r:0}),{z:-2.35+s*2.25});R.pasang('kuningan',kotak(.07,.085,4.5,{r:0}),{x:s*3.6,z:-2.35})}
  R.pasang('kayu',kotak(6.1,.24,.8,{r:.05}),{z:2.1});R.pasang('kuningan',kotak(6.2,.05,.88,{r:.02}),{y:.18,z:2.1})
  // Meja kaca dan lensa pembesarnya.
  R.pasang('marmer',kotak(W+.7,TM-.12,D+.6,{r:.07}),{x:MX,z:MZ,warna:'#ded2dc'});R.pasang('kuninganTempa',kotak(W+.5,.12,D+.42,{r:.04}),{x:MX,y:TM-.14,z:MZ});R.pasang('cat',kotak(W+.1,.03,D+.1,{r:0}),{x:MX,y:TM-.03,z:MZ,warna:'#1d1a4c'})
  R.pasang('kuningan',tali([[MX,.1,MZ-D/2-1.2],[MX,1.6,MZ-D/2-1.35],[MX,2.2,MZ-D/2-1.2]],{r:.1,sisi:9,ruas:16}));R.pasang('marmer',tabung(.6,.5,.2,{sisi:24}),{x:MX,z:MZ-D/2-1.2})
  R.pasang('kuninganTempa',cincin(1.12,.12,{sisi:44,ruas:9}),{x:MX,y:3.3,z:MZ-D/2-1.15,rx:PI/2});R.pasang('cat',tabung(1.06,1.06,.06,{sisi:40}),{x:MX,y:3.3,z:MZ-D/2-1.22,rx:PI/2,warna:'#1d1a4c'})
  R.pasang('kayu',kotak(4.3,.18,2.1,{r:.05}),{x:MX,z:3.55});for(const s of [-1,1])R.pasang('kuningan',kotak(4.36,.26,.08,{r:.02}),{x:MX,z:3.55+s*1.06})
  menaraPutih(R,{x:13,z:-9,t:6,r:.8,nyala:true});for(const [x,z,s,b] of [[-6.6,-.6,1.5,4],[14.6,-2,1.5,7],[5.6,-10.4,1.5,2]]){R.pasang('marmer',bubut([[.42,0],[.52,.1],[.46,.5],[.58,.62],[.42,.5]],{sisi:16}),{x,z});p.pohon(R,{x,z,y:.42,s,biji:b,jenis:b%2?'cemara':'bundar'})}
  const tiang=[[-5.9,1.2],[6,1.4],[14,1.6]].map(([x,z],i)=>p.tiangLentera(R,{x,z,ry:i?PI:0,tinggi:2.2,nyala:null}))
  R.jadi(adegan,{nama:'aula jendela'})
  tamanGantung(M,{jumlah:40,biji:9,besar:1.5,titik:g=>{const a=g.antara(.1,.9)*PI;return [5.6*cos(a),5.5+1.6*sin(a),ZD+.42]}})
  const lampu=tiang.map(t=>buatLampu(M,{di:t,s:.75,nyala:1,pendar:.6}))
  const pecahan=M.angka.tulisan('',{tinggi:.86,warna:'#fff3d6',maks:1.8});pecahan.position.set(MX,3.3,MZ-D/2-1.08);adegan.add(pecahan)

  M.benda.daftarkan('cakram',(r,b)=>{cakram(r,b.sektor,b.kecil?RJ*KECIL:RJ)})
  M.benda.daftarkan('bilahKaca',(r,b)=>{
    const d=b.arah==='datar',l=(d?W:D)+.55,u=d?{rz:-PI/2,x:-W/2-.45}:{rx:PI/2,z:-D/2-.1}
    r.pasang('kuningan',tabung(.055,.055,l,{sisi:9}),{...u,y:.07});r.pasang('mainan',bola(.19,{sisi:16}),d?{x:-W/2-.52,y:.12,warna:'#e4573f'}:{z:D/2+.52,y:.12,warna:'#e4573f'})
  })

  // Kipas penutup: irisan dua derajat, dari garis tegak searah jarum jam ----------------------------------------
  const iris=pahat([[0,0],[(RJ-.09)*sin(2.1*rad),(RJ-.09)*cos(2.1*rad)],[0,RJ-.09]],.05,{r:0})
  const kipas=x=>{const g=new Group(),m=new InstancedMesh(iris,M.bahan('cat',{warna:'#4336a0',sisi:2}),180);for(let i=0;i<180;i++){o.position.set(0,0,0);o.scale.setScalar(1);o.rotation.set(0,0,-i*2*rad);o.updateMatrix();m.setMatrixAt(i,o.matrix)}m.castShadow=true;m.frustumCulled=false;m.count=0;g.add(m);g.position.set(x,HJ,ZD+.3);adegan.add(g);return {g,atur(n){m.count=Math.round(180*n);m.visible=m.count>0}}}
  const kiri=kipas(-XJ),kanan=kipas(XJ),tembus=g=>g?.traverse(m=>{if(m.isMesh&&m.material.emissive?.r>.2){m.castShadow=false;m.userData.tanpaPeta=true}})
  // Muka cakram menyala tanpa menahan matahari, juga pada cakram yang tertinggal di jendela sesudah percobaannya selesai.
  const cetak=M.benda.benda;M.benda.benda=(b,...a)=>{const g=cetak(b,...a);if(b.rupa==='cakram')tembus(g);return g}
  const contoh=[3,4,5].map(n=>{const g=new Group(),r=perakit(M,{ao:false});cakram(r,n,RJ);r.jadi(g,{nama:'cakram contoh',diam:false});tembus(g);g.position.set(-XJ,HJ-RJ,ZD+.3);adegan.add(g);return [n,g]})
  const berkas=x=>{
    const g=new CylinderGeometry(RJ,RJ,1,32,1,true),a=g.attributes.position,u=g.attributes.uv
    for(let i=0;i<a.count;i++){const t=a.getY(i)+.5,h=HJ+a.getZ(i);a.setXYZ(i,x+a.getX(i),h*t,ZD+.4+h*(1-t));u.setY(i,1-t)}
    g.computeVertexNormals()
    const m=new Mesh(g,M.pendar({warna:'#ffdf9f',kuat:.3,pola:'kerucut'}));m.userData.tanpaPeta=true;m.renderOrder=7;m.frustumCulled=false;adegan.add(m);return m
  },sinar=[berkas(-XJ),berkas(XJ)]
  // Neraca cahaya: turun ke sisi yang lebih terang.
  const lengan=new Group();{const r=perakit(M,{ao:false});r.pasang('kuningan',kotak(3.6,.09,.1,{r:.02}));for(const s of [-1,1]){r.pasang('kuningan',tabung(.022,.022,.24,{sisi:6}),{x:s*XJ,y:-.22});r.pasang('lampu',bola(.17,{sisi:14}),{x:s*XJ,y:-.38,warna:'#ffd98a'})}r.pasang('mainan',pahat([[-.09,0],[.09,0],[0,.34]],.06,{r:0}),{y:.05,warna:'#e4573f'});r.jadi(lengan,{nama:'lengan neraca',diam:false})}
  lengan.position.set(0,5.05,ZD+.82);adegan.add(lengan)
  let tutup=0
  /** Jendela kanan mengikuti `b`; tanpa cakram, seluruh cahaya masuk. */
  function aturKanan(b,langsung,tunda=0){
    const k=b?.kanan,n=k?k.tutup/k.sektor:0,a=tunda?0:tutup,beda=b.terangKanan-b.terangKiri,m0=lengan.rotation.z,m1=-sign(beda)*(abs(beda)>.001?min(.27,.06+abs(beda)*.6):0)
    tutup=n;kanan.g.scale.setScalar(k?.kecil?KECIL:1);kanan.g.scale.z=1;kanan.g.rotation.z=-(k?.arah||0)*rad
    const isi=t=>{kanan.atur(a+(n-a)*t);lengan.rotation.z=m0+(m1-m0)*t;sinar[1].material.uniforms.uKuat.value=.04+.3*b.terangKanan}
    if(langsung){isi(1);return 0}
    if(tunda)kanan.atur(0)
    if(a!==n)M.bunyi?.('seret',{bahan:'logam',kuat:.5,tunda})
    M.gerak.dari(.5,isi,{ease:'halus',tunda,atas:lengan})
    return .5+tunda
  }
  // Tombol kecil di kiri dan kanan penggeser kipas.
  const xg=.95,tombol=new Group();{const r=perakit(M,{ao:false});for(const s of [-1,1]){r.pasang('kuningan',tabung(.36,.36,.16,{sisi:24}),{x:xg+s*1.55,z:3.5});r.pasang('mainan',tabung(.3,.3,.08,{sisi:24}),{x:xg+s*1.55,z:3.5,y:.15,warna:'#fff6e2'});r.pasang('mainan',kotak(.32,.03,.08,{r:0}),{x:xg+s*1.55,z:3.5,y:.22,warna:'#2f2874'});if(s>0)r.pasang('mainan',kotak(.08,.03,.32,{r:0}),{x:xg+s*1.55,z:3.5,y:.22,warna:'#2f2874'})}r.jadi(tombol,{nama:'tombol kipas',diam:false})}
  tombol.visible=false;adegan.add(tombol)

  // Peta kaca -------------------------------------------------------------------------------------------------
  const lempeng=[['#4f9cf0','#2f6fd0'],['#fff2d4','#d9bf90']].map(([w,q])=>{const m=new InstancedMesh(kotak(1,.05,1,{r:0}),M.bahan('lampu',{warna:w,pancar:q,terang:.35,tanpaBayang:true}),40);m.count=0;m.frustumCulled=false;adegan.add(m);return m})
  function aturKaca(b){
    const isi=[0,0],s=.045,taruh=(k,x,l,a,t,buka)=>{o.position.set(MX-W/2+(x+l/2)*W/b.kolom,TM,MZ+D/2-(a+t/2)*D/b.baris);o.rotation.set(0,0,0);o.scale.set(l*W/b.kolom-s*2,1,t*D/b.baris-(buka?s:s*2));o.updateMatrix();lempeng[k].setMatrixAt(isi[k]++,o.matrix)}
    let a=0
    for(const t of b.tebal){const w=min(t,max(0,b.arsir-a));let x=0;for(const l of b.lebar){if(w)taruh(0,x,l,a,w,w<t);if(w<t)taruh(1,x,l,a+w,t-w,w>0);x+=l}a+=t}
    lempeng.forEach((m,k)=>{m.count=isi[k];m.instanceMatrix.needsUpdate=true})
    pecahan.ganti(b.pecahan||'?')
  }

  // Jejak fondasi teleskop yang tertinggal di lantai.
  const jejak=new Group();{const r=perakit(M,{ao:false}),g=(l,d,x,z,ry=0)=>r.pasang('lampu',kotak(l,.012,d,{r:0}),{x,z,ry,warna:'#ffb84a',bahan:{terang:1.1,tanpaBayang:true}});for(const s of [-1,1]){g(6,.08,0,s*1.55);g(.08,3.1,s*3,0)}g(6.7,.05,0,0,27.3*rad);g(6.7,.05,0,0,-27.3*rad);r.pasang('lampu',cincin(1,.04,{sisi:44,ruas:4}),{sy:.3,warna:'#ffb84a',bahan:{terang:1.1,tanpaBayang:true}});r.jadi(jejak,{nama:'jejak fondasi',diam:false,bayang:false})}
  jejak.position.set(0,.024,-2.35);jejak.visible=false;adegan.add(jejak)

  const tukar=(id,q)=>'pelat'+(id?id.slice(6):q)
  return {
    ...sifatAwan,pasca:{...sifatAwan.pasca,pajanan:.92},teduh:{pusat:new Vector3(3.6,0,-1),jari:11},
    titik:{
      jendela:{di:[-3.95,0,-.7],hadap:48,nama:'aula dua jendela',tera:[3.95,0,-.7,-48],kamera:{putar:-4,angkat:14,dekat:8,titik:[[0,5,ZD],[0,0,.4]]},
        tanda:{titik:[[-3.4,0,-.4],[3.4,0,-.4],[0,4.6,ZD]],putar:0,angkat:25}},
      meja:{di:[MX-2.5,0,MZ-2.9],hadap:22,nama:'meja peta kaca',tera:[MX+2.5,0,MZ-2.9,-22],kamera:{putar:0,angkat:15,dekat:7,titik:[[MX,4.3,MZ-3.8],[MX,.8,MZ+1.6]],jelajah:{tegak:{putar:-6,angkat:32},rebah:{putar:-4,angkat:28}}},ikut:{putar:-6,angkat:24,jarak:10}},
      fondasi:{di:[-3.9,0,-1.7],hadap:56,nama:'jejak fondasi',tera:[3.9,0,-1.7,-56],kamera:{putar:0,angkat:33,dekat:7,titik:[[0,0,.2],[0,2.6,ZD]]}}
    },
    jalan:[['jendela','fondasi'],['jendela','meja',[[-3.6,0,1.2],[3.9,0,1.3],[5.6,0,.2],[6.7,0,-2.4]]]],
    peran:{'E28/buka':{kila:[-.95,0,.7,12],tera:[.75,0,.95,-14]}},
    babak:{
      'E28/terang':({varian})=>{
        const q=awalBabak(naskah,'terang',varian).b.sektor
        return {
          tinggal:true,
          kamera:{putar:0,angkat:31,wadah:['rak','arah'],titik:[[-4.1,0,-.7],[4.1,0,-.7],[-3.2,4.5,ZD],[3.2,4.5,ZD],[0,0,3.9]],rebah:{angkat:26}},
          wadah:{bingkai:{slot:(i,r,id)=>[XJ,HJ-(id==='cakramKecil'?RJ*KECIL:RJ),ZD+.3],kolom:1},rak:{skala:.42,slot:[-2.25,-.75,.75,2.25].map(x=>[x,.24,2.2,0,-10])}},
          alat:{...Object.fromEntries([...q,'Kecil'].map(n=>['pelat'+n,{di:[xg,0,3.5],panjang:1.9,tombol:false}])),arah:{di:[-2.55,0,3.5],skala:.95,tombol:false}},
          pasang(P){
            const semua=[...q,'Kecil'].map(n=>'pelat'+n)
            let kini=null,asal=null
            for(const id of semua){const x=M.sentuh.ambil('a:'+id);if(x)x.aktif=()=>kini===id}
            for(const s of [-1,1])M.sentuh.daftar({id:'kipas'+s,jenis:'alat',nama:s<0?'Buka penutup sedikit':'Tutup sedikit lagi',titik:()=>new Vector3(xg+s*1.55,.25,3.5),jari:.38,utama:1,aktif:()=>!!kini,ketuk:()=>{if(kini)P.coba({jenis:'putar',alat:kini,nilai:P.s.a[kini]+s})}})
            return {
              tampil(r,{awal,baca:b}){
                const k=b.kanan,id=k?.cakram||null,ganti=id!==asal
                asal=id;kini=id&&tukar(id);tombol.visible=!!kini
                for(const n of semua){const g=P.alat(n);if(g)g.visible=n===kini}
                for(const c of r.semua()){const g=P.benda(c);tembus(g);const R=c==='cakramKecil'?RJ*KECIL:RJ,a=c===id?-k.arah*rad:0;g?.children.forEach(m=>{m.rotation.z=a;m.position.set(R*sin(a),R-R*cos(a),0)})}
                return aturKanan(b,awal,ganti&&!awal?.45:0)
              },
              lepas(){tombol.visible=false}
            }
          }
        }
      },
      'E28/garis':({varian})=>{const {baris,kolom}=awalBabak(naskah,'garis',varian).b;let siap=false;return {
        kamera:{putar:0,angkat:52,wadah:['baki'],titik:[[MX-2.5,1.4,MZ-3],[MX+2.5,1.4,MZ-3],[MX,4.3,MZ-3.8],[MX-2.4,0,4.5],[MX+2.4,0,4.5]],rebah:{angkat:44}},
        wadah:{
          datar:{slot:(j,r,id)=>{const i=id||siap?j:0;return [MX,TM+.05,MZ+D/2-(i+1)*D/baris,i%2?180:0]},kolom:baris-1,soket:false,alas:false},
          tegak:{slot:(j,r,id)=>[MX-W/2+((id||siap?j:0)+1)*W/kolom,TM+.09,MZ,0],kolom:kolom-1,soket:false,alas:false},
          baki:{skala:.34,kolom:10,soket:false,slot:(i,r,id)=>[MX+(i%2?1.02:-1.02),.2,2.75+floor(i/2)*.4,String(id).startsWith('tegak')?90:0]}
        },
        pasang(P){
          siap=true
          for(const id of P.r.luar()){
            const x=M.sentuh.ambil('b:'+id),d=id.startsWith('datar'),v=new Vector3()
            if(x){x.titik=()=>{const g=P.benda(id);return g?g.localToWorld(v.set(d?-W/2-.52:0,.14,d?0:D/2+.52)):v};x.jari=.3}
          }
          return {tampil(r,{kejadian,awal,baca:b}){
            aturKaca(b)
            const k=kejadian.find(k=>k.jenis==='pindah')
            if(!awal&&k){const d=String(k.benda).startsWith('datar');M.percik(new Vector3(MX,TM+.2,MZ),{jumlah:10,sebar:d?1.6:.6,naik:.8});M.gerak.goyang(pecahan,{kuat:.05,detik:.3})}
          }}
        }
      }}
    },
    tata({varian}){
      const a=awalBabak(naskah,'terang',varian).b,b=awalBabak(naskah,'garis',varian).b
      for(const [n,g] of contoh)g.visible=n===a.kiri.sektor
      kiri.atur(a.kiri.tutup/a.kiri.sektor);sinar[0].material.uniforms.uKuat.value=.04+.3*a.terangKiri
      aturKanan({terangKiri:a.terangKiri,terangKanan:1},true);aturKaca(b);jejak.visible=false;tombol.visible=false
    },
    tuntas(k,{keadaan,varian}){
      const {soal}=awalBabak(naskah,k.split('/')[1],varian),b=soal.baca(keadaan)
      if(k==='E28/terang')aturKanan(b,true)
      if(k==='E28/garis'){aturKaca(b);jejak.visible=true}
    },
    adegan:{
      async 'E28/terang:beres'(){M.kam.bingkai([[-3.4,0,-.2],[3.4,0,-.2],[0,5,ZD]],{putar:0,angkat:24});for(const s of [-1,1])M.percik(new Vector3(s*XJ,.2,-2.2),{jumlah:18,sebar:1.4,naik:1.8,tunda:s>0?.25:0});await M.gerak.jeda(1.4)},
      async 'E28/tutup:0'(){M.bunyi?.('tanda');jejak.position.y=.09;M.percik(new Vector3(0,.1,-2.3),{jumlah:34,sebar:3,naik:1.4});await M.gerak.dari(1,k=>jejak.scale.setScalar(.6+.4*k),{ease:'keluar',atas:jejak})}
    },
    sentuhan:tiang.map((t,i)=>({di:t,jari:.6,bunyi:['nyala',{kuat:.6}],saat:()=>lampu[i].denyut(2)}))
  }
}
