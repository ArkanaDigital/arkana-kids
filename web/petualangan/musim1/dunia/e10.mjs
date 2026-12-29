// Tangga pasar di siang bolong: lima kolom naik ke atap pasar, lima kolom turun ke pelabuhan.
// Balok kecil di antara dua papan memperlihatkan selisihnya, jadi langkah yang janggal langsung kelihatan.
import {Group,Vector3} from '../../mesin/tiga.mjs'
import {perakit,kotak,tabung,tali} from '../../mesin/bentuk.mjs'
import * as p from '../../mesin/perabot.mjs'
import {rumput} from '../../mesin/hias.mjs'
import {angka} from '../e10.mjs'
import {kerangka,bertiga,langitCincin,busurCincin,kejauhan,perakitBeku,bongkahan,kios,kelos,gugusKristal,deretLampu,pasangPeluncur,luncur,
  kumpulan,mulaiDi,rupaTangga} from '../dunia.mjs'

const {PI,abs,max,round,atan2}=Math,rad=PI/180
// Tinggi tepian dan atap, jarak antar kolom, lalu tinggi satu satuan pada tiang dan pada tangga turun.
const YB=.5,YA=3.7,JR=1.02,UT=.17,UQ=.16,PQ=-24
const T=kerangka(0,-9.54,-1.6),S=kerangka(0,-5.3,-1.6),Q=kerangka(PQ,6.41,-.97)
const kolomDi=k=>(k-2)*JR,injak=(k,d=.02)=>T(kolomDi(k),d,YB+.64*(k+1)),v3=a=>new Vector3(a[0],a[1],a[2])
const LT=[...T(-4.9,1.1,YB+.47),-16],LQ=[...Q(5.8,-.8,YB+.47),PQ+196],KT=[...T(-3.15,-1.2,YB),16]
const WARNA=['#e2553d','#f3b83a','#58ab62']

export default function bangun(M,{selesai}){
  langitCincin(M,{zenit:'#0f4fae',tengah:'#62b2ef',ufuk:'#f4f3e4',bawah:'#b9d8ea',lebarUfuk:.15,bintang:.06,awan:.6,
    matahari:{putar:225,angkat:50,warna:'#fff5df',kuat:5.5},cahayaLangit:1.1,pantulTanah:'#e2e8ea',
    kabut:{jauh:.003,rendah:.002,surut:.5,mulai:30,warna:'#dcecf6',cahaya:'#fffaf0'},planet:{putar:16,angkat:17,jari:30,condong:.3}})
  busurCincin(M,{putar:16,rebah:26,guling:-10,jari:[205,268],kuat:.5})
  M.aturAir({jenis:'es',y:0,pusat:[0,0],petak:56,dangkal:'#cfeef5',dalam:'#2f8fc0'})
  rupaTangga(M,UT)
  const R=perakitBeku(M)
  const tepi=[bongkahan(R,6.8,{x:-9.4,z:.2,y:YB,biji:5,dalam:2.2}),bongkahan(R,7,{x:-.4,z:-3,y:YB,biji:8,dalam:2.4}),bongkahan(R,6.8,{x:8,z:-1,y:YB,biji:12,dalam:2.2})]
  const tanah=(x,z)=>{
    if(abs(x)<3.75&&z<-.15&&z>-6.7)return YA
    if(abs(z+1.6)<.62&&x<-3.6&&x>-12.1)return x>-7?YA:YB+.64*(round((x+9.54)/JR)+3)
    return max(0,...tepi.map(t=>t.di(x,z)))
  }

  // Atap pasar: lantai papan di atas kios-kios, dengan paviliun bertingkat sebagai puncaknya ----------------------------------
  for(let i=0;i<9;i++)R.pasang('kayu',kotak(7.3,.14,.71,{r:.02}),{y:YA-.14,z:-.55-i*.72,warna:i%2?'#b98350':'#a97545'})
  for(const x of [-3.3,0,3.3])for(const z of [-.75,-6.1]){R.pasang('kayuGelap',kotak(.28,YA-YB-.12,.28,{r:.05,serat:'y'}),{x,y:YB,z});R.pasang('kuningan',kotak(.36,.12,.36,{r:.03}),{x,y:YB+.2,z})}
  R.pasang('kayuGelap',kotak(7.5,.26,.2,{r:.04}),{y:YA-.4,z:-.3})
  kios(R,{x:-1.7,y:YB,z:-2.6,l:2.7,d:1.8,t:2,tingkat:1,warna:['#2b9a9b','#fbeed2'],isi:'buah',biji:2});kios(R,{x:1.7,y:YB,z:-2.6,l:2.7,d:1.8,t:2,tingkat:1,warna:['#f0a52e','#fbeed2'],isi:'kain',biji:4})
  kios(R,{x:0,y:YA,z:-5.2,l:6.2,d:2.3,t:2.5,tingkat:3,warna:['#e2553d','#fbeed2'],lajur:10,isi:'lampu',biji:9})
  p.pagarTali(R,[[-3.4,YA,-.42],[-1.2,YA,-.42],[1.1,YA,-.42]],{tinggi:.7})
  // Rangka tiang dengan garis setinggi pijakan.
  for(const s of [-1,1]){const [x,,z]=S(s*1.82,.1);R.pasang('kayuGelap',kotak(.17,4.2,.17,{r:.03,serat:'y'}),{x,y:YB,z});R.pasang('kuningan',tabung(.07,.1,.14,{sisi:10}),{x,y:YB+4.2,z})}
  R.pasang('kain',tali([S(-1.82,-.44,YA-.16),S(1.82,-.44,YA-.16)],{r:.035,sisi:7,ruas:4}),{warna:'#e0402c'})
  for(let i=0;i<9;i++){const [x,y,z]=S(-1.6+i*.4,-.45,YA-.33);R.pasang('kain',kotak(.2,.16,.02,{r:0}),{x,y,z,warna:i%2?'#fbeed2':'#e0402c'})}
  // Pelabuhan di kejauhan, tempat gulung-gulung terang menunggu.
  bongkahan(R,5.6,{x:21,z:-19,y:.6,jauh:true,biji:21})
  for(let i=0;i<36;i++){const a=i*2.4,r=.7+3.7*((i*.618)%1);R.pasang('lampu',tabung(.32,.32,.6,{sisi:9}),{x:21+r*Math.cos(a),y:.6,z:-19+r*Math.sin(a),bahan:i%3?{warna:'#9fd0ff',pancar:'#3f8dff',terang:1.6}:{warna:'#ffe2a6',pancar:'#ffb14d',terang:1.6}})}
  for(const [x,z,s,b] of [[-14.6,-2.6,1.6,1],[-13.2,-4.2,1.2,2],[12.6,-4.4,1.6,3],[13.2,1.4,1.2,4]])p.pohon(R,{x,y:YB,z,s,jenis:'cemara',biji:b,warna:'#8fc0b6'})
  gugusKristal(R,{x:-15.4,y:0,z:3.6,jumlah:7,besar:1.7,sebar:1,biji:4});gugusKristal(R,{x:2.6,y:0,z:4.4,jumlah:5,besar:1.2,sebar:.7,biji:7})
  R.jadi(M.adegan,{nama:'tangga pasar'})
  kejauhan(M,{selesai,putar:-8,pusat:[0,-2],jauh:1.25,biji:5})
  M.adegan.add(rumput(M,{jumlah:180,luas:[-16,-8,14,7],tinggi:()=>YB,boleh:(x,z)=>tepi.some(t=>t.di(x,z)>.4)&&!(abs(x+7)<7&&z>-2.6&&z<3)&&!(abs(x)<4&&z<0)&&!(x>3&&x<12&&z<3.5&&z>-5),warna:['#f2f8f8','#d5e6e6','#e2efef'],besar:.6}))

  // Lima kolom yang tingginya mengikuti bilangan -----------------------------------------------------------------------------
  function jenjang(K,putar,{warna,papan,nomor}){
    const putih=n=>M.bahan(n,{warna:'#ffffff'})
    const kol=kumpulan(M,kotak(.97,1,.97,{r:0}),putih('cat'),5,{nama:'kolom'}),pap=kumpulan(M,kotak(1.03,.1,1.06,{r:.02}),putih('kayu'),5,{nama:'anak tangga'})
    const grs=kumpulan(M,kotak(.985,.016,.985,{r:0}),putih('polos'),100,{bayang:false,nama:'garis satuan'}),kub=kumpulan(M,kotak(.2,1,.2,{r:0}),putih('polos'),80,{nama:'balok selisih'})
    const plat=kumpulan(M,kotak(.72,.47,.05,{r:.015}),M.bahan('marmer',{warna:'#fff6df',lapuk:[0,0,0,0]}),5,{bayang:false,nama:'pelat nomor'})
    const teks=[0,1,2,3,4].map(()=>{const t=M.angka.tulisan('0',{tinggi:.33,maks:.62,warna:'#23303f'});t.rotation.y=putar*rad;M.adegan.add(t);return t})
    let u=UQ,h=[0,0,0,0,0],nilai=[0,0,0,0,0],beda=1,lihat=[...nomor]
    const gambar=()=>{
      for(let k=0;k<5;k++){
        const [x,,z]=K(kolomDi(k),0),t=h[k],ada=nilai[k]!==null
        kol.taruh(k,[x,YB-.05,z],{ry:putar,sy:t+.02,warna:ada?warna[k%2]:'#9fb4c2'});pap.taruh(k,[x,YB+t-.05,z],{ry:putar,warna:papan[k]})
        for(let j=1;j<=20;j++)ada&&j*u<t-.06?grs.taruh(k*20+j-1,[x,YB+j*u-.008,z],{ry:putar,warna:k%2?'#c79a6a':'#8c3a26'}):grs.sembunyi(k*20+j-1)
        const muka=ada&&lihat[k]
        if(muka)plat.taruh(k,K(kolomDi(k),-.52,YB+t-.6),{ry:putar});else plat.sembunyi(k)
        teks[k].visible=muka;if(muka)teks[k].position.set(...K(kolomDi(k),-.56,YB+t-.365))
        if(!k)continue
        const a=h[k-1],naik=t>a,n=ada&&nilai[k-1]!==null?round(abs(t-a)/u):0,[q,,s]=K(kolomDi(k)-(naik?.63:.39),-.4)
        for(let j=0;j<20;j++)j<n?kub.taruh((k-1)*20+j,[q,YB+Math.min(a,t)+j*u+.005,s],{ry:putar,sy:u*.88,warna:round((t-a)/u)===beda?'#ffc83d':'#ff5a43'}):kub.sembunyi((k-1)*20+j)
      }
    }
    return {
      nomor(v){lihat=v;gambar()},
      atur(t,{langsung,satuan=u,selisih=beda,tunda=0}={}){
        u=satuan;beda=selisih
        const a=[...h],b=t.map(n=>n===null?.24:n*u)
        t.forEach((n,k)=>{if(n!==null&&n!==nilai[k])teks[k].ganti(String(n))});nilai=[...t]
        if(langsung){h=b;gambar();return}
        return M.gerak.dari(.5,k=>{h=a.map((x,i)=>x+(b[i]-x)*k);gambar()},{ease:'halus',tunda,atas:kol.m,saat:'tinggi'})
      }
    }
  }
  const naik=jenjang(T,0,{warna:['#e8704f','#f6e3c3'],papan:Array(5).fill('#c99560'),nomor:[1,1,1,0,0]})
  const turun=jenjang(Q,PQ,{warna:['#2f97a6','#f6e3c3'],papan:['#c99560','#c99560',...WARNA],nomor:[1,1,1,1,1]})
  const pijakan=new Group(),rp=perakit(M,{ao:false})
  for(let i=0;i<3;i++)rp.pasang('kayu',kotak(3.24,.12,.36,{r:.02}),{y:.04,z:(i-1)*.375,warna:i%2?'#c08a55':'#b07a48'});for(const x of [-1,1])rp.pasang('kayuGelap',kotak(.2,.05,1.12,{r:.01}),{x})
  rp.jadi(pijakan,{nama:'pijakan',diam:false});M.adegan.add(pijakan)
  const alas=kumpulan(M,kotak(.8,1,.7,{r:0}),M.bahan('batu',{warna:'#b4c4d0'}),2,{nama:'alas tiang'})
  const rangkai=deretLampu(M,{jumlah:16,pendar:.5,kuat:.5});for(let i=0;i<16;i++)rangkai.letak(i,-3.5+i*.467,YA-.5-.1*abs(Math.sin(i*1.05)),-.17)
  const gulung=new Group(),rg=perakit(M,{ao:false});kelos(rg,{r:.31,lebar:.44,isi:1,terang:.4});rg.jadi(gulung,{nama:'gulung',diam:false});gulung.rotation.set(0,PQ*rad,0,'YXZ');M.adegan.add(gulung)

  let data=angka[0],yb=YB,pj=[0,0],teraDi=2,giliran=0,tokohIni={}
  const penuhNaik=()=>[...data.naik.ada,...data.naik.lanjut],penuhTurun=()=>[0,1,2,3,4].map(i=>data.turun.mula-i*data.turun.beda),awalTurun=()=>[data.turun.mula,data.turun.mula-data.turun.beda,...data.turun.awal]
  const letakPijakan=()=>{const [a,b]=pj.map(n=>n*UT);pijakan.position.set(-5.3,yb+(a+b)/2,-1.6);pijakan.rotation.z=atan2(b-a,2)}
  const letakAlas=penuh=>[-1,1].forEach((s,i)=>alas.taruh(i,S(s,0,YB-.02),{sy:(penuh?YA-.16:yb)-YB+.02}))
  const rodaDi=(k,n)=>v3(Q(kolomDi(k),0,YB+n*UQ+.31))
  const gelinding=async(v,o)=>{const a=gulung.rotation.z;M.gerak.dari(o.detik,k=>{gulung.rotation.z=a-2*k},{ease:'rata',atas:gulung,saat:'putar'});return M.gerak.lompat(gulung,v,o)}
  /** Gulung turun papan demi papan, lalu tertahan di papan pertama yang langkahnya janggal. */
  async function lari({tinggi:h,putus,selisih,beda}){
    const no=++giliran,sah=()=>no===giliran
    gulung.position.copy(rodaDi(0,h[0]));await M.gerak.jeda(.45)
    for(let k=1;k<=(putus===null?4:putus-1);k++){if(!sah())return;await gelinding(rodaDi(k,h[k]),{tinggi:.24,detik:.32});M.bunyi?.('letak',{bahan:'kayu',nada:5-k,kuat:.6})}
    if(!sah()||putus===null)return
    const n=selisih[putus-1],a=rodaDi(putus-1,h[putus-1])
    if(n<0){const b=v3(Q(kolomDi(putus-1)+.26,0,a.y));M.bunyi?.('tolak');await gelinding(b,{tinggi:.05,detik:.18});await M.gerak.lompat(gulung,a,{tinggi:.2,detik:.3})}
    else{await gelinding(rodaDi(putus,h[putus]),{tinggi:.24,detik:.34});M.bunyi?.('tolak',{bahan:'kayu'});M.gerak.goyang(gulung,{kuat:n>beda?.9:.25,detik:.6})}
    await M.gerak.jeda(.7)
    if(sah())await M.gerak.lompat(gulung,rodaDi(0,h[0]),{tinggi:1.1,detik:.5})
  }
  async function lompatTera(ke,janggal){
    const {tera}=tokohIni,dari=teraDi;teraDi=ke
    if(!tera)return
    if(ke<dari)for(let k=dari-1;k>=ke;k--)await M.gerak.lompat(tera.akar,v3(injak(k)),{tinggi:.3,detik:.28})
    else{await M.gerak.jeda(.55);for(let k=dari+1;k<=ke;k++){M.bunyi?.('loncat',{nada:k});await M.gerak.lompat(tera.akar,v3(injak(k)),{tinggi:.45,detik:.36})}}
    if(janggal){await M.gerak.jeda(.3);M.bunyi?.('tolak',{kuat:.6});M.gerak.goyang(tera.akar,{kuat:.09,detik:.6})}
  }

  return {
    rona:{angkat:[-.014,-.005,.01],tengah:[1.01,1,.99],terang:[1.03,1.01,.98],jenuh:1.18,kontras:1.13},pasca:{pajanan:1},suasana:'cincin',lantai:'es',
    tanah,teduh:{pusat:new Vector3(-1,1.5,-1),jari:18},
    titik:{
      tangga:{di:KT.slice(0,3),hadap:KT[3],nama:'tangga pasar',tera:[...injak(2),14],lipat:LT,lipatJauh:true,kamera:{putar:0,angkat:12,rebah:{angkat:10}}},
      atap:{di:[2.55,YA,-1.15],hadap:PQ+12,nama:'atap pasar',lantai:'kayu',tera:[1.35,YA,-1.55,PQ-8],lipat:LQ,lipatJauh:true,kamera:{putar:PQ,angkat:10,rebah:{angkat:8}},
        tanda:{titik:[Q(-2.6,.2,YB),Q(2.8,.2,YB),Q(-1.4,3.1,YB),Q(3.3,1.7,YB)],putar:115,angkat:36}}
    },
    jalan:[['tangga','atap',[[-7.5,YA,-1.6],[-3.2,YA,-1.7]]]],
    peran:{'E10/buka':bertiga(T,0,.2,-4.4,YB),'E10/tiang':{kila:KT,tera:[...injak(4),12],lipat:LT}},
    siap({tokoh}){tokohIni=tokoh;pasangPeluncur(M,tokoh.lipat)},
    tata({varian=0,langkah=0}){
      data=angka[((varian%3)+3)%3];teraDi=langkah>1?4:2;yb=YA-.16-data.tiang.garis*UT
      naik.nomor(langkah>1?[1,1,1,1,1]:[1,1,1,0,0])
      naik.atur(langkah>1?penuhNaik():[...data.naik.ada,null,null],{langsung:true,satuan:3.2/data.naik.lanjut[1],selisih:data.naik.ada[1]-data.naik.ada[0]})
      turun.atur(langkah>4?penuhTurun():awalTurun(),{langsung:true,satuan:UQ,selisih:-data.turun.beda})
      pj=langkah>2?[data.tiang.garis,data.tiang.garis]:[0,0];letakPijakan();letakAlas(langkah>2)
      for(let i=0;i<16;i++)rangkai.atur(i,langkah>2?1:0,{langsung:true})
      giliran++;gulung.position.copy(rodaDi(0,data.turun.mula))
    },
    babak:{
      'E10/naik':({def})=>{
        const u=3.2/data.naik.lanjut[1],di=k=>(i,r,id)=>{const x=id||r?.isi?.('anak'+(k+1))[0];return T(kolomDi(k),-.58,x?YB+def.benda[x].nilai*u-.62:YB+.02)}
        return {
          tinggal:true,
          kamera:{putar:0,angkat:13,titik:[T(-2.55,-2.4,.4),T(2.55,-2.4,.4),T(2,0,4.9)],rebah:{angkat:11}},
          wadah:{rak:{slot:Array.from({length:5},(_,i)=>T((i-2)*1.02,-2.5,YB+.12)),soket:false},anak4:{slot:di(3)},anak5:{slot:di(4)}},
          pasang(P){
            naik.nomor([1,1,1,0,0])
            P.rakit(r=>{const [x,,z]=T(0,-2.5);r.pasang('kayu',kotak(5.2,.1,.46,{r:.03}),{x,y:YB,z});for(const s of [-1,1])r.pasang('kayuGelap',kotak(.12,.24,.52,{r:.02}),{x:x+s*2.55,y:YB-.02,z})})
            return {tampil(r,{awal,baca}){
              const ke=baca.putus===null?4:max(2,baca.putus-1),janggal=baca.putus!==null&&baca.tinggi[baca.putus]!==null
              naik.atur(baca.tinggi,{langsung:awal,satuan:u,selisih:baca.beda,tunda:ke<teraDi?.35:.12})
              if(awal){teraDi=ke;tokohIni.tera?.akar.position.set(...injak(ke));return}
              const lama=ke<teraDi?.9:.7+(ke-teraDi)*.4
              lompatTera(ke,janggal);return lama+(janggal?.5:0)
            }}
          }
        }
      },
      'E10/tiang':()=>{
        const di=(w,s)=>(i,r,id)=>S(s,0,yb+(r?.isi?mulaiDi(r,w,id):0)*UT)
        return {
          tinggal:true,
          kamera:{putar:0,angkat:12,titik:[S(-2.1,-3.2,.4),S(2.1,-3.2,.4),S(-1.9,0,4.6),S(1.9,0,4.6)],rebah:{angkat:10}},
          wadah:{rak:{slot:Array.from({length:5},(_,i)=>S((i-2)*.86,-3.2,YB+.05)),soket:false},kiri:{slot:di('kiri',-1)},kanan:{slot:di('kanan',1)}},
          pasang(P){
            letakAlas(false)
            P.rakit(r=>{const [x,,z]=S(0,-3.2);r.pasang('kayuGelap',kotak(4.5,.08,.8,{r:.03}),{x,y:YB-.03,z})
              for(const s of [-1,1])for(let j=0;j<=data.tiang.garis;j++){const [a,b,c]=S(s*1.72,.0,yb+j*UT);r.pasang('kuningan',kotak(j%5?.09:.17,.022,.05,{r:0}),{x:a,y:b,z:c})}})
            return {tampil(r,{awal,baca}){
              const a=[...pj],b=[baca.kiri.tinggi,baca.kanan.tinggi]
              if(awal){pj=b;letakPijakan();return}
              M.bunyi?.('seret',{bahan:'kayu',kuat:.6})
              M.gerak.dari(.55,k=>{pj=a.map((x,i)=>x+(b[i]-x)*k);letakPijakan()},{ease:'pantul',tunda:.18,atas:pijakan,saat:'miring'})
              return .8
            }}
          }
        }
      },
      'E10/turun':()=>({
        kamera:{putar:PQ,angkat:13,titik:[Q(-2.7,0,.4),Q(2.6,0,.4),Q(-2.7,0,4.5),Q(-1.9,-3.9,.5),Q(1.9,-3.9,.5)],rebah:{angkat:11}},
        wadah:{},
        alat:Object.fromEntries(WARNA.map((_,j)=>['papan'+(j+3),{di:Q(0,-3.5-j*.24,YB+1.5-j*.58),ry:PQ,skala:1.1}])),
        pasang(P){
          P.rakit(r=>{
            WARNA.forEach((warna,j)=>{const [x,y,z]=Q(0,-3.5-j*.24,YB+1.42-j*.58);r.pasang('mainan',kotak(2.75,.09,.42,{r:.03}),{x,y,z,ry:PQ*rad,warna})})
            for(const s of [-1,1]){const [x,,z]=Q(s*1.12,-3.36);r.pasang('kayuGelap',kotak(.14,1.5,.16,{r:.03,serat:'y'}),{x,y:YB-.04,z,ry:PQ*rad})}
          })
          return {tampil(r,{awal,baca}){
            turun.atur(baca.tinggi,{langsung:awal,satuan:UQ,selisih:-baca.beda})
            if(awal){gulung.position.copy(rodaDi(0,baca.tinggi[0]));return}
            lari(baca);return .5+.33*(baca.putus===null?4:baca.putus)+(baca.putus===null?.1:.9)
          }}
        }
      })
    },
    tuntas(k,{langsung}){
      if(k==='E10/naik'){teraDi=4;if(langsung){naik.nomor([1,1,1,1,1]);naik.atur(penuhNaik(),{langsung:true})}}
      if(k==='E10/tiang'&&langsung){pj=[data.tiang.garis,data.tiang.garis];letakPijakan();letakAlas(true);for(let i=0;i<16;i++)rangkai.atur(i,1,{langsung:true})}
      if(k==='E10/turun'&&langsung){turun.atur(penuhTurun(),{langsung:true});gulung.position.copy(v3(Q(4,-.6,YB+.31)))}
    },
    adegan:{
      async 'E10/buka:2'({tokoh:{tera}}){
        // Tera mendahului sampai anak tangga ketiga, lalu berhenti karena di depannya bolong.
        M.kam.bingkai([T(-3.2,-1.4,.4),T(2.4,0,4)],{putar:8,angkat:11,longgar:1.05})
        if(!tera)return
        await M.gerak.lompat(tera.akar,v3(T(-3,-.3,YB)),{tinggi:1,detik:.7});tera.aturHadap(PI/2)
        for(let k=0;k<3;k++){M.bunyi?.('loncat',{nada:k});await M.gerak.lompat(tera.akar,v3(injak(k)),{tinggi:.42,detik:.4})}
        tera.aturHadap(14*rad)
      },
      async 'E10/naik:beres'({tokoh:{tera}}){
        M.kam.bingkai([T(-2.7,0,.4),T(2.7,0,5)],{putar:-7,angkat:12,longgar:1.04})
        for(let k=0;k<5;k++){M.bunyi?.('ketuk',{bahan:'kayu',nada:k*2});M.percik(v3(injak(k,-.4)),{jumlah:7,sebar:.7,naik:1});await M.gerak.jeda(.2)}
        tera?.lonjak?.(2,.25);await M.gerak.jeda(.5)
      },
      async 'E10/tiang:beres'(){
        M.kam.bingkai([S(-2.2,0,.6),S(4.4,0,5.2)],{putar:-9,angkat:11,longgar:1.03})
        M.bunyi?.('kemas');for(const s of [-1,1])M.percik(v3(S(s,-.4,YA-.16)),{jumlah:10,sebar:.8,naik:1.1})
        await M.gerak.jeda(.45)
        for(let i=0;i<16;i++){rangkai.atur(i,1);if(i%2)M.bunyi?.('ketuk',{bahan:'kaca',nada:i/2,kuat:.35});await M.gerak.jeda(.05)}
        await M.gerak.jeda(.5)
      },
      async 'E10/turun:beres'({babak}){
        // Duk, duk, duk! Gulungnya meluncur sampai ke tanah, lalu menggelinding ke arah pelabuhan.
        babak.grup.visible=false
        M.kam.bingkai([Q(-2.8,0,.4),Q(4.4,-1,.4),Q(-2.6,0,4.4)],{putar:PQ+4,angkat:14,longgar:1.03})
        await gelinding(v3(Q(3.15,-.1,YB+.31)),{tinggi:.4,detik:.36});M.bunyi?.('letak',{bahan:'salju'})
        const a=gulung.position.clone(),b=v3(Q(4.6,-.5,YB+.31)),z=gulung.rotation.z
        await M.gerak.dari(.9,k=>{gulung.position.lerpVectors(a,b,k);gulung.rotation.z=z-4.8*k},{ease:'keluar',atas:gulung,saat:'letak'})
        await M.gerak.jeda(.3)
      },
      async 'E10/tutup:0'(){M.kam.bingkai([[16.4,.4,-17],[25,5,-21]],{putar:-47,angkat:12,longgar:1.05});await M.gerak.jeda(.4)},
      async 'E10/tutup:1'({cerita}){cerita.bingkaiCerita();await M.gerak.jeda(.2)},
      async 'E10/tutup:2'({tokoh:{kila}}){
        const a=kila.akar.position.clone(),b=v3(Q(kolomDi(0),0,YA))
        await M.gerak.lompat(kila.akar,b,{tinggi:.5,detik:.5});M.bunyi?.('loncat');await M.gerak.jeda(.5);await M.gerak.lompat(kila.akar,a,{tinggi:.4,detik:.5})
      }
    },
    perjalanan:{
      async 'E10>atap'({tokoh:{kila,tera,lipat}}){
        M.kam.ikuti(kila,{putar:4,angkat:13,jarak:9.5,naik:.9})
        if(lipat)luncur(M,lipat,[lipat.akar.position.clone(),v3([-16.6,.6,2]),v3([-12,.47,8.6]),v3([-1,.47,7.4]),v3([8,.6,7]),v3(LQ)],{detik:6}).then(()=>lipat.aturHadap(LQ[3]*rad))
        const t=tera?tera.jalan([[-5.3,YA,-1.6],[-3.3,YA,-1.7],[1.35,YA,-1.55]].map(v3)).then(()=>tera.aturHadap((PQ-8)*rad)):null
        kila.aturHadap(PI/2);await M.gerak.lompat(kila.akar,v3(T(-3,0,YB)),{tinggi:.2,detik:.4})
        for(let k=0;k<5;k++){M.bunyi?.('loncat',{nada:k,kuat:.7});await M.gerak.lompat(kila.akar,v3(injak(k)),{tinggi:.36,detik:.36})}
        M.kam.ikuti(kila,{putar:-12,angkat:12,jarak:9.5,naik:.9})
        await kila.jalan([[-5.3,YA,-1.6],[-3.3,YA,-1.7],[2.55,YA,-1.15]].map(v3));kila.aturHadap((PQ+12)*rad)
        await t
      }
    },
    sentuhan:[{di:[0,YA+4,-5.2],jari:1.4,bunyi:['ketuk',{bahan:'kaca',nada:4}],saat(){M.percik(new Vector3(0,YA+4,-4),{jumlah:7,sebar:2,naik:.9})}}],
    uji:{naik,turun}
  }
}
