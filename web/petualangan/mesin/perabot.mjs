// Perabot dunia: dermaga, rumah, lentera, pohon, pagar. Setiap fungsi menambah bagian ke sebuah perakit,
// jadi puluhan benda akhirnya menjadi beberapa mesh saja. Semua berdiri di atas y=0 setempat.
import {pengacak} from '../logika.mjs'
import {TAU,kotak,papan,tabung,bubut,bola,cincin,batu,pahat,bintang,lengkungan,kubah,tali,gerigi,lengkungProfil,rumpun} from './bentuk.mjs'

const {PI,sin,cos,hypot,atan2,round,max,abs}=Math

/**
 * Lentera kaca bergantung atau berdiri. Kembalikan titik dasar kacanya.
 * `nyala:null` mengosongkan kacanya supaya bisa diisi buatLampu(M,{di:titik,s}).
 */
export function lentera(R,{s=1,gantung=false,nyala=true,logam='kuningan',warna,...letak}={}){
  let titik
  R.di({...letak,s},r=>{
    const y=gantung?-1.02:0
    r.pasang(logam,bubut([[0,0],[.24,0],[.25,.04],[.2,.08],[.17,.14],[.15,.14]],{sisi:8}),{y,warna})
    r.pasang(logam,bubut([[.17,0],[.2,.0],[.2,.05],[.14,.13],[.06,.2],[.03,.24],[.03,.3],[0,.3]],{sisi:8}),{y:y+.56,warna})
    r.pasang(logam,cincin(.055,.014,{sisi:14,ruas:6}),{y:y+.92,rx:PI/2,z:.014,warna})
    for(let i=0;i<8;i++){const a=TAU*(i+.5)/8;r.pasang(logam,tabung(.012,.012,.46,{sisi:5,r:0}),{x:.165*cos(a),z:.165*sin(a),y:y+.12,warna})}
    if(nyala!==null)r.pasang(nyala?'lampu':'lampuMati',bubut(lengkungProfil([[.1,0],[.15,.1],[.15,.32],[.12,.43]],8),{sisi:10}),{y:y+.13,bahan:{tanpaBayang:true}})
    titik=r.titik(0,y+.13,0)
  })
  return titik
}

/** Tiang kayu dengan lengan melengkung dan lentera di ujungnya. */
export function tiangLentera(R,{tinggi=2.5,lengan=.55,...letak}={}){
  let titik
  const {nyala,s,...l}=letak
  R.di({...l,s},r=>{
    r.pasang('kayuTua',tabung(.085,.06,tinggi,{sisi:9}))
    r.pasang('batu',tabung(.2,.16,.18,{sisi:9}))
    r.pasang('besi',tali([[0,tinggi-.5,0],[lengan*.5,tinggi-.12,0],[lengan,tinggi+.06,0],[lengan+.02,tinggi-.02,0]],{r:.022,sisi:5,ruas:10}))
    r.pasang('kuningan',bola(.075,{sisi:10}),{y:tinggi-.02})
    titik=lentera(r,{x:lengan,y:tinggi+.03,gantung:true,s:.78,nyala})
  })
  return titik
}

/** Dermaga papan dari titik ke titik (x,z). Papannya melintang, bertiang, dan tidak seragam. */
export function dermaga(R,{dari,ke,y=1,lebar=1.8,dasar=-1.4,papanan=.3,tiang=2.2,bahan='kayuTua',warna,biji=1,rangka=true}={}){
  const [x0,z0]=dari,[x1,z1]=ke,p=hypot(x1-x0,z1-z0),n=max(1,round(p/papanan)),rng=pengacak(biji*41)
  R.di({x:x0,z:z0,ry:-atan2(z1-z0,x1-x0)},r=>{
    for(let i=0;i<n;i++)r.pasang(bahan,papan(lebar*rng.antara(.97,1.04),p/n-.035,.085,{biji:biji*100+i}),
      {x:(i+.5)*p/n,y:y-.085+rng.antara(-.008,.008),z:rng.antara(-.04,.04),ry:PI/2+rng.antara(-.012,.012),rz:rng.antara(-.006,.006),warna})
    if(!rangka)return
    for(const s of [-1,1])r.pasang(bahan,kotak(p,.16,.14,{r:.02}),{x:p/2,y:y-.25,z:s*lebar*.36})
    const t=max(2,round(p/tiang)+1)
    for(let i=0;i<t;i++)for(const s of [-1,1]){
      const x=.16+i*(p-.32)/(t-1)
      r.pasang(bahan,tabung(.12,.1,y-dasar+rng.antara(.1,.42),{sisi:9,r:.03}),{x,y:dasar,z:s*lebar*.5,rx:rng.antara(-.03,.03),rz:rng.antara(-.03,.03)})
      r.pasang('kain',cincin(.115,.022,{sisi:12,ruas:5}),{x,y:y+.02,z:s*lebar*.5,warna:'#c9ae7c'})
      r.pasang('kain',cincin(.113,.022,{sisi:12,ruas:5}),{x,y:y+.055,z:s*lebar*.5,warna:'#bfa06a'})
    }
  })
}

/** Pagar tiang pendek dengan tali yang kendur. titik: [[x,y,z],…] */
export function pagarTali(R,titik,{tinggi=.62,kendur=.14}={}){
  titik.forEach(([x,y,z],i)=>{
    R.pasang('kayuTua',tabung(.055,.045,tinggi,{sisi:7}),{x,y,z})
    R.pasang('kuningan',bola(.05,{sisi:8}),{x,y:y+tinggi-.02,z})
    const b=titik[i+1]
    if(b)R.pasang('kain',tali([[x,y+tinggi*.86,z],[b[0],b[1]+tinggi*.86,b[2]]],{r:.022,sisi:5,ruas:9,kendur}),{warna:'#cdb07a'})
  })
}

export function tong(R,{s=1,bahan='kayuTua',...letak}={}){
  R.di({...letak,s},r=>{
    r.pasang(bahan,bubut([[0,.03],[.23,.03],[.24,0],[.27,0],[.31,.2],[.325,.38],[.31,.56],[.27,.76],[.24,.76],[.23,.73],[0,.73]],{sisi:14}))
    for(const [y,j] of [[.12,.297],[.6,.303]])r.pasang('besi',tabung(j,j+(y<.3?.012:-.012),.07,{sisi:14,r:0}),{y})
  })
}

/** Peti kayu dengan rangka dan sudut logam. */
export function krat(R,{s=1,l=.8,t=.7,d=.7,bahan='kayu',tutup=true,...letak}={}){
  R.di({...letak,s},r=>{
    const n=4
    for(let i=0;i<n;i++)for(const k of [-1,1]){
      r.pasang(bahan,papan(l-.06,t/n-.02,.05,{biji:i*2+k+9}),{y:t*(i+.5)/n,z:k*(d/2-.03),rx:k*PI/2})
      r.pasang(bahan,papan(d-.06,t/n-.02,.05,{biji:i*2+k+31}),{y:t*(i+.5)/n,x:k*(l/2-.03),ry:PI/2,rx:k*PI/2,urut:'YXZ'})
    }
    for(const x of [-1,1])for(const z of [-1,1]){
      r.pasang(bahan,kotak(.09,t,.09,{r:.015}),{x:x*(l/2-.03),z:z*(d/2-.03)})
      for(const y of [0,t-.09])r.pasang('kuningan',kotak(.115,.1,.115,{r:.02}),{x:x*(l/2-.03),y,z:z*(d/2-.03)})
    }
    if(tutup)for(let i=0;i<3;i++)r.pasang(bahan,papan(l,d/3-.015,.05,{biji:i+77}),{y:t-.01,z:(i-1)*d/3})
  })
}

/** Jendela atau pintu berpuncak runcing dengan bingkai batu dan kisi. */
export function bukaan(R,{l=.7,t=1.2,jenis='pintu',tebal=.16,warna='#2f7f86',nyala=true,...letak}={}){
  R.di(letak,r=>{
    r.pasang('marmer',lengkungan(l,t,tebal,{bingkai:.11}),{z:tebal*.2})
    if(jenis==='pintu'){
      r.pasang('cat',lengkungan(l-.02,t,.07,{isi:true,r:.012}),{warna})
      for(const x of [-1,1])r.pasang('kuningan',bintang(l*.13,.03,{r:.008}),{x:x*l*.24,y:t*.5,z:.045})
      r.pasang('kayuGelap',kotak(.025,t*.86,.09,{r:.005}))
    }else{
      r.pasang(nyala?'lampu':'lampuMati',lengkungan(l-.02,t,.03,{isi:true,r:0}),{z:-.03,bahan:{terang:nyala?1.9:0,tanpaBayang:true}})
      for(const x of [-.25,0,.25])r.pasang('kayuGelap',kotak(.028,t*.98,.05,{r:0}),{x:x*l})
      for(const y of [.28,.56])r.pasang('kayuGelap',kotak(l,.028,.05,{r:0}),{y:y*t})
    }
  })
}

/**
 * Rumah balok. atap: 'kubah', 'pelana', 'datar'. Dindingnya batu atau kayu, dengan sabuk ubin bintang.
 */
export function rumah(R,{l=2.6,t=2.1,d=2.2,dinding='bata',warna,atap='kubah',warnaAtap,pintu=true,jendela=1,sabuk=true,cerobong=false,nyala=true,...letak}={}){
  R.di(letak,r=>{
    r.pasang('batu',kotak(l+.24,.22,d+.24,{r:.05}),{y:-.08})
    r.pasang(dinding,kotak(l,t,d,{r:.05}),{warna})
    if(sabuk)r.pasang('ubin',kotak(l+.05,.3,d+.05,{r:.02}),{y:t-.42,bahan:{skala:.6}})
    r.pasang('marmer',kotak(l+.2,.13,d+.2,{r:.04}),{y:t-.1})
    if(pintu)bukaan(r,{l:l*.27,t:t*.6,z:d/2+.01,x:jendela>1?0:-l*.18})
    if(jendela)for(const x of jendela>1?[-.31,.31]:[.24])bukaan(r,{jenis:'jendela',l:l*.17,t:t*.36,x:x*l,y:t*.27,z:d/2+.01,tebal:.12,nyala})
    for(const s of [-1,1])bukaan(r,{jenis:'jendela',l:d*.2,t:t*.38,x:s*(l/2+.01),y:t*.27,ry:s*PI/2,tebal:.12,nyala})
    if(atap==='kubah'){
      const j=Math.min(l,d)*.43
      r.pasang('marmer',tabung(j*1.06,j*1.02,.24,{sisi:24}),{y:t+.02})
      r.pasang('genteng',kubah(j,j*1.12,{gembung:.5,sisi:30}),{y:t+.24,warna:warnaAtap})
      r.pasang('kuningan',tabung(.02,.014,.42,{sisi:6}),{y:t+.24+j*1.1})
      r.pasang('kuningan',bola(.07,{sisi:10}),{y:t+.24+j*1.16})
      r.pasang('kuningan',bintang(.13,.035,{r:.01}),{y:t+.24+j*1.1+.5})
    }else if(atap==='pelana'){
      const h=l*.42
      r.pasang(dinding,pahat([[-l/2+.02,0],[l/2-.02,0],[0,h-.05]],d-.06,{r:.02}),{y:t,warna})
      const m=hypot(l/2+.24,h),a=atan2(h,l/2)
      for(const s of [-1,1])r.pasang('genteng',kotak(m,.1,d+.4,{r:.03,serat:'z'}),{x:s*(l/4+.05),y:t+h/2-.09,rz:-s*a,warna:warnaAtap})
      r.pasang('kayuGelap',kotak(.16,.13,d+.46,{r:.04,serat:'z'}),{y:t+h-.03})
    }
    if(cerobong){r.pasang('bata',kotak(.34,.95,.34,{r:.03}),{x:l*.27,y:t+.12,z:-d*.2});r.pasang('marmer',kotak(.44,.1,.44,{r:.03}),{x:l*.27,y:t+1.05,z:-d*.2})}
  })
}

/** Mercusuar batu putih. Kembalikan titik lampunya. */
export function mercusuar(R,{tinggi=5,r:j=.8,nyala=true,...letak}={}){
  let titik
  R.di(letak,r=>{
    r.pasang('batu',tabung(j*1.5,j*1.35,.4,{sisi:16}))
    r.pasang('bata',bubut([[j,.3],[j*.92,tinggi*.35],[j*.74,tinggi*.8],[j*.72,tinggi]],{sisi:28}))
    for(const y of [.3,.62])r.pasang('ubin',tabung(j*(1.02-y*.34),j*(1-y*.34),.42,{sisi:28,r:0}),{y:tinggi*y,bahan:{skala:.6}})
    bukaan(r,{l:j*.7,t:1.15,y:.36,z:j*.98})
    r.pasang('marmer',bubut([[j*.6,0],[j*.8,.12],[j*1.14,.24],[j*1.14,.34],[0,.34]],{sisi:28}),{y:tinggi-.12})
    for(let i=0;i<12;i++){const a=TAU*i/12;r.pasang('kuningan',tabung(.025,.025,.42,{sisi:5,r:0}),{x:j*1.05*cos(a),z:j*1.05*sin(a),y:tinggi+.2})}
    r.pasang('kuningan',cincin(j*1.05,.03,{sisi:30,ruas:6}),{y:tinggi+.6})
    for(let i=0;i<8;i++){const a=TAU*(i+.5)/8;r.pasang('kayuGelap',kotak(.06,1.05,.06,{r:.01}),{x:j*.6*cos(a),z:j*.6*sin(a),y:tinggi+.2,ry:-a})}
    r.pasang(nyala?'lampu':'lampuMati',bola(j*.27,{sisi:16}),{y:tinggi+.42,bahan:{tanpaBayang:true}})
    r.pasang('marmer',tabung(j*.78,j*.74,.12,{sisi:24}),{y:tinggi+1.22})
    r.pasang('genteng',kubah(j*.7,j*.95,{gembung:.45,sisi:28}),{y:tinggi+1.32})
    r.pasang('kuningan',tabung(.02,.014,.5,{sisi:6}),{y:tinggi+1.32+j*.92})
    r.pasang('kuningan',bintang(.14,.035,{r:.01}),{y:tinggi+1.9+j*.9})
    titik=r.titik(0,tinggi+.42+j*.27,0)
  })
  return titik
}

/** Kerucut tenda delapan sisi dengan bibir melebar. Tinggi sekitar 1.2. */
export const tendaKecil=()=>bubut([[.02,1.25],[.12,1.1],[.34,.62],[.6,.1],[.66,0],[.6,.02],[.32,.6]],{sisi:8})

export function gapura(R,{l=1.8,t=2.7,tebal=.55,...letak}={}){
  R.di(letak,r=>{
    r.pasang('bata',lengkungan(l,t,tebal,{bingkai:.42,r:.04}))
    r.pasang('marmer',lengkungan(l,t,tebal+.1,{bingkai:.1,r:.02}))
    r.pasang('ubin',kotak(l+.8,.34,tebal+.04,{r:.02}),{y:t+.52,bahan:{skala:.55}})
    r.pasang('marmer',kotak(l+1.05,.13,tebal+.22,{r:.04}),{y:t+.85})
  })
}

/** Pohon dari kayu dan daun. jenis: 'bundar', 'cemara', 'kurma'. */
export function pohon(R,{s=1,jenis='bundar',biji=1,warna,...letak}={}){
  const rng=pengacak(biji*53+1)
  R.di({...letak,s},r=>{
    if(jenis==='kurma'){
      const m=rng.antara(.2,.55),pt=[[0,0,0],[m*.2,.9,0],[m*.6,1.8,0],[m,2.6,0]]
      r.pasang('kayuTua',tali(pt,{r:.11,sisi:8,ruas:12}))
      for(let i=1;i<9;i++){const f=i/9;r.pasang('kayuTua',cincin(.115,.022,{sisi:9,ruas:4}),{x:m*f*f,y:2.55*f,rz:-m*f*.5})}
      for(let i=0;i<9;i++){
        const a=TAU*i/9+rng.antara(-.2,.2),p=rng.antara(1,1.35),n=7
        r.di({x:m,y:2.6,ry:a},q=>{
          q.pasang('daun',tali([[0,0,0],[p*.4,.28,0],[p*.8,.1,0],[p,-.32,0]],{r:.018,sisi:4,ruas:7}),{warna:'#6f7a34'})
          for(let j=1;j<=n;j++)for(const k of [-1,1]){
            const f=j/n,x=p*f,y=.28*sin(f*PI)*1.1-.32*f*f,b=.34*sin(f*PI*.8+.35)
            q.pasang('daun',pahat([[0,-.028],[b*.6,-.036],[b,0],[b*.6,.036],[0,.028]],.008,{r:0}),{x,y,ry:-k*1.05,rz:-.35,rx:PI/2,warna:rng.pilih(['#6d8f3b','#7fa143','#5d7f36'])})
          }
        })
      }
      for(let i=0;i<5;i++){const a=TAU*i/5;r.pasang('mainan',bola(.055,{sisi:8}),{x:m+.13*cos(a),y:2.38,z:.13*sin(a),warna:'#a5552d'})}
    }else if(jenis==='cemara'){
      r.pasang('kayuTua',tabung(.1,.05,2,{sisi:7}))
      for(let i=0;i<5;i++){
        const f=i/4,j=.78*(1-f*.72),n=9
        r.pasang('daun',bubut([[.03,.5*(1-f*.4)],[j*.5,.16],[j,-.04],[j*.92,-.07],[.05,.05]],{sisi:n}),{y:.5+f*1.45,ry:i*1.1,warna:warna||['#3f6b46','#4a7a4c','#55884f','#5f9455','#6da05c'][i]})
      }
    }else{
      const m=rng.antara(-.1,.1)
      r.pasang('kayuTua',tali([[0,0,0],[m,.45,.03],[m*.3,.95,0]],{r:.075,sisi:7,ruas:7}))
      for(let i=0;i<6;i++){
        const a=TAU*i/5,j=i?.3:0,b=i?rng.antara(.28,.4):.46
        r.pasang('rumput',batu(b,{biji:biji*7+i,rincian:2,pipih:.92,kasar:.3}),{x:j*cos(a)+m,y:i?.88+rng.antara(-.05,.18):1.08,z:j*sin(a),warna:warna||rng.pilih(['#6f9a45','#86ad4c','#5f8b42']),bahan:{lapuk:[0,0,0,0],skala:.8}})
      }
    }
  })
}

/** Gugusan batu di tepi air. */
export function batuan(R,{jumlah=5,sebar=1.2,besar=.5,biji=1,bahan='batu',warna,...letak}={}){
  const rng=pengacak(biji*19+4)
  R.di(letak,r=>{for(let i=0;i<jumlah;i++){
    const a=rng()*TAU,j=sebar*Math.sqrt(rng()),b=besar*rng.antara(.35,1)*(i?1:1.25)
    r.pasang(bahan,batu(b,{biji:biji*10+i,rincian:b>.35?3:2}),{x:j*cos(a),z:j*sin(a),y:-b*.35,ry:rng()*6,rz:rng.antara(-.3,.3),warna})
  }})
}

export function tangga(R,{anak=4,lebar=1.6,tinggi=.18,dalam=.32,bahan='bata',warna,...letak}={}){
  R.di(letak,r=>{for(let i=0;i<anak;i++)r.pasang(bahan,kotak(lebar,tinggi*(i+1),dalam+.02,{r:.025}),{z:-i*dalam,warna})})
}

/** Rel dari dua batang logam di atas bantalan. titik: [[x,y,z],…] pada bidang jalan. */
export function rel(R,titik,{lebar=.62,bantalan=.36,bahan='kayuTua',logam='besi'}={}){
  for(let i=0;i<titik.length-1;i++){
    const [a,b]=[titik[i],titik[i+1]],p=hypot(b[0]-a[0],b[2]-a[2]),ry=-atan2(b[2]-a[2],b[0]-a[0]),n=max(1,round(p/bantalan))
    R.di({x:a[0],y:a[1],z:a[2],ry},r=>{
      for(let j=0;j<n;j++)r.pasang(bahan,papan(lebar+.34,.15,.08,{biji:i*20+j}),{x:(j+.5)*p/n,ry:PI/2})
      for(const s of [-1,1])r.pasang(logam,kotak(p+.02,.07,.06,{r:.012}),{x:p/2,y:.08,z:s*lebar/2})
    })
  }
}

export function pipa(R,titik,{r:j=.12,logam='tembaga',sambung=1.4}={}){
  R.pasang(logam,tali(titik,{r:j,sisi:12,ruas:titik.length*7}))
  for(let i=0;i<titik.length-1;i++){
    const a=titik[i],b=titik[i+1],p=hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])
    if(p<sambung*.6)continue
    const mendatar=abs(b[1]-a[1])<p*.5
    R.pasang('kuningan',tabung(j*1.42,j*1.42,.09,{sisi:14}),{x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,z:(a[2]+b[2])/2,ry:-atan2(b[2]-a[2],b[0]-a[0]),rz:mendatar?PI/2:0,urut:'YXZ'})
  }
}

export function rodaGigi(R,{r:j=.5,gigi=12,tebal=.12,bahan='kuningan',warna,...letak}={}){
  R.pasang(bahan,gerigi(gigi,j,tebal),{...letak,warna})
}
/**
 * Perakit yang hanya meneruskan bahan tertentu. Rakit rumah yang sama dua kali untuk memisahkan kaca
 * jendela yang menyala dari dindingnya: saring(R2,b=>b==='lampu',{lapis:2}).
 */
export function saring(R,boleh,bahan={}){
  const S={pasang(b,g,o={}){if(boleh(b))R.pasang(b,g,{...o,bahan:{...o.bahan,...bahan}});return S},di(l,f){R.di(l,()=>f(S));return S},titik:R.titik}
  return S
}
export {rumpun}
