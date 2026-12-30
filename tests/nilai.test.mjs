import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {ambang,lembarBab,migrasiNilai,nilaiBab,nilaiLembar} from '../web/petualangan/nilai.mjs'

const buku=JSON.parse(readFileSync(new URL('../web/buku.json',import.meta.url)))
const bab2=lembarBab(buku,1,2)

// Catatan lembar seperti yang disimpan aplikasi: `benar` soal pertama tepat, sisanya salah tetapi terisi.
const periksa=(lembar,benar)=>({
  revisi:1,final:{benar,total:lembar.questions.length,revisi:1},
  answers:Object.fromEntries(lembar.questions.map(q=>[q.id,'1'])),
  results:Object.fromEntries(lembar.questions.map((q,i)=>[q.id,i<benar])),
  score:benar,done:benar===lembar.questions.length,updated:1
})
const catat=(lembar,pecahan)=>Object.fromEntries(pecahan.split(',').map((p,i)=>{
  const [benar,total]=p.split('/').map(Number)
  assert.equal(lembar[i].questions.length,total,lembar[i].id)
  return [lembar[i].id,periksa(lembar[i],benar)]
}))
const penuh=lembar=>Object.fromEntries(lembar.map(s=>[s.id,periksa(s,s.questions.length)]))

test('rata-rata 79,9167 ditulis 79,92 dan belum cukup, walau 40 dari 50 soal benar',()=>{
  const n=nilaiBab(bab2,catat(bab2,'5/6,5/5,8/8,5/5,5/5,4/4,5/8,1/5,1/3,1/1'))
  assert.equal(n.rincian.reduce((j,r)=>j+r.benar,0),40)
  assert.equal(n.rincian.reduce((j,r)=>j+r.total,0),50)
  assert.deepEqual([n.lengkap,n.lulus,n.teks],[true,false,'79,92'])
  assert.ok(Math.abs(n.persen-79.91666666666667)<1e-9)
  assert.deepEqual(n.kurang,[])
})

test('tepat 80 sudah cukup',()=>{
  const n=nilaiBab(bab2,catat(bab2,'6/6,5/5,8/8,5/5,5/5,4/4,8/8,5/5,0/3,0/1'))
  assert.deepEqual([n.lengkap,n.lulus,n.persen,n.teks],[true,true,80,'80'])
})

test('lembar terakhir yang lengkap tetapi salah semua tetap selesai dengan nilai nol',()=>{
  const c={...penuh(bab2),[bab2[9].id]:periksa(bab2[9],0)}
  const n=nilaiBab(bab2,c)
  assert.deepEqual([n.lengkap,n.lulus,n.persen,n.teks],[true,true,90,'90'])
  assert.deepEqual(n.rincian[9],{id:bab2[9].id,benar:0,total:1,final:true})
})

test('sembilan nilai 100 dan satu lembar yang belum selesai tidak pernah cukup',()=>{
  const [ujung]=bab2.slice(-1),pasangan=bab2[2]
  const semua=penuh(bab2)
  const belum={
    'belum dibuka':undefined,
    'baru diisi':{answers:{[ujung.questions[0].id]:'1'},updated:1},
    'diperiksa saat kosong':{...periksa(ujung,0),kosong:[ujung.questions[0].id]},
    'diedit sesudah diperiksa':{answers:{},results:{},done:false,updated:1}
  }
  for(const [sebab,catatan] of Object.entries(belum)){
    const n=nilaiBab(bab2,{...semua,[ujung.id]:catatan})
    assert.deepEqual([n.lengkap,n.lulus,n.persen,n.kurang],[false,false,90,[ujung.id]],sebab)
  }
  // Satu soal yang belum terisi cukup untuk membuat seluruh lembar belum selesai.
  const n=nilaiBab(bab2,{...semua,[pasangan.id]:{...periksa(pasangan,7),kosong:[pasangan.questions[7].id]}})
  assert.deepEqual([n.lengkap,n.lulus,n.persen,n.kurang],[false,false,90,[pasangan.id]])
  assert.deepEqual(n.rincian[2],{id:pasangan.id,benar:7,total:8,final:false})
})

test('migrasi hanya sekali, hanya nilai lama yang sempurna dan konsisten',()=>{
  const sheets=penuh(bab2),state={grade:1,sheets}
  for(const e of Object.values(sheets)){delete e.revisi;delete e.final}
  const [a,b,c,d,e,f]=bab2
  sheets[b.id].done=false
  sheets[c.id].score--
  delete sheets[d.id].results[d.questions[0].id]
  sheets[e.id].results[e.questions[0].id]=false
  delete sheets[f.id].answers[f.questions[0].id]
  const asli=structuredClone(sheets)
  assert.equal(migrasiNilai(buku,state),true)
  assert.equal(state.versiNilai,1)
  for(const s of bab2){
    const {final,revisi,...isi}=sheets[s.id]
    assert.deepEqual(isi,asli[s.id])
    assert.equal(nilaiLembar(s,sheets[s.id]).final,![b,c,d,e,f].includes(s))
  }
  // Jawaban benar semua dari Periksa di tengah lembar, sesudah migrasi.
  sheets[a.id]=asli[a.id]
  assert.equal(migrasiNilai(buku,state),false)
  assert.equal(nilaiLembar(a,sheets[a.id]).final,false)
})

test('bintang dan hasil sebagian tidak dapat mengganti pemeriksaan akhir untuk revisi ini',()=>{
  const s=bab2[0],c=periksa(s,6)
  for(const perubahan of [{final:undefined},{revisi:2},{final:{...c.final,benar:5}},
    {final:{...c.final,total:7}},{results:{}},{kosong:'JA1'}]){
    assert.equal(nilaiLembar(s,{...c,...perubahan}).final,false)
  }
  assert.deepEqual(nilaiLembar(s,{score:6,done:true}),{id:s.id,benar:0,total:6,final:false})
})

test('catatan yang rusak tidak membuat galat dan tidak memberi nilai',()=>{
  const s=bab2[0]
  for(const rusak of [null,undefined,0,'teks',[],{results:null},{results:'ya'},{results:[]},
    {results:Object.fromEntries(s.questions.map(q=>[q.id,1]))},{results:Object.fromEntries(s.questions.map(q=>[q.id,'true']))}])
    assert.deepEqual(nilaiLembar(s,rusak),{id:s.id,benar:0,total:6,final:false})
  for(const kosong of [null,undefined,{}])assert.deepEqual([nilaiBab(bab2,kosong).persen,nilaiBab(bab2,kosong).teks],[0,'0'])
})

test('tolak bab yang kurang, berulang, salah urutan, edisi atau kode lembar',()=>{
  const salin=structuredClone(buku),ids=salin.levels[1].chapters[1].worksheets
  const valid=()=>lembarBab(salin,1,2)
  const akhir=ids.pop()
  assert.equal(valid(),null)
  ids.push(ids[0])
  assert.equal(valid(),null)
  ids[9]=akhir
  ids.reverse()
  assert.equal(valid(),null)
  ids.reverse()
  salin.edition='JA2'
  assert.equal(valid(),null)
  salin.edition='JA1'
  for(const [k,v] of Object.entries({id:'JA1-S1-02-09',grade:2,chapter:1,sheet:9})){
    const s=salin.worksheets[akhir],lama=s[k]
    s[k]=v
    assert.equal(valid(),null)
    s[k]=lama
  }
  assert.equal(valid().length,10)
})

test('keempat puluh dua bab: sepuluh lembar, nilai penuh, dan tidak meminjam lembar kelas lain',()=>{
  const semua=penuh(Object.values(buku.worksheets))
  for(const level of buku.levels)for(const ch of level.chapters){
    const lembar=lembarBab(buku,level.grade,ch.number)
    assert.equal(lembar.length,10)
    const n=nilaiBab(lembar,semua)
    assert.deepEqual([n.lengkap,n.lulus,n.persen,n.teks],[true,true,100,'100'])
    const tanpa={...semua}
    for(const s of lembar)delete tanpa[s.id]
    assert.deepEqual([nilaiBab(lembar,tanpa).persen,nilaiBab(lembar,tanpa).kurang.length],[0,10])
    // Selisih terkecil antarnilai lebih besar dari pembulatan, jadi nilai di bawah 80 tidak pernah tertulis 80.
    const total=lembar.map(s=>s.questions.length)
    let kpk=1
    while(total.some(t=>kpk%t))kpk++
    assert.ok(100/(10*kpk)>.01,ch.title)
  }
  assert.equal(ambang,80)
  for(const [g,c] of [[7,1],[-1,1],[0,0],[0,7],['x',1]])assert.equal(lembarBab(buku,g,c),null)
})

test('keputusan nilai sama dengan hitungan pecahan eksak untuk ribuan susunan',()=>{
  let biji=42
  const acak=n=>(biji=biji*1103515245+12345&0x7fffffff)%n
  for(let i=0;i<4000;i++){
    const lembar=lembarBab(buku,acak(7),1+acak(6))
    const benar=lembar.map(s=>Math.max(0,s.questions.length-(acak(3)?0:acak(s.questions.length+1))))
    const n=nilaiBab(lembar,Object.fromEntries(lembar.map((s,j)=>[s.id,periksa(s,benar[j])])))
    // Pembanding memakai BigInt dan hasil kali semua penyebut, bukan KPK.
    const kali=lembar.reduce((k,s)=>k*BigInt(s.questions.length),1n)
    const jumlah=lembar.reduce((j,s,k)=>j+BigInt(benar[k])*kali/BigInt(s.questions.length),0n)
    assert.equal(n.lulus,jumlah*100n>=80n*10n*kali)
    const bulat=(jumlah*20000n+10n*kali)/(20n*kali)
    const [utuh,pecah='']=n.teks.split(',')
    assert.equal(utuh+pecah.padEnd(2,'0'),String(bulat).padStart(3,'0').replace(/^0+(?=\d{3})/,''),n.teks)
  }
})
