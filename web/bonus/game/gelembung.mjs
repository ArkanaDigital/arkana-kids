// Tiup Gelembung: pecahkan gelembung menurut warna, isi, lalu hitung sampai sepuluh.
import {bintang,bola} from '../../petualangan/mesin/bentuk.mjs'
import {aman,sesi} from './alat.mjs'

const warna={merah:'#ff6f5e',biru:'#5aa9ff',kuning:'#ffd54a',hijau:'#69d17a'},{sin,random,min,max}=Math
export async function mainBonus(alat,L){
  const {bunyi,signal}=alat,tegak=()=>innerWidth<innerHeight
  const D=await alat.dunia(L,{suasana:'pagi',angkat:10,titik:()=>tegak()?[[-1.7,0,.6],[1.7,0,.6],[-1.7,4.3,0],[1.7,4.3,0]]:[[-3.2,0,.6],[3.2,0,.6],[-3.2,3,0],[3.2,3,0]],aman:aman(112,40)})
  if(!D)return
  const {M}=D,hidup=new Set(),lebar=()=>tegak()?1.55:3,atas=()=>tegak()?4.7:3.3
  D.kunciKamera=true
  let babak=null
  const isiBenda={bintang:r=>r.pasang('mainan',bintang(.17,.07,{n:5,dalam:.08,r:.02}),{warna:'#ffca3a',z:-.03})}
  function gelembung(w,isi){
    const g=D.rakit(r=>{
      r.pasang('kaca',bola(.4,{sisi:26}),{warna:w?warna[w]:'#e8fbff',bahan:{kaca:[w?.34:.13,.92],kasar:.04}})
      r.pasang('polos',bola(.05,{sisi:10}),{x:-.16,y:.19,z:.27,warna:'#ffffff',sx:1.5,rz:.6,bahan:{terang:1}})
      if(isi==='bintang')isiBenda.bintang(r)
    })
    if(isi&&isi!=='bintang'){const b=D.mainan(isi,{besar:isi==='apel'?.62:.72});b.position.y=isi==='apel'?-.2:-.14;g.add(b)}
    const o={g,w,isi,x:(random()*2-1)*lebar(),y:-.3-random()*.6,v:.42+random()*.22,f:random()*6,u:.82+random()*.36,t:0}
    g.position.set(o.x,o.y,random()*.9-.5);g.scale.setScalar(.01)
    hidup.add(o)
    D.atur(g,{jangkau:46,ketuk:()=>ketuk(o)})
    return o
  }
  function pecah(o){
    if(!hidup.delete(o))return
    D.atur(o.g,null)
    const p=o.g.position.clone()
    M.percik(p,{jumlah:12,sebar:1.7,naik:.8,umur:.5,ukuran:.8,warna:[o.w?warna[o.w]:'#e2fbff','#ffffff']})
    bunyi.main('plup',{kuat:.8,laju:.85+random()*.4})
    D.pergi(o.g,{detik:.1}).then(()=>D.hapus(o.g))
  }
  function ketuk(o){
    if(!babak)return pecah(o)
    if(babak.cocok(o)){pecah(o);babak.dapat()}
    else{o.goyang=1;bunyi.main('gelas',{kuat:.3,laju:1.5})}
  }
  const lepas=M.tiap((dt,w)=>{
    for(const o of [...hidup]){
      o.t+=dt;o.y+=o.v*dt
      const k=min(1,o.t/.5);o.goyang=max(0,(o.goyang||0)-dt*2)
      o.g.scale.setScalar(o.u*k*(1+.05*sin(w*5+o.f)+.1*o.goyang*sin(w*40)))
      o.g.position.set(o.x+.16*sin(w*1.1+o.f)+.05*o.goyang*sin(w*50),o.y,o.g.position.z);o.g.rotation.y=.3*sin(w*.7+o.f)
      if(o.y>atas()){hidup.delete(o);D.hapus(o.g)}
    }
    if(babak&&hidup.size<babak.banyak&&w>babak.lagi){babak.lagi=w+.34;gelembung(...babak.buat())}
  })
  const babakBaru=(jumlah,cocok,buat,saat)=>new Promise(r=>{let n=0;babak={cocok,buat,banyak:tegak()?8:11,lagi:0,dapat(){n++;saat?.(n);if(n>=jumlah){babak=null;r()}}}})
  const kosongkan=async()=>{for(const o of [...hidup]){if(signal.aborted)return;pecah(o);await L.tidur(70)}}
  async function main(){
    const s=sesi('gelembung'),nama=Object.keys(warna),benda=['bintang','apel','kunci'],pilih=i=>nama[(s+i)%4]
    L.kata('gel-1')
    await babakBaru(6,()=>true,()=>[nama[Math.floor(random()*4)]])
    for(const t of [pilih(0),pilih(1)]){
      await kosongkan();await L.tidur(500);if(signal.aborted)return
      L.kata('gel-'+t)
      let i=0
      await babakBaru(5,o=>o.w===t,()=>[i++%3===0?t:nama[Math.floor(random()*4)]])
      alat.sound.play('right')
    }
    for(const t of [benda[s%3],benda[(s+1)%3]]){
      await kosongkan();await L.tidur(500);if(signal.aborted)return
      L.kata('gel-'+t)
      let i=0
      await babakBaru(4,o=>o.isi===t,()=>[null,i++%3===0?t:benda[Math.floor(random()*3)]])
      alat.sound.play('right')
    }
    await kosongkan();if(signal.aborted)return
    await L.kata('gel-hitung')
    await babakBaru(10,()=>true,()=>[nama[Math.floor(random()*4)]],n=>L.kata('n'+n,{simpan:false}))
    await L.tidur(700);await kosongkan();if(signal.aborted)return
    D.rayakan();alat.sound.play('win');await L.kata('gel-usai')
    if(!signal.aborted)L.usai({lagi:main})
  }
  await D.mulai()
  if(signal.aborted)return
  bunyi.siapkan('plup','gelas')
  if(L.kanvas.bonus)L.kanvas.bonus.game={jawab(){const o=[...hidup].find(o=>!babak||babak.cocok(o));if(o)ketuk(o);return !!o}}
  main()
  return lepas
}
