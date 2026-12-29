// Tata letak peta: tempat tiap episode, kamera, dan proyeksinya ke layar. Tanpa DOM dan tanpa Three.js, jadi
// tombol sudah berada di tempatnya sebelum dunia 3D selesai dimuat, dan letaknya bisa diuji di Node.
const {PI,sin,cos,atan,min,max}=Math,rad=PI/180

/** Planetnya bola yang bagian atasnya dibuka: jari-jari bola, jari-jari muka laut, dan pusat bola di bawahnya. */
export const bola={jari:9.84,muka:9.2,turun:3.5}

// Enam titik beredar searah jarum jam pada satu garis edar. Garisnya diputar 15 derajat supaya tidak ada dua
// titik yang tepat sejajar, jadi bangunan di depan tidak menutupi titik di belakangnya.
const edar={x:5.7,z:4.5,tengah:.7},sudut=[-45,-105,-165,135,75,15]
const titikEdar=sudut.map(a=>[edar.x*sin(a*rad),edar.z*cos(a*rad)+edar.tengah])

// Nama pendek di bawah tiap titik, dan tinggi bangunannya. Titik 1 rendah supaya titik 2 tidak tertutup.
const data=[
  [['Dermaga',2.2],['Depo Gerbong',2.4],['Bukit Tenda',3],['Layar Lipat',4.4],['Mercusuar',5.6],['Pulau Harta',2.6]],
  [['Pelampung',1.8],['Penggulung',3.2],['Jembatan',3.4],['Tangga Pola',4],['Gudang Gulung',3.4],['Bazar',2.2]],
  [['Lokomotif',2],['Gudang Inti',3.4],['Peti Cadangan',2.8],['Derek Panel',4.4],['Stasiun',2.8],['Menara Jam',3.4]],
  [['Rak Prisma',2.4],['Pemoles',3],['Roda Cermin',3.8],['Kios Kaca',3],['Meja Lensa',3.4],['Menara Lensa',3.6]],
  [['Lift',2.2],['Mesin Hitung',3],['Roda Kembar',3.6],['Jendela',4],['Teras',2.6],['Teleskop',3]],
  [['Pintu Air',2.2],['Dua Pompa',3],['Kincir',4.4],['Ruang Mesin',3.4],['Tangki',3.4],['Menara Air',3.4]],
  [['Perekam',2],['Layar Surya',3.6],['Stasiun Bintang',3.4],['Ruang Daya',3],['Pintu Pasang',3.4],['Kota Balok',3.2]]
]
/** tempat[jenjang][0..5] = {nama, x, z, tinggi, bangunan:[x,z]}. Bangunan berdiri di belakang titiknya. */
export const tempat=data.map(d=>d.map(([nama,tinggi],i)=>{
  const [x,z]=titikEdar[i]
  return {nama,x,z,tinggi,bangunan:[x*1.03,z-1.95]}
}))

/** Panjang fokus dalam piksel. Sama untuk layar tegak dan rebah supaya planetnya selalu tampak seperti miniatur. */
export const fokus=(l,t)=>1.9*max(l,t)
export const sudutPandang=(l,t)=>2*atan(t/2/fokus(l,t))/rad

/** Arah dari sasaran ke kamera (d), kanan (r), dan atas (u) untuk sudut dalam derajat. */
export function basis(putar,angkat){
  const p=putar*rad,a=angkat*rad
  return {d:[sin(p)*cos(a),sin(a),cos(p)*cos(a)],r:[cos(p),0,-sin(p)],u:[-sin(p)*sin(a),cos(a),-cos(p)*sin(a)]}
}
const titikKali=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const tambah=(a,b,n)=>[a[0]+b[0]*n,a[1]+b[1]*n,a[2]+b[2]*n]

/** Titik dunia ke piksel. `z` jarak dari kamera, negatif bila di belakangnya. */
export function proyeksi(kam,p,l,t){
  const {d,r,u}=kam.basis||basis(kam.putar,kam.angkat),v=tambah(p,kam.sasaran,-1),z=kam.jarak-titikKali(v,d),s=kam.fokus/z
  return {x:l/2+titikKali(v,r)*s,y:t/2-titikKali(v,u)*s,z,s}
}
/** Kebalikannya: titik dunia yang jatuh di piksel x,y pada jarak z dari kamera. */
export function letakLayar(kam,x,y,z,l,t){
  const {d,r,u}=kam.basis||basis(kam.putar,kam.angkat),s=z/kam.fokus
  return tambah(tambah(tambah(kam.sasaran,d,kam.jarak-z),r,(x-l/2)*s),u,(t/2-y)*s)
}

/**
 * Cari sasaran dan jarak kamera supaya semua titik muat di bagian layar yang bebas.
 * titik: [{p:[x,y,z], tepi:[kiri,atas,kanan,bawah]}], `tepi` dalam piksel untuk koin dan namanya.
 */
export function bingkai(titik,{l,t,aman,putar=0,angkat=40,dekat=0,jauh=600}){
  const f=fokus(l,t),b=basis(putar,angkat),lebar=max(40,l-aman.kiri-aman.kanan),tinggi=max(40,t-aman.atas-aman.bawah)
  const cx=aman.kiri+lebar/2,cy=aman.atas+tinggi/2
  const awal=[0,1,2].map(k=>titik.reduce((s,q)=>s+q.p[k],0)/titik.length)
  const coba=jarak=>{
    const kam={sasaran:awal,jarak,putar,angkat,fokus:f,basis:b}
    let w=0,h=0
    for(let i=0;i<6;i++){
      let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9
      for(const {p,tepi:[a,c,e,g]=[0,0,0,0]} of titik){
        const q=proyeksi(kam,p,l,t)
        x0=min(x0,q.x-a);x1=max(x1,q.x+e);y0=min(y0,q.y-c);y1=max(y1,q.y+g)
      }
      w=x1-x0;h=y1-y0
      kam.sasaran=tambah(tambah(kam.sasaran,b.r,((x0+x1)/2-cx)*jarak/f),b.u,(cy-(y0+y1)/2)*jarak/f)
    }
    return {kam,muat:w<=lebar&&h<=tinggi}
  }
  let a=max(dekat,8),z=jauh
  for(let i=0;i<26;i++){const m=(a+z)/2;if(coba(m).muat)z=m;else a=m}
  return coba(z).kam
}

/** Ukuran koin titik episode dalam piksel. Tidak pernah lebih kecil dari 44. */
export const ukuranKoin=(l,t)=>min(l,t)<350?44:min(l,t)<700?50:58
/** Nama tempat disembunyikan di layar yang sangat pendek atau sempit supaya tidak menutupi titik lain. */
export const adaNama=(l,t)=>t>=440&&l>=350

/** Pandangan awal: seluruh planet, lebih dari atas di layar tegak supaya keenam titiknya berjauhan. */
export function pandanganPlanet(g,{l,t,aman}){
  const lebar=l-aman.kiri-aman.kanan,tinggi=t-aman.atas-aman.bawah,m=min(1,max(0,(lebar/max(1,tinggi)-.75)/1.1)),angkat=46-14*m
  const k=ukuranKoin(l,t)/2+3,n=adaNama(l,t)?18:2
  const titik=tempat[g].flatMap(q=>[
    {p:[q.x,.3,q.z],tepi:[max(k,n>2?46:k),k,max(k,n>2?46:k),k+n]},
    {p:[q.bangunan[0],q.tinggi,q.bangunan[1]],tepi:[14,6,14,0]}])
  return bingkai(titik,{l,t,aman,angkat})
}

/**
 * Mendekat ke satu tempat. Kamera berputar sedikit ke arahnya supaya terasa berpindah, bukan hanya membesar.
 * Titik 4 dilihat dari kiri, sebab dari kanan bangunan 5 berdiri tepat di depannya.
 */
export function pandanganTempat(g,i,{l,t,aman}){
  const q=tempat[g][i],[x,z]=q.bangunan,asal=pandanganPlanet(g,{l,t,aman}),k=ukuranKoin(l,t)/2+5
  const kam=bingkai([{p:[q.x,.3,q.z],tepi:[k,k,k,k+(adaNama(l,t)?20:4)]},{p:[x-1.9,0,z],tepi:[4,0,4,0]},{p:[x+1.9,0,z],tepi:[4,0,4,0]},{p:[x,q.tinggi+.2,z],tepi:[8,8,8,0]}],
    {l,t,aman,putar:i===3?-9:q.x*1.9,angkat:asal.angkat-9,dekat:asal.jarak*.42})
  return kam
}

/** Pulau Main bebas melayang jauh di atas planet dan dilihat lebih mendatar. */
export const tinggiBebas=84
export const pandanganBebas={sasaran:[0,0,0],jarak:60,putar:0,angkat:22}

/** Letak keenam titik di layar, dipakai kerangka DOM sebelum dan tanpa WebGL. */
export const titikLayar=(g,kam,l,t)=>tempat[g].map(q=>proyeksi(kam,[q.x,.3,q.z],l,t))
