// Rujukan untuk pendamping. Teks terjemahan dan matan menunggu telaah.
import {ayat} from '../petualangan/tanda-ayat.mjs'
import {ayatHtml,qari} from '../petualangan/kartu.mjs'
import {aman} from '../petualangan/hud.mjs'
import {lines} from './dialog.mjs'
import {units} from './lab-data.mjs'
import {bahasa} from './bahasa-isi.mjs'

export const pelajaran={
  T0:{title:'Gelas kecil dan air yang cukup',goal:'Mengenal Allah Yang Maha Esa dan bersyukur atas nikmat air.',
    home:'Saat minum bersama, tuang air secukupnya. Contohkan memuji Allah setelah minum. Lain kali, ajak anak menjaga bekal agar tidak terbuang.',
    terkait:'Air di meja IPA S0-K dan nikmat yang disyukuri di E06.'},
  T1:{title:'Jam yang terlambat berdentang',goal:'Mengenal Allah sebagai Pencipta dan memahami batas kegunaan alat.',
    home:'Lentera menerangi meja. Jam membantu kita melihat waktu. Kita merakit bagian yang tersedia. Allah menciptakan segala sesuatu. Cari satu alat lain di rumah dan bicarakan kegunaannya.',
    terkait:'Kegunaan pembungkus di S1-K dan pengaturan waktu di E03.'},
  T2:{title:'Bekal untuk dua perjalanan',goal:'Mensyukuri nikmat Allah dalam ucapan dan perbuatan.',
    home:'Susun bekal bersama. Contohkan menyebut nama Allah sebelum makan, makan dengan tangan kanan dan mengambil bagian yang dekat. Sesudah makan atau minum, contohkan memuji Allah.',
    terkait:'Air untuk dua baki di S2-E dan kebaikan kecil di E08.'},
  T3:{title:'Kompas yang kehilangan arah',goal:'Mengenal doa sebagai ibadah kepada Allah dan memahami bantuan sehari-hari.',
    home:'Kita berdoa kepada Allah agar diberi kemudahan. Kita dapat meminta teman membantu membawa buku. Saat tersesat kita dapat bertanya arah. Kompas tidak menjamin keselamatan.',
    terkait:'Magnet di S3-F dan penunjuk arah di E39.'},
  T4:{title:'Baris yang hilang di observatorium',goal:'Mempelajari nama dan sifat Allah berdasarkan dalil tanpa menyerupakan-Nya dengan ciptaan.',
    home:'Baca Al-Hasyr ayat 24 dan Asy-Syura ayat 11 bersama. Pelajari Al-Khaliq, Maha Pencipta. Jika mendengar sebutan baru, mintalah guru menunjukkan dalilnya. Jangan menebak dari benda atau julukan tokoh.',
    terkait:'Catatan pengukuran di S4-F dan pemeriksaan berita di E30.'},
  T5:{title:'Perbaikan yang tak terlihat',goal:'Mempelajari ikhlas dalam ibadah dan membedakan hasil kerja dari niat.',
    home:'Bayangkan pekerjaan bersama yang mendapat pujian. Apa yang dapat kita periksa pada laporannya? Ajak anak meluruskan niatnya sendiri tanpa bercerita tentang isi hati atau menebak niat orang lain.',
    terkait:'Pengukur air di S5-F dan pekerjaan yang tersembunyi di Pulau Kubus.'},
  T6:{title:'Satu tempat di dermaga',goal:'Berusaha, bermusyawarah, memohon pertolongan Allah dan bertawakal kepada-Nya.',
    home:'Bicarakan persiapan tugas sekolah serta langkah saat hasilnya berbeda dari harapan. Kita dapat meminta saran dan mengubah rencana. Kita memohon pertolongan dan bertawakal kepada Allah. Alat tidak menentukan nasib.',
    terkait:'Jalur aman di S6-E, konvoi F6 dan perjalanan pulang di E42.'}
}

// Nomor kitab dan bab mengikuti edisi indeks sumber. Isi di sini hanya topik, tanpa kutipan.
export const hadis={
  'bukhari:1':['Al-Bukhari','Umar bin Al-Khattab','Awal wahyu',1,1,'Niat dalam beramal'],
  'bukhari:2856':['Al-Bukhari','Muadz bin Jabal','Jihad dan perjalanan',56,46,'Beribadah hanya kepada Allah'],
  'bukhari:5376':['Al-Bukhari','Umar bin Abi Salamah','Makanan',70,2,'Adab sebelum dan ketika makan'],
  'bukhari:6410':['Al-Bukhari','Abu Hurairah','Doa',80,68,'Nama-nama Allah'],
  'muslim:2664':['Muslim','Abu Hurairah','Takdir',46,8,'Mengusahakan yang bermanfaat dan memohon pertolongan Allah'],
  'muslim:2734a':['Muslim','Anas bin Malik','Zikir dan doa',48,24,'Memuji Allah setelah makan dan minum']
}
const nikmat=ayat('An-Nahl',16,'53'),indra=ayat('An-Nahl',16,'78'),bukti=ayat("Al-Isra'",17,'36')
const tawakal=ayat('Ali Imran',3,'159'),ibadah=ayat('Al-Fatihah',1,'5'),nasihat=ayat('Luqman',31,'13')
export const rujukan={
  T0:[[ayat('Al-Ikhlas',112,'1–4'),nikmat],['muslim:2734a']],
  T1:[[ayat('Az-Zumar',39,'62'),ayat('Al-Baqarah',2,'21')],['bukhari:2856']],
  T2:[[nikmat,indra],['bukhari:5376','muslim:2734a']],
  T3:[[ibadah,ayat('Al-Baqarah',2,'186'),nasihat],['bukhari:2856']],
  T4:[[ayat('Al-Hasyr',59,'24'),ayat('Asy-Syura',42,'11'),ayat('Al-A‘raf',7,'180')],['bukhari:6410']],
  T5:[[ayat('Al-An‘am',6,'162'),ibadah],['bukhari:1']],
  T6:[[tawakal,nasihat,ibadah],['muslim:2664']],
  S0:[[nikmat]],S1:[[indra]],S2:[[nikmat]],S3:[[bukti]],S4:[[bukti]],S5:[[nikmat]],S6:[[tawakal]],
  ...Object.fromEntries(Array.from({length:7},(_,g)=>['B'+g,[[indra]]])),
  F4:[[ayat('An-Nisa',4,'58')],['muslim:2664']],F5:[[nikmat]],F6:[[tawakal],['muslim:2664']]
}

function riwayat(key){
  const [kitab,perawi,nama,jilid,bab,tema]=hadis[key]
  return `<p><a href="https://sunnah.com/${key}" target="_blank" rel="noopener noreferrer">Sahih ${kitab} ${key.split(':')[1]}</a>
    · ${tema}<br><small>Kitab ${jilid} (${nama}), bab ${bab}. Riwayat ${perawi}. Derajat sahih.</small></p>`
}

const pendamping={
  F4:'Bandingkan tugas mengantar peti dan keputusan memakai lampu yang tersisa untuk menolong kapal lain.',
  F5:'Periksa persediaan di kedua bak beserta aliran hilir. Bicarakan bagaimana memenuhi kebutuhan bersama ketika air terbatas.',
  F6:'Bandingkan rencana pertama dengan rute akhir. Bicarakan usaha menjemput kapal yang tertinggal sambil menjaga tepian.'
}

export function panel(id){
  const bagian=id.slice(0,2)
  const [ayat,riwayatSahih=[]]=rujukan[bagian]
  const topik=pelajaran[bagian]
  const lab=units[id]
  const petunjuk=lab?lab.home+' '+pelajaran['T'+id[1]].goal:bahasa[id]?.home||topik?.home||pendamping[id]
  return `<div class="th-sumber">
    <h3>Bersama pendamping</h3><p>${aman(petunjuk)}</p>
    ${topik?`<p><b>Jelajahi juga</b> · ${aman(topik.terkait)}</p>`:''}
    <details><summary>Rujukan Al-Qur’an${riwayatSahih.length?' dan Sunnah':''}</summary>
      ${ayat.map(ayatHtml).join('')}
      ${riwayatSahih.length?`<h3>Hadis untuk dipelajari</h3>${riwayatSahih.map(riwayat).join('')}`:''}
      <p><small>Terjemahan dan bacaan hadis belum tersedia. Tilawah dari MP3Quran ikut tersimpan saat mengunduh kegiatan. Bacaan masih menunggu pemeriksaan dengar. Sumber lain tersedia di ${qari}.</small></p>
    </details>
    <p><small>Penjelasan belajar dan pilihan rujukan ini masih menunggu telaah ahli.</small></p>
  </div>`
}

// Gunakan baris pengamatan hanya setelah peristiwa yang disebut memang terjadi.
const utama=['S0-F','S1-K','S2-E','S3-F','S4-F','S5-F','S6-E']
const urutan={F4:28,F5:44,F6:44}
export function suaraTanda(id){
  // Bahasa: apa yang dilatih, nikmat pendengaran dan penglihatan, lalu satu pertanyaan. Kelas 3 ke atas bertemu bahasa pelabuhan lain.
  if(id[0]==='B')return ['BT-'+(id[3]==='K'?1:2),'BT-3','BT-4',...(id[1]>2?['BT-5']:[])]
  const bagian=id.slice(0,2),g=+id[1]
  const mulai=urutan[id]||(id[0]==='T'?(g<3?9:13):(g<4?13:17))
  let indeks=[mulai,mulai+1,mulai+2]
  if(id[0]==='T')indeks.push(mulai+3)
  if(id[0]==='S'&&id!==utama[g])indeks.shift()
  return indeks.map(n=>bagian+'-'+String(n).padStart(2,'0'))
}

function kisahAkhir(state){
  if(!['A','B'].includes(state.akhir))return ''
  const rute=['dekat','luar']
  return `<p>Rencana awal melalui jalur ${rute[state.rencana===1?1:0]}. ${state.angin?'Angin menutup jalur luar.':'Penanda jalur dekat padam.'}
    Kita memakai jalur ${rute[state.jalur===1?1:0]}. ${state.akhir==='A'?'Dermaga menerima peti.':'Peti dititipkan di pos. Alat dibawa pulang dan jadwal penjemputan dikirim.'}</p>`
}

export function tanda(id,state={}){
  const teks=suaraTanda(id).map(k=>aman(lines[k].text))
  if(teks.length===2)teks.unshift(aman(units[id].effect))
  const [amati,renungan,tanya,akhir]=teks
  return `<article class="th-tanda"><h3>Yang kita amati</h3><p>${amati}</p>
    ${id==='T6'?kisahAkhir(state):''}
    <p>${renungan}</p><p><strong>${tanya}</strong></p>
    ${akhir?`<p>${akhir}</p>`:''}
    <small>Kamu boleh merenung sendiri atau langsung lanjut.</small>
    ${panel(id)}</article>`
}
