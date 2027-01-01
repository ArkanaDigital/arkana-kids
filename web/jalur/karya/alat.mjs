// Bentuk dan diagram yang dipakai bersama oleh beberapa game Ruang & Bentuk.
import {bola,bubut,kotak,pahat,tabung} from '../../petualangan/mesin/bentuk.mjs'

const {PI,abs,hypot,max,min,round,sin}=Math
/** Papan tulis sedikit menyala, supaya putihnya tidak ikut biru karena pantulan langit. */
export const putih={warna:'#fff6e4',bahan:{pancar:'#ffeecb',terang:.3}}
export const warnaNama={merah:'#e2553d',biru:'#3f83cf',hijau:'#58ab62',kuning:'#f3b83a',ungu:'#8d66cf',jingga:'#ef8b3b',putih:'#f7f1e4'}
export const warnaBangun={bola:'#e2553d',kubus:'#3f83cf',tabung:'#58ab62',balok:'#f3b83a',kerucut:'#ef8b3b'}
/** Bangun ruang kecil untuk dijajarkan. Semuanya berdiri di y=0 dan muat dalam kotak 0,54. */
export const buatBangun=(r,n,w=warnaBangun[n],bahan='mainan',o={})=>{
  const p=g=>r.pasang(bahan,g,{warna:w,...o})
  if(n==='bola')p(bola(.26,{sisi:28}))
  if(n==='kubus')p(kotak(.46,.46,.46,{r:.045,ruas:2}))
  if(n==='balok')p(kotak(.74,.34,.42,{r:.04,ruas:2}))
  if(n==='tabung')p(tabung(.23,.23,.52,{sisi:32,r:.03}))
  if(n==='kerucut')p(bubut([[0,0],[.25,0],[.265,.02],[.262,.04],[.02,.52],[0,.53]],{sisi:32}))
}
/** Bangun ruang seukuran bagian gedung, sama dengan letak di karya-soal-ruang.mjs. */
export const ukuranGedung={tabung:[.56,.6],kubus:[.6,.6],balok:[1.5,.45],kerucut:[.66,.56],bola:[.52,.52]}
export const buatGedung=(r,n,w=warnaBangun[n],bahan='mainan',o={})=>{
  const p=g=>r.pasang(bahan,g,{warna:w,...o})
  if(n==='bola')p(bola(.26,{sisi:28}))
  if(n==='kubus')p(kotak(.6,.6,.6,{r:.05,ruas:2}))
  if(n==='balok')p(kotak(1.5,.45,.56,{r:.05,ruas:2}))
  if(n==='tabung')p(tabung(.28,.28,.6,{sisi:36,r:.03}))
  if(n==='kerucut')p(bubut([[0,0],[.31,0],[.33,.025],[.325,.05],[.02,.55],[0,.56]],{sisi:36}))
}
export const kelereng=(r,w,o)=>r.pasang('mainan',bola(.13,{sisi:22}),{warna:w,bahan:{kasar:.18},...o})

/**
 * Papan diagram batang yang berdiri menghadap kamera. kolom [{nama,warna}], maks dan skala menentukan garis dan angkanya.
 */
export function diagramBatang(P,{kolom,maks,skala,langkah=skala,lebar=3,tinggi=2,z=-.8,balok=false,tetap=true}){
  const {D,M}=P,n=kolom.length,L=lebar/n,X=i=>-lebar/2+L*(i+.5),y0=.2,Y=v=>y0+tinggi*v/maks,nilai=kolom.map(()=>0)
  P.rakit(r=>{
    r.pasang('mainan',kotak(lebar+.6,tinggi+.46,.1,{r:.05,ruas:2}),{x:-.1,z:-.1,...putih}).pasang('kayu',kotak(lebar+.66,.16,.42,{r:.04}),{x:-.1,z:.02})
    for(let v=0;v<=maks;v+=skala)r.pasang('mainan',kotak(lebar+.02,v?.012:.03,.012,{r:0}),{y:Y(v)-.006,z:-.045,warna:v?'#b9cdc8':'#2f4152'})
  },{z},{tetap})
  for(let v=0;v<=maks;v+=skala)P.tulis(v,[-lebar/2-.17,Y(v),z-.03],{tetap,tinggi:min(.2,tinggi*skala/maks*.85),warna:'#2f4152'})
  const batang=kolom.map((k,i)=>{
    const g=P.rakit(r=>r.pasang('mainan',kotak(L*.56,1,.24,{r:.02,ruas:1}),{warna:k.warna}),{x:X(i),y:y0,z:z+.1},{tetap})
    const t=P.rakit(r=>r.pasang('mainan',kotak(L*.64,.13,.32,{r:.05,ruas:2}),{warna:k.warna}).pasang('mainan',kotak(L*.3,.03,.02,{r:.01}),{y:.05,z:.16,warna:'#fffaf0'}),{x:X(i),y:y0,z:z+.1},{tetap})
    return {g,t,i,...k}
  })
  const atur=(i,v)=>{nilai[i]=v;batang[i].g.scale.y=max(.001,tinggi*v/maks);batang[i].t.position.y=Y(v)-.06}
  // Garis petak hanya sampai setinggi batangnya.
  const potong=balok?batang.map(b=>Array.from({length:maks-1},(_,v)=>P.rakit(r=>r.pasang('mainan',kotak(L*.57,.016,.25,{r:0}),{warna:'#fff6e4'}),{x:b.g.position.x,y:Y(v+1)-.008,z:z+.1},{tetap}))):[]
  const ubah=(i,v)=>{atur(i,v);potong[i]?.forEach((g,k)=>{g.visible=k+1<v-.01})}
  kolom.forEach((_,i)=>ubah(i,0))
  return {batang,X,Y,nilai,atur:ubah,isi:kendaliNilai(P,{n,X,Y,y0,tinggi,maks,langkah,lebar,z:z+.3,nilai,ubah})}
}
/**
 * Nilai yang ditarik naik turun di papan tegak (batang atau titik grafik). Mengembalikan isi(tujuan,{salah}).
 * Nilai dihitung dari titik jari di bidang papan, jadi sama saja ditarik atau diketuk, dan dari mana pun mulainya.
 */
export function kendaliNilai(P,{n,X,Y,y0,tinggi,maks,langkah,lebar,z,nilai,ubah}){
  const {D,M}=P,L=lebar/n,bulat=v=>max(0,min(maks,round(v/langkah)*langkah)),di=(i,v)=>new P.Vector3(X(i),Y(v),z)
  return (tujuan,{salah}={})=>P.giliran(beres=>{
    const sudah=tujuan.map(()=>false),coba=tujuan.map(()=>0)
    const periksa=i=>{
      if(i<0||sudah[i])return
      if(abs(nilai[i]-tujuan[i])<.001){
        sudah[i]=true;P.sound.play('right');M.percik(di(i,nilai[i]),{jumlah:10,sebar:1,naik:1.6})
        if(sudah.every(Boolean))P.jeda(500).then(()=>!P.mati&&beres())
      }else if(nilai[i]>0){coba[i]++;P.keliru(coba[i]%2?salah:null)}
    }
    const baca=e=>{const s=D.bidik(e),t=(z-s.origin.z)/s.direction.z;return {x:s.origin.x+s.direction.x*t,y:s.origin.y+s.direction.y*t}}
    let i=-1
    D.usap={
      mulai(e){const p=baca(e);i=Math.floor((p.x+lebar/2)/L);if(p.y<-.3||p.y>Y(maks)+.5||i<0||i>=n||sudah[i]){i=-1;return false}P.sound.play('take');ubah(i,bulat((p.y-y0)/tinggi*maks));return true},
      gerak(e){const v=bulat((baca(e).y-y0)/tinggi*maks);if(v!==nilai[i]){ubah(i,v);P.bunyi.main('klik',{kuat:.15,laju:1+v/maks})}},
      lepas(){periksa(i);i=-1}}
    P.sisa(()=>{D.usap=null})
    const cari=v=>{const i=sudah.indexOf(false);return i<0?null:{dari:di(i,nilai[i]),ke:di(i,v(tujuan[i]))}}
    return {langkah:()=>cari(v=>v),keliru:()=>cari(v=>v+langkah<=maks?v+langkah:v-langkah)}
  })
}
/** Loncatan kecil untuk benda yang disentuh. */
export const loncat=(P,g,t=.18)=>{const y=g.userData.y0??=g.position.y;return P.M.gerak.dari(.4,(_,k)=>{g.position.y=y+t*sin(k*PI)},{atas:g})}
/** Juring pipih di bidang tegak (menghadap kamera), dari sudut a sepanjang d derajat, berpusat di (0,0). */
export const juring=(R,a,d,tebal=.03,r0=0)=>{
  const n=max(2,Math.ceil(abs(d)/5)),t=Array.from({length:n+1},(_,i)=>(a+d*i/n)*PI/180)
  return pahat([...t.map(x=>[R*Math.cos(x),R*sin(x)]),...(r0?t.reverse().map(x=>[r0*Math.cos(x),r0*sin(x)]):[[0,0]])],tebal,{r:0})
}
/** Petak koordinat mendatar. (x,y) anak menjadi titik dunia lewat di(x,y). */
export function petaKoordinat(P,{n=5,u=.3,z=0,y=.07}={}){
  const L=u*n*2+.3,di=(a,b,t=.02)=>[a*u,y+t,z-b*u]
  P.rakit(r=>{
    r.pasang('kayu',kotak(L+.22,.06,L+.22,{r:.03})).pasang('mainan',kotak(L,.03,L,{r:.01}),{y:.045,warna:'#bfe3ee'})
    for(let i=-n;i<=n;i++){const w=i?.012:.034,c=i?'#ffffff':'#1e4f6b';r.pasang('mainan',kotak(L-.06,.006,w,{r:0}),{y:y,z:i*u,warna:c}).pasang('mainan',kotak(w,.006,L-.06,{r:0}),{x:i*u,y:y+(i?0:.001),warna:c})}
  },{z},{tetap:true})
  for(let i=-n;i<=n;i++)if(i){P.tulis(String(i).replace('-','−'),di(i,-.42,.012),{tetap:true,rx:-PI/2,tinggi:u*.52,warna:'#1e4f6b'});P.tulis(String(i).replace('-','−'),di(-.42,i,.012),{tetap:true,rx:-PI/2,tinggi:u*.52,warna:'#1e4f6b'})}
  const titik=[];for(let a=-n;a<=n;a++)for(let b=-n;b<=n;b++)titik.push({x:a,y:b,di:di(a,b)})
  return {di,titik,u,L,z}
}
export const tulisTitik=([x,y])=>`(${x}, ${y})`.replaceAll('-','−')
/**
 * Pegangan yang ditarik di sepanjang garis: tali, otot, ujung penggaris. pegangan [{dari,ke,k,ubah(k)}], k berjalan dari 0 sampai 1.
 * lepas(p,k) mengembalikan true bila selesai, atau kode kalimat. tujuan() dan keliru() mengembalikan [pegangan,k] untuk contoh jari.
 */
export function tarikan(P,{pegangan,lepas,tujuan,keliru,langkah=0,jangkau=95,bunyi='klik'}){
  const {D}=P,V=p=>new P.Vector3(...p),di=(p,k)=>V(p.dari).lerp(V(p.ke),k),bulat=k=>langkah?round(k*langkah)/langkah:k
  return P.giliran(beres=>{
    let p=null,kunci=false,asal=0
    const baca=(p,e)=>{
      const [a,b]=D.diLayar(V(p.dari)),[c,d]=D.diLayar(V(p.ke)),k=max(0,min(1,((e.clientX-a)*(c-a)+(e.clientY-b)*(d-b))/((c-a)**2+(d-b)**2||1)))
      return {k:bulat(k),jauh:hypot(a+(c-a)*k-e.clientX,b+(d-b)*k-e.clientY)}
    }
    const atur=e=>{const {k}=baca(p,e);if(k===p.k)return;if(langkah||round(k*8)!==round(p.k*8))P.bunyi.main(bunyi,{kuat:.15,laju:1+k*.5});p.k=k;p.ubah(k)}
    D.usap={
      mulai(e){
        if(kunci)return false
        const q=pegangan.map(p=>({p,...baca(p,e)})).sort((a,b)=>a.jauh-b.jauh)[0]
        if(q.jauh>jangkau)return false
        p=q.p;asal=p.k;P.sound.play('take');atur(e);return true
      },
      gerak(e){atur(e)},
      lepas(){
        const q=p,k=q.k;p=null
        const h=lepas(q,k)
        if(h===true){kunci=true;P.jeda(150).then(()=>!P.mati&&beres(q))}
        else if(h&&k!==asal)P.keliru(h)
      }}
    P.sisa(()=>{D.usap=null})
    const contoh=f=>()=>{if(kunci||!f)return null;const [p,k]=f();return {dari:di(p,p.k),ke:di(p,k)}}
    return {langkah:contoh(tujuan),keliru:contoh(keliru)}
  })
}
/** Tokoh berdiri di kiri dan kanan panggung, atau disembunyikan selama satu babak saat layarnya sempit. */
export const tokohDi=(P,x,z,sembunyi=false)=>{
  const {D}=P
  D.tokoh.kila.akar.position.set(-x,0,z);D.tokoh.tera.akar.position.set(x,0,z)
  D.tokoh.kila.akar.visible=D.tokoh.tera.akar.visible=!sembunyi
  if(sembunyi)P.sisaBabak(()=>{D.tokoh.kila.akar.visible=D.tokoh.tera.akar.visible=true})
}
/** Papan nama kecil yang miring ke arah kamera, supaya tulisannya terbaca di atas rumput. Mengembalikan {g,ganti(teks)}. */
export function papanNama(P,teks,[x,y,z],{tinggi=.16,rx=-.75,tetap=false,lebar,warna='#fff6e4',tinta='#12344a',induk}={}){
  const t=P.M.angka.tulisan(teks,{tinggi,warna:tinta}),l=lebar||t.scale.x+.02
  const g=P.rakit(r=>r.pasang('mainan',kotak(l,t.scale.y+.02,.045,{r:.035,ruas:2}).translate(0,-(t.scale.y+.02)/2,0),{warna}),{x,y:y+t.scale.y/2,z,rx},{tetap,induk})
  t.position.set(0,0,.026);g.add(t)
  return {g,ganti:n=>t.ganti(n)}
}
/** Papan gelap tegak untuk gambar yang menyala. */
export const papanGelap=(P,l,t,z,{y=0,tetap=true}={})=>P.rakit(r=>r.pasang('mainan',kotak(l,t,.08,{r:.05,ruas:2}),{z:-.1,warna:'#21436b',bahan:{pancar:'#2a5a94',terang:.3}}).pasang('kuningan',kotak(l+.1,.09,.2,{r:.03}),{z:-.06,y:-.03}),{y,z},{tetap})
