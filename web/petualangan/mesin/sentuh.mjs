// Sentuhan satu jari. Benda dipilih di ruang layar dengan luas minimal 48 piksel, jadi benda kecil tetap
// mudah diraih. Tiap sasaran punya tombol DOM kembaran untuk papan ketik, pembaca layar dan uji otomatis.
import {Vector3} from './tiga.mjs'

const {max,hypot,abs}=Math
export function buatSentuh(M,lapisan){
  const {canvas,kam}=M,sasaran=new Map(),v=new Vector3(),pandang=new Vector3(),jari=new Map()
  const S={aktif:true,kosong:null,tahan:null,get menarik(){return !!(pegang?.jalan&&pegang.s?.tarik)}}
  let pegang=null,dua=0,kotor=true,urut=0

  /**
   * daftar({id,jenis,nama,titik(),jari,utama,aktif(),ketuk(),tarik:{mulai,gerak,lepas,batal}})
   * `titik` adalah posisi dunia, `jari` jari-jarinya. `utama` menang bila dua sasaran berhimpit.
   */
  S.daftar=o=>{
    S.hapus(o.id)
    const el=document.createElement('button')
    el.type='button';el.className='pt-sasaran';el.dataset.id=o.id;el.dataset.jenis=o.jenis||''
    el.setAttribute('aria-label',o.nama||o.id)
    el.addEventListener('click',e=>{e.preventDefault();if(S.aktif&&(o.aktif?.()??true))o.ketuk?.('kunci')})
    lapisan.append(el)
    const x={...o,el,urut:urut++}
    sasaran.set(o.id,x)
    kotor=true
    return x
  }
  S.hapus=id=>{const x=sasaran.get(id);if(x){x.el.remove();sasaran.delete(id)}}
  S.bersihkan=jenis=>{for(const [id,x] of [...sasaran])if(!jenis||jenis.includes(x.jenis))S.hapus(id)}
  S.namai=(id,nama)=>{const x=sasaran.get(id);if(x&&x.el.getAttribute('aria-label')!==nama)x.el.setAttribute('aria-label',nama)}
  S.ambil=id=>sasaran.get(id)
  S.segarkan=()=>{kotor=true}

  const skala=q=>{const d=max(.1,S.dalam(q));return canvas.clientHeight/(2*Math.tan(M.kamera.fov*Math.PI/360)*d)}
  S.layar=q=>{const o=kam.layar(q,{});o.s=skala(q);return o}
  S.cari=(x,y,saring=()=>true)=>{
    let baik=null,nilai=1
    for(const s of sasaran.values()){
      if(!(s.aktif?.()??true)||!saring(s))continue
      const p=S.layar(s.titik())
      if(p.z>1)continue
      const r=max(s.min??25,(s.jari||.3)*p.s),n=hypot(p.x-x,p.y-y)/r-(s.utama||0)*.35
      if(hypot(p.x-x,p.y-y)<=r&&n<nilai){nilai=n;baik=s}
    }
    return baik
  }
  /** Titik dunia di bawah jari pada bidang datar setinggi y. */
  S.bidang=(x,y,tinggi,ke=new Vector3())=>{
    const k=M.kamera
    ke.set(x/canvas.clientWidth*2-1,1-y/canvas.clientHeight*2,.5).unproject(k).sub(k.position).normalize()
    if(abs(ke.y)<.02)return null
    const d=(tinggi-k.position.y)/ke.y
    return d>0&&d<120?ke.multiplyScalar(d).add(k.position):null
  }

  /** Jarak titik dunia dari kamera, diukur searah pandangan. */
  S.dalam=q=>v.copy(q).sub(M.kamera.position).dot(M.kamera.getWorldDirection(pandang))
  /** Titik dunia di bawah jari yang sejauh itu dari kamera. */
  S.depan=(x,y,dalam,ke=new Vector3())=>{
    const k=M.kamera
    ke.set(x/canvas.clientWidth*2-1,1-y/canvas.clientHeight*2,.5).unproject(k).sub(k.position).normalize()
    return ke.multiplyScalar(dalam/ke.dot(k.getWorldDirection(pandang))).add(k.position)
  }

  const titik=e=>{const r=canvas.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top}}
  function turun(e){
    if(!S.aktif)return
    M.bangun(20)
    const p=titik(e)
    jari.set(e.pointerId,p)
    if(jari.size===2){
      if(pegang?.jalan)pegang.s?.tarik?.batal?.()
      pegang=null
      const [a,b]=[...jari.values()];dua=hypot(a.x-b.x,a.y-b.y)
      return
    }
    if(jari.size>1)return
    try{canvas.setPointerCapture(e.pointerId)}catch{}
    const s=S.cari(p.x,p.y)
    pegang={id:e.pointerId,s,x0:p.x,y0:p.y,x:p.x,y:p.y,jalan:false,sentuh:e.pointerType!=='mouse'}
    s?.sentuhan?.(true)
    S.tahan?.(s)
  }
  function gerak(e){
    const p=titik(e)
    if(jari.has(e.pointerId))jari.set(e.pointerId,p)
    if(jari.size===2&&dua){
      const [a,b]=[...jari.values()],d=hypot(a.x-b.x,a.y-b.y)
      kam.dekat(dua/max(20,d));dua=d
      return
    }
    if(!pegang||pegang.id!==e.pointerId)return
    const jauh=hypot(p.x-pegang.x0,p.y-pegang.y0)
    if(!pegang.jalan&&jauh>(pegang.sentuh?9:5)){
      pegang.jalan=true
      if(pegang.s?.tarik&&pegang.s.tarik.mulai?.(pegang)===false)pegang.s=null
    }
    if(pegang.jalan){
      if(pegang.s?.tarik)pegang.s.tarik.gerak?.({x:p.x,y:p.y,dx:p.x-pegang.x0,dy:p.y-pegang.y0,sentuh:pegang.sentuh})
      else kam.putar(p.x-pegang.x,p.y-pegang.y)
    }
    pegang.x=p.x;pegang.y=p.y
  }
  function naik(e,batal){
    jari.delete(e.pointerId)
    if(jari.size<2)dua=0
    if(!pegang||pegang.id!==e.pointerId)return
    const g=pegang,p=titik(e)
    pegang=null
    g.s?.sentuhan?.(false)
    if(batal){if(g.jalan)g.s?.tarik?.batal?.();return}
    if(g.jalan){g.s?.tarik?.lepas?.({x:p.x,y:p.y,sentuh:g.sentuh});return}
    if(g.s)g.s.ketuk?.('jari',{x:p.x,y:p.y})
    else S.kosong?.({x:p.x,y:p.y})
  }
  const turunkan=e=>naik(e,false),batalkan=e=>naik(e,true)
  const roda=e=>{e.preventDefault();M.bangun(6);kam.dekat(e.deltaY>0?1.06:.945)}
  canvas.addEventListener('pointerdown',turun)
  canvas.addEventListener('pointermove',gerak)
  canvas.addEventListener('pointerup',turunkan)
  canvas.addEventListener('pointercancel',batalkan)
  canvas.addEventListener('lostpointercapture',batalkan)
  canvas.addEventListener('wheel',roda,{passive:false})
  // Chrome menganggap seretan cepat sebagai lemparan dan menelan ketukan berikutnya, kecuali geraknya ditahan di sini.
  const tahan=e=>{if(e.cancelable)e.preventDefault()}
  canvas.addEventListener('touchmove',tahan,{passive:false})
  canvas.addEventListener('contextmenu',e=>e.preventDefault())
  // Peramban memberikan sentuhan di dekat tombol HTML ke tombol itu, walau jarinya beberapa piksel di luarnya.
  // Kalau di bawah jari itu ada benda, sentuhannya milik benda, dan klik tombolnya dibatalkan.
  let luput=null
  const luar=e=>{
    luput=null
    const b=e.pointerType==='touch'&&e.target.closest?.('.pt-gelembung')
    if(!b)return
    // elementFromPoint mengikuti sudut tombol yang membulat, kotak pembatasnya tidak.
    const p=titik(e)
    if(b.contains(document.elementFromPoint(e.clientX,e.clientY))||!S.cari(p.x,p.y))return
    luput=b;e.stopPropagation();turun(e)
  }
  const bukan=e=>{if(luput?.contains(e.target)){luput=null;e.stopPropagation();e.preventDefault()}}
  M.lapisan.addEventListener('pointerdown',luar,true)
  M.lapisan.addEventListener('click',bukan,true)

  /** Letakkan tombol kembaran tepat di atas bendanya. Cukup beberapa kali per detik. */
  let hitung=0
  function tata(){
    for(const s of sasaran.values()){
      const ya=S.aktif&&(s.aktif?.()??true)
      if(s.el.hidden===ya)s.el.hidden=!ya
      if(!ya)continue
      const p=S.layar(s.titik()),r=max(24,(s.jari||.3)*p.s)
      s.el.style.transform=`translate(${(p.x-r).toFixed(1)}px,${(p.y-r).toFixed(1)}px)`
      s.el.style.width=s.el.style.height=(r*2).toFixed(1)+'px'
    }
  }
  S.tata=tata
  M.simpanBuang(M.tiapTokoh(()=>{if(++hitung%8===0||kotor){kotor=false;tata()}}))
  M.simpanBuang(()=>{
    M.lapisan.removeEventListener('pointerdown',luar,true);M.lapisan.removeEventListener('click',bukan,true)
    for(const [n,f] of [['pointerdown',turun],['pointermove',gerak],['pointerup',turunkan],['pointercancel',batalkan],['lostpointercapture',batalkan],['wheel',roda],['touchmove',tahan]])canvas.removeEventListener(n,f)
    S.bersihkan()
  })
  return S
}
