// Hal kecil tentang peramban yang dipakai bersama oleh petualangan, Main bebas dan peta.

/** Kaitan QA. Hanya aktif bila alamat halaman memuat ?uji, dan tidak mengubah aturan main. */
export function modeUji(){
  const q=new URLSearchParams(location.search)
  if(!q.has('uji'))return null
  const saklar=Object.fromEntries((q.get('tanpa')||'').split(',').filter(Boolean).map(n=>[n,0]))
  return {mutu:q.get('mutu')||'sedang',saklar,arah:q.has('arah')?Number(q.get('arah')):undefined,laju:Number(q.get('laju'))||1,varian:q.has('varian')?Number(q.get('varian')):undefined,henti:q.has('henti')}
}

/**
 * Pada kunjungan pertama, halaman memuat berkasnya sebelum service worker ikut mengurus.
 * Beri tahu apa saja yang sudah dipakai supaya permainan yang sama bisa dibuka lagi tanpa internet.
 */
export function ingatLuring(){
  const sw=globalThis.navigator?.serviceWorker
  if(!sw)return
  const dipakai=performance.getEntriesByType('resource').map(r=>new URL(r.name)).filter(u=>u.origin===location.origin&&/^\/(petualangan\/|vendor\/papan-3d|assets\/naskh)/.test(u.pathname))
  const remember=[...new Set(dipakai.map(u=>u.pathname))]
  if(remember.length)sw.ready.then(reg=>reg.active?.postMessage({remember})).catch(()=>{})
}
