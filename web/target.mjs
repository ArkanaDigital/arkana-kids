// The same mission must replay exactly on reload, undo and the 2D board.
// Shuffle the choices, never derive their screen positions from correctness.
function shuffled(values, seed) {
  const list = [...values]
  seed = seed * 48271 % 2147483647
  for (let i = list.length - 1; i > 0; i--) {
    seed = seed * 48271 % 2147483647
    const j = seed % (i + 1)
    ;[list[i], list[j]] = [list[j], list[i]]
  }
  return list
}

const sum = list => list.reduce((a, b) => a + b, 0)
const decimal = x => String(x).replace('.', ',')
const describe = model => ({layang:'layang-layang', susu:'kotak susu'})[model] || model
const failed = message => ({ok:false, message})
const moved = (done, tone, message) => ({ok:true, done, tone, message})
const slots = {2:[2.5, 7.5], 3:[1.65, 5, 8.35], 4:[1.25, 3.75, 6.25, 8.75]}

function row(objects, y, prefix = 'pick') {
  return objects.map((obj, i) => ({
    id:prefix + i, x:slots[objects.length][i], y, size:[0,0,2.55,2.35,2.05][objects.length],
    ...obj
  }))
}

// A remainder that no pack can supply calls for a hint, not a blocked move.
function canFill(amount, small, large) {
  if (!large) return amount >= 0 && amount % small === 0
  for (let rest = amount; rest >= 0; rest -= large) {
    if (rest % small === 0) return true
  }
  return false
}

function market(g, n, seed) {
  const products = ['apel','roti','jeruk','kue','pir','susu','donat','semangka','stroberi','nanas']
  const twoSizes = g >= 3
  const count = twoSizes || n === 1 || (g === 0 && n === 2) ? 2 : g > 0 && n > 3 ? 4 : 3
  const orders = []
  for (let i = 0; i < count; i++) {
    const model = products[(seed + 3 * i) % products.length]
    let small = g === 0 ? 1 : g === 1 ? 1 + Number(n + i >= 5) : 2 + (n + i) % 3
    let large, goal
    if (twoSizes) {
      small = 2 + (g - 3) * 2 + i + Math.floor(n / 2)
      large = small + 1 + (n + i) % (g - 1)
      goal = small * (1 + (n + i) % 2) + large * (1 + Math.floor((n + i - 1) / 2))
    } else {
      goal = small * (i + (n < 4 ? 1 : 2) + Number(n === 2 || n === 5))
    }
    while (orders.some(order => order.goal === goal)) goal += small
    orders.push({model, small, large, goal, stack:[], get picked() { return sum(this.stack) }})
  }
  const packs = shuffled(orders.flatMap(order => [order.small, order.large]
    .filter(Boolean).map(amount => ({order, amount}))), seed)
  const blocked = o => !canFill(o.goal - o.picked, o.small, o.large)
  const full = o => o.picked >= o.goal + (o.large || o.small) * 2
  return {
    prompt:'Siapkan ' + orders.map(o => o.goal + ' ' + describe(o.model)).join(', ') + '. Seret paket atau ketuk.',
    hint:'Ketuk paket untuk menambah. Ketuk pesanan di atas untuk mengembalikan paket.',
    guide(step) {
      const o = orders.find(blocked) || orders.find(o => o.picked !== o.goal)
      const left = o.goal - o.picked, name = describe(o.model)
      const orderId = 'order' + orders.indexOf(o)
      if (step === 1) return {text:'Ada ' + o.picked + ' ' + name + '. Pesanannya ' + o.goal + '. Apa yang perlu diubah?'}
      if (blocked(o)) {
        if (step === 2) return {text:left < 0 ? 'Kelebihan ' + -left + ' ' + name + '. Paket mana yang bisa dikembalikan?' :
          'Kurang ' + left + ' ' + name + '. Paketnya tidak pas. Coba tukar ukuran.'}
        return {text:'Ketuk pesanan ' + name + ' untuk mengembalikan paket isi ' + o.stack.at(-1) + '.', from:orderId}
      }
      if (step === 2) return {text:'Masih perlu ' + left + ' ' + name +
        (twoSizes ? '. Ukuran paket mana yang cocok?' : '. Berapa isi satu paket?')}
      const i = packs.findIndex(p => p.order === o && canFill(left - p.amount, o.small, o.large))
      return {text:'Tambahkan satu paket ' + name + ' isi ' + packs[i].amount + '.', from:'pick'+i, to:orderId}
    },
    view() {
      const goals = row(orders.map(({model, picked, goal}) => ({
        model, disabled:!picked, label:picked + '/' + goal,
        name:describe(model) + ', terkumpul ' + picked + ' dari ' + goal + (picked ? '. Ketuk untuk mengembalikan paket.' : ''),
        state:picked === goal ? 'success' : picked > goal ? 'danger' : picked ? 'selected' : undefined
      })), 1.65, 'order')
      const choices = row(packs.map(({order, amount}) => ({
        model:order.model, label:'+' + amount,
        name:'Tambah ' + amount + ' ' + describe(order.model),
        disabled:full(order)
      })), 5.1)
      const exact = orders.filter(o => o.picked === o.goal).length
      return {items:[...goals, ...choices],
        baskets:orders.map(o=>({goal:o.goal,stack:[...o.stack],total:o.picked,small:o.small})),
        status:exact + ' dari ' + orders.length + ' pesanan pas'}
    },
    remove(i) {
      const pack=packs[i]
      const at=pack?.order.stack.lastIndexOf(pack.amount)
      if(at==null||at<0)return failed('Paket itu belum masuk. Coba ukuran yang lain.')
      pack.order.stack.splice(at,1)
      return this.result(pack.order)
    },
    move(i, action) {
      const order = action === 'order' ? orders[i] : packs[i].order
      if (action === 'order') order.stack.pop()
      else order.stack.push(packs[i].amount)
      return this.result(order)
    },
    result(order) {
      const left = order.goal - order.picked, name = describe(order.model)
      if (left < 0) return moved(false,'heavy','Lebih ' + -left + ' ' + name + '. Ketuk pesanan di atas untuk mengurangi.')
      if (blocked(order)) return moved(false,'retry','Kurang ' + left + ' ' + name + '. Ketuk pesanan untuk menukar paket.')
      if (left) return moved(false,'light','Masih perlu ' + left + ' ' + name + '.')
      const done = orders.every(o => o.picked === o.goal)
      return moved(done,'success',done ? 'Semua pesanan pas!' : 'Sudah pas! Periksa pesanan lain.')
    }
  }
}

// Each row contains integer results. Fractions, decimals and percentages are
// constructed from whole units, avoiding rounding during answer checks.
function equation(g, n, i) {
  const a = 2 + (i * 3 + n) % 7
  const b = 2 + (i * 5 + n * 3) % 7
  const x = 10 * a + b, y = 10 * b + a
  // Construct each worked hint alongside the calculation, so the teacher
  // always refers to the same numbers in the correct order of operations.
  const count = (u,v,action,direction) => v < 10 ?
    'Mulai dari ' + u + ', lalu hitung ' + direction + ' ' + v + ' langkah.' :
    action + ' ' + u + ' dengan ' + (v - v % 10) + ' dulu, lalu dengan ' + (v % 10) + '.'
  const add = (u,v) => [u + ' + ' + v, u + v, count(u,v,'Tambah','maju'), u>=10?u:0]
  const sub = (u,v) => [u + ' − ' + v, u - v, count(u,v,'Kurangi','mundur'), u]
  const mul = (u,v) => [u + ' × ' + v, u * v,
    'Bayangkan ' + u + ' kelompok, masing-masing berisi ' + v + '. Berapa semuanya?']
  const div = (u,v) => [u * v + ' ÷ ' + v, u, 'Berapa kali ' + v + ' supaya menjadi ' + u*v + '?']
  const part = (u,v) => [u + '/' + v + ' dari ' + a * v, a * u,
    'Bagi ' + a*v + ' dengan ' + v + ', lalu kalikan hasilnya dengan ' + u + '.']
  const percent = (p,base) => [p + '% dari ' + base, p * base / 100,
    'Kalikan ' + base + ' dengan ' + p + ', lalu bagi 100.']
  const groups = (u,v) => ['(' + u + ' + ' + v + ') × ' + b, (u + v) * b,
    'Jumlahkan ' + u + ' dan ' + v + ', lalu kalikan dengan ' + b + '.']
  const back = (u,v) => [u * v + ' ÷ ' + u + ' + ' + a, v + a,
    'Berapa kali ' + u + ' supaya menjadi ' + u*v + '? Lalu tambah ' + a + '.']
  const plus = (u,v) => [u + ' + ' + b + ' × ' + v, u + b * v,
    'Kalikan ' + b + ' dengan ' + v + ', lalu tambahkan ' + u + '.', u]
  const price = (p,base) => [base + ' − ' + p + '% dari ' + base, (100 - p) * base / 100,
    'Hitung ' + p + '% dari ' + base + ', lalu kurangi ' + base + ' dengan hasilnya.',base]
  if (g === 0) {
    const first = 1 + (i % 3)
    if (n === 1) return add(first, 1)
    if (n === 2) return add(2, first)
    if (n === 3) return sub(first + 1, 1)
    if (n === 4) return sub(i % 2 ? 5 : 4, first)
    return i % 2 ? sub(5, first) : add(first, 2)
  }
  const byGrade = [
    [],
    [add(a,1), sub(a+2,2), add(a,b), sub(10+a,b), i%2 ? add(10+b, a%2+1) : sub(17,b)],
    [add(x,b), sub(x,a+2), mul(a,2), mul(a,5), div(a,2 + i%3)],
    [add(x,y), sub(100+x,y), mul(a,b), div(a,b), groups(a,b)],
    [mul(a,10+b), div(10+a,b), part(1,2+i), part(2,3+i), plus(x,a)],
    [groups(a,b+10), back(a+b,b), [decimal((10+a)/10) + ' × 10', 10+a,
      'Saat dikali 10, koma bergeser satu tempat ke kanan.'],
      percent(25,a*12), percent(20 + 10*i,b*10)],
    [plus(x,10+a), part(3,5+i), [decimal((25+a)/10) + ' × 20', 2*(25+a),
      'Kalikan ' + decimal((25+a)/10) + ' dengan 10, lalu gandakan hasilnya.'],
      percent(15+5*i,20*b), price(10+5*i,20*a)]
  ]
  return byGrade[g][n-1]
}

function space(g,n) {
  const length = Math.min(5, 2 + Math.floor(n / 2) + Number(g >= 3))
  const stops = Array.from({length}, (_,i) => {
    const [text,goal,clue,start=0] = equation(g,n,i)
    return {text,goal,clue,start}
  })
  // On the discount route start at full price and visit the sale prices
  // in descending order, avoiding a long series of redundant refill taps.
  if (g===6 && n===5) stops.sort((a,b) => b.goal-a.goal)
  // Preserve the exercises but alternate equal destinations. An already
  // occupied station would otherwise give credit without moving the rocket.
  for (let i=1; i<length; i++) {
    if (stops[i].goal !== stops[i-1].goal) continue
    const j = stops.findIndex((stop,j) => j>i && stop.goal !== stops[i].goal)
    if (j>i) [stops[i],stops[j]] = [stops[j],stops[i]]
  }
  const max = Math.max(stops[0].start,...stops.map(s => s.goal))
  const big = g===0 || max<=8 ? 2 : max<=35 ? 5 : 10
  // Both thrusters are reversible. Keep the same linear scale at every stop
  // and space beyond the last flag so even the furthest one can be passed.
  const limit = Math.ceil(max/big)*big + big
  const jets = [1,big,-1,-big]
  const models = ['bintang','planet','bulan','satelit']
  let pos = 0, amount = stops[0].start, last
  const current = () => stops[Math.min(pos, length-1)]
  const rocket = () => 'stop'+pos
  const disabled = delta => amount+delta<0 || amount+delta>limit
  return {
    get prompt() {
      return (pos ? 'Sampai! Kini ke ' : 'Kejar bendera ') + current().text +
        '. Ketuk atau seret energi. Plus maju, minus mundur.'
    },
    get hint() {
      return 'Perhatikan roket dan bendera. Geser energi ke roket atau ketuk untuk bergerak.'
    },
    guide(step) {
      const {goal,clue} = current()
      const diff = goal-amount
      const dir = diff>0 ? 'maju' : 'mundur'
      if (step===1) return {text:'Roket di ' + amount + '. Bendera ada di sebelah mana? Coba ' + dir + '.'}
      if (step===2) return {text:clue}
      const delta = Math.sign(diff) * (Math.abs(diff)>=big ? big : 1)
      return {text:'Coba ' + dir + ' ' + Math.abs(delta) + ' langkah. Lihat jarak yang tersisa.',
        from:'pick'+jets.indexOf(delta), to:rocket()}
    },
    view() {
      const {text,goal} = current()
      const ship = {id:rocket(), x:1.1 + 7.8*amount/limit, y:1.26, size:2.13, model:'roket',
        name:'Roket di ' + amount + '. Tujuan ' + text + '.', disabled:true, tile:false}
      const packs = row(jets.map((delta,i) => ({
        model:models[i], label:(delta>0?'+':'−')+Math.abs(delta),
        name:(delta>0?'Maju ':'Mundur ')+Math.abs(delta)+' langkah',
        disabled:disabled(delta), state:disabled(delta)?'muted':undefined
      })),5.34)
      const formula = last==null ? 'Energi ' + amount :
        (amount-last) + (last>0?' + ':' − ') + Math.abs(last) + ' = ' + amount
      return {items:[ship,...packs], fuel:{amount,goal,limit,big,text,pos,length,jets:[...jets]},
        status:'Pos ' + Math.min(pos+1,length) + '/' + length + ' · ' + formula}
    },
    move(i) {
      last = jets[i]
      amount += last
      const gap = current().goal - amount
      if (gap) {
        // Subtracting a small pack from a high starting point is progress.
        // Give older learners comparative feedback without solving the flag.
        const nearer = Math.abs(gap)<Math.abs(gap+last)
        const message = g>=2 ?
          (nearer?'Makin dekat! ':Math.abs(gap)===Math.abs(gap+last)?'Jaraknya sama. ':'Makin jauh. ') + (gap<0?'Bendera di kiri.':'Bendera di kanan.') :
          gap<0 ? 'Energi lebih ' + -gap + '. Coba mundur.' : 'Energi kurang ' + gap + '. Coba maju.'
        return moved(false,gap<0 && last>0 && !nearer?'heavy':'move',message)
      }
      pos++
      return moved(pos===length,'success',pos===length ? 'Semua bendera sudah dicapai!' : 'Mendarat tepat di pos!')
    }
  }
}

// Entries are [weights for one solution, other available weights]. A player's
// solution is checked by total mass, so equivalent subsets count too.
const masses = [
  [[[1],[2,3]], [[1,1],[3]], [[1,2],[4]], [[1,3],[2]], [[2,3],[1,1]]],
  [[[2,3],[1]], [[3,4],[2]], [[4,5],[2,1]], [[5,3,2],[4]], [[7,5,2],[6]]],
  [[[5,10],[3]], [[10,15],[5,2]], [[12,20],[5,8]], [[20,15,5],[8]], [[15,24,8],[10]]],
  [[[25,50],[10,5]], [[50,80],[25,10]], [[120,60],[45,25]], [[80,40,15],[60]], [[125,75,50],[35]]],
  [[[100,150],[50,75]], [[250,125],[200,50]], [[300,175],[125,225]], [[400,150,25],[125]], [[500,250,125],[175]]],
  [[[250,500],[400,200]], [[600,400],[250,150]], [[750,500],[350,450]], [[800,500,200],[300]], [[750,600,450],[250]]],
  [[[800,400],[500,100]], [[750,650],[300,550]], [[850,750,200],[600]], [[1250,750,500],[850]], [[1500,850,450],[750]]]
]

function scales(g,n,seed) {
  const [oneWay,others] = masses[g][n-1]
  const left = sum(oneWay)
  const weights = shuffled([...oneWay,...others], seed)
  const selected = new Set()
  const right = () => sum([...selected].map(i => weights[i]))
  const units = g < 2 ? '' : ' g'
  const goal = g >= 5 ? decimal(left/1000) + ' kg' : left + units
  const models = shuffled(['buku','tas','bola','kotak','kunci','kristal','batu','apel','pensil','layang','payung'], seed)
  // Keep as many of the child's choices as possible. There are at most
  // sixteen subsets, including alternatives with the same total mass.
  const indexes = weights.map((_,i) => i)
  const solutions = Array.from({length:2**weights.length}, (_,mask) =>
    indexes.filter(i => mask & (1 << i))).filter(set => sum(set.map(i => weights[i])) === left)
  function nextMove() {
    const distance = set => indexes.filter(i => selected.has(i) !== set.includes(i)).length
    const best = solutions.reduce((a,b) => distance(a) <= distance(b) ? a : b)
    return indexes.find(i => selected.has(i) && !best.includes(i)) ?? best.find(i => !selected.has(i))
  }
  return {
    prompt:'Seret atau ketuk benda. Bisakah kamu membuat kedua sisi seberat ' + goal + '?',
    hint:(g >= 5 ? 'Satu kilogram sama dengan seribu gram. ' : '') +
      'Gabungkan beberapa benda. Ketuk lagi untuk melepasnya.',
    guide(step) {
      const diff = left - right()
      if (step === 1) return {text:g >= 5 && !selected.size ? 'Satu kilogram sama dengan 1000 gram. Berapa gram beban kiri?' :
        diff > 0 ? 'Kanan lebih ringan. Benda apa yang bisa membuatnya turun?' :
          'Kanan lebih berat. Benda apa yang bisa diangkat?'}
      const i = nextMove(), remove = selected.has(i)
      if (step === 2) return {text:(diff > 0 ? 'Kurang ' : 'Lebih ') + Math.abs(diff) + units + '. ' +
        (remove ? 'Coba lepas satu benda, lalu timbang lagi.' : 'Benda mana yang bisa ditambahkan?')}
      const name = describe(models[i]) + ' seberat ' + weights[i] + units
      return remove ? {text:'Angkat ' + name + ' dari kanan.', from:'pick'+i} :
        {text:'Taruh ' + name + ' di kanan.', from:'pick'+i, to:'pan1'}
    },
    view() {
      const load = right()
      const pans = row([
        {model:models[4], label:goal, name:'Beban kiri ' + goal, disabled:true, size:2.05},
        {model:'peti', label:load + units, name:'Beban kanan ' + load + units, disabled:true, size:2.05}
      ], 1.6, 'pan')
      const choices = row(weights.map((value,i) => ({
        model:models[i], label:value + units,
        name:(selected.has(i) ? 'Lepas ' : 'Tambah ') + describe(models[i]) + ', berat ' + value + units,
        state:selected.has(i) ? 'selected' : undefined
      })), 5.3)
      return {items:[...pans,...choices], status:'Kiri ' + goal + ' · Kanan ' + load + units,
        balance:{left,right:load}}
    },
    move(i) {
      if (selected.has(i)) selected.delete(i)
      else selected.add(i)
      const diff = left - right()
      if (diff < 0) return moved(false,'heavy','Kanan lebih berat ' + -diff + units + '. Coba lepas satu benda.')
      if (diff > 0) return moved(false,'light','Kanan lebih ringan ' + diff + units + '.')
      return moved(true,'success','Seimbang! Kedua sisi sama berat.')
    }
  }
}

function castle(g,n,seed) {
  const count = n < 3 && g < 3 ? 2 : n < 4 || !g ? 3 : 4
  const step = g < 2 ? 1 : g < 4 ? g + Math.floor((n-1)/2) : g - 1 + Math.floor(n/3)
  const adjacent = g >= 6 ? 'both' : g >= 4 ? 'right' : 'none'
  const towers = Array.from({length:count}, (_,i) => i)
  const start = towers.map(i => g === 0 ? 0 : 1 + (i + seed) % (g+1))
  const heights = [...start]
  const needed = shuffled(towers.map(i => 1 + (i + n - 1) % 3 + Math.floor((n-1) / 3)), seed)
  if (n === 5) needed[needed.indexOf(4)]++
  const raised = towers.map(() => 0)
  function delta(i,j) {
    if (i === j) return step
    if (adjacent === 'both' && j === i - 1) return 1
    if (adjacent !== 'none' && j === i + 1) return 1
    return 0
  }
  // Construct from a legal build. One-way effects form a triangular system,
  // two-way effects are strictly diagonally dominant, so each move count is
  // unique. Reversing a move also reverses its effects on the neighbours.
  const goal = towers.map(j => start[j] + sum(needed.map((times,i) => times * delta(i,j))))
  const limit = Math.max(...needed) + 2
  const highest = Math.max(...towers.map(j => start[j] + sum(towers.map(i => limit * delta(i,j)))))
  const effect = adjacent === 'both' ? ' Tetangga kiri dan kanan ikut naik 1.' :
    adjacent === 'right' ? ' Tetangga kanan ikut naik 1.' : ''
  return {
    prompt:'Seret atau ketuk agar naik ' + step + ' lantai.' + effect + ' Capai target!',
    hint:'Ketuk menara untuk naik. Ketuk tanda kurang untuk menurunkannya lagi.',
    guide(level) {
      const lower = raised.findIndex((value,i) => value > needed[i])
      const i = lower >= 0 ? lower : raised.findIndex((value,i) => value < needed[i])
      const name = 'menara ke-' + (i+1)
      if (level === 1) return {text:'Amati ' + name + '. Tingginya ' + heights[i] + ' lantai, tujuannya ' + goal[i] + '.'}
      if (level === 2) return {text:lower >= 0 ?
        'Tanda kurang membatalkan satu kenaikan.' + (adjacent === 'none' ? '' : ' Tetangga juga ikut turun.') :
        'Sekali ketuk menambah ' + step + ' lantai.' + effect}
      return lower >= 0 ? {text:'Ketuk tanda kurang di bawah ' + name + '.', from:'down'+i} :
        {text:'Ketuk ' + name + ' sekali. Amati perubahannya.', from:'pick'+i}
    },
    view() {
      const built = towers.filter(i => heights[i] === goal[i]).length
      const items = row(towers.map(i => ({
        model:'menara', label:heights[i] + '/' + goal[i],
        name:'Menara ' + (i+1) + ', tinggi ' + heights[i] + ' dari ' + goal[i] + ' lantai',
        state:heights[i] === goal[i] ? 'success' : undefined,
        height:.25 + .75 * heights[i] / highest, disabled:raised[i] === limit
      })), 4.45)
      items.push(...row(towers.map(i => ({
        model:'minus', label:'−', size:1.15, disabled:!raised[i],
        name:'Turunkan menara ke-' + (i+1) + ' sebanyak ' + step + ' lantai'
      })), 6.35, 'down'))
      return {items,castle:{heights:[...heights],goal,highest,
        influence:towers.map(i=>towers.map(j=>delta(i,j)))},status:built + ' dari ' + count + ' menara selesai'}
    },
    move(i, action) {
      const direction = action === 'down' ? -1 : 1
      raised[i] += direction
      for (const j of towers) heights[j] += direction * delta(i,j)
      if (heights.every((h,j) => h === goal[j])) return moved(true,'success','Semua menara tepat!')
      const high = heights.findIndex((h,j) => h > goal[j])
      if (high >= 0) return moved(false,'heavy','Menara ke-' + (high+1) + ' terlalu tinggi. Coba tanda kurang.')
      if (raised[i] > needed[i]) return moved(false,'retry','Sisakan ruang untuk lantai dari tetangga. Coba tanda kurang.')
      if (heights[i] === goal[i]) return moved(false,'success','Menara ini sudah pas. Periksa yang lain.')
      return moved(false,'light','Menara ke-' + (i+1) + ' masih kurang ' + (goal[i]-heights[i]) + ' lantai.')
    }
  }
}

const build = {pasar:market, angkasa:space, timbang:scales, kastel:castle}
export function target(game,g,n) {
  if (!Object.hasOwn(build,game) || !Number.isInteger(g) || g < 0 || g > 6 ||
      !Number.isInteger(n) || n < 1 || n > 5) throw new RangeError('Misi tidak tersedia.')
  const mission = build[game](g,n,g * 41 + n * 7)
  let complete = false
  return {
    get prompt() { return mission.prompt },
    get hint() { return mission.hint },
    guide(step = 1) {
      return complete ? {text:'Misi selesai!'} : mission.guide(step)
    },
    view() {
      const view = mission.view()
      if (complete) {
        for (const item of view.items) item.disabled = true
      }
      return view
    },
    tap(id) {
      if (complete) return {ok:false, done:true, message:'Misi selesai!'}
      if(game==='pasar'&&/^ambil[0-3]$/.test(id)){
        const answer=mission.remove(Number(id.slice(-1)))
        complete=!!answer.done
        return answer
      }
      const item = mission.view().items.find(obj => obj.id === id)
      if (!item || item.disabled) return failed('Ketuk benda yang masih bisa dipilih, ya.')
      const [,action,index] = /^([a-z]+)(\d+)$/.exec(id)
      const result = mission.move(Number(index), action)
      complete = !!result.done
      return result
    }
  }
}
