// Pabrik Kotak: jaring-jaring yang benar-benar dilipat, tumpukan kubus dari tiga tampak, lalu diagram garis.
import {Group} from '../../petualangan/mesin/tiga.mjs'
import {bola,kotak,tabung} from '../../petualangan/mesin/bentuk.mjs'
import {kendaliNilai,putih} from './alat.mjs'

const {PI,max,min,hypot,atan2}=Math
export const panggung=({tegak})=>({bawah:168,angkat:tegak?42:36,titik:tegak?[[-1.55,0,1.55],[1.55,0,1.55],[-1.4,1,-1.4],[1.4,1,-1.4]]:[[-2.3,0,1.5],[2.3,0,1.5],[-2.2,1,-1.4],[2.2,1,-1.4]]})
/** Tampak dari tumpukan t[baris belakang→depan][kolom kiri→kanan]. samping dilihat dari kanan: depan di kiri. */
export const tampak=t=>({depan:[0,1,2].map(k=>max(...t.map(b=>b[k]))),samping:[2,1,0].map(b=>max(...t[b])),atas:t.map(b=>b.map(n=>n?1:0))})
const sama=(a,b)=>JSON.stringify(a)===JSON.stringify(b)

export const babak=P=>[async s=>{
  const {D,M,tegak}=P,U=tegak?.56:.62,warna=['#f3b83a','#e2553d','#3f83cf','#58ab62','#ef8b3b','#8d66cf']
  P.sekali(()=>{
    D.tokoh.kila.akar.position.set(tegak?-1.25:-2.15,0,-1.35);D.tokoh.tera.akar.position.set(tegak?1.25:2.15,0,-1.35)
    P.rakit(r=>r.pasang('kayu',kotak(tegak?3.1:3.5,.1,2.7,{r:.05})).pasang('mainan',kotak(tegak?2.96:3.36,.02,2.56,{r:.02}),{y:.1,warna:'#cfe4df'}),{z:.15},{tetap:true})
  })
  // Tiap persegi berengsel pada tetangganya. Pohon engselnya ditelusuri dari persegi pertama.
  const akar=new Group(),xs=s.jaring.map(p=>p[0]),ys=s.jaring.map(p=>p[1]),geser=[-(max(...xs)+min(...xs))/2*U,.15,.15+(max(...ys)+min(...ys))/2*U]
  P.pakai(akar,geser)
  const engsel=[],simpul=new Map(),pasang=(induk,i)=>{
    const g=new Group();induk.add(g);simpul.set(i,g)
    P.rakit(r=>r.pasang('mainan',kotak(U-.03,.035,U-.03,{r:.012}),{warna:warna[i]}).pasang('mainan',kotak(U*.62,.006,U*.62,{r:0}),{y:.034,warna:'#fff6e4'}),{},{induk:g})
    return g
  }
  pasang(akar,0);const antre=[0]
  while(antre.length){
    const a=antre.shift(),[x,y]=s.jaring[a]
    s.jaring.forEach(([p,q],b)=>{
      const dx=p-x,dy=q-y
      if(simpul.has(b)||Math.abs(dx)+Math.abs(dy)!==1)return
      const h=new Group();h.position.set(dx*U/2,0,-dy*U/2);simpul.get(a).add(h)
      pasang(h,b).position.set(dx*U/2,0,-dy*U/2);engsel.push([h,dx,dy]);antre.push(b)
    })
  }
  let k=0
  const lipat=n=>{k=n;for(const [h,dx,dy] of engsel)h.rotation.set(dy*n*PI/2,0,dx*n*PI/2);M.bangun(1)}
  D.muncul(akar);P.kata(P.pembuka,s.kata)
  await P.pilih({opsi:[{teks:'Bisa tertutup'},{teks:'Tidak bisa'}]})
  if(P.mati)return
  P.kata('lipat')
  await P.giliran(beres=>{
    let y0=0,asal=0,jalan=false
    const usai=async n=>{jalan=true;const a=k;await M.gerak.dari(.25+.9*Math.abs(n-a),q=>lipat(a+(n-a)*q),{ease:'halus'});jalan=false;if(n===1&&!P.mati){jalan=true;P.bunyi.main('balok',{kuat:.6});beres()}}
    D.usap={mulai(e){if(jalan)return false;y0=e.clientY;asal=k;P.sound.play('take');return true},gerak(e){lipat(max(0,min(1,asal+(y0-e.clientY)/(innerHeight*.22))))},lepas(e){usai(Math.abs(e.clientY-y0)<10||k>.45?1:0)}}
    P.sisa(()=>{D.usap=null})
    return {langkah:()=>jalan?null:{dari:[0,.2,.5],ke:[0,tegak?1.5:.75,-.6]}}
  })
  if(P.mati)return
  D.usap=null
  if(s.jadi)P.hore([0,1,.1])
  else{await P.jeda(300);await M.gerak.dari(.8,(_,t)=>{akar.rotation.y=.5*Math.sin(t*PI*2)*(1-t)},{atas:akar,saat:'putar'})}
  if(!P.mati)await P.cerita(s.umpan)
},async s=>{
  const {D,tegak}=P,U=tegak?.56:.6,zc=-.15,X=k=>(k-1)*U,Z=b=>zc+(b-1)*U,tuju=tampak(s.tumpuk),kini=[[0,0,0],[0,0,0],[0,0,0]]
  P.sekali(()=>{
    P.bingkai(tegak?[[-1.3,0,1.15],[1.3,0,1.15],[-1.3,1.1,-1.2],[1.3,1.1,-1.2]]:[[-2.1,0,1.1],[2.1,0,1.1],[-2,2,-1.2],[2,2,-1.2]],{angkat:tegak?46:42,putar:30})
    D.tokoh.kila.akar.position.set(tegak?-1.75:-2.1,0,tegak?-.8:-.6);D.tokoh.tera.akar.position.set(tegak?.35:.6,0,tegak?-1.9:-1.75)
    P.rakit(r=>r.pasang('kayu',kotak(U*3+.24,.08,U*3+.24,{r:.04})),{z:zc},{tetap:true})
    P.tulis('depan',[0,.03,zc+U*1.5+.3],{tetap:true,rx:-PI/2+.3,tinggi:.2,warna:'#12344a'});P.tulis('samping',[U*1.5+.3,.03,zc],{tetap:true,rx:-PI/2,tinggi:.2,warna:'#12344a'}).rotation.set(-PI/2,0,PI/2)
  })
  const kartu=P.L.bawah.querySelector('.kr-isi')
  const gambar=(a,atas)=>{const u=17;let t='';for(let b=0;b<3;b++)for(let k=0;k<3;k++){const ada=atas?a[b][k]:a[k]>2-b;t+=`<rect x="${k*u+1}" y="${b*u+1}" width="${u-2}" height="${u-2}" rx="2.5" fill="${ada?'#f3b83a':'#fff'}" stroke="${ada?'#b47b12':'#cbd8d4'}"/>`}return `<svg viewBox="0 0 51 51" width="54" height="54" aria-hidden="true">${t}</svg>`}
  const nama={depan:'Depan',samping:'Samping',atas:'Atas'},cocok=()=>{const t=tampak(kini);return Object.keys(nama).map(n=>sama(t[n],tuju[n]))}
  const lukis=()=>{const c=cocok();kartu.innerHTML=`<div class="kr-tampak">${Object.keys(nama).map((n,i)=>`<figure class="${c[i]?'ya':''}">${gambar(tuju[n],n==='atas')}<figcaption>${nama[n]}</figcaption></figure>`).join('')}</div>`;return c.every(Boolean)}
  P.sisa(()=>{kartu.innerHTML=''})
  const petak=[];for(let b=0;b<3;b++)for(let k=0;k<3;k++){
    const g=P.rakit(r=>r.pasang('mainan',kotak(U-.05,.04,U-.05,{r:.02}),{warna:(b+k)%2?'#f4e3c0':'#fff3d8'}),{x:X(k),y:.075,z:Z(b)})
    const kubus=[0,1,2].map(j=>{const c=P.rakit(r=>r.pasang('mainan',kotak(U-.04,U-.04,U-.04,{r:.04,ruas:2}),{warna:['#3f83cf','#5b9bdf','#82b6ec'][j]}),{y:.045+j*(U-.03)},{induk:g});c.visible=false;return c})
    petak.push({g,b,k,kubus})
  }
  lukis();P.kata(P.pembuka,s.kata)
  await P.giliran(beres=>{
    let usai=false
    // Dipilih dari benda yang benar-benar tersentuh, karena tumpukan menutupi petak di belakangnya.
    const kena=()=>{for(const h of D.sinar.intersectObjects(petak.map(p=>p.g),true)){let x=h.object,ada=true;for(;x&&!petak.some(p=>p.g===x);x=x.parent)ada&&=x.visible;if(ada)return petak.find(p=>p.g===x)}return null}
    const ketuk=p=>{
      if(usai)return
      const n=kini[p.b][p.k]=(kini[p.b][p.k]+1)%4
      p.kubus.forEach((c,j)=>{const ada=j<n;if(ada&&!c.visible){c.visible=true;D.muncul(c,{detik:.3})}else if(!ada)c.visible=false})
      P.bunyi.main(n?'balok':'klik',{kuat:.4,laju:.9+n*.12})
      if(lukis()){usai=true;P.jeda(450).then(()=>!P.mati&&beres())}
    }
    let kini0=null
    D.usap={mulai(){kini0=kena();return !!kini0},lepas(){if(kini0&&kena()===kini0)ketuk(kini0);kini0=null}}
    P.sisa(()=>{D.usap=null})
    const terlihat=p=>{const n=kini[p.b][p.k],t=.12+n*(U-.03);for(const [a,b,c] of [...n?[[0,.3,.47],[.47,.3,0]]:[],[0,t,0],[-.3,t,-.3],[-.3,t,.3],[.3,t,.3],[.3,t,-.3]]){const q=new P.Vector3(X(p.k)+a*U,b,Z(p.b)+c*U),[x,y]=D.diLayar(q);D.bidik({clientX:x,clientY:y});if(kena()===p)return q}return null}
    const cari=ya=>{if(!usai)for(const p of petak)if((kini[p.b][p.k]!==s.tumpuk[p.b][p.k])===ya){const q=terlihat(p);if(q)return {dari:q}}return null}
    return {langkah:()=>cari(true),keliru:()=>cari(false)}
  })
  if(P.mati)return
  P.hore([0,1.2,zc]);if(s.umpan)await P.cerita(s.umpan);else await P.jeda(1200)
},async s=>{
  const {D,tegak}=P,g0=P.isi.babak[2].soal[0],n=g0.garis.length,lebar=tegak?2.5:3.2,tinggi=1.9,y0=.3,z=-.7
  const G=P.sekali(mulai=>{
    P.bingkai(tegak?[[-1.65,0,.5],[1.5,0,.5],[-1.65,2.6,-.8],[1.5,2.6,-.8]]:[[-2.5,0,.7],[2.5,0,.7],[-2.4,2.6,-.8],[2.4,2.6,-.8]],{angkat:tegak?18:15})
    D.tokoh.kila.akar.visible=D.tokoh.tera.akar.visible=!tegak;P.sisaBabak(()=>{D.tokoh.kila.akar.visible=D.tokoh.tera.akar.visible=true})
    D.tokoh.kila.akar.position.set(-2.25,0,-.6);D.tokoh.tera.akar.position.set(2.25,0,-.6)
    const L=lebar/n,X=i=>-lebar/2+L*(i+.5),Y=v=>y0+tinggi*v/g0.maks,nilai=g0.garis.map(()=>0)
    P.rakit(r=>{
      r.pasang('mainan',kotak(lebar+.62,tinggi+.62,.1,{r:.05,ruas:2}),{x:-.12,z:-.1,...putih}).pasang('kayu',kotak(lebar+.7,.14,.4,{r:.04}),{x:-.12,z:.02})
      for(let v=0;v<=g0.maks;v+=20)r.pasang('mainan',kotak(lebar,v?.012:.03,.012,{r:0}),{y:Y(v)-.006,z:-.045,warna:v?'#b9cdc8':'#2f4152'})
      for(let i=0;i<n;i++)r.pasang('mainan',kotak(.01,tinggi,.01,{r:0}),{x:X(i),y:y0,z:-.046,warna:'#d5e2de'})
    },{z},{tetap:true})
    for(let v=0;v<=g0.maks;v+=20)P.tulis(v+'°',[-lebar/2-.17,Y(v),z-.03],{tetap:true,tinggi:.17,warna:'#2f4152'})
    g0.garis.forEach(([jam,v],i)=>{P.rakit(r=>r.pasang('mainan',kotak(min(.56,L*.94),.44,.05,{r:.04,ruas:2}),{warna:'#ffe3a8'}),{x:X(i),z:z+.5,rx:-.3},{tetap:true});P.tulis(jam,[X(i),.335,z+.43],{tetap:true,rx:-.3,tinggi:.14,maks:L*.84,warna:'#5a6b78'});P.tulis(v+'°',[X(i),.155,z+.485],{tetap:true,rx:-.3,tinggi:.2,maks:L*.8,warna:'#12344a'})})
    const titik=nilai.map((_,i)=>P.rakit(r=>r.pasang('mainan',bola(.1,{sisi:20}).translate(0,-.1,0),{warna:'#e2553d'}),{x:X(i),y:Y(0),z:z+.06},{tetap:true}))
    const ruas=nilai.slice(1).map(()=>P.rakit(r=>r.pasang('mainan',tabung(.032,.032,1,{sisi:10}).rotateZ(-PI/2),{warna:'#2b7f86'}),{z:z+.04},{tetap:true}))
    const nyala=nilai.slice(1).map(()=>P.rakit(r=>r.pasang('mainan',tabung(.05,.05,1,{sisi:10}).rotateZ(-PI/2),{warna:'#f2a72c',bahan:{pancar:'#ffb020',terang:.5}}),{z:z+.05},{tetap:true}))
    const ubah=(i,v)=>{nilai[i]=v;titik[i].position.y=Y(v);for(const j of [i-1,i])if(ruas[j])for(const g of [ruas[j],nyala[j]]){const dx=X(j+1)-X(j),dy=Y(nilai[j+1])-Y(nilai[j]);g.position.set(X(j),Y(nilai[j]),g.position.z);g.rotation.z=atan2(dy,dx);g.scale.x=hypot(dx,dy)}}
    nilai.forEach((_,i)=>ubah(i,mulai?g0.garis[i][1]:0));nyala.forEach(g=>{g.visible=false})
    return {X,Y,nyala,isi:kendaliNilai(P,{n,X,Y,y0,tinggi,maks:g0.maks,langkah:g0.langkah,lebar,z:z+.16,nilai,ubah})}
  })
  P.kata(P.pembuka,s.kata)
  if(s.garis){await G.isi(s.garis.map(g=>g[1]),{salah:'belumpas'});if(!P.mati)await P.jeda(700);return}
  await P.pilih({opsi:s.opsi.map(teks=>({teks})),benar:s.jawab,salah:'salahbaca'})
  if(P.mati)return
  const j=g0.garis.findIndex(([jam])=>s.opsi[s.jawab].startsWith(jam));G.nyala[j].visible=true;P.sisa(()=>{G.nyala[j].visible=false})
  await P.cerita(s.umpan)
}]
