// Efek suara mainan. Beberapa bunyi boleh bertumpuk dan tidak memotong suara tokoh. Mengikuti sakelar Efek di Pengaturan suara.
export function buatBunyi(sound,env=globalThis){
  let ctx,mati=false
  const isi=new Map(),hidup=new Set()
  const siap=()=>{
    if(mati||!sound.enabled||env.document.hidden)return null
    try{
      ctx??=new (env.AudioContext||env.webkitAudioContext)()
      if(ctx.state==='suspended'&&env.navigator.userActivation?.hasBeenActive!==false)ctx.resume().catch(()=>{})
      return ctx
    }catch{return null}
  }
  const ambil=nama=>{
    if(!isi.has(nama))isi.set(nama,env.fetch('/assets/voices/sfx-'+nama+'.mp3').then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()}).then(b=>ctx.decodeAudioData(b)).catch(()=>{isi.delete(nama);return null}))
    return isi.get(nama)
  }
  return {
    siapkan(...nama){if(siap())for(const n of nama)ambil(n)},
    /** main(nama,{kuat,laju,ulang}) mengembalikan fungsi untuk menghentikan bunyi. */
    main(nama,{kuat=.7,laju=1,ulang=false}={}){
      let henti=false,s
      const stop=()=>{henti=true;try{s?.g.gain.linearRampToValueAtTime(0,ctx.currentTime+.12);s?.a.stop(ctx.currentTime+.13)}catch{}}
      if(!nama||!siap())return stop
      ambil(nama).then(b=>{
        if(!b||henti||mati||!sound.enabled||env.document.hidden||ctx.state!=='running')return
        if(hidup.size>7)[...hidup][0].a.stop()
        const a=ctx.createBufferSource(),g=ctx.createGain()
        a.buffer=b;a.loop=ulang;a.playbackRate.value=laju;g.gain.value=kuat
        a.connect(g).connect(ctx.destination)
        s={a,g};hidup.add(s)
        a.onended=()=>{hidup.delete(s);g.disconnect()}
        a.start()
      })
      return stop
    },
    diam(){for(const s of [...hidup])try{s.a.stop()}catch{}},
    buang(){mati=true;for(const s of [...hidup])try{s.a.stop()}catch{}ctx?.close().catch(()=>{});ctx=null;isi.clear()}
  }
}
