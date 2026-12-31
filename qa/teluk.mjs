// Teluk dengan tujuh pulau untuk gambar peta. Hanya dipakai saat memotret, jadi tidak ikut aplikasi.
export const susunan={
  // [x, z, ukuran]. Yang jauh dibuat sedikit lebih besar supaya di gambar tampak setara.
  rebah:{ukuran:[1800,1220],angkat:50,batas:[-15.4,15.4,-6.9,6.9],pulau:{math:[-9.6,-3.5,1.2],tualang:[.2,-3.9,1.2],main:[9.9,-3.4,1.2],ipa:[-10.6,3.1,1.06],halaman:[-3.7,2.9,1.06],tauhid:[3.7,3.1,1.04],bahasa:[10.7,3.2,1.04]}},
  tegak:{ukuran:[1300,1720],angkat:56,batas:[-6.1,6.1,-16.2,11.9],pulau:{math:[-3.35,-8.5,1.2],tualang:[3.45,-8.2,1.2],main:[-3.35,-2.7,1.12],ipa:[3.4,-2.4,1.12],halaman:[-3.05,2.9,1],tauhid:[3.1,3.2,1],bahasa:[0,8,.94]}}
}
export async function potret(nama){
  const [{dunia},{perakit,pulau,gugusKristal},m,{Vector3},{tujuan}]=await Promise.all([import('/bonus/dunia.mjs'),import('/petualangan/mesin/bentuk.mjs'),
    import('/petualangan/peta/mini.mjs'),import('/petualangan/mesin/tiga.mjs'),import('/petualangan/peta/tujuan.mjs')])
  const {ukuran:[l,t],angkat,batas:[x0,x1,z0,z1],pulau:tempat}=susunan[nama]
  const kanvas=document.createElement('canvas');kanvas.style.cssText=`position:fixed;inset:0;width:${l}px;height:${t}px;z-index:999`;document.body.append(kanvas)
  const D=dunia(kanvas,{tokoh:false,angkat,longgar:1,titik:[[x0,0,z0],[x1,0,z0],[x0,0,z1],[x1,0,z1]],latar(M,S){
    M.aturLangit({...S.langit,biji:5,pantulTanah:'#b8c98c',kabut:{jauh:0,rendah:0,surut:.4,mulai:200,...S.kabut},matahari:{putar:-118,angkat:47,warna:'#fff0d2',kuat:3.7}})
    M.aturAir({y:-.45,pusat:[0,0],petak:40,dangkal:'#5fd6c8',dalam:'#1f86ad',ombak:.5,jernih:.9})
    const R=perakit(M),tanah=(x,z,s,o)=>R.di({x,z,s},r=>{m.pulauMini(r,{r:2.35,t:0,dalam:1.4,landai:.9,sisi:56,cincinan:14,gelombang:.1,...o})})
    tanah(...tempat.math,{atas:'rumput',warna:'#9cc963',biji:3})
    tanah(...tempat.tualang,{atas:'batu',warna:'#a7a5cf',warnaTebing:'#6b6fa4',biji:5})
    tanah(...tempat.main,{atas:'pasir',warna:'#f0d8a4',biji:7})
    tanah(...tempat.ipa,{atas:'rumput',warna:'#86bd6a',biji:9})
    tanah(...tempat.halaman,{atas:'rumput',warna:'#a9d468',biji:12,r:2.6})
    tanah(...tempat.tauhid,{atas:'rumput',warna:'#8fc873',biji:14})
    tanah(...tempat.bahasa,{atas:'pasir',warna:'#ecd3a0',biji:16})
    // Karang kecil di sela pulau.
    for(const [i,[x,z,s]] of (nama==='rebah'?[[-5,-1.2,.5],[5.6,-.6,.42],[14.4,.2,.5],[-14.6,-.6,.55],[-4.6,-6.4,.4]]:[[0,-5.6,.42],[-.2,.2,.45],[-4.6,6.9,.5],[4.6,7.4,.42]]).entries())m.batuanMini(R,{x,z,y:-.42,jumlah:3,sebar:.5*s*2,besar:s,biji:i+2})
    R.jadi(M.adegan,{nama:'teluk'})
  }})
  const pasang=(pulau,id,x,z,s,ry=-.3,warna=0)=>{const [a,b,k]=tempat[pulau],g=D.mainan(id,{warna,besar:s*k});g.rotation.y=ry;D.tambah(g,[a+x*k,0,b+z*k])}
  const bangun=(pulau,f)=>{const [x,z,s]=tempat[pulau];D.rakit(f,{x,z,s})}
  // Matematika: kastel balok dan balok bernomor bintang.
  pasang('math','kastel',-.25,-.45,2.3);bangun('math',r=>{m.balokMainan(r,{x:-1.35,z:.95,s:.62,warna:'#e2553f',ry:.3});m.balokMainan(r,{x:-.6,z:1.25,s:.62,warna:'#3f83cf',ry:-.2});m.balokMainan(r,{x:-.95,z:1.1,y:.62,s:.56,warna:'#f0b53a',ry:.1});m.balokMainan(r,{x:1.45,z:.75,s:.7,warna:'#58ab62',ry:-.3})})
  // Petualangan: roket di landasan dan rumpun kristal.
  pasang('tualang','roket',-.1,-.3,2.5);bangun('tualang',r=>{r.pasang('besi',m.tabung(1.05,1,.14,{sisi:28}),{x:-.1,z:-.3,y:-.04});m.kristalMini(r,{x:-1.5,z:.3,besar:1.05,jumlah:4,sebar:.45});m.kristalMini(r,{x:1.45,z:.55,besar:.9,jumlah:4,sebar:.4,biji:4});m.menara(r,{x:1.35,z:-.95,t:1.7,r:.3})})
  // Main bebas: perosotan, tenda dan bola.
  pasang('main','perosotan',-1.05,-.1,1.7,-.5);bangun('main',r=>{m.tenda(r,{x:.85,z:-.55,r:1,t:1.75})});pasang('main','bola',.35,1.15,1.35);pasang('main','cincin',1.5,.95,1.15);pasang('main','layangan',-.35,-1.5,1.1)
  // IPA: teropong, kincir dan pohon.
  pasang('ipa','teropong',-.75,.35,1.75);pasang('ipa','kincir',.95,-.5,2,-.2);pasang('ipa','pohon',-1.2,-1.05,1.25);pasang('ipa','bunga',1.3,1.05,1.05)
  // Halaman: rumah, kado dan ayunan.
  pasang('halaman','rumah',-.85,-.7,2,-.2);pasang('halaman','kado',.55,.85,1.7,-.3);pasang('halaman','ayunan',1.35,-.65,1.45,-.4);pasang('halaman','mancur',-1.05,1.1,1.1)
  // Tauhid: masjid di taman.
  pasang('tauhid','masjid',-.05,-.5,2.5,-.2);pasang('tauhid','pohon',-1.5,.55,1.05);pasang('tauhid','bunga',1.35,.9,.95);pasang('tauhid','lentera',.1,1.35,.95)
  // Bahasa: kereta kata di stasiunnya.
  bangun('bahasa',r=>{const rel=Array.from({length:20},(_,i)=>{const a=i/20*m.TAU;return [1.65*Math.cos(a),1.35*Math.sin(a)+.1]});m.relMini(r,rel,{y:-.02,lebar:.42,tutup:true});m.rumahMini(r,{x:-.05,z:-.05,l:1.35,t:.75,d:.9,s:.95,warna:'#f3dfb5',warnaAtap:'#d9583f',jendelaDi:[-.3,.3]})
    for(const [a,j,w,w2] of [[1.95,'loko','#c9473a'],[1.38,'bak','#2f8f96'],[.8,'penumpang','#f0a53a','#fff0d0']]){const x=1.65*Math.cos(a),z=1.35*Math.sin(a)+.1;m.gerbong(r,{jenis:j,warna:w,...(w2&&{warna2:w2}),s:.6,x,z,y:.06,ry:-Math.atan2(1.35*Math.cos(a),-1.65*Math.sin(a)),isi:b=>{for(let i=0;i<3;i++)b.pasang('mainan',m.balok(.3,.3,.3),{x:-.42+.42*i,y:.7,warna:['#e2553f','#f0b53a','#3f83cf'][i]})}})}})
  for(const [x,z,s,ry] of nama==='rebah'?[[5.3,-5.9,1.5,.5],[-14.2,-5.6,1.3,-.5],[.2,6.1,1.2,.3]]:[[.1,-10.6,1.15,.4],[4.4,8.6,1.2,-.5],[-4.7,9.2,1,.6]]){const g=D.mainan('perahu',{besar:s});g.rotation.y=ry;D.tambah(g,[x,-.42,z])}
  D.ukur()
  const L=D.M
  for(let i=0;i<8;i++){L.maju(.2,1/5);await new Promise(r=>setTimeout(r))}
  L.maju(0)
  const v=new Vector3(),letak={}
  // Kotak tiap pulau termasuk atap bangunannya: [kiri, atas, lebar, tinggi] dalam persen.
  for(const [id,[x,z,s]] of Object.entries(tempat)){
    let a=9,b=-9,c=9,e=-9
    const r=(id==='halaman'?2.6:2.35)*s,titik=[[-.7,2.3,-1],[.7,2.3,-1]].map(([p,y,q])=>[x+p*s,y*s,z+q*s])
    for(let i=0;i<24;i++)titik.push([x+r*Math.cos(i/24*6.2832),0,z+r*Math.sin(i/24*6.2832)])
    for(const q of titik){v.set(...q).project(L.kamera);a=Math.min(a,v.x);b=Math.max(b,v.x);c=Math.min(c,v.y);e=Math.max(e,v.y)}
    const p=n=>+(n*50).toFixed(1)
    letak[id]=[p(a+1),p(1-e),p(b-a),p(e-c)]
  }
  return {gambar:kanvas.toDataURL('image/webp',.8),png:kanvas.toDataURL('image/png'),letak,ukuran:[kanvas.width,kanvas.height]}
}

const potong=176
/** Potret 6 tempat di satu planet, atau 9 pulau Main bebas, dari panggung Arena yang sama. */
export async function potretTempat(g){
  const [{buatPanggung},T]=await Promise.all([import('/petualangan/peta/panggung.mjs'),import('/petualangan/peta/tata.mjs')])
  const n=potong*2,kanvas=document.createElement('canvas');kanvas.style.cssText=`position:fixed;inset:0;width:${n}px;height:${n}px;z-index:999`;document.body.append(kanvas)
  const P=buatPanggung(kanvas,{mutu:'sedang',uji:{},diam:true}),aman={kiri:0,kanan:0,atas:0,bawah:0},hasil=[]
  P.ukur(n,n);P.kila.akar.visible=P.lipat.akar.visible=false
  const jepret=async()=>{for(let i=0;i<3;i++){P.M.maju(.2,1/5);await new Promise(r=>setTimeout(r))}P.M.maju(0);const k=document.createElement('canvas');k.width=k.height=potong;const c=k.getContext('2d');c.imageSmoothingQuality='high';c.drawImage(kanvas,0,0,potong,potong);hasil.push(k.toDataURL('image/png'))}
  if(g<7){
    const p=await P.bangunPlanet(g,Array(6).fill('tamat'),{cepat:true});P.pasangPlanet(p,{tumbuh:false})
    p.kota.traverse(q=>{if(q.name.includes?.('penanda'))q.visible=false})
    for(let i=0;i<6;i++){const k=T.pandanganTempat(g,i,{l:n,t:n,aman});P.arahkan({...k,jarak:k.jarak*.8},{langsung:true});await jepret()}
  }else for(let i=0;i<9;i++){
    await P.bangunHalaman(Math.floor(i/3))
    P.tampilkan({mode:'bebas',halaman:Math.floor(i/3),letak:[0,1,2].map(j=>({x:(j-i%3)*n*3,y:0,l:n,t:n})),langsung:true})
    await jepret()
  }
  return hasil
}
export async function lembar(gambar,kolom){
  const k=document.createElement('canvas');k.width=kolom*potong;k.height=Math.ceil(gambar.length/kolom)*potong
  const c=k.getContext('2d')
  for(const [i,u] of gambar.entries()){const m=new Image();m.src=u;await m.decode();c.drawImage(m,(i%kolom)*potong,Math.floor(i/kolom)*potong)}
  return k.toDataURL('image/webp',.72)
}
