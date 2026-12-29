import {objects} from './objek.mjs'

// Draw non-interactive observations in board coordinates. Labels are replaced
// on every move, so undo, replay, mode switches and resize need no listeners.
const mark = ({x,y,size},classes,content,corner = false) =>
  `<i class="trail-mark ${classes}" style="left:${x*10}%;top:${y*100/7}%;${corner ? '--corner:' + size*.38 : ''}">${content}</i>`

function wake(items,{origin,trail}) {
  const lines = trail.map(({from,to,visits}) => {
    const start = items[from], end = items[to]
    const dx = end.x - start.x, dy = end.y - start.y
    // Stop before the ship and any uncollected landmark.
    const a = start.model === 'kosong' ? .05 : .39
    const b = end.model === 'kosong' ? .95 : .61
    const path = 'M' + (start.x+dx*a) + ' ' + (start.y+dy*a) + 'L' + (start.x+dx*b) + ' ' + (start.y+dy*b)
    return `<path d="${path}" stroke="#157ca5" stroke-width=".18"/><path d="${path}" stroke="${visits > 1 ? '#ffc437' : '#fffccd'}" stroke-width=".112" stroke-dasharray=".13 .18"/>`
  })
  const flag = items[origin].model === 'kapal' ? '' : mark(items[origin], 'trail-flag',
    '<svg viewBox="0 0 24 24"><path d="M6 3V20M6 4L20 9L6 14Z" fill="#ff7642" stroke="#674370" stroke-width="2.2" stroke-linejoin="round"/></svg>')
  return `<svg class="trail-water" viewBox="0 0 10 7" preserveAspectRatio="none" stroke-linecap="round">${lines.join('')}</svg>` + flag
}

function signals(items,{links}) {
  return links.map(({prev,curr,up,aligned}) => {
    const a = items[prev+1], b = items[curr+1]
    return mark({x:(a.x+b.x)/2,y:a.y}, 'trail-signal' + (aligned ? ' aligned' : ''),
      `<svg viewBox="0 0 24 24"><path transform="${up ? '' : 'translate(0 24) scale(1 -1)'}" d="M5 18L18 5M7 5H18V16" fill="none" stroke="white" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`)
  }).join('')
}

function stamps(items) {
  return items.filter(item => item.familiar).map(item => {
    const index = objects.indexOf(item.stamp)
    if (index < 0) return mark(item,'trail-seen','',true)
    return mark(item, 'trail-stamp',
      `<span style="background-position:${index%6*20}% ${Math.floor(index/6)*20}%"></span>`,true)
  }).join('')
}

const seals = ['<circle cx="12" cy="12" r="10"/>','<path d="M12 1L23 21H1Z"/>',
  '<rect x="3" y="3" width="18" height="18" rx="2"/>','<path d="M12 0L16 8L24 9L18 15L20 24L12 19L4 24L6 15L0 9L8 8Z"/>']
function rhythm(items,{groups}) {
  return items.filter(item => item.hole).map(item => {
    const {complete,conflict} = groups[item.role]
    return mark(item,'trail-symbol role-' + item.role + (complete ? ' linked' : conflict ? ' compare' : ''),
      `<svg viewBox="0 0 24 24">${seals[item.role]}</svg>`,true)
  }).join('')
}

export function jejak(field,{items,voyage,train,memory,pattern}) {
  const notes = voyage ? wake(items,voyage) : train ? signals(items,train) :
    memory ? stamps(items) : pattern ? rhythm(items,pattern) : ''
  if (notes) field.querySelector('.badges').insertAdjacentHTML('beforeend', notes)
}
