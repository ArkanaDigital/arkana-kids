// Kartu Tanda untuk game Tauhid, game Ibadah, kisah nabi dan kisah sahabat: pesan, pertanyaan, ayat, hadis dan catatan pendamping.
import {ayat} from '../petualangan/tanda-ayat.mjs'
import {ayatHtml,qari} from '../petualangan/kartu.mjs'
import {aman} from '../petualangan/hud.mjs'
import {riwayat,terjemah} from './tauhid-nas.mjs'
import {jenisTauhid,temaTauhid,tauhid} from './tauhid-isi.mjs'
import {karya} from './karya-isi.mjs'

const a={hujan:ayat('An-Nahl',16,'10–11'),kapal:ayat('Hud',11,'41'),nikmat:ayat('An-Nahl',16,'53'),cipta:ayat('Az-Zumar',39,'62'),ibrahim:ayat('Al-An‘am',6,'76–79'),ikhlas:ayat('Al-Ikhlas',112,'1–4'),
  hitung:ayat('An-Nahl',16,'18'),lembah:ayat('Ibrahim',14,'37'),infak:ayat('Al-Baqarah',2,'261'),dekat:ayat('Al-Baqarah',2,'186'),yunus:ayat("Al-Anbiya'",21,'87–88'),kepadaMu:ayat('Al-Fatihah',1,'5'),
  serupa:ayat('Asy-Syura',42,'11'),arsy:ayat('Ta-Ha',20,'5'),nama:ayat('Al-A‘raf',7,'180'),musa:ayat("Asy-Syu‘ara'",26,'61–63'),khaulah:ayat('Al-Mujadilah',58,'1'),lurus:ayat('Al-Bayyinah',98,'5'),
  hidup:ayat('Al-An‘am',6,'162'),yusuf:ayat('Yusuf',12,'92'),anshar:ayat('Al-Hasyr',59,'9'),tawakal:ayat('Ali Imran',3,'159'),gua:ayat('At-Taubah',9,'40'),jalan:ayat('Al-‘Ankabut',29,'69'),ukuran:ayat('Al-Qamar',54,'49'),indra:ayat('An-Nahl',16,'78'),
  sembah:ayat('Al-Baqarah',2,'21'),rukukbersama:ayat('Al-Baqarah',2,'43'),iman:ayat('Al-Baqarah',2,'285'),berbuatbaik:ayat('An-Nisa',4,'36'),waktu:ayat('An-Nisa',4,'103'),wudu:ayat("Al-Ma'idah",5,'6'),ayahibu:ayat("Al-Isra'",17,'23'),
  awan:ayat('An-Nur',24,'43'),malam:ayat('An-Nur',24,'44'),edar:ayat("Al-Anbiya'",21,'33'),hitungan:ayat('Ar-Rahman',55,'5'),tanah:ayat('Ar-Ra‘d',13,'4')}
export const rujukanTauhid={
  A0:[[a.hujan],['hujan']],N0:[[a.kapal]],H0:[[a.nikmat],['adab','memuji']],
  A1:[[a.cipta]],N1:[[a.ibrahim]],H1:[[a.ikhlas],['bilal','merdeka','azan','sandal']],
  A2:[[a.hitung,a.nikmat],['memuji']],N2:[[a.lembah],['hajar']],H2:[[a.infak],['sumur','sumur2']],
  A3:[[a.dekat,a.kepadaMu],['jimat']],N3:[[a.yunus],['yunus']],H3:[[a.kepadaMu],['ibnuabbas','fakih']],
  A4:[[a.serupa,a.nama,a.arsy],['nama']],N4:[[a.musa],['asyura']],H4:[[a.khaulah],['khaulah']],
  A5:[[a.lurus,a.hidup],['niat']],N5:[[a.yusuf]],H5:[[a.anshar],['tamu']],
  A6:[[a.tawakal],['ikat','kuat']],N6:[[a.gua],['gua','hijrah']],H6:[[a.jalan],['salman']],
  I0:[[a.sembah,a.cipta],['rida','adab','memuji']],
  I1:[[a.wudu],['wudu','suci','basmalah','kanan','mud']],
  I2:[[a.lurus],['limarukun','jibril']],
  I3:[[a.rukukbersama,a.waktu],['lihatsalat','ulangi','tujuhtulang','takbir','salam']],
  I4:[[a.iman,a.ukuran],['jibril','cahaya']],
  I5:[[a.rukukbersama],['jawabazan','jawabazan2','doaazan','saf','imam','jemaah','sebelahkanan','duamakmum']],
  I6:[[a.berbuatbaik,a.ayahibu],['cabang','tetangga','kuah','jamuan','dosabesar','jimat']]
}
/** Satu ayat untuk tiap jenis, atau untuk satu kegiatan bila kodenya ditulis penuh. */
export const rujukanKarya={R:[[a.ukuran]],L:[[a.indra]],L4:[[a.ukuran]],L5:[[a.ukuran]],L6:[[a.ukuran]],
  X0:[[a.kapal]],Y0:[[a.malam]],X1:[[a.hujan],['hujan']],Y1:[[a.indra]],X2:[[a.awan]],Y2:[[a.ukuran]],X3:[[a.ukuran]],Y3:[[a.tanah]],X4:[[a.nikmat]],Y4:[[a.awan]],X5:[[a.edar]],Y5:[[a.hitungan],['gerhana']],X6:[[a.nikmat]],Y6:[[a.ukuran]]}
const luar=(url,teks)=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${teks}</a>`
export const namaRiwayat=k=>{const r=riwayat[k];return r.kitab+(r.no?' '+r.no:'')}
export const alamatRiwayat=r=>r.sunnah?'https://sunnah.com/'+r.sunnah:r.tautan||'https://hadeethenc.com/id/browse/hadith/'+r.enc

/** Ayat Arab dan bacaannya, lalu arti dari Kementerian Agama RI. */
export function ayatArti(x){
  const [awal,akhir=awal]=x.ayat.split('–').map(Number),arti=[]
  for(let i=awal;i<=akhir;i++)arti.push([i,terjemah[x.nomorSurah+':'+i]])
  return ayatHtml(x)+`<blockquote class="th-arti">${arti.map(([n,t])=>`<p>${akhir>awal?'<b>'+n+'.</b> ':''}${aman(t)}</p>`).join('')}
    <small>Terjemahan ${luar('https://quranenc.com/id/browse/indonesian_affairs/'+x.nomorSurah+'/'+awal,'Kementerian Agama RI, QuranEnc.com')}</small></blockquote>`
}
export function riwayatHtml(k){
  const r=riwayat[k]
  return `<div class="th-hadis"><h4>${aman(r.tema)}</h4>
    ${r.arab?`<p lang="ar" dir="rtl">${aman(r.arab)}</p>`:''}
    <p>${aman(r.arti||r.inti)}</p>
    <small>${luar(alamatRiwayat(r),aman(namaRiwayat(k)))} · dari ${aman(r.perawi)} · ${aman(r.derajat)}.<br>${r.arti?'Terjemahan '+luar('https://hadeethenc.com/id/browse/hadith/'+r.enc,'HadeethEnc.com'):'Ringkasan isi, bukan terjemahan lengkap'}.</small></div>`
}
export function tandaTauhid(id){
  const t=tauhid[id],[ayatnya,hadis=[]]=rujukanTauhid[id]
  return `<article class="th-tanda"><h3>${aman(id[0]==='I'?jenisTauhid.I:temaTauhid[id[1]][0])}</h3><p class="th-pesan">${aman(t.pesan)}</p>
    <p><strong>${aman(t.tanya)}</strong></p>
    <div class="th-sumber"><h3>Dalilnya</h3>${ayatnya.map(ayatArti).join('')}${hadis.map(riwayatHtml).join('')}
      <h3>Bersama pendamping</h3><p>${aman(t.home)}</p>
      <p><small>Isi pelajaran ini masih menunggu telaah ustaz. Tilawah Yasser Al-Dosari dari MP3Quran. Sumber lain tersedia di ${qari}.</small></p></div></article>`
}
/** Kartu Tanda game Ruang dan IPA lanjutan: pesan, pertanyaan, satu ayat, dan catatan pendamping. */
export function tandaKarya(id){
  const t=karya[id],[ayatnya,hadis=[]]=rujukanKarya[id]||rujukanKarya[id[0]]
  return `<article class="th-tanda"><p class="th-pesan">${aman(t.pesan)}</p><p><strong>${aman(t.tanya)}</strong></p>
    <div class="th-sumber">${ayatnya.map(ayatArti).join('')}${hadis.map(riwayatHtml).join('')}
      <h3>Bersama pendamping</h3><p>${aman(t.home)}</p><p><small>Pilihan ayat ini masih menunggu telaah ustaz.</small></p></div></article>`
}
