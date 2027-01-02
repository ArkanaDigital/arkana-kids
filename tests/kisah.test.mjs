import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync,statSync} from 'node:fs'
import {ids} from '../web/jalur/progres.mjs'
import {semuaUjaran,urai} from '../web/jalur/kisah-langkah.mjs'
import {punyaBenda} from '../web/jalur/kisah-benda.mjs'
import {sikap as sikapRobot} from '../web/jalur/robot.mjs'
import {jenisTauhid,temaTauhid,tauhid} from '../web/jalur/tauhid-isi.mjs'
import {rujukanTauhid,tandaTauhid} from '../web/jalur/tauhid-dalil.mjs'
import {riwayat,terjemah} from '../web/jalur/tauhid-nas.mjs'
import {rekaman} from '../web/petualangan/tilawah.mjs'
import {daftarSuara,dokumen,dokumenIbadah} from '../src/kisah.mjs'

const semua=ids.filter(id=>jenisTauhid[id[0]])
const baca=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8')

test('Tujuh tema punya game, kisah nabi, kisah sahabat dan game ibadah, lengkap dengan dalil',()=>{
  assert.equal(temaTauhid.length,7)
  assert.deepEqual([...semua].sort(),[...'AHIN'].flatMap(j=>[0,1,2,3,4,5,6].map(g=>j+g)))
  for(const id of semua){
    const t=tauhid[id],[ayat,hadis=[]]=rujukanTauhid[id]
    assert.ok(t.title&&t.goal&&t.pesan&&t.tanya&&t.home,id)
    assert.ok(ayat.length,id)
    for(const a of ayat){
      assert.ok(rekaman(a),id)
      const [x,y=x]=a.ayat.split('–').map(Number)
      for(let i=x;i<=y;i++)assert.ok(terjemah[a.nomorSurah+':'+i],id+' '+i)
    }
    for(const k of hadis)assert.ok(riwayat[k].kitab&&riwayat[k].perawi&&riwayat[k].derajat&&(riwayat[k].arti||riwayat[k].inti),k)
    assert.doesNotMatch(tandaTauhid(id),/undefined|null/)
  }
})

test('Setiap naskah bisa dimainkan: bendanya ada, sasarannya tampil, jawabannya jelas',()=>{
  for(const id of semua){
    const {langkah,babak}=urai(id),ada=new Set()
    assert.ok(babak.length>=3,id)
    let main=0,tokoh=[]
    for(const [i,l] of langkah.entries()){
      const di=id+' langkah '+i
      if(l.jenis==='tokoh')tokoh=l.siapa
      if(['ketuk','antar','tuju','geser','gerak','bolak','tahap','urut'].includes(l.jenis))for(const b of [l.benda,...l.barang||[],...l.tujuan||[],l.dari,l.ke,l.alat].filter(b=>typeof b==='string'))assert.ok(ada.has(b)||tokoh.includes(b),di+' '+b+' belum tampil')
      if(l.jenis==='tambah'){assert.ok(punyaBenda(l.benda.split(':')[0]),di+' '+l.benda);ada.add(l.benda)}
      else if(l.jenis==='sikap')assert.ok(/^robot:/.test(l.benda)&&ada.has(l.benda)&&sikapRobot[l.ke],di+' '+l.ke)
      else if(l.jenis==='urut')main++,assert.ok(l.urut.every(b=>ada.has(b))&&new Set(l.urut).size===l.urut.length&&l.umpan?.text,di)
      else if(l.jenis==='hapus')assert.ok(ada.delete(l.benda),di+' '+l.benda)
      else if(l.jenis==='pilih'){
        main++
        assert.ok(l.pilihan.some(p=>p.benar)&&l.pilihan.some(p=>!p.benar),di)
        assert.ok(l.pilihan.length>1&&l.pilihan.every(p=>p.jawab.text&&p.umpan.text),di)
      }
      else if(l.jenis==='pilah')main++,assert.ok(l.barang.every(b=>punyaBenda(b.benda.split(':')[0])&&l.zona.some(z=>b.zona[z.kode].ya)&&l.zona.every(z=>b.zona[z.kode].umpan.text)),di)
      else if(l.ajakan||l.jenis==='susun')main++
    }
    // Anak ikut mengerjakan ceritanya, bukan hanya mendengar.
    assert.ok(main>=4,id+' hanya '+main+' permainan')
  }
})

test('Robot hanya alat peraga ibadah: tidak pernah ada di kisah nabi dan sahabat, dan malaikat tidak digambar',()=>{
  for(const id of semua)for(const l of urai(id).langkah){
    const benda=[l.benda,...l.barang||[]].map(b=>b?.benda||b).filter(Boolean)
    if(id[0]!=='I')assert.ok(!benda.some(b=>/^(robot|bagian)/.test(b)),id)
    assert.ok(!benda.some(b=>/^(nabi|rasul|malaikat|sahabat)/.test(b)),id)
  }
})

test('Bahasa anak: kalimat pendek, tanpa teks Arab yang dibacakan mesin, nama para nabi dan sahabat disertai doa',()=>{
  for(const {kode,role,text} of semuaUjaran()){
    assert.ok(['guru','kila','tera','lipat'].includes(role),kode)
    assert.doesNotMatch(text,/[\u0600-\u06ff]/,kode)
    for(const k of text.split(/(?<=[.!?])\s/))assert.ok(k.split(/\s+/).length<=24,kode+': '+k)
  }
  const pembuka=id=>semuaUjaran().find(u=>u.kode.startsWith(id)).text
  for(let g=0;g<7;g++){
    assert.match(pembuka('N'+g),/^Bismillah\. .*(‘alai|ﷺ)/,'N'+g)
    assert.match(pembuka('H'+g),/^Bismillah\./,'H'+g)
  }
})

test('Daftar rekaman dan dokumen telaah sama dengan naskah aplikasi',()=>{
  assert.deepEqual(JSON.parse(baca('audio/tauhid.json')),daftarSuara())
  assert.equal(baca('docs/kisah-tauhid.md'),dokumen())
  assert.equal(baca('docs/ibadah.md'),dokumenIbadah())
})

test('Setiap ujaran Tauhid punya rekaman dengan suara dan kalimat yang sama',()=>{
  const {takes}=JSON.parse(baca('audio/tauhid-rekaman.json')),klip=new Map(),besar=k=>statSync(new URL('../web/assets/voices/tauhid-'+k+'.mp3',import.meta.url)).size
  for(const {role,duration,cuts,text} of takes){
    let akhir=0
    assert.equal(text.length,cuts.length)
    for(const [i,[k,a,b,gain]] of cuts.entries()){
      assert.ok(!klip.has(k)&&a>=akhir&&b>a&&b<=duration*1000+120&&gain>0,k)
      assert.ok(Math.abs(besar(k)-(b-a)*8)<1800,k)
      klip.set(k,role+'|'+text[i]);akhir=b
    }
  }
  const {baris}=daftarSuara(),perlu=new Map(baris.map(b=>[b.kode,b]))
  // Kalimat yang diubah harus direkam ulang, atau kodenya ditulis di daftar belum supaya anak tidak mendengar kalimat lama.
  for(const {kode,clip} of semuaUjaran())if(clip){
    const {role,text,sama}=perlu.get(kode)
    assert.equal(clip,'voices/tauhid-'+(sama||kode))
    if(!sama)assert.equal(klip.get(kode),role+'|'+text.replace(/,$/,'').replace(/(?<![.!?])$/,'.'),kode)
  }
  const ada=readdirSync(new URL('../web/assets/voices/',import.meta.url)).filter(f=>f.startsWith('tauhid-')).map(f=>f.slice(7,-4))
  assert.deepEqual(ada.sort(),[...klip.keys()].sort())
})

test('service worker mau mengunduh setiap kegiatan jalur',()=>{
  const pola=baca('web/sw.js').match(/if\(\/(.+)\/\.test\(data\?\.episode\)/)[1],kenal=new RegExp(pola)
  assert.deepEqual(ids.filter(id=>!kenal.test(id)),[])
  const later=Function('renderer','return '+baca('web/sw.js').match(/const later=(.+)/)[1])('/vendor/papan-3d.mjs')
  assert.deepEqual([...new Set(Object.values(JSON.parse(baca('web/jalur/paket.json'))).flatMap(p=>p.files))].filter(f=>!later(f)),[])
})
