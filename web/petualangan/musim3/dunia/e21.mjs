// E21 · Roda pemantul. Balai besar beratap terpotong di malam nebula, berlantai kaca hitam. Dua roda raksasa berdiri di depan
// piringan gelap. Lengan yang sama berat berputar tenang dan cahayanya menjadi satu lingkaran. Yang berat sebelah berayun
// turun ke sisi beratnya, dan cahayanya pecah menjadi garis-garis redup.
import {CircleGeometry,Group,Mesh,ShaderMaterial,Vector3} from '../../mesin/tiga.mjs'
import {TAU,bintang,campur,cincin,kotak,pahat,perakit,tabung,tali} from '../../mesin/bentuk.mjs'
import {kabutGLSL} from '../../mesin/bahan.mjs'
import * as p from '../../mesin/perabot.mjs'
import {buatLampu,buatSuluh} from '../../mesin/lampu.mjs'
import {serbukBintang} from '../../mesin/cuaca.mjs'
import naskah from '../e21.mjs'
import {alam,angkaRoda,cetak,dari,deretTulisan,kembar,papanAngka,pelataran,planetEs} from '../dunia.mjs'

const {PI,sin,cos,atan2,abs,min,floor,hypot}=Math,rad=PI/180
// HY tinggi poros roda, R0 jari-jari piringan, garis(n) jari-jari lingkaran cahaya untuk n prisma di tiap lengan.
const HY=5.1,R0=3.2,garis=n=>.62+.185*(n-1),depan=k=>k%2?.3:.17,H=[6,-1.4],RH=13.4
const soal=id=>naskah.alur.find(l=>l.id===id).soal,baca=(id,v)=>soal(id).baca(soal(id).awal(v%soal(id).varian))
const sudut=(i,n)=>-(i+.5)/n*TAU

function piringCahaya(M){
  const u={...M.U,uJari:{value:Array(9).fill(0)},uN:{value:6},uNyala:{value:0},uSasaran:{value:0},uTuntas:{value:0}}
  const m=new Mesh(new CircleGeometry(R0,80),new ShaderMaterial({toneMapped:false,uniforms:u,vertexShader:'varying vec2 vUv;varying vec3 vDunia;void main(){vUv=uv;vec4 d=modelMatrix*vec4(position,1.);vDunia=d.xyz;gl_Position=projectionMatrix*viewMatrix*d;}',
    fragmentShader:`precision highp float;varying vec2 vUv;varying vec3 vDunia;uniform float uJari[9];uniform float uN,uNyala,uSasaran,uTuntas;${kabutGLSL}
      float jauh(float r,float n){return abs(r-(.62+.185*(n-1.)));}
      void main(){vec2 p=(vUv*2.-1.)*${R0.toFixed(2)};float r=length(p),a=atan(p.x,p.y),k=(r-.62)/.185;
        float alur=smoothstep(.016,.006,abs(k-floor(k+.5))*.185)*step(-.3,k)*step(k,11.3);
        vec3 c=vec3(.024,.034,.095)+vec3(.02,.028,.07)*smoothstep(3.2,.4,r)+alur*vec3(.075,.11,.24),nyala=vec3(0.);
        if(uSasaran>.5)c+=vec3(1.,.6,.18)*smoothstep(.04,.022,jauh(r,uSasaran))*(.5+.5*step(0.,sin(a*40.)))*(1.-uTuntas);
        for(int i=0;i<9;i++){if(uJari[i]>.5){float d=jauh(r,uJari[i]);nyala+=(exp(-d*d*1000.)*2.3+exp(-d*8.)*.34)*vec3(.62,.95,1.15);}}
        c+=nyala*uNyala/max(1.,uN)*1.7+uTuntas*vec3(1.,.82,.5)*exp(-r*.8)*.35;
        vec4 q=kabut(vDunia,cameraPosition);gl_FragColor=vec4(mix(c,q.rgb,q.a),1.);}`}))
  m.userData.tanpaPeta=true;M.simpanBuang(()=>m.material.dispose());return {m,u}
}

// Layar tegak yang pendek: isi babak didekatkan atau direnggangkan supaya tiap benda dan tombolnya tetap bisa disentuh.
const pendek=()=>window.innerHeight>window.innerWidth&&window.innerHeight<660
export default function bangun(M,{selesai}){
  const {gerak,adegan}=M,rebah=()=>M.canvas.clientWidth>M.canvas.clientHeight*1.25,R=perakit(M)
  alam(M,R,{selesai,
    langit:{zenit:'#0c1138',tengah:'#2c2b7c',ufuk:'#cc6a78',bawah:'#1c1c50',lebarUfuk:.24,awan:.3,bintang:1.2,cahayaLangit:1,pantulTanah:'#33418c',
      matahari:{putar:112,angkat:28,warna:'#d6dcff',kuat:2.3},kabut:{jauh:.01,rendah:.03,mulai:13,warna:'#3b3c8a',cahaya:'#e0929a'},planet:[planetEs({putar:-8,angkat:17,jari:40})]},
    nebula:{nebula:['#ff8a4a','#2fb7b0'],kuat:1.6,bintang:1},
    pulau:{x:H[0],z:H[1],jari:17.5,biji:21,tinggi:()=>-.55,tepi:.12,bentuk:a=>1+.05*cos(3*a),dalam:9},
    gugus:[[-9.6,6.4,1.8,2],[21,6.4,2.2,5],[6.2,14.4,1.4,7]],luas:[-14,-20,26,17],boleh:(x,z)=>hypot(x-H[0],z-H[1])>14.4,jauh:{E20:[36,-7,-18,1.7,-60],E24:[-8,-5,-54,2]}})
  pelataran(R,H[0],H[1],13.3,{bahan:'marmer',warna:'#141d48',opsi:{lapuk:[0,0,0,0],kasar:.25},tebal:.5,sisi:72})
  M.aturAir({jenis:'lantai',y:.02,pusat:H,petak:30,bundar:13.1,dangkal:'#3148a0',dalam:'#0b1030',jernih:.9,kilap:.9})

  // Balai: tiang batu, tembok rendah, rusuk yang bertemu di cincin atap terbuka ------------------------------------------
  const lampuBalai=[]
  for(let i=0;i<=12;i++){
    const f=(-96+16*i)*rad,g=f+8*rad,di=(q,y,s=1)=>[H[0]+RH*s*sin(q),y,H[1]-RH*s*cos(q)],[x,,z]=di(f,0)
    R.di({x,z,ry:-f},r=>{r.pasang('batu',kotak(1,6.4,.9,{r:.08}),{y:-.5,warna:'#40569f',bahan:{lapuk:[0,.1,0,.6]}});for(const y of [.2,5.7])r.pasang('kuninganTempa',kotak(1.14,.2,1.04,{r:.04}),{y})})
    R.pasang('kuninganTempa',tali([di(f,5.9),di(f,8.9,.93),di(f,11.2,.7),di(f,12.2,.36)],{r:.11,sisi:7,ruas:18}))
    if(i<12){const [a,,b]=di(g,0);R.di({x:a,z:b,ry:-g},r=>{r.pasang('batu',kotak(2.9,2.4,.5,{r:.05}),{y:-.4,warna:'#33478c',bahan:{lapuk:[0,.1,0,.6]}});r.pasang('marmer',kotak(3,.14,.7,{r:.04}),{y:2,warna:'#a9bbe8'});r.pasang('kuningan',kotak(2.8,.08,.1,{r:.02}),{y:4.6})})}
    if(i%2===0){const [a,,b]=di(f,0,.962);lampuBalai.push(buatLampu(M,{di:[a,3.2,b],bentuk:kotak(.36,1.5,.14,{r:.05}).rotateY(-f),warna:'#fff0c8',padam:'#28305f',pancar:'#ffb35a',terang:2.6,pendar:1.9,nyala:0}))}
  }
  R.pasang('kuningan',cincin(RH*.36,.2,{sisi:60,ruas:8}),{x:H[0],z:H[1],y:12.2})
  const aturBalai=(n,detik=0)=>lampuBalai.forEach((l,i)=>l.atur(n,{detik:detik?.5:0,tunda:detik*i}))

  // Satu roda beserta piringan, palung prisma dan mejanya. Lengan ke-i memakai kelompoknya sendiri supaya isinya ikut. ----------
  const LENGAN=cetak(M,r=>{r.pasang('kuningan',kotak(.09,2.5,.06,{r:.015}),{y:.3,z:-.02});for(let n=1;n<=12;n++)r.pasang('kuningan',kotak(.22,.022,.09,{r:0}),{y:garis(n)-.13});r.pasang('kuningan',tabung(.1,.1,.09,{sisi:14}).rotateX(PI/2),{y:2.84,z:-.04})})
  const PRISMA=cetak(M,r=>r.pasang('es',pahat([[-.27,0],[.27,0],[0,.46]],.34,{r:.02}),{z:-.17,warna:'#d3f3ff',bahan:{kasar:.18,pancar:'#5fc4ee',terang:.6,tembus:'#8fe6ff',lapuk:[0,0,0,0]}}))
  const teks=[],letakTeks=[]
  function stasiun(x,z,arah){
    const K=dari(x,z,arah),ry=arah*rad,{m,u}=piringCahaya(M),rotor=new Group(),lengan=[]
    m.position.set(...K(0,HY,-.42));m.rotation.y=ry;adegan.add(m)
    const label=(t,a,y,c,rx,s)=>{teks.push(t);const q=K(a,y,c);letakTeks.push([...q,ry,rx,s])}
    R.di({x,z,ry},r=>{
      r.pasang('batu',tabung(R0+.44,R0+.44,.5,{sisi:64,r:.08}).rotateX(PI/2),{y:HY,z:-.98,warna:'#3b4f93'});r.pasang('kuninganTempa',cincin(R0+.14,.17,{sisi:72,ruas:10}).rotateX(PI/2),{y:HY,z:-.44});r.pasang('kuningan',tabung(.32,.28,.52,{sisi:24}).rotateX(PI/2),{y:HY,z:-.4})
      for(const s of [-1,1])r.pasang('marmer',kotak(.7,HY-1.6,.8,{r:.08}),{x:s*1.9,z:-.9,warna:'#7f95d2'});r.pasang('marmer',kotak(6.2,.46,1.7,{r:.08}),{z:-.9,warna:'#5f78bf'});r.pasang('kuningan',bintang(.4,.12,{r:.03}),{y:HY+R0+.62,z:-.6})
      r.pasang('kayuGelap',kotak(5.3,.1,1.24,{r:.03}),{y:1.3,z:1.4,warna:'#33316a'});for(const k of [1,2])r.pasang('kayuGelap',kotak(5.05,.26*k,.36,{r:.02}),{y:1.39,z:1.4+(1-k)*.36,warna:k>1?'#4a4890':'#403e80'});for(const s of [-1,1]){r.pasang('kuningan',kotak(5.3,.14,.05,{r:.015}),{y:1.34,z:1.4+s*.62});r.pasang('kuninganTempa',kotak(.14,1.3,.9,{r:.03}),{x:s*2.3,z:1.4})}
      r.pasang('kayuGelap',kotak(5.3,.58,1.1,{r:.05}),{z:2.95,warna:'#33316a'});r.pasang('kuningan',kotak(5.4,.05,1.2,{r:.02}),{z:2.95,y:.57})
      
    })
    papanAngka(M,'bagi',{di:K(.95,.26,5.02),ry,rx:-.6,l:.84,t:.28,tinggi:.2});papanAngka(M,'kumpulkan',{di:K(1.95,.26,5.02),ry,rx:-.6,l:.98,t:.28,tinggi:.19});papanAngka(M,'putar',{di:K(1.5,.36,3.56),ry,l:.84,t:.28,tinggi:.2});for(const n of [3,6,9,12])label(String(n),0,HY+garis(n),-.39,0)
    rotor.position.set(...K(0,HY,0));rotor.rotation.order='YXZ';rotor.rotation.y=ry;adegan.add(rotor)
    for(let i=0;i<9;i++){const g=new Group(),a=new Mesh(...LENGAN),h=M.angka.tulisan('0',{tinggi:.36,warna:'#fff3d2',terang:1.7});a.castShadow=true;h.position.set(0,3.02,.12);g.add(a,h);rotor.add(g);lengan.push({g,h})}
    const hias=kembar(M,PRISMA,42,{induk:rotor,nama:'prisma roda'}),S={K,sudut:arah,ry,u,rotor,lengan,hias,n:6}
    let laju=0
    const tegak=()=>{for(const l of lengan)l.h.rotation.z=-(rotor.rotation.z+l.g.rotation.z)}
    M.ambien((t,dt)=>{if(laju){rotor.rotation.z=(rotor.rotation.z-dt*laju)%TAU;tegak()}})
    /** Buka n lengan dengan jarak sudut yang sama. Lengan yang terlipat menempel di lengan terakhir lalu hilang. */
    S.susun=(n,langsung)=>{
      const a=lengan.map(l=>l.g.rotation.z),f=q=>{lengan.forEach((l,i)=>{l.g.rotation.z=campur(a[i],sudut(min(i,n-1),n),q);l.g.visible=i<n||q<1});tegak()}
      S.n=n;if(langsung){gerak.hentikan(lengan[0].g);f(1)}else gerak.dari(.5,f,{ease:'halus',atas:lengan[0].g})
    }
    S.lurus=()=>{gerak.hentikan(rotor);gerak.hentikan(lengan[0].g);laju=0;rotor.rotation.z=0;for(const l of lengan)l.g.rotation.z=0}
    S.hitung=isi=>lengan.forEach((l,i)=>l.h.ganti(String(isi[i]||0)))
    S.hiasi=isi=>{let j=0;isi.forEach((m,i)=>{const s=-sudut(i,isi.length);for(let k=0;k<m;k++){const r=garis(k+1)-.115;hias.letak(j++,{x:r*sin(s),y:r*cos(s),z:depan(k),rz:-s,s:.5})}});while(j<42)hias.letak(j++,{x:0,y:0,z:-.5,s:.001})}
    S.cahaya=(isi,n)=>{u.uJari.value=Array.from({length:9},(_,i)=>isi[i]||0);u.uN.value=isi.length;u.uNyala.value=n}
    S.jalan=n=>{gerak.hentikan(rotor);laju=n}
    S.diam=langsung=>{
      laju=0;const a=rotor.rotation.z%TAU,t=a<-PI?-TAU:a>PI?TAU:0,q=u.uNyala.value
      if(langsung||abs(a-t)<.001&&q<.01){gerak.hentikan(rotor);rotor.rotation.z=0;u.uNyala.value=0;tegak();return}
      gerak.dari(.55,k=>{rotor.rotation.z=campur(a,t,k);u.uNyala.value=q*(1-k);tegak()},{ease:'halus',atas:rotor})
    }
    /** Lepas remnya dan lihat. Kembalikan lamanya sampai akibatnya terlihat. */
    S.putar=(e,isi)=>{
      const a=rotor.rotation.z%TAU;laju=0;S.cahaya(isi,0);M.bunyi?.('mesin',{kuat:.6})
      if(e.terus){gerak.dari(1.6,k=>{laju=2*k;u.uNyala.value=k},{ease:'halus',atas:rotor});M.bunyi?.('nyala',{bahan:'kaca',kuat:.7,tunda:.8});return 1.9}
      if(e.rata){gerak.dari(2,(k,t)=>{rotor.rotation.z=campur(a,-TAU,k);u.uNyala.value=min(1,t*3);tegak()},{ease:'halus',atas:rotor});return 2.1}
      let x=0,y=0;isi.forEach((m,i)=>{const s=-sudut(i,isi.length);x+=m*sin(s);y+=m*cos(s)})
      let t=atan2(x,y)-PI;if(t>a-PI)t-=TAU
      M.bunyi?.('letak',{bahan:'logam',kuat:.8,tunda:1.1});gerak.dari(2.2,(k,w)=>{rotor.rotation.z=campur(a,t,k);u.uNyala.value=min(1,w*4)*(1-.45*w);tegak()},{ease:'lenting',atas:rotor});return 2.3
    }
    S.sisa=papanAngka(M,'0\nprisma',{di:K(-3.2,1.98,1.45),ry,l:.96,t:.7,tinggi:.24});S.sisa.g.visible=false
    S.hiasi([]);S.susun(6,true);return S
  }
  const S1=stasiun(0,-1.6,0),S2=stasiun(12.6,-2.6,-38),sasaran=papanAngka(M,'9',{di:S2.K(0,HY+garis(9),-.36),ry:S2.ry,l:.4,t:.34,tinggi:.27})
  adegan.add(deretTulisan(M,teks,letakTeks.map(l=>l.slice(0,5)),{tinggi:.18,warna:'#2a3550',terang:1}))
  buatSuluh(M,{di:S1.K(-2.2,4.4,5.6),warna:'#cfdcff',kuat:20,jarak:12,nyala:1});buatSuluh(M,{di:S2.K(-2.2,4.4,5.6),warna:'#cfdcff',kuat:20,jarak:12,nyala:1})
  for(const [x,z,s] of [[-5.4,1.6,1],[-6.1,.6,.8],[5.6,-5.4,1],[6.6,-5.9,.8]])p.krat(R,{x,z,ry:x*.3,s});p.tong(R,{x:-4.9,z:-3.2})
  R.jadi(adegan,{nama:'balai roda'});serbukBintang(M,{jumlah:130,luas:[-4,.4,-6,16,7,5],warna:['#ffd9a8','#a8ecff'],besar:.6,kuat:.7})

  function susun(v){
    const a=baca('bagi',v),b=baca('cincin',v)
    for(const [S,n] of [[S1,a.terbuka],[S2,b.terbuka]]){S.lurus();S.susun(n,true);S.hitung([]);S.sisa.g.visible=false;S.hiasi([]);S.hias.visible=false;S.cahaya([0],0);S.u.uTuntas.value=0}
    S2.u.uSasaran.value=b.cincin;sasaran.ganti(b.cincin);sasaran.g.position.set(...S2.K(0,HY+garis(b.cincin),-.36));aturBalai(0)
  }
  susun(0)

  const babakRoda=(S,banyak,lebih)=>{
    const {K,sudut:arah}=S,A=(x,y,z)=>({di:K(x,y,z),ry:arah}),gx=pendek()?-1.9:-1,lx=pendek()?-1.75:-1.15
    return {
      // Prisma di baki sengaja rapat: semuanya kembar, dan yang mengambilnya tombol bagi. Jadi baki dibingkai lewat titiknya saja.
      kamera:{putar:arah+5,angkat:15,wadah:[],titik:[K(-3.75,1.7,1.45),K(-R0-.2,HY,0),K(R0+.2,HY,0),K(0,HY+R0+.2,0),K(-2.1,0,5.2),K(2.3,0,5.2)],rebah:{putar:arah+12,angkat:12}},
      wadah:Object.fromEntries([['baki',{skala:.5,soket:false,slot:i=>[...K((i%14-6.5)*.345,1.41+(2-floor(i/14)%3)*.26,1.4+(floor(i/14)%3-1)*.36),arah]}],...Array.from({length:banyak},(_,i)=>['lengan'+(i+1),{skala:.5,soket:false,slot:k=>[...K(0,HY+garis(k+1)-.115,depan(k)),arah]}])]),
      alat:{genggam:A(gx,0,4.6),bagi:A(.95,0,4.6),kumpul:A(1.93,0,4.6),putar:A(1.5,.62,2.95),...lebih&&{lengan:A(lx,.62,2.95)}},
      pasang(P){
        S.hias.visible=false;S.sisa.g.visible=true;S.lurus();const segar=Array.from({length:banyak},(_,i)=>P.ikut('lengan'+(i+1),S.lengan[i].g))
        S.susun(P.soal.baca(P.s).terbuka,true);for(const f of segar)f()
        const g=angkaRoda(M,P,K(gx,.62,4.76),S.ry),l=lebih&&angkaRoda(M,P,K(lx,1.24,3.11),S.ry)
        return {tampil(r,{kejadian,awal,baca:b}){
          g.ganti(String(b.genggam));S.sisa.ganti(`${r.isi('baki').length}\nprisma`);l&&l.ganti(String(b.terbuka));if(awal||b.terbuka!==S.n)S.susun(b.terbuka,awal);S.hitung(b.isi)
          const e=kejadian.find(k=>k.jenis==='berputar'),isi=b.isi.slice(0,b.terbuka)
          if(e&&!awal)return S.putar(e,isi)
          if(!b.berputar)S.diam(awal)
          return 0
        },async beres(){M.bunyi?.('berhasil',{kuat:.6});M.percik(new Vector3(...K(0,HY,.6)),{jumlah:30,sebar:3,naik:1.6,warna:['#d6f3ff','#8ff0ff','#ffe2a8']});await gerak.jeda(.6)}}
      }
    }
  }
  const tuntas=(S,b)=>{const isi=b.isi.slice(0,b.terbuka);S.susun(b.terbuka,true);S.hitung(b.isi);S.hiasi(isi);S.hias.visible=true;S.cahaya(isi,1);S.jalan(1.5)}
  const orang=(S,x,z,h)=>[...S.K(x,0,z),S.sudut+h]
  return {
    rona:'nebula',pasca:{pajanan:1.16,mekar:.3,vinyet:.34},suasana:'orbit',lantai:'kaca',tanah:()=>9,teduh:{pusat:new Vector3(6,2,-1),jari:19},
    titik:{
      rotor:{di:[-.8,0,6.5],hadap:8,nama:'roda pemantul',lipatJauh:true,tera:[.6,0,6.7,-8],lipat:[-4.9,.7,3.4,16],kamera:{putar:8,angkat:11,dekat:7,titik:[[0,HY+2.4,0]],rebah:{putar:14,angkat:10}}},
      cermin:{di:S2.K(-.8,0,6.5),hadap:-32,nama:'roda besar',lipatJauh:true,tera:orang(S2,.6,6.7,-8),lipat:orang(S2,5,1.4,-14),kamera:{putar:-32,angkat:11,dekat:7,titik:[S2.K(0,HY+2.4,0)],rebah:{putar:-28,angkat:10}},
        tanda:{titik:[S2.K(-3.4,1.2,0),S2.K(3.4,HY+R0+.3,0)],putar:-34,angkat:8,rebah:{titik:[S2.K(-12,.1,0),S2.K(-4,HY+R0+1.7,0)]}}}
    },
    jalan:[['rotor','cermin',[[3.2,0,6.6],[6,0,4.2]]]],tata({varian}){susun(varian)},
    peran:{
      'E21/bagi':{get kila(){return rebah()?orang(S1,-4.3,2.6,30):orang(S1,2.72,2.1,-34)},get tera(){return rebah()?orang(S1,4.2,2.4,-30):false},lipat:[-5.6,1.4,-1.6,18]},
      'E21/bagi:tutup':{kila:[-.8,0,6.5,8],tera:[.6,0,6.7,-8],lipat:[-4.9,.7,3.4,16]},
      'E21/cincin':{get kila(){return rebah()?orang(S2,-4.3,2.6,30):orang(S2,2.72,2.1,-34)},get tera(){return rebah()?orang(S2,4.2,2.4,-30):false},lipat:orang(S2,5.8,-1.6,-20)},
      'E21/cincin:tutup':{kila:orang(S2,-.8,6.5,6),tera:orang(S2,.6,6.7,-8),lipat:orang(S2,5,1.4,-14)}
    },
    babak:{'E21/bagi':({varian})=>babakRoda(S1,baca('bagi',varian).lengan,false),'E21/cincin':()=>babakRoda(S2,9,true)},
    tuntas(k,{langsung,keadaan}){
      if(k==='E21/bagi')tuntas(S1,soal('bagi').baca(keadaan))
      if(k==='E21/cincin'){tuntas(S2,soal('cincin').baca(keadaan));S2.u.uTuntas.value=1;if(langsung)aturBalai(1)}
    },
    adegan:{
      'E21/buka:0':async()=>{S1.cahaya([0],0);M.bunyi?.('mesin',{kuat:.4});await gerak.jeda(.6)},
      'E21/cincin:beres':async()=>{M.kam.bingkai([S2.K(-6,.4,2),S2.K(6,HY+R0+1,-3)],{putar:-30,angkat:9,longgar:1.02,rebah:{putar:-24,angkat:8}});M.bunyi?.('nyala',{kuat:.8});aturBalai(1,.18);await gerak.jeda(1.7)}
    },
    sentuhan:[...lampuBalai.map(l=>({di:l.titik,jari:.8,saat(){l.denyut(2);M.bunyi?.('ketuk',{bahan:'kaca'})}})),{di:[-5.4,.4,1.6],jari:.5,bunyi:['ketuk',{bahan:'kayu'}],saat(){}}]
  }
}
