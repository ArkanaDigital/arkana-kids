// Hanya keadaan benda. Tidak ada isian, rekaman, nilai ibadah atau jawaban renungan.
const babak={
  T0:['Garis kecil','Satu gelas lagi'],
  T1:['Bengkel lentera','Jam tanpa baterai'],
  T2:['Sebelum berangkat','Sesudah singgah'],
  T3:['Dua peta','Tarikan di laci','Penanda yang padam'],
  T4:['Cocokkan salinan','Boleh belum tahu','Halaman belajar'],
  T5:['Dua sisi dinding','Laporan tanpa nama','Pujian di gerbang'],
  T6:['Dengarkan dua saran','Perubahan setelah berangkat','Satu tempat di dermaga']
}

export function awal(id,varian=0){
  const v=varian
  const benda={
    T0:{kendi:2,a:0,b:0,baki:0,cerat:0},
    T1:{daya:false,kabel:false,terbuka:false,roda:v===1,kunci:v!==1},
    T2:{a:v===1?1:2,b:v===1?2:1,pilih:-1,rak:0,simpan:0,dipindah:0},
    T3:{cap:false,sorot:false,peta:-1,putaran:0,jauh:false,arah:0,pantul:false},
    T4:{asli:0,salinan:v===1?2:1,salin:false,arsip:false,ukur:false,belum:false},
    T5:{panel:false,cincin:-1,cek:false,depan:false,balik:false,dugaan:false,laporan:2},
    T6:{tanda:false,bekal:false,rencana:-1,pos:false,angin:v===1,ukur:false,jalur:-1,izin:false,tertutup:false,peti:false,alat:false,akhir:''}
  }
  if(!Object.hasOwn(benda,id))throw RangeError('Meja tidak ditemukan')
  return {v:1,id,varian,tahap:0,beres:false,bantuan:0,...benda[id]}
}

// Salin hanya nilai primitif milik kegiatan ini saat membuka profil lama atau rusak.
export function pulih(id,varian,s){
  const baru=awal(id,varian)
  if(s?.v!==1||s.id!==id||s.varian!==varian)return baru
  const nilai={}
  for(const [k,x] of Object.entries(baru)){
    const y=s[k]
    if(typeof x!==typeof y||typeof x==='number'&&(!Number.isInteger(y)||y< -1||y>(k==='dipindah'?15:4)))return baru
    nilai[k]=y
  }
  if(!babak[id][nilai.tahap]||nilai.bantuan<0||nilai.bantuan>3)return baru
  if(id==='T0'&&(s.a+s.b+s.kendi+s.baki!==2||s.kendi<0||s.kendi>2||[s.a,s.b,s.baki].some(x=>x!==0&&x!==1)))return baru
  if(id==='T2'&&(s.dipindah<0||s.rak+s.simpan!==s.dipindah.toString(2).split('1').length-1||s.a<0||s.b<0||s.a+s.b>4||s.pilih>3||s.simpan+s.rak>4||s.rak<0||s.simpan<0))return baru
  if(id==='T4'&&(Math.min(s.asli,s.salinan)<0||s.asli>2||s.salinan>2))return baru
  if(id==='T6'&&(!['','A','B'].includes(s.akhir)||s.rencana>1||s.jalur>1))return baru
  return nilai
}

export const sisa=s=>s.varian===2?2:1
export const segel=(s,i)=>(i+s.varian)%4<sisa(s)
export const bocor=s=>s.varian===1?0:1
export const baru=s=>s.varian===1?0:1
export const arsip=[['12 Jun','A',14],['11 Jun','A',16],['12 Jun','B',17]]
export const salinan=s=>s.varian===2?-1:s.salinan
export const aman=s=>s.angin?0:1
export const posisi=s=>s.id+'-'+String(s.tahap)
export const tutup=s=>s.tahap===babak[s.id].length-1

// Daftar tindakan sah disusun dari model. Fungsi ini tidak mengubah checkpoint.
export function meja(s){
  const tugas={judul:babak[s.id][s.tahap],jumlah:babak[s.id].length,alat:[],pesan:'',contoh:'',sorot:''}
  const tombol=(id,label,ubah,opsi={})=>tugas.alat.push({id,label,ubah,...opsi})
  const coba=(kondisi,ubah)=>kondisi?ubah:null
  const arahkan=(pesan,sorot,contoh)=>Object.assign(tugas,{pesan,sorot,contoh})
  const jadi={beres:true}
  switch(posisi(s)){
    case 'T0-0':
    case 'T0-1': {
      const pertama=!s.tahap,penuh=s.cerat===0?s.a:s.b
      const siap=pertama?s.a&&s.kendi:s.a&&s.b
      const tuang=!s.kendi||s.cerat<0?null:{kendi:s.kendi-1,...(penuh?{baki:1}:s.cerat?{b:1}:{a:1})}
      const wadah=s.varian===2?'Gelas bekal':'Gelas'
      tombol('tuang','Tuang',tuang,{fx:'water',ucap:penuh?3:14,objek:'kendi'})
      const gelas=i=>tombol('gelas'+i,wadah+' '+((i?s.b:s.a)?'penuh':'kosong'),{cerat:i},
        {objek:i?'b':'a',aktif:s.cerat===i,ucap:i?13:pertama?2:7})
      if(s.varian===1&&!pertama)gelas(1)
      gelas(0)
      if(s.varian!==1&&!pertama)gelas(1)
      if(s.baki)tombol('balik','Tuang balik',{kendi:s.kendi+1,baki:0},{fx:'water',objek:'baki',ucap:14})
      tombol('tegak','Tegakkan kendi',coba(siap,jadi),{objek:'tegak'})
      if(s.baki)arahkan('Air tertampung. Tuang kembali ke kendi.','balik','Ketuk baki. Air kembali ke kendi.')
      else if(siap)arahkan('Pas di garis. Hentikan tuangan.','tegak','Ketuk kendi yang tegak.')
      else if(!pertama&&s.cerat!==1)arahkan('Gelas mana yang kosong?','gelas1','Cari gelas tanpa air.')
      else arahkan('Ketuk kendinya. Lihat garis pada gelas.','tuang','Lihat air dari kendi menuju gelas.')
      break
    }
    case 'T1-0':
      tombol('daya',s.daya?'Lepas baterai':'Pasang baterai',{daya:!s.daya},{aktif:s.daya})
      tombol('kabel',s.kabel?'Lepas penghubung':'Pasang penghubung',{kabel:!s.kabel},{aktif:s.kabel})
      tombol('uji','Nyalakan',coba(s.daya&&s.kabel,jadi),{gagal:13})
      arahkan('Pasang kedua bagian ke tempatnya. Gunakan sakelar untuk menguji.',!s.daya?'daya':!s.kabel?'kabel':'uji','Temukan celah di antara dua ujung garis.')
      break
    case 'T1-1':
      if(!s.terbuka)tombol('buka','Buka penutup',{terbuka:true},{ucap:14})
      else {
        tombol('daya','Coba baterai',null)
        if(!s.roda)tombol('roda','Geser roda',{roda:true})
        if(!s.kunci)tombol('kunci','Pasang pemutar',{kunci:true})
        tombol('putar','Putar kunci',coba(s.roda&&s.kunci,jadi),{fx:'bell'})
      }
      arahkan('Periksa bagian dalam jam. Apa yang belum tersambung?',!s.terbuka?'buka':!s.roda?'roda':!s.kunci?'kunci':'putar','Perhatikan gigi kedua roda dan pemutarnya.')
      break
    case 'T2-0': {
      const sisa=4-s.a-s.b
      for(const key of ['a','b'])tombol(key,'Kotak '+key.toUpperCase(),sisa?{[key]:s[key]+1}:s[key]?{[key]:s[key]-1}:null,
        {objek:key,ucap:sisa===1?14:13})
      tombol('ulang','Susun ulang',{a:0,b:0},{ucap:13})
      tombol('tutup','Tutup kedua kotak',coba(s.a===2&&s.b===2,jadi))
      arahkan(sisa?'Ketuk kotak untuk memasukkan bekal.':'Coba tutup kedua kotak. Ketuk kotak untuk mengambil satu bekal.',
        sisa===0&&s.a>2?'a':sisa===0&&s.b>2?'b':s.a<2?'a':s.b<2?'b':'tutup','Isi tiap ceruk sekali. Sisakan ruang untuk tutupnya.')
      break
    }
    case 'T2-1': {
      const tersisa=[]
      for(let i=0;i<4;i++){
        if(s.dipindah&(1<<i))continue
        const isi=segel(s,i)
        tersisa.push(i)
        tombol('wadah'+i,isi?'Bersegel':'Kosong',{pilih:i},{objek:isi?'utuh':'kosong',aktif:s.pilih===i})
      }
      const selesai=s.simpan+s.rak===3,dipindah=s.dipindah|(1<<s.pilih)
      tombol('rak','Rak wadah',coba(s.pilih>=0&&!segel(s,s.pilih),{pilih:-1,dipindah,rak:s.rak+1,beres:selesai}))
      tombol('simpan','Simpan bekal',coba(s.pilih>=0&&segel(s,s.pilih),{pilih:-1,dipindah,simpan:s.simpan+1,beres:selesai}))
      arahkan('Pilih wadah lalu ketuk tempat yang sesuai.',s.pilih<0?'wadah'+tersisa[0]:segel(s,s.pilih)?'simpan':'rak','Wadah yang masih bersegel berisi bekal.')
      break
    }
    case 'T3-0': {
      if(!s.cap)tombol('cap','Terangi tanggal',{cap:true})
      if(!s.sorot)tombol('cap-dermaga','Sorot dermaga',{sorot:true})
      const terbaca=s.cap&&s.sorot
      for(let i=0;i<2;i++)tombol('peta'+i,'Peta '+(i?'B':'A'),coba(terbaca&&i===baru(s),{peta:i}),{aktif:s.peta===i})
      if(s.peta>=0){
        tombol('putar','Putar tanda',{putaran:(s.putaran+1)%4})
        tombol('cocok','Cocokkan',coba(s.putaran===1+s.varian,jadi))
      }
      arahkan('Cari peta terbaru. Putar panah agar searah tanda dermaga.',!s.cap?'cap':!s.sorot?'cap-dermaga':s.peta<0?'peta'+baru(s):s.putaran===1+s.varian?'cocok':'putar','Bandingkan tanggal. Samakan arah kedua panah.')
      break
    }
    case 'T3-1':
      tombol('laci',s.jauh?'Dekatkan magnet':'Jauhkan magnet',{jauh:!s.jauh})
      tombol('arah','Putar kompas',{arah:(s.arah+1)%4})
      tombol('cocok','Periksa arah',coba(s.jauh&&s.arah===1+s.varian,jadi))
      arahkan('Bandingkan jarum dari dekat dan jauh. Sejajarkan penanda kompas dengan peta.',!s.jauh?'laci':s.arah!==1+s.varian?'arah':'cocok','Peta tepercaya menunjukkan arah. Jauhkan pengganggu dulu.')
      break
    case 'T3-2':
      tombol('sorot','Sorot pemantul',{pantul:true})
      for(let i=0;i<2;i++)tombol('jalan'+i,i?'Jalur segitiga':'Jalur persegi',coba(s.pantul&&i===baru(s),jadi))
      arahkan('Lampu penanda mati. Cocokkan bentuk pantul dengan dermaga di peta.',s.pantul?'jalan'+baru(s):'sorot','Gunakan cahaya untuk melihat bentuk pada pemantul.')
      break
    case 'T4-0': {
      tombol('asli','Putar arsip',{asli:(s.asli+1)%3})
      if(s.varian!==2){
        tombol('salinan','Putar salinan',{salinan:(s.salinan+1)%3})
        tombol('salin','Salin angka',coba(s.asli===0&&s.salinan===s.asli,{...jadi,salin:true}))
      }else tombol('kosong','Tandai belum tahu',jadi)
      arahkan(s.varian===2?'Salinan tidak tersedia. Jangan mengisi angka dengan tebakan.':'Pulihkan catatan 12 Jun, alat A. Putar kedua gulungan sampai cocok.',
        s.varian===2?'kosong':s.asli?'asli':s.salinan?'salinan':'salin','Periksa tanggal dan nomor alat sebelum menyalin.')
      break
    }
    case 'T4-1':
      tombol('arsip','Periksa arsip',{arsip:true})
      tombol('ukur','Ukur hari ini',{ukur:true})
      if(s.ukur)tombol('lama','Isi kolom lama',null)
      tombol('belum','Tandai belum tahu',{...jadi,belum:true})
      if(s.ukur)tombol('baru','Simpan dengan tanggal baru',jadi)
      arahkan('Kolom suhu hari itu kosong. Apa yang dapat kita catat?',s.ukur?'baru':'belum','Beri tanggal pada pengamatan baru. Kolom lama boleh tetap kosong.')
      break
    case 'T4-2':
      tombol('penjelasan','Dengarkan penjelasan',{}, {ucap:12})
      tombol('tanya','Tanya pendamping',{}, {ucap:11})
      tombol('lanjut','Lanjut',jadi)
      arahkan('Baca bersama pendamping. Kamu boleh langsung melanjutkan.','lanjut','Sampaikan pertanyaanmu kepada pendamping.')
      break
    case 'T5-0':
      tombol('panel',s.panel?'Tutup panel':'Buka panel',{panel:!s.panel})
      tombol('depan','Cincin depan',{cincin:0,cek:false})
      if(s.panel)tombol('balik','Cincin belakang',{cincin:1,cek:false})
      tombol('uji','Uji aliran',{cek:true,beres:s.panel&&s.cincin===bocor(s)},{fx:'water',gagal:3})
      arahkan('Periksa meter masuk dan keluar. Pasang satu cincin pada sambungan bocor.',
        !s.panel?'panel':s.cincin===bocor(s)?'uji':bocor(s)?'balik':'depan','Keluaran yang lebih kecil menunjukkan ada air yang belum sampai.')
      break
    case 'T5-1':
      tombol('depan','12 Jun · Depan 4 L',{depan:!s.depan},{aktif:s.depan})
      tombol('balik','13 Jun · Belakang 4 L',{balik:!s.balik},{aktif:s.balik})
      tombol('lalu','12 Jun · Belakang 2 L',null)
      tombol('dugaan','Bahas dugaan dengan guru',{dugaan:true},{aktif:s.dugaan})
      tombol('simpan','Kirim laporan',coba(s.depan&&s.balik&&s.dugaan,jadi))
      arahkan('Pilih dua catatan hasil uji. Pisahkan dugaan tentang niat dari laporan.',!s.depan?'depan':!s.balik?'balik':!s.dugaan?'dugaan':'simpan','Gunakan tanggal dan angka meter. Bahas yang belum diketahui dengan guru.')
      break
    case 'T5-2':
      tombol('nilai','Ubah angka salinan',{laporan:s.laporan===2?4:2})
      tombol('kembali','Kembalikan alat',coba(s.laporan===4,jadi))
      arahkan('Ada ucapan terima kasih dan sebuah salinan. Periksa kembali angkanya.',s.laporan===4?'kembali':'nilai','Meter terakhir menunjukkan air yang tiba sesudah perbaikan.')
      break
    case 'T6-0':
      tombol('tanda','Cek penanda',{tanda:true},{aktif:s.tanda})
      tombol('bekal','Cek cadangan',{bekal:true},{aktif:s.bekal})
      for(let i=0;i<2;i++)tombol('rute'+i,i?'Lewat luar':'Lewat dekat',coba(s.tanda&&s.bekal,{rencana:i}),{aktif:s.rencana===i})
      tombol('pos','Singgah di pos',coba(s.rencana!==-1,{...jadi,pos:true,angin:s.varian===1||s.varian===2&&s.rencana===0}))
      arahkan('Cek kedua jalur. Pilih satu rencana dan singgah di pos aman.',!s.tanda?'tanda':!s.bekal?'bekal':s.rencana===-1?'rute0':'pos','Satu jalur menjadi cadangan. Dari pos, keduanya dapat diperiksa.')
      break
    case 'T6-1':
      tombol('ukur','Ukur dari pos',{ukur:true},{fx:s.angin?'wind':'knock'})
      for(let i=0;i<2;i++)tombol('rute'+i,i?'Jalur luar':'Jalur dekat',coba(s.ukur&&i===aman(s),{...jadi,jalur:i,tertutup:s.varian===1||s.varian===2&&s.rencana===1}))
      tombol('kembali','Tinjau rencana',{tahap:0,pos:false,ukur:false})
      arahkan('Periksa lagi kedua jalur sebelum bergerak.',s.ukur?'rute'+aman(s):'ukur','Jalur dekat perlu penanda. Jalur luar perlu angin yang tenang.')
      break
    case 'T6-2':
      if(!s.izin)tombol('izin','Periksa izin merapat',{izin:true})
      else if(!s.peti){
        tombol('antar','Antar peti',coba(!s.tertutup,{peti:true}))
        tombol('titip','Titipkan di pos',coba(s.tertutup,{peti:true}))
      }else if(s.tertutup&&!s.alat)tombol('alat','Bawa alat pulang',{alat:true})
      else tombol('kirim',s.tertutup?'Kirim jadwal penjemputan':'Kirim bukti penerimaan',{...jadi,akhir:s.tertutup?'B':'A'})
      arahkan('Jaga peti dan kirim kabar sesuai keadaan dermaga.',!s.izin?'izin':!s.peti?s.tertutup?'titip':'antar':s.tertutup&&!s.alat?'alat':'kirim','Periksa izin, posisi peti dan catatan penerima.')
      break
  }
  return tugas
}

export function langkah(s,aksi){
  if(s.beres){
    if(aksi!=='lanjut'||tutup(s))return null
    return {...s,tahap:s.tahap+1,beres:false,bantuan:0,...(s.id==='T0'?{cerat:-1}:{})}
  }
  const alat=meja(s).alat.find(x=>x.id===aksi)
  return alat?.ubah?{...s,...alat.ubah}:null
}
