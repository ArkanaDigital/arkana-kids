import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {aksesEpisode} from '../web/petualangan/akses.mjs'
import {lembarBab} from '../web/petualangan/nilai.mjs'
import {bukaSimpanan} from '../web/petualangan/simpan.mjs'
import {episode,idEpisode,letakEpisode} from '../web/petualangan/naskah.mjs'

const buku=JSON.parse(readFileSync(new URL('../web/buku.json',import.meta.url)))
const bab=(g,c)=>lembarBab(buku,g,c)
const periksa=(lembar,benar=lembar.questions.length)=>({
  revisi:1,final:{benar,total:lembar.questions.length,revisi:1},
  results:Object.fromEntries(lembar.questions.map((q,i)=>[q.id,i<benar])),score:benar,done:benar===lembar.questions.length,updated:1
})
const penuh=lembar=>Object.fromEntries(lembar.map(s=>[s.id,periksa(s)]))
const pecahan=(lembar,teks)=>Object.fromEntries(teks.split(',').map((p,i)=>[lembar[i].id,periksa(lembar[i],+p.split('/')[0])]))
const gudang=()=>{const isi=new Map();return {getItem:k=>isi.get(k)??null,setItem:(k,v)=>{isi.set(k,v)}}}
const baru=()=>bukaSimpanan(gudang(),{jendela:{}})
const ringkas=({status,boleh,alasan,ke,tombol})=>({status,boleh,alasan,ke,tombol})
const kurang79='5/6,5/5,8/8,5/5,5/5,4/4,5/8,1/5,1/3,1/1'
const pas80='6/6,5/5,8/8,5/5,5/5,4/4,8/8,5/5,0/3,0/1'

test('setiap episode memetakan tepat satu bab buku dengan sepuluh lembar unik',()=>{
  const semua=new Set(),babnya=new Set()
  assert.equal(Object.keys(episode).length,42)
  for(const e of Object.values(episode)){
    assert.deepEqual(letakEpisode(e.id),{musim:e.musim,bab:e.bab})
    assert.equal(buku.levels[e.musim].grade,e.musim)
    assert.equal(buku.levels[e.musim].chapters[e.bab-1].number,e.bab)
    const lembar=bab(e.musim,e.bab)
    assert.deepEqual(lembar.map(s=>[s.grade,s.chapter,s.sheet]),Array.from({length:10},(_,i)=>[e.musim,e.bab,i+1]))
    const jenjang=e.musim?'S'+e.musim:'TK'
    lembar.forEach((s,i)=>{
      assert.equal(s.id,`JA1-${jenjang}-0${e.bab}-${String(i+1).padStart(2,'0')}`)
      semua.add(s.id)
    })
    babnya.add(`${e.musim}/${e.bab}`)
  }
  assert.equal(semua.size,420)
  assert.deepEqual([...semua].sort(),Object.keys(buku.worksheets).sort())
  assert.equal(babnya.size,buku.levels.reduce((n,l)=>n+l.chapters.length,0))
})

test('bab 1 di setiap jenjang langsung terbuka, bab lain menunggu',()=>{
  for(const simpanan of [baru(),null,undefined])for(let g=0;g<7;g++){
    assert.deepEqual(ringkas(aksesEpisode({buku,catatan:{},simpanan},g,1)),
      {status:'siap',boleh:true,alasan:'Siap berangkat! Bismillah.',ke:`#/petualangan/${g}/1`,tombol:'Mulai petualangan'})
    for(let c=2;c<7;c++)assert.deepEqual(ringkas(aksesEpisode({buku,catatan:{},simpanan},g,c)),{
      status:'terkunci',boleh:false,alasan:'Selesaikan 10 lembar bab ini dulu. Ayo mulai dari lembar 1.',
      ke:'#/latihan/'+bab(g,c)[0].id,tombol:'Buka Lembar 1'})
  }
})

test('belum lengkap: sebut jumlahnya dan buka lembar pertama yang belum diperiksa',()=>{
  const lembar=bab(1,2),catatan=penuh(lembar)
  delete catatan[lembar[2].id]
  delete catatan[lembar[6].id]
  const a=aksesEpisode({buku,catatan,simpanan:baru()},1,2)
  assert.deepEqual(ringkas(a),{status:'terkunci',boleh:false,alasan:'8 dari 10 lembar selesai. Ayo lanjutkan lembar 3.',
    ke:'#/latihan/JA1-S1-02-03',tombol:'Buka Lembar 3'})
  assert.deepEqual(a.nilai.kurang,['JA1-S1-02-03','JA1-S1-02-07'])
})

test('nilai 79,92 terkunci dan mengajak ke lembar dengan nilai terendah, nilai 80 cukup',()=>{
  const simpanan=baru()
  simpanan.tamat('E07')
  const a=aksesEpisode({buku,catatan:pecahan(bab(1,2),kurang79),simpanan},1,2)
  assert.deepEqual(ringkas(a),{status:'terkunci',boleh:false,alasan:'Nilaimu 79,92. Ayo coba lagi sampai 80.',
    ke:'#/latihan/JA1-S1-02-08',tombol:'Buka Lembar 8'})
  const b=aksesEpisode({buku,catatan:pecahan(bab(1,2),pas80),simpanan},1,2)
  assert.deepEqual(ringkas(b),{status:'siap',boleh:true,alasan:'Alhamdulillah, nilai babmu cukup.',ke:'#/petualangan/1/2',tombol:'Mulai petualangan'})
  assert.equal(b.nilai.teks,'80')
})

test('42 bab lintas musim: hasil terakhir, batas 80 dan urutan tanpa meminjam kelas lain',()=>{
  const simpanan=baru()
  for(let g=0;g<7;g++)for(let c=1;c<=6;c++){
    const lembar=bab(g,c),catatan=penuh(lembar)
    const lihat=()=>aksesEpisode({buku,catatan,simpanan},g,c)
    const [a,b,d]=lembar
    delete catatan[a.id].final
    assert.deepEqual([lihat().nilai.lengkap,lihat().boleh],[false,c===1],a.id)
    for(const s of [a,b,d])catatan[s.id]=periksa(s,0)
    assert.deepEqual([lihat().nilai.persen,lihat().boleh],[70,c===1])
    catatan[a.id]=periksa(a)
    assert.deepEqual([lihat().nilai.persen,lihat().boleh],[80,true])
    catatan[b.id]=periksa(b)
    assert.deepEqual([lihat().nilai.persen,lihat().boleh],[90,true])
    const id=idEpisode(g,c)
    simpanan.tamat(id)
    assert.equal(lihat().status,'tamat')
    if(c===6&&g<6)assert.equal(simpanan.episode(idEpisode(g+1,1)),null)
  }
  assert.equal(simpanan.episode('E43'),null)
})

test('episode sebelumnya harus tamat, dan tombolnya menuju hal pertama yang menahan',()=>{
  const simpanan=baru(),dulu='Selesaikan perjalanan sebelumnya dulu.'
  const catatan={...penuh(bab(4,2)),...penuh(bab(4,3)),...penuh(bab(4,4))}
  const lihat=c=>{const {boleh,alasan,ke,tombol}=aksesEpisode({buku,catatan,simpanan},4,c);return [boleh,alasan,ke,tombol]}
  // Tiga bab bernilai cukup, tetapi episode bab 1 belum dimainkan.
  for(const c of [2,3,4])assert.deepEqual(lihat(c),[false,dulu,'#/petualangan/4/1','Main Bab 1'])
  simpanan.tamat(idEpisode(4,1))
  assert.equal(lihat(2)[0],true)
  assert.deepEqual(lihat(4),[false,dulu,'#/petualangan/4/2','Main Bab 2'])
  // Bab 5 bernilai cukup, tetapi lembar bab 4 berubah. Lembar bab 4 itulah yang ditunjuk.
  Object.assign(catatan,penuh(bab(4,5)))
  delete catatan[bab(4,4)[6].id]
  simpanan.tamat(idEpisode(4,2))
  simpanan.tamat(idEpisode(4,3))
  assert.deepEqual(lihat(5),[false,dulu,'#/latihan/JA1-S4-04-07','Bab 4 · Lembar 7'])
})

test('kelas lain tidak pernah menjadi syarat dan tidak ikut terbuka',()=>{
  const simpanan=baru()
  assert.equal(aksesEpisode({buku,catatan:{},simpanan},3,1).boleh,true,'E19 tanpa E18')
  const catatan=penuh(bab(3,2))
  assert.equal(aksesEpisode({buku,catatan,simpanan},3,2).alasan,'Selesaikan perjalanan sebelumnya dulu.')
  simpanan.tamat('E19')
  assert.equal(aksesEpisode({buku,catatan,simpanan},3,2).boleh,true)
  for(const g of [0,1,2,4,5,6])assert.equal(aksesEpisode({buku,catatan,simpanan},g,2).boleh,false)
})

test('status mengikuti perjalanan: siap, berjalan, tamat, lalu main lagi',()=>{
  const simpanan=baru(),lihat=()=>{const {status,tombol,alasan}=aksesEpisode({buku,catatan:{},simpanan},0,1);return [status,tombol,alasan]}
  assert.deepEqual(lihat(),['siap','Mulai petualangan','Siap berangkat! Bismillah.'])
  simpanan.buka('E01')
  assert.deepEqual(lihat().slice(0,2),['siap','Mulai petualangan'])
  // Cerita pembuka sudah menulis titik simpan, tetapi belum ada yang bisa dilanjutkan.
  simpanan.catat('E01',{langkah:0,tempat:'dermaga'})
  assert.deepEqual(lihat().slice(0,2),['siap','Mulai petualangan'])
  simpanan.catat('E01',{langkah:0,tempat:'dermaga',dialog:{bagian:'',n:1}})
  assert.deepEqual(lihat().slice(0,2),['berjalan','Lanjutkan'])
  simpanan.catat('E01',{langkah:2,tempat:'gudang'})
  assert.deepEqual(lihat(),['berjalan','Lanjutkan','Perjalananmu masih menunggu.'])
  simpanan.tamat('E01')
  assert.deepEqual(lihat(),['tamat','Main lagi','Alhamdulillah, perjalanan ini sudah selesai.'])
  simpanan.catat('E01',{langkah:0,tempat:'dermaga'})
  assert.deepEqual(lihat().slice(0,2),['tamat','Main lagi'])
  simpanan.catat('E01',{langkah:1,tempat:'gudang'})
  assert.deepEqual(lihat().slice(0,2),['tamat','Lanjutkan'])
})

test('sekali terbuka tetap terbuka walau lembar dikerjakan ulang atau dihapus',()=>{
  const simpanan=baru(),lembar=bab(2,2)
  simpanan.tamat('E13')
  assert.equal(aksesEpisode({buku,catatan:penuh(lembar),simpanan},2,2).boleh,true)
  // Memenuhi syarat saja belum membuka. Anak harus benar-benar masuk.
  assert.equal(aksesEpisode({buku,catatan:{},simpanan},2,2).boleh,false)
  simpanan.buka('E14')
  for(const catatan of [{},pecahan(lembar,lembar.map(s=>'0/'+s.questions.length).join(','))]){
    const a=aksesEpisode({buku,catatan,simpanan},2,2)
    assert.deepEqual([a.boleh,a.status,a.tombol,a.alasan],[true,'siap','Mulai petualangan','Siap berangkat! Bismillah.'])
  }
})

test('kunci pendamping membuka semuanya selama menyala',()=>{
  const simpanan=baru(),semua=()=>Object.values(episode).filter(e=>aksesEpisode({buku,catatan:{},simpanan},e.musim,e.bab).boleh).length
  assert.equal(semua(),7)
  simpanan.aturKunci(true)
  assert.equal(semua(),42)
  const a=aksesEpisode({buku,catatan:{},simpanan},6,6)
  assert.deepEqual([a.status,a.alasan,a.tombol,a.ke],['siap','Dibuka dengan kunci pendamping.','Mulai petualangan','#/petualangan/6/6'])
  assert.equal(aksesEpisode({buku,catatan:{},simpanan,kunciPendamping:false},6,6).boleh,false,'bisa ditanya tanpa kunci')
  simpanan.buka('E42')
  simpanan.catat('E42',{langkah:3})
  simpanan.buka('E12')
  simpanan.tamat('E12')
  simpanan.aturKunci(false)
  assert.equal(semua(),8)
  assert.equal(aksesEpisode({buku,catatan:{},simpanan},1,6).status,'tamat')
  assert.equal(aksesEpisode({buku,catatan:{},simpanan},6,6).status,'terkunci')
  assert.equal(simpanan.episode('E42').titik.langkah,3,'titik simpan menunggu, tidak dihapus')
  assert.equal(aksesEpisode({buku,catatan:{},simpanan:baru(),kunciPendamping:true},5,6).boleh,true)
})

test('mengikuti tombolnya saja selalu sampai ke episode terakhir tiap jenjang',()=>{
  for(let g=0;g<7;g++){
    const simpanan=baru(),catatan={}
    let langkah=0
    for(;;){
      const a=aksesEpisode({buku,catatan,simpanan},g,6)
      if(a.boleh)break
      // Paling banyak dua kali mengerjakan 50 lembar bab 2–6, ditambah lima episode.
      assert.ok(++langkah<=105,`berputar di jenjang ${g}: ${a.ke}`)
      const [,jenis,isi]=a.ke.match(/^#\/(latihan|petualangan)\/(.+)$/)
      if(jenis==='latihan'){
        // Percobaan pertama setengah benar, percobaan berikutnya penuh.
        const s=buku.worksheets[isi],lama=catatan[isi]
        catatan[isi]=periksa(s,lama?s.questions.length:Math.floor(s.questions.length/2))
      }else{
        const [m,c]=isi.split('/').map(Number)
        assert.equal(aksesEpisode({buku,catatan,simpanan},m,c).boleh,true,'tombol menuju episode yang terkunci')
        simpanan.buka(idEpisode(m,c))
        simpanan.tamat(idEpisode(m,c))
      }
    }
  }
})

test('alamat di luar daftar terkunci, dan memeriksa akses tidak mengubah apa pun',()=>{
  for(const [g,c] of [[7,1],[0,7],[0,0],[-1,1],['x','y'],[undefined,undefined]]){
    const a=aksesEpisode({buku,catatan:{},simpanan:baru(),kunciPendamping:true},g,c)
    assert.deepEqual([a.status,a.boleh,a.alasan,a.ke],['terkunci',false,'Episode ini belum ada.','#/'])
  }
  const catatan=pecahan(bab(1,2),kurang79),sebelum=JSON.stringify(catatan)
  const beku=o=>{Object.values(o).forEach(v=>v&&typeof v==='object'&&beku(v));return Object.freeze(o)}
  aksesEpisode({buku,catatan:beku(catatan),simpanan:baru()},1,2)
  assert.equal(JSON.stringify(catatan),sebelum)
})
