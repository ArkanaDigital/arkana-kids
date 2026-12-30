// One device preference for every scene. Import the original experiment's value once.
const key='arkana.ja1.faces.v1'
export function facesVisible(){
  try{
    const value=localStorage.getItem(key)
    return value===null?JSON.parse(localStorage.getItem('arkana.ja1.teluk.v1'))?.faces!==false:value!=='off'
  }catch{return true}
}
export function initFaces(root,button,onChange){
  let visible=facesVisible()
  button.innerHTML='<svg aria-hidden="true" class="bob-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9.6"/><path d="M8.5 14q3.5 5 7 0M9 8.7v1M15 8.7v1"/><path class="bob-slash" d="M3 3L21 21"/></svg>'
  button.setAttribute('aria-label','Wajah dan anggota gerak')
  button.title='Tampilkan atau sembunyikan wajah dan anggota gerak'
  function refresh(){
    root.dataset.faces=visible?'on':'off'
    button.setAttribute('aria-pressed',String(visible))
  }
  function toggle(){
    visible=!visible
    refresh()
    try{localStorage.setItem(key,root.dataset.faces)}catch{}
    onChange?.(visible)
  }
  refresh()
  button.addEventListener('click',toggle)
  return ()=>button.removeEventListener('click',toggle)
}
