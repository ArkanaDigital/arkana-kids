// Rangka game Ruang & Bentuk dan IPA lanjutan: urutan soal, suara, petunjuk jari, geser, ketuk, putar dan pilihan.
// Isi tiap game satu berkas di karya/. Soalnya di karya-soal-*.mjs supaya bisa dihitung ulang oleh uji.
import {Vector3} from '../petualangan/mesin/tiga.mjs'
import {aman} from '../bonus/game/alat.mjs'
import {jari} from './jari.mjs'
import {ambilSoal} from './karya-suara.mjs'

const {max,min,hypot,round,PI,atan2,abs}=Math
const V=p=>p.isVector3?p:new Vector3(...p)

export async function mount(alat,L,ctx){
  const {id}=ctx,{bunyi,sound,signal,ikon,escapeText}=alat,tegak=innerHeight>innerWidth*1.05,rendah=innerHeight<430
  const [game,isi]=await Promise.all([import('./karya/'+id.toLowerCase()+'.mjs'),ambilSoal(id)])
  if(signal.aborted)return
  const opsi=game.panggung({tegak,rendah})
  const D=await alat.dunia(L,{suasana:'pagi',longgar:1.01,aman:aman(innerWidth<350?140:118,opsi.bawah||96),...opsi})
  if(!D)return
  const {M}=D,semua=isi.babak.flatMap((b,k)=>b.soal.map((s,n)=>({...s,k,n})))
  let ke=semua[ctx.state.soal]?ctx.state.soal:0,mati=false,aksi=null,ucapan=0,lanjut=null,sisa=[],sisaBabak=[],sentuh=0,contohKini=null
  const buang=a=>{for(const f of a.splice(0).reverse())f?.()}

  L.bawah.innerHTML='<div class="kr-isi"></div><div class="bn-jejak kr-jejak" aria-hidden="true"></div><div class="bn-pilihan bh-satu kr-dasar"><button data-petunjuk>'+ikon('lampu',24)+' Petunjuk</button><button data-lanjut class="bh-lanjut" hidden>'+ikon('main',24)+' Lanjut</button></div>'
  L.el.insertAdjacentHTML('beforeend','<p class="ks-babak kr-plang" hidden></p>')
  L.bawah.classList.add('kr-bawah')
  const q=s=>L.bawah.querySelector(s),wadah=q('.kr-isi'),plang=L.q('.ks-babak')
  const jejak=()=>{q('.kr-jejak').innerHTML=semua.map((s,i)=>`<i class="${i<ke?'ya':''}${s.n||!i?'':' kr-sela'}"></i>`).join('')}
  L.bawah.addEventListener('click',e=>{
    if(e.target.closest('[data-petunjuk]')){sound.prepare?.();tunjukkan()}
    if(e.target.closest('[data-lanjut]'))lanjut?.()
  },{signal})

  // Titik bisa berupa tempat di dunia, titik layar, atau tombol.
  const layar=p=>p&&(p.isVector3?D.diLayar(p):p.length===3?D.diLayar(V(p)):p)
  const urai=l=>{
    if(!l)return null
    if(l.tombol){const b=L.el.querySelector(l.tombol);if(!b||b.disabled)return null;const r=b.getBoundingClientRect();return {dari:[r.x+r.width/2,r.y+r.height/2],tombol:l.tombol}}
    return {dari:layar(l.dari),ke:l.ke?layar(l.ke):null}
  }
  function tunjukkan(){
    const l=urai(aksi?.langkah?.())
    if(!l)return
    contohKini?.()
    const r=L.el.getBoundingClientRect(),e=document.createElement('div'),[x,y]=[l.dari[0]-r.left,l.dari[1]-r.top],[x1,y1]=l.ke?[l.ke[0]-r.left,l.ke[1]-r.top]:[x,y]
    e.className='ks-jari';e.innerHTML=jari;L.el.append(e)
    const T=(p,q,s)=>`translate(${p-14}px,${q-4}px) scale(${s})`
    const a=e.animate?.(l.ke?[{opacity:0,transform:T(x,y,1.25)},{opacity:1,transform:T(x,y,1),offset:.18},{opacity:1,transform:T(x1,y1,1),offset:.8},{opacity:0,transform:T(x1,y1,1.2)}]:
      [{opacity:0,transform:T(x,y,1.3)},{opacity:1,transform:T(x,y,1.15),offset:.3},{opacity:1,transform:T(x,y,.92),offset:.5},{opacity:1,transform:T(x,y,1.12),offset:.7},{opacity:0,transform:T(x,y,1.2)}],{duration:l.ke?1900:1300,iterations:2,easing:'ease-in-out'})
    const habis=contohKini=()=>{a?.cancel();e.remove();if(contohKini===habis)contohKini=null}
    if(a)a.onfinish=habis;else setTimeout(habis,2600)
  }
  const pegang=()=>{sentuh=performance.now();contohKini?.()}
  L.el.addEventListener('pointerdown',pegang,{signal,capture:true})
  // Anak yang diam lama di awal babak diberi contoh tanpa diminta.
  const jam=setInterval(()=>{if(!document.hidden&&aksi&&semua[ke]&&!semua[ke].n&&performance.now()-sentuh>9000&&!contohKini&&!M.uji){sentuh=performance.now();tunjukkan()}},1000)

  const P={D,M,L,id,tegak,rendah,bunyi,sound,isi,Vector3,signal,
    get mati(){return mati||signal.aborted},
    /** Dijalankan saat soal ini selesai atau game ditutup. */
    sisa(...f){sisa.push(...f)},
    /** Panggung satu babak: dibangun sekali, dibongkar saat babak berganti. */
    get semuaKe(){return ke},
    sekali(fn){const k=semua[ke].k;if(P.babakKini!==k){P.babakKini=k;P.meja=fn(semua[ke].n)||{}}return P.meja},
    sisaBabak(...f){sisaBabak.push(...f)},
    /** Benda milik soal ini. tetap: milik babak. */
    rakit(fn,letak,{tetap=false,induk}={}){const g=D.rakit(fn,letak,induk);(tetap?sisaBabak:sisa).push(()=>D.hapus(g));return g},
    pakai(g,[x,y,z],o,{tetap=false}={}){D.tambah(g,[x,y,z],o);(tetap?sisaBabak:sisa).push(()=>D.hapus(g));return g},
    tulis(teks,[x,y,z],{tetap=false,rx=0,ry=0,induk=D.isi,...o}={}){const t=M.angka.tulisan(teks,o);t.position.set(x,y,z);t.rotation.set(rx,ry,0);induk.add(t);(tetap?sisaBabak:sisa).push(()=>{t.removeFromParent();t.material.dispose()});return t},
    pendar(...a){const f=D.pendar(...a);sisa.push(f);return f},
    baris:k=>typeof k==='string'?isi.baris[k]:k,
    /** Ucapkan satu atau beberapa baris berurutan. Panggilan baru menghentikan yang lama. */
    async kata(...kode){const g=++ucapan;for(const k of kode.flat().filter(Boolean)){const b=P.baris(k);if(!b)throw Error('Baris '+id+' '+k);if(await L.ucap(b)===false||g!==ucapan)return false}return true},
    /** Penjelasan setelah berhasil. Anak boleh langsung menekan Lanjut. */
    async cerita(...kode){
      aksi={langkah:()=>({tombol:'[data-lanjut]'})}
      q('[data-petunjuk]').hidden=true;q('[data-lanjut]').hidden=false
      await Promise.race([P.kata(...kode).then(ya=>ya===false?new Promise(()=>{}):L.tidur(250)),new Promise(r=>{lanjut=r}),new Promise(r=>signal.addEventListener('abort',r,{once:true}))])
      lanjut=null;q('[data-petunjuk]').hidden=false;q('[data-lanjut]').hidden=true;aksi=null;L.diam();ucapan++
    },
    hore(p,{jumlah=14}={}){sound.play('right');if(p)M.percik(V(p).clone(),{jumlah,sebar:1.6,naik:2.2});for(const s of ['kila','tera'])if(D.tokoh[s]?.akar.visible)D.senang(s,1)},
    keliru(kode){bunyi.main('klik',{kuat:.4});if(kode)P.kata(kode)},
    jeda:ms=>L.tidur(ms/(M.laju||1)),
    bingkai(titik,o){D.bingkai(titik,o)},
    wadah,
    /** Kerjakan satu giliran anak. atur(beres) memasang kendali dan mengembalikan {langkah,keliru}. */
    giliran(atur){return new Promise(ok=>{const beres=x=>{aksi=null;ok(x)};sisa.push(()=>ok());aksi=atur(beres)||null})},

    /**
     * Barang dipindahkan ke tujuan dengan geser, atau ketuk barang lalu ketuk tempatnya.
     * barang [{g,…}], tujuan [{di:[x,y,z],r,…}], cocok(b,t) → true atau kode kalimat, taruh(b,t) menggerakkan dan menyelesaikan.
     */
    seret({barang,tujuan,cocok,taruh,cukup=barang.length,bidang,ketukBarang,angkat=.28,jangkau=70,batas,bolehPindah=false,satuSatu=true}){
      return P.giliran(beres=>{
        let sudah=0,sibuk=0,pilihan=barang.length===1?barang[0]:null,cincin=null
        const bebas=()=>tujuan.filter(t=>!t.isi||!satuSatu),letak=t=>V(typeof t.di==='function'?t.di():t.di)
        const tandai=b=>{cincin?.();cincin=null;pilihan=b;if(b&&!b.lepas){const p=D.kotak(b.g),c=p.getCenter(new Vector3());cincin=D.pendar(c.x,p.min.y+.04,c.z,max(.35,(p.max.x-p.min.x)*.85),{pola:'cincin',kuat:1.6,warna:'#ffe08a'})}}
        const coba=async(b,t,kembali)=>{
          if(b.selesai||sibuk>2)return
          const h=cocok(b,t)
          if(h!==true){kembali?.();P.keliru(h);return}
          cincin?.();cincin=null
          b.selesai=true;t.isi=b;sudah++;sibuk++;D.atur(b.g,null)
          sound.play('place');await taruh(b,t,sudah);sibuk--
          if(P.mati)return
          if(sudah>=cukup){if(!sibuk)beres()}
          else{const s=barang.filter(b=>!b.selesai);tandai(s.length===1&&!ketukBarang?s[0]:null)}
        }
        const dekat=(x,y,lebih=1)=>{
          let hasil=null,d0=max(58,min(innerWidth,innerHeight)*.13)*lebih
          for(const t of bebas()){const [a,b]=D.diLayar(letak(t)),d=hypot(a-x,b-y)-(t.r||0);if(d<d0){d0=d;hasil=t}}
          return hasil
        }
        for(const b of barang)if(!b.selesai)D.atur(b.g,{jangkau,jika:()=>!b.selesai,
          ketuk(){sound.play('take');if(ketukBarang)return ketukBarang(b);tandai(b);M.gerak.dari(.35,(_,k)=>{b.g.position.y=(b.y0??=b.g.position.y)+.16*Math.sin(k*PI)},{atas:b.g});const s=bebas();if(s.length===1)coba(b,s[0])},
          tarik:{bidang,angkat,batas,mulai(){sound.play('take');cincin?.();cincin=null;b.mulai?.()},
            lepas(p,{kembali,e}){const t=dekat(e.clientX,e.clientY);if(t)coba(b,t,kembali);else{kembali();sound.play('place')}}}})
        D.ketukKosong=e=>{const t=dekat(e.clientX,e.clientY,.9);if(t&&pilihan&&!pilihan.selesai)coba(pilihan,t)}
        sisa.push(()=>{D.ketukKosong=null;cincin?.();for(const b of barang)D.atur(b.g,null)})
        const pasangan=ya=>{for(const b of barang)if(!b.selesai)for(const t of bebas())if((cocok(b,t)===true)===ya)return {dari:D.pusat(b.g),ke:letak(t)};return null}
        return {langkah:()=>sibuk?null:P.sebelum?.()||pasangan(true),keliru:()=>sibuk?null:pasangan(false)}
      })
    },
    /** Ketuk sasaran. Yang benar ditandai lewat benar(s). kena(s) dipanggil untuk tiap sasaran benar. */
    ketuk({sasaran,benar=()=>true,kena,perlu=sasaran.filter(benar).length,salah,jangkau=60}){
      return P.giliran(beres=>{
        let n=0
        for(const s of sasaran)D.atur(s.g,{jangkau,ketuk:async()=>{
          if(s.sudah||n>=perlu)return
          if(!benar(s)){P.keliru(typeof salah==='function'?salah(s):salah);s.goyang?.();return}
          s.sudah=true;n++;sound.play('take');await kena?.(s,n)
          if(n>=perlu&&!P.mati)beres(s)
        }})
        sisa.push(()=>{for(const s of sasaran)D.atur(s.g,null)})
        const cari=ya=>{const s=sasaran.find(s=>!s.sudah&&!!benar(s)===ya);return s&&{dari:s.titik?V(s.titik):D.pusat(s.g)}}
        return {langkah:()=>cari(true),keliru:()=>cari(false)}
      })
    },
    /**
     * Putar benda dengan jari mengelilingi pusatnya. sudut() dan atur(derajat) memakai derajat; ambil membulatkan ke langkahnya.
     * bidang: 'datar' (dilihat dari atas) atau 'tegak' (menghadap kamera). benar(d) menentukan selesai.
     */
    putar({pusat,sudut,atur,langkah=15,benar,sasaran,pegangan,salah,bidang='datar',r=1,jangkau=150,batas,tombol}){
      return P.giliran(beres=>{
        let kunci=false,mula=0,asal=0
        const c=()=>V(typeof pusat==='function'?pusat():pusat)
        // Searah jarum jam positif bila arah:-1 dipakai oleh pemanggil; di sini sudut matematika pada layar dunia.
        const arah=(x,y)=>{
          const p=c(),[a,b]=D.diLayar(p)
          if(bidang==='tegak')return atan2(b-y,x-a)*180/PI
          const s=D.bidik({clientX:x,clientY:y}),t=(p.y-s.origin.y)/s.direction.y
          return atan2(-(s.origin.z+s.direction.z*t-p.z),s.origin.x+s.direction.x*t-p.x)*180/PI
        }
        const bulat=d=>round(d/langkah)*langkah
        const selesai=async tenang=>{const d=bulat(sudut());atur(d);bunyi.main('klik',{kuat:.25});if(benar(d)){kunci=true;await P.jeda(200);if(!P.mati)beres(d)}else if(salah&&!tenang)P.keliru(salah(d))}
        D.usap={mulai(e){if(kunci)return false;const [a,b]=D.diLayar(c());if(hypot(e.clientX-a,e.clientY-b)>jangkau*max(1,min(innerWidth,innerHeight)/390))return false;mula=arah(e.clientX,e.clientY);asal=sudut();sound.play('take');return true},
          gerak(e){let d=arah(e.clientX,e.clientY)-mula;d-=360*round(d/360);let n=asal+d;if(batas)n=max(batas[0],min(batas[1],n));const sebelum=bulat(sudut());atur(n);mula+=d;asal=n;if(bulat(n)!==sebelum)bunyi.main('klik',{kuat:.12,laju:1.4})},
          lepas(){selesai()}}
        const geser=async n=>{if(kunci)return;let d=sudut()+n;if(batas)d=max(batas[0],min(batas[1],d));const a=sudut();await M.gerak.dari(.35,k=>atur(a+(d-a)*k));if(!P.mati)selesai(true)}
        if(tombol){wadah.innerHTML=`<div class="bn-pilihan kr-putar"><button data-kiri aria-label="Putar ke kiri">${ikon('ulang',28)}</button><button data-kanan aria-label="Putar ke kanan"><span>${ikon('ulang',28)}</span></button></div>`
          wadah.querySelector('[data-kiri]').onclick=()=>geser(tombol);wadah.querySelector('[data-kanan]').onclick=()=>geser(-tombol)}
        sisa.push(()=>{D.usap=null;if(tombol)wadah.innerHTML=''})
        const di=d=>{const p=c(),a=d*PI/180;return bidang==='tegak'?p.add(new Vector3(r*Math.cos(a),r*Math.sin(a),0)):p.add(new Vector3(r*Math.cos(a),0,-r*Math.sin(a)))}
        const o=pegangan||0
        // Jari memutar paling jauh 150 derajat sekali geser supaya arahnya tidak berbalik.
        return {langkah(){if(kunci)return null;const a=sudut();let d=sasaran()-a;if(abs(d)>150)d=150*Math.sign(d);return {dari:di(a+o),ke:di(a+o+d)}},
          keliru(){if(kunci)return null;const a=sudut();let d=sasaran()+2*langkah-a;if(batas&&a+d>batas[1])d-=4*langkah;if(abs(d)>150)d=90*Math.sign(d);if(a+d===sasaran())d+=langkah;return {dari:di(a+o),ke:di(a+o+d)}}}
      })
    },
    /** Tombol jawaban di bawah. opsi [{teks,gambar}], benar: nomor, atau kosong bila ini tebakan yang semuanya diterima. */
    pilih({opsi,benar,salah,tetap=false}){
      return P.giliran(beres=>{
        wadah.innerHTML=`<div class="bn-pilihan kr-pilih" data-n="${opsi.length}">${opsi.map((o,i)=>`<button data-k="${i}"${o.label?` aria-label="${escapeText(o.label)}"`:''}>${o.gambar||''}${o.teks?`<span>${escapeText(String(o.teks))}</span>`:''}</button>`).join('')}</div>`
        let usai=false
        wadah.onclick=async e=>{
          const b=e.target.closest('button[data-k]')
          if(!b||usai)return
          sound.prepare?.();const k=+b.dataset.k
          if(benar===undefined||k===benar){usai=true;b.classList.add('kr-ya');sound.play(benar===undefined?'take':'right');await P.jeda(420);if(!P.mati)beres(k)}
          else{b.disabled=true;P.keliru(typeof salah==='function'?salah(k):salah)}
        }
        if(!tetap)sisa.push(()=>{wadah.onclick=null;wadah.innerHTML=''})
        return {langkah:()=>usai?null:{tombol:`.kr-pilih [data-k="${benar??0}"]`},keliru:()=>{if(benar===undefined)return null;const k=opsi.findIndex((_,i)=>i!==benar&&!wadah.querySelector(`[data-k="${i}"]`)?.disabled);return k<0||usai?null:{tombol:`.kr-pilih [data-k="${k}"]`}}}
      })
    },
    /** Tombol perintah bebas. isi [{kode,teks,ikon,label}], tekan(kode). */
    tombol(isi,tekan,kelas=''){
      wadah.innerHTML=`<div class="bn-pilihan kr-perintah ${kelas}">${isi.map(o=>`<button data-perintah="${o.kode}"${o.label?` aria-label="${escapeText(o.label)}"`:''}>${o.ikon||''}${o.teks?`<span>${escapeText(o.teks)}</span>`:''}</button>`).join('')}</div>`
      wadah.onclick=e=>{const b=e.target.closest('[data-perintah]');if(b&&!b.disabled){sound.prepare?.();tekan(b.dataset.perintah)}}
      sisa.push(()=>{wadah.onclick=null;wadah.innerHTML=''})
    },
    atur(a){aksi=a}
  }

  const babak=game.babak(P)
  async function jalan(){
    for(;ke<semua.length;ke++){
      const s=semua[ke],b=isi.babak[s.k]
      if(P.babakKini!==s.k){
        buang(sisaBabak);P.babakKini=undefined
        plang.textContent=b.nama;plang.hidden=false;plang.classList.remove('ks-lewat');void plang.offsetWidth;plang.classList.add('ks-lewat')
        P.pembuka=b.buka
      }else P.pembuka=null
      jejak();ctx.save({soal:ke});sentuh=performance.now();M.bangun(3)
      await babak[s.k](s)
      P.babakKini=s.k
      if(P.mati)return
      aksi=null;P.sebelum=null;buang(sisa)
    }
    jejak();ctx.save({soal:0});D.rayakan();sound.play('win');await P.jeda(1900)
    if(!P.mati)ctx.finish({soal:0})
  }
  bunyi.siapkan('plup','taruh','klik','balok')
  await D.mulai()
  if(signal.aborted)return
  if(L.kanvas.bonus)L.kanvas.bonus.game={total:semua.length,P,semua,get ke(){return ke},langkah:()=>urai(aksi?.langkah?.()),keliru:()=>urai(aksi?.keliru?.())}
  jalan().catch(e=>{if(!P.mati)console.error(e)})
  return ()=>{mati=true;clearInterval(jam);contohKini?.();buang(sisa);buang(sisaBabak)}
}
