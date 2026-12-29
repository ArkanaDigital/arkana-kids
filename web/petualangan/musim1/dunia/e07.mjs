// Laguna beku saat fajar. Pelampung melayang di atas tambatan, talinya terentang ke lampu-lampu di bawahnya.
// Sesudah nomornya cocok, tiap pelampung naik setinggi nomornya dan menjadi tiang bagi pita.
import {CatmullRomCurve3,Color,DynamicDrawUsage,Group,InstancedMesh,Matrix4,Mesh,PlaneGeometry,Quaternion,Vector3} from '../../mesin/tiga.mjs'
import {TAU,perakit,pulau,kotak,papan,tabung,bola,cincin,pahat,tali} from '../../mesin/bentuk.mjs'
import * as p from '../../mesin/perabot.mjs'
import {rumput,tabur} from '../../mesin/hias.mjs'
import {buatLampu} from '../../mesin/lampu.mjs'
import {serbukBintang} from '../../mesin/cuaca.mjs'
import {warnaBenda} from '../../mesin/benda.mjs'
import {angka} from '../e07.mjs'
import {SALJU,kerangka,langitCincin,busurCincin,kejauhan,perakitBeku,bongkahan,kios,kelos,tiangGulung,timbangan,gugusKristal,pitaDiam,buatPita,deretLampu,pasangPeluncur,luncur,tumpangan} from '../dunia.mjs'

const {PI,sin,cos,hypot,sqrt,max,min,exp}=Math,rad=PI/180
// Babak pertama dilihat dari sisi pasar (A), lintasan pita dari seberangnya (B).
const PA=-28,PB=152,A=kerangka(PA),B=kerangka(PB)
const T=[A(-.95,-1.7),A(.95,.6),A(-.75,3)],DEK=.15,APUNG=1.3,BESAR=1.2,TENGADAH=-16
const S=B(-1.3,-5.2,1.62),E=B(-3.8,6.4,5.05)
const tinggi=n=>.2+.16*n
// Pita disangkutkan di samping pelampung, di sisi yang tidak pernah menutupi nomor.
const SISI=[1,-1,-1],kaitDi=(v,[x,,z],y)=>[x+SISI[v]*.86*cos(PB*rad),y+.4,z-SISI[v]*.86*sin(PB*rad)]
const urutTambatan=v=>[...angka[v].lampu].sort((a,b)=>a-b).map(n=>angka[v].lampu.indexOf(n))
// Titik sela di atas es, dipilih supaya tidak pernah jatuh di atas tambatan.
const SELA=[[[-1.25,-2.9],[-.1,-1.8],[.85,-.65],[-.6,3.6]],[[-.3,-4.2],[.85,-.65],[0,.55],[-1.6,2.4]],[[-1.25,-2.9],[0,.55],[.85,-.65],[-1.9,1.6]]].map(v=>v.map(([r,d])=>B(r,d)))
const KAPAL={dermaga:[...A(.45,-6.2,.47),PA+196],tambatan:[...A(-1.85,-4.55,.47),PA+12],lintasan:[...B(1.75,-6.3,.47),PA-8]}
// Tempat Kila dan Tera di tepi lintasan.
const TEPI=[[...B(-2.4,-2.75),PB+22],[...B(-2.85,-1.05),PB+26]]
const GELADAK=[[1.56,.62,.12],[.86,.62,.2],[1.24,1.2,-.3],[.52,1.2,-.3],[.16,.62,.34]]
const diKapal=([x,y,z,h],[a,b,c])=>{const s=sin(h*rad),k=cos(h*rad);return [x+a*k+c*s,y+b,z-a*s+c*k]}

export default function bangun(M,{selesai}){
  const sudah=selesai('E07')
  langitCincin(M,{zenit:'#2b4a96',tengah:'#8aa9e2',ufuk:'#ffc9ad',bawah:'#b7c8de',lebarUfuk:.2,nebula:['#a98be0','#7fb8e6'],bintang:.8,
    matahari:{putar:-82,angkat:21,warna:'#ffc890',kuat:5.6},cahayaLangit:1.02,pantulTanah:'#c3d3e4',
    kabut:{jauh:.0046,rendah:.008,surut:.5,mulai:17,warna:'#e6bfc4',cahaya:'#ffd9ae'},
    planet:{putar:19,angkat:8.6,jari:33,bulan:[{jari:4.6,orbit:1.62,fase:2.5,laju:.13,miring:.75,warna:'#fff3dd'}]},teman:[{putar:-160,angkat:21,jari:7.5,jenis:'samudra',warna:['#2c74b8','#e9f3f2','#4f9a72'],udara:'#bfe2ff',laju:.01}]})
  busurCincin(M,{putar:-140,rebah:30,guling:16,jari:[212,268],kuat:.62})
  M.aturAir({jenis:'es',y:0,pusat:[0,0],petak:56,dangkal:'#c4e6f1',dalam:'#2f78ae'})
  const R=perakitBeku(M)

  // Es, tambatan dan pasar --------------------------------------------------------------------------------
  const salju=(x,z,j,o={})=>{const I=pulau(j,{biji:o.biji||3,tinggi:()=>o.t||.05,tepi:.06,dalam:.2,gelombang:.2,sisi:44,cincinan:5});R.pasang('pasir',I.atas,{x,z,warna:'#f3f8fd',bahan:SALJU})}
  T.forEach(([x,,z],i)=>{
    salju(x,z,1.52,{biji:i+4})
    R.di({x,z,ry:PA*rad},r=>{
      const j=1.18,n=9,l=2*j/n
      r.pasang('kayuGelap',tabung(j*.84,j*.88,.12,{sisi:26,r:.02}),{y:-.02})
      for(let k=0;k<n;k++){const a=(k-(n-1)/2)*l,q=2*sqrt(max(.12,j*j-a*a));r.pasang('kayu',papan(q,l-.02,.08,{biji:i*20+k}),{y:DEK-.08,z:a,warna:['#b98350','#a97243','#c08d59'][k%3]})}
      r.pasang('kain',cincin(j+.02,.045,{sisi:52,ruas:7}),{y:DEK-.11,warna:'#dcc79d'})
      for(let k=0;k<4;k++){const a=(k+.5)*TAU/4;r.di({x:1.1*cos(a),z:1.1*sin(a)},q=>{q.pasang('kayuGelap',tabung(.07,.06,.3,{sisi:9}));q.pasang('kuningan',tabung(.085,.07,.05,{sisi:12}),{y:.29})})}
    })
  })
  const pasar=A(-1.2,-18),P0=bongkahan(R,6,{x:pasar[0],z:pasar[2],y:.62,biji:4,dalam:2.4})
  const lereng=[P0,bongkahan(R,1.9,{x:B(-3.9,-4.4)[0],z:B(-3.9,-4.4)[2],y:.5,biji:9}),bongkahan(R,1.6,{x:A(-6.6,3.4)[0],z:A(-6.6,3.4)[2],y:.42,biji:12}),bongkahan(R,2.3,{x:A(5.6,3)[0],z:A(5.6,3)[2],y:.6,biji:15})]
  const tanah=(x,z)=>max(0,...lereng.map(I=>I.di(x,z)))
  const YD=.7,dermagaDi=[A(-1,-13.2),A(-1,-7.9)]
  p.dermaga(R,{dari:[dermagaDi[0][0],dermagaDi[0][2]],ke:[dermagaDi[1][0],dermagaDi[1][2]],y:YD,lebar:3.1,dasar:-.3})
  p.pagarTali(R,[-12,-10.8,-9.7,-8.6].map(d=>A(-2.45,d,YD)))
  for(const [r,d,ry,o] of [[-5.7,-15.4,34,{warna:['#cf4a34','#f7ead0'],isi:'gulung',tingkat:3,l:2.8}],[5.4,-15.8,-34,{warna:['#2b8f95','#f3e2b8'],isi:'buah',tingkat:2,l:2.5}],[-1.4,-21.4,0,{warna:['#e39a35','#f7ead0'],isi:'kain',tingkat:3,l:3}]]){
    const [x,,z]=A(r,d);kios(R,{x,z,y:.62,ry:(PA+180+ry)*rad,biji:Math.round(d*-3),...o})
  }
  for(const [r,d,s] of [[-3.7,-13.6,.9],[-4.2,-14.2,.75],[2.2,-14.7,.85]]){const [x,,z]=A(r,d);p.tong(R,{x,z,y:.62,s})}
  {const [x,,z]=A(1.5,-13.6);p.krat(R,{x,z,y:.62,ry:.5,s:.9});timbangan(R,{x,z,y:1.4,ry:.9,s:.8})}
  for(const [r,d,s,b] of [[-5.9,-12.6,1.5,1],[4.2,-13.8,1.3,4],[-6.6,-19,1.7,7]]){const [x,,z]=A(r,d);p.pohon(R,{x,z,y:.5,s,jenis:'cemara',biji:b,warna:'#8fb3b0'})}
  p.tiangLentera(R,{x:A(-4,-12)[0],z:A(-4,-12)[2],y:.6,ry:PA*rad})
  const lampuDermaga=[A(-2.35,-8.12,YD),A(.36,-8.12,YD)].map(([x,y,z])=>{const di=p.lentera(R,{x,y,z,s:.72,nyala:null});return buatLampu(M,{di,s:.72,pendar:.9,nyala:1,tanah:[di.x,y,di.z,1.3]})})

  // Penggulung di ujung lintasan, dan tiang tinggi tempat pita dari menara pertama tiba.
  salju(S[0],S[2],1.5,{biji:21});salju(E[0],E[2],1.9,{biji:22})
  tiangGulung(R,{x:E[0],z:E[2],ry:(PB+90)*rad,tinggi:E[1]-.62,r:.8,lebar:.86,terang:.55})
  R.di({x:S[0],z:S[2],ry:(PB+90)*rad},r=>{
    for(const s of [-1,1]){
      for(const x of [-1,1])r.pasang('kayuGelap',tabung(.09,.07,1.12,{sisi:8}),{x:x*.42,z:s*.66,y:0,rz:x*.36})
      r.pasang('kayuTua',kotak(1.3,.12,.16,{r:.03}),{y:.06,z:s*.66});r.pasang('kuninganTempa',tabung(.16,.13,.18,{sisi:12}),{y:.86,z:s*.66})
    }
  })
  const kelosS=new Group(),ks=perakit(M,{ao:false})
  kelos(ks,{r:.78,lebar:.86,terang:.28});ks.pasang('kuningan',kotak(.06,.5,.06,{r:.02}),{y:0,z:-.72});ks.pasang('kayu',tabung(.05,.05,.3,{sisi:10}),{y:.48,z:-.72,rx:-PI/2})
  ks.jadi(kelosS,{nama:'penggulung',diam:false})
  kelosS.position.set(S[0],.94,S[2]);kelosS.rotation.set(0,(PB+90)*rad,0,'YXZ');M.adegan.add(kelosS)
  {const jauh=B(-34,150,92),n=[E,B(-3.6,12,9.5),B(-8,34,24),jauh];R.pasang('kain',pitaDiam(n,.86,40),{warna:'#3d8df2',bahan:{pancar:'#1f74ff',terang:1.05,sisi:2,tanpaBayang:true}})}
  gugusKristal(R,{x:B(-3.6,-4.2)[0],z:B(-3.6,-4.2)[2],y:.4,jumlah:7,besar:1.5,sebar:.8,biji:2});gugusKristal(R,{x:A(5.4,2.9)[0],z:A(5.4,2.9)[2],y:.5,jumlah:8,besar:1.9,sebar:.9,biji:5});gugusKristal(R,{x:A(-6.7,3.3)[0],z:A(-6.7,3.3)[2],y:.32,jumlah:6,besar:1.2,sebar:.6,biji:8})
  R.jadi(M.adegan,{nama:'laguna'})
  kejauhan(M,{selesai,putar:28,pusat:[0,0],jauh:1.05})

  // Lampu di atas bantalan berisi lima -----------------------------------------------------------------------
  const lampu=deretLampu(M,{jumlah:60,bentuk:bola(.1,{sisi:12,pipih:1.05}),pendar:.36,kuat:.55}),LP=[[],[],[]]
  const kelopak=Array.from({length:60},(_,i)=>{const a=TAU*i/60,j=.37+.07*cos(a*5);return [j*sin(a),j*cos(a)]})
  const alas={baris:kotak(1.72,.05,.31,{r:.025}),dadu:kotak(.78,.05,.78,{r:.025}),bunga:pahat(kelopak,.05,{rebah:true,r:.012})}
  const bantalan=Object.fromEntries(Object.entries(alas).map(([n,g])=>{const m=new InstancedMesh(g,M.bahan('kain',{warna:'#2d6c98'}),12);m.receiveShadow=true;m.frustumCulled=false;m.userData.tanpaPeta=true;M.adegan.add(m);return [n,m]}))
  const pusatLima=n=>n<2?[[0,0]]:n<3?[[-.46,0],[.46,0]]:n<4?[[-.46,.42],[.46,.42],[0,-.42]]:[[-.46,.45],[.46,.45],[-.46,-.45],[.46,-.45]]
  const lampuLima={
    baris:(g,k,b)=>[(k-2)*.335,((b-1)/2-g)*.42],
    dadu:(g,k,b)=>{const [x,d]=pusatLima(b)[g],[a,c]=[[-1,1],[1,1],[0,0],[-1,-1],[1,-1]][k];return [x+a*.235,d+c*.235]},
    bunga:(g,k,b)=>{const [x,d]=pusatLima(b)[g],a=TAU*k/5;return [x+.27*sin(a),d+.27*cos(a)]}
  }
  const cahayaDek=T.map(([x,,z])=>{const m=new Mesh(new PlaneGeometry(3.8,3.8).rotateX(-PI/2),M.pendar({warna:'#ffab55',kuat:0}));m.position.set(x,DEK+.05,z);m.userData.tanpaPeta=true;m.renderOrder=1;M.adegan.add(m);return m})

  // Pelampung laguna. Piring nomornya lebar supaya terbaca dari seberang.
  M.benda.daftarkan('pelampung',(R,b)=>{
    R.pasang('mainan',bola(.29,{sisi:26}),{warna:warnaBenda[b.warna]})
    R.pasang('mainan',tabung(.215,.215,.07,{sisi:26,r:.02}).rotateX(PI/2),{y:.29,z:.21,warna:'#fff8e6'})
    R.pasang('kuningan',tabung(.065,.05,.07,{sisi:12}),{y:.56});R.pasang('kuningan',cincin(.05,.014,{sisi:14,ruas:6}).rotateX(PI/2),{y:.66})
    return [0,.29,.285,0,0,.27,.37]
  })

  // Pelampung yang menetap di dunia di antara dua percobaan, dan tali yang mengikuti pelampung mana pun ------------
  let V=0,data=angka[0],nomorAda=[],salinan=new Map(),pegang=null,tokohIni={},hadapLihat=PA
  const sambung=new Map(),jangkar=new Map(),kabel=[]
  const NT=72,taliM=new InstancedMesh(tabung(1,1,1,{sisi:5,r:0}),M.bahan('kain',{warna:'#ffffff',pancar:'#ffcf8a',terang:.12}),NT),simpulM=new InstancedMesh(bola(.032,{sisi:7}),M.bahan('kuningan'),NT)
  for(const m of [taliM,simpulM]){m.instanceMatrix.setUsage(DynamicDrawUsage);m.frustumCulled=false;m.userData.tanpaPeta=true;m.castShadow=true;M.adegan.add(m)}
  taliM.name='tali';simpulM.name='simpul'
  const terang=new Color('#fff1d2'),juntai=new Color('#ff7d4d')
  const v=new Vector3(),a=new Vector3(),t=new Vector3(),q=new Quaternion(),x=new Matrix4(),u=new Vector3(),atas=new Vector3(0,1,0),satu=new Vector3(1,1,1),nol=new Quaternion()
  const pelampungDi=n=>pegang?.(n)||salinan.get(n)
  function kabelBaru(){
    kabel.length=0
    for(const n of nomorAda)for(let k=0;k<n&&kabel.length<NT;k++)kabel.push({n,k,ujung:new Vector3(),jenis:'',tunda:0,ada:false})
    for(let i=0;i<NT;i++){taliM.setMatrixAt(i,x.makeScale(0,0,0));simpulM.setMatrixAt(i,x)}
    for(let i=0;i<NT;i++)taliM.setColorAt(i,terang)
    taliM.instanceColor.needsUpdate=true
  }
  const nyalaKini=new Map()
  let bunyiNyala=0
  function tarik(dt,langsung=false){
    const terisi=T.map(()=>new Set())
    let i=0
    for(const n of nomorAda){
      const o=pelampungDi(n)
      if(!o){while(i<kabel.length&&kabel[i].n===n)i++;continue}
      o.updateWorldMatrix(true,false);v.setFromMatrixPosition(o.matrixWorld)
      const m=sambung.get(n),J=jangkar.get(n),dekat=m!==undefined?hypot(v.x-T[m][0],v.z-T[m][2])<.6:J&&hypot(v.x-J.x,v.z-J.z)<.6
      for(;i<kabel.length&&kabel[i].n===n;i++){
        const c=kabel[i],s=c.k*2.39996,jenis=!dekat?'ikat':J?'jangkar':c.k<LP[m].length?'lampu':'juntai'
        if(jenis!==c.jenis){c.jenis=jenis;c.tunda=langsung?0:jenis==='lampu'?.03*c.k:0;taliM.setColorAt(i,jenis==='juntai'?juntai:terang);taliM.instanceColor.needsUpdate=true}
        c.tunda-=dt
        if(jenis==='lampu'&&c.tunda<=0)t.copy(LP[m][c.k])
        else if(jenis==='jangkar')t.set(J.x+.07*cos(s),J.y+.1,J.z+.07*sin(s))
        else if(jenis==='juntai'){const g=M.diam?0:.05*sin(M.waktu*2.1+c.k);t.set(v.x+(.5+.06*(c.k%2))*cos(s)+g,v.y-.52-.1*(c.k%3),v.z+(.5+.06*(c.k%2))*sin(s)+g)}
        else t.set(v.x+.1*cos(s),v.y-.34-.03*(c.k%4),v.z+.1*sin(s))
        if(langsung||!c.ada){c.ujung.copy(t);c.ada=true}
        else c.ujung.lerp(t,1-exp(-dt*(jenis==='lampu'?12:9)))
        if(jenis==='lampu'&&c.ujung.distanceToSquared(LP[m][c.k])<.03)terisi[m].add(c.k)
        a.set(v.x+.1*cos(s),v.y+.07,v.z+.1*sin(s));u.copy(c.ujung).sub(a)
        const p=u.length()||.01
        q.setFromUnitVectors(atas,u.multiplyScalar(1/p))
        const tebal=jenis==='juntai'?.02:.0145
        taliM.setMatrixAt(i,x.compose(a,q,u.set(tebal,p,tebal)));simpulM.setMatrixAt(i,x.compose(c.ujung,nol,satu))
      }
    }
    taliM.instanceMatrix.needsUpdate=simpulM.instanceMatrix.needsUpdate=true
    // Lampu menyala saat talinya sampai, dan berdenyut selama belum mendapat tali.
    T.forEach((_,m)=>{
      LP[m].forEach((_,k)=>{const ya=terisi[m].has(k),i=m*20+k;if(nyalaKini.get(i)===ya&&!langsung)return;nyalaKini.set(i,ya);lampu.atur(i,ya?1:0,{langsung,denyut:!ya});if(ya&&!langsung&&M.waktu>bunyiNyala){bunyiNyala=M.waktu+.11;M.bunyi?.('ketuk',{bahan:'kaca',nada:min(12,k),kuat:.35})}})
      const w=cahayaDek[m].material.uniforms.uKuat,n=.5*terisi[m].size/LP[m].length;w.value+=(n-w.value)*(langsung?1:min(1,dt*6));cahayaDek[m].visible=w.value>.01
    })
  }
  M.simpanBuang(M.tiapTokoh(dt=>tarik(dt)))

  // Pita -------------------------------------------------------------------------------------------------
  const pita=buatPita(M,{lebar:.8,ruas:96}),NP=30,kini=Array.from({length:NP},()=>new Vector3()),vek=l=>l.map(q=>q.isVector3?q:new Vector3(...q))
  const rapat=l=>new CatmullRomCurve3(vek(l),false,'centripetal').getSpacedPoints(NP-1)
  let terbentang=0
  function bentang(l,{detik=.7,langsung=false,ease='lenting'}={}){
    const b=rapat(l),dari=kini.map(q=>q.clone())
    const putar=n=>{const c=pita.susun(kini);kelosS.rotation.z+=(c-terbentang)/.6;terbentang=c}
    if(langsung){M.gerak.hentikan(pita);kini.forEach((q,i)=>q.copy(b[i]));putar();return Promise.resolve()}
    return M.gerak.dari(detik,k=>{kini.forEach((q,i)=>q.lerpVectors(dari[i],b[i],k));putar()},{ease,atas:pita})
  }
  const lurus=(a,b,turun=0)=>[.25,.5,.75].map(k=>new Vector3(a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k-turun*4*k*(1-k),a[2]+(b[2]-a[2])*k))
  // Pita kusut: ujungnya melilit di antara tambatan. f mengatur seberapa banyak yang belum tergulung.
  const KUSUT=[S,B(-1.55,-4.2,.9),B(-1.75,-3.3,.12),B(-1.5,-1.9,.06),B(-2.35,-.3,.06),B(-1.7,1.35,.06),B(-.25,.75,.07),B(.35,-.35,.3),B(.95,-.7,.62),B(1.55,-.1,.14),B(2.25,.35,.06)]
  function kusut(f,o){
    const k=new CatmullRomCurve3(vek(KUSUT),false,'centripetal'),n=22,l=[]
    for(let i=0;i<=n;i++)l.push(k.getPointAt(max(.012,f)*i/n))
    return bentang(l,{ease:'rata',...o})
  }
  const puncak=(m,n)=>kaitDi(V,T[m],tinggi(n)),HD=()=>PB+(SISI[V]>0?180:0)
  /** Pita lengkap dari penggulung sampai tiang. `isi[g]` nomor pelampung di sela, `kendur` sela yang melorot. */
  function pitaPenuh(isi=[],kendur=[],o){
    const s=urutTambatan(V),tiang=[S,...s.map(m=>puncak(m,data.lampu[m])),E],l=[S]
    for(let g=0;g<4;g++){
      const a=tiang[g],b=tiang[g+1],n=isi[g],[x,yn,z]=kaitDi(V,SELA[V][g],tinggi(n||0)),y=n?yn:kendur.includes(g)?max(.45,min(a[1],b[1])-1.2):(a[1]+b[1])/2-.1
      if(n||kendur.includes(g)){const c=[x,y,z];l.push(...lurus(a,c,n?.03:-.12),c,...lurus(c,b,n?.03:-.12))}
      else l.push([x,y,z])
      l.push(b)
    }
    return bentang(l,o)
  }
  // Bagian pita (0..1) di atas tiang ke-i, supaya Lipat tahu di mana harus berhenti.
  function bagianDi(titik){
    let baik=0,n=1e9
    for(let i=0;i<=120;i++){const j=pita.di(i/120,v).distanceTo(titik);if(j<n){n=j;baik=i/120}}
    return baik
  }

  // Lipat kecil yang meluncur di atas pita ------------------------------------------------------------------
  const kapal={f:0,s:1,naik:false},arahKapal=new Vector3(),bidik={akar:{position:new Vector3(),rotation:{y:0}}}
  function letakKapal(){
    const {lipat}=tokohIni
    if(!lipat||!kapal.naik)return
    pita.di(kapal.f,lipat.akar.position,arahKapal);lipat.akar.position.y+=.5*kapal.s+.03
    const d=hypot(arahKapal.x,arahKapal.z)
    if(d>.1)lipat.aturHadap(Math.atan2(-arahKapal.z,arahKapal.x),true)
    lipat.akar.rotation.z=max(-.7,min(.7,Math.atan2(arahKapal.y,max(.2,d))))
  }
  M.simpanBuang(M.tiapTokoh(letakKapal))
  const ukuranKapal=s=>{kapal.s=s;tokohIni.lipat?.akar.scale.setScalar(s)}

  // Jangkar kecil di tiap sela.
  const jangkarM=[[tabung(.24,.15,.16,{sisi:12,r:.03}),M.bahan('batu',{warna:'#dfe8f0',lapuk:[0,0,0,0]})],[cincin(.09,.022,{sisi:16,ruas:6}).rotateX(PI/2).translate(0,.24,0),M.bahan('kuningan')]].map(([g,b])=>{const m=new InstancedMesh(g,b,4);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.userData.tanpaPeta=true;M.adegan.add(m);return m})

  // Susunan angka ------------------------------------------------------------------------------------------
  function susun(varian){
    V=((varian%3)+3)%3;data=angka[V]
    for(const g of salinan.values())g.removeFromParent()
    salinan=new Map();nomorAda=[...data.mula,...data.dek].sort((a,b)=>a-b)
    const warna=['merah','kuning','hijau','ungu','jingga']
    nomorAda.forEach((n,i)=>{const g=M.benda.benda({rupa:'pelampung',nilai:n,label:String(n),warna:warna[i],id:'dunia'+n});g.scale.setScalar(BESAR);g.rotation.order='YXZ';g.visible=false;M.adegan.add(g);salinan.set(n,g)})
    for(const [n,m] of Object.entries(bantalan)){m.visible=n===data.bentuk;m.count=0}
    data.lampu.forEach((n,m)=>{
      const D=kerangka(PA,T[m][0],T[m][2]),b=Math.ceil(n/5),bt=bantalan[data.bentuk]
      LP[m]=Array.from({length:n},(_,k)=>{const [r,d]=lampuLima[data.bentuk](Math.floor(k/5),k%5,b);return new Vector3(...D(r,d,DEK+.24))})
      for(let k=0;k<20;k++)k<n?lampu.letak(m*20+k,LP[m][k].x,DEK+.05,LP[m][k].z):lampu.sembunyi(m*20+k)
      for(let g=0;g<b;g++){const [r,d]=data.bentuk==='baris'?[0,((b-1)/2-g)*.42]:pusatLima(b)[g];bt.setMatrixAt(bt.count++,x.compose(v.set(...D(r,d,DEK+.004)),q.setFromAxisAngle(atas,PA*rad),satu))}
      bt.instanceMatrix.needsUpdate=true
    })
    SELA[V].forEach(([a,,b],i)=>jangkarM.forEach(m=>{m.setMatrixAt(i,x.makeTranslation(a,0,b));m.instanceMatrix.needsUpdate=true}))
    nyalaKini.clear();sambung.clear();jangkar.clear();kabelBaru()
  }
  /** Letakkan pelampung dunia: nomor[m] di tambatan m, sisanya di geladak, atau di sela bila sudah dipasang. */
  function tampilPelampung({nomor,naik,sela=[],hadap=hadapLihat}){
    hadapLihat=hadap
    const {lipat}=tokohIni,di=new Set()
    sambung.clear();jangkar.clear()
    nomor.forEach((n,m)=>{if(!n)return;const g=salinan.get(n);M.adegan.add(g);g.visible=true;g.position.set(T[m][0],naik?tinggi(n):APUNG,T[m][2]);g.rotation.set(TENGADAH*rad,hadap*rad,0);sambung.set(n,m);di.add(n)})
    sela.forEach((n,g)=>{if(!n)return;const o=salinan.get(n),[a,,b]=SELA[V][g];M.adegan.add(o);o.visible=true;o.position.set(a,tinggi(n),b);o.rotation.set(TENGADAH*rad,hadap*rad,0);jangkar.set(n,new Vector3(a,.14,b));di.add(n)})
    nomorAda.filter(n=>!di.has(n)).forEach((n,i)=>{const o=salinan.get(n);if(!lipat){o.visible=false;return}lipat.badan.add(o);o.visible=true;o.position.set(...GELADAK[i]);o.rotation.set(TENGADAH*rad,(hadap-(lipat.akar.rotation.y/rad))*rad,0)})
  }
  const sembunyikan=()=>{for(const g of salinan.values())g.visible=false}
  const isiTambatan=k=>['tambatan1','tambatan2','tambatan3'].map(w=>{const b=Object.entries(k?.b||{}).find(([,q])=>q[0]===w);return b?+b[0].slice(5):null})

  // Hiasan -------------------------------------------------------------------------------------------------
  const lapang=(x,z)=>T.every(q=>hypot(x-q[0],z-q[2])>1.75)&&hypot(x-S[0],z-S[2])>1.3&&hypot(x-E[0],z-E[2])>1.7
  const diPasar=(x,z)=>P0.di(x,z)>.3
  M.adegan.add(
    rumput(M,{jumlah:300,luas:[pasar[0]-6,pasar[2]-6,pasar[0]+6,pasar[2]+6],tinggi:tanah,boleh:(x,z)=>diPasar(x,z)&&hypot(x-pasar[0],z-pasar[2])>3.2,warna:['#eef6f6','#cfe3e4','#dcecee'],besar:.62}),
    tabur(M,{geometri:bola(.09,{sisi:6,pipih:.6}),bahan:M.bahan('es',{warna:'#ffffff'}),jumlah:260,biji:11,letak(r){const x=r.antara(-15,15),z=r.antara(-15,18);return lapang(x,z)&&tanah(x,z)<.02?{x,y:.0,z,s:r.antara(.35,1.3),ry:r()*6,warna:r.pilih(['#e9f6fd','#c9e3f3','#ffffff'])}:null}}))
  serbukBintang(M,{jumlah:150,luas:[-9,.2,-9,9,5,9],warna:['#f4f9ff','#dcebff'],besar:.5,kuat:.55})

  // Tiga dudukan pita yang tetap di puncak pelampung sesudah lintasannya jadi.
  const dudukan=[0,1,2].map(i=>{const g=M.benda.benda({rupa:'jepit',warna:'biru',id:'dudukan'+i});g.visible=false;M.adegan.add(g);return g})
  const tampilDudukan=ya=>dudukan.forEach((g,m)=>{g.visible=ya;if(ya){g.position.set(...puncak(m,data.lampu[m]));g.position.y-=.1;g.rotation.set(0,HD()*rad,0)}})

  susun(0)
  kusut(1,{langsung:true});pita.nyala(.32)

  const nomorTambatan=k=>{const n=isiTambatan(k);return n.some(Boolean)?n:data.lampu}
  const nomorSela=k=>{const n=['sela1','sela2','sela3','sela4'].map(w=>{const b=Object.entries(k?.b||{}).find(([,q])=>q[0]===w);return b?+b[0].slice(5):0});return n}
  const kendurAwal=()=>{const s=[...data.lampu].sort((a,b)=>a-b);return nomorAda.filter(n=>!data.lampu.includes(n)).map(n=>s.filter(x=>x<n).length)}
  const kapalDi=k=>{const {lipat}=tokohIni;if(!lipat)return;kapal.naik=false;M.gerak.hentikan(lipat.akar);ukuranKapal(1);lipat.akar.visible=true;lipat.akar.rotation.set(0,0,0);lipat.taruh(k.slice(0,3),k[3]*rad);lipat.akar.updateMatrixWorld(true)}
  async function lihatLipat({tokoh}){
    M.kam.bingkai([B(-2.1,-6.2,0),B(2.1,-6.8,0),B(.4,-6.3,3.1),[E[0],E[1]+.4,E[2]]],{putar:PB,angkat:12,longgar:1.06})
    await tokoh.lipat?.lonjak(1,.18)
  }
  // Di layar yang pendek, tiang tinggi di belakang boleh terpotong supaya nomornya tetap besar.
  const lega=()=>M.canvas.clientHeight>=700
  const diAtas=(g,y=.4)=>new Vector3(g.x,g.y+y,g.z)

  return {
    rona:{angkat:[-.014,-.004,.018],tengah:[1,1,1.01],terang:[1.05,1.005,.95],jenuh:1.15,kontras:1.12},pasca:{pajanan:1.04},suasana:'cincin',lantai:'es',tanah,
    teduh:{pusat:new Vector3(...A(0,-5,1)),jari:19},
    titik:{
      dermaga:{di:A(-1.95,-9.3,YD),hadap:PA+18,nama:'dermaga',lantai:'kayu',tera:[...A(.1,-9,YD),PA-10],lipat:KAPAL.dermaga,lipatJauh:true,
        kamera:{putar:-24,angkat:12,titik:[A(.2,-6.8,3)],rebah:{angkat:9}}},
      tambatan:{di:A(.74,-3.55),hadap:PA,nama:'tambatan',tera:[...A(1.46,-2.6),PA-16],lipat:KAPAL.tambatan,lipatJauh:true,
        kamera:{putar:PA,angkat:17,titik:[A(-.95,-1.7,2.2),A(-1.7,-1.7,.2)],tegak:{dekat:7},rebah:{angkat:14}}},
      lintasan:{di:TEPI[0].slice(0,3),hadap:TEPI[0][3],nama:'lintasan pita',tera:TEPI[1],lipat:KAPAL.lintasan,lipatJauh:true,
        kamera:{putar:PB,angkat:11,titik:[B(.6,-4,2.6)],tegak:{dekat:7.4},rebah:{angkat:10},ikut:{putar:PB}},
        tanda:{titik:[kerangka(-18)(-1.8,30,1),kerangka(-18)(7.4,30,12)],putar:-18,angkat:5}}
    },
    jalan:[['dermaga','tambatan',[A(-1.2,-8,YD),A(-.6,-6.6),A(.6,-4.6)]],{dari:'tambatan',ke:'lintasan',lewat:[A(2.6,-1.4),A(2.8,1.7),A(2.7,3.4)],pintu:'E07/pelampung'}],
    peran:{
      'E07/6':{kila:[...B(-1.2,-7.4),PB+8],tera:[...B(-.32,-7.8),PB+2]},
      'E07/tutup':{kila:[...B(-1.2,-7.4),PB+8],tera:[...B(-.32,-7.8),PB+2]}
    },
    siap({tokoh}){tokohIni=tokoh;pasangPeluncur(M,tokoh.lipat)},
    tata({varian,langkah=0}){
      susun(varian);pegang=null;hadapLihat=langkah>=4?PB:PA
      kapalDi(KAPAL.dermaga);tampilDudukan(false)
      tampilPelampung({nomor:data.mula,naik:false})
      kusut(1,{langsung:true});pita.nyala(.32);pita.denyut(-1)
      tarik(9,true)
    },
    babak:{
      'E07/pelampung':()=>({
        kamera:{putar:PA,angkat:37,titik:[...T.map(([x,,z])=>[x,APUNG+.8,z]),A(-2.1,-1.7,.1),A(2.1,.6,.1),A(-.75,4.1,.1)],rebah:{putar:PA+12,angkat:34}},
        wadah:{
          ...Object.fromEntries(T.map(([x,,z],m)=>['tambatan'+(m+1),{slot:(i,r,id)=>[x,id?APUNG:DEK+.06,z,PA,id?TENGADAH:0],skala:BESAR}])),
          dek:{slot:GELADAK.map(g=>[...diKapal(KAPAL.tambatan,g),PA,TENGADAH]),soket:false,skala:BESAR}
        },
        pasang(P){
          kapalDi(KAPAL.tambatan)
          if(P.tokoh.lipat)P.ikut('dek',P.tokoh.lipat.badan)
          sembunyikan();jangkar.clear();hadapLihat=PA
          pegang=n=>P.benda('apung'+n)
          return {
            tampil(r,{awal,baca}){
              sambung.clear();baca.tambatan.forEach((t,m)=>{if(t.nomor)sambung.set(t.nomor,m)})
              if(awal)tarik(9,true)
              return .55
            },
            lepas(){pegang=null}
          }
        }
      }),
      'E07/pita':()=>({
        kamera:{putar:PB+9,angkat:25,wadah:['gulungan','tambatan1','tambatan2','tambatan3'],get titik(){return [...lega()?[[E[0],E[1]+.4,E[2]],B(-3,-1.6,.1)]:[B(-1.9,-1.6,.1)],B(2.1,-3,.1),B(-1.8,-6.1,0)]},rebah:{angkat:20}},
        wadah:{
          gulungan:{slot:[-1,0,1].map(i=>[...B(.98+i*1.04,-5.45,.5),HD()]),soket:false},
          ...Object.fromEntries(T.map((_,m)=>['tambatan'+(m+1),{slot:()=>{const q=puncak(m,data.lampu[m]);return [q[0],q[1]-.1,q[2],HD()]}}]))
        },
        pasang(P){
          const {lipat}=P.tokoh,ujung=['ujung1','ujung2','ujung3'],rumah=ujung.map((_,i)=>P.slot('gulungan',i).p.clone()),lalu=ujung.map(()=>new Vector3(0,-9,0))
          tampilDudukan(false);sembunyikan();tampilPelampung({nomor:data.lampu,naik:true,hadap:PB});pita.nyala(.55)
          // Rak kecil tempat tiga dudukan pita menunggu.
          P.rakit(r=>r.di({x:rumah[1].x,z:rumah[1].z,ry:PB*rad},q=>{
            q.pasang('kayu',papan(3.3,.42,.07,{biji:5}),{y:.4});for(const s of [-1,1]){q.pasang('kayuGelap',kotak(.12,.4,.36,{r:.03}),{x:s*1.42});q.pasang('kuningan',kotak(.16,.05,.46,{r:.02}),{x:s*1.42,y:.46})}
          }))
          // Lipat melipat dirinya jadi kecil, lalu menunggu di awal pita.
          let tuju=0,dasar=false
          if(lipat){
            kapalDi(KAPAL.lintasan)
            const asal=lipat.akar.position.clone(),akhir=new Vector3()
            M.bunyi?.('kemas',{bahan:'kertas',tunda:.15})
            M.gerak.dari(.95,(k,t)=>{ukuranKapal(1-.62*k);pita.di(0,akhir);akhir.y+=.5*kapal.s+.03;lipat.akar.position.lerpVectors(asal,akhir,k);lipat.akar.position.y+=1.5*sin(PI*t);if(t>=1){kapal.naik=true;kapal.f=0}},{ease:'halus',atas:lipat.akar,saat:'luncur'})
          }
          // Pitanya selalu mengikuti dudukan, juga saat dudukannya masih ditarik jari.
          const lintas=()=>{
            const l=[]
            ujung.forEach((id,i)=>{const g=P.benda(id);if(!g)return;const diRak=P.r.di(id)==='gulungan';if(diRak&&g.position.distanceTo(rumah[i])<.5)return;const m=['tambatan1','tambatan2','tambatan3'].indexOf(P.r.di(id));l.push({p:[g.position.x,g.position.y+.1,g.position.z],mantap:!diRak&&g.position.distanceTo(P.slot(P.r.di(id)).p)<.1,m})})
            return l
          }
          function susunPita(langsung){
            const l=lintas(),q=[S];let a=S
            for(const o of l){q.push(...lurus(a,o.p,.1),o.p);a=o.p}
            if(!l.length)q.push(B(-1.12,-4.62,1.42),B(-1.05,-4.42,1.0))
            else if(l.length<3||!dasar){const [r,d]=[.05,.36];q.push([a[0]+B(r,d)[0],a[1]-.1,a[2]+B(r,d)[2]],[a[0]+B(r,.5)[0],a[1]-.62,a[2]+B(r,.5)[2]])}
            return bentang(q,{langsung:true})
          }
          P.tiap(()=>{
            if(dasar)return
            let gerak=false
            ujung.forEach((id,i)=>{const g=P.benda(id);if(g&&g.position.distanceToSquared(lalu[i])>1e-5){lalu[i].copy(g.position);gerak=true}})
            if(gerak)susunPita()
          })
          return {
            tampil(r,{awal,baca}){
              if(dasar)return
              susunPita()
              // Lipat naik sampai pelampung terakhir yang masih menanjak. Di bagian yang menukik ia tergelincir balik.
              const j=baca.jalur,titikDi=i=>i<1?0:bagianDi(new Vector3(...puncak(['tambatan1','tambatan2','tambatan3'].indexOf(j[i-1].tambatan),j[i-1].nomor)))*pita.panjang
              const aman=titikDi(baca.lipat)
              if(!lipat)return
              const dari=kapal.f*pita.panjang||tuju
              tuju=aman
              if(awal){kapal.f=aman/pita.panjang;return}
              const jalan=(a,b,detik,ease)=>M.gerak.dari(detik,k=>{kapal.f=max(0,min(1,(a+(b-a)*k)/pita.panjang))},{ease,atas:kapal})
              if(baca.belok===null){if(Math.abs(aman-dari)>.1)M.bunyi?.('layar',{kuat:.6});jalan(dari,aman,.8,'halus');return .7}
              const lewat=min(pita.panjang,aman+1.1),balik=max(0,(aman+titikDi(baca.lipat-1))/2)
              tuju=balik
              M.bunyi?.('layar',{kuat:.6})
              jalan(dari,lewat,.6,'halus').then(ya=>{if(ya){M.bunyi?.('seret',{bahan:'es'});jalan(lewat,balik,.75,'pantul')}})
              return 1.1
            },
            beres(){dasar=true},
            lepas(){dasar=true}
          }
        }
      }),
      'E07/sela':()=>({
        kamera:{putar:PB+9,angkat:27,get titik(){return [...lega()?[[E[0],E[1]+.2,E[2]],B(-3,-1.6,.1)]:[B(-1.9,-1.6,.1)],...T.map((q,m)=>puncak(m,data.lampu[m])),B(1.9,-3,.1)]},rebah:{angkat:21}},
        wadah:{
          dek:{slot:GELADAK.slice(0,2).map(g=>[...diKapal(KAPAL.lintasan,g),PB,TENGADAH]),soket:false,skala:BESAR},
          ...Object.fromEntries(SELA[V].map(([x,,z],g)=>['sela'+(g+1),{slot:(i,r,id)=>[x,id?tinggi(+id.slice(5)):.05,z,PB,id?TENGADAH:0],skala:BESAR}]))
        },
        pasang(P){
          kapalDi(KAPAL.lintasan)
          if(P.tokoh.lipat)P.ikut('dek',P.tokoh.lipat.badan)
          tampilPelampung({nomor:data.lampu,naik:true,hadap:PB});tampilDudukan(true)
          for(const n of nomorAda)if(!data.lampu.includes(n))salinan.get(n).visible=false
          pegang=n=>P.benda('apung'+n)
          return {
            tampil(r,{awal,baca}){
              jangkar.clear();baca.sela.forEach((t,g)=>{if(t.nomor)jangkar.set(t.nomor,new Vector3(SELA[V][g][0],.14,SELA[V][g][2]))})
              if(!awal)M.bunyi?.('layar',{kuat:.5})
              pitaPenuh(baca.sela.map(t=>t.nomor||0),baca.sela.flatMap((t,g)=>t.kendur?[g]:[]),{detik:awal?1.2:.7,ease:awal?'halus':'lenting'})
              return .6
            },
            lepas(){pegang=null}
          }
        }
      })
    },
    tuntas(k,{langsung,keadaan}){
      const n=k.split('/')[1]
      if(n==='pelampung'){tampilPelampung({nomor:nomorTambatan(keadaan),naik:langsung});if(langsung){kapalDi(KAPAL.lintasan);tampilPelampung({nomor:nomorTambatan(keadaan),naik:true});kusut(.03,{langsung:true});tarik(9,true)}}
      if(n==='pita'){pitaPenuh([],[],{langsung,detik:.9});pita.nyala(.55);tampilDudukan(true);if(langsung)tarik(9,true)}
      if(n==='sela'){tampilPelampung({nomor:data.lampu,naik:true,sela:nomorSela(keadaan),hadap:PB});pitaPenuh(nomorSela(keadaan),[],{langsung});if(langsung){pita.nyala(1);tarik(9,true)}}
    },
    adegan:{
      async 'E07/buka:1'({tokoh}){
        // Pita dari menara pertama masih bercahaya di langit. Sesudah tiang ini, ia putus dan kusut di es.
        M.kam.bingkai([[E[0],E[1]-2.2,E[2]],[E[0],E[1]+1,E[2]],B(-3.9,12,9.6)],{putar:PB+24,angkat:6,longgar:1.15,dekat:9})
        tokoh.kila.lirik(new Vector3(...T[1]))
        await M.gerak.jeda(1.5)
        M.kam.bingkai([[E[0],E[1]+.6,E[2]],B(-1.9,-3.6),B(2.4,-.2),B(1.2,-2.6)],{putar:PB+24,angkat:27,longgar:1.04})
        await M.gerak.jeda(.7)
      },
      async 'E07/buka:2'({tokoh,cerita}){
        await M.gerak.jeda(.1)
        cerita.bingkaiCerita()
        tokoh.tera.lihat(new Vector3(...T[0]))
        await M.gerak.jeda(.8)
        tokoh.tera.aturHadap((PA-10)*rad)
      },
      async 'E07/buka:3'({tokoh}){
        if(!tokoh.lipat)return
        M.kam.bingkai([diKapal(KAPAL.dermaga,[2.1,0,0]),diKapal(KAPAL.dermaga,[-.6,0,0]),diKapal(KAPAL.dermaga,[-.1,2.8,0])],{putar:PA,angkat:9,longgar:1.1})
        M.bunyi?.('layar',{kuat:.7})
        await tokoh.lipat.lonjak(1,.18)
      },
      async 'E07/pelampung:beres'({babak}){
        // Tiap pelampung naik setinggi nomornya, dari nomor terkecil. Urutannya langsung terlihat.
        babak.grup.visible=false
        M.kam.bingkai([...T.map((q,m)=>[q[0],tinggi(data.lampu[m])+.9,q[2]]),...T,A(-2,-2.4),A(2,-2.4)],{putar:PA,angkat:20,longgar:1.12})
        await M.gerak.jeda(.35)
        for(const [i,m] of urutTambatan(V).entries()){
          const n=data.lampu[m],g=salinan.get(n),y=g.position.y
          M.bunyi?.('angkat',{nada:i*4})
          M.gerak.dari(1.0,k=>{g.position.y=y+(tinggi(n)-y)*k},{ease:'lenting',atas:g})
          await M.gerak.jeda(.36)
        }
        await M.gerak.jeda(.9)
      },
      async 'E07/pita:beres'({babak,tokoh}){
        // Lipat meluncur sepanjang pita sampai puncak, lalu melayang turun dan membuka lipatannya lagi.
        const {lipat}=tokoh
        babak.grup.visible=false
        await M.gerak.jeda(.75)
        if(!lipat)return
        const mula=kapal.f
        M.bunyi?.('layar')
        // Kamera menatap sedikit di depan Lipat supaya ia tetap di tengah gambar.
        const depan=(k,t)=>pita.di(min(1,.5-.5*cos(PI*min(1,t))),bidik.akar.position)
        depan(0,.1);M.kam.ikuti(bidik,{putar:PB+38,angkat:15,jarak:5.6,naik:.5,tegak:{jarak:6.4}})
        await M.gerak.dari(.7,k=>{kapal.f=mula*(1-k)},{ease:'halus',atas:kapal})
        await M.gerak.dari(4,k=>{kapal.f=.5-.5*cos(PI*k);depan(k,k+.12);pita.denyut(kapal.f)},{ease:'rata',atas:kapal})
        pita.denyut(-1)
        M.bunyi?.('nyala');M.percik(diAtas(lipat.akar.position,.6),{jumlah:16,sebar:1.4,naik:1.8})
        kapal.naik=false
        M.kam.bingkai([B(-2.2,-6,0),B(2.4,-6,0),[E[0],E[1]+.6,E[2]],B(1.6,-6,2.6)],{putar:PB,angkat:17,longgar:1.05})
        M.bunyi?.('layar',{kuat:.6})
        await luncur(M,lipat,[lipat.akar.position.clone(),B(-1.7,4.8,5.6),B(1.1,1.2,5),B(2.3,-2.6,3.3),B(2.5,-4.9,1.3),KAPAL.lintasan.slice(0,3)],{detik:2.6,serbuk:false,ease:'sinus',saat:f=>ukuranKapal(.38+.62*max(0,(f-.35)/.65))})
        ukuranKapal(1);lipat.aturHadap(KAPAL.lintasan[3]*rad)
        M.bunyi?.('letak',{bahan:'es'});M.kam.hentak(.03)
        M.percik(new Vector3(...KAPAL.lintasan.slice(0,3)).setY(.05),{jenis:'debu',jumlah:14,sebar:2,naik:.7,warna:['#ffffff','#dcedfb']})
        tampilPelampung({nomor:data.lampu,naik:true,hadap:PB})
      },
      'E07/pita:tutup:0':lihatLipat,'E07/sela:tutup:0':lihatLipat,
      async 'E07/sela:beres'({babak}){
        // Cahaya dari menara pertama turun lewat tiang, melewati kelima pelampung, lalu tiba di penggulung.
        babak.grup.visible=false
        M.kam.bingkai([B(-2.4,-5.8,0),B(-3.5,-1,0),B(2.2,-5.4,0),[E[0],E[1]+1.4,E[2]],...T.map((q,m)=>puncak(m,data.lampu[m]))],{putar:PB,angkat:18,longgar:1.06})
        await M.gerak.jeda(.7)
        M.bunyi?.('nyala')
        await M.gerak.dari(2.1,k=>{pita.denyut(1-k);pita.nyala(.55+.45*k)},{ease:'sinus',atas:kapal})
        pita.denyut(-1);pita.nyala(1)
        M.percik(new Vector3(S[0],S[1]+.4,S[2]),{jumlah:18,sebar:1.5,naik:2})
        await M.gerak.jeda(.3)
      },
      async 'E07/tutup:1'(){
        // Penggulungnya mencoba berputar, lalu berhenti lagi.
        M.kam.bingkai([B(-2.7,-5,0),B(.1,-7.6,0),B(-1.3,-5.2,2.6)],{putar:PB+30,angkat:15,longgar:1.12})
        await M.gerak.jeda(.5)
        M.bunyi?.('mesin',{kuat:.5})
        const a=kelosS.rotation.z
        await M.gerak.dari(.55,k=>{kelosS.rotation.z=a-.35*k},{ease:'halus',atas:kelosS})
        M.bunyi?.('seret',{bahan:'kayu',kuat:.6})
        await M.gerak.dari(.8,k=>{kelosS.rotation.z=a-.35*(1-k)},{ease:'pantul',atas:kelosS})
      },
      async 'E07/tutup:2'({cerita}){cerita.bingkaiCerita();await M.gerak.jeda(.2)}
    },
    perjalanan:{
      async 'E07>tambatan'({tokoh}){
        const {kila,tera,lipat}=tokoh,kursi=[[kila,.3,.12,.3,70],[tera,.42,.12,-.34,70]],duduk=tumpangan(lipat,kursi)
        lipat.akar.updateMatrixWorld(true)
        M.kam.ikuti(lipat,{putar:PA+38,angkat:17,jarak:9.4,naik:1.1})
        const tempat=([t,x,y,z])=>lipat.badan.localToWorld(new Vector3(x,y,z))
        M.bunyi?.('loncat')
        const naik=kursi.map((k,i)=>M.gerak.lompat(k[0].akar,tempat(k),{tinggi:.8,detik:.62,tunda:i*.18}))
        await naik[0]
        kila.lengan(1.6,1.6);await naik[1]
        M.bunyi?.('layar')
        await luncur(M,lipat,[KAPAL.dermaga.slice(0,3),A(-1.25,-6.6,.47),A(-3.1,-6.35,.47),A(-3.95,-5.3,.47),A(-3.1,-4.45,.47),KAPAL.tambatan.slice(0,3)],
          {detik:3.9,saat(f){duduk();M.kam.ikuti(lipat,{putar:PA+38-34*f*f,angkat:17+3*f,jarak:9.4-.8*f,naik:1.1})}})
        lipat.aturHadap(KAPAL.tambatan[3]*rad)
        kila.lengan(0,0)
        const turun=[[kila,A(.74,-3.55),PA],[tera,A(1.46,-2.6),PA-16]].map(([t,p,h],i)=>{t.aturHadap(h*rad);return M.gerak.lompat(t.akar,new Vector3(...p),{tinggi:.7,detik:.6,tunda:i*.16})})
        await Promise.all(turun)
      },
      async 'E07>lintasan'({tokoh}){
        // Ujung pita yang lepas ditarik pulang oleh penggulungnya. Semua meluncur mengejarnya mengitari laguna.
        const {kila,tera,lipat}=tokoh,detik=4.6
        M.bunyi?.('layar')
        for(const t of [kila,tera])t.lengan(1.3,1.3,.6)
        M.gerak.dari(detik*.94,k=>{kusut(1-.97*k,{langsung:true})},{ease:'sinus',atas:pita,saat:'gulung'})
        for(const g of salinan.values())if(g.parent===M.adegan){const a=g.rotation.y;M.gerak.dari(1.6,k=>{g.rotation.y=a+(PB-PA)*rad*k},{tunda:1.2,atas:g,saat:'hadap'})}
        hadapLihat=PB
        const a=kila.akar.position.clone(),b=tera.akar.position.clone(),halus=f=>f*f*(3-2*f)
        const jalan=[
          luncur(M,kila,[a,A(1.9,-3.75),A(2.8,-2.2),A(2.9,.2),TEPI[0].slice(0,3)],{detik:detik-.5}),
          luncur(M,tera,[b,A(2.4,-2),A(3,-.9),TEPI[1].slice(0,3)],{detik:detik-2,tunda:1.4}),
          luncur(M,lipat,[lipat.akar.position.clone(),A(-2.9,-3.7,.47),A(-3.7,-1.6,.47),A(-3.8,1,.47),A(-3.4,4,.47),A(-2.8,5.8,.47),KAPAL.lintasan.slice(0,3)],{detik,saat(f){
            // Kamera menyapu dari seberang laguna, menatap ujung pita yang ditarik pulang dan Kila yang mengejarnya.
            const k=halus(min(1,f*1.12))
            bidik.akar.position.copy(kini[NP-1]).setY(.4).lerp(kila.akar.position,.45)
            M.kam.ikuti(bidik,{putar:PA+(PB+9-360-PA)*k,angkat:18+15*sin(PI*min(1,f*1.1))+6*k,jarak:9.4+2.4*k,naik:.7})
          }})
        ]
        await Promise.all(jalan)
        for(const t of [kila,tera])t.lengan(0,0)
        lipat.aturHadap(KAPAL.lintasan[3]*rad);kila.aturHadap(TEPI[0][3]*rad);tera.aturHadap(TEPI[1][3]*rad)
        tampilPelampung({nomor:data.lampu,naik:true,hadap:PB})
      }
    },
    sentuhan:[
      ...lampuDermaga.map(l=>({di:l.titik,jari:.55,saat(){l.nyala>.5?l.atur(0,{detik:.3}):l.atur(1);M.bunyi?.(l.nyala>.5?'padam':'nyala')}})),
      {di:B(-3.6,-4.2,1.2),jari:.8,bunyi:['ketuk',{bahan:'kaca',nada:7}],saat(){M.percik(new Vector3(...B(-3.6,-4.2,1.9)),{jumlah:7,sebar:.8,naik:.8,warna:['#ffffff','#cfe8fb']})}},
      {di:A(1.5,-13.6,1.9),jari:.6,bunyi:['ketuk',{bahan:'logam',nada:3}],saat(){M.percik(new Vector3(...A(1.5,-13.6,2)),{jumlah:4,sebar:.5,naik:.6})}}
    ],
    uji:{pita,susun,pitaPenuh,kusut}
  }
}
