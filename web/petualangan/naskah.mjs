// Daftar 7 musim dan 42 episode. Berkas kecil ini cukup untuk peta dan pintu masuk.
// Isi episode baru diunduh ketika episodenya dibuka.
import {lembarBab} from './nilai.mjs'

export const versi=1

const m=(judul,tempat,rangkuman,cahaya,episode)=>({judul,tempat,rangkuman,cahaya,episode})
const data=[
  m('Langit Kota Balok','Planet samudra nila',
    'Badai debu bintang memadamkan enam mercusuar. Kila, lentera kecil dari Kota Balok, mendengar tiga ketukan dari sebuah peti.',
    'Inti cahaya pertama dan pita biru',[
    ['Tiga ketukan di Kota Balok','Membilang, menambah, dan mengambil balok sampai 5.'],
    ['Gerbong yang belum penuh','Mengenali jumlah sampai 10 dan mencari pasangan 10.'],
    ['Lentera di Bukit Tenda','Menambah dan mengurangi sampai 10.'],
    ['Lipat membuka layar','Mengenal belasan dengan singgah di 10.'],
    ['Dua berkas di mercusuar','Membandingkan dua cara berhitung.'],
    ['Peti di Pulau Harta','Mengelompokkan sepuluh sampai 40.']]),
  m('Pasar di Atas Cincin','Cincin es',
    'Kila dan Tera menemukan surat untuk kapal terakhir. Cahaya pertama sudah menyala, tetapi pita menuju menara berikutnya putus.',
    'Roda gigi bercap kereta',[
    ['Pelampung yang bertukar tempat','Membaca, mengurutkan, dan membandingkan sampai 20.'],
    ['Penggulung yang lapar','Menjumlahkan dengan membuat kelompok 10.'],
    ['Kait yang pergi bersama angkutan','Mencari sisa dan selisih sampai 20.'],
    ['Tangga yang mengingat pola','Mencari pasangan dan melanjutkan pola.'],
    ['Gudang seratus gulung','Menyusun puluhan dan satuan sampai 100.'],
    ['Bazar di ujung jembatan','Mengukur panjang dan berbelanja.']]),
  m('Kereta Kargo Nebula','Planet hijau di tepi nebula',
    'Dua cahaya sudah menjaga jalan pulang. Roda gigi dari pasar ternyata milik kereta antariksa yang rusak.',
    'Lensa pecah dan petunjuk ke Bengkel Prisma',[
    ['Lokomotif tiga ruang','Menentukan nilai tempat sampai 999.'],
    ['Dua kiriman inti','Menjumlahkan tiga angka dengan menukar.'],
    ['Buka peti cadangan','Mengurangkan tiga angka dengan membuka kemasan.'],
    ['Panel di atap kereta','Mengalikan lewat baris dan kolom.'],
    ['Kapsul untuk setiap stasiun','Membagi sama banyak.'],
    ['Keberangkatan ke bintang biru','Waktu, panjang, dan uang rupiah.']]),
  m('Bengkel Prisma','Asteroid safir',
    'Tiga menara sudah menyala. Kereta membawa lensa yang pecah. Tanpa prisma, cahaya berikutnya berbelok ke ruang kosong.',
    'Denah observatorium di awan',[
    ['Rak seribu prisma','Mengurutkan dan melanjutkan pola sampai 1.000.'],
    ['Jejak pecahan kaca','Menambah dan mengurangi tiga angka.'],
    ['Roda pemantul','Menghubungkan perkalian dan pembagian.'],
    ['Toko di antara dua matahari','Menghitung waktu dan uang kembalian.'],
    ['Cahaya yang terbagi','Membaca dan membandingkan pecahan.'],
    ['Lensa yang bisa terbang','Mengubah satuan panjang dan berat.']]),
  m('Observatorium di Atas Awan','Planet awan',
    'Empat cahaya menyala. Denah dari prisma menunjukkan observatorium di atas awan. Tera ingin mencari menara ketujuh dari sana.',
    'Cetak biru kincir air',[
    ['Lift sepuluh ribu','Menguraikan bilangan sampai 10.000.'],
    ['Mesin dua susunan','Urutan operasi dan tanda kurung.'],
    ['Dua roda bertemu','Kelipatan, faktor, dan petak.'],
    ['Jendela yang sama terang','Menemukan pecahan senilai.'],
    ['Teras dua bentuk','Menghitung luas dan keliling.'],
    ['Sinyal dari lembah','Membaca dan memperbaiki data.']]),
  m('Kincir di Planet Hujan','Planet hujan',
    'Lima mercusuar sudah mengirim sinyal. Menara keenam mengambil daya dari kincir, tetapi airnya tidak sampai ke sana.',
    'Peta enam menara yang lengkap',[
    ['Pintu air di antara awan','Urutan operasi pada volume air.'],
    ['Satu irama untuk dua pompa','Memilih FPB atau KPK.'],
    ['Bilah yang terpotong','Menghitung pecahan berbeda penyebut.'],
    ['Takaran di ruang mesin','Menghitung desimal dalam liter.'],
    ['Tangki dengan alas tersembunyi','Menghitung luas alas dan volume.'],
    ['Catatan tiga saluran','Mencari rata-rata dari data.']]),
  m('Cahaya yang Pulang Terakhir','Samudra gelap di dekat Kota Balok',
    'Enam mercusuar sudah menyala. Setiap kali Lipat berbelok, titik ketujuh di peta ikut bergerak.',
    'Surat yang akhirnya dibuka',[
    ['Jejak sebelum badai','Membalik urutan operasi.'],
    ['Tambalan layar surya','Mengalikan dan membagi pecahan.'],
    ['Dua warna di peta bintang','Memakai rasio dan skala.'],
    ['Cadangan yang tak terlihat','Menghitung persen dan nilai awal.'],
    ['Pintu pasang','Menghitung waktu, jarak, dan debit.'],
    ['Untuk yang paling akhir pulang','Memilih rute dengan perhitungan.']])
]

export const idEpisode=(musim,bab)=>'E'+String(musim*6+bab).padStart(2,'0')
export const letakEpisode=id=>{
  const n=/^E(\d\d)$/.test(id)?+id.slice(1)-1:-1
  return n<0||n>41?null:{musim:Math.floor(n/6),bab:n%6+1}
}
export const musim=data.map((s,g)=>({...s,musim:g,
  episode:s.episode.map(([judul,tujuan],i)=>({id:idEpisode(g,i+1),musim:g,bab:i+1,judul,tujuan,
    sebelumnya:i?idEpisode(g,i):null,berikut:i<5?idEpisode(g,i+2):data[g+1]?idEpisode(g+1,1):null}))}))
export const episode=Object.fromEntries(musim.flatMap(s=>s.episode).map(e=>[e.id,e]))

/** Barang dari musim sebelumnya hanya bagian cerita. Meminjamnya tidak memberikan tanda atau bintang. */
export function ceritaMusim(g,simpanan){
  const {rangkuman}=musim[g]
  if(!g||simpanan.episode(idEpisode(g-1,6))?.tamat)return rangkuman
  const bekal=musim[g-1].cahaya
  return rangkuman+' Kila meminjamkan '+bekal[0].toLowerCase()+bekal.slice(1)+' kepadamu.'
}

/** Muat naskah satu episode. Dunia 3D musimnya dimuat terpisah oleh main.mjs. */
export const muatEpisode=async (id,buku)=>{
  const {musim:g,bab}=letakEpisode(id)||{}
  if(g===undefined)throw new Error('Episode tidak dikenal: '+id)
  const lembar=buku&&lembarBab(buku,g,bab)?.map(l=>l.id)
  if(buku&&!lembar)throw new Error('Bab tidak cocok dengan episode '+id)
  const naskah=(await import(`./musim${g}/${id.toLowerCase()}.mjs`)).default
  if(naskah.id!==id)throw new Error('Naskah tidak cocok dengan episode '+id)
  return {...naskah,...episode[id],versi,lembar}
}
