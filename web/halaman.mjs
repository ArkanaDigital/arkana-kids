// Choose a whole number of rows for the available physical space. Reflow on
// rotation, keyboard dismissal, offline banners or Safari address-bar changes.
export function paginate(list,bar,onTurn,first=0){
  const entries=Array.from(list.children)
  const [prev,count,next]=bar.children
  let cursor=first,size=0,columns=0
  function show(position){
    cursor=Math.max(0,Math.min(position,entries.length-1))
    const index=Math.floor(cursor/size)
    const last=Math.ceil(entries.length/size)
    entries.forEach((el,i)=>{el.hidden=Math.floor(i/size)!==index})
    list.style.setProperty('--rows',Math.ceil(size/columns))
    bar.hidden=last<=1
    prev.disabled=index===0
    next.disabled=index===last-1
    count.textContent=(index+1)+' / '+last
    list.scrollTop=0
  }
  function resize(){
    const style=getComputedStyle(list)
    const cols=Number(style.getPropertyValue('--cols'))||1
    const gap=parseFloat(style.rowGap)||0
    const row=parseFloat(style.getPropertyValue('--row-min'))
    const room=list.clientHeight-parseFloat(style.paddingTop)-parseFloat(style.paddingBottom)
    const rows=Math.max(1,Math.floor((room+gap)/(row+gap)))
    const perPage=Math.min(entries.length,cols*rows)
    if(perPage===size&&cols===columns)return
    size=perPage;columns=cols
    show(cursor)
  }
  function turn(step){
    const start=(Math.floor(cursor/size)+step)*size
    show(start)
    onTurn(start)
    if(document.activeElement?.disabled||document.activeElement===document.body)
      (step>0?prev:next).focus({preventScroll:true})
  }
  prev.onclick=()=>turn(-1)
  next.onclick=()=>turn(1)
  resize()
  const observer=new ResizeObserver(resize)
  observer.observe(list)
  return ()=>observer.disconnect()
}
