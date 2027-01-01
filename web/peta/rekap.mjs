// Semua kegiatan satu kelas beserta keadaannya, untuk Peta Kila. Tanpa DOM: yang masuk hanya catatan yang sudah ada.
// Tidak ada progres baru yang disimpan di sini. Syarat gembok tetap milik akses.mjs, progres.mjs, dan hadiah.mjs.
import {images} from '../ilustrasi.mjs'
import {musim,idEpisode} from '../petualangan/naskah.mjs'
import {permainanBebas,kunciBebas,alamatBebas,slotBebas} from '../permainan.mjs'
import {openRecords,activityIds,labIds,canPlay,finals} from '../jalur/progres.mjs'
import {units} from '../jalur/lab-data.mjs'
import {bahasa} from '../jalur/bahasa-isi.mjs'
import {pelajaran} from '../jalur/tauhid-sumber.mjs'
import {tauhid,jenisTauhid} from '../jalur/tauhid-isi.mjs'
import {karya,jenisKarya} from '../jalur/karya-isi.mjs'
import {permainan,cerita,mainan,alamatPintu} from '../bonus/daftar.mjs'

export const keadaan=['selesai','sedang','belum','terkunci']
export const namaKeadaan={selesai:'Selesai',sedang:'Sedang',belum:'Belum',terkunci:'Terkunci'}
const tombol={selesai:'Main lagi',sedang:'Lanjutkan',belum:'Mulai'}
const kegiatan=o=>({tombol:tombol[o.status],alasan:'',rincian:'',waktu:0,...o})
const isi=(n,total)=>n===total?'selesai':n?'sedang':'belum'

function matematika(c,g){
  return c.book.levels[g].chapters.map((bab,i)=>{
    const lembar=bab.worksheets,selesai=lembar.filter(id=>c.sheets[id]?.done),
      jalan=lembar.filter(id=>c.sheets[id]?.updated&&!c.sheets[id].done).sort((a,b)=>c.sheets[b].updated-c.sheets[a].updated)
    const status=isi(selesai.length||(jalan.length?.5:0),lembar.length)
    return kegiatan({id:`bab-${g}-${i+1}`,nama:bab.title,label:'Bab '+(i+1),gambar:images[lembar[0]]?{src:images[lembar[0]].hero}:{seni:i+1},status,
      ke:status==='selesai'?`#/bab/${g}/${i+1}`:'#/latihan/'+(jalan[0]||lembar.find(id=>!c.sheets[id]?.done)),
      rincian:`${selesai.length} dari ${lembar.length} lembar`,waktu:c.sheets[jalan[0]]?.updated||0})
  })
}
function petualangan(c,g){
  return musim[g].episode.map((e,i)=>{
    const a=c.akses(g,i+1),status={tamat:'selesai',berjalan:'sedang',siap:'belum',terkunci:'terkunci'}[a.status]
    return kegiatan({id:idEpisode(g,i+1),nama:e.judul,label:'Episode '+(i+1),gambar:{lembar:'tempat',x:i,y:g,kolom:6,baris:7},status,ke:a.ke,
      alasan:status==='terkunci'?a.alasan:'',...(status==='terkunci'&&{tombol:a.tombol}),waktu:c.simpanan?.episode(idEpisode(g,i+1))?.pada||0})
  })
}
function bebas(c,g,arena){
  return permainanBebas.map(({id,nama,ringkas},i)=>{
    const misi=[1,2,3,4,5],bintang=misi.filter(n=>id==='pulau'?c.cubes[g+'-'+n]?.earned===true:arena[slotBebas(id,g,n)]?.star===true)
    const mulai=misi.some(n=>id==='pulau'?c.cubes[g+'-'+n]:arena[slotBebas(id,g,n)]?.moves?.length)
    const status=isi(bintang.length||(mulai?.5:0),5)
    return kegiatan({id:id+'-'+g,nama,label:ringkas,gambar:{lembar:'main',x:i%3,y:Math.floor(i/3),kolom:3,baris:3},status,
      ke:alamatBebas(id,g,misi.find(n=>!bintang.includes(n))||1),rincian:`${bintang.length} dari 5 bintang`})
  })
}
const judul=id=>(units[id]||bahasa[id]||pelajaran[id]||tauhid[id]||karya[id])?.title||finals[id]
const labelJalur=id=>id[0]==='S'?'Percobaan':id[0]==='F'?'Game akhir kelas':id[0]==='T'?'Bengkel Kila':id[0]==='B'?(id[1]<3?'Bahasa Indonesia':'Bahasa Inggris'):jenisTauhid[id[0]]||jenisKarya[id[0]]
function jalur(c,mapel,g,catatan){
  return activityIds(mapel,g).map(id=>{
    const p=catatan.get(id),boleh=canPlay(id,catatan.done),jalan=Object.keys(p.state).some(k=>k!=='punya')
    const status=p.done?'selesai':!boleh?'terkunci':jalan?'sedang':'belum',sisa=labIds(g).filter(l=>!catatan.done(l))
    return kegiatan({id,nama:judul(id),label:labelJalur(id),gambar:{src:`/jalur/potret/${id}.webp`},status,
      ke:'#/jelajah/'+(boleh?id:sisa[0]),...(!boleh&&{alasan:`Selesaikan ${sisa.length} percobaan IPA dulu.`,tombol:'Ke percobaan'})})
  })
}
function halaman(c){
  const {hadiah:h}=c,kunci=h.kunci?{alasan:'Kamu punya kunci. Pilih pintunya, yuk!',ke:'#/pintu',tombol:'Buka pintu'}:
    h.siap?{alasan:'Kuncinya ada di dalam kado.',ke:'#/halaman',tombol:'Buka kado'}:
    {alasan:'Selesaikan satu kegiatan. Nanti dapat kado dan kunci.',ke:'',tombol:'Cari kegiatan'}
  const pintu=({id,nama},label,gambar)=>{
    const status=h.dimainkan(id)?'selesai':h.terbuka(id)?'belum':'terkunci'
    return kegiatan({id,nama,label,gambar:{src:`/bonus/potret/${gambar}.webp`},status,ke:alamatPintu(id),...(status==='terkunci'&&kunci)})
  }
  const timbang=(id,nama,simpanan)=>{const n=new Set(Array.isArray(simpanan.stars)?simpanan.stars:[]).size
    return kegiatan({id,nama,label:'Timbang Tepat',gambar:{lembar:'main',x:0,y:2,kolom:3,baris:3},status:isi(Math.min(2,n),2),ke:'#/'+id,rincian:`${Math.min(2,n)} dari 2 bintang`})}
  return [...permainan.map(p=>pintu(p,'Game bonus','main-'+p.id)),...cerita.map(k=>pintu(k,'Cerita',k.sampul)),
    timbang('dua','Dua Piring',c.baca('arkana.ja1.dua.v1')),timbang('neraca','Buat 5',c.baca('arkana.ja1.teluk.v1'))]
}

const pulau=[
  ['math','Matematika','Baca dan latihan'],['tualang','Petualangan','Cerita di Arena 3D'],['main','Main bebas','Sembilan game 3D'],
  ['ipa','IPA','Coba dan amati'],['tauhid','Tauhid','Game, kisah, dan ibadah'],['bahasa','Bahasa','Indonesia dan Inggris'],['halaman','Halaman Kila','Kado, game, dan cerita']]
/**
 * rekap({book,sheets,cubes,akses,simpanan,hadiah,storage},g) -> tujuh pulau: {id,nama,ringkas,isi,hitung,tautan}.
 * Simpanan yang rusak dianggap kosong, sama seperti di permainannya.
 */
export function rekap(ctx,g){
  const baca=k=>{try{const d=JSON.parse(ctx.storage?.getItem(k));return d&&typeof d==='object'&&!Array.isArray(d)?d:{}}catch{return {}}}
  const c={...ctx,baca},catatan=openRecords(ctx.storage),mainanPunya=mainan.filter((_,n)=>ctx.hadiah.punya(n)).length
  const daftar={math:()=>[...matematika(c,g),...jalur(c,'ruang',g,catatan)],tualang:()=>petualangan(c,g),main:()=>bebas(c,g,baca(kunciBebas)),
    ipa:()=>jalur(c,'ipa',g,catatan),tauhid:()=>jalur(c,'tauhid',g,catatan),bahasa:()=>jalur(c,'bahasa',g,catatan),halaman:()=>halaman(c)}
  const tautan={math:[['Ruang & Bentuk','#/ruang/'+g]],tualang:[['Arena 3D','#/arena/'+g],['Jurnal','#/jurnal']],main:[['Arena 3D','#/arena/'+g]],
    ipa:[['Peta IPA','#/ipa/'+g],['Jurnal IPA','#/jurnal/ipa']],tauhid:[['Peta Tauhid','#/tauhid/'+g],['Tilawah','#/tilawah'],['Jurnal Tauhid','#/jurnal/tauhid']],
    bahasa:[['Peta Bahasa','#/bahasa/'+g],['Jurnal Bahasa','#/jurnal/bahasa']],
    halaman:[[`Mainan ${mainanPunya} dari ${mainan.length}`,'#/halaman'],ctx.hadiah.siap?[`${ctx.hadiah.siap} kado menunggu`,'#/halaman']:[`Pintu ${ctx.hadiah.pintuTerbuka} dari ${permainan.length+cerita.length}`,'#/pintu']]}
  return pulau.map(([id,nama,ringkas])=>{
    const isi=daftar[id](),hitung=Object.fromEntries(keadaan.map(k=>[k,isi.filter(x=>x.status===k).length]))
    return {id,nama,ringkas,isi,hitung,tautan:tautan[id]||[]}
  })
}
/**
 * Satu ajakan Kila: yang sedang dimainkan, pulau yang belum pernah dikunjungi, atau kegiatan berikutnya.
 * Tiap kunjungan mengambil giliran berikutnya supaya yang belum dikenal ikut ditawarkan.
 */
export function saran(daftar,giliran=0){
  const semua=daftar.flatMap(p=>p.isi.map(k=>({pulau:p,kegiatan:k}))),bisa=p=>p.isi.find(k=>k.status==='belum')
  const jalan=semua.filter(x=>x.kegiatan.status==='sedang').sort((a,b)=>b.kegiatan.waktu-a.kegiatan.waktu)[0]
  const asing=daftar.find(p=>!p.hitung.selesai&&!p.hitung.sedang&&bisa(p)),
    berikut=daftar.filter(bisa).sort((a,b)=>a.hitung.selesai/a.isi.length-b.hitung.selesai/b.isi.length)[0]
  const pilih=[jalan,asing&&{pulau:asing,kegiatan:bisa(asing)},berikut&&{pulau:berikut,kegiatan:bisa(berikut)}].filter(Boolean)
    .filter((x,i,a)=>a.findIndex(y=>y.kegiatan.id===x.kegiatan.id)===i)
  return pilih.length?pilih[giliran%pilih.length]:null
}

/** Mode terakhir, jumlah kunjungan, dan lampu yang sudah pernah dilihat menyala. */
export const kunciPeta='arkana.peta.v1'
export function bukaCatatanPeta(storage){
  let d={v:1,mode:'peta',kali:0,lihat:null}
  try{
    const p=JSON.parse(storage?.getItem(kunciPeta))
    if(p?.v===1)d={v:1,mode:p.mode==='daftar'?'daftar':'peta',kali:Number.isInteger(p.kali)&&p.kali>0?p.kali%1e6:0,
      lihat:Array.isArray(p.lihat)?[...new Set(p.lihat.filter(x=>typeof x==='string'&&x.length<16))].slice(0,400):null}
  }catch{/* mulai dari awal */}
  const simpan=()=>{try{storage?.setItem(kunciPeta,JSON.stringify(d))}catch{/* cukup di ingatan */}}
  return {get mode(){return d.mode},aturMode(m){d.mode=m;simpan()},get kali(){return d.kali},datang(){d.kali++;simpan()},
    /** Kode yang baru selesai sejak kunjungan terakhir. Pada kunjungan pertama semuanya dianggap sudah dilihat. */
    baru(selesai){
      const baru=d.lihat?selesai.filter(id=>!d.lihat.includes(id)):[]
      if(!d.lihat||baru.length){d.lihat=[...new Set([...d.lihat||[],...selesai])];simpan()}
      return baru
    }}
}
