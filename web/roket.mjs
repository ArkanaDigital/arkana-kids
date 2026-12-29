// The ship travels from 11% to 89% of the 10 × 7 stage. Its tank, projected
// destination and goal use the same scale in WebGL and the flat fallback.
export function orbit(){
  return `<div class="rocket-track">
    <div class="rocket-tank">
      <div class="rocket-charge"></div>
      <div class="rocket-excess"></div>
      <div class="rocket-cells"></div>
      <div class="rocket-preview">${'<i></i>'.repeat(4)}</div>
    </div>
    <div class="rocket-target">
      <svg viewBox="0 0 42 48"><path d="M8 44V5" stroke="#713c0a" stroke-width="8" stroke-linecap="round"/>
        <path d="M8 44V5" stroke="#fff1da" stroke-width="4" stroke-linecap="round"/>
        <path d="M10 4Q21 10 38 5L30 16L38 26Q22 31 10 25Z" fill="#ffcc23" stroke="#fff6ca" stroke-width="3"/></svg>
      <b></b>
    </div>
    <div class="rocket-now"></div>
  </div>`
}

export function fly(field,{amount,goal,limit,big,text,jets,pos,length}){
  const track=field.querySelector('.rocket-track')
  const percent=value=>100*value/limit+'%'
  field.dataset.energy=amount
  track.dataset.arrived=pos===length?'yes':'no'
  track.style.setProperty('--fuel',percent(amount))
  track.style.setProperty('--flag',percent(goal))
  track.style.setProperty('--cell',percent(limit<=12?1:big))
  track.querySelector('.rocket-now').textContent=amount
  track.querySelector('.rocket-target b').textContent=text
  // While a packet is held, preview how far the ship would go, even when
  // it would pass the flag. No action is recorded until the child drops it.
  track.querySelectorAll('.rocket-preview i').forEach((bar,i)=>{
    const delta=jets[i]
    bar.style.left=percent(Math.min(amount,amount+delta))
    bar.style.width=percent(Math.abs(delta))
  })
}
