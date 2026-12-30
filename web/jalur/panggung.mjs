// Satu meja 3D untuk semua kegiatan IPA dan Tauhid. Dunianya sama, benda di atas mejanya berganti mengikuti keadaan
// kegiatan. Modul ini hanya menggambar: aturan, jawaban, suara dan simpanan tetap di lab-model dan tauhid-model.
import {Group,Mesh,PlaneGeometry,Raycaster,Vector2,Vector3} from '../petualangan/mesin/tiga.mjs'
import {buatMesin,pilihMutu} from '../petualangan/mesin/inti.mjs'
import {buatKamera} from '../petualangan/mesin/kamera.mjs'
import {buatAngka} from '../petualangan/mesin/angka.mjs'
import {buatPercik} from '../petualangan/mesin/percik.mjs'
import {perakit,kotak,papan,tabung,bola,pulau,gugusKristal,batu} from '../petualangan/mesin/bentuk.mjs'
import {krat,mercusuar,pagarTali,rumah,tiangLentera,tong} from '../petualangan/mesin/perabot.mjs'
import {buatKila,buatTera,buatLipat} from '../petualangan/mesin/tokoh.mjs'
import {ingatLuring,modeUji} from '../petualangan/lingkungan.mjs'

const {PI,sin,min,max}=Math
const pagi={zenit:'#2b7fce',tengah:'#74c2ec',ufuk:'#cdeaf4',bawah:'#3f97a0',awan:.18,bintang:0,cahayaLangit:1.3,nebula:['#ffffff','#bfe6ff'],
  matahari:{putar:-46,angkat:47,warna:'#fff0d2',kuat:3.5}},
sore={zenit:'#2b4f94',tengah:'#c98fae',ufuk:'#ffc887',bawah:'#4b7d92',awan:.3,bintang:.3,cahayaLangit:1.15,nebula:['#ff9f8a','#8f7fe0'],
  matahari:{putar:-52,angkat:36,warna:'#ffdca6',kuat:3.8}}
const rona={
  pagi:{angkat:[0,.001,.006],tengah:[1.05,1.03,1],terang:[1.07,1.03,.97],jenuh:1.24,kontras:1.08},
  senja:{angkat:[-.002,.004,.016],tengah:[1.03,1.02,1],terang:[1.05,1.01,.95],jenuh:1.12,kontras:1.05}
}
const cerah={warna:'#bfe3f0',cahaya:'#fff3dc'},hangat={warna:'#e3c9c4',cahaya:'#ffe2b4'}
const tema={
  F:{langit:pagi,kabut:cerah,rona:'pagi',taplak:'#e9ac3f',tepi:'#fff1cf'},
  B:{langit:pagi,kabut:cerah,rona:'pagi',taplak:'#4fa66a',tepi:'#eaf6d4'},
  K:{langit:sore,kabut:hangat,rona:'senja',taplak:'#7a61b8',tepi:'#eadfff'},
  E:{langit:pagi,kabut:cerah,rona:'pagi',taplak:'#2f7fb4',tepi:'#dff1ff'},
  T:{langit:sore,kabut:hangat,rona:'senja',taplak:'#25808a',tepi:'#ffe9b8'}
}

// Dipakai bersama oleh semua petak, jadi tidak ikut dibuang saat isi meja berganti.
const bidang=new PlaneGeometry(2,2).rotateX(-PI/2),bidangTegak=new PlaneGeometry(2,2)

/** Benda percobaan bersih dari lumut dan debu supaya noda tidak disangka hasil pengamatan. Kayu tetap berserat. */
function perakitBersih(M){
  const r=perakit(M,{ao:false}),asli=r.pasang
  r.pasang=(b,g,l={})=>asli(b,g,b.startsWith('kayu')?l:{...l,bahan:{lapuk:[0,0,0,0],...l.bahan}})
  return r
}
/** Alat bantu kecil untuk pembuat benda. Bagian diam masuk ke satu rakitan, bagian yang bergerak lewat benda(). */
function perkakas(M,ke,sebelum){
  const R=perakitBersih(M),hidup=[]
  const K={M,ke,R,sebelum,cepat:false,kena:()=>{},
    p(bahan,bentuk,letak){R.pasang(bahan,bentuk,letak);return K},
    /** Benda sendiri yang bisa digerakkan: isi(r) memasang bagiannya. */
    benda(isi,{x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1,aksi}={},induk=ke){
      const g=new Group(),r=perakitBersih(M)
      isi(r,g);r.jadi(g,{diam:false})
      g.position.set(x,y,z);g.rotation.set(rx,ry,rz);g.scale.setScalar(s)
      if(aksi)g.userData.aksi=aksi
      induk.add(g)
      return g
    },
    tulis(teks,{x=0,y=0,z=0,rx=0,ry=0,rz=0,...o}={},induk=ke){
      const t=M.angka.tulisan(teks,{tinggi:.2,...o})
      t.position.set(x,y,z);t.rotation.set(rx,ry,rz)
      induk.add(t)
      return t
    },
    papanNama(teks,{x=0,y=0,z=0,rx=0,l=1,t=.34,tinggi=.24,bahan='mainan',warna='#fff1cf',tinta}={},induk=ke){
      const p=M.angka.papanTulis(teks,{l,t,tinggi,bahan,warna,tinta})
      p.position.set(x,y,z);p.rotation.x=rx
      induk.add(p)
      return p
    },
    /** Gerak hasil percobaan. Saat catatan dipulihkan, semua langsung berada di keadaan akhirnya. */
    main(detik,fn,o={}){hidup.push(M.gerak.dari(K.cepat?.001:detik,fn,{ease:'halus',...o,tunda:K.cepat?0:o.tunda||0}));return hidup.at(-1)},
    /** Butiran jatuh satu demi satu, lalu hilang di tempat jatuhnya. */
    hujan(titik,sampai,{warna='#5cc3f2',jari=.055,detik=.55,jeda=.12,kali=1}={}){
      if(K.cepat)return
      const b=M.bahan('kaca',{warna,kaca:[.85,.95],kasar:.12}),g=bola(jari,{sisi:10})
      for(let k=0;k<kali;k++)titik.forEach(([x,y,z],i)=>{
        const m=new Mesh(g,b),akhir=typeof sampai==='function'?sampai(i):sampai
        m.scale.set(.8,1.35,.8);m.position.set(x,y,z);m.visible=false;m.renderOrder=3
        ke.add(m)
        K.main(detik,(_,t)=>{m.visible=t<1;m.position.y=y+(akhir-y)*t*t},{ease:'rata',tunda:(k*titik.length+i)*jeda})
      })
    },
    cair:(warna='#2ea6ee',a=.88)=>M.bahan('kaca',{warna,kaca:[a,.95],kasar:.1}),
    /** Lingkaran cahaya: rebah di meja, atau tegak di belakang lampu. */
    pendar(x,y,z,r,{warna='#ffcf7a',kuat=.9,tegak=false}={}){
      const m=new Mesh(tegak?bidangTegak:bidang,M.pendar({warna,kuat}))
      m.position.set(x,y,z);m.scale.setScalar(r);m.userData.tanpaPeta=true;m.renderOrder=tegak?6:3
      ke.add(m)
      return m
    },
    percik(x,y,z,o){if(!K.cepat)M.percik(ke.localToWorld(new Vector3(x,y,z)),o)},
    selesai(){for(const h of hidup)h.stop()}}
  return K
}

function duniaMeja(M,T){
  M.aturLangit({...T.langit,biji:5,pantulTanah:'#d9b98c',kabut:{jauh:.005,rendah:.005,surut:.4,mulai:16,...T.kabut}})
  M.aturAir({y:-1.75,pusat:[0,-14],petak:52,dangkal:'#4fc4bb',dalam:'#1c6f8c',ombak:.55,jernih:.9})
  const R=perakit(M)
  // Meja kerja dari lima papan tebal, dengan taplak sesuai pelajarannya.
  for(let i=0;i<6;i++)R.pasang('kayu',papan(6.6,.53,.13,{biji:i+3}),{y:-.13,z:-1.5+i*.55,warna:['#c8925c','#bd8650','#cf9b66'][i%3]})
  R.pasang('kayuGelap',kotak(6.3,.26,.1,{r:.03}),{y:-.4,z:1.42}).pasang('kayuGelap',kotak(6.3,.26,.1,{r:.03}),{y:-.4,z:-1.62})
  for(const x of [-2.9,2.9])for(const z of [-1.5,1.3])R.pasang('kayuGelap',kotak(.24,1.05,.24,{r:.04}),{x,y:-1.16,z})
  R.pasang('kain',kotak(4.7,.024,2.3,{r:.008}),{y:0,z:.02,warna:T.tepi}).pasang('kain',kotak(4.5,.026,2.1,{r:.008}),{y:.004,z:.02,warna:T.taplak})
  // Geladak di belakang meja, pagar tali, dan barang bengkel.
  for(let i=0;i<9;i++)R.pasang('kayuTua',papan(15,.5,.1,{biji:i+20}),{y:-1.26,z:-3.5+i*.54})
  for(let i=0;i<8;i++)R.pasang('kayuTua',tabung(.14,.12,1.2,{sisi:9}),{x:-7+i*2,y:-2.4,z:-3.6})
  pagarTali(R,[-6.4,-4.2,-2.1,0,2.1,4.2,6.4].map(x=>[x,-1.16,-3.55]),{tinggi:.7})
  tong(R,{x:-3.7,y:-1.16,z:-2.3,s:.95});krat(R,{x:3.75,y:-1.16,z:-2.35,s:1.15,ry:.2});krat(R,{x:3.65,y:-.36,z:-2.4,s:.7,ry:-.2})
  tiangLentera(R,{x:-4.6,y:-1.16,z:-2.9,tinggi:2.7,lengan:.6});tiangLentera(R,{x:4.9,y:-1.16,z:-2.9,tinggi:2.7,lengan:-.6})
  // Tumpukan peti tempat Kila dan Tera menonton percobaan.
  for(const k of [-1,1]){krat(R,{x:k*1.72,z:-1.34,s:.74,ry:-k*.12});krat(R,{x:k*1.7,y:.52,z:-1.34,s:.6,ry:k*.1})}
  R.jadi(M.adegan,{nama:'meja'})
  // Teluk di kejauhan: mercusuar, dua pulau, dan rumah berkubah.
  const J=perakit(M),daratan=(r,R,biji,atas)=>{const p=pulau(R,{biji,tinggi:()=>.45,dalam:2.4,landai:.7,cincinan:12,sisi:36});r.pasang(atas,p.atas).pasang('batuKarang',p.tebing)}
  J.di({x:-9.5,y:-1.95,z:-25},r=>{
    daratan(r,4.6,3,'pasir');mercusuar(r,{tinggi:5.4,r:.95,x:.6,y:.4});rumah(r,{l:2.2,t:1.6,d:1.8,x:-2.2,y:.45,z:.6,atap:'kubah'})
    for(const [x,z,s,b] of [[-3.4,-.9,1.1,2],[2.6,.8,.9,4],[2.2,-1.4,1.3,6]])gugusKristal(r,{x,y:.45,z,s,biji:b})
  })
  J.di({x:11,y:-1.95,z:-30},r=>{
    daratan(r,6,8,'rumput')
    rumah(r,{l:2.6,t:2,d:2,x:-1.4,y:.55,z:.8});rumah(r,{l:2,t:1.5,d:1.8,x:1.8,y:.55,z:1.4,warna:'#efc9a0'})
    for(const [x,z,s,b] of [[-4,.4,1.4,3],[3.8,-.4,1.6,5],[.4,-2.4,1.8,7]])gugusKristal(r,{x,y:.5,z,s,biji:b})
  })
  for(const [x,z,s,b] of [[-3.5,-15,.7,2],[5.6,-13,.9,6],[1.5,-21,.6,9]])J.pasang('batu',batu(s,{biji:b}),{x,y:-2.2,z})
  J.jadi(M.adegan,{nama:'teluk'})
}

/** panggung(kanvas,{tema,polos,ketuk,hilang}) -> {atur,rayakan,aturPolos,bicara,ukur,buang} */
export function panggung(canvas,{pelajaran='F',polos=false,potret=false,ketuk,hilang}={}){
  const uji=modeUji(),T=tema[pelajaran],diam=matchMedia('(prefers-reduced-motion:reduce)').matches
  const M=buatMesin(canvas,{mutu:uji?.mutu||pilihMutu(),uji,diam,hilang})
  let batal
  try{
    M.kam=buatKamera(M);M.angka=buatAngka(M);M.percik=buatPercik(M)
    duniaMeja(M,T)
    const isi=new Group();M.adegan.add(isi)
    const kila=buatKila(M),tera=buatTera(M),lipat=buatLipat(M),tokoh={kila,tera,lipat}
    for(const [t,x,h] of [[kila,-1.72,.3],[tera,1.72,-.3]]){t.akar.scale.setScalar(.84);t.taruh([x,.95,-1.34],h);M.adegan.add(t.akar)}
    lipat.taruh([1.5,-1.8,-11.5],.5);M.adegan.add(lipat.akar)
    for(const t of Object.values(tokoh))t.aturPolos(polos)
    // Potret kartu hanya memuat bendanya, jadi tetap benar saat wajah tokoh disembunyikan.
    if(potret)for(const t of Object.values(tokoh))t.akar.visible=false
    M.adegan.updateMatrixWorld()
    const teduh=[]
    M.adegan.traverse(x=>{if(x.isMesh&&x.geometry.attributes?.ao&&!x.userData.tanpaTeduh)teduh.push(x)})
    if(M.mutu.arahTeduh&&teduh.length)M.teduhkan(teduh,{jari:9})
    M.air.petakan()
    M.pasca.warna(rona[T.rona],{pajanan:1.1,vinyet:.16})

    // Petak: satu tempat di meja dengan satu benda percobaan.
    let petak=[],sorot=null
    const cincinPilih=M.pendar({warna:'#ffe08a',kuat:1.1,pola:'cincin'})
    const susunan=(n,w)=>{
      if(n===1)return [{x:0,y:.03,z:.12,s:min(1.4,1.86/w)}]
      if(n===4)return [0,1,2,3].map(i=>({x:i%2?1.02:-1.02,y:i<2?.78:.03,z:i<2?-.5:.72,s:.74/w}))
      const lebar=min(2.05,4.35/n)
      return Array.from({length:n},(_,i)=>({x:(i-(n-1)/2)*lebar,y:.03,z:.12,s:lebar*.475/w}))
    }
    function buang(p){
      p.K.selesai()
      p.g.removeFromParent()
      p.g.traverse(x=>{if(!x.isMesh||x.isInstancedMesh)return;if(x.userData.teks!==undefined)x.material.dispose();else if(x.geometry!==bidang&&x.geometry!==bidangTegak)x.geometry.dispose()})
    }
    function pasang(d,letak,sebelum,lalu,cepat){
      const g=new Group()
      g.position.set(letak.x,letak.y,letak.z);g.scale.setScalar(letak.s)
      if(d.aksi)g.userData.aksi=d.aksi
      isi.add(g)
      const K=perkakas(M,g,sebelum)
      K.cepat=cepat
      const jalan=d.bangun(K)
      K.R.jadi(g,{diam:false})
      // Laut di belakang meja juga tembus pandang (urutan 2), jadi kaca harus digambar sesudahnya.
      g.traverse(x=>{if(x.isMesh&&x.material.transparent&&!x.renderOrder)x.renderOrder=x.userData.cair?3:4})
      const p={...d,g,K,jalan,letak}
      if(!diam&&!lalu){g.scale.setScalar(letak.s*.82);M.gerak.dari(.42,k=>g.scale.setScalar(letak.s*(.82+.18*k)),{ease:'lenting',atas:g})}
      return p
    }
    function tandai(p,ya){
      if(ya===!!p.cincin)return
      if(!ya){p.cincin.removeFromParent();p.cincin=null;return}
      const m=p.cincin=new Mesh(bidang,cincinPilih)
      m.scale.setScalar(1.12*(p.w||1));m.position.y=.02;m.userData.tanpaPeta=true;m.renderOrder=3
      p.g.add(m)
    }
    /**
     * Samakan meja dengan keadaan kegiatan. Tiap entri: {kunci,w,bangun(K)->uji,uji,pilih,aksi}.
     * `ulang` menjalankan lagi percobaan yang sama. Mengembalikan janji saat hasilnya tampak.
     */
    function atur(daftar,{ulang=null,langsung=false}={}){
      const w=max(...daftar.map(d=>d.w||1)),tempat=susunan(daftar.length,w),lama=petak
      const sama=lama.length===daftar.length
      let hasil=Promise.resolve()
      petak=daftar.map((d,i)=>{
        const l=sama?lama[i]:null
        let p=l
        const tetap=l&&l.kunci===d.kunci&&!(l.uji&&!d.uji)&&!(d.uji&&ulang===d.aksi)
        if(!tetap){
          if(l)buang(l)
          p=pasang(d,tempat[i],l?.sejenis===d.sejenis?l?.keadaan:undefined,l?.sejenis===d.sejenis,langsung||diam)
          p.uji=false
        }
        if(d.uji&&!p.uji){
          p.K.cepat=langsung||diam
          hasil=new Promise(r=>{p.K.kena=r;Promise.resolve(p.jalan?.()).then(r)})
        }
        Object.assign(p,{uji:d.uji,aksi:d.aksi,keadaan:d.keadaan,sejenis:d.sejenis})
        tandai(p,!!d.pilih)
        return p
      })
      if(!sama)for(const p of lama)buang(p)
      M.bangun(4)
      return hasil
    }
    /** Lingkaran cahaya di bawah benda yang disarankan petunjuk. */
    function tunjuk(aksi){
      sorot?.removeFromParent();sorot=null
      let g
      if(aksi)isi.traverse(x=>{if(!g&&x.userData.aksi===aksi)g=x})
      if(!g)return
      sorot=new Mesh(bidang,cincinPilih)
      sorot.scale.setScalar(.62);sorot.position.y=.03;sorot.renderOrder=3;sorot.userData.tanpaPeta=true
      g.add(sorot);M.bangun(3)
    }

    const kotakIsi=()=>potret?[[-1.8,0,.6],[1.8,0,.6],[-1.8,1.55,-.2],[1.8,1.55,-.2]]:[[-1.98,0,.8],[1.98,0,.8],[-1.98,1.86,-1],[1.98,1.86,-1],[0,0,1]]
    M.kam.batasi({putar:26,angkat:[-7,14]})
    let siap=false
    function ukur(){
      const r=canvas.getBoundingClientRect()
      if(!r.width||!r.height)return
      M.ukur(r.width,r.height)
      // Potongan atas ditempati judul dan takarir, jadi bendanya diturunkan ke tengah ruang yang kosong.
      M.kam.aturAman(potret?{}:{kiri:4,kanan:4,atas:r.width<r.height*1.35?max(118,r.height*.42):min(116,r.height*.3),bawah:min(20,r.height*.05)})
      M.kam.bingkai(kotakIsi,{angkat:19,longgar:1.02,rebah:{angkat:17}},!siap)
      siap=true
    }
    // Satu jari memutar pandangan sedikit. Ketukan memilih benda di bawahnya.
    const mula=new Vector2(),kini=new Vector2(),sinar=new Raycaster()
    let geser=0,tekan=false,pulang
    const turun=e=>{tekan=true;geser=0;mula.set(e.clientX,e.clientY);kini.copy(mula);clearTimeout(pulang);canvas.setPointerCapture?.(e.pointerId)}
    const gerak=e=>{
      if(!tekan)return
      const dx=e.clientX-kini.x,dy=e.clientY-kini.y
      geser=max(geser,mula.distanceTo(new Vector2(e.clientX,e.clientY)));kini.set(e.clientX,e.clientY)
      if(geser>9)M.kam.putar(dx,dy)
    }
    const naik=e=>{
      if(!tekan)return
      tekan=false
      if(geser>9){pulang=setTimeout(()=>M.kam.setel(),1600);return}
      const r=canvas.getBoundingClientRect()
      sinar.setFromCamera(new Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),M.kamera)
      sinar.layers.enableAll()
      for(const h of sinar.intersectObject(isi,true))for(let x=h.object;x&&x!==isi;x=x.parent)if(x.userData.aksi){ketuk?.(x.userData.aksi);return}
      const teman=sinar.intersectObjects([kila.akar,tera.akar],true)[0]
      if(teman){const t=teman.object;let k=kila;for(let x=t;x;x=x.parent)if(x===tera.akar)k=tera;k.lonjak?.();k.aturRasa('senang');setTimeout(()=>k.aturRasa('tenang'),1400)}
    }
    canvas.addEventListener('pointerdown',turun);canvas.addEventListener('pointermove',gerak)
    canvas.addEventListener('pointerup',naik);canvas.addEventListener('pointercancel',()=>{tekan=false})
    const ambien=M.ambien(t=>{lipat.akar.position.y=-1.8+.05*sin(t*.8)})
    M.simpanBuang(()=>{ambien();clearTimeout(pulang)})
    batal=()=>{clearTimeout(pulang);M.bongkar()}
    return {M,atur,ukur,tunjuk,
      async mulai(){await M.hangatkan(5000);M.mulai();ingatLuring()},
      aturPolos(ya){for(const t of Object.values(tokoh))t.aturPolos(ya)},
      bicara(nama){for(const [n,t] of Object.entries(tokoh))if(t.bicara!==(n===nama))t.aturBicara(n===nama)},
      /** Percikan kecil saat satu bagian selesai. */
      rayakan(){
        M.percik(new Vector3(0,1.1,.2),{jumlah:26,sebar:2.4,naik:3})
        for(const t of [kila,tera]){t.aturRasa('senang');t.lonjak?.()}
        setTimeout(()=>{for(const t of [kila,tera])t.aturRasa('tenang')},1800)
      },
      buang:batal}
  }catch(e){(batal||(()=>M.bongkar()))();throw e}
}
