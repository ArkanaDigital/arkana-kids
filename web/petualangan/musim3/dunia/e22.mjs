// E22 · Toko di antara dua matahari. Teras marmer di siang terang. Kios tanpa penjaga berdiri di depan kaca raksasa yang
// memantulkan satu-satunya matahari. Selama mesin memoles, waktu berjalan cepat dan semua bayangan bergeser ke arah yang sama.
import {Group,Mesh,Vector3} from '../../mesin/tiga.mjs'
import {TAU,bintang,bola,campur,cincin,kotak,perakit,tabung} from '../../mesin/bentuk.mjs'
import * as p from '../../mesin/perabot.mjs'
import {buatLampu,buatPendar} from '../../mesin/lampu.mjs'
import naskah from '../e22.mjs'
import {alam,dari,papanAngka,pelataran,planetEs} from '../dunia.mjs'

const {PI,sin,cos,abs,min,max,floor,hypot}=Math,rad=PI/180
// Mesin pemoles berdiri miring terhadap kios. TY tinggi porosnya, JY pusat jam matahari di dinding belakangnya.
const TR=-25,T=dari(11.2,-1.4,TR),ryT=TR*rad,TY=2.55,JY=5.95,TABUNG=1.06
const soal=id=>naskah.alur.find(l=>l.id===id).soal,baca=(id,v)=>soal(id).baca(soal(id).awal(v%soal(id).varian))
const jam=m=>`${floor(m/60)}.${String(m%60).padStart(2,'0')}`
const sudut=m=>{const f=(m-360)/720;return {putar:205+(f-.54)*220,angkat:10+34*sin(PI*f)}}

// Layar tegak yang pendek: pemandangan boleh terpotong supaya benda tetap cukup besar untuk disentuh.
const pendek=()=>window.innerHeight>window.innerWidth&&window.innerHeight<660
export default function bangun(M,{selesai}){
  const {gerak,adegan}=M,rebah=()=>M.canvas.clientWidth>M.canvas.clientHeight*1.25,R=perakit(M)
  alam(M,R,{selesai,
    langit:{zenit:'#2a59c4',tengah:'#6aa9ea',ufuk:'#ffe3b8',bawah:'#7f9fd6',lebarUfuk:.3,awan:.9,bintang:.12,cahayaLangit:1.08,pantulTanah:'#a9b8e0',
      matahari:{...sudut(baca('poles',0).mulai),warna:'#ffeccb',kuat:5.2},kabut:{jauh:.003,rendah:.003,mulai:26,warna:'#8fb4ee',cahaya:'#fff0d8'},planet:[planetEs({putar:16,angkat:15,jari:44})]},
    nebula:{nebula:['#8fb6f2','#f2c9a0'],kuat:.3,bintang:.1},
    pulau:{x:5.4,z:-1.2,jari:14.4,biji:12,tinggi:()=>-.68,tepi:.12,bentuk:a=>1+.16*cos(2*a),dalam:8.5,atas:'#5c7fc4',tebing:'#3f61a8'},
    gugus:[[-7.2,-3.4,2.1,2],[-7.4,3.6,1.4,5],[4.6,-8.2,2.3,7],[18.6,1.4,2,3],[17.2,-7.4,2.5,9]],luas:[-12,-15,23,13],
    boleh:(x,z)=>hypot(x,z)>6.4&&hypot(x-11.2,z+.6)>6.4&&!(x>2&&x<9&&z>-1&&z<5.8),jauh:{E21:[-16,-5,-44,1.9],E24:[6,-5,-52,1.9],E23:[30,-7,-38,1.6]}})
  const UBIN={a:[.86,.84,.8],b:[.5,.64,.82],skala:.36,lapuk:[0,.12,0,.3]}
  pelataran(R,0,0,5.9,{opsi:UBIN});pelataran(R,11.2,-.6,5.9,{opsi:UBIN});R.pasang('marmer',kotak(6.4,.64,4.2,{r:.05}),{x:5.6,z:3.2,y:-.655,warna:'#dfe6f6'})
  // Kolam pendingin bundar di antara dua pelataran.
  M.aturAir({jenis:'air',y:.3,pusat:[5.6,-3.4],petak:10,bundar:1.9,dangkal:'#58c7d2',dalam:'#1d6fa6',buih:'#ffffff',ombak:.16,jernih:.85})
  R.pasang('marmer',cincin(2.02,.17,{sisi:44,ruas:10}),{x:5.6,z:-3.4,y:.3,warna:'#eef2fb'});R.pasang('batu',tabung(2.3,2.1,.95,{sisi:40,r:.04}),{x:5.6,z:-3.4,y:-.75,warna:'#6f8fd0'})

  // Kaca raksasa yang memantulkan matahari -----------------------------------------------------------------------------
  R.di({x:-1.9,z:-4.1,ry:.16},r=>{
    for(const x of [-2,2])r.pasang('kuninganTempa',kotak(.2,8,.22,{r:.04}),{x,y:-.6});for(const y of [.3,3.8,7.3])r.pasang('kuningan',kotak(4.1,.12,.16,{r:.03}),{y});r.pasang('kuningan',kotak(.08,7,.12,{r:.02}),{y:.4})
    r.pasang('kaca',kotak(3.86,6.9,.05,{r:0}),{y:.4,warna:'#8fc6f4',bahan:{kaca:[.55,.9],tanpaBayang:true}});r.pasang('batu',kotak(4.7,.5,.9,{r:.06}),{y:-.12,warna:'#6f8fd0'})
  })
  const kilau=[buatPendar(M,{jari:2.5,warna:'#ffd88a',kuat:1.1}),buatPendar(M,{jari:.95,warna:'#fffbe8',kuat:3.4})];adegan.add(...kilau)

  // Kios: rak harga, meja, kotak uang, dompet dan keranjang -------------------------------------------------------------
  R.pasang('cat',kotak(5.3,.9,1.25,{r:.04}),{z:.25,warna:'#2b8a9c',bahan:{lapuk:[0,.1,0,.5]}});R.pasang('kayu',kotak(5.6,.1,1.55,{r:.03}),{y:.9,z:.28,warna:'#c08a5c'})
  R.pasang('kayu',kotak(3.8,2.5,.08,{r:.02}),{x:.85,y:1,z:-1.2,warna:'#8f5836'});for(const y of [1.82,2.8])R.pasang('kayu',kotak(3.7,.08,.74,{r:.02}),{x:.85,y,z:-.82,warna:'#b27b50'})
  for(const x of [-2.7,2.8])for(const z of [-1.2,.6])R.pasang('kuninganTempa',tabung(.07,.06,4.4,{sisi:10}),{x,z})
  for(let i=0;i<10;i++)R.pasang('kain',kotak(.6,.05,2.3,{r:.02}),{x:-2.65+i*.6,y:4.42,z:-.25,rx:.14,warna:i%2?'#fff3dc':'#e98f4a'})
  for(let i=0;i<10;i++)R.pasang('kain',kotak(.6,.3,.05,{r:.02}),{x:-2.65+i*.6,y:3.98,z:.9,warna:i%2?'#fff3dc':'#e98f4a'})
  R.pasang('kayuGelap',kotak(4.1,.1,1.14,{r:.03}),{x:.85,y:1,z:.46,warna:'#5b3a4a'});R.pasang('kain',kotak(3.95,.03,1.02,{r:.01}),{x:.85,y:1.09,z:.46,warna:'#7a3f58'});R.pasang('kain',kotak(3.95,.42,.52,{r:.03}),{x:.85,y:1.1,z:.04,warna:'#6b3550'})
  R.pasang('kain',kotak(1.95,.36,1.5,{r:.1}),{x:-1.4,z:2.7,warna:'#8a4a34'});R.pasang('kuningan',kotak(.24,.2,.05,{r:.02}),{x:-1.4,z:3.47,y:.12})
  R.pasang('kayuMuda',kotak(2.1,.34,1.5,{r:.08}),{x:1.2,z:2.7,warna:'#d9b079'});R.pasang('kayuMuda',cincin(.72,.05,{sisi:30,ruas:6}).rotateX(PI/2).scale(1.3,1,1),{x:1.2,z:2.0,y:.3,warna:'#c0915c'})
  // Dua tabung timbang: belanja dan kembalian di kiri, uang yang dibayar di kanan.
  const TX=[-2.3,-1.42]
  for(const x of TX){R.pasang('kuninganTempa',tabung(.24,.2,.1,{sisi:20}),{x,y:1,z:.35});R.pasang('kuninganTempa',tabung(.2,.12,.12,{sisi:20}),{x,y:TABUNG+2.42,z:.35});R.pasang('kaca',tabung(.17,.17,2.4,{sisi:20,r:0}),{x,y:TABUNG,z:.35,bahan:{tanpaBayang:true}})}
  const isiTabung=[['#ffd08a','#ff9a2e'],['#a8e6ff','#2fa8e8'],['#c9ffd9','#38c97c']].map(([w,q],i)=>{const m=new Mesh(tabung(.125,.125,1,{sisi:16,r:0}),M.bahan('lampu',{warna:w,pancar:q,terang:1.5}));m.position.set(TX[i>1?1:0],TABUNG,.35);m.userData.tanpaPeta=true;adegan.add(m);return m})
  papanAngka(M,'belanja\n+ kembali',{di:[TX[0]-.05,.52,.94],l:.92,t:.56,tinggi:.17,tinta:'#070b14'});papanAngka(M,'bayar',{di:[TX[1]+.02,.52,.94],l:.72,t:.56,tinggi:.24,tinta:'#070b14'})
  let nilaiTabung=[0,0,0]
  const gambarTabung=n=>{nilaiTabung=n;const [a,b,c]=n;isiTabung[0].scale.y=max(.001,a);isiTabung[1].scale.y=max(.001,b);isiTabung[1].position.y=TABUNG+a;isiTabung[2].scale.y=max(.001,c)}
  gambarTabung([0,0,0])
  // Siluet alat yang dibutuhkan mesin: dua bantalan dan satu kain. Menyala saat sudah masuk keranjang.
  const siluet=[[.5,0],[1.25,0],[2.05,1]].map(([x,k])=>buatLampu(M,{di:[x,k?.36:.52,.92],bentuk:k?kotak(.44,.34,.05,{r:.03}):tabung(.22,.22,.05,{sisi:24}).rotateX(PI/2),warna:'#d6fff0',padam:'#143f4a',pancar:'#38d9b0',terang:1.6,pendar:.45,nyala:0}))
  const hiasKios=new Group();adegan.add(hiasKios)
  const letakRak=id=>id.startsWith('bantalan')?[-.35+(Number(id.slice(8))-1)*1.2,2.88,-.78]:id.startsWith('kain')?[-.35+(Number(id.slice(4))-1)*1.2,1.9,-.78]:[2.05,1.9,-.78]

  // Mesin pemoles dan jam matahari di dinding belakangnya --------------------------------------------------------------------
  R.di({x:11.2,z:-1.4,ry:ryT},r=>{
    r.pasang('cat',kotak(3.3,1.62,1.2,{r:.06}),{warna:'#e0874a',bahan:{lapuk:[0,.1,0,.5]}});r.pasang('kuninganTempa',kotak(3.46,.12,1.36,{r:.04}),{y:1.62})
    for(const s of [-1,1]){r.pasang('kuninganTempa',kotak(.4,1.3,.56,{r:.06}),{x:s*1.35,y:1.7});r.pasang('besi',tabung(.08,.08,.62,{sisi:12,r:0}).rotateZ(PI/2),{x:s>0?1.2:-.58,y:TY})}
    r.pasang('kuningan',tabung(.04,.04,2.9,{sisi:8,r:0}).rotateZ(PI/2),{x:1.45,y:3.42,z:.1});for(const s of [-1,1])r.pasang('kuningan',tabung(.04,.04,.6,{sisi:8,r:0}),{x:s*1.38,y:2.9,z:.1});r.pasang('kuninganTempa',tabung(.22,.06,.5,{sisi:16}),{y:1.7})
    r.pasang('kayu',kotak(4.6,.5,1.15,{r:.05}),{y:0,z:1.5,warna:'#b27b50'});r.pasang('marmer',kotak(4.7,.08,1.25,{r:.03}),{y:.5,z:1.5,warna:'#eef2fb'});r.pasang('kayuMuda',kotak(2.5,.26,.95,{r:.07}),{z:3.05,warna:'#d9b079'})
    // Dinding jam matahari.
    r.pasang('batu',kotak(5,8.5,.7,{r:.12}),{y:-.6,z:-2.2,warna:'#7d9ad8',bahan:{lapuk:[0,.15,0,.7]}});r.pasang('marmer',kotak(5.3,.26,1,{r:.06}),{y:7.9,z:-2.2,warna:'#eef2fb'});r.pasang('kuningan',bintang(.42,.12,{r:.03}),{y:8.6,z:-2.2})
    r.pasang('marmer',tabung(2.08,2.08,.12,{sisi:56,r:.03}).rotateX(PI/2),{y:JY,z:-1.86,warna:'#fff7e6'});r.pasang('kuningan',cincin(2.1,.09,{sisi:56,ruas:8}).rotateX(PI/2),{y:JY,z:-1.76})
    for(let i=0;i<12;i++)r.pasang('kuninganTempa',kotak(i%3?.05:.1,i%3?.2:.34,.03,{r:.01}),{x:1.62*sin(TAU*i/12),y:JY+1.62*cos(TAU*i/12),z:-1.73,rz:-TAU*i/12})
    r.pasang('kuninganTempa',tabung(.13,.06,1.35,{sisi:12}).rotateX(PI/2),{y:JY,z:-1.74});r.pasang('kuningan',bola(.13,{sisi:12}),{y:JY-.13,z:-1.7})
  })
  const papanMulai=papanAngka(M,'mulai 14.20',{di:T(-1.24,1.36,.64),ry:ryT,l:1.55,t:.4,tinggi:.29,tinta:'#070b14'}),papanLama=papanAngka(M,'55 menit',{di:T(-1.24,.86,.64),ry:ryT,l:1.55,t:.4,tinggi:.29,tinta:'#070b14'})
  const papanAlarm=papanAngka(M,'alarm 14.20',{di:T(1.25,2.36,1.4),ry:ryT,l:1.45,t:.36,tinggi:.27,tinta:'#070b14'})
  const tempatBintang=T(0,TY,0),prisma=buatLampu(M,{di:tempatBintang,bentuk:bintang(.4,.3,{r:.05}).rotateY(ryT),warna:'#f2fdff',padam:'#7d8397',pancar:'#6fd6ff',terang:1.5,pendar:1.1,nyala:0})
  const panas=buatPendar(M,{jari:1.4,warna:'#ff6a2a',kuat:0});panas.position.set(...tempatBintang);panas.visible=false;adegan.add(panas)
  const poros=new Group(),W=perakit(M,{ao:false});for(const s of [-1,1])for(let i=0;i<4;i++)W.pasang('kuningan',kotak(.1,.3,.12,{r:.02}),{x:s*.92,y:.1*cos(TAU*i/4)-.15*(i%2?0:1),z:.16*sin(TAU*i/4),rx:TAU*i/4})
  W.jadi(poros,{nama:'poros mesin',diam:false});poros.position.set(...tempatBintang);poros.rotation.order='YXZ';poros.rotation.y=ryT;adegan.add(poros)
  let laju=0;M.ambien((t,dt)=>{if(laju)poros.rotation.x+=dt*laju})
  p.tong(R,{x:-4.4,z:1.6,s:.9});p.krat(R,{x:4.0,z:-1.6,ry:.3,s:.9});p.krat(R,{x:4.1,z:-1.55,y:.63,ry:-.2,s:.6});p.krat(R,{x:15.2,z:1.4,ry:.4,s:.9})
  R.jadi(adegan,{nama:'teras kios'})

  // Waktu: satu matahari berjalan, bayangan dan pantulannya ikut -----------------------------------------------------------------
  let menit=860,geser=0,akhir=860
  function aturWaktu(m){
    menit=m;const {putar,angkat}=sudut(m),a=putar*rad,b=angkat*rad
    M.langit.sinar.set(sin(a)*cos(b),sin(b),-cos(a)*cos(b));M.U.uMatahari.value.copy(M.langit.sinar)
    for(const k of kilau)k.position.set(-2.5+(m-585)*.0032,6.1-abs(m-720)*.002,-3.9)
  }
  M.ambien((t,dt)=>{if(geser&&menit<akhir+50)aturWaktu(menit+dt*1.7)})
  function susun(v){
    const b=baca('poles',v),r=soal('belanja').pembaca(soal('belanja').awal(v%soal('belanja').varian))
    geser=0;aturWaktu(b.mulai);akhir=b.mulai+b.sesi;papanMulai.ganti(`mulai ${jam(b.mulai)}`);papanLama.ganti(`${b.sesi} menit`);papanAlarm.ganti(`alarm ${jam(b.mulai)}`);prisma.atur(0,{detik:0});laju=0;panas.visible=false
    hiasKios.clear();for(const id of r.isi('etalase')){const g=M.benda.benda({...r.benda(id),id});g.userData.id=id;g.position.set(...letakRak(id));g.scale.setScalar(1.25);hiasKios.add(g)}
    hiasKios.visible=true;gambarTabung([0,0,0]);for(const l of siluet)l.atur(0,{detik:0})
  }
  susun(0)

  return {
    rona:'netral',pasca:{pajanan:.96,mekar:.14,vinyet:.2},suasana:'prisma',lantai:'batu',tanah:(x,z)=>hypot(x-5.6,z+3.4)<1.9?0:9,teduh:{pusat:new Vector3(5.6,1.6,-1),jari:17},
    titik:{
      kios:{di:[-.6,0,4.5],hadap:4,nama:'kios kaca',lipatJauh:true,tera:[.7,0,4.7,-10],lipat:[3.6,.7,-1.6,-20],kamera:{putar:-9,angkat:11,dekat:6.6,titik:[[-1.4,6.2,-4]],rebah:{putar:-20,angkat:10}}},
      pemoles:{di:T(-.6,0,4.6),hadap:-20,nama:'mesin pemoles',lipatJauh:true,tera:[...T(.75,0,4.7),-34],lipat:[...T(-4.2,.8,.4),-10],kamera:{putar:-27,angkat:12,dekat:6.6,titik:[T(0,7,-2)],rebah:{putar:-36,angkat:10}},
        tanda:{titik:[T(-2,1,1.6),T(2,8,-2)],putar:-30,angkat:9,rebah:{titik:[T(-8.5,3.2,0),T(-.5,8.7,0)]}}}
    },
    jalan:[['kios','pemoles',[[3.4,0,4.2],[6.4,0,3.6]]]],tata({varian}){susun(varian)},
    peran:{
      'E22/belanja':{kila:[0,0,3.95,-8],get tera(){return rebah()?[3.5,0,1.5,-70]:false},lipat:[4.6,2.2,-3.4,-18]},'E22/belanja:tutup':{kila:[-.6,0,4.5,4],tera:[.7,0,4.7,-10],lipat:[3.6,.7,-1.6,-20]},
      'E22/poles':{kila:[...T(-2.55,0,.7),10],get tera(){return rebah()?[...T(2.9,0,.9),-40]:false},lipat:false}
    },
    babak:{
      'E22/belanja':{
        kamera:{putar:-6,angkat:20,get titik(){return [[-2.6,3.5,.3],[2.7,3.4,-.8],[2.35,.3,3.4],...(pendek()?[]:[[-1.4,5.6,-4]])]},rebah:{putar:-10,angkat:18}},
        wadah:{etalase:{soket:false,skala:1.25,slot:(i,r,id)=>letakRak(id||['bantalan1','bantalan2','bantalan3','kain1','kain2'][i]||'sikat1')},kotak:{slot:i=>{const b=floor(i/5);return [.85+(i%5-2)*.78,[1.55,1.13,1.33][min(b,2)],[.02,.84,.5][min(b,2)]]},skala:.78,soket:false},
          dompet:{di:[-1.4,.37,2.7],slot:i=>[(i%2-.5)*.9,floor(i/6)*.06,(floor(i/2)%3-1)*.46],skala:.86,alas:false,soket:false},keranjang:{di:[1.2,.35,2.7],skala:.8,slot:i=>[(i%3-1)*.7,floor(i/6)*.3,(floor(i/3)%2-.5)*.6],soket:false}},
        pasang(){
          hiasKios.visible=false
          return {tampil(r,{awal,baca:b}){
            const s=1.9/max(...b.dompet),n=[b.belanja,b.kembali,b.bayar].map(x=>x*s),a=nilaiTabung,k=min(1,2.36/max(.1,n[0]+n[1],n[2])),tuju=n.map(x=>x*k)
            siluet.forEach((l,i)=>{const ada=i<2?b.keranjang.bantalan>i:b.keranjang.kain>0;if((l.nyala>.5)!==ada)l.atur(ada?1:0,{detik:awal?0:.35})})
            if(awal||tuju.every((x,i)=>abs(x-a[i])<.001)){gambarTabung(tuju);return 0}
            M.bunyi?.('tuang',{bahan:'kaca',kuat:.5});gerak.dari(.7,q=>gambarTabung(a.map((x,i)=>campur(x,tuju[i],q))),{ease:'halus',atas:isiTabung[0]});return .7
          },async beres(){for(const x of TX)M.percik(new Vector3(x,3.4,.5),{jumlah:14,sebar:1,naik:1.4,warna:['#ffe2a8','#a8e6ff','#c9ffd9']});M.bunyi?.('koin',{kuat:.7});await gerak.jeda(.4)}}
        }
      },
      'E22/poles':{
        kamera:{putar:-23,angkat:17,wadah:['keranjang','poros','gantungan','alarm'],titik:[T(-2.2,.2,2),T(2.2,.2,2),T(0,8,-2)],rebah:{putar:-30,angkat:14}},
        wadah:{keranjang:{di:T(0,.27,3.05),ry:TR,slot:i=>[(i%3-1)*.96,0,floor(i/3)*.3],soket:false},poros:{di:tempatBintang,ry:TR,slot:i=>[i?.5:-.5,-.3,0,90]},gantungan:{di:T(0,2.98,.16),ry:TR,slot:()=>[0,0,0],skala:.95}},
        alat:{alarm:{di:T(1.25,.58,1.5),ry:TR,skala:1.15},nyala:{di:T(-1.75,.58,1.5),ry:TR}},
        pasang(){return {tampil(r,{kejadian,awal,baca:b}){
          papanAlarm.ganti(`alarm ${jam(b.alarm)}`)
          const e=kejadian.find(k=>k.jenis==='memoles'),jernih=b.bening.p/b.bening.q,dari=menit
          const hasil=()=>{prisma.atur(b.panas?.35:jernih,{detik:.4});panas.visible=b.panas>0;panas.material.uniforms.uKuat.value=b.panas>0?1.3:0}
          if(awal){aturWaktu(b.sekarang);hasil();return 0}
          if(!e){if(abs(dari-b.sekarang)>.5)gerak.dari(.7,k=>aturWaktu(campur(dari,b.sekarang,k)),{ease:'halus',atas:poros});hasil();return 0}
          const lama=min(2.8,.7+abs(e.ke-e.dari)*.024);laju=e.lengkap?14:20;M.bunyi?.('mesin',{kuat:.7});if(e.lengkap)prisma.atur(jernih,{detik:lama})
          gerak.dari(lama,k=>aturWaktu(campur(e.dari,e.ke,k)),{ease:'sinus',atas:poros}).then(()=>{laju=0;hasil();M.bunyi?.('tanda',{kuat:.6})})
          return lama+.2
        },async beres(){prisma.denyut(2);M.percik(new Vector3(...tempatBintang),{jumlah:30,sebar:2,naik:1.8,warna:['#f2fdff','#bff4ff','#ffe9b0']});await gerak.jeda(.6)}}}
      }
    },
    tuntas(k,{langsung}){
      if(k==='E22/belanja'){hiasKios.visible=true;gambarTabung([0,0,0]);for(const l of siluet)l.atur(0,{detik:0});for(const g of hiasKios.children)g.visible=!['bantalan1','bantalan2','kain1'].includes(g.userData.id)}
      if(k==='E22/poles'){prisma.atur(1,{detik:langsung?0:.3});panas.visible=false;aturWaktu(akhir);geser=1}
    },
    adegan:{
      'E22/buka:1':async()=>{M.kam.bingkai([[-3.8,2.6,-4],[.4,7.6,-4]],{putar:-10,angkat:8,longgar:1.1});M.bunyi?.('dekat',{kuat:.5});await gerak.dari(1.1,k=>{kilau[1].material.uniforms.uKuat.value=3.4+2.4*sin(k*PI)},{ease:'rata',atas:kilau[1]});kilau[1].material.uniforms.uKuat.value=3.4},
      'E22/buka:2':async({cerita})=>{cerita.bingkaiCerita();await gerak.jeda(.3)}
    },
    sentuhan:[{di:[-1.9,5.9,-3.9],jari:1,bunyi:['ketuk',{bahan:'kaca'}],saat(){M.percik(kilau[0].position.clone(),{jumlah:10,sebar:1,naik:.8,warna:['#ffe9b0','#ffffff']})}},{di:T(0,JY,-1.6),jari:1,bunyi:['ketuk',{bahan:'batu'}],saat(){}},{di:tempatBintang,jari:.5,bunyi:['ketuk',{bahan:'kaca',nada:7}],saat(){prisma.denyut(1)}}]
  }
}
