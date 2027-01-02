import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync,readdirSync,statSync} from 'node:fs'
import {soal as ruang} from '../web/jalur/karya-soal-ruang.mjs'
import {soal as ipa} from '../web/jalur/karya-soal-ipa.mjs'
import {karya,labKila} from '../web/jalur/karya-isi.mjs'
import {barisKarya,siapkan} from '../web/jalur/karya-suara.mjs'
import {rujukanKarya,tandaKarya} from '../web/jalur/tauhid-dalil.mjs'
import {rekaman} from '../web/petualangan/tilawah.mjs'
import {ids} from '../web/jalur/progres.mjs'

const {cos,sin,round,PI,max}=Math,soal={...ruang,...ipa}
const semua=Object.entries(soal).flatMap(([id,s])=>s.babak.flatMap((b,k)=>b.soal.map(q=>({id,k,...q}))))
const ambil=(id,k)=>soal[id].babak[k].soal
const jumlah=o=>Object.values(o).reduce((a,b)=>a+b,0)

test('Tiap game punya tiga babak, kartu Tanda lengkap, dan pilihan jawaban tanpa kembar',()=>{
  assert.deepEqual(Object.keys(soal).sort(),ids.filter(id=>karya[id]&&!labKila(id)).sort())
  for(const [id,s] of Object.entries(soal)){
    assert.equal(s.babak.length,3,id)
    for(const b of s.babak)assert(b.nama.length<30&&s.kata[b.buka],id+' '+b.nama)
    assert(karya[id].title&&karya[id].pesan&&karya[id].tanya&&karya[id].home.length>60,id)
    assert.doesNotMatch(tandaKarya(id),/undefined|null/)
    for(const a of (rujukanKarya[id]||rujukanKarya[id[0]])[0])assert(rekaman(a),id)
    assert(existsSync(new URL('../web/jalur/potret/'+id+'.webp',import.meta.url)),id)
  }
  for(const q of semua)if(q.opsi)assert.equal(new Set(q.opsi.map(String)).size,q.opsi.length)
})

test('Setiap kalimat dipakai, dan setiap kode yang dipanggil ada kalimatnya',()=>{
  for(const [id,s] of Object.entries(soal)){
    const kode=readFileSync(new URL('../web/jalur/karya/'+id.toLowerCase()+'.mjs',import.meta.url),'utf8'),teks=JSON.stringify(s.babak)+kode
    for(const k in s.kata)assert(teks.includes(`"${k}"`)||teks.includes(`'${k}'`)||['ikan','buah','kayu'].includes(k)||/^(lancip|siku|tumpul|kanan|kiri|atas|bawah)/.test(k),id+' tidak memakai '+k)
    for(const b of s.babak)for(const q of b.soal)for(const k of [q.kata,q.umpan,b.buka])if(k)assert(s.kata[k],id+' '+k)
    for(const [,k] of kode.matchAll(/P\.(?:kata|cerita|keliru)\('([^']+)'/g))assert(s.kata[k],id+' '+k)
    for(const [,k] of kode.matchAll(/salah:\(?\)?(?:=>)?'([^']+)'/g))assert(s.kata[k],id+' '+k)
    for(const u of [...Object.values(siapkan(id,s).baris),barisKarya(id+'-pesan'),barisKarya(id+'-tanya')]){
      assert(['kila','tera','lipat','guru'].includes(u.role),u.kode)
      for(const k of u.text.split(/(?<=[.!?])\s/))assert(k.split(/\s+/).length<=20,u.kode+': '+k)
    }
  }
})

test('R0–R2: lubang, bangunan, cermin dan grafik dihitung ulang',()=>{
  const kembali={lingkaran:0,persegi:90,segitiga:120,'persegi panjang':180,bintang:72}
  for(const q of ambil('R0',0))assert(q.bentuk==='lingkaran'||q.putar%kembali[q.bentuk],'harus diputar dulu: '+q.bentuk)
  for(const q of ambil('R0',1))assert.equal(q.gulir,['bola','tabung','kerucut'].includes(q.benda))
  const g=ambil('R0',2)[0].susun,urut=Object.keys(g).sort((a,b)=>g[b]-g[a])
  assert.equal(new Set(Object.values(g)).size,3)
  assert.deepEqual([urut[0],urut.at(-1)],[ambil('R0',2)[1].jawab,ambil('R0',2)[2].jawab])

  // Tiap bagian bertumpu pada lantai atau pada bagian yang atasnya datar.
  const datar={kubus:[.6,.6],tabung:[.55,.6],balok:[1.6,.45]}
  for(const [nama,b] of Object.entries(soal.R1.bangunan))for(const [n,[jenis,x,y]] of b.entries()){
    assert(y===0||b.slice(0,n).some(([j,a,t])=>datar[j]&&Math.abs(t+datar[j][1]-y)<.011&&Math.abs(a-x)<=datar[j][0]),nama+' '+jenis)
  }
  for(const q of ambil('R1',1)){const u=q.pola;assert(u.length-q.kosong>=u.findIndex((_,i)=>i&&u.every((v,j)=>v===u[j%i])),'polanya terlihat');assert(!q.lebih.some(l=>u.includes(l)))}
  const [kota,selisih,total]=ambil('R1',2)
  assert.equal(kota.kota[selisih.tanya[0]]-kota.kota[selisih.tanya[1]],selisih.jawab);assert.equal(jumlah(kota.kota),total.jawab)
  for(const q of [selisih,total])assert(q.opsi.includes(q.jawab))

  for(const q of ambil('R2',0)){assert.equal(new Set(q.petak.map(([b,k])=>b+','+k)).size,q.petak.length);assert(q.petak.every(([b,k])=>b<4&&k<3&&k>=0))}
  const [bunga,beda,cari]=ambil('R2',2)
  assert.equal(bunga.bunga[beda.beda[0]]-bunga.bunga[beda.beda[1]],beda.jawab);assert(beda.opsi.includes(beda.jawab))
  assert.deepEqual(Object.keys(bunga.bunga).filter(w=>bunga.bunga[w]===cari.cari),[cari.jawab])
})

test('R3: setiap labirin punya jalan, dan perintah robot sampai di gerbang',async()=>{
  const {perintah}=await import('../web/jalur/karya/r3.mjs'),arah=[[-1,0],[0,1],[1,0],[0,-1]]
  for(const q of ambil('R3',1)){
    let b=q.denah.findIndex(r=>r.includes('S')),k=q.denah[b].indexOf('S'),h=q.hadap,n=0
    for(;q.denah[b][k]!=='G';n++){
      assert(n<40,q.kata)
      const p=perintah(q.denah,[b,k,h])
      if(p==='maju'){b+=arah[h][0];k+=arah[h][1];assert(q.denah[b]?.[k]&&q.denah[b][k]!=='#',q.kata)}
      else if(p==='kanan')h=(h+1)%4
      else if(p==='kiri')h=(h+3)%4
      else assert.fail(q.kata+' '+p)
    }
    assert(n>3)
  }
  for(const q of ambil('R3',2)){
    for(const [,v] of q.data)assert(v<=q.maks&&v%q.langkah===0)
    if(q.beda)assert.equal(q.data[q.beda[0]][1]-q.data[q.beda[1]][1],q.jawab)
  }
})

test('R4: jaring-jaring dilipat ulang, tampak dihitung ulang, garis dibaca ulang',async()=>{
  // Gulingkan kubus di atas jaring-jaring: enam petak harus mencap enam sisi yang berbeda.
  const guling={'1,0':([a,b,u,s,t,r])=>[t,r,u,s,b,a],'-1,0':([a,b,u,s,t,r])=>[r,t,u,s,a,b],'0,1':([a,b,u,s,t,r])=>[u,s,b,a,t,r],'0,-1':([a,b,u,s,t,r])=>[s,u,a,b,t,r]}
  for(const q of ambil('R4',0)){
    const ada=new Set(q.jaring.map(String)),cap=new Map([[String(q.jaring[0]),[0,1,2,3,4,5]]]),antre=[q.jaring[0]]
    for(const [x,y] of antre)for(const d in guling){
      const [p,r]=d.split(',').map(Number),n=[x+p,y+r]
      if(ada.has(String(n))&&!cap.has(String(n))){cap.set(String(n),guling[d](cap.get(x+','+y)));antre.push(n)}
    }
    assert.equal(cap.size,6)
    assert.equal(new Set([...cap.values()].map(c=>c[0])).size===6,q.jadi,q.kata)
  }
  const {tampak}=await import('../web/jalur/karya/r4.mjs')
  for(const {tumpuk:t,kata} of ambil('R4',1)){
    const v=tampak(t)
    assert.deepEqual(v.depan,[0,1,2].map(k=>max(...t.map(b=>b[k]))),kata)
    // Dari samping kanan, baris depan ada di kiri.
    assert.deepEqual(v.samping,[2,1,0].map(b=>max(...t[b])),kata)
    assert.deepEqual(v.atas.flat().map(Boolean),t.flat().map(Boolean),kata)
  }
  const [{garis},cepat,tetap]=ambil('R4',2),nilai=Object.fromEntries(garis),ubah=q=>q.opsi.map(o=>{const [a,b]=o.split(' ke ');return nilai[b]-nilai[a]})
  assert.equal(ubah(cepat).indexOf(max(...ubah(cepat))),cepat.jawab);assert.equal(ubah(tetap).indexOf(0),tetap.jawab)
})

test('R5–R6: sudut, peluang, koordinat dan lingkaran dihitung ulang',()=>{
  for(const q of ambil('R5',0))assert(q.arah?q.arah%10===0:q.opsi.includes(q.ukur))
  for(const q of ambil('R5',1)){
    if(q.garis)assert.equal(180-q.garis,q.jawab)
    if(q.segitiga)assert.equal(180-q.segitiga[0]-q.segitiga[1],q.jawab)
    if(q.sobek)assert.equal(q.sobek.reduce((a,b)=>a+b),180)
    if(q.opsi)assert(q.opsi.includes(q.jawab))
  }
  for(const q of ambil('R5',2)){
    const n=q.isi[q.ambil]||0,t=jumlah(q.isi)
    if(q.jawab)assert.equal(q.jawab,n===0?'mustahil':n===t?'pasti':'mungkin')
    else assert.equal(q.sering,Object.keys(q.isi).sort((a,b)=>q.isi[b]-q.isi[a])[0])
  }
  for(const q of ambil('R6',0)){const t=q.ke||q.baca;assert(t.every(v=>Math.abs(v)<=5));if(q.opsi)assert.equal(q.opsi.filter(o=>String(o)===String(t)).length,1)}
  for(const q of ambil('R6',1))for(const [x,y] of q.bentuk){
    const h=q.geser?[x+q.geser[0],y+q.geser[1]]:q.cermin==='y'?[-x,y]:[x,-y]
    assert(h.every(v=>Math.abs(v)<=5),q.kata)
  }
  const [{muatan},persen,peluang]=ambil('R6',2),m=Object.fromEntries(muatan),t=jumlah(m)
  assert(muatan.every(([,j])=>Number.isInteger(360*j/t/15)))
  assert.equal(100*m[persen.dari]/t+'%',persen.opsi[persen.jawab])
  const [a,b]=peluang.opsi[peluang.jawab].split('/');assert.equal(m[peluang.dari]/t,a/b)
})

test('L0–L3: indra, kaki, daur, otot dan sendi cocok dengan datanya',async()=>{
  const indra=['mata','telinga','hidung','lidah','tangan']
  assert.deepEqual(ambil('L0',0).map(q=>q.pasang),indra);assert.deepEqual(ambil('L0',1).map(q=>q.indra).sort(),[...indra].sort())
  for(const q of ambil('L0',2))assert(q.tebak.includes(q.jawab))

  const kaki={ikan:0,burung:2,ayam:2,kambing:4,kucing:4,unta:4,katak:4,lebah:6}
  assert.deepEqual(soal.L1.kaki,kaki)
  for(const q of ambil('L1',1))assert(!q.makan.some(m=>q.lebih.includes(m))&&q.makan.length+q.lebih.length===3)
  const [kandang,banyak,tanpa]=ambil('L1',2),isi=Object.fromEntries(kandang.kandang.map(n=>[n,kandang.isi.filter(h=>kaki[h]===n).length]))
  assert.equal(jumlah(isi),kandang.isi.length);assert.deepEqual(Object.keys(isi).filter(n=>isi[n]===max(...Object.values(isi))),[String(banyak.jawab)])
  assert.deepEqual(tanpa.dari.filter(h=>!kaki[h]),[tanpa.jawab])

  const t=soal.L2.tahap,lama=ambil('L2',1).find(q=>q.tanya)
  assert.deepEqual(Object.values(t).slice(1).map(([a])=>a),Object.values(t).slice(0,-1).map(([,b])=>b),'tahapnya bersambung')
  // Satu langkah roda dua hari, jadi tiap hari yang diminta harus genap dan jatuh tepat di awal satu tahap.
  for(const q of ambil('L2',1))if(q.hari)assert(q.hari%2===0&&Object.values(t).some(([a])=>a===q.hari))
  assert.equal(t.kepompong[1]-t.kepompong[0],lama.jawab);assert(lama.opsi.includes(lama.jawab))
  for(const q of [...ambil('L2',0),...ambil('L2',2)])if(q.daur)assert.deepEqual([...q.acak].sort(),q.daur.slice(q.sudah).sort())

  for(const q of ambil('L3',1))if(q.otot)assert.equal(q.otot,q.ke>q.dari?'depan':'belakang')
  const sendi={siku:'engsel',lutut:'engsel',bahu:'bola',panggul:'bola'}
  for(const q of ambil('L3',2))assert.equal(q.jawab,sendi[q.sendi])
})

test('L4–L6: bunyi, katrol, roda gigi dan rangkaian dihitung ulang',()=>{
  const [rendah,tinggi]=ambil('L4',0),p=soal.L4.panjang,baca=ambil('L4',1)[2]
  assert.deepEqual([rendah.panjang,tinggi.panjang],[max(...p),Math.min(...p)]);for(const q of [rendah,tinggi])assert(p.includes(q.mulai)&&q.mulai!==q.panjang)
  const [n,a]=baca.gelombang[baca.jawab];assert(baca.gelombang.every(([m,b],i)=>i===baca.jawab||m>n||b<a),'rendah dan kuat hanya satu')
  assert.equal(ambil('L4',2)[2].jawab,max(...ambil('L4',2)[2].jarak))

  const B=soal.L5.beban,[angkat,kuat,meter]=ambil('L5',0),[arah,searah,putaran]=ambil('L5',1),[catat,duga]=ambil('L5',2)
  assert.equal(angkat.tali,1);assert.deepEqual(kuat.pilih.filter(t=>B/t<=kuat.kuat),[kuat.jawab]);assert.equal(meter.jawab,meter.tali)
  assert.equal(arah.jawab,'Ke kiri');assert(searah.pilihan.includes(searah.sela));assert.equal(putaran.putar*putaran.gigi[0]/putaran.gigi[1],360)
  for(const [nama,v] of catat.data){assert.equal(v,B/parseInt(nama));assert(v<=catat.maks&&v%catat.skala===0)}
  assert.equal(duga.jawab,B/4);assert(duga.opsi.includes(duga.jawab))

  const {hantar,denah}=soal.L6,[celah,terang]=ambil('L6',0)
  assert.deepEqual(celah.celah.filter(b=>hantar[b]),[celah.jawab]);assert(terang.tambah.includes(terang.jawab))
  assert.equal(new Set(Object.values(denah)).size,3)
  for(const q of ambil('L6',2))if(q.nyala)assert(q.nyala.every(b=>denah[b])&&q.nyala.length<3)
  for(const q of semua)if(q.id[0]==='L'&&q.opsi&&typeof q.jawab==='string')assert(q.opsi.includes(q.jawab),q.kata)
})

test('Setiap ujaran karya punya rekaman dengan suara dan kalimat yang sama',()=>{
  const {takes}=JSON.parse(readFileSync(new URL('../audio/karya.json',import.meta.url),'utf8')),klip=new Map(),suara=new URL('../web/assets/voices/',import.meta.url)
  for(const {role,duration,cuts,text} of takes){
    let akhir=0
    assert.equal(text.length,cuts.length)
    for(const [i,[k,a,b,gain]] of cuts.entries()){
      assert(!klip.has(k)&&a>=akhir&&b>a&&b<=duration*1000+120&&gain>0,k)
      assert(Math.abs(statSync(new URL('karya-'+k+'.mp3',suara)).size-(b-a)*8)<1800,k)
      klip.set(k,role+'|'+text[i]);akhir=b
    }
  }
  const ujaran=Object.entries(soal).flatMap(([id,s])=>[...Object.values(siapkan(id,s).baris),barisKarya(id+'-pesan'),barisKarya(id+'-tanya')])
  for(const {kode,role,text,clip} of ujaran)if(clip){
    assert.equal(clip,'voices/karya-'+kode)
    assert.equal(klip.get(kode),role+'|'+text.replace(/(?<![.!?])$/,'.'),kode)
  }
  assert.deepEqual(readdirSync(suara).filter(f=>f.startsWith('karya-')).map(f=>f.slice(6,-4)).sort(),[...klip.keys()].sort())
})
