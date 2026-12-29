// Bazar di ujung jembatan saat langit membiru. Dua celah diukur, pita terakhir dibeli dengan koin, lalu cahayanya memanjat menara.
import {CatmullRomCurve3,Group,Mesh,PlaneGeometry,Vector3} from '../../mesin/tiga.mjs'
import {perakit,kotak,tabung,bola,cincin,tali} from '../../mesin/bentuk.mjs'
import * as p from '../../mesin/perabot.mjs'
import {rumput} from '../../mesin/hias.mjs'
import {buatSuluh} from '../../mesin/lampu.mjs'
import {angka} from '../e12.mjs'
import {SALJU,kerangka,bertiga,langitCincin,busurCincin,kejauhan,perakitBeku,bongkahan,kios,menaraPasar,gugusKristal,deretLampu,buatPita,pasangPeluncur,iringan,
  papanAngka,kumpulan,mulaiDi,rupaBazar} from '../dunia.mjs'

const {PI,abs,max,min,sin,cos}=Math,rad=PI/180
// C dua celah yang diukur, B celah terakhir di bazar, N alun-alun menara. YQ tinggi dermaga batu di kedua sisi celah.
const YB=.5,YQ=3,PC=14,C=kerangka(PC,-11,2.5),PB=-10,B=kerangka(PB,3.5,-2),MN=B(-.5,11.4),PN=44,N=kerangka(PN,MN[0],MN[2])
const TC=bertiga(C,PC,.2,-5,YB),TN=bertiga(N,PN,.2,-4.6,YB),v3=a=>new Vector3(a[0],a[1],a[2]),SISI=['kiri','kanan']
const KB=[...B(-3.5,-2.6,YB),PB+16],AB=[...B(3.5,-2.6,YB),PB-16],LB=[...B(6.6,-1.6,.47),PB+196]

export default function bangun(M,{selesai}){
  langitCincin(M,{zenit:'#0e1d52',tengah:'#3d5cb0',ufuk:'#f3a07c',bawah:'#3f5590',lebarUfuk:.2,nebula:['#8b7fe8','#4f9fe0'],bintang:1,awan:.4,
    matahari:{putar:212,angkat:13,warna:'#ffab82',kuat:2.6},cahayaLangit:1.5,pantulTanah:'#7f8fc4',
    kabut:{jauh:.006,rendah:.008,surut:.5,mulai:22,warna:'#6f7fbb',cahaya:'#ffb794'},planet:{putar:24,angkat:16,jari:31,condong:.3}})
  busurCincin(M,{putar:24,rebah:25,guling:-12,jari:[205,268],kuat:.85})
  M.aturAir({jenis:'es',y:0,pusat:[0,0],petak:56,dangkal:'#7fa3d8',dalam:'#1d3a78'})
  rupaBazar(M)
  const R=perakitBeku(M),kaki=(K,r,d)=>{const [x,,z]=K(r,d);return {x,z}},b=(bahan,g,r,d,y,o={})=>R.pasang(bahan,g,{...kaki(B,r,d),y,ry:PB*rad,...o})
  const tepi=[bongkahan(R,6,{...kaki(C,0,-7.6),y:YB,biji:4,dalam:2.2}),bongkahan(R,7,{...kaki(B,0,-6.4),y:YB,biji:9,dalam:2.4}),bongkahan(R,9,{...kaki(N,.4,-3.4),y:YB,biji:14,dalam:2.6})]
  const tanah=(x,z)=>max(0,...tepi.map(t=>t.di(x,z)))

  // Dua celah berdampingan. Hanya jalur di tengahnya yang bergeser menurut lebar celah -----------------------------------------
  const salju=(r,l,d,dl)=>R.pasang('pasir',kotak(l,.62,dl,{r:.1}),{...kaki(C,r,d),y:YB-.62,ry:PC*rad,warna:'#e6eef8',bahan:SALJU})
  salju(-4.45,3.8,2.9,7.4);salju(4.45,3.8,2.9,7.4);salju(0,9.8,-2.4,3.3)
  R.pasang('cat',kotak(5.4,.03,7.4,{r:0}),{...kaki(C,0,2.9),y:.004,ry:PC*rad,warna:'#13254f'})
  for(const [r,d,l,warna,isi,biji] of [[-4.6,4.4,2.7,['#e2553d','#f9ead0'],'kain',3],[4.7,4,2.7,['#2b9a9b','#f3f0e2'],'buah',6]])kios(R,{...kaki(C,r,d),y:YB,ry:PC*rad,l,d:1.9,t:2.2,tingkat:2,warna,isi,biji})
  for(const s of [-1,1])p.tiangLentera(R,{...kaki(C,s*3.5,-.4),y:YB,tinggi:2.5,ry:PC*rad+(s>0?0:PI)})

  // Celah terakhir: dua dermaga batu, tangga di kedua ujungnya -------------------------------------------------------------
  for(const s of [-1,1]){
    b('bata',kotak(2.2,YQ+.3,1.8,{r:.06}),s*2.9,0,-.3,{warna:'#a9a4c4'});b('batu',kotak(2.3,.16,1.95,{r:.04}),s*2.9,0,YQ-.13,{warna:'#cfd3e6'})
    b('kuningan',kotak(.07,.5,.09,{r:.02}),s*1.83,-.4,YQ+.02);p.lentera(R,{...kaki(B,s*3.7,.6),y:YQ+.03,s:.9})
  }
  b('kain',tali([[-1.8,0,0],[1.8,0,0]],{r:.022,sisi:6,ruas:3}),0,-.05,YQ-.03,{warna:'#ffe2a6'})
  p.tangga(R,{...kaki(B,-7.25,0),y:YB,ry:(PB-90)*rad,anak:10,lebar:1.5,tinggi:.25,dalam:.33,bahan:'batu'});p.tangga(R,{...kaki(B,3,4.2),y:YB,ry:(PB+180)*rad,anak:10,lebar:1.5,tinggi:.25,dalam:.33,bahan:'batu'})
  // Tabung koin dengan tiga batang, supaya koinnya kelihatan bertumpuk.
  b('kayuGelap',tabung(.42,.46,.12,{sisi:24}),2.4,-1.7,YB-.02);b('kuningan',cincin(.36,.03,{sisi:26,ruas:7}),2.4,-1.7,2.4)
  for(let i=0;i<4;i++){const a=(i+.5)*PI/2;b('kuningan',tabung(.022,.022,1.85,{sisi:6}),2.4+.36*cos(a),-1.7+.36*sin(a),YB+.06)}

  // Menara dan lapak-lapaknya ---------------------------------------------------------------------------------------------
  const puncak=menaraPasar(R,{x:MN[0],y:YB-.1,z:MN[2],ry:PN*rad,s:1.2}),lapak=[]
  for(const [r,d,putar,l,warna,isi,biji] of [[-6,-.6,20,3,['#e2553d','#f9ead0'],'gulung',2],[-5,3.4,10,2.7,['#f0a52e','#f9ead0'],'kain',5],[5.8,-1.4,-18,3,['#2b9a9b','#f3f0e2'],'buah',7],[5.2,2.6,-10,2.7,['#8d66cf','#f3f0e2'],'kain',11]])
    lapak.push(...[kios(R,{...kaki(N,r,d),y:YB,ry:(PN+putar)*rad,l,d:1.9,t:2.3,tingkat:3,warna,isi,nyala:false,biji})].flat())
  gugusKristal(R,{...kaki(C,-7.6,-3),y:0,jumlah:7,besar:1.8,sebar:1,biji:4});gugusKristal(R,{...kaki(B,-6.4,-6.6),y:.1,jumlah:5,besar:1.3,sebar:.7,biji:7})
  R.jadi(M.adegan,{nama:'bazar'})
  kejauhan(M,{selesai,putar:20,pusat:[0,-2],jauh:1.3,menara:false,biji:11})
  M.adegan.add(rumput(M,{jumlah:140,luas:[-18,-24,16,14],tinggi:()=>YB,boleh:(x,z)=>tepi.some(t=>t.di(x,z)>.4),warna:['#c9d6ee','#b3c3e2','#d6e0f2'],besar:.6}))
  buatSuluh(M,{di:C(0,-3.4,3.6),warna:'#ffcf96',jarak:13});buatSuluh(M,{di:B(0,-4.6,4.4),warna:'#ffcf96',jarak:14})

  // Yang bergerak ------------------------------------------------------------------------------------------------------------
  const kelompok=isi=>{const g=new Group(),r=perakit(M,{ao:false});isi(r);r.jadi(g,{diam:false});M.adegan.add(g);return g}
  const tengah=kelompok(r=>{r.pasang('pasir',kotak(.9,.62,7.4,{r:.1}),{y:YB-.62,warna:'#e6eef8',bahan:SALJU});p.lentera(r,{y:YB,z:-2.6,s:1})});tengah.rotation.y=PC*rad
  const rantai=kumpulan(M,kotak(1,.2,.36,{r:.03}),M.bahan('mainan',{warna:'#ffffff'}),20,{nama:'rantai balok'}),petak=kumpulan(M,kotak(.035,.3,.05,{r:0}),M.bahan('polos',{warna:'#ffe7b0'}),12,{bayang:false,nama:'tanda petak'})
  const jadi=kumpulan(M,kotak(1,1,.09,{r:0}),M.bahan('cat',{warna:'#3d8df2',pancar:'#1f6fff',terang:.8}),12,{nama:'pita terpasang'})
  const papanC=SISI.map(()=>papanAngka(M,'?',{di:[0,-20,0],ry:PC,l:1.45,t:.5,tinggi:.31})),papanH=papanAngka(M,'Rp0',{di:B(2.4,-1.7,2.8),ry:PB,l:1.02,t:.44,tinggi:.27})
  const garisHarga=kelompok(r=>r.pasang('cat',cincin(.43,.04,{sisi:28,ruas:7}),{warna:'#ff5a43',bahan:{pancar:'#ff3a20',terang:.5}}))
  const pendar=(l,warna,putar)=>{const m=new Mesh(new PlaneGeometry(l,l),M.pendar({warna,kuat:0,pola:'bulat'}));m.rotation.y=putar*rad;m.renderOrder=8;m.userData.tanpaPeta=true;m.visible=false;M.adegan.add(m);return n=>{m.visible=n>.01;m.material.uniforms.uKuat.value=n;return m}}
  const sinarSuar=pendar(2.6,'#8dffb0',PC),cahaya=pendar(1.7,'#8fd0ff',PB),sinarPuncak=pendar(9,'#ffd48a',PN)
  // Pita besar dari dermaga kanan yang membelit menara sampai puncak.
  const lilit=[B(1.9,0,YQ+.3),B(3.6,1.6,YQ+.7),B(3.4,5.6,YQ+1.3),...Array.from({length:9},(_,i)=>{const a=(PB+100-i*52)*rad,r=3.1-i*.2;return [MN[0]+r*sin(a),4.6+i*.62,MN[2]+r*cos(a)]}),[puncak.x,puncak.y,puncak.z]]
  const kurva=new CatmullRomCurve3(lilit.map(v3),false,'centripetal'),pita=buatPita(M,{lebar:.5,ruas:90,kibar:.02});pita.susun(lilit.map(v3))
  const lampuMenara=deretLampu(M,{jumlah:22,pendar:.6,kuat:.6}),mahkota=deretLampu(M,{jumlah:1,bentuk:bola(.5,{sisi:20}),pendar:3.4,kuat:1}),lampuLapak=deretLampu(M,{jumlah:max(1,min(30,lapak.length)),pendar:.6,kuat:.6})
  for(let i=0;i<22;i++){const q=kurva.getPointAt(.34+i*.029);lampuMenara.letak(i,q.x,q.y-.36,q.z)}
  mahkota.letak(0,puncak.x,puncak.y+.3,puncak.z);lapak.slice(0,30).forEach((q,i)=>lampuLapak.letak(i,q.x,q.y,q.z))
  const roda=kelompok(r=>p.rodaGigi(r,{r:.3,gigi:12,tebal:.09,bahan:'kuninganTempa'}))

  let data=angka[0],ukuranKini=[0,0]
  const lebar=()=>min(...data.celah),pt=()=>3.6/lebar()
  /** Tepi kiri dan kanan kedua celah pada sumbu mendatar tempat mengukur. */
  const celah=()=>{const [a,c]=data.celah,u=4.2/(a+c),x=-2.55+a*u;return {u,kiri:[-2.55,x],kanan:[x+.9,2.55],tengah:x+.45}}
  const tgh=q=>(q[0]+q[1])/2
  function bentang(i,l,langsung){
    const g=celah(),[x0]=g[SISI[i]]
    if(ukuranKini[i]===(l.ukuran||0)&&!langsung)return 0
    ukuranKini[i]=l.ukuran||0;papanC[i].ganti(l.ukuran?`${l.banyak} ${l.ukuran>1?'besar':'kecil'}`:'?')
    for(let j=0;j<10;j++){
      const k=i*10+j,s=(l.ukuran||1)*g.u,di=C(x0+(j+.5)*s,-.3,YB-.06),o={ry:PC,sx:s-.035,warna:l.ukuran>1?'#f08a2c':'#3d8df2'}
      if(j>=l.banyak)rantai.sembunyi(k)
      else if(langsung)rantai.taruh(k,di,o)
      else{rantai.sembunyi(k);M.gerak.dari(.22,f=>rantai.taruh(k,[di[0],di[1]+.5*(1-f),di[2]],{...o,sy:max(.01,f)}),{ease:'pantul',tunda:.3+j*.1,atas:rantai.m,saat:'balok'+k});M.bunyi?.('ketuk',{bahan:'kayu',nada:j,kuat:.5,tunda:.35+j*.1})}
    }
    return l.banyak?.6+l.banyak*.1:0
  }
  const pasangPita=ya=>{const n=lebar(),l=pt();for(let i=0;i<12;i++)ya&&i<n?jadi.taruh(i,B(-1.8+(i+.5)*l,-.05,YQ),{ry:PB,sx:l-.03,sy:.62*l+.06}):jadi.sembunyi(i)}
  const terang=(ya,langsung=true)=>{for(let i=0;i<22;i++)lampuMenara.atur(i,ya?1:0,{langsung});mahkota.atur(0,ya?1:0,{langsung});pita.nyala(ya?1:0);sinarPuncak(ya?.9:0)}
  const meriah=ya=>{for(let i=0;i<30&&i<lapak.length;i++)lampuLapak.atur(i,ya?1:0,{langsung:true})}
  sinarPuncak(0).position.set(puncak.x,puncak.y+.4,puncak.z)

  return {
    rona:{angkat:[-.004,0,.026],tengah:[1,1,1.03],terang:[1.07,1,.92],jenuh:1.16,kontras:1.08},pasca:{pajanan:1.14},suasana:'cincin',lantai:'es',
    tanah,teduh:{pusat:new Vector3(0,1.5,-2),jari:20},
    titik:{
      celah:{di:C(-3.35,-2.3,YB),hadap:PC+16,nama:'dua celah',tera:[...C(3.4,-2.2,YB),PC-16],lipat:[...C(-6.6,-4.6,YB+.47),PC-16],lipatJauh:true,kamera:{putar:PC,angkat:12,rebah:{angkat:10}}},
      bazar:{di:KB.slice(0,3),hadap:KB[3],nama:'bazar',tera:AB,lipat:LB,lipatJauh:true,kamera:{putar:PB,angkat:11,rebah:{angkat:9}}},
      menara:{di:TN.kila.slice(0,3),hadap:TN.kila[3],nama:'menara bazar',tera:TN.tera,lipat:TN.lipat,lipatJauh:true,kamera:{putar:PN,angkat:10,rebah:{angkat:8}},
        tanda:{titik:[B(-2.5,-.4,YQ),B(2.5,-.4,YQ),B(-2.5,.6,YQ+.7),B(2.5,.6,YQ+.7)],putar:PB+168,angkat:33}}
    },
    jalan:[['celah','bazar',[C(4,-5.6,YB)]],['bazar','menara',[B(-7.2,-.2,YB),B(-3,0,YQ),B(3,0,YQ),B(3,4.4,YB)]]],
    peran:{'E12/buka':TC,'E12/tutup':TN},
    siap({tokoh}){pasangPeluncur(M,tokoh.lipat)},
    tata({varian=0,langkah=0}){
      data=angka[((varian%3)+3)%3]
      const g=celah(),n=lebar(),l=pt()
      tengah.position.set(...C(g.tengah,2.9,0))
      SISI.forEach((w,i)=>{papanC[i].g.position.set(...C(tgh(g[w]),.75,YB+1.05));bentang(i,langkah>1?{ukuran:1,banyak:data.celah[i]}:{banyak:0},true)})
      for(let i=0;i<12;i++)i<=n?petak.taruh(i,B(-1.8+i*l,-.12,YQ-.12),{ry:PB}):petak.sembunyi(i)
      const w=data.celah[0]<data.celah[1]?'kiri':'kanan',s=sinarSuar(langkah>1?.8:0);s.position.set(...C(tgh(g[w])+.45,-1.1,YB+.42))
      pasangPita(langkah>3);terang(langkah>3);meriah(langkah>5);papanH.ganti('Rp0');garisHarga.position.set(...B(2.4,-1.7,YB+.1));roda.visible=false;cahaya(0)
    },
    babak:{
      'E12/ukur':()=>{
        const g=celah()
        return {
          kamera:{putar:PC,angkat:26,titik:[C(-2.9,-3.1,.5),C(2.9,-3.1,.5),C(-2.9,.7,1.95),C(2.9,.7,1.95)],rebah:{angkat:23}},
          wadah:{
            troli:{slot:Array.from({length:5},(_,i)=>[...C((i-2)*1.02,-3.1,YB+.16),PC]),soket:false},
            ...Object.fromEntries(SISI.flatMap(w=>[['celah-'+w,{slot:[[...C(tgh(g[w])-.45,-1.2,YB),PC]]}],['tepi-'+w,{slot:[[...C(tgh(g[w])+.45,-1.2,YB),PC]]}]]))
          },
          pasang(P){
            P.rakit(r=>{const o={...kaki(C,0,-3.1),ry:PC*rad};r.pasang('kayu',kotak(5.4,.1,.72,{r:.03}),{...o,y:YB+.05});for(const s of [-1,1])r.pasang('kuninganTempa',tabung(.15,.15,.08,{sisi:16}).rotateX(PI/2),{...kaki(C,s*2.2,-3.52),ry:PC*rad,y:YB+.14})})
            sinarSuar(0)
            return {tampil(r,{awal,baca}){return max(...SISI.map((w,i)=>bentang(i,baca[w],awal)))}}
          }
        }
      },
      'E12/belanja':({def})=>{
        const l=pt(),sk=l/.5,ids=Object.keys(def.benda).filter(id=>id.startsWith('pita')),n=id=>def.benda[id].panjang,di={},baris=[[]]
        let isi=0
        for(const id of ids){const q=n(id)*.4;if(isi&&isi+q>4.3){baris.push([]);isi=0}baris.at(-1).push(id);isi+=q+.24}
        baris.forEach((q,j)=>{let x=-2.6;for(const id of q){di[id]=[x+n(id)*.2,baris.length>2?2.2-j*.62:1.98-j*.66-(3-baris.length)*.42];x+=n(id)*.4+.24}})
        const koin=Array.from({length:def.wadah.kantong.muat},(_,i)=>[...B((i%4-1.5)*.7-.25,-3.7-Math.floor(i/4)*1.5,YB+.5-Math.floor(i/4)*.28),PB,60])
        return {
          tinggal:true,
          kamera:{putar:PB,angkat:13,titik:[B(-2.65,-1.6,.6),B(2.85,-1.6,.6),B(-2.5,0,YQ+.85),B(2.5,0,YQ+.85),B(-1.9,-5.5,.5),B(1.3,-5.5,.5)],rebah:{angkat:11}},
          wadah:{
            kios:{slot:(i,r,id)=>[...B(di[id||ids[min(i,ids.length-1)]][0],-1.6,di[id||ids[min(i,ids.length-1)]][1]),PB],soket:false,skala:.8},
            celah:{slot:(i,r,id)=>[...B(-1.8+((r?.isi?mulaiDi(r,'celah',id):i)+(id?n(id):1)/2)*l,-.08,YQ-.32*sk),PB],soket:false,skala:sk},
            kantong:{slot:koin,soket:false,skala:1.15},tabung:{slot:Array.from({length:def.wadah.tabung.muat},(_,i)=>[...B(2.4,-1.7,YB+.12+i*.2),PB]),soket:false,skala:1.1}
          },
          alat:{sambung:{di:B(-2.5,-4,YB),ry:PB,skala:1.15}},
          pasang(P){
            pasangPita(false)
            P.rakit(r=>{
              const o={ry:PB*rad},tr=di[baris[0][0]][1]+.72-YB
              r.pasang('kayu',kotak(4.7,tr,.08,{r:.03}),{...kaki(B,-.45,-1.36),y:YB,warna:'#8a5d39',...o});baris.forEach((q,j)=>r.pasang('kayu',kotak(4.6,.05,.36,{r:.015}),{...kaki(B,-.45,-1.56),y:di[q[0]][1]-.06,warna:'#d3a067',...o}))
              r.pasang('cat',kotak(4.9,.12,.5,{r:.03}),{...kaki(B,-.45,-1.5),y:YB+tr-.02,warna:'#e2553d',...o})
              for(const j of [0,1]){r.pasang('kayu',kotak(3.1,.66,.07,{r:.03}),{...kaki(B,-.25,-3.79-j*1.5),y:YB+.21-j*.28,rx:-.5,warna:'#7a4f86',...o});r.pasang('kayuGelap',kotak(3.1,.26-j*.2,.5,{r:.02}),{...kaki(B,-.25,-3.72-j*1.5),y:YB-.05,...o})}
            })
            for(const id of ids){
              const g=P.benda(id),q=def.benda[id]
              for(const [teks,tinggi,maks,y,z,warna] of [[q.label,.27,q.panjang*.5-.12,.5,.055,'#ffffff'],[q.tanda,.24,.84,.15,.035,'#23303f']]){const t=M.angka.tulisan(teks,{tinggi,maks,warna});t.position.set(0,y,z);g.add(t)}
            }
            let harga=0
            return {tampil(r,{awal,baca,kejadian=[]}){
              papanH.ganti('Rp'+baca.tagihan);papanH.h.aturWarna(baca.bayar>baca.tagihan?'#c8321f':baca.lunas?'#1d7a3a':'#23303f')
              const a=harga,b=harga=baca.tagihan/100,taruh=n=>garisHarga.position.set(...B(2.4,-1.7,YB+.14+n*.2))
              if(awal){taruh(b);return}
              M.gerak.dari(.4,k=>taruh(a+(b-a)*k),{ease:'halus',atas:garisHarga,saat:'harga'})
              const alir=kejadian.find(k=>k.jenis==='alir')
              if(!alir)return .4
              // Cahaya berangkat dari dermaga kiri dan berhenti sejauh sambungannya benar-benar jadi.
              const x0=-2.3,x1=alir.sampai?-1.8+alir.sampai*l:-1.95
              M.bunyi?.('nyala');M.gerak.dari(.5+alir.sampai*.09,k=>cahaya(1.1).position.set(...B(x0+(x1-x0)*k,-.3,YQ+.35)),{ease:'halus',atas:cahaya,saat:'alir'})
                .then(ya=>ya&&!alir.menyala&&(M.bunyi?.('padam'),M.gerak.dari(.4,k=>cahaya(1.1*(1-k)),{atas:cahaya,saat:'alir'})))
              return .9+alir.sampai*.09
            }}
          }
        }
      }
    },
    tuntas(k,{langsung}){
      if(!langsung)return
      if(k==='E12/ukur'){SISI.forEach((w,i)=>bentang(i,{ukuran:1,banyak:data.celah[i]},true));sinarSuar(.8)}
      if(k==='E12/belanja'){pasangPita(true);terang(true)}
    },
    adegan:{
      async 'E12/ukur:beres'(){
        const g=celah(),w=data.celah[0]<data.celah[1]?'kiri':'kanan',x=tgh(g[w])
        M.kam.bingkai([C(x-2,-1.4,.5),C(x+2,-1.4,.5),C(x,1.2,2.2)],{putar:PC-8,angkat:20,longgar:1.05});M.bunyi?.('nyala')
        await M.gerak.dari(.9,k=>sinarSuar(1.3*k),{ease:'lenting',atas:sinarSuar});M.percik(v3(C(x+.45,-1.1,YB+.7)),{jumlah:16,sebar:1.4,naik:1.4});await M.gerak.jeda(.6)
      },
      async 'E12/belanja:beres'(){
        // Cahaya menyeberang, membelit menara, lalu menyalakan puncaknya.
        M.kam.bingkai([B(-2.6,0,YQ-.6),B(4.4,2,YQ+.6),[puncak.x,puncak.y+1,puncak.z]],{putar:PB-4,angkat:5,longgar:1.03})
        const m=cahaya(1.4);M.bunyi?.('mesin')
        await M.gerak.dari(2.8,k=>{kurva.getPointAt(k,m.position);pita.nyala(k);for(let i=0;i<22;i++)if(k>.34+i*.029)lampuMenara.atur(i,1)},{ease:'halus',atas:cahaya,saat:'alir'})
        cahaya(0);mahkota.atur(0,1);M.bunyi?.('penuh');M.percik(new Vector3(puncak.x,puncak.y+.6,puncak.z),{jumlah:24,sebar:3,naik:1.8})
        await M.gerak.dari(.8,k=>sinarPuncak(.9*k),{ease:'keluar',atas:sinarPuncak});await M.gerak.jeda(.5)
      },
      async 'E12/tutup:0'(){
        M.kam.bingkai([N(-5.4,-2,.6),N(5.4,-2,.6),[puncak.x,puncak.y+.8,puncak.z]],{putar:PN,angkat:7,longgar:1.02})
        const n=min(30,lapak.length);for(let i=0;i<n;i++){lampuLapak.atur(i,1);if(i%2)M.bunyi?.('ketuk',{bahan:'kaca',nada:i/3,kuat:.35});await M.gerak.jeda(1.6/n)}
        await M.gerak.jeda(.4)
      },
      async 'E12/tutup:1'({cerita}){cerita.bingkaiCerita();await M.gerak.jeda(.2)},
      async 'E12/tutup:2'(){
        const [x,y,z]=TN.tera,a=v3(N(1.5,-7.6,YB+2)),c=new Vector3(x,y,z).add(v3(N(.75,-.5,0)).sub(v3(N(0,0,0)))).setY(YB+.42)
        roda.visible=true;roda.rotation.set(0,PN*rad,0);M.bunyi?.('letak',{bahan:'logam',tunda:.6})
        await M.gerak.dari(.9,k=>{roda.position.lerpVectors(a,c,k);roda.rotation.z=5*(1-k)},{ease:'pantul',atas:roda});M.percik(c,{jumlah:9,sebar:.7,naik:.9})
      }
    },
    perjalanan:{
      'E12>bazar':({tokoh})=>iringan(M,tokoh,{
        kila:[C(-1,-5.6,YB),C(5,-6.4,YB),B(-6.4,-6.4,YB),B(-4.4,-5,YB),KB],tera:[C(4.6,-4.6,YB),B(-5,-7.4,YB),B(1.6,-6.4,YB),AB],
        lipat:[C(-3,-9.6,YB+.4),C(5,-10.6,.6),B(-4,-10.4,YB+.4),B(4,-9.6,YB+.4),LB]
      },{detik:5.6,dari:PC,ke:PB,angkat:18,jarak:9.5}),
      async 'E12>menara'({tokoh}){
        await iringan(M,tokoh,{
          kila:[B(-7.6,-1.4,YB),B(-6.9,0,YB+.3),B(-3.9,0,YQ+.02),B(-1.6,0,YQ+.4*pt()),B(1.6,0,YQ+.4*pt()),B(2.9,.3,YQ+.02),B(3,3.9,YB+.2),B(3.6,5.6,YB),TN.kila],
          tera:[B(-6,-3.4,YB),B(-6.7,0,YB+.4),B(-3.9,0,YQ+.02),B(1.6,0,YQ+.4*pt()),B(2.9,.3,YQ+.02),B(3,3.9,YB+.2),B(4.4,5.4,YB),TN.tera],
          lipat:[B(8.4,2,.47),B(9.6,6,.6),TN.lipat]
        },{detik:7,dari:PB,ke:PN,angkat:16,jarak:9.5})
      }
    },
    sentuhan:[{di:[puncak.x,puncak.y,puncak.z],jari:1.3,bunyi:['ketuk',{bahan:'kaca',nada:6}],saat(){M.percik(new Vector3(puncak.x,puncak.y,puncak.z),{jumlah:8,sebar:1.6,naik:1})}}],
    uji:{bentang,terang}
  }
}
