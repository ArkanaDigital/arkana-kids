export function usePack(parent,id,signal,onBreak){
  const button=parent.querySelector('[data-pack]'),status=parent.querySelector('[data-download]')
  let channel,timer
  function close(){clearTimeout(timer);channel?.port1.close()}
  function fail(message){
    close()
    button.disabled=false;button.textContent='Coba lagi'
    status.textContent=message
    button.onclick=()=>request(false)
  }
  function request(download){
    close()
    const sw=navigator.serviceWorker?.controller
    if(!sw)return fail('Buka sekali saat online untuk menyiapkan unduhan.')
    button.disabled=true
    channel=new MessageChannel()
    const expire=()=>{clearTimeout(timer);timer=setTimeout(()=>fail('Unduhan terhenti. Lanjutkan saat online.'),35000)}
    expire()
    channel.port1.onmessage=({data})=>{
      if(data.progress!=null){expire();status.textContent='Menyimpan '+data.progress+'%';return}
      close()
      if(data.error){
        if(download)onBreak?.()
        return fail(data.error==='quota'?'Ruang tidak cukup. Kosongkan ruang perangkat.':'Paket belum lengkap. Berkas yang sudah ada tetap disimpan.')
      }
      button.disabled=false
      button.hidden=data.ready
      button.textContent='Simpan offline'
      status.textContent=(data.bytes/1e6).toFixed(2).replace('.',',')+' MB · '+(data.ready?'Siap tanpa internet':'Termasuk suara')
      button.onclick=()=>request(true)
    }
    sw.postMessage({episode:id,download},[channel.port2])
  }
  signal.addEventListener('abort',close)
  navigator.serviceWorker?.addEventListener('controllerchange',()=>request(false),{signal})
  request(false)
}
