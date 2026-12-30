import assert from 'node:assert/strict'
import {test} from 'node:test'
import {readFile,readdir} from 'node:fs/promises'
import * as T from '../web/petualangan/peta/tata.mjs'
import {lambang,gambarPlanet} from '../web/petualangan/peta/gambar.mjs'
import {sapaan,ajakan,ucapanPeta,modeAwal} from '../web/petualangan/peta.mjs'

const ukuran=[[320,568],[390,844],[568,320],[844,390],[820,1180],[1366,768]]
// Ruang yang dipakai bilah atas, kartu dan tombol mode, sama dengan peta.css.
const aman=(l,t)=>l>t?{atas:54,kiri:8,kanan:Math.min(380,Math.max(236,l*.3))+12,bawah:66}:{atas:62,kiri:6,kanan:6,bawah:150}
const web=new URL('../web/petualangan/',import.meta.url)

test('Enam titik tidak saling menutupi dan muat di semua ukuran layar',()=>{
  for(let g=0;g<7;g++)for(const [l,t] of ukuran){
    const a=aman(l,t),k=T.ukuranKoin(l,t),p=T.titikLayar(g,T.pandanganPlanet(g,{l,t,aman:a}),l,t)
    assert.ok(k>=44)
    for(let i=0;i<6;i++){
      assert.ok(p[i].x-k/2>=a.kiri-1&&p[i].x+k/2<=l-a.kanan+1&&p[i].y-k/2>=a.atas-1&&p[i].y+k/2<=t-a.bawah+1,`jenjang ${g} titik ${i+1} di ${l}x${t}`)
      for(let j=0;j<i;j++)assert.ok(Math.hypot(p[i].x-p[j].x,p[i].y-p[j].y)>=k,`jenjang ${g} titik ${j+1} dan ${i+1} di ${l}x${t}`)
    }
  }
})

test('Mendekat ke satu tempat selalu memperlihatkan titiknya',()=>{
  for(let g=0;g<7;g++)for(const [l,t] of ukuran)for(let i=0;i<6;i++){
    const a=aman(l,t),q=T.tempat[g][i],p=T.proyeksi(T.pandanganTempat(g,i,{l,t,aman:a}),[q.x,.3,q.z],l,t)
    assert.ok(p.x>=a.kiri&&p.x<=l-a.kanan&&p.y>=a.atas&&p.y<=t-a.bawah,`jenjang ${g} titik ${i+1} di ${l}x${t}`)
  }
})

test('Proyeksi dan kebalikannya cocok',()=>{
  const kam={sasaran:[1,2,3],jarak:40,putar:12,angkat:30,fokus:900}
  const q=T.letakLayar(kam,123,456,37,800,600),p=T.proyeksi(kam,q,800,600)
  assert.ok(Math.abs(p.x-123)<1e-6&&Math.abs(p.y-456)<1e-6&&Math.abs(p.z-37)<1e-6)
})

test('Kalimat Kila pendek dan menunjuk titik yang benar',()=>{
  const s=(...a)=>a.map((status,i)=>({bab:i+1,status}))
  assert.equal(sapaan.length,7)
  assert.equal(ajakan(s('tamat','berjalan','siap')).tuju,2)
  assert.equal(ajakan(s('tamat','siap','terkunci')).tuju,2)
  assert.equal(ajakan(s('terkunci','terkunci')).tuju,1)
  assert.equal(ajakan(s('tamat','tamat')).tuju,0)
  const kata=[...sapaan,...['berjalan','siap','terkunci','tamat'].map(k=>ajakan(s(k)).kata)]
  for(const k of kata)for(const kalimat of k.split(/(?<=[.!?])\s+/))assert.ok(kalimat.split(/\s+/).length<=12,kalimat)
  for(const k of sapaan)assert.match(k,/^Subhanallah, /)
})

test('Sapaan tiap planet tetap sama ketika ajakan berubah mengikuti progres',()=>{
  for(const [g,salam] of sapaan.entries()){
    const titik=[{bab:1,status:'tamat'},{bab:2,status:'terkunci'}]
    assert.deepEqual(ucapanPeta(g,titik),{tuju:2,ucapan:[salam,'Titik 2 masih terkunci. Ayo lihat caranya.']})
    titik[1].status='tamat'
    assert.deepEqual(ucapanPeta(g,titik),{tuju:0,ucapan:[salam,'Alhamdulillah, enam cahaya sudah menyala.']})
  }
})

test('Mode mengikuti asalnya, lalu ingatan',()=>{
  const dari=q=>({querySelector:s=>s.split(',').includes(q)})
  assert.equal(modeAwal(dari('#arcade'),'petualangan'),'bebas')
  assert.equal(modeAwal(dari('#petualangan'),'bebas'),'petualangan')
  assert.equal(modeAwal(dari('main'),'bebas'),'bebas')
  assert.equal(modeAwal(null,undefined),'petualangan')
})

test('Gambar datar lengkap untuk 42 tempat dan empat keadaan',()=>{
  const l=390,t=844,isi=new Set()
  for(let g=0;g<7;g++){
    const kam=T.pandanganPlanet(g,{l,t,aman:aman(l,t)}),s=gambarPlanet(g,kam,l,t,['tamat','berjalan','siap','terkunci','terkunci','terkunci'])
    assert.match(s,/^<svg[\s\S]*<\/svg>$/);assert.doesNotMatch(s,/NaN|undefined/)
    for(let i=0;i<6;i++){const n=lambang(g,i);assert.match(n,/^<svg/);assert.doesNotMatch(n,/NaN|undefined/);isi.add(n)}
  }
  assert.equal(isi.size,42)
})

test('Kerangka peta tidak memuat mesin 3D, dan tidak ada alamat luar atau kata terlarang',async()=>{
  const lihat=new Set(),jalan=async u=>{
    if(lihat.has(u.href))return
    lihat.add(u.href)
    for(const [,a] of (await readFile(u,'utf8')).matchAll(/^(?:import|export)[^'"(]*?['"]([./][^'"]+)['"]/gm))await jalan(new URL(a,u))
  }
  await jalan(new URL('peta.mjs',web))
  for(const u of lihat)assert.doesNotMatch(u,/\/mesin\/|\/vendor\/|panggung|angkasa|planet\d|tujuan/)
  for(const n of await readdir(new URL('peta/',web)))assert.doesNotMatch(await readFile(new URL('peta/'+n,web),'utf8'),/https?:\/\/(?!www\.w3\.org)|\b(?:ajaib|sakti|magis|beruntung|hoki)\b/i,n)
})
