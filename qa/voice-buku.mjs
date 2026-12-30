// node qa/voice-buku.mjs [--missing]. Hanya buku terbitan dan contoh sintetis.
// Audit ketersediaan MP3, tanpa data profil, kunci jawaban, browser atau TTS.
import assert from 'node:assert/strict'
import {readFileSync,statSync} from 'node:fs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {screenInstruction,screenHint,narasiSoal} from '../web/narasi.mjs'
import {feedbackVoice,questionVoice,responses} from '../web/guru.mjs'
import {voiceClips} from '../web/voice-map.mjs'
import {episode} from '../web/petualangan/naskah.mjs'
import {aksesEpisode} from '../web/petualangan/akses.mjs'
import {ambang,lembarBab} from '../web/petualangan/nilai.mjs'
import {tanda,tandaMain,pendamping} from '../web/petualangan/tanda.mjs'
import {ucapanTanda} from '../web/petualangan/kartu.mjs'

const web=path=>new URL('../web/'+path,import.meta.url)
const gagal='Perjalanan ini belum bisa dibuka. Periksa koneksimu, lalu coba lagi.'

const periksa=({questions},benar=questions.length)=>({
  revisi:1,final:{benar,total:questions.length,revisi:1},
  results:Object.fromEntries(questions.map((q,i)=>[q.id,i<benar]))
})

// Satu contoh per jumlah pecahan yang mungkin, tanpa membulatkan per lembar.
// Hanya nilai di bawah ambang yang diucapkan di pintu dan kartu peta.
function variasiNilai(lembar){
  const satu=lembar.reduce((n,s)=>n*s.questions.length,1)
  let contoh=new Map([[0,{}]])
  for(const s of lembar){
    const berikut=new Map(),total=s.questions.length
    for(const [jumlah,c] of contoh)for(let benar=0;benar<=total;benar++){
      const n=jumlah+benar*(satu/total)
      if(100*n>=ambang*lembar.length*satu||berikut.has(n))continue
      berikut.set(n,{...c,[s.id]:periksa(s,benar)})
    }
    contoh=berikut
  }
  return contoh.values()
}

// Uji ucapan utuh dari peta, door() dan akhir Lembar 10. Satu komponen yang hilang
// membuat seluruh kalimat tidak dapat dibaca oleh voiceClips.
function gabungan(buku,add){
  for(const {id,judul,musim,bab,tujuan} of Object.values(episode)){
    add(`${judul}. ${gagal} Ketuk Coba lagi.`,'pintu-utuh '+id)
    const lembar=lembarBab(buku,musim,bab),catatan={},peta=new Set()
    function baca(c=catatan,opsi={}){
      const {boleh,alasan,tombol,ke}=aksesEpisode({buku,catatan:c,...opsi},musim,bab)
      peta.add(alasan)
      const ajakan=`${alasan} Ketuk ${tombol}.`
      if(!boleh)add(`${judul}. ${ajakan}`,'pintu-utuh '+id)
      const akhir=lembar.at(-1),hasil=c[akhir.id]
      if(hasil?.final){
        const {follow}=feedbackVoice(akhir,akhir.questions.length-1,{[akhir.questions[0].id]:'x'},
          {results:hasil.results,correct:hasil.final.benar})
        const lanjut=ke==='#/latihan/'+akhir.id?alasan:ajakan
        add([follow,lanjut].filter(Boolean).join(' '),'akhir-bab '+id)
      }
      return ajakan
    }
    for(const jejak of [{dibuka:true},{dibuka:true,titik:{langkah:1}},{tamat:true}]){
      baca({},{simpanan:{episode:()=>jejak}})
    }
    if(bab>1)baca({},{kunciPendamping:true})
    if(bab>1)baca()
    for(const s of lembar){
      if(bab>1){catatan[s.id]={score:0};baca()}
      catatan[s.id]=periksa(s)
      if(bab>1||s.sheet===10)baca()
    }
    if(bab>1){
      baca(catatan,{simpanan:{episode:k=>k===id?null:{tamat:true}}})
      // Bila urutan pengerjaan bebas, jumlah selesai tidak menentukan lembar berikutnya.
      for(let n=1;n<lembar.length;n++)for(let i=0;i<n;i++){
        const terisi=lembar.slice(0,n+1).filter((_,j)=>i!==j)
        baca(Object.fromEntries(terisi.map(s=>[s.id,catatan[s.id]])))
      }
      for(const c of variasiNilai(lembar))baca(c)
    }
    if(bab>2)for(const s of lembarBab(buku,musim,bab-1)){
      catatan[s.id]=periksa(s)
      baca()
    }
    if(id==='E08'){
      const scores=[5,5,8,5,5,4,5,1,1,1]
      lembar.forEach((s,i)=>{catatan[s.id]=periksa(s,scores[i])})
      assert.equal(baca(),'Nilaimu 79,92. Ayo coba lagi sampai 80. Ketuk Buka Lembar 8.')
    }
    for(const alasan of peta)add(`Bab ${bab}. ${judul}. ${tujuan} ${alasan}`,'peta '+id)
  }
}

export function daftarBuku({utuh=true}={}){
  const book=JSON.parse(readFileSync(web('buku.json')))
  const cards=JSON.parse(readFileSync(web('percobaan.json')))
  const src=readFileSync(web('app.mjs'),'utf8')
  const full=[]
  function add(raw,contoh,clip){
    assert.ok(raw?.trim(),contoh)
    const text=raw.replace(/\s+/g,' ').trim()
    full.push({role:'guru',text,contoh,...(clip?{clip:'guru/'+clip}:{})})
  }
  for(const action of ['Mulai belajar','Lanjut belajar','Berlatih lagi'])
    add('Selamat datang di Jejak Angka! Pilih kelasmu di peta belajar. Ketuk '+action+' atau pilih satu bab. Untuk bermain, ketuk Arena 3D.','beranda '+action)
  add('Halo! Yuk, kita belajar bersama. Hitung baloknya satu per satu.','pengaturan Coba suara')
  for(const level of book.levels)for(const ch of level.chapters)
    add(ch.title+'. '+ch.goal+' Pilih satu lembar untuk mulai berlatih.','bab '+level.grade+'/'+ch.number)
  for(const s of Object.values(book.worksheets)){
    const inst=screenInstruction(s),steps=s.kind==='match'?1:s.questions.length
    add(inst,'instruksi '+s.id)
    for(let i=0;i<steps;i++){
      const q=s.questions[i]
      add(narasiSoal(s,i,inst),'guru '+q.id+' '+s.kind,questionVoice(s).clip)
      if(['story','choice'].includes(s.kind))add(q.text,'dengar-soal '+q.id)
    }
    add(screenHint(s),'petunjuk '+s.id)
    // Seluruh bentuk keluaran publik, tanpa menggunakan jawaban asli.
    const [q]=s.questions
    const voice=feedbackVoice(s,steps-1,{[q.id]:'x'},{results:{},correct:0})
    if(voice.follow)add(voice.follow,'umpan-balik '+s.id)
    if(s.questions.length>1)for(const first of s.questions){
      const results=Object.fromEntries(s.questions.map(x=>[x.id,x!==first]))
      const follow=feedbackVoice(s,steps-1,{},{results,correct:s.questions.length-1}).follow
      if(follow)add(follow,'ulangi '+first.id)
    }
  }
  for(const [name,phrase] of Object.entries(responses))add(phrase,'hasil '+name,name)
  for(const [i,c] of cards.entries())for(const t of ['Siapkan '+c.tools+'. '+c.a,c.b,c.reflect])
    add(t,'percobaan '+(487+i))
  for(const [id,t] of Object.entries({...tanda,...tandaMain}))
    for(const text of ucapanTanda(t))add(text,'jurnal '+id)
  // Semua bagian yang disambung oleh doorway(), door() dan feedbackVoice().
  const status=t=>add(t,'pintu Lembar 10')
  for(const e of Object.values(episode))add(e.judul+'.','judul '+e.id)
  for(const s of ['Siap berangkat! Bismillah.','Alhamdulillah, nilai babmu cukup.',
    'Perjalananmu masih menunggu.','Dibuka dengan kunci pendamping.','Alhamdulillah, perjalanan ini sudah selesai.',
    'Selesaikan perjalanan sebelumnya dulu.',gagal,
    'Selesaikan 10 lembar bab ini dulu. Ayo mulai dari lembar 1.','Masih ada kotak yang kosong. Ayo isi dulu.',
    'Ketuk Periksa untuk menyimpan nilai lembar ini.','Nilaimu 79,92. Ayo coba lagi sampai 80.',
    'Ketuk Coba lagi.','Ketuk Mulai petualangan.','Ketuk Lanjutkan.','Ketuk Main lagi.'])status(s)
  for(let i=1;i<=10;i++){
    status('Periksa jawaban di akhir Lembar '+i+'.')
    status('Ketuk Buka Lembar '+i+'.')
    if(i<=9)status(i+' dari 10 lembar selesai. Ayo lanjutkan lembar '+(i+1)+'.')
    if(i<=5)status('Ketuk Main Bab '+i+'.')
    status('Ketuk Bab 2 · Lembar '+i+'.')
    status('Soal '+i+' masih kosong. Ayo isi dulu.')
  }
  // Teks pendamping yang belum memiliki tombol dengar terpisah.
  const info=t=>add(t,'teks-saja pendamping')
  for(const t of ['Buka semua episode dan pintu bonus di perangkat ini.','Semua episode dan pintu bonus terbuka di perangkat ini.','Episode terbuka lagi lewat latihan.',
    'Untuk orang tua dan guru: tahan tombol ini 2 detik.','Bacakan soal dan beri semangat saat jawaban diperiksa.',
    'Ketuk Dengarkan untuk mengulang. Cek volume media dan suara bahasa Indonesia di HP jika soal belum terbaca.'])info(t)
  const help=src.slice(src.indexOf("if(action==='help')"),src.indexOf("if(action==='reload')"))
  for(const m of help.matchAll(/<p>(.*?)<\/p>/g))info(m[1].replace('</strong><br>','. ').replace(/<[^>]+>/g,''))
  info(pendamping.pembuka)
  for(const t of [...pendamping.lapisSadar,...pendamping.lapisRasa])info(t.judul+'. '+t.isi)
  for(const t of [...pendamping.cara,...pendamping.batas])info(t)
  if(utuh)gabungan(book,add)
  assert.equal(Object.keys(book.worksheets).length,420)
  assert.equal(full.filter(r=>r.contoh.startsWith('guru ')).length,1679)
  assert.equal(cards.length,42)
  return full
}

function audit(){
  const full=daftarBuku(),missing=new Map(),files=new Map(),groups={}
  let optional=0
  function has(id){
    if(!files.has(id)){
      const file=statSync(web('assets/'+id+'.mp3'),{throwIfNoEntry:false})
      files.set(id,file?.isFile()&&file.size>0)
    }
    return files.get(id)
  }
  for(const {role,text,contoh,clip} of full){
    const group=contoh.split(' ')[0]
    if(group==='teks-saja'){optional++;continue}
    const summary=groups[group]??={total:0,tersedia:0}
    summary.total++
    // Klip pengganti generik tidak membacakan soal lengkap.
    const ids=clip?[clip]:voiceClips(role,text)
    if(ids.length&&ids.every(has)){summary.tersedia++;continue}
    const key=role+'\n'+text
    const row=missing.get(key)??{role,text,count:0,contoh}
    row.count++
    missing.set(key,row)
  }
  if(missing.size)process.exitCode=1
  if(process.argv.includes('--missing')){
    const rows=[...missing.values()].sort((a,b)=>b.count-a.count||a.text.localeCompare(b.text,'id'))
    console.log(JSON.stringify(rows,null,2))
  }else{
    console.table(groups)
    console.log(full.length-optional,'entri wajib,',missing.size,'teks unik belum tersedia.')
    console.log(optional,'keterangan pendamping hanya tampil sebagai teks tanpa tombol dengar. Dikecualikan dari audit.')
  }
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))audit()
