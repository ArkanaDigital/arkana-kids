// Bengkel penggulung di pagi hari. Balai kayunya setengah terbuka: dua roda besar berdiri di depan jendela bundar,
// mesin pita di seberangnya, dan gudang kecil menunggu di luar.
import {CatmullRomCurve3,Group,Mesh,PlaneGeometry,Vector3} from '../../mesin/tiga.mjs'
import {perakit,kotak,papan,tabung,bubut,bola,bintang,cincin,gerigi,tali} from '../../mesin/bentuk.mjs'
import * as p from '../../mesin/perabot.mjs'
import {rumput} from '../../mesin/hias.mjs'
import {serbukBintang} from '../../mesin/cuaca.mjs'
import {angka} from '../e08.mjs'
import {SALJU,kerangka,bertiga,langitCincin,busurCincin,kejauhan,perakitBeku,kios,kelos,buatPita,deretLampu,rusuk,gugusKristal,pasangPeluncur,iringan,
  tegakkanSoket,gandeng,putarPenuh,tersangkut,siapkanBusur,busurDi,kaitHias} from '../dunia.mjs'

const {PI,sin,cos,abs,sqrt,hypot}=Math,rad=PI/180
// CX roda penggulung, MX mesin pita. Keduanya menghadap kamera yang menatap ke -z.
const CX=4.3,MX=-4.5,ZR=-1.5,ZM=-2.2,RS=1.14,ZB=-5
const C=[[CX-1,1.78,ZR],[CX+.92,3.95,ZR]],K=[[MX-1.32,3.15,ZM],[MX+1.32,3.15,ZM]],WK=['kiri','kanan']
const lubang=(c,sudut,r=RS)=>[c[0]+r*sin(sudut*rad),c[1]+r*cos(sudut*rad)-.24,ZR+.24]
const PG=-34,G=kerangka(PG,15.5,-3.5),BALAI=bertiga(kerangka(0),0,.5,2.3),GUDANG=bertiga(G,PG,.4,-.6,-.12)
const NL=24,lampuDi=i=>{const f=i/(NL-1);return [CX+2.7-f*(CX+2.7-MX+2.6),6.15-.55*abs(sin(f*PI*3)),-3.5]}

export default function bangun(M,{selesai}){
  langitCincin(M,{zenit:'#2a62bd',tengah:'#8cbcf0',ufuk:'#ffe6c6',bawah:'#c3d6ea',lebarUfuk:.2,bintang:.25,awan:.6,
    matahari:{putar:128,angkat:33,warna:'#ffe0ae',kuat:5},cahayaLangit:1.05,pantulTanah:'#d8dfe6',
    kabut:{jauh:.004,rendah:.004,surut:.5,mulai:24,warna:'#dfe4ee',cahaya:'#fff0d4'},planet:{putar:12,angkat:12,jari:31,condong:.3}})
  busurCincin(M,{putar:12,rebah:24,guling:-14,jari:[205,268],kuat:1})
  const lantai=M.aturAir({jenis:'lantai',y:.004,pusat:[0,-.7],petak:30,luas:8.8,kilap:.17})
  lantai.muka.scale.x=17/8.8
  const R=perakitBeku(M),dalam=(x,z)=>abs(x)<8.7&&z>ZB&&z<3.8

  // Balai -----------------------------------------------------------------------------------------------------
  R.pasang('pasir',kotak(260,.2,260,{r:0}),{y:-.32,warna:'#e9f1f9',bahan:SALJU})
  R.pasang('batu',kotak(17.6,.3,9.4,{r:.05}),{y:-.31,z:-.7,warna:'#b9c6d2'})
  for(let i=0;i<17;i++)for(let j=0;j<9;j++)R.pasang('marmer',kotak(.97,.06,.95,{r:0}),{x:i-8,y:-.064,z:j*.97-4.58,warna:(i+j)%2?'#dfe7ec':'#7f9db2'})
  const JX=CX+.1,JY=3.95,JR=2.45
  for(let i=0;i<28;i++){
    const l=17.3/28,x=(i+.5)*l-8.65,s=JR*JR-(x-JX)**2,w=['#a06a3e','#935f37','#ab7447'][i*7%3],o={x,z:ZB,warna:w}
    if(s<=0)R.pasang('kayu',kotak(l-.02,6.7,.16,{r:.02,serat:'y'}),o)
    else{const q=sqrt(s);R.pasang('kayu',kotak(l-.02,JY-q,.16,{r:.02,serat:'y'}),o);R.pasang('kayu',kotak(l-.02,6.7-JY-q,.16,{r:.02,serat:'y'}),{...o,y:JY+q})}
  }
  R.pasang('kayuGelap',cincin(JR+.02,.2,{sisi:56,ruas:8}).rotateX(PI/2),{x:JX,y:JY,z:ZB-.1});R.pasang('kuningan',cincin(JR-.12,.04,{sisi:56,ruas:6}).rotateX(PI/2),{x:JX,y:JY,z:ZB+.16})
  for(let i=0;i<4;i++)R.pasang('kayuGelap',kotak(.07,JR*2,.07,{r:.015}).translate(0,-JR,0),{x:JX,y:JY,z:ZB+.02,rz:i*PI/4})
  R.pasang('kuninganTempa',tabung(.3,.26,.12,{sisi:20}).rotateX(PI/2),{x:JX,y:JY,z:ZB+.02})
  for(const y of [.55,6.55])R.pasang('kayuGelap',kotak(17.5,.24,.3,{r:.04}),{y,z:ZB+.08})
  for(const x of [-8.5,-2.15,1.55,8.5]){
    R.pasang('kayuGelap',kotak(.32,6.9,.32,{r:.05,serat:'y'}),{x,z:ZB+.2});R.pasang('kuningan',kotak(.4,.14,.4,{r:.03}),{x,y:.5,z:ZB+.2})
    rusuk(R,'kayuGelap',[x,6.75,ZB],[x,7.5,-.9],.24);rusuk(R,'kayuGelap',[x,5.2,ZB+.3],[x,6.95,-3.2],.16)
  }
  for(const [y,z] of [[7.02,-3.7],[7.34,-2]])R.pasang('kayuGelap',kotak(17.6,.18,.2,{r:.03}),{y,z})
  for(let i=0;i<18;i++)R.pasang('genteng',kotak(.95,.09,1.9,{r:.03}),{x:i*.98-8.33,y:7,z:-4.7,rx:-.19,warna:i%2?'#3b8d98':'#2f7f8b'})
  // Rak gulungan pita warna-warni di antara kedua mesin.
  for(const [j,y] of [.95,1.95,2.95,3.95].entries()){
    R.pasang('kayu',kotak(3.5,.08,.5,{r:.02}),{x:-.3,y,z:ZB+.42,warna:'#b98350'})
    for(let i=0;i<5;i++){const x=-1.6+i*.65,w=['#2f86f0','#e2553d','#f3b83a','#58ab62','#8d66cf','#2b9a9b'][(i*2+j*3)%6];R.pasang('kain',tabung(.21,.21,.3,{sisi:16,r:.02}).rotateX(PI/2),{x,y:y+.32,z:ZB+.3,warna:w});R.pasang('kayu',tabung(.27,.27,.04,{sisi:16}).rotateX(PI/2),{x,y:y+.32,z:ZB+.6,warna:'#d3a067'});R.pasang('kuningan',tabung(.07,.07,.04,{sisi:10}).rotateX(PI/2),{x,y:y+.32,z:ZB+.64})}
  }
  // Rangka kedua roda penggulung.
  for(const [x,y] of C){for(const s of [-1,1])rusuk(R,'kayuGelap',[x+s*(.5+y*.13),0,ZR-.42],[x+s*.08,y,ZR-.34],.2);R.pasang('kuninganTempa',tabung(.15,.15,.6,{sisi:14}).rotateX(PI/2),{x,y,z:ZR-.55})}
  // Badan mesin pita, dengan dua mulut tempat pitanya keluar.
  R.pasang('cat',kotak(5.7,4.5,1.3,{r:.14}),{x:MX,y:.1,z:-3.6,warna:'#2f7d86'})
  for(const y of [.35,1.62,4.35])R.pasang('kuningan',kotak(5.8,.1,1.38,{r:.03}),{x:MX,y,z:-3.6})
  for(const [x] of K){R.pasang('kayuGelap',kotak(1,.32,.16,{r:.04}),{x,y:1.12,z:-2.93});R.pasang('kuningan',tabung(.09,.09,.9,{sisi:12}).rotateZ(PI/2).translate(.45,0,0),{x,y:1.08,z:-2.86});R.pasang('kuninganTempa',tabung(.17,.17,.72,{sisi:14}).rotateX(PI/2),{x,y:3.15,z:-2.95})}
  for(const [x,t] of [[-2.1,1.1],[-1.3,.8],[1.9,1.2]]){R.pasang('tembaga',tabung(.2,.17,t,{sisi:16}),{x:MX+x,y:4.6,z:-3.7});R.pasang('kuningan',cincin(.21,.04,{sisi:18,ruas:6}),{x:MX+x,y:4.6+t-.06,z:-3.7})}
  p.pipa(R,[[MX+1.9,5.9,-3.7],[MX+2.7,6,-3.8],[MX+3.05,5.2,-4.3],[MX+3.05,3.2,-4.6]],{r:.1,logam:'tembaga'})
  p.krat(R,{x:-7.7,z:-1.2,ry:.3});p.krat(R,{x:-7.6,y:.72,z:-1.3,ry:-.2,s:.8});p.tong(R,{x:-7.8,z:.1});p.tong(R,{x:7.9,z:-3.6});p.krat(R,{x:7.75,z:-2.4,ry:-.3,s:.9})
  for(const x of [-7.3,-2.15,8])p.lentera(R,{x,y:4.4,z:ZB+.65,gantung:true,s:.9})
  R.pasang('kain',tali(Array.from({length:NL},(_,i)=>{const q=lampuDi(i);return [q[0],q[1]+.1,q[2]]}),{r:.018,sisi:5,ruas:70}),{warna:'#51606f'})

  // Gudang kecil di luar, dengan rak kaitnya --------------------------------------------------------------------
  const rakG=G(1.3,3.1)
  kios(R,{x:rakG[0],y:-.12,z:rakG[2],ry:PG*rad,l:4.6,d:2.3,t:3.1,tingkat:2,warna:['#d9892f','#f7ead0'],meja:false,isi:'kosong',biji:4})
  R.di({x:rakG[0],y:-.12,z:rakG[2],ry:PG*rad},r=>{for(const y of [1.35,2.35]){r.pasang('kayuGelap',kotak(4.3,.12,.12,{r:.03}),{y:y+.52});for(let i=0;i<8;i++)kaitHias(r,{x:(i-3.5)*.5,y,z:.02})}})
  for(const [r,d,s] of [[-2.4,2.2,.9],[4.4,1.2,1]]){const [x,,z]=G(r,d);p.krat(R,{x,y:-.12,z,ry:r,s})}
  for(const [x,z,s,b] of [[-11.2,-3.4,1.7,1],[-10.4,1.8,1.2,2],[10.9,-7.6,1.6,3],[21.4,-9.5,1.9,4],[22.6,-2.6,1.3,5]])p.pohon(R,{x,y:-.15,z,s,jenis:'cemara',biji:b,warna:'#8fb3b0'})
  gugusKristal(R,{x:-10.8,y:-.15,z:4.6,jumlah:6,besar:1.1,biji:4});gugusKristal(R,{x:11.6,y:-.15,z:-4.2,jumlah:5,besar:1,biji:7})
  R.jadi(M.adegan,{nama:'bengkel'})
  kejauhan(M,{selesai,putar:6,pusat:[3,0],jauh:1.2})
  M.adegan.add(rumput(M,{jumlah:260,luas:[-15,-9,24,10],tinggi:()=>-.12,boleh:(x,z)=>!dalam(x,z)&&hypot(x-rakG[0],z-rakG[2])>3,warna:['#f2f8f8','#d5e6e6','#e2efef'],besar:.6}))
  serbukBintang(M,{jumlah:130,luas:[-8,.4,-4.5,8,6,3],warna:['#fff0cf','#ffe2b0'],besar:.45,kuat:.6})

  // Roda dengan sepuluh lubang -------------------------------------------------------------------------------------
  const roda=(c,j,isi)=>{
    const g=new Group(),r=perakit(M,{ao:false})
    r.pasang('kayu',gerigi(26,j,.2,{gigi:.11,poros:.2,jari:5}),{warna:'#b98350'});isi(r)
    r.pasang('kuninganTempa',tabung(.28,.24,.24,{sisi:20}).rotateX(PI/2),{z:.08});r.pasang('kuningan',bintang(.2,.05,{r:.01}),{z:.35})
    r.jadi(g,{nama:'roda',diam:false});g.position.set(...c);M.adegan.add(g)
    const h=new Mesh(new PlaneGeometry(j*2.5,j*2.5),M.pendar({warna:'#ffc46a',kuat:0,pola:'cincin'}))
    h.position.z=.34;h.visible=false;h.userData.tanpaPeta=true;h.renderOrder=6;g.add(h)
    g.userData.terang=n=>{h.visible=n>.02;h.material.uniforms.uKuat.value=n}
    return g
  }
  const pita10=(r,a,b,warna)=>r.pasang('cat',bubut([[a,0],[b,0],[b,.07],[a,.07],[a,0]],{sisi:48}).rotateX(PI/2),{z:.08,warna})
  const RD=C.map((c,i)=>roda(c,1.5,r=>{pita10(r,.86,1.42,i?'#2c5a86':'#24527e');for(let k=0;k<10;k++){const x=RS*sin(k*36*rad),y=RS*cos(k*36*rad);r.pasang('karet',tabung(.185,.185,.03,{sisi:16,r:0}).rotateX(PI/2),{x,y,z:.145,warna:'#141c28'});r.pasang('kuningan',cincin(.19,.028,{sisi:20,ruas:6}).rotateX(PI/2),{x,y,z:.14})}}))
  const RK=K.map(c=>roda(c,1.28,r=>{pita10(r,.72,1.12,'#24527e');for(let k=0;k<10;k++)r.pasang('lampuMati',bola(.085,{sisi:10}).translate(0,-.085,0),{x:.92*sin((k+.5)*36*rad),y:.92*cos((k+.5)*36*rad),z:.16})}))
  const rangkai=deretLampu(M,{jumlah:NL,bentuk:bola(.1,{sisi:10}),pendar:.5,kuat:.6})
  for(let i=0;i<NL;i++)rangkai.letak(i,...lampuDi(i))

  // Dua kelos yang akan diisi mesin pita, dan pita yang mengalir ke sana ------------------------------------------------
  const kelosDi=i=>[K[i][0],.56,-.7],gulungan=[0,1].map(()=>{
    const g=new Group(),r=perakit(M,{ao:false});kelos(r,{r:.52,lebar:.46,isi:.3,terang:.1});r.jadi(g,{nama:'kelos',diam:false})
    const s=perakit(M,{ao:false}),d=new Group();s.pasang('kain',tabung(.44,.44,.44,{sisi:28,r:.01}).rotateX(PI/2),{z:-.22,warna:'#3d8df2',bahan:{pancar:'#1f74ff',terang:.55}});s.jadi(d,{nama:'isi kelos',diam:false})
    g.add(d);g.userData.isi=n=>{d.visible=n>0;d.scale.set(.68+.32*n,.68+.32*n,1)};return g
  })
  const pita=[0,1].map(()=>{const q=buatPita(M,{lebar:.42,ruas:26,kibar:.02});q.tampil(false);return q})
  const jalur=i=>new CatmullRomCurve3([[1.3,-2.95],[1.24,-2.6],[.9,-1.9],[.86,-1.3],[1.03,-.72]].map(([y,z])=>new Vector3(K[i][0],y,z)),false,'centripetal')
  function letakGulungan(di,lipat){gulungan.forEach((g,i)=>{const kapal=di==='lipat'&&lipat;(kapal?lipat.badan:M.adegan).add(g);g.visible=di!=='lipat'||!!lipat;g.position.set(...kapal?[.75+i*.78,.74,0]:kelosDi(i));g.rotation.set(0,kapal?PI/2:.8,0);g.scale.setScalar(kapal?.78:1)})}

  // Keadaan dunia --------------------------------------------------------------------------------------------------------
  let data=angka[0],busurDunia=[],penuh=[false,false],tokohIni={}
  const selAwal=new Group();M.adegan.add(selAwal)
  function tampilBusur(k){
    for(const g of busurDunia)g.removeFromParent()
    busurDunia=[]
    WK.forEach((w,i)=>{
      let m=0
      for(const [id] of Object.entries(k?.b||{}).filter(([,q])=>q[0]===w).sort((a,b)=>a[1][1]-b[1][1])){
        const j=+id.slice(8)-1,n=data.potongan[j],g=M.benda.benda({rupa:'busur',nilai:n,panjang:n,warna:['merah','kuning','hijau'][j],id:'dunia'+id}),q=busurDi(K[i],m,n)
        siapkanBusur(M,g,n)((m+n/2)*36*rad);g.position.set(q[0]-K[i][0],q[1]-K[i][1],.2);RK[i].add(g);busurDunia.push(g);m+=n
      }
      penuh[i]=m===10
    })
  }
  const nyalakan=(ya,o)=>{for(let i=0;i<NL;i++)rangkai.atur(i,ya?1:0,o)}
  // Catatan kait di tiang gudang.
  const catatan=new Group(),rc=perakit(M,{ao:false}),diCatatan=G(-1.05,1.75,2.05)
  rc.pasang('kertas',papan(.62,.8,.014,{biji:2,lenting:.03,r:.004}).rotateX(PI/2),{warna:'#fff4d6'});for(let i=0;i<4;i++)rc.pasang('kertas',kotak(.42,.03,.004,{r:0}),{y:.2-i*.14,z:.02,warna:'#6b7f95'})
  rc.jadi(catatan,{nama:'catatan',diam:false});M.adegan.add(catatan)

  return {
    rona:{angkat:[-.012,-.005,.012],tengah:[1.02,1,.985],terang:[1.045,1.005,.95],jenuh:1.14,kontras:1.12},pasca:{pajanan:1.02},suasana:'cincin',lantai:'batu',
    tanah:(x,z)=>dalam(x,z)?.005:.006,teduh:{pusat:new Vector3(0,1.5,-1.5),jari:15},
    titik:{
      bengkel:{di:[MX+2.5,0,.1],hadap:-16,nama:'bengkel pita',lantai:'batu',tera:[MX+3.25,0,-.5,-12],lipat:BALAI.lipat,lipatJauh:true,kamera:{putar:6,angkat:11,rebah:{angkat:9}},
        tanda:{titik:[kerangka(-13)(-4.6,50,8),kerangka(-13)(4.6,50,20)],putar:-13,angkat:-6}},
      penggulung:{di:[CX+1.35,0,-.75],hadap:-12,nama:'roda penggulung',lantai:'batu',tera:[CX+2.25,0,-.95,-14],lipat:BALAI.lipat,lipatJauh:true,kamera:{putar:-8,angkat:11,rebah:{angkat:9}}},
      gudang:{di:GUDANG.kila.slice(0,3),hadap:GUDANG.kila[3],nama:'gudang kait',tera:GUDANG.tera,lipat:GUDANG.lipat,lipatJauh:true,kamera:{putar:PG+4,angkat:12,rebah:{angkat:9}}}
    },
    jalan:[['bengkel','penggulung',[[1.4,0,1.5],[3.8,0,.8]]],['penggulung','bengkel',[[3.6,0,1],[.4,0,1.7]]]],
    peran:{'E08/buka':BALAI,'E08/tutup':GUDANG},
    siap({tokoh}){tokohIni=tokoh;pasangPeluncur(M,tokoh.lipat)},
    tata({varian=0,langkah=0}){
      data=angka[((varian%3)+3)%3]
      selAwal.clear()
      for(let i=0;i<data.roda;i++){const g=M.benda.benda({rupa:'sel',warna:'kuning',id:'awal'+i});g.position.set(...lubang(C[0],(10-data.roda+i)*36));g.scale.setScalar(1.35);selAwal.add(g)}
      selAwal.visible=langkah<=2
      tampilBusur(null);nyalakan(false,{langsung:true});RD.forEach(g=>g.userData.terang(0));RK.forEach(g=>g.userData.terang(0))
      gulungan.forEach(g=>g.userData.isi(0));letakGulungan(langkah>6?'lipat':'mesin',tokohIni.lipat)
      catatan.position.set(...diCatatan);catatan.rotation.set(0,PG*rad,0)
    },
    babak:{
      'E08/penuhi':({def})=>{
        const n=def.wadah.tetap.muat,m=def.wadah.baki.muat,kosong=10-n
        return {
          tinggal:true,
          kamera:{putar:-7,angkat:15,titik:[[C[0][0]-1.6,.2,ZR],[C[1][0]+1.55,C[1][1]+1.5,ZR]],rebah:{angkat:13}},
          wadah:{
            baki:{slot:Array.from({length:m},(_,i)=>[CX+((m-1)/2-i)*.58,.5,1.7]),soket:false,skala:1.35},
            tetap:{slot:Array.from({length:n},(_,i)=>lubang(C[0],(kosong+i)*36)),soket:false,skala:1.35},
            // Sel yang tidak kebagian lubang menonjol di luar roda dan mengganjalnya.
            roda1:{slot:Array.from({length:m},(_,i)=>i<kosong?lubang(C[0],i*36):lubang(C[0],-26-20*(i-kosong),1.92)),skala:1.35},
            roda2:{slot:Array.from({length:10},(_,i)=>lubang(C[1],i*36)),skala:1.35}
          },
          pasang(P){
            selAwal.visible=false
            for(const w of ['tetap','roda1'])P.ikut(w,RD[0])
            P.ikut('roda2',RD[1]);tegakkanSoket(P)
            // Tempat di luar roda tidak diberi lingkaran, supaya tidak dikira lubang.
            P.grup.traverse(c=>{if(c.geometry===M.cincinTanah&&C.every(q=>hypot(c.position.x-q[0],c.position.y-q[1])>1.6))c.geometry=new PlaneGeometry(0,0)})
            P.rakit(r=>{r.pasang('kayu',papan(m*.58+.5,.52,.09,{biji:6}),{x:CX,y:.41,z:1.7});for(const s of [-1,1]){r.pasang('kayuGelap',kotak(.12,.42,.42,{r:.03}),{x:CX+s*(m*.29+.05),z:1.7});r.pasang('kuningan',kotak(m*.58+.5,.05,.04,{r:.01}),{x:CX,y:.5,z:1.7+s*.25})}})
            gandeng(M,P,{wadah:['baki','roda1','roda2'],tinggi:.17,jauh:.95})
            return {tampil(r,{awal,baca}){
              RD[0].userData.terang(baca.roda1>10?0:baca.roda1*.028+(baca.putar1?.35:0));RD[1].userData.terang(baca.putar2?.5:0)
              if(awal)return
              if(baca.menonjol.length){M.bunyi?.('seret',{bahan:'kayu',kuat:.7});tersangkut(M,RD[0]);return .75}
              if(!baca.putar1)return
              M.bunyi?.('mesin');putarPenuh(M,RD[0])
              if(baca.putar2)putarPenuh(M,RD[1],{arah:1,tunda:.12})
              return 1.6
            }}
          }
        }
      },
      'E08/bulatkan':({def})=>{
        const n=id=>def.benda[id].panjang,mulai=(r,w,id)=>{let m=0;for(const x of r.isi(w)){if(x===id)break;m+=n(x)}return m}
        const tempat=k=>(i,r,id)=>{if(!id)return [K[k][0],K[k][1]-.25,ZM+.3];const m=mulai(r,WK[k],id),q=busurDi(K[k],m,n(id));return [q[0],q[1],ZM+.2+(m+n(id)>10?.2:0)]}
        return {
          kamera:{putar:5,angkat:13,titik:[[MX-2.7,.3,1],[MX+2.7,.3,1],[MX-2.6,4.5,ZM],[MX+2.6,4.5,ZM]],rebah:{angkat:11}},
          wadah:{rak:{slot:[-1,0,1].map(i=>[MX+i*1.44,.8,1.1]),soket:false,skala:.62},kiri:{slot:tempat(0),soket:false},kanan:{slot:tempat(1),soket:false}},
          pasang(P){
            P.ikut('kiri',RK[0]);P.ikut('kanan',RK[1])
            P.rakit(r=>{r.pasang('kayu',papan(4.7,.5,.09,{biji:9}),{x:MX,y:.44,z:1.05});r.pasang('kayuGelap',kotak(4.6,.9,.08,{r:.03}),{x:MX,y:.5,z:.86});for(const s of [-1,1])r.pasang('kayuGelap',kotak(.14,.46,.46,{r:.03}),{x:MX+s*2.05,z:1.05})})
            for(const id of Object.keys(def.benda)){
              const putar=siapkanBusur(M,P.benda(id),n(id));let a=0
              P.tiap(dt=>{const w=P.r.di(id),k=WK.indexOf(w),b=k<0?0:(mulai(P.r,w,id)+n(id)/2)*36*rad;if(abs(b-a)>.002){a+=(b-a)*Math.min(1,dt*9);putar(a)}})
            }
            return {tampil(r,{awal,baca}){
              let detik=0
              WK.forEach((w,k)=>{const b=baca[w];RK[k].userData.terang(b.lebih?0:b.isi*.03+(b.putar?.3:0));if(awal)return;if(b.lebih){M.bunyi?.('seret',{bahan:'logam',kuat:.6});tersangkut(M,RK[k]);detik=.75}else if(b.putar){M.bunyi?.('mesin');putarPenuh(M,RK[k]);detik=1.55}})
              return detik
            }}
          }
        }
      }
    },
    tuntas(k,{langsung,keadaan}){
      if(k==='E08/penuhi'){selAwal.visible=false;RD.forEach(g=>g.userData.terang(.4));if(langsung)nyalakan(true,{langsung:true})}
      if(k==='E08/bulatkan'){tampilBusur(keadaan);if(langsung)gulungan.forEach(g=>g.userData.isi(1))}
    },
    adegan:{
      async 'E08/buka:0'(){
        M.kam.bingkai([[CX-2.6,.1,ZR],[CX+2.5,5.5,ZR]],{putar:-14,angkat:8,longgar:1.08})
        await M.gerak.jeda(.5)
        for(let i=0;i<3;i++){M.bunyi?.('seret',{bahan:'kayu',kuat:.7});M.gerak.dari(.42,k=>{RD[0].rotation.z=-.14*sin(PI*k);RD[1].rotation.z=.14*sin(PI*k);selAwal.rotation.z=0},{ease:'halus',atas:RD[0],saat:'putar'});await M.gerak.jeda(.5)}
      },
      async 'E08/buka:1'({cerita}){cerita.bingkaiCerita();await M.gerak.jeda(.2)},
      async 'E08/penuhi:beres'({babak}){
        babak.grup.traverse(c=>{c.castShadow=false})
        // Putaran rodanya menyalakan lampu gantung satu demi satu, menuju mesin pita di seberang.
        M.kam.bingkai([[CX-3,.1,ZR],[CX+2.8,5.7,ZR]],{putar:-3,angkat:11,longgar:1.05})
        M.bunyi?.('mesin');putarPenuh(M,RD[0],{kali:2,detik:3});putarPenuh(M,RD[1],{arah:1,kali:2,detik:3})
        await M.gerak.jeda(.8)
        M.kam.bingkai([[MX-1.6,.1,ZM],[CX+2,6.2,ZR]],{putar:2,angkat:9,longgar:1.02})
        for(let i=0;i<NL;i++){rangkai.atur(i,1);if(i%3===0)M.bunyi?.('ketuk',{bahan:'kaca',nada:i/2,kuat:.35});await M.gerak.jeda(.06)}
        await M.gerak.jeda(.8)
      },
      async 'E08/bulatkan:beres'({babak}){
        babak.grup.visible=false
        M.kam.bingkai([[MX-2.3,.05,-.3],[MX+2.3,.05,-.3],[MX-2.5,4.3,ZM],[MX+2.5,4.3,ZM]],{putar:12,angkat:14,longgar:1.05})
        RK.forEach((g,i)=>{if(penuh[i])putarPenuh(M,g,{kali:2,detik:3.2})})
        M.bunyi?.('mesin')
        // Srrrt! Pitanya keluar dari dua mulut mesin dan melilit kelosnya.
        await Promise.all([0,1].map(async i=>{
          await M.gerak.jeda(.35+i*.5)
          const k=jalur(i),susun=f=>pita[i].susun([0,.25,.5,.75,1].map(t=>k.getPoint(t*f)))
          susun(.02);pita[i].tampil(true);M.bunyi?.('seret',{bahan:'kain'})
          await M.gerak.dari(.7,f=>susun(Math.max(.02,f)),{ease:'halus',atas:pita[i]})
          await M.gerak.dari(1.3,f=>{gulungan[i].userData.isi(Math.max(.02,f));gulungan[i].rotation.z=-9*f},{ease:'halus',atas:gulungan[i]})
          M.percik(new Vector3(...kelosDi(i)).setY(1.1),{jumlah:10,sebar:1,naik:1.6});M.bunyi?.('letak',{bahan:'kain'})
          pita[i].tampil(false);gulungan[i].rotation.z=0
        }))
        await M.gerak.jeda(.3)
      },
      async 'E08/tutup:1'(){
        const [x,y,z]=diCatatan
        M.bunyi?.('seret',{bahan:'kertas'})
        await M.gerak.dari(1.5,k=>{catatan.position.set(x-.5*sin(k*7)*(1-k*.4),y+(-.08-y)*k,z+.9*k);catatan.rotation.set(-PI/2*k,PG*rad+.8*sin(k*6),.5*sin(k*9)*(1-k),'YXZ')},{ease:'rata',atas:catatan})
      }
    },
    perjalanan:{
      async 'E08>gudang'({tokoh}){
        const {lipat}=tokoh
        if(lipat){
          lipat.akar.updateMatrixWorld(true);M.bunyi?.('loncat')
          M.kam.bingkai([[MX-1,0,0],[2.6,3.2,-2.3]],{putar:4,angkat:16,longgar:1.05})
          await Promise.all(gulungan.map((g,i)=>M.gerak.lompat(g,lipat.badan.localToWorld(new Vector3(.75+i*.78,.74,0)),{tinggi:1.6,detik:.8,tunda:i*.2})))
          letakGulungan('lipat',lipat)
        }
        await iringan(M,tokoh,{
          kila:[[-.6,0,1.9],[4,-.04,4.3],[9.4,-.12,4.3],GUDANG.kila],tera:[[.2,0,1.2],[4.6,-.04,3.6],[10,-.12,3.4],GUDANG.tera],
          lipat:[[-1.5,.47,-1.3],[-1.3,.47,1.9],[2.6,.4,5.2],[8.6,.35,5.9],G(-1.6,-6.8,.35),G(3.6,-5.6,.35),G(5.2,-1.8,.35),G(3.2,.3,.35),GUDANG.lipat]
        },{detik:5.4,dari:14,ke:PG+4,angkat:20,jarak:10})
      }
    },
    sentuhan:[{di:[JX,JY,ZB+.3],jari:1.2,bunyi:['ketuk',{bahan:'kaca',nada:5}],saat(){M.percik(new Vector3(JX,JY,ZB+.6),{jumlah:6,sebar:1.6,naik:.8})}}],
    uji:{RD,RK,tampilBusur}
  }
}
