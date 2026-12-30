// Angka simulasi untuk tiga dunia fiksi. Tidak ada waktu dinding dalam perhitungan.
const {abs,min,max,cos,sin,sqrt,PI}=Math
export const clamp=(x,a,b)=>min(b,max(a,x))
export const deg=PI/180

// Observatorium. Tutup 0 beralur, 1 berbintik. Jarak 0 dekat, 1 jauh.
export function suhu(tutup,jarak=0){
  const naik=2+tutup-jarak
  return [20,20+naik,20+2*naik]
}
export function teras(awal,tutup,jalur,bagian){
  const grafik=[awal]
  for(let i=0;i<min(jalur.length,bagian);i++){
    const delta=jalur[i]==='T'?-2:suhu(tutup)[1]-20
    grafik.push(max(20,grafik.at(-1)+delta*min(1,bagian-i)))
  }
  return grafik
}

// Posisi dalam meter, +x timur dan +y utara. Pilih tumbukan terdekat,
// termasuk ujung segmen cermin dua sisi. Jejak juga dipakai oleh gambar.
export const dermaga=[[4,0],[0,4]],sekat=[[4,2],[2,4]]
const dot=([x,y],[a,b])=>x*a+y*b
const step=([x,y],[a,b],t)=>[x+t*a,y+t*b]
export function cahaya(arah,cermin,sudut,batas){
  let posisi=[0,0],arahRay=[cos(arah*deg),sin(arah*deg)]
  const jejak=[posisi],normal=[-sin(sudut*deg),cos(sudut*deg)]
  for(let i=0;i<2;i++){
    let jarak=8,benda='luput'
    const dekat=(t,nama)=>{if(t>=0&&t<jarak){jarak=t;benda=nama}}
    for(const [nama,pusat,r] of [['kubah',[2,2],1],['persegi',[6,0],.4],['segitiga',[4,4],.4],['sekat',sekat[batas],.47]]){
      const v=step(pusat,posisi,-1),b=dot(v,arahRay),det=b*b-dot(v,v)+r*r
      if(det>=0)dekat(b-sqrt(det),nama)
    }
    const proyeksi=dot(arahRay,normal)
    if(i===0&&cermin!=null&&abs(proyeksi)>.00001){
      const t=dot(step(dermaga[cermin],posisi,-1),normal)/proyeksi
      if(Math.hypot(...step(step(posisi,arahRay,t),dermaga[cermin],-1))<=.82)dekat(t,'cermin')
    }
    posisi=step(posisi,arahRay,jarak)
    jejak.push(posisi)
    if(benda!=='cermin')return {jejak,benda,normal}
    arahRay=step(arahRay,normal,-2*proyeksi)
  }
}

// Menara air. Pipa A = bit 0, B = bit 1. Air uji selalu kembali ke baki.
export function aliran(varian,buka,gelang){
  const retak=varian===1?1:0
  const masuk=3*((buka&1)+(buka>>1))
  const baki=+(gelang!==retak&&!!(buka&(1<<retak)))
  return {masuk,kembali:masuk-baki,baki,buka}
}
export const embun=dingin=>dingin?[12,1,7]:[12,5,3]
export function pompa(pelat,sumbat){
  const arus=pelat===1
  return {arus,roda:arus,debit:arus&&!sumbat}
}
// Hujan selalu diturunkan ulang dari riwayat keputusan. Dengan demikian muat
// ulang pada awal menit ketiga tidak bisa mengisi bak dua kali.
export function air(varian,keputusan){
  const asal=[12,2,0,0],kapasitas=[12,4,6,6],isi=asal.slice(),hilir=[],catatan=[]
  let hujan=0,luap=0
  function tambah(i,n){
    luap+=max(0,isi[i]+n-kapasitas[i])
    isi[i]=min(kapasitas[i],isi[i]+n)
  }
  for(let n=0;n<4;n++){
    const basah=luap,bawah=[0,2,2,0][n],[a,b]=n===2?[[2,0],[0,2],[1,1]][varian]:[0,0]
    hujan+=bawah+a+b
    tambah(1,bawah)
    tambah(2,a)
    tambah(3,b)
    if(!keputusan[n])break
    const awal=isi.slice(),[A,B,H,P]=keputusan[n]
    function ambil(jumlah){
      const keluar=min(isi[0],jumlah)
      isi[0]-=keluar
      return keluar
    }
    const h=ambil(H),keA=ambil(A),keB=ambil(B)
    hilir.push(h)
    tambah(2,keA)
    tambah(3,keB)
    const angkat=n===3?0:min(P,isi[1],12-isi[0])
    isi[1]-=angkat
    isi[0]+=angkat
    catatan.push({awal,isi:isi.slice(),hujan,luap:luap-basah,kurang:h+keA+keB<H+A+B,aktual:[keA,keB,h,angkat]})
  }
  const beres=isi[2]===6&&isi[3]===6&&hilir.length===4&&hilir.every(h=>h>=2)
  return {isi,hilir,hujan,luap,catatan,beres}
}

// Cari satu langkah yang masih bisa diselesaikan, dari rencana anak sendiri.
// Persediaan pas 20 L, karena itu H wajib tepat 2 dan tidak boleh ada limpasan.
export function saranAir(v,keputusan){
  const gagal=new Set()
  function coba(rencana){
    const {isi,hilir,luap,beres}=air(v,rencana),k=rencana.length
    if(beres)return []
    if(k===4||luap||hilir.some(h=>h!==2))return null
    const kunci=k+':'+isi
    if(gagal.has(kunci))return null
    for(let a=0;a<=3;a++)for(let b=0;b<=3;b++){
      if(isi[2]+a>6||isi[3]+b>6||a+b+2>isi[0])continue
      const next=[a,b,2,k===3?0:isi[1]]
      // Hanya takik pompa 0, 2, 4 tersedia.
      next[3]=2*Math.ceil(next[3]/2)
      if(coba([...rencana,next]))return next
    }
    gagal.add(kunci)
    return null
  }
  for(let n=keputusan.length;n>=0;n--){
    const opsi=coba(keputusan.slice(0,n))
    if(opsi)return {n,opsi}
  }
}

// Teluk Pulang. Semua keputusan memakai angka asli, pembulatan hanya di layar.
export function rem({peti=0,pasir=false,alur=false,turun=false,laju=4,tali=false}){
  if(tali&&(pasir||turun||laju>2))throw RangeError('Jalur tarik tidak aman')
  const kendaraan=tali?2:1,massa=150*kendaraan+50*peti
  const gaya=600*kendaraan/massa,ban=pasir?(alur?3:2):4
  const perlambatan=min(gaya,ban)-Number(turun)
  if(perlambatan<=0||laju<=0)throw RangeError('Laju atau perlambatan tidak sah')
  return {jarak:laju*laju/(2*perlambatan),massa,perlambatan,batas:gaya===ban?'ban + rem':gaya<ban?'rem':'ban'}
}
export function pasangan(uji){
  const hasil={}
  for(let i=0;i<uji.length;i++)for(let j=i+1;j<uji.length;j++){
    const beda=['peti','pasir','turun','laju','alur'].filter(k=>uji[i][k]!==uji[j][k])
    if(beda.length===1&&['peti','pasir','turun'].includes(beda[0]))hasil[beda[0]]=[i,j]
  }
  return hasil
}
export const cadangan=v=>[40,38,42][v]
export const biaya=(tepi,alur)=>(tepi?10:14)+(alur?2:0)
export const tolong=[14,18,12]
export const sela=hasil=>Math.ceil(max(...hasil.map(h=>h.jarak)))+1
export function rencana(v,{tepi,alur,laju,peti}){
  const hasil=peti.map(p=>rem({peti:p,pasir:tepi,alur,laju,turun:!tepi}))
  const indeks=v+1+(!tepi?0:laju<=2?1:3)
  const sisa=cadangan(v)-biaya(tepi,alur)
  return {hasil,indeks,sisa,sela:sela(hasil),akhir:tolong.map(b=>sisa-b-6)}
}
export function selesai(s){
  if(s.id==='F4')return s.terima&&s.panaskan.at(-1)<=28&&s.suar&&s.kapal&&s.kunci
  if(s.id==='F5')return air(s.v,s.putaran).beres&&s.pipa&&s.pompa
  return s.peti.reduce((a,b)=>a+b,0)===3&&s.bersama&&s.dok&&s.indeks<=3&&s.energi>=4&&!!s.bukti&&!!s.ulangRem
}
