// Pajangan babak. Mengubah misi `wadah` apa pun menjadi benda 3D yang bisa diangkat, dijatuhkan,
// dikemas dan diputar. Dunia tiap musim hanya menentukan letak dan pemandangan khususnya.
import {Group,Matrix4,Mesh,PlaneGeometry,Quaternion,Vector3,Euler} from './tiga.mjs'
import {modelAlat} from './benda.mjs'
import {kotak,perakit} from './bentuk.mjs'

const {min,max,abs,ceil,sqrt,PI,hypot,cos,sin}=Math,rad=PI/180
const vek=p=>p.isVector3?p.clone():new Vector3(...p)

/**
 * konfig dari dunia musim, semuanya boleh kosong:
 * {
 *   di:[x,y,z], ry                       pusat babak, dipakai bila letak wadah tidak ditulis
 *   kamera:{putar,angkat,tegak:{},rebah:{},titik:[…],wadah:[id]}   wadah: hanya wadah ini yang harus terlihat
 *   wadah:{id:{di,ry,kolom,baris,jarak:[x,z],lapis,skala,slot:[[x,y,z,ry,rx]] atau (i,r,id)=>[x,y,z,ry,rx],alas:'nampan'|'batu'|false,soket:bool}}
 *   tegak:true   benda yang diseret maju sedalam sasarannya. Otomatis bila sasarannya jauh lebih tinggi dari asalnya
 *   tinggal:true   benda yang sudah tersusun tetap di dunia sesudah babak selesai
 *   alat:{id:{di,ry,skala,rupa,warna}}
 *   pasang(P) -> {tampil(r,{kejadian,awal,s,baca}),beres(),lepas()}
 * }
 * P.turun(wadah,dy) menggeser isi satu wadah ke atas atau ke bawah, misalnya nampan yang tertekan beban.
 * P.ikut(wadah,objek) menempelkan isi wadah pada objek dunia yang bergerak, misalnya gerbong atau piringan.
 * P.coba(aksi) mengirim gerakan dari benda dunia sendiri, misalnya tutup peti yang diketuk.
 * lakukan(aksi) dipanggil saat anak bergerak dan mengembalikan hasil dari pemain().
 */
export function pajang(M,{soal,keadaan,konfig={},lakukan,saat=()=>{},tokoh={},bisu=()=>{}}){
  const {gerak,sentuh:S,kam}=M,grup=new Group(),buang=[]
  const {anggota}=M.benda
  grup.name='babak'
  M.adegan.add(grup)
  let s=keadaan,r=soal.pembaca?soal.pembaca(s):null,def=soal.susunan?soal.susunan(s):{benda:{},wadah:{},alat:{},tekan:{}}
  let pilih=null,tutup=false,khusus=null
  const isi=new Map(),alat=new Map(),wadah=new Map(),gelembung=new Map(),pusat=vek(konfig.di||[0,0,0]),putarPusat=(konfig.ry||0)*rad

  // Letak -------------------------------------------------------------------------------------------
  const namaWadah=Object.keys(def.wadah),muat=w=>Number.isFinite(def.wadah[w].muat)?def.wadah[w].muat:Infinity
  const terbesar=new Vector3(.5,.4,.5)
  for(const b of Object.values(def.benda))terbesar.max(M.benda.ukuran(b))
  for(const k of def.kemas||[])terbesar.max(M.benda.ukuran({rupa:k.jadi}))
  let otomatis=0
  for(const w of namaWadah){
    const c={...konfig.wadah?.[w]},banyak=Math.max(1,r?r.banyak(w):0),n=min(muat(w),max(banyak,Number.isFinite(muat(w))?muat(w):8))
    const langkah=c.jarak||[max(.62,terbesar.x+.14),max(.6,terbesar.z+.16)],kolom=c.kolom||(c.slot?(c.slot.length&&typeof c.slot!=='function'?c.slot.length:n):min(n,n<=5?n:ceil(sqrt(n*1.7)))),baris=c.baris||max(1,ceil(min(n,kolom*4)/kolom))
    if(!c.di&&!c.slot){
      // Tanpa letak dari dunia, wadah berbaris dari jauh ke dekat supaya tiap misi selalu bisa dimainkan.
      const z=otomatis;otomatis+=baris*langkah[1]+.55
      c.di=new Vector3(0,0,z).applyAxisAngle(new Vector3(0,1,0),putarPusat).add(pusat).toArray();c.ry=(konfig.ry||0)+(c.ry||0)
    }
    const g=new Group()
    if(c.di){g.position.copy(vek(c.di));g.rotation.y=(c.ry||0)*rad}
    grup.add(g);g.updateMatrixWorld(true)
    const slot=(i,id)=>{
      const q=letakSlot(i,id)
      q.p.y+=W.dy
      if(W.matriks){q.p.applyMatrix4(W.matriks);q.putar=new Quaternion().setFromRotationMatrix(W.matriks)}
      return q
    }
    const letakSlot=(i,id)=>{
      if(c.slot){const f=typeof c.slot==='function',p=f?c.slot(i,r,id):c.slot[min(i,c.slot.length-1)],o=new Vector3(p[0],p[1]+(!f&&i>=c.slot.length?.3*(i-c.slot.length+1):0),p[2]);if(c.di)o.applyMatrix4(g.matrixWorld);return {p:o,ry:((p[3]||0)+(c.di?c.ry||0:0))*rad,rx:(p[4]||0)*rad}}
      const satu=kolom*baris,l=Math.floor(i/satu),j=i%satu,b=Math.floor(j/kolom),k=j%kolom,isiBaris=b<baris-1||Number.isFinite(muat(w))&&muat(w)%kolom===0?kolom:min(kolom,Number.isFinite(muat(w))?((muat(w)-1)%kolom)+1:kolom)
      return {p:new Vector3((k-(isiBaris-1)/2)*langkah[0],(c.tinggi||0)+l*(c.lapis||terbesar.y+.02),(b-(baris-1)/2)*langkah[1]).applyMatrix4(g.matrixWorld),ry:(c.ry||0)*rad,rx:0}
    }
    const W={id:w,c,g,slot,n,kolom,baris,langkah,skala:c.skala||1,tanda:[],dy:0}
    const luas=[kolom*langkah[0]+.12,baris*langkah[1]+.12]
    W.luas=luas
    if(c.alas!==false&&!c.slot){
      const R=perakit(M,{ao:false}),m=c.alas==='batu'?'marmer':'kayu',warna=c.alas==='batu'?undefined:c.warna||'#a9764a'
      R.pasang(m,kotak(luas[0],.09,luas[1],{r:.035}),{y:-.1,warna})
      for(const [x,z,l,d] of [[0,luas[1]/2,luas[0]+.08,.07],[0,-luas[1]/2,luas[0]+.08,.07],[luas[0]/2,0,.07,luas[1]+.08],[-luas[0]/2,0,.07,luas[1]+.08]])R.pasang(m==='kayu'?'kayuGelap':'kuningan',kotak(l,.15,d,{r:.025}),{x,z,y:-.1})
      R.jadi(g,{nama:'alas'})
    }
    // Lingkaran cahaya di tempat yang masih bisa diisi. Terang saat benda diangkat.
    const banyakTanda=c.soket===false?0:min(n,14)
    for(let i=0;i<banyakTanda;i++){
      const t=new Mesh(M.cincinTanah??=new PlaneGeometry(1,1).rotateX(-PI/2),M.pendar({warna:'#ffdf9a',kuat:.3,pola:'cincin'})),q=slot(i)
      t.position.copy(q.p);t.position.y+=.022
      t.scale.setScalar(max(.5,min(langkah[0],langkah[1])*.92)*(c.skala||1))
      t.userData.tanpaPeta=true;t.renderOrder=2
      grup.add(t);W.tanda.push(t)
    }
    const a=slot(0).p,b=slot(max(0,min(n,kolom*baris)-1)).p
    W.tengah=a.clone().add(b).multiplyScalar(.5)
    W.jari=max(.42,a.distanceTo(b)/2+.3)
    wadah.set(w,W)
    S.daftar({id:'w:'+w,jenis:'wadah',nama:def.wadah[w].nama||w,titik:()=>W.tengah,jari:W.jari,utama:-1,aktif:()=>!tutup,
      ketuk:()=>{if(pilih)kirim(pilih,w);else{const x=r?.isi(w).at(-1);if(x&&soal.pembaca)ambil(x)}}})
  }

  // Benda -------------------------------------------------------------------------------------------
  const letak=id=>{const [w,i]=s.b[id],W=wadah.get(w);return W?{...W.slot(i,id),W}:null}
  const hadap=q=>{const h=new Quaternion().setFromEuler(new Euler(q.rx||0,q.ry,0,'YXZ'));return q.putar?h.premultiply(q.putar):h}
  const tengah=x=>x.g.localToWorld(new Vector3(0,(x.g.userData.ukuranKotak?.y||.4)*.5,0))
  function hadirkan(id,awal){
    const b=r.benda(id),g=M.benda.benda({...b,id}),x={id,g,b,berat:['beban','kubus','kantong'].includes(b.rupa)}
    isi.set(id,x);grup.add(g)
    const q=letak(id)
    g.position.copy(q.p);g.quaternion.copy(hadap(q));g.scale.setScalar(q.W.skala);g.userData.ukuran=g.scale.clone()
    if(!awal){g.scale.setScalar(.01);gerak.ke(g,{ukuran:q.W.skala},.4,{ease:'lenting'})}
    const u=g.userData.ukuranKotak
    S.daftar({id:'b:'+id,jenis:'benda',nama:namai(id),titik:()=>tengah(x),jari:max(.24,hypot(u.x,u.y)*.42),utama:1,aktif:()=>!tutup,
      ketuk:()=>pilih===id?bukaAtauLepas(id):pilih&&s.b[id]&&!def.wadah[s.b[id][0]]?.tukar&&soal.aksi(s,{jenis:'pindah',benda:pilih,ke:s.b[id][0]}).state?kirim(pilih,s.b[id][0]):pilih&&def.wadah[s.b[id]?.[0]]?.tukar?kirim(pilih,s.b[id][0],s.b[id][1]):ambil(id),
      sentuhan:ya=>{if(M.diam)return
        if(ya&&!tutup)gerak.dari(.1,k=>{g.scale.setScalar((g.userData.ukuran?.x||1)*(1+.07*k))},{atas:g,saat:'sentuh'}).then(()=>{})
        else gerak.dari(.12,k=>{g.scale.setScalar((g.userData.ukuran?.x||1)*(1.07-.07*k))},{atas:g,saat:'sentuh'})},
      tarik:{mulai:()=>mulaiTarik(x),gerak:p=>tarik(x,p),lepas:p=>jatuhkan(x,p),batal:()=>kembalikan(x)}})
    return x
  }
  function namai(id){
    const b=r.benda(id),w=s.b[id]?.[0]
    return [b.nama||b.rupa,b.label&&!String(b.nama||'').includes(b.label)?b.label:'',def.wadah[w]?'di '+(def.wadah[w].nama||w):'',pilih===id?'dipilih':''].filter(Boolean).join(', ')
  }
  const bisa=(id,ke,slot)=>!!soal.aksi(s,{jenis:'pindah',benda:id,ke,...(slot===undefined?{}:{slot})}).state
  // Wadah yang boleh bertukar tetap menerima walau penuh, juga untuk menyusun ulang isinya sendiri.
  const boleh=(id,w)=>s.b[id]&&(s.b[id][0]!==w&&bisa(id,w)||!!def.wadah[w].tukar&&r.isi(w).some(x=>x!==id&&bisa(id,w,s.b[x][1])))
  function sorot(id){
    for(const W of wadah.values()){
      const ya=id&&boleh(id,W.id),terisi=new Set(r?r.isi(W.id).map(i=>s.b[i][1]):[])
      W.tanda.forEach((t,i)=>{t.material.uniforms.uKuat.value=terisi.has(i)?0:ya?1.15:id?.08:.3;t.visible=t.material.uniforms.uKuat.value>0})
      W.sorot=ya
    }
    M.bangun(1)
  }
  /** Semua benda yang ikut bergerak bila `id` ditarik, misalnya sel yang bergandengan. `id` sendiri selalu pertama. */
  function rombongan(id){
    const dari=s.b[id][0]
    let bawa=def.ikut?.(r,id)||[]
    // Tanpa petunjuk dari naskah, aturannya sendiri yang menjawab: benda mana saja yang pindah bersamanya?
    if(!def.ikut)for(const w of namaWadah){
      if(w===dari)continue
      const b=(soal.aksi(s,{jenis:'pindah',benda:id,ke:w}).kejadian||[]).filter(k=>k.jenis==='pindah'&&k.dari===dari&&!k.tukar).map(k=>k.benda)
      if(b.length>bawa.length)bawa=b
    }
    return [id,...bawa.filter(i=>i!==id&&isi.has(i))]
  }
  const pulang=(x,detik)=>{for(const i of x.bawa||[x.id]){
    const q=s.b[i]&&isi.has(i)&&letak(i)
    if(q){
      const {g}=isi.get(i)
      anggota.rasa(g,'tolak',detik)
      gerak.ke(g,{di:q.p,putar:hadap(q)},M.diam?.1:detik,{ease:'keluar'})
    }
  }}
  function ambil(id){
    if(tutup||!isi.has(id))return
    lepasPilih()
    pilih=id
    const x=isi.get(id)
    x.bawa=rombongan(id)
    x.bawa.forEach((i,n)=>{
      const {g,berat}=isi.get(i)
      anggota.rasa(g,'angkat')
      gerak.ke(g,{di:letak(i).p.clone().add(new Vector3(0,M.diam?.12:berat?.22:.32,0))},M.diam?.08:berat?.24:.18,{ease:'keluar',tunda:n*.02})
    })
    saat('ambil',{id,b:x.b})
    sorot(id);gelembungkan();S.namai('b:'+id,namai(id))
  }
  function lepasPilih(balik=true){
    const id=pilih
    pilih=null
    if(id&&isi.has(id)&&balik)pulang(isi.get(id),.18)
    if(id)S.namai('b:'+id,namai(id))
    sorot(null);gelembungkan()
  }
  function bukaAtauLepas(id){
    const a={jenis:'buka',benda:id}
    if(soal.aksi(s,a).state)coba(a)
    else lepasPilih()
  }
  function kirim(id,w,slot){
    if(s.b[id]?.[0]===w&&slot===undefined)return lepasPilih()
    const h=coba({jenis:'pindah',benda:id,ke:w,...(slot===undefined?{}:{slot})})
    if(h?.tolak!==undefined&&pilih===id)lepasPilih()
  }
  function coba(a){
    if(tutup)return null
    const h=lakukan(a)
    if(h?.tolak!==undefined){
      const x=isi.get(a.benda)||alat.get(a.alat)
      if(x){anggota.rasa(x.g,'tolak',.34);if(!M.diam)gerak.goyang(x.g,{kuat:.12,detik:.34})}
      saat('tolak',{a,alasan:h.tolak})
      if(x&&s.b[a.benda])kembalikan(x)
    }
    return h
  }

  // Seret -------------------------------------------------------------------------------------------
  const v=new Vector3()
  let tinggiTarik=0
  function mulaiTarik(x){
    if(tutup)return false
    if(pilih&&pilih!==x.id)lepasPilih()
    pilih=x.id
    const asal=letak(x.id).p
    x.bawa=rombongan(x.id)
    x.jarak=x.bawa.map(i=>letak(i).p.sub(asal))
    for(const i of x.bawa){const g=isi.get(i).g;anggota.rasa(g,'angkat');gerak.hentikan(g);g.scale.copy(g.userData.ukuran||g.scale)}
    tinggiTarik=letak(x.id).p.y+.55
    saat('ambil',{id:x.id,b:x.b})
    sorot(x.id);gelembungkan()
    x.asal=asal.clone();x.asal.y=tinggiTarik
    x.tegak=konfig.tegak??[...wadah.values()].some(W=>W.sorot&&W.id!==s.b[x.id][0]&&max(W.slot(0).p.y,W.slot(max(0,min(W.n,40)-1)).p.y)>tinggiTarik+1.2)
  }
  /** Sasaran yang tinggi tidak terjangkau lewat bidang datar. Di sana benda maju sedalam sasaran terdekatnya. */
  function titikTegak(x,px,py){
    const d=dekatkan(px,py,x.id,1e9),ke=d?d.slot===undefined?d.W.tengah:d.W.slot(d.slot).p:x.asal
    const a=S.layar(x.asal),b=S.layar(ke),da=hypot(a.x-px,a.y-py),db=hypot(b.x-px,b.y-py),z=S.dalam(x.asal)
    return S.depan(px,py,z+(S.dalam(ke)-z)*da/(da+db||1),v)
  }
  function tarik(x,p){
    // Benda melayang sedikit di atas jari supaya tidak tertutup.
    const py=p.y-(p.sentuh?44:14),q=x.tegak?titikTegak(x,p.x,py):S.bidang(p.x,py,tinggiTarik,v)
    if(!q)return
    const arah=max(-1,min(1,(q.x-x.g.position.x)*3))
    x.g.position.lerp(q,M.diam?1:x.berat?.54:.68)
    for(let n=1;n<x.bawa.length;n++){const g=isi.get(x.bawa[n])?.g;if(g)g.position.lerp(q.copy(x.g.position).addScaledVector(x.jarak[n],.94),.5)}
    const d=dekatkan(p.x,py,x.id)
    anggota.rasa(x.g,d?'dekat':'angkat',Infinity,arah)
    if(d?.W!==x.dekat){x.dekat=d?.W;for(const W of wadah.values())if(W.sorot)for(const t of W.tanda)if(t.visible&&t.material.uniforms.uKuat.value>.1)t.material.uniforms.uKuat.value=W===d?.W?1.9:1.1}
    M.bangun(1)
  }
  function dekatkan(px,py,id,n=max(96,min(150,M.canvas.clientWidth*.24))){
    let baik=null
    for(const W of wadah.values()){
      if(!W.sorot)continue
      const isiSlot=new Map((r?r.isi(W.id):[]).map(i=>[s.b[i][1],i])),bolehTukar=def.wadah[W.id].tukar
      for(let i=0;i<max(1,min(W.n,40));i++){
        if(isiSlot.get(i)===id||isiSlot.has(i)&&!bolehTukar&&W.n>1)continue
        const q=S.layar(W.slot(i).p),d=hypot(q.x-px,q.y-py)
        if(d<n){n=d;baik={W,slot:i}}
      }
      if(s.b[id][0]===W.id)continue
      const q=S.layar(W.tengah),d=max(0,hypot(q.x-px,q.y-py)-W.jari*q.s*.8)
      if(d<n){n=d;baik={W,slot:undefined}}
    }
    return baik
  }
  function jatuhkan(x,p){
    const d=dekatkan(p.x,p.y-(p.sentuh?44:14),x.id)
    x.dekat=null
    if(!d){
      const asal=letak(x.id),q=S.layar(asal.p)
      if(hypot(q.x-p.x,q.y-p.y)<34){kembalikan(x);return}
      // Dilepas di tempat yang menolaknya: katakan alasannya, jangan hanya kembali diam-diam.
      const w=[...wadah.values()].filter(W=>W.id!==s.b[x.id][0]&&!W.sorot).map(W=>{const q=S.layar(W.tengah);return [hypot(q.x-p.x,q.y-p.y+(p.sentuh?44:14))-W.jari*q.s*.8,W.id]}).sort((a,b)=>a[0]-b[0])[0]
      if(w&&w[0]<48)return void coba({jenis:'pindah',benda:x.id,ke:w[1]})
      saat('luput',{id:x.id})
      return kembalikan(x)
    }
    const tepat=d.slot!==undefined&&(def.wadah[d.W.id].tukar||d.W.c.slot||Number.isFinite(muat(d.W.id)))
    const h=coba({jenis:'pindah',benda:x.id,ke:d.W.id,...(tepat?{slot:d.slot}:{})})
    if(!h||h.tolak!==undefined)kembalikan(x)
  }
  function kembalikan(x){
    if(pilih===x.id)pilih=null
    x.dekat=null
    pulang(x,.26)
    sorot(null);gelembungkan()
  }

  // Alat dan tombol ---------------------------------------------------------------------------------
  const daftarAlat=[...Object.entries(def.alat||{}).map(([id,a])=>[id,a,'putar']),...Object.entries(def.tekan||{}).map(([id,a])=>[id,a,'tekan'])]
  daftarAlat.forEach(([id,a,jenis],i)=>{
    const c={...konfig.alat?.[id]},rupa=c.rupa||a.rupa||(jenis==='tekan'?'tombol':'roda')
    const m=(modelAlat[rupa]||modelAlat.roda)(M,{warna:c.warna,tanda:jenis==='putar'?min(21,Math.round(((a.max??1)-(a.min??0))/(a.langkah??1))+1):2,panjang:c.panjang})
    if(c.sembunyi)m.g.visible=false
    if(c.di)m.g.position.copy(vek(c.di))
    else m.g.position.copy(new Vector3((i-(daftarAlat.length-1)/2)*1.5,0,otomatis+.35).applyAxisAngle(new Vector3(0,1,0),putarPusat).add(pusat))
    m.g.rotation.y=(c.ry??konfig.ry??0)*rad
    m.g.scale.setScalar(c.skala||1)
    m.g.traverse(o=>{if(o.isMesh&&!o.userData.tanpaPeta)o.castShadow=o.receiveShadow=true})
    grup.add(m.g);m.g.updateMatrixWorld(true)
    const x={id,g:m.g,m,a,jenis,rupa,c,nilai:s.a?.[id],titik:new Vector3(...m.titik).applyMatrix4(m.g.matrixWorld)}
    alat.set(id,x)
    // Tempelkan di alas, di luar angka jam dan lintasan jarum atau tuas.
    if(!c.sembunyi){
      const [l,t,d]=({jam:[.32,.18,.1],roda:[.48,.14,.4],katup:[.36,.16,.36],geser:[.38,.14,.36],tuas:[.5,.2,.36],tombol:[.62,.16,.72]})[rupa]||[.48,.14,.4]
      anggota.pasang(m.g,new Vector3(l,t,d),new Vector3(0,t/2,0))
    }
    const f=n=>(n-(a.min??0))/((a.max??1)-(a.min??0)||1)
    x.pecah=f
    if(jenis==='putar')m.atur(f(x.nilai),x.nilai)
    const dua=(a.max??1)-(a.min??0)===(a.langkah??1)
    x.dua=dua
    const ubah=n=>coba({jenis:'putar',alat:id,nilai:s.a[id]+n*(a.langkah??1)})
    const tekan=()=>{if(jenis==='tekan'){gerak.dari(.22,k=>m.atur(sin(k*PI)),{ease:'rata',atas:m.g,saat:'tekan'});coba({jenis:'tekan',alat:id})}else if(dua)ubah(s.a[id]>=(a.max??1)?-1:1)}
    let asal=0,lama=0
    S.daftar({id:'a:'+id,jenis:'alat',nama:a.nama||id,titik:()=>x.titik,jari:(m.jari||.5)*(c.skala||1),utama:1,aktif:()=>!tutup,
      ketuk:(cara,p)=>{if(jenis==='tekan'||dua)return tekan();const q=S.layar(x.titik);ubah(cara==='kunci'||p.x>=q.x?1:-1)},
      ...(jenis==='putar'?{tarik:{mulai(){if(a.kunci?.(r)){ubah(1);return false}asal=s.a[id];lama=0},gerak(p){const n=Math.round((p.dx-p.dy*.6)/30);if(n!==lama){lama=n;const t=min(a.max??1,max(a.min??0,asal+n*(a.langkah??1)));if(t!==s.a[id])coba({jenis:'putar',alat:id,nilai:t})}}}}:{})})
    if(jenis==='putar'&&!dua&&c.tombol!==false){
      gel('kurang:'+id,'−','Kurangi '+(a.nama||id),()=>x.titik,()=>ubah(-1),{geser:[-1,0],jari:(m.jari||.5)*(c.skala||1),kelas:'pt-bulat'})
      gel('tambah:'+id,'+','Tambah '+(a.nama||id),()=>x.titik,()=>ubah(1),{geser:[1,0],jari:(m.jari||.5)*(c.skala||1),kelas:'pt-bulat'})
    }
  })

  // Gelembung tombol di atas benda ------------------------------------------------------------------
  function gel(id,teks,nama,titik,klik,{geser=[0,-1],jari=.5,kelas=''}={}){
    let g=gelembung.get(id)
    if(!g){
      const el=document.createElement('button')
      el.type='button';el.className='pt-gelembung '+kelas;el.dataset.id=id
      el.addEventListener('click',e=>{e.preventDefault();M.bangun(20);if(!tutup)gelembung.get(id)?.klik()})
      M.lapisan.append(el)
      g={el};gelembung.set(id,g)
    }
    Object.assign(g,{titik,klik,geser,jari})
    if(g.el.textContent!==teks){g.el.textContent=teks;g.lebar=0}
    g.el.setAttribute('aria-label',nama)
  }
  const buangGel=id=>{gelembung.get(id)?.el.remove();gelembung.delete(id)}
  function gelembungkan(){
    if(!r)return
    for(const W of wadah.values()){
      const id='kemas:'+W.id,a={jenis:'kemas',wadah:W.id},k=def.kemas?.length&&!tutup&&soal.aksi(s,a).state
      if(k){const n=def.kemas.find(k=>(!k.di||k.di.includes(W.id))&&r.isi(W.id).filter(i=>r.benda(i).rupa===k.dari).length>=k.banyak);gel(id,`Kemas ${n?.banyak||''}`.trim(),`Kemas ${n?.banyak||''} menjadi ${n?.nama||n?.jadi||'satu'}`,()=>W.tengah,()=>coba(a),{jari:konfig.wadah?.[W.id]?.kemas??W.jari*.6})}
      else buangGel(id)
    }
    if(pilih&&isi.has(pilih)&&soal.aksi(s,{jenis:'buka',benda:pilih}).state){const x=isi.get(pilih);gel('buka','Buka','Buka '+(x.b.nama||x.b.rupa),()=>tengah(x),()=>coba({jenis:'buka',benda:x.id}),{jari:.4})}
    else buangGel('buka')
  }
  // Pasangan −/+ berdiri di kiri dan kanan alatnya, atau bergeser mengitarinya bila di sana ada alat, benda atau
  // tombol lain. Letak lama dipertahankan selama masih lega supaya tombolnya tidak berpindah-pindah.
  const keliling=[[[-1,0],[1,0]],[[-.84,.62],[.84,.62]],[[-.84,-.62],[.84,-.62]],[[0,1],[0,-1]],[[-.8,.7],[.8,-.7]],[[-.8,-.7],[.8,.7]]]
  function kelilingi(){
    const L=M.canvas.clientWidth,T=M.canvas.clientHeight,A=M.kam.aman,halang=[],pasang=[]
    for(const a of alat.values()){
      const h={dekat:38,...S.layar(a.titik)},kurang=gelembung.get('kurang:'+a.id),tambah=gelembung.get('tambah:'+a.id)
      halang.push(h)
      if(kurang&&tambah){const j=tambah.jari*h.s+30;pasang.push({a,h,kurang,tambah,di:c=>c.map(([x,y])=>[h.x+x*j,h.y+y*j])})}
    }
    if(!pasang.length)return
    for(const x of isi.values())halang.push({dekat:30,...S.layar(tengah(x))})
    for(const p of pasang)p.titik=p.di(p.a.keliling||=keliling[0])
    const lega=(p,titik)=>{
      let n=1
      for(const [x,y] of titik){
        if(x<30||x>L-30||y<74||(A.kiri>40?x<A.kiri+26&&y>T-190:y>T-A.bawah-24))n=min(n,.3)
        for(const o of halang)if(o!==p.h)n=min(n,hypot(o.x-x,o.y-y)/o.dekat)
        for(const o of pasang)if(o!==p)for(const [u,v] of o.titik)n=min(n,hypot(u-x,v-y)/52)
      }
      return n
    }
    // Pindah hanya bila jelas lebih lega, dengan memperhitungkan letak semua pasangan lain.
    for(let kali=0;kali<2;kali++)for(const p of pasang){
      let n=lega(p,p.titik)
      if(n>=1)continue
      n+=.12
      for(const c of keliling){const t=p.di(c),m=lega(p,t);if(m>n){n=m;p.a.keliling=c;p.titik=t}}
    }
    for(const p of pasang)[p.kurang.geser,p.tambah.geser]=p.a.keliling
  }
  function tataGel(){
    if(gelembung.size>1)kelilingi()
    const L=M.canvas.clientWidth,T=M.canvas.clientHeight,rapat=[]
    for(const [id,g] of gelembung){
      const q=S.layar(g.titik()),j=g.jari*q.s+30
      let x=max(30,min(L-30,q.x+g.geser[0]*j)),y=max(74,min(T-30,q.y+g.geser[1]*j))
      if(id.startsWith('kemas:')){
        // Dua wadah yang bersebelahan bisa siap dikemas bersamaan. Tombol yang bertumpuk naik satu tingkat.
        g.lebar||=g.el.offsetWidth
        x=max(g.lebar/2+6,min(L-g.lebar/2-6,x))
        const kena=()=>rapat.some(r=>abs(r.x-x)<(r.lebar+g.lebar)/2+6&&abs(r.y-y)<54)
        const asal=y
        while(kena()&&y>=128)y-=54
        if(kena())for(y=asal;kena()&&y<T-84;)y+=54
        rapat.push({x,y,lebar:g.lebar})
      }
      g.el.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`
      const a=id.includes(':')&&alat.get(id.split(':')[1])
      if(a){const n=id.startsWith('tambah')?1:-1,h=soal.aksi(s,{jenis:'putar',alat:a.id,nilai:s.a[a.id]+n*(a.a.langkah??1)});g.el.disabled=tutup||!h.state}
    }
  }
  buang.push(M.sebelumGambar(tataGel))

  // Perubahan keadaan -------------------------------------------------------------------------------
  const barisan=[]
  let akibat=Promise.resolve(0)
  function tampil(baru,kejadian=[],{langsung=false}={}){
    const lama=s
    if(pilih&&isi.has(pilih))for(const id of isi.get(pilih).bawa||[pilih])anggota.rasa(isi.get(id).g,'')
    s=baru
    r=soal.pembaca?soal.pembaca(s):null
    if(soal.susunan)def=soal.susunan(s)
    pilih=null
    let lamanya=0,urut=0
    if(r){
      const luar=new Set(r.luar()),kemasan=kejadian.find(k=>k.jenis==='kemas'),dibuka=kejadian.find(k=>k.jenis==='buka')
      for(const [id,x] of [...isi]){
        if(luar.has(id))continue
        // Masuk ke dalam kemasan: berkumpul dulu, baru menghilang.
        isi.delete(id);S.hapus('b:'+id)
        const ke=s.b[id]&&s.b[s.b[id][0]]?letak(s.b[id][0])?.p:null
        if(ke&&!langsung)gerak.ke(x.g,{di:ke.clone().add(new Vector3(0,.2,0)),ukuran:.05},.34,{ease:'masuk'}).then(()=>grup.remove(x.g))
        else if(!langsung)gerak.ke(x.g,{ukuran:.01},.2,{ease:'masuk'}).then(()=>grup.remove(x.g))
        else grup.remove(x.g)
      }
      for(const id of luar){
        const q=letak(id)
        if(!q)continue
        let x=isi.get(id)
        if(!x){
          x=hadirkan(id,langsung)
          if(!langsung){
            const asal=dibuka&&lama.b[dibuka.benda]?wadah.get(lama.b[dibuka.benda][0])?.slot(lama.b[dibuka.benda][1],dibuka.benda).p:null
            if(asal){x.g.position.copy(asal);gerak.hentikan(x.g);x.g.scale.setScalar(q.W.skala*.4);x.g.userData.ukuran=new Vector3().setScalar(q.W.skala);gerak.lompat(x.g,q.p,{ukuran:q.W.skala,putar:hadap(q),detik:.42,tunda:.02*urut++})}
            else if(kemasan?.jadi===id){gerak.hentikan(x.g);x.g.scale.setScalar(.01);gerak.ke(x.g,{ukuran:q.W.skala},.42,{ease:'lenting',tunda:.3});M.percik?.(q.p.clone().add(new Vector3(0,.3,0)),{jumlah:12,tunda:.3});lamanya=max(lamanya,.45)}
          }
          continue
        }
        const pindah=x.g.position.distanceTo(q.p)>.012||lama.b[id]?.[0]!==s.b[id][0]
        if(langsung){gerak.hentikan(x.g);x.g.position.copy(q.p);x.g.quaternion.copy(hadap(q));x.g.scale.setScalar(q.W.skala);x.g.userData.ukuran=x.g.scale.clone()}
        else if(pindah){
          const dekat=x.g.position.distanceTo(q.p)<.9&&x.g.position.y>q.p.y+.2
          const t=.05*urut++
          const detik=M.diam?.14:dekat?.3:x.berat?.4:.36
          anggota.rasa(x.g,'angkat',t+detik)
          gerak.lompat(x.g,q.p,{putar:hadap(q),ukuran:q.W.skala,tunda:t,detik,tinggi:M.diam?0:dekat?.05:x.berat?.22:undefined,
            mendarat:()=>{anggota.rasa(x.g,'senang',.26);saat('mendarat',{id,b:x.b,ke:s.b[id]?.[0]});if(!M.diam)M.percik?.(q.p,{jenis:'debu',jumlah:5,sebar:.8,naik:.35,umur:.45,ukuran:.8,warna:['#e8d9bb','#d9c7a4']})}})
          lamanya=max(lamanya,t+detik*.8)
        }
        x.b=r.benda(id)
        S.namai('b:'+id,namai(id))
      }
    }
    for(const x of alat.values()){
      if(kejadian.some(k=>k.alat===x.id))anggota.rasa(x.g,'senang',.32)
      if(x.jenis!=='putar'||s.a[x.id]===x.nilai)continue
      const a=x.nilai,b=s.a[x.id]
      x.nilai=b
      if(langsung)x.m.atur(x.pecah(b),b)
      else{gerak.dari(.26,k=>{const n=a+(b-a)*k;x.m.atur(x.pecah(n),n)},{ease:'lenting',atas:x.g,saat:'putar'});saat('putar',{id:x.id,rupa:x.rupa,nilai:b})}
    }
    sorot(null);gelembungkan();S.segarkan()
    const lapor=()=>khusus?.tampil?.(r||s,{kejadian,awal:langsung,s,baca:soal.baca?.(s)||{}})
    // Dunia boleh mengembalikan berapa detik lagi akibatnya selesai terlihat. Umpan dan tanda beres menunggunya.
    const detik=d=>!langsung&&typeof d==='number'&&d>0?(M.diam?min(.3,d):d):0
    if(langsung||!lamanya)akibat=Promise.resolve(detik(lapor()))
    else{akibat=gerak.jeda(lamanya).then(()=>detik(lapor()));barisan.push(akibat)}
    return lamanya
  }

  /** Bayangan benda memperlihatkan satu gerakan tanpa melakukannya. */
  async function contoh(a){
    if(!a)return
    const id=a.benda||a.alat
    if(a.jenis==='pindah'&&isi.has(id)){
      // Kalau satu tarikan membawa beberapa benda, semua bayangannya ikut terbang.
      const semua=(soal.aksi(s,a).kejadian||[]).filter(k=>k.jenis==='pindah'&&!k.tukar&&isi.has(k.benda)).slice(0,10)
      if(!semua.length)semua.push({benda:id,ke:a.ke,slot:a.slot??(r?.kosong(a.ke)??0)})
      const awan=M.bahan('lampu',{warna:'#fff3cf',pancar:'#ffcf70',terang:.9})
      const hantu=semua.map(k=>{
        const x=isi.get(k.benda),g=x.g.clone(true)
        g.userData={...x.g.userData};grup.add(g)
        g.traverse(o=>{if(o.isMesh&&!o.userData.tanpaPeta){o.material=awan;o.castShadow=false}})
        return {x,g,q:wadah.get(k.ke).slot(max(0,k.slot??0),k.benda)}
      })
      for(let i=0;i<2&&!tutup;i++){
        await Promise.all(hantu.map(({x,g,q},n)=>{
          g.position.copy(x.g.position);g.scale.copy(x.g.scale).multiplyScalar(1.04)
          gerak.goyang(x.g,{kuat:.1,detik:.5})
          return gerak.lompat(g,q.p,{detik:.95,putar:hadap(q),tunda:n*.05})
        }))
        M.percik?.(hantu[0].q.p,{jumlah:6,sebar:.7,naik:1})
        await gerak.jeda(.25)
      }
      for(const {g} of hantu)grup.remove(g)
    }else{
      const x=alat.get(id),W=a.wadah?wadah.get(a.wadah):null,b=isi.get(id),p=x?.titik||W?.tengah||(b&&tengah(b))
      if(!p)return
      const o=x?.g||b?.g
      for(let i=0;i<2&&!tutup;i++){M.percik?.(p,{jumlah:8,sebar:.8,naik:1.2});if(o)await gerak.goyang(o,{kuat:.16,detik:.6,kali:2});else await gerak.jeda(.6)}
      const el=[...gelembung].find(([k])=>k===(a.jenis==='kemas'?'kemas:'+a.wadah:a.jenis==='putar'?(a.nilai>s.a[a.alat]?'tambah:':'kurang:')+a.alat:'buka'))?.[1].el
      if(el){el.classList.add('pt-ajak');setTimeout(()=>el.classList.remove('pt-ajak'),1800)}
    }
  }

  function titik(){
    const p=[]
    const pilihan=konfig.kamera?.wadah
    for(const W of wadah.values()){if(pilihan&&!pilihan.includes(W.id))continue;const n=max(1,min(W.n,W.kolom*W.baris));for(const i of new Set([0,min(n-1,W.kolom-1),n-1])){const q=W.slot(i).p;p.push(q.clone().add(new Vector3(-.3,0,.3)),q.clone().add(new Vector3(.3,.55,-.3)))}}
    for(const x of alat.values())if(!pilihan||pilihan.includes(x.id))p.push(x.titik.clone().add(new Vector3(-.5,-.5,0)),x.titik.clone().add(new Vector3(.5,.5,0)))
    for(const q of konfig.kamera?.titik||[])p.push(vek(q))
    return p.length?p:[pusat.clone(),pusat.clone().add(new Vector3(1,1,1))]
  }

  /** Geser isi satu wadah naik atau turun bersama dudukannya. */
  function turun(w,dy,detik=.45,ease='pantul'){
    const W=wadah.get(w),a=W.dy
    if(Math.abs(a-dy)<1e-4)return
    const isiKini=()=>r?r.isi(w).map(id=>isi.get(id)?.g).filter(Boolean):[]
    if(!detik){for(const g of isiKini())g.position.y+=dy-a;W.dy=dy;return}
    const bergerak=isiKini()
    let lalu=0
    return gerak.dari(detik,k=>{const n=(dy-a)*k;for(const g of bergerak)g.position.y+=n-lalu;for(const t of W.tanda)t.position.y+=n-lalu;lalu=n;W.dy=a+n},{ease,atas:W,saat:'turun'})
  }

  /** Isi wadah menempel pada objek dunia: saat gerbong berjalan, muatannya ikut, dan tetap ikut sesudah babak selesai. */
  function ikut(w,obj){
    const W=wadah.get(w)
    obj.updateWorldMatrix(true,false)
    const asal=obj.matrixWorld.clone().invert(),lalu=obj.matrixWorld.clone(),d=new Matrix4()
    W.induk=obj
    const f=()=>{
      obj.updateWorldMatrix(true,false)
      if(lalu.equals(obj.matrixWorld))return
      d.copy(lalu).invert().premultiply(obj.matrixWorld)
      lalu.copy(obj.matrixWorld)
      W.matriks=obj.matrixWorld.clone().multiply(asal)
      for(const id of r?r.isi(w):[]){const g=isi.get(id)?.g;if(g&&pilih!==id)g.applyMatrix4(d)}
      for(const t of W.tanda)t.applyMatrix4(d)
      W.g.applyMatrix4(d);W.tengah.applyMatrix4(d)
    }
    const h=M.tiapTokoh(f);buang.push(h)
    return f
  }

  const P={M,grup,soal,gerak,tokoh,konfig,turun,coba,ikut,
    benda:id=>isi.get(id)?.g,alat:id=>alat.get(id)?.g,slot:(w,i=0)=>wadah.get(w).slot(i),titikWadah:w=>wadah.get(w).tengah,
    get s(){return s},get r(){return r},
    rakit:(isiRakit,o)=>{const R=perakit(M,{ao:false}),g=new Group();isiRakit(R);R.jadi(g,{diam:false,...o});grup.add(g);return g},
    tiap:f=>{const h=M.tiapTokoh(f);buang.push(h);return h}}
  if(r)for(const id of r.luar())hadirkan(id,true)
  khusus=konfig.pasang?.(P)||null
  if(khusus?.lepas)buang.push(()=>khusus.lepas())
  khusus?.tampil?.(r||s,{kejadian:[],awal:true,s,baca:soal.baca?.(s)||{}})
  sorot(null);gelembungkan();S.segarkan()

  return {grup,tampil,contoh,titik,kirim:coba,get akibat(){return akibat},
    get pilih(){return pilih},get r(){return r},lepasPilih,
    slot:(w,i)=>wadah.get(w).slot(i??max(0,r?.kosong(w)??0)).p,
    terbingkai:w=>!konfig.kamera?.wadah||konfig.kamera.wadah.includes(w),
    bingkai(langsung){kam.bingkai(titik,{angkat:30,...konfig.kamera},langsung)},
    kunci(ya){tutup=ya;if(ya)lepasPilih();for(const g of gelembung.values())g.el.hidden=ya;if(!ya)gelembungkan();S.segarkan()},
    /** Semua benda melonjak bergiliran saat percobaan selesai. */
    async rayakan(){
      tutup=true
      sorot(null);for(const W of wadah.values())for(const t of W.tanda)t.visible=false
      for(const id of [...gelembung.keys()])buangGel(id)
      await Promise.all(barisan)
      const semua=[...isi.values()].filter(x=>x.g.visible)
      for(const x of [...semua,...alat.values()])anggota.rasa(x.g,'senang',.75)
      if(!M.diam)semua.slice(0,16).forEach((x,i)=>{gerak.lompat(x.g,x.g.position.clone(),{tinggi:x.berat?.12:.22,detik:.42,tunda:i*.035})})
      const p=new Vector3()
      for(const W of wadah.values())p.add(W.tengah)
      if(wadah.size&&!M.diam)M.percik?.(p.multiplyScalar(1/wadah.size).add(new Vector3(0,.8,0)),{jumlah:26,sebar:2.6,naik:3.4,umur:1.1})
      await khusus?.beres?.()
      await gerak.jeda(.75)
    },
    /** Lepaskan babak tetapi tinggalkan bendanya di dunia. Mengembalikan fungsi untuk menyingkirkannya nanti. */
    tinggalkan(){
      const tetap=[]
      for(const W of wadah.values()){
        for(const id of r?r.isi(W.id):[]){const g=isi.get(id)?.g;if(!g)continue;gerak.hentikan(g);const q=letak(id);g.position.copy(q.p);g.quaternion.copy(hadap(q));g.scale.setScalar(q.W.skala);tetap.push([g,W.induk])}
        if(W.g.children.length)tetap.push([W.g,W.induk])
      }
      const wadahSisa=new Group()
      wadahSisa.name='sisa babak'
      M.adegan.add(wadahSisa)
      grup.updateMatrixWorld(true)
      for(const [g,induk] of tetap)(induk||wadahSisa).attach(g)
      this.lepas()
      return ()=>{for(const [g] of tetap)g.removeFromParent();M.adegan.remove(wadahSisa);M.bangun(1)}
    },
    lepas(){
      tutup=true
      for(const f of buang.reverse())f()
      for(const id of [...gelembung.keys()])buangGel(id)
      S.bersihkan(['benda','wadah','alat'])
      M.adegan.remove(grup)
      grup.traverse(o=>{if(o.isMesh&&o.userData.sendiri)o.geometry.dispose()})
      M.bangun(1)
    }}
}
