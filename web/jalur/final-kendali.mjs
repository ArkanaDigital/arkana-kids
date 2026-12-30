import {clamp} from './final-model.mjs'

// Zona mati radial mempertahankan sudut diagonal. Batasi panjang vektor ke 1.
export function analog(x=0,y=0){
  const r=Math.hypot(x,y)
  const k=r>.18?Math.min(1,(r-.18)/.82)/r:0
  return [k*x,k*y]
}

// Langkah kemudi tetap 1/60 detik. Pagar dan dua gerbang menahan kendaraan
// di jalan. Penuntun satu jari memilih lajur tengah tetapi tetap melewati tiap pos.
export function maju(j,masukan,dt,laju){
  const {gas,rem,belok,otomatis}=masukan
  const target=rem?0:otomatis?laju:gas*laju
  const beda=target-j.speed
  j.speed+=clamp(beda,-dt*(rem?12:5),dt*6)
  j.belok=otomatis?-j.lajur*.28:belok*.64
  j.lajur=clamp(j.lajur+dt*(otomatis?-3*j.lajur:belok*3.6),-2.38,2.38)
  if(Math.abs(j.lajur)>2.1)j.speed*=.94
  const p=clamp(j.p+dt*j.speed*Math.cos(j.belok)/20,0,1)
  const ambang=[.31,.66][j.gerbang]
  j.tersangkut=false
  if(p>=ambang&&j.p<ambang){
    if(Math.abs(j.lajur)>1.72){
      j.speed=0
      j.tersangkut=true
      return
    }
    j.gerbang++
  }
  j.p=p
  j.terjauh=Math.max(j.terjauh,p)
  if(p===0&&j.speed<0)j.speed=0
  if(p===1){j.speed=0;j.lajur=0;j.belok=0}
}

export function kendali(root,aksi){
  const signal=aksi.signal
  let pad=null,previous=[],abaikan=true,mode='',ulang=0
  const jari=new Map(),kode=new Set()
  const gerak={gas:0,rem:false,belok:0,x:0,y:0}
  const tombol=()=>[...document.querySelectorAll('button:not(:disabled),a[href],summary')]
    .filter(b=>b.getClientRects().length&&!b.closest('[inert],.skip')&&getComputedStyle(b).visibility==='visible')
  const aktif=()=>!document.hidden&&!document.querySelector('dialog[open]')
  function pilih(m){
    if(mode===m)return
    mode=m
    aksi.skema(m)
  }
  function fokus(b){
    b?.focus({preventScroll:true})
    b?.scrollIntoView({block:'nearest',inline:'nearest'})
  }
  function geser(d,alat=false){
    const semua=alat?[...root.querySelectorAll('.fn-alat button')]:tombol()
    const n=semua.length,i=semua.indexOf(document.activeElement)
    if(n)fokus(semua[i<0?Math.max(0,semua.findIndex(b=>root.contains(b))):(i+d+n)%n])
  }
  function nol(){
    jari.clear()
    kode.clear()
    root.querySelector('.fn-stik i')?.removeAttribute('style')
    Object.assign(gerak,{gas:0,rem:false,belok:0,x:0,y:0})
    abaikan=true
  }
  const dengar=(p,n,f)=>p.addEventListener(n,f,{signal})
  const lepas=e=>{
    const t=jari.get(e.pointerId)
    if(t?.tipe==='tuas')t.el.querySelector('i').removeAttribute('style')
    jari.delete(e.pointerId)
  }
  function pindah(e){
    const t=jari.get(e.pointerId)
    if(!t)return
    if(t.tipe==='tuas'){
      const x=(e.clientX-t.x)/42,y=(e.clientY-t.y)/42
      ;[t.a,t.b]=analog(x,y)
      t.el.querySelector('i').style.transform='translate('+t.a*30+'px,'+t.b*30+'px)'
    }
    if(t.tipe==='kamera'){
      aksi.kamera((e.clientX-t.x)*-.009,(e.clientY-t.y)*.012)
      t.x=e.clientX;t.y=e.clientY
    }
  }
  dengar(root,'pointerdown',e=>{
    pilih('sentuh')
    const el=e.target.closest('[data-fn-tekan]')
    if(!el)return
    const tipe=el.dataset.fnTekan
    const p=el.getBoundingClientRect()
    el.setPointerCapture(e.pointerId)
    jari.set(e.pointerId,{el,tipe,x:tipe==='tuas'?p.left+p.width/2:e.clientX,y:tipe==='tuas'?p.top+p.height/2:e.clientY})
    pindah(e)
    if(tipe!=='kamera')aksi.manual()
  })
  dengar(root,'pointermove',pindah)
  for(const n of ['pointerup','pointercancel','lostpointercapture'])dengar(root,n,lepas)
  dengar(window,'keydown',e=>{
    if(!aktif()||e.metaKey||e.altKey||e.ctrlKey)return
    pilih('papan')
    if(e.code==='Escape'&&!e.repeat){e.preventDefault();aksi.jeda();return}
    if(!aksi.jalan()||!['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))return
    if(e.code==='Space'&&e.target.tagName==='BUTTON')return
    e.preventDefault();kode.add(e.code);aksi.manual()
  })
  dengar(window,'keyup',e=>kode.delete(e.code))
  function putus(){
    pad=null
    previous=[]
    nol()
    if(mode==='stik')aksi.jeda('putus')
  }
  dengar(window,'gamepaddisconnected',e=>{if(e.gamepad.index===pad)putus()})
  dengar(window,'blur',()=>{nol();aksi.jeda('diam')})
  dengar(document,'visibilitychange',()=>{if(document.hidden){nol();aksi.jeda('diam')}})
  dengar(window,'orientationchange',()=>{nol();aksi.jeda('diam')})
  const status=p=>p?.pressed||p?.value>.5
  function baca(now){
    if(!aktif()){nol();return gerak}
    let pads=[]
    try{pads=Array.from(navigator.getGamepads?.()||[])}catch{ /* Stik tidak didukung. */ }
    if(pad!=null&&!pads[pad])putus()
    const p=pads[pad]||pads.find(g=>g&&g.buttons.some(status))
    let gas=0,belok=0,rem=false
    gerak.x=gerak.y=0
    if(p){
      if(pad==null){
        pad=p.index
        pilih('stik')
        if(p.mapping!=='standard'){aksi.jeda('pemetaan');return gerak}
      }
      const down=p.buttons.map(status)
      const cek=root.querySelector('.fn-cek')
      if(cek&&down.some(Boolean)){
        cek.textContent='Tombol terdeteksi · '+down.findIndex(Boolean)
        return gerak
      }
      const [a,b]=analog(...p.axes),[x,y]=analog(p.axes[2],p.axes[3])
      if(abaikan){
        previous=down
        if(!down.some(Boolean)&&!a&&!b&&!x&&!y)abaikan=false
      }else{
        const drive=aksi.jalan()
        if(!drive){
          down[12]||=b<-.55;down[13]||=b>.55
          down[14]||=a<-.55;down[15]||=a>.55
        }
        const baru=i=>down[i]&&!previous[i],arah=[12,13,14,15].find(i=>down[i])
        if(down.some(Boolean)||a||b||x||y)pilih('stik')
        if(baru(9)||baru(1))aksi.jeda()
        else if(baru(11))aksi.pusat()
        else if(baru(2))aksi.peta()
        else if(baru(4)||baru(5))geser(baru(4)?-1:1,true)
        else if(baru(0)){
          const el=document.activeElement
          if(tombol().includes(el))el.click()
          else fokus(root.querySelector('button:not(:disabled)'))
        }else if(!drive&&baru(7))root.querySelector('[data-fn-utama]')?.click()
        else if(arah!==undefined&&(baru(arah)||now>ulang)){
          const d=arah===12||arah===14?-1:1
          const alat=document.activeElement?.closest('.fn-setel')
          if(alat&&arah>=14)alat.querySelector(d===1?'button:last-child':'button:first-child')?.click()
          else geser(d)
          ulang=now+(baru(arah)?385:140)
        }
        if(drive&&!abaikan){
          belok=a
          gas=Math.max(p.buttons[7]?.value||0,-b,0)
          if(b>.05)gas=-b*.65
          rem=down[6]
          if(belok||gas||rem)aksi.manual()
        }
        gerak.x=x;gerak.y=y
        previous=down
      }
    }
    for(const t of jari.values()){
      if(t.tipe==='tuas'){belok=t.a;gas=-t.b}
      if(t.tipe==='gas')gas=1
      if(t.tipe==='rem')rem=true
    }
    if(kode.has('ArrowUp')||kode.has('KeyW'))gas=1
    if(kode.has('ArrowDown')||kode.has('KeyS'))gas=-.65
    if(kode.has('ArrowLeft')||kode.has('KeyA'))belok=-1
    if(kode.has('ArrowRight')||kode.has('KeyD'))belok=1
    Object.assign(gerak,{gas,belok,rem:rem||kode.has('Space')})
    return gerak
  }
  return {baca,nol,fokus,get mode(){return mode}}
}
