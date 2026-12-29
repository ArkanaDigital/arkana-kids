// E39 · Laguna cermin. Lautnya nyaris diam, jadi bintang dan lengkung karang raksasa tampak dua kali.
// Di ujung barat geladak ada dua koridor pelampung, di ujung timur ada peta. Laut di belakang peta itu selalu sejauh aslinya.
import {Group,Mesh} from '../../mesin/tiga.mjs'
import {perakit,kotak,bola,tabung,tali,cincin,papan,batu,bintang} from '../../mesin/bentuk.mjs'
import * as p from '../../mesin/perabot.mjs'
import {buatPendar,buatSuluh} from '../../mesin/lampu.mjs'
import {serbukBintang} from '../../mesin/cuaca.mjs'
import {langitPulang,enamCahaya,kotaDiUjung,ruasCahaya,lipatKecil,sayapLipat,sumbu,pelat,pembidik,deret,lampuTiang,tandon} from '../dunia.mjs'
import naskah from '../e39.mjs'

const {PI,sin,cos,max,min,abs,floor}=Math,rad=PI/180
const soal=id=>naskah.alur.find(l=>l.id===id).soal,awal=(id,v)=>soal(id).baca(soal(id).awal(v)),jumlah=a=>a.reduce((x,y)=>x+y,0)
const YG=.16,YA=1.6,YP=1.62,PH=-10,K=sumbu(-3.8,0),H=sumbu(5.6,-.2,PH),S=sumbu(25,-17),SISI=.56,Z0=-2.5
const LAJUR={utara:-1.2,selatan:1.2},CM=.3,KM=4.4,MULA=[-2.2,-7.2]
// Pelampung biru dan emas berjarak berbeda. Panjang seluruhnya selalu muat di laguna.
const DATA=[0,1,2].map(v=>{const b=awal('koridor',v);return {k:7.6/max(jumlah(b.biru)*b.jarak.biru,jumlah(b.emas)*b.jarak.emas),ruas:b.ruas}})
const urut=(n,f)=>Array.from({length:max(0,n)},(_,i)=>f(i)),jarakTeks=m=>m>=1000?String(m/1000).replace('.',',')+' km':m+' m'

export default function bangun(M,{selesai,episode}){
  const R=perakit(M),bidik=pembidik(M)
  let v=0,kini=0,tokoh=null,simpan=null
  langitPulang(M,{zenit:'#050a26',tengah:'#17265f',ufuk:'#4a63a6',bawah:'#0a1236',lebarUfuk:.09,nebula:['#5a4bc4','#2b86b8'],awan:.25,bintang:2.6,biji:39,
    matahari:{putar:72,angkat:26,warna:'#b3c8ff',kuat:2.6},cahayaLangit:1.7,pantulTanah:'#2f4684',kabut:{jauh:.004,rendah:.006,warna:'#2f4684',cahaya:'#9fb8ff'}})
  M.aturAir({y:0,pusat:[1,-10],petak:56,dangkal:'#1f5f86',dalam:'#050d2e',buih:'#a9c8ff',ombak:.14})

  // Lengkung karang. Pantulannya melengkapi lingkaran itu.
  R.pasang('batuKarang',cincin(9.4,1.35,{sisi:72,ruas:14}).rotateX(PI/2),{x:.5,z:-44,warna:'#6c76a6'});for(let i=0;i<11;i++){const a=(8+i*16.4)*rad;R.pasang('batuKarang',batu(1.5+.7*sin(i*2.7),{biji:70+i,rincian:2,kasar:.5}),{x:.5+9.4*cos(a),y:9.4*sin(a),z:-44+.6*sin(i*3),warna:'#6c76a6'})}
  for(const [x,z,r] of [[-10,-12,2.4],[12.5,-15,2.9],[-7.5,-25,3.2],[9,-29,2.6]]){R.pasang('batuKarang',cincin(r,.34,{sisi:44,ruas:8}),{x,z,y:-.08,warna:'#7f8bb8'});const h=buatPendar(M,{jari:r*.95,warna:'#35d0c4',kuat:.32});h.position.set(x,.12,z);M.adegan.add(h)}

  // Geladak apung: koridor di barat, kemudi di timur ----------------------------------------------------------------------
  R.di(K.letak,r=>{
    for(let i=0;i<8;i++)r.pasang(i%3?'kayuTua':'kayu',papan(5.8+.2*sin(i*2.1),.46,.1,{biji:i}),{z:2.4-i*.475,y:YG-.1})
    for(const x of [-2.5,0,2.5])r.pasang('kayuTua',tabung(.3,.3,3.7,{sisi:14}).rotateX(PI/2),{x,z:-1.2,y:-.22})
    r.pasang('kayuGelap',kotak(4.7,.58,.6,{r:.04}),{z:1.6,y:YG});r.pasang('kuningan',kotak(4.74,.04,.64,{r:.01}),{z:1.6,y:YG+.58})
    for(const cx of Object.values(LAJUR)){r.pasang('kayuGelap',kotak(2.2,.62,.62,{r:.04}),{x:cx,z:-1.92,y:.1});r.pasang('kayuGelap',kotak(2.2,.32,.6,{r:.04}),{x:cx,z:-1.32,y:.1});for(const [s,w] of [[-1,'#4f9fe8'],[1,'#f0b03c']])for(const [y,z] of [[.72,-1.92],[.42,-1.32]])r.pasang('cat',kotak(1.0,.02,.5,{r:0}),{x:cx+s*.55,z,y,warna:w})}
  })
  p.dermaga(R,{dari:[-1.1,.9],ke:[H(-2.7,0,.9)[0],H(-2.7,0,.9)[2]],y:YG,lebar:1.3,biji:4})
  R.di(H.letak,r=>{
    for(let i=0;i<9;i++)r.pasang(i%3?'kayuTua':'kayu',papan(5.6+.2*sin(i*1.7),.46,.1,{biji:40+i}),{z:3-i*.475,y:YG-.1})
    r.pasang('kayuGelap',kotak(5.2,YA-.1,1.3,{r:.04}),{z:-2.15,y:.1});for(let i=0;i<3;i++)r.pasang('kayuTua',papan(5.3,.42,.08,{biji:50+i}),{z:-1.74-i*.43,y:YA-.08});for(let i=0;i<4;i++)r.pasang('kayuMuda',kotak(.9,.36*(i+1),.32,{r:.02}),{x:-2.35,z:-.3-.32*i,y:YG})
    for(const x of [-1.3,1.3])r.pasang('kuninganTempa',tabung(.11,.16,1.3,{sisi:12}),{x,y:YG})
  })
  const lampu=[K(-2.75,YG,2.2),K(2.7,YG,2.2),H(-2.6,YG,2.2),H(2.7,YG,2.2)].map(([x,y,z])=>lampuTiang(M,R,{x,y,z,s:.68}))

  M.benda.daftarkan('pelampung',(r,b)=>{
    const biru=b.warna==='biru'
    if(biru)r.pasang('cat',bola(.25,{sisi:20}),{warna:'#3b86e0',bahan:{pancar:'#2f7be0',terang:.4}});else r.pasang('cat',tabung(.27,.07,.5,{sisi:20,r:.03}),{warna:'#f2a92c',bahan:{pancar:'#f2a02c',terang:.35}})
    r.pasang('kuningan',cincin(.09,.02,{sisi:14,ruas:6}).rotateX(PI/2),{y:.57});r.pasang('marmer',tabung(.19,.19,.04,{sisi:22}).rotateX(PI/2),{y:.27,z:.23,rx:-.35,warna:'#fff4de',bahan:{pancar:'#ffe9bd',terang:.4}})
    return [0,.285,.29,0,-.35,.29,.34]
  })

  // Dua koridor ------------------------------------------------------------------------------------------------------------
  const biru=M.bahan('lampu',{pancar:'#3f97ff',warna:'#d6eaff',terang:1.9}),emas=M.bahan('lampu',{pancar:'#ffab2e',warna:'#fff0cc',terang:1.7}),xz=q=>[q[0],q[2]]
  const lajur=Object.entries(LAJUR).map(([nama,cx])=>({nama,x:[cx-SISI,cx+SISI],pel:[deret(M,bola(.15,{sisi:14}),biru,18),deret(M,tabung(.17,.03,.36,{sisi:14}),emas,18)],
    sisi:['#5fb2ff','#ffc24d'].map(w=>ruasCahaya(M,{warna:w,tebal:.05,lebar:.7})),lurus:ruasCahaya(M,{warna:'#8dffc4',tebal:.09,lebar:1.3}),miring:ruasCahaya(M,{warna:'#ff8f6a',tebal:.06,lebar:.7}),papan:pelat(M,{l:1.05,t:.31,tinggi:.24,di:K(cx,.13,-.97)})}))
  const tujuan=pelat(M,{l:1.5,t:.46,tinggi:.35,di:K(0,YG+.07,1.94),warna:'#8dffc4'})
  function bentangkan(b,langsung){
    const k=DATA[v].k
    let t=0
    for(const o of lajur){
      const q=b[o.nama],zb=Z0-q.panjangBiru*k,ze=Z0-q.panjangEmas*k,ada=q.biru||q.emas
      t=max(t,o.pel[0].ganti(urut(q.biru,i=>K(o.x[0],.02,Z0-(i+1)*b.jarak.biru*k)),{langsung}),o.pel[1].ganti(urut(q.emas,i=>K(o.x[1],.02,Z0-(i+1)*b.jarak.emas*k)),{langsung}))
      for(const [i,z] of [zb,ze].entries()){o.sisi[i].letakkan(xz(K(o.x[i],0,Z0)),xz(K(o.x[i],0,min(Z0-.05,z))));o.sisi[i].tumbuh(1);o.sisi[i].aturKuat(z<Z0?.9:0)}
      for(const g of [o.lurus,o.miring]){g.letakkan(xz(K(o.x[0],0,min(Z0-.02,zb))),xz(K(o.x[1],0,min(Z0-.02,ze))));g.tumbuh(1);g.aturKuat(ada&&(g===o.lurus)===!!q.lurus?1:0)}
      o.papan.ganti(ada?`${q.biru} : ${q.emas}`:'').warnai(q.lurus?'#5fe39a':'#ffd27a')
    }
    return t
  }

  // Peta di meja dan laut yang sesungguhnya ------------------------------------------------------------------------------
  const gPeta=new Group(),T=new Group(),G=perakit(M,{ao:false}),merah=M.bahan('cat',{warna:'#c8472f',pancar:'#c8472f',terang:.25})
  gPeta.position.set(...H(0,YP,0));gPeta.rotation.y=PH*rad;T.rotation.x=28*rad;gPeta.add(T);M.adegan.add(gPeta)
  G.pasang('kayuGelap',kotak(4.2,.14,2.8,{r:.05}),{y:-.14});G.pasang('kertas',kotak(3.98,.03,2.58,{r:0}),{warna:'#eadcb8',bahan:{pancar:'#ffdca6',terang:.1}})
  for(let i=0;i<=12;i++)G.pasang('kain',kotak(.012,.006,2.4,{r:0}),{x:(i-6)*CM,y:.03,warna:'#b79f6d'});for(let i=0;i<=8;i++)G.pasang('kain',kotak(3.6,.006,.012,{r:0}),{z:(i-4)*CM,y:.03,warna:'#b79f6d'})
  G.pasang('kuningan',bintang(.2,.02,{rebah:true,r:.004}),{x:1.62,y:.035,z:-1.02});G.jadi(T,{nama:'peta',diam:false})
  const garisP=[new Mesh(kotak(1,.022,.07,{r:0}),merah),new Mesh(kotak(.07,.022,1,{r:0}),merah)],titikP=urut(3,()=>new Mesh(bola(.075,{sisi:12}),merah)),cm=deret(M,kotak(.02,.03,.16,{r:0}),M.bahan('kayuGelap'),16,T)
  const tulis=(tinggi,warna)=>{const n=M.angka.tulisan('',{tinggi,warna,maks:1.6});n.rotation.x=-PI/2;T.add(n);return n},cmT=[tulis(.27,'#8f2a17'),tulis(.27,'#8f2a17')],kmT=[tulis(.3,'#14508c'),tulis(.3,'#14508c')],skalaT=tulis(.27,'#1f3c5c')
  T.add(...garisP,...titikP);skalaT.position.set(-.75,.05,-.98)
  const ukur=[0,0]
  function gambarPeta(a,b){
    ukur[0]=a;ukur[1]=b
    const x=-1.5,z=.9,A=max(.01,a*CM),C=max(.01,b*CM)
    garisP[0].scale.x=A;garisP[0].position.set(x+A/2,.03,z);garisP[1].scale.z=C;garisP[1].position.set(x+A,.03,z-C/2)
    titikP[0].position.set(x,.02,z);titikP[1].position.set(x+A,.02,z);titikP[2].position.set(x+A,.02,z-C)
    cm.atur([...urut(floor(a+.01),i=>[x+(i+1)*CM,.03,z]),...urut(floor(b+.01),i=>[x+A,.03,z-(i+1)*CM,90])])
    cmT[0].position.set(x+A/2,.05,z-.21);kmT[0].position.set(x+A/2,.05,z-.53);cmT[1].position.set(x+A+.44,.05,z-C/2+.16);kmT[1].position.set(x+A+.48,.05,z-C/2-.17)
  }
  const selisihP=pelat(M,{l:2.1,t:.62,tinggi:.42,tiang:.9,di:H(0,0,-6),ry:PH})
  // Pelampung tikungan dan stasiun kecil di laut tidak pernah berpindah, seberapa pun petanya diperbesar.
  const tikungan=H(MULA[0]+KM,0,MULA[1]);R.pasang('kayuTua',tabung(.42,.3,.4,{sisi:14}),{x:tikungan[0],y:-.12,z:tikungan[2]});const lt=p.lentera(R,{x:tikungan[0],y:.28,z:tikungan[2],s:1.1,nyala:true}),pt=buatPendar(M,{jari:1.4,warna:'#ffc47a',kuat:1});pt.position.copy(lt);M.adegan.add(pt)
  const stasiun=[0,1,2].map(i=>{const g=new Group(),r=perakit(M,{ao:false}),q=H(MULA[0]+KM,0,MULA[1]-KM*DATA[i].ruas[1]/DATA[i].ruas[0]-1.0);tandon(r,{s:.2});r.jadi(g,{nama:'stasiun jauh',diam:false});g.position.set(...q);g.visible=false;M.adegan.add(g);return g}),tibaH=buatPendar(M,{jari:2.2,warna:'#7ff0e6',kuat:.5})
  M.adegan.add(tibaH)
  const bayang=new Group(),bb=perakit(M,{ao:false});lipatKecil(bb,{s:.44,bening:{pancar:'#7fd6ff',warna:'#9adfff',terang:1.2}});bb.jadi(bayang,{nama:'kapal bayangan',diam:false,bayang:false});bayang.visible=false;M.adegan.add(bayang)
  const jejak=[0,1].map(()=>ruasCahaya(M,{warna:'#7fd6ff',tebal:.09,lebar:1.3}))
  let ujiLalu=''
  function layarkan(b,langsung){
    const kunci=b.uji?b.uji.join():''
    if(kunci===ujiLalu&&!langsung)return 0
    ujiLalu=kunci;M.gerak.hentikan(bayang);selisihP.ganti('');jejak.forEach(j=>j.aturKuat(0));bayang.visible=!!b.uji
    if(!b.uji)return 0
    const r=DATA[v].ruas,k=KM/r[0],a=min(b.uji[0]*k,KM*1.36),pas=b.uji[0]===r[0],c=pas?min(b.uji[1]*k,r[1]*k*1.7):0,total=a+c
    const di=d=>{
      const x=min(d,a),z=max(0,d-a)
      bayang.position.set(...H(MULA[0]+x,.05,MULA[1]-z));bayang.rotation.y=(PH+(z>0?90:0))*rad
      jejak[0].letakkan(xz(H(MULA[0],0,MULA[1])),xz(H(MULA[0]+max(.05,x),0,MULA[1])));jejak[0].tumbuh(1);jejak[0].aturKuat(1)
      if(z>.05){jejak[1].letakkan(xz(H(MULA[0]+a,0,MULA[1])),xz(H(MULA[0]+a,0,MULA[1]-z)));jejak[1].tumbuh(1);jejak[1].aturKuat(1)}
    }
    const usai=()=>{const s=pas?r[1]-b.uji[1]:r[0]-b.uji[0];di(total);selisihP.g.position.copy(bayang.position);selisihP.ganti(b.tiba?'tiba!':(s>0?'kurang ':'lewat ')+jarakTeks(abs(s))).warnai(b.tiba?'#5fe39a':'#ff9a7a');tibaH.material.uniforms.uKuat.value=b.tiba?1.8:.5}
    if(langsung||M.diam){usai();return 0}
    const t=.5+.36*total
    M.gerak.dari(t,k=>di(total*k),{ease:'sinus',atas:bayang}).then(ya=>{if(ya)usai()})
    return t+.2
  }

  // Dermaga stasiun untuk akhir episode, dan formasi bintang yang selalu tetap -----------------------------------------------
  p.dermaga(R,{dari:[21.6,-17],ke:[28.6,-17],y:1,lebar:2.3,biji:9});for(const x of [22.1,28.1])lampu.push(lampuTiang(M,R,{x,y:1,z:-17.7,s:.8}))
  tandon(R,{x:22.4,z:-32,s:1});R.jadi(M.adegan,{nama:'laguna'})
  const rasi=new Group(),bin=[[-6.4,11],[-4,13],[-1.4,13.6],[1,12],[1.4,9],[4.8,8.4],[5.6,12.2]].map(([a,y])=>H(a,y,-62)),benang=new Mesh(tali([...bin,bin[3]],{r:.06,sisi:5,ruas:150}),M.bahan('lampu',{pancar:'#8fb8ff',warna:'#dfeaff',terang:1,tanpaBayang:true}))
  benang.userData.tanpaPeta=true;rasi.add(benang);{const r=perakit(M,{ao:false});bin.forEach((q,i)=>r.pasang('lampu',bola(.26+.07*(i%2),{sisi:10}),{x:q[0],y:q[1]-.28,z:q[2],bahan:{pancar:'#e9f1ff',warna:'#ffffff',terang:3,tanpaBayang:true}}));r.jadi(rasi,{nama:'rasi',bayang:false,terima:false})}
  const sinarR=bin.map((q,i)=>{const h=buatPendar(M,{jari:1.0+.3*(i%2),warna:'#dfe9ff',kuat:1.5});h.position.set(...q);rasi.add(h);return h});M.adegan.add(rasi)
  enamCahaya(M,{selesai,id:episode,letak:urut(6,i=>{const d=60+i*12,a=(-11+i*4.4)*rad;return [1+d*sin(a),-d*cos(a),1.05+i*.05]})});kotaDiUjung(M,{x:40,z:-128,s:1.9,ry:-.2})
  buatSuluh(M,{di:K(0,3.1,.7),warna:'#ffc58a',kuat:14,jarak:9.5});buatSuluh(M,{di:H(0,3.6,.9),warna:'#ffc58a',kuat:12,jarak:9})
  serbukBintang(M,{jumlah:120,luas:[-10,.3,-22,14,6,4],warna:['#cfdcff','#ffe6b8','#b8f0ff'],besar:.75,kuat:.8})
  M.ambien(t=>{sinarR.forEach((h,i)=>{h.material.uniforms.uKuat.value=1.3+.2*sin(t*.7+i*1.9)})})

  const sepi=()=>{for(const o of [tujuan,selisihP,...lajur.map(o=>o.papan)])o.ganti('');kmT.forEach(t=>{t.visible=false})}
  function susun(n){
    kini=n;sepi();bayang.visible=false;ujiLalu='';jejak.forEach(j=>j.aturKuat(0))
    const s=soal('koridor')
    let a=n>2&&simpan||s.awal(v)
    if(n>2)for(let i=0;i<20&&!s.beres(a);i++){const r=s.aksi(a,s.langkah(a));a='b' in r?r:Object.values(r).find(x=>x&&x.b&&x.a)}
    bentangkan(s.baca(a),true);for(const o of lajur)o.papan.ganti('')
    const b=awal('skala',v);gambarPeta(...b.cm);cmT.forEach((t,i)=>t.ganti(b.cm[i]+' cm'));skalaT.ganti('1 : '+b.skalaKini.toLocaleString('id-ID'))
    stasiun.forEach((g,i)=>{g.visible=i===v});tibaH.position.copy(stasiun[v].position).y=1.4;tibaH.material.uniforms.uKuat.value=.5;rasi.visible=n===5
  }
  const slotLajur=w=>(i,r,id)=>{
    if(!id)return K(LAJUR[w],.75,-1.6)
    const e=id.startsWith('emas'),n=max(0,(r?.isi?.(w)||[]).filter(x=>x.startsWith('emas')===e).indexOf(id))
    return K(LAJUR[w]+(e?1:-1)*(.3+.5*(n%2)),n<2?.74:.44,n<2?-1.92:-1.32)
  }
  const babak={
    'E39/koridor':({varian})=>{
      v=varian
      return {
        kamera:{tegak:{angkat:37},rebah:{angkat:27},titik:[K(-2.35,0,2.2),K(2.35,0,2.2),K(-2.1,.4,-8.5),K(2.1,.4,-8.5)]},
        wadah:{geladak:{slot:urut(7,i=>K(-1.9+.632*i,YG+.62,1.6)),jarak:[.6,.6],soket:false},utara:{slot:slotLajur('utara'),jarak:[1.9,1],soket:false},selatan:{slot:slotLajur('selatan'),jarak:[1.9,1],soket:false}},
        pasang:()=>({tampil(r,{awal,baca:b}){tujuan.ganti(b.rasio.join(' : '));return bentangkan(b,awal)},lepas:sepi})
      }
    },
    'E39/skala':({varian})=>{
      v=varian
      return {
        kamera:{putar:PH,tegak:{angkat:26},rebah:{angkat:21},titik:[H(-2.35,YG,3.2),H(2.35,YG,3.2),H(-2.6,.4,-9),H(3.6,.4,-9),H(0,1.4,-10)]},
        alat:{lembar:{di:H(-1.85,YG,2.75),ry:PH,skala:.9},ruas1:{di:H(-.62,YG+.06,2.8),ry:PH,panjang:1},ruas2:{di:H(.72,YG+.06,2.8),ry:PH,panjang:1},layar:{di:H(1.9,YG,2.75),ry:PH,warna:'#2f9e8f'}},
        pasang:()=>({lepas:sepi,tampil(r,{awal,baca:b}){
          const [a,c]=ukur
          cmT.forEach((t,i)=>t.ganti(String(b.cm[i]).replace('.',',')+' cm'));skalaT.ganti('1 : '+b.skalaKini.toLocaleString('id-ID'));kmT.forEach((t,i)=>{t.visible=true;t.ganti(b.setelKm[i])})
          const ubah=a!==b.cm[0]||c!==b.cm[1]
          if(awal||!ubah)gambarPeta(...b.cm);else M.gerak.dari(.5,k=>gambarPeta(a+(b.cm[0]-a)*k,c+(b.cm[1]-c)*k),{ease:'halus',atas:ukur})
          return max(layarkan(b,awal),ubah&&!awal?.55:0)
        }})
      }
    }
  }
  const adegan={
    'E39/buka:0'(){bidik([K(-2.6,0,-2),K(2.6,0,-2),K(0,6.4,-22)],{putar:4,angkat:12},[-6,2])},
    'E39/buka:1'(){bidik.pada(tokoh.kila,1,1.9,[6,0],{putar:-16})},
    'E39/buka:2'(){bidik.pada(tokoh.lipat,2.1,3,[-7,0],{putar:32,angkat:8})},
    'E39/buka:3'(){bidik([H(-2.6,YA,-2.1),H(2.6,YA,-2.1),H(0,6,-14)],{putar:PH,angkat:7},[0,3])},
    'E39/koridor:tutup:0'(){bidik([K(-2.4,0,-3),K(2.4,0,-3),K(0,6,-20)],{putar:-5,angkat:14},[8,-2])},
    'E39/tutup:0'(){bidik([S(-2.6,1,0),S(2.6,1,0),S(1,8.6,-10)],{putar:-4,angkat:7},[6,1])},
    'E39/tutup:1'(){bidik([S(-1,3,-8),S(4.4,3,-8),S(2,9,-10)],{putar:-3,angkat:4},[5,0])},
    'E39/tutup:2'(){bidik.pada(tokoh.lipat,2.4,2.8,[-7,0],{putar:10,angkat:8})}
  }
  const lipatDi=[1.2,0,-4.3,-78],lipatS=S(-.4,0,-2.5,0),dek={lipat:lipatDi,lipatJauh:true,lantai:'kayu'}
  return {
    rona:'malam',pasca:{pajanan:1.28,vinyet:.34,mekar:.24},suasana:'malam',lantai:'kayu',
    tanah(x,z){
      if(x>21.5&&x<28.7&&abs(z+17)<1.2)return 1
      const [a,b]=K.balik(x,z),[c,d]=H.balik(x,z)
      if(abs(a)<2.95&&b<2.6&&b>-1.2)return YG
      if(abs(c)<2.75&&d<3.3&&d>-1.45)return c<-1.9&&d<-.14?YG+(-.14-d)*1.1:YG
      if(abs(c)<2.65&&d<=-1.45&&d>-2.85)return YA
      return z>0&&z<1.7&&x>-1.2&&x<3.4?YG:-9
    },
    titik:{
      koridor:{di:K(-2.25,YG,-.1),hadap:12,tera:K(2.25,YG,-.1,-12),...dek,nama:'geladak koridor',kamera:{angkat:18,jelajah:{tegak:{putar:-20,angkat:20},rebah:{putar:-16,angkat:16}}}},
      kemudi:{di:H(-1.75,YA,-2.1),hadap:PH+14,tera:H(1.75,YA,-2.1,-14),...dek,nama:'kemudi',kamera:{putar:PH,angkat:15,jelajah:{tegak:{putar:12,angkat:20},rebah:{putar:10,angkat:16}}},
        get tanda(){rasi.visible=true;return {titik:[H(-5.2,0,-16),H(5.2,0,-16),H(0,7.6,-20)],putar:PH,angkat:2.5,rebah:{putar:PH,angkat:2}}}},
      stasiun:{di:S(-1,1,.1),hadap:24,tera:S(1,1,.1,-20),lipat:lipatS,lipatJauh:true,nama:'dermaga stasiun',lantai:'kayu',kamera:{angkat:10}},
      tepi:{di:S(-2.6,1,.1),nama:'tepi dermaga'}
    },
    jalan:[['kemudi','koridor',[H(-2.35,YA,-1.9),H(-2.35,YG+.5,-1.0),H(-2.35,YG,.2),H(-2.7,YG,.9),[-1.1,YG,.9],K(1.2,YG,.5),K(-1,YG,.4)]],['stasiun','tepi',[]]],
    peran:{},babak,adegan,
    sentuhan:lampu.map(l=>({di:l.g.position,jari:.55,bunyi:'nyala',saat(){l.denyut(1)}})),
    siap(x){tokoh=x.tokoh;sayapLipat(M,tokoh.lipat,{buka:.5});susun(0)},
    tata({varian,langkah}){v=varian%3;simpan=null;susun(langkah)},
    tuntas(k,{langsung,keadaan}){const n=k==='E39/koridor'?3:5;if(n===3)simpan=keadaan||null;susun(langsung?max(n,kini):n)}
  }
}
