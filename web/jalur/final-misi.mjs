import {air,aliran,embun,pompa,saranAir,cahaya,dermaga,sekat,rem,cadangan,rencana,biaya,tolong,sela,pasangan,suhu,selesai} from './final-model.mjs'

const tutup=['Beralur','Berbintik']
const dekat=['Dekat','Jauh'], sisi=['Kiri','Kanan'],tokoh=['Lipat','Kait','Bak']
const jalur=['Garis','Titik'],arah=['Timur','Utara'],pipa=['A · Bengkel','B · Kebun','H · Hilir','Pompa']
const cara=['Bagi muatan','Modul cadangan','Tarik perlahan']
const bil=n=>n.toFixed(2).replace('.',',')
const suhuPeti=a=>a.map(x=>+x.toFixed(1)).join(' → ')+' °C'
const panel=isi=>'<div class="fn-data">'+isi+'</div>'
const gambar=(isi,label,h=140)=>'<svg class="fn-diagram" role="img" aria-label="'+label+'" viewBox="0 0 320 '+h+'">'+isi+'</svg>'
const box=(x,y,w,h,warna)=>'<rect rx="3" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+warna+'"/>'
const garis=(x,y,a,b,c,d='')=>'<path d="M'+x+' '+y+' L'+a+' '+b+'" stroke="'+c+'" stroke-width="3" '+d+'/>'
const kata=(x,y,t)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle">'+t+'</text>'
const bulat=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'
const hijau='#00998a',kuning='#f1af27',biru='#298ad1',merah='#d94f37',abu='#c1d6db',tua='#314d69'
const meter=(n,m,satuan='')=>'<meter min="0" max="'+m+'" value="'+n+'"></meter> '+n+satuan
const halaman=(judul,isi,hint=[])=>({judul,isi,hint})

export function awal(id,v,punya){
  const dasar={id,v,versi:1,scene:'awal',punya,petunjuk:0}
  switch(id){
    case 'F4':return {...dasar,arah:45,sudut:35,sekat:v===1?1:0,layar:0,baca:[null,null],bidik:-1,jarak:[0,1],ukur:[],tutup:0}
    case 'F5':return {...dasar,prisma:0,buka:3,riwayat:[],dingin:0,wadah:[false,false],hitung:0,pelat:v===1?1:0,sumbat:v!==2,
      motor:[],katup:[0,0,0,0],putaran:[]}
    case 'F6':return {...dasar,cap:0,duga:3,model:{laju:4,peti:0,pasir:0,turun:0,alur:0},uji:[],tepi:true,alur:false,laju:4,sela:2,
      peti:[0,0,3],depan:0,energi:cadangan(v),indeks:v+1,cara:0,putar:0}
  }
}

export function mulai(s,u){
  const {jalan,go}=u
  if(s.id==='F4')jalan('mulai',0,'Lingkaran lampu',1,2,3,4)
  if(s.id==='F5')jalan('mulai',0,'Jendela ukur',1,2,s.punya?3:4,5)
  if(s.id==='F6')go('peta',1,2,s.punya?3:4)
}

export function tiba(s,u){
  const {jalan:j}=s,{go,fx}=u
  if(s.id==='F4'){
    if(j.jenis==='mulai')go('lampu',5,6)
    else if(j.jenis==='panas'){
      s.pondok=s.panaskan.slice()
      go('pondok',14)
    }else if(j.jenis==='cermin')go('cermin',22)
    else{
      s.terima=true
      go('persegi',17,18)
    }
  }
  if(s.id==='F5'){
    if(j.fase===1)fx('water')
    go(['prisma','pipa','embun','motor','katup'][j.fase],...[[],[9,10],[18,19],[24,25],[31,32,33]][j.fase])
  }
  if(s.id==='F6'){
    if(j.jenis==='mulai')go('uji',8)
    if(['tepi','luar'].includes(j.jenis)){
      s.energi=cadangan(s.v)-biaya(s.tepi,s.alur)
      s.suar={energi:s.energi,peti:s.peti.slice(),indeks:s.indeks}
      fx('double')
      go('suar',20,21)
    }
    if(j.jenis==='jemput')go('bantuan',[27,30,33][s.cara])
    if(j.jenis==='kembali'){
      s.energi=s.suar.energi-tolong[s.cara]
      s.bersama=true
      go('bersama',38)
    }
    if(j.jenis==='dok'){
      s.dok=true
      s.energi=s.suar.energi-tolong[s.cara]-6
      fx('double')
      go('tutup',39,40,41,s.punya?43:42)
    }
  }
}

function diagramOptik(s){
  const {jejak,benda,normal}=cahaya(s.arah,s.cermin,s.sudut,s.sekat)
  const x=a=>45+a*37,y=b=>168-b*33
  let isi=bulat(x(2),y(2),35,'#a4acc9')+kata(x(2),y(2)+5,'Kubah')+box(x(6)-13,y(0)-13,26,26,s.suar?kuning:tua)
  isi+='<path d="M179 48 L193 20 L207 48 Z" fill="'+(benda==='segitiga'?kuning:tua)+'"/>'
  if(s.suar){
    for(let i=0;i<2;i++){
      const [a,b]=dermaga[i]
      isi+=bulat(x(a),y(b),8,abu)+kata(x(a)+(i?0:39),y(b)+(i?-18:22),arah[i])
    }
    const [a,b]=sekat[s.sekat]
    isi+=bulat(x(a),y(b),16,merah)+kata(x(a)+33,y(b)-10,'Sekat')
  }
  for(let j=1;j<jejak.length;j++){
    const [a,b]=jejak[j-1],[c,d]=jejak[j]
    isi+=garis(x(a),y(b),x(c),y(d),kuning)+bulat(x(c),y(d),5,merah)
  }
  if(s.cermin!=null){
    const [a,b]=dermaga[s.cermin],A=x(a),B=y(b),[nx,ny]=normal
    isi+=garis(A-30*ny,B-27*nx,A+30*ny,B+27*nx,biru)
    isi+=garis(A-40*nx,B+36*ny,A+40*nx,B-36*ny,tua,'stroke-dasharray="4 5"')
  }
  return gambar(isi+bulat(x(0),y(0),9,kuning)+kata(x(0),191,'Lampu'),'Ujung sinar di '+benda,200)
}

function grafikSuhu(a,b){
  let isi=''
  for(let i=0;i<=4;i++){
    const y=116-i*24
    isi+=garis(43,y,297,y,'#dbe6ea')+kata(22,y+5,20+i*2)
  }
  for(const [i,data] of [a,b].entries()){
    const c=i?hijau:merah
    for(let j=0;j<3;j++){
      const x=50+j*116,y=116-12*(data[j]-20)
      if(j)isi+=garis(x-116,116-12*(data[j-1]-20),x,y,c,i?'stroke-dasharray="5 3"':'')
      isi+=i?box(x-5,y-5,10,10,c):bulat(x,y,4.8,c)
    }
  }
  return gambar(isi+kata(50,136,'Awal')+kata(166,136,'1')+kata(282,136,'2'),'Suhu selama dua interval')
}

function observatorium(s,u){
  const {btn,pilih,angka,go,bilang,jalan,fx,utama,lab}=u
  const hint=[34,35,42],b=s.layar,ukur=s.ukur.at(-1)
  if(s.scene==='lampu'){
    const gelap=+(s.v===1)
    const sumber=159+s.bidik*82
    let isi=box(sumber-23,6,46,19,kuning)+box(5,34,141,6,tua)+box(172,34,141,6,tua)
    for(let i=0;i<2;i++){
      const x=72+i*174,t=s.bidik ? .16 : i===gelap ? .58 : 1
      isi+=garis(sumber,25,sumber+(x-sumber)*t,25+77*t,kuning)+box(x-47,97,94,14,i===b?hijau:abu)+kata(x,131,sisi[i]+' · '+(s.baca[i]??'—'))
    }
    isi+=box(87+105*gelap,67,44,12,tua)
    return halaman('Dua tempat, satu lampu',gambar(isi,'Sejajarkan lampu dengan lubang di tengah')+
      pilih('Arah lampu',['↙','↓','↘'],s.bidik+1,i=>s.bidik=i-1)+pilih('Layar',sisi,b,i=>s.layar=i)+
      utama('Baca sensor',()=>{
        if(s.bidik!==0)return bilang(34)
        s.baca[b]=gelap===b?0:4
        if(!s.baca[b])bilang(7)
        else fx('right')
      })+panel('Terang · '+s.baca.map((n,i)=>sisi[i]+' '+(n??'—')+'/4').join(' · '))+
      btn('Pasang penanda',()=>{
        if(s.bidik||s.baca.includes(null))return bilang(6)
        if(!s.baca[b])return bilang(7)
        go('pelindung',8,9,10)
      }),hint)
  }
  if(s.scene==='pelindung'){
    const adil=ukur&&ukur[0]===ukur[1]&&ukur.join()===s.jarak.join()
    const hasil=ukur&&ukur.map((j,i)=>suhu(i,j))
    return halaman('Dua tutup, satu pemanas',panel(lab+'Uji tutup baru pada 20 °C selama dua interval.')+
      (s.v===2?[1,0]:[0,1]).map(i=>pilih(tutup[i],dekat,s.jarak[i],j=>s.jarak[i]=j)).join('')+
      utama('Nyalakan pemanas',()=>{
        s.ukur=[...s.ukur.slice(-7),s.jarak.slice()]
        if(s.jarak[0]!==s.jarak[1])bilang(11)
        else fx('right')
      })+(ukur?grafikSuhu(...hasil)+panel(hasil.map((h,i)=>(i?'■ ':'● ')+tutup[i]+' · '+suhuPeti(h)).join('<br>')+
        (ukur[0]!==ukur[1]?'<br>Belum adil. Jarak berbeda.':'')):'')+
      (adil?pilih('Tutup peti asli',tutup,s.tutup,i=>s.tutup=i)+btn('Pasang dan berangkat',()=>{
        s.panaskan=[20]
        jalan('panas',0,'Pondok ukur',12,13)
      }):''),[36,37,42])
  }
  if(s.scene==='lewat')return halaman('Batas 28 °C terlewati',panel('Catatan perjalanan · '+suhuPeti(s.panaskan))+
    utama('Kembali ke pondok',()=>{
      s.gagal=s.panaskan
      s.panaskan=s.pondok.slice()
      s.dingin=false
      s.tutup=s.awalTutup
      go('pondok',39)
    }),[38,39,42])
  if(s.scene==='pondok'){
    return halaman('Di bawah bayangan kubah',panel('Perjalanan · '+suhuPeti(s.panaskan)+'<br>Target ≤ 28 °C. Teras terbuka sama dengan uji dekat.'+
      (s.gagal?'<br>Percobaan lalu · '+suhuPeti(s.gagal):''))+
      panel(tutup.map((n,i)=>n+' · '+suhuPeti(suhu(i,ukur[i]))+' ('+dekat[ukur[i]]+')').join('<br>'))+
      pilih('Tutup',tutup,s.tutup,i=>s.tutup=i)+(!s.dingin?btn('Dinginkan sekali −2 °C',()=>{
        s.panaskan.push(s.panaskan.at(-1)-2)
        s.dingin=true
      }):panel('Pendingin sudah dipakai.'))+
      utama('Pendek · panas, panas',()=>jalan('pendek',0,'Dermaga persegi'))+
      btn('Panjang · teduh, panas, teduh, panas',()=>jalan('teduh',0,'Dermaga persegi')),[38,39,42])
  }
  if(s.scene==='persegi'||s.scene==='cermin'){
    const {benda}=cahaya(s.arah,s.cermin,s.sudut,s.sekat)
    const bebas=fn=>i=>{s.kunci=false;fn(i)}
    const set=()=>s.suar?go('panggil',26):(fx('double'),s.suar=true,go('lihat',19,20,21))
    return halaman(s.suar?'Berbelok di sudut kubah':'Nyalakan suar persegi',diagramOptik(s)+
      pilih('Lampu',['Timur','Serong','Utara'],s.arah/45,bebas(i=>s.arah=i*45))+
      (s.suar?pilih('Cermin',arah,s.cermin,bebas(i=>s.cermin=i))+angka('Sudut cermin',s.sudut,0,90,1,bebas(i=>s.sudut=i),'°')+
      pilih('Sekat',['Tegak','Mendatar'],s.sekat,bebas(i=>s.sekat=i))+panel('Ujung cahaya · '+benda+'. Garis putus-putus tegak lurus cermin.'):'')+
      utama(s.suar?'Uji pantulan':'Kunci suar',()=>{
        if(!s.suar)return benda==='persegi'?set():bilang(34)
        if(benda==='segitiga')return set()
        bilang(benda==='sekat'?24:benda==='kubah'?23:25)
      }),s.suar?[40,41,42]:hint)
  }
  if(s.scene==='lihat')return halaman('Dua ketukan dari balik kubah',panel('■ Menyala · △ Masih gelap'+(s.pos?' · Kapal masih menunggu di 8 m.':''))+
    btn('Lihat dari garasi',()=>s.pos=true)+arah.map((n,i)=>btn('Parkir di '+n,()=>{
      s.cermin=i
      jalan('cermin',0,'Dudukan '+n)
    })).join(''),[40,41,42])
  if(s.scene==='panggil')return halaman('Pelat segitiga',diagramOptik(s)+btn('Atur ulang',()=>go('cermin'))+
    (!s.kunci?utama('Kunci cermin',()=>s.kunci=true):utama('Panggil kapal',()=>{
      s.kapal=true
      fx('double')
      go('tutup',27)
    })))
}

function tabelAir(info){
  const [atas,bawah,a,b]=info.isi
  let isi=''
  ;[atas,bawah,a,b].forEach((n,i)=>{
    const x=10+79*i,h=6*[12,4,6,6][i]
    isi+=box(x,93-h,61,h,abu)+(n?box(x,93-6*n,61,6*n,biru):'')+kata(x+30,110,['Atas','Bawah','A','B'][i])+kata(x+30,127,n+' L')
  })
  return gambar(isi,'Volume sebelum membuka katup',132)+panel('Hilir per menit · '+(info.hilir.join(' → ')||'—')+' L<br>Neraca · 14 + '+info.hujan+' L hujan = '+(atas+bawah+a+b)+' L tersimpan + '+info.hilir.reduce((x,y)=>x+y,0)+' L hilir + '+info.luap+' L limpasan')
}
function menara(s,u){
  const {btn,pilih,angka,go,bilang,jalan,fx,utama,lab}=u
  if(s.scene==='prisma')return halaman('Jendela ukur',gambar(box(93,12,134,120,abu)+box(97,21,126,107,biru)+
    garis(92,21,221,21,tua)+garis(206,120-s.prisma*33,256,120-s.prisma*33,merah)+kata(61,27,'12 L')+kata(63,129,'0 L'),'Garis prisma dan skala tangki')+
    angka('Prisma',s.prisma,0,4,1,i=>s.prisma=i)+utama('Kunci bacaan',()=>{
      if(s.prisma!==3)return bilang(6)
      go('penuh',7,8)
    }),[5,6])
  if(s.scene==='penuh')return halaman('Di mana airnya?',panel('Menara 12/12 L · Hilir 0 L/menit')+utama('Ikuti pipa',()=>jalan('pipa',1,'Percabangan')))
  if(s.scene==='pipa'){
    const pasang=s.riwayat.some(r=>r.buka===3)&&s.riwayat.some(r=>r.buka===1||r.buka===2)
    return halaman('Tetes di bawah kisi',panel(lab+'Sirkuit uji terpisah. Air di baki dikembalikan.')+
      (s.duga==null?pilih('Jepit dugaanmu',jalur,-1,i=>s.duga=i):panel('Dugaan awal · '+jalur[s.duga])+
        jalur.map((n,i)=>pilih('Pipa '+n,['Tutup','Buka'],(s.buka>>i)&1,j=>s.buka=(s.buka&~(1<<i))|(j<<i))).join('')+
        (pasang?pilih('Pasang gelang di',jalur,s.gelang,i=>s.gelang=i):'')+
        utama('Ukur satu menit',()=>{
          const m=aliran(s.v,s.buka,s.gelang)
          if(m.buka===0)return bilang(13)
          s.riwayat=[...s.riwayat.filter(r=>r.buka!==m.buka||r.baki!==m.baki),m]
          if(m.buka===3&&pasang&&m.baki===0){s.pipa=true;return go('rapat',17)}
          if(s.gelang!=null&&m.baki)return bilang(16)
          if(m.buka===3)return bilang(11,12)
          bilang(m.baki?15:14)
        }))+panel('Masuk → kembali · baki (liter)<br>'+s.riwayat.map(r=>(r.buka===3?'Dua pipa':jalur[r.buka-1])+' · '+r.masuk+' → '+r.kembali+' · '+r.baki).join('<br>')),[10,12])
  }
  if(s.scene==='rapat')return halaman('Baki kering',panel('6 L masuk → 6 L kembali. Kini ada titik air di tutup bejana.')+utama('Ke rumah kaca',()=>jalan('rumah',2,'Rumah ukur')))
  if(s.scene==='embun'){
    const baris=embun(s.dingin),lengkap=s.wadah.every(Boolean)
    const total=baris.reduce((n,b,i)=>n+((s.hitung>>i)&1?b:0),0)
    const titik=baris.map((n,i)=>Array.from({length:n},(_,j)=>bulat(26+i*103+(j%4)*18,25+18*Math.floor(j/4),7,[biru,abu,hijau][i])).join('')).join('')
    return halaman('Embun di balik kaca',panel('Waktu dipercepat. Bagan 20 bagian air. Uap tak terlihat.')+
      pilih('Tutup contoh',['Biasa','Dingin'],s.dingin,i=>{s.dingin=i;s.hitung=0})+
      utama('Jalankan simulasi',()=>{s.wadah[s.dingin]=true;bilang(20)})+
      (s.wadah[s.dingin]?gambar(titik,'Dasar, uap dan embun',78):'')+
      panel('Dasar + uap + embun<br>'+s.wadah.map((ok,i)=>['Biasa','Dingin'][i]+' · '+(ok?embun(i).join(' + '):'—')).join('<br>'))+
      (lengkap?'<p>Masukkan ke neraca · '+total+'/20</p>'+['Dasar','Uap','Embun'].map((n,i)=>btn(n,()=>s.hitung^=1<<i,(s.hitung>>i)&1?'pilih':'')).join('')+
        btn('Miringkan tutup',()=>total===20?go('tetes',22,23):bilang(21)):''),[19,20])
  }
  if(s.scene==='tetes')return halaman('Embun kembali ke dasar',panel('Dasar '+(12+embun(s.dingin)[2])+' + uap '+embun(s.dingin)[1]+' = 20 bagian. Isi menara tetap.')+utama('Berlayar ke pompa',()=>jalan('mesin',3,'Rumah pompa')))
  if(s.scene==='motor'){
    const uji=s.motor.at(-1)
    return halaman('Roda di rumah pompa',panel('Simulasi tertutup. Sakelar terbuka saat alat diubah. Jangan mencoba listrik dekat air.')+
      (uji?pilih('Jalur kembali',['Celah','Tembaga','Plastik'],s.pelat,i=>{s.pelat=i;s.aktif=false})+
        (s.sumbat?btn('Pindah kerikil ke baki',()=>{s.sumbat=false;s.aktif=false}):panel('Saringan bersih')):'')+
      utama('Tutup sakelar dan uji',()=>{
        const m=pompa(s.pelat,s.sumbat)
        s.aktif=true
        s.motor=[...s.motor.slice(-7),m]
        if(m.debit){s.pompa=true;if(s.motor.some(t=>t.roda&&!t.debit))bilang(29);return}
        bilang(m.roda?27:s.pelat===2?28:26)
      })+panel(s.motor.map((m,i)=>'Uji '+(i+1)+' · Arus '+(m.arus?'ada':'nol')+' · Roda '+(m.roda?'berputar':'diam')+' · Air '+(m.debit?'→':'diam')).join('<br>'))+
      (s.aktif&&uji?.debit?btn('Alihkan ke pembagi',()=>jalan('bagi',4,'Pintu pembagi',30)):''),[25,24])
  }
  if(s.scene==='katup'){
    const n=s.putaran.length,info=air(s.v,s.putaran)
    const hujan=['A +2 L','B +2 L','A dan B +1 L'][s.v]
    const hasil=info.catatan.map((m,i)=>btn('↶ '+(i+1)+' · '+m.aktual.join(' / ')+' · atas '+m.isi[0]+' L',()=>{
      s.perbandingan=s.putaran.slice()
      s.katup=s.putaran[i].slice()
      s.putaran=s.putaran.slice(0,i)
    })).join('')
    return halaman(n===4?'Empat menit berlalu':'Giliran '+(n+1)+' dari 4',tabelAir(info)+
      panel('A dan B masing-masing 6 L. Hilir ≥ 2 L tiap menit.<br>Urutan aliran H → A → B. Baru kemudian pompa ke atas.'+
        '<br>Hujan bawah · 0, 2, 2, 0 L. Menit 3 · '+(n>=2?hujan:'lihat ramalan nanti')+'.')+
      (n<4?pipa.slice(0,n===3?3:4).map((p,i)=>angka(p,s.katup[i],0,i===3?4:3,i===3?2:1,x=>s.katup[i]=x,i===3?' L':' L/mnt')).join('')+
        utama('Alirkan satu menit',()=>{
          const plan=s.katup.slice()
          if(n===3)plan[3]=0
          s.putaran.push(plan)
          const baru=air(s.v,s.putaran),hasil=baru.catatan.at(-1)
          fx('water')
          if(baru.beres)return go('tutup',41,42,43)
          if(hasil.kurang)return bilang(35)
          if(hasil.luap||baru.luap>info.luap)return bilang(36)
          if(hasil.aktual[2]<2)return bilang(37)
          if(n===3)return bilang(baru.hilir.some(h=>h<2)?37:38)
          if(n===1)bilang(34)
        }):panel('Pilih giliran di bawah untuk memperbaiki rencana.'))+
      (n?'<p>Ulangi dari · A / B / H / pompa</p>'+hasil:'')+
      (s.perbandingan?panel('Rencana sebelumnya · '+s.perbandingan.map(m=>m.join('/')).join(' → ')):''),
      [39,40,()=>{
        const {n:k,opsi}=saranAir(s.v,s.putaran)
        if(k<n)return 'Coba lagi mulai giliran '+(k+1)+'.'
        const i=opsi.findIndex((x,j)=>x!==s.katup[j])
        return i<0?'Coba jalankan rencanamu.':'Contoh satu gerak · '+pipa[i]+' '+(opsi[i]>s.katup[i]?'naik':'turun')+' satu takik.'
      }])
  }
}
function jarakUji(m){
  return (m.pasir?'Pasir':'Batu')+(m.turun?' turun':' datar')+' · '+m.peti+' peti · '+m.laju+' m/s'+(m.alur?' · alur':'')+' → '+bil(rem(m).jarak)+' m ('+rem(m).batas+')'
}
function trek(m,banding){
  const x=38,akhir=rem(m).jarak*28
  const isi=box(8,22,302,58,m.pasir?'#dfbb79':'#95a5ae')+garis(x,12,x,89,tua)+
    garis(x,43,x+akhir,43,merah)+bulat(x+akhir,43,7,merah)+
    (banding?garis(x,62,x+28*rem(banding).jarak,62,hijau)+bulat(x+28*rem(banding).jarak,62,7,hijau):'')+
    (m.duga?garis(x+m.duga*28,13,x+m.duga*28,90,kuning,'stroke-dasharray="5 4"'):'')+
    [0,2,4,6,8].map(j=>kata(x+j*28,103,j+' m')).join('')
  return gambar(isi,'Jarak sesudah rem mulai bekerja',110)
}
function peta(s){
  return gambar('<path d="M27 93 Q128 68 293 93" fill="none" stroke="'+(s.tepi?kuning:abu)+'" stroke-width="9"/>'+
    '<path d="M27 93 L90 25 H215 L293 93" fill="none" stroke="'+(s.tepi?abu:hijau)+'" stroke-width="9"/>'+
    bulat(27,93,11,tua)+bulat(293,93,11,merah)+kata(153,55,'Luar · batu')+kata(153,114,'Tepi · pasir')+
    (s.suar?'<path d="M293 93 Q250 146 186 135" stroke="'+merah+'" stroke-width="4" fill="none" stroke-dasharray="6 4"/>':''),
  'Jalur tepi dan jalur luar')
}
function harga(s,k){
  const {sela,indeks,sisa,hasil}=rencana(s.v,{...s,tepi:k})
  return panel((k?'Tepi':'Luar')+' · sisa '+sisa+' · indeks '+indeks+'/3<br>'+hasil.map((m,i)=>tokoh[i]+' '+bil(m.jarak)+' m').join(' · ')+
    '<br>Sela minimal '+sela+' m')
}
function konsumsi(s){
  const awal=cadangan(s.v),keluar=awal-s.energi
  return panel('Baterai · '+meter(s.energi,awal,' unit')+'<br>Keluar '+keluar+' → gerak '+bil(keluar*.7)+' + panas motor '+bil(keluar*.3)+'. Saat rem, gerak juga menjadi panas.')
}
const jenisUji={pasir:'Permukaan',peti:'Beban',turun:'Kemiringan'}
export function pembatas(s,{pilih,bilang}){
  return pilih('Pembatas',['2 m/s','4 m/s'],s.laju/2-1,i=>{
    const laju=2+i*2
    if(s.sela<rencana(s.v,{...s,laju}).sela)return bilang(17)
    s.laju=laju
  })
}
function konvoi(s,u){
  const {btn,pilih,angka,go,bilang,jalan,fx,utama,lab}=u
  if(s.scene==='peta')return halaman('Gulungan dermaga',peta(s)+panel('Lonceng · ● △ ■<br>Cap · '+['△ ■ ●','■ ● △','● △ ■'][s.cap])+
    angka('Putar cap',s.cap,0,2,1,i=>s.cap=i)+utama('Kunci tiga takik',()=>{
      if(s.cap!==2)return u.info('Urutan ketiga bentuk belum sama.')
      jalan('mulai',0,'Lintasan uji',5,6,7)
    }))
  if(s.scene==='uji'){
    const m=s.model,h=s.uji.at(-1),pas=pasangan(s.uji)
    const bukti=Object.keys(pas).map(k=>btn(jenisUji[k]+' · #'+pas[k].map(i=>i+1).join(' & #'),()=>s.bukti=k,s.bukti===k?'pilih':'')).join('')
    return halaman('Dua bendera di lintasan',panel(lab+'Buat tiga pasangan. Dalam tiap pasangan ubah hanya permukaan, beban atau kemiringan.')+
      (!s.melaju?angka('Dugaan',s.duga,1,8,1,i=>s.duga=i,' m')+
        pilih('Permukaan',['Batu','Pasir'],m.pasir,i=>m.pasir=i)+pilih('Lintasan',['Datar','Turun'],m.turun,i=>m.turun=i)+
        angka('Peti',m.peti,0,3,1,i=>m.peti=i)+pilih('Ban',['Biasa','Beralur'],m.alur,i=>m.alur=i)+
        pilih('Laju',['2 m/s','4 m/s'],m.laju/2-1,i=>m.laju=2+i*2)+utama('Gas sampai tanda',()=>{s.melaju=true;fx('engine')}):
        panel('Pengatur laju aktif · '+m.laju+' m/s')+utama('Rem sekarang',()=>{
          s.melaju=false
          const beda=h&&Object.keys(m).filter(k=>m[k]!==h[k])
          const baru={...m,duga:s.duga}
          s.uji=[...s.uji.slice(-39),baru]
          if(s.bukti&&!pasangan(s.uji)[s.bukti])s.bukti=null
          if(h){
            if(h.laju!==m.laju)bilang(11)
            else if(beda.length>1)bilang(10)
            else if(rem(h).jarak===rem(m).jarak)bilang(12)
            else if(rem(m).jarak>rem(h).jarak)bilang(9)
          }
        }))+
      (h?trek(h,s.uji.at(-2))+panel('Kuning · dugaan. Merah · terakhir. Hijau · sebelumnya.<br>'+s.uji.map((r,i)=>'#'+(i+1)+' '+jarakUji(r)).join('<br>')):'')+
      '<p>Pilih kartu bukti · '+Object.keys(pas).length+'/3</p>'+bukti+
      (s.bukti&&Object.keys(pas).length===3&&!s.melaju?btn('Bawa ke peta',()=>go('rute',14,15,16)):''),[13,8])
  }
  if(s.scene==='rute'){
    const r=rencana(s.v,s)
    // Selalu susun ulang tiga peti, termasuk saat pilihan yang sama ditekan dua kali.
    function muat(depan,jumlah){
      s.depan=depan
      s.peti=[0,0,3-jumlah]
      s.peti[depan]=jumlah
    }
    return halaman('Dua jalur teluk',peta(s)+panel('Bukti · '+jenisUji[s.bukti]+'. Indeks tepian '+(s.v+1)+'/3. Batas Tepi 2 m/s, Luar 4 m/s. Sisakan ≥ 4 unit setelah berlabuh.')+
      pilih('Di depan',tokoh.slice(0,2),s.depan,i=>muat(i,3-s.peti[2]))+
      pilih('Peti ke depan',['Tidak','Satu'],s.peti[s.depan],i=>muat(s.depan,i))+
      pilih('Ban',['Biasa','Beralur'],+s.alur,i=>s.alur=!!i)+pilih('Laju',['2 m/s','4 m/s'],s.laju/2-1,i=>s.laju=2+i*2)+
      harga(s,true)+harga(s,false)+pilih('Pilih jalur',['Tepi','Luar'],s.tepi?0:1,i=>s.tepi=!i)+
      angka('Sela',s.sela,2,10,1,i=>s.sela=i,' m')+
      panel('Sisa setelah merapat · '+r.akhir.map((n,i)=>cara[i]+' '+n).join(' · '))+
      utama('Berangkat',()=>{
        if(s.sela<r.sela)return bilang(17)
        if(s.v===2&&s.tepi)return u.info('Indeks awal sudah 3. Bahkan satu kenaikan melewati batas.')
        s.ujiAwal={peti:s.peti.slice(),depan:s.depan}
        jalan(s.tepi?'tepi':'luar',0,'Pos suar')
      }),[18,17])
  }
  if(s.scene==='keruh')return halaman('Pasir teraduk',panel('Indeks '+(s.v+1)+' → '+s.indeks+'. Batas 3. Coba lagi dengan laju paling tinggi 2 m/s.')+
    utama('Kembali ke gerbang',()=>{s.indeks=s.v+1;go('rute')}),[18,19])
  if(s.scene==='suar')return halaman('Satu tanda kosong',peta(s)+panel('● Lipat tersambung · △ Kait tersambung · □ Bak menunggu')+
    btn('Periksa sinyal Bak',()=>s.sinyal=true)+(s.sinyal?panel('Satu modul terputus. Bak hanya kuat satu peti. Muatan sekarang '+s.peti[2]+' peti.')+
    utama('Buka lipatan peta',()=>go('tolong',22,23,24,25)):''))
  if(s.scene==='tolong'){
    const akhir=s.energi-tolong[s.cara]-6
    return halaman('Menjemput Bak',konsumsi(s)+peta(s)+btn('Pratinjau tanpa Bak',()=>{s.dua=true;bilang(26)})+
      (s.dua?panel('● △ □ · Dua tempat terisi. Bak masih di pos. Energi tidak berubah.'):'')+
      pilih('Cara bantuan',cara,s.cara,i=>s.cara=i)+panel('Bantuan '+tolong[s.cara]+' + merapat 6 · sisa '+akhir+' unit · cadangan wajib 4')+
      (s.cara===2?pilih('Penarik',tokoh.slice(0,2),s.depan,i=>s.depan=i):'')+
      utama('Kembali ke Bak',()=>{
        if(akhir<4)return bilang(36)
        s.lambat=0
        jalan('jemput',0,'Kantong aman Bak')
      })+btn('Ubah rute dari pos uji',()=>{
        s.peti=s.ujiAwal.peti.slice()
        s.suar=null
        s.energi=cadangan(s.v)
        s.indeks=s.v+1
        s.depan=s.ujiAwal.depan??(s.peti[1]?1:0)
        go('rute')
      }),[37,36])
  }
  if(s.scene==='bantuan'){
    const aman=s.cara===0?s.peti[2]<=1:s.cara===1?s.putar===2:s.kait&&s.lambat===0
    const bantu=s.cara===0?panel('Kapasitas · 2, 2 dan 1 peti. Derek hanya bekerja saat berhenti.')+
      [0,1].map(i=>btn('Pindah ke '+tokoh[i],()=>{
        if(s.peti[i]<2&&s.peti[2]){s.peti[i]++;s.peti[2]--;s.penerima=i}
      })).join(''):s.cara===1?
      panel('Rak Bak · ▌▐<br>Takik modul · '+['▐▌','▀▄','▌▐'][s.putar])+angka('Putar modul',s.putar,0,2,1,i=>s.putar=i):
      btn(s.kait?'Kabel terpasang':'Pasang kabel',()=>s.kait=true)+pilih('Laju tarik',['2 m/s','4 m/s'],s.lambat,i=>s.lambat=i)
    return halaman(cara[s.cara],panel(tokoh.map((n,i)=>n+' · '+s.peti[i]).join(' / '))+
      bantu+utama(['Kunci muatan','Aktifkan modul','Uji tegangan'][s.cara],()=>{
        if(!aman)return s.cara===2&&!s.kait?bilang(33):bilang([28,31,34][s.cara])
        go('rem',[29,32,35][s.cara])
      })+btn('Kembali ke pos suar',()=>{s.peti=s.suar.peti.slice();go('tolong')}),[37,24])
  }
  if(s.scene==='rem'){
    const tarik=s.cara===2,i=s.cara===0?s.penerima:s.cara===1?2:s.depan
    const awal={peti:s.suar.peti[i],laju:2},baru={peti:s.peti[i]+(tarik?s.peti[2]:0),laju:2,tali:tarik}
    const jarak=sela([rem(baru),...s.peti.map(n=>rem({peti:n,laju:2}))])
    return halaman('Uji rem jalur servis',panel('Ruas datar · 2 m/s · '+tokoh[i]+(tarik?' dan Bak':'')+' · massa '+rem(baru).massa+' kg')+
      utama('Uji rem setelah bantuan',()=>s.ulangRem={awal:rem(awal).jarak,akhir:rem(baru).jarak})+
      (s.ulangRem?trek(baru,awal)+panel('Sebelum '+bil(s.ulangRem.awal)+' m → sesudah '+bil(s.ulangRem.akhir)+' m · sela minimal '+jarak+' m')+
      angka('Sela',s.sela,2,10,1,i=>s.sela=i,' m')+
      btn('Lewati pelampung keluar',()=>s.sela<jarak?bilang(17):jalan('kembali',0,'Pelampung keluar')):''),[18,17])
  }
  if(s.scene==='bersama')return halaman('Tiga tanda kembali',konsumsi(s)+utama('Arahkan ke dok',()=>jalan('dok',0,'Tiga pelat tambat')))
}

function catatan(s){
  if(s.id==='F4')return panel('■ dan △ menyala. Kapal merapat. Segel peti utuh.<br>'+suhuPeti(s.panaskan)+'<br>Uji · '+s.ukur.at(-1).map((j,i)=>tutup[i]+' '+suhu(i,j).at(-1)+' °C').join(' · ')+'.')
  if(s.id==='F5')return tabelAir(air(s.v,s.putaran))+panel('6 L masuk dan kembali. Roda dan aliran pulih. Empat giliran tersambung.')
  const [a,b]=pasangan(s.uji)[s.bukti],lain=s.cara===2?0:2
  return panel('● △ ■ · Tiga kendaraan, tiga peti. Indeks tepian '+(s.v+1)+' → '+s.indeks+'. Ini pengamatan satu perjalanan. Jika sering dilalui, kekeruhan bisa bertambah.')+
    konsumsi(s)+panel('Jejak energi · '+[cadangan(s.v),s.suar.energi,s.energi+6,s.energi].join(' → ')+'<br>Alternatif · '+cara[lain]+' menyisakan '+(s.suar.energi-tolong[lain]-6)+' unit.')+
    trek(s.uji[a],s.uji[b])+panel(jarakUji(s.uji[a])+'<br>'+jarakUji(s.uji[b]))
}

export function misi(s,u){
  const k=+s.id[1]
  if(['tutup','renung','akhir'].includes(s.scene)){
    if(!selesai(s))throw Error('Perjalanan belum lengkap')
    const {utama,btn,go,akhir}=u
    const penutup=()=>{
      s.tanda=true
      s.titipan=['Prisma','Peta','Tiga cap'][k-4]
      go('akhir',...(k===4?[31,32,33]:k===5?[47,48,49,50]:[]))
    }
    if(s.scene==='tutup')return halaman('Titipan sampai',catatan(s)+utama('Buka Tanda',()=>{
      s.tanda=true
      const n=k===4?28:44
      go('renung',n,n+1,n+2)
    })+btn('Lewati renungan',penutup))
    if(s.scene==='renung')return halaman('Renungkan bersama',panel(u.teks(k===4?29:45)+'<br>'+u.teks(k===4?30:46))+utama('Lanjut',penutup)+catatan(s))
    return halaman(s.titipan+' di jurnalmu',panel(k===4?'Ada surat dari planet kincir.':k===5?'Garis putus-putus menuju Teluk Pulang.':'Tiga ketukan pulang. Seluruh rombongan telah tiba.')+
      utama('Simpan dan selesai',akhir)+catatan(s))
  }
  return [observatorium,menara,konvoi][k-4](s,u)
}
