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
  const list = orders.map(o => o.goal + ' ' + describe(o.model)).join(', ')
  const blocked = o => !canFill(o.goal - o.picked, o.small, o.large)
  const full = o => o.picked >= o.goal + (o.large || o.small) * 2
  return {
    prompt:'Belanja ' + list + '. Seret paket ke atas atau ketuk.',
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
        state:picked === goal ? 'success' : picked ? 'selected' : undefined
      })), 1.65, 'order')
      const choices = row(packs.map(({order, amount}) => ({
        model:order.model, label:'+' + amount,
        name:'Tambah ' + amount + ' ' + describe(order.model),
        disabled:full(order)
      })), 5.1)
      const exact = orders.filter(o => o.picked === o.goal).length
      return {items:[...goals, ...choices], status:exact + ' dari ' + orders.length + ' pesanan pas'}
    },
    move(i, action) {
      const order = action === 'order' ? orders[i] : packs[i].order
      if (action === 'order') order.stack.pop()
      else order.stack.push(packs[i].amount)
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
  const add = (u,v) => [u + ' + ' + v, u + v, count(u,v,'Tambah','maju')]
  const sub = (u,v) => [u + ' − ' + v, u - v, count(u,v,'Kurangi','mundur')]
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
    'Kalikan ' + b + ' dengan ' + v + ', lalu tambahkan ' + u + '.']
  const price = (p,base) => [base + ' − ' + p + '% dari ' + base, (100 - p) * base / 100,
    'Hitung ' + p + '% dari ' + base + ', lalu kurangi ' + base + ' dengan hasilnya.']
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

function space(g,n,seed) {
  const length = Math.min(5, 2 + Math.floor(n / 2) + Number(g >= 3))
  const count = g < 2 && n < 4 ? 3 : 4
  const planets = ['planet', 'bulan', 'satelit', 'bintang']
  const questions = Array.from({length}, (_, i) => {
    const [text, answer, clue] = equation(g,n,i)
    const step = answer >= 100 ? 10 : 1
    const distractors = shuffled([-step,step,-2*step,2*step,-3*step,3*step], seed+11*i)
      .map(d => answer+d).filter(v => v >= 0 && (g !== 0 || v <= 5)).slice(0,count-1)
    const choices = shuffled([answer,...distractors], seed * 123 + i * 19)
    return {text, answer, choices, clue}
  })
  let pos = 0, flight, attempts = 0
  const current = () => questions[Math.min(pos, length-1)]
  return {
    get prompt() {
      return 'Berapa hasil ' + current().text + '? Seret bahan bakar ke roket atau ketuk angkanya.'
    },
    get hint() {
      const {text} = current()
      if (text.includes('%')) return 'Persen berarti per seratus. Hitung bagiannya dulu.'
      if (text.includes('/')) return 'Bagi jumlahnya dengan penyebut, lalu kalikan dengan pembilang.'
      if (text.includes('(')) return 'Hitung bagian di dalam kurung lebih dahulu.'
      if (text.includes('÷')) return 'Bagikan sama banyak ke dalam kelompok. Berapa isi setiap kelompok?'
      if (text.includes('×')) return 'Kerjakan perkalian dahulu. Ingat, perkalian adalah penjumlahan berulang.'
      if (g < 2) return 'Coba hitung maju saat menambah dan mundur saat mengurangi.'
      return 'Pisahkan puluhan dan satuan, lalu hitung satuan terlebih dahulu.'
    },
    guide(step) {
      const {text, answer, choices} = current()
      if (step === 1) return {text:this.hint}
      if (step === 3) return {text:text + ' = ' + answer + '. Coba terbang dengan ' + answer + '.',
        from:'pick' + choices.indexOf(answer)}
      if (flight) return {text:flight.chosen < answer ?
        'Dengan ' + flight.chosen + ', roket belum sampai. Cari angka yang lebih besar.' :
        'Dengan ' + flight.chosen + ', roket melewati pos. Cari angka yang lebih kecil.'}
      return {text:current().clue}
    },
    view() {
      const route = Array.from({length:length+1}, (_, i) => ({
        id:'stop'+i, x:1.25 + 7.5 * i / length, y:i%2 ? 2 : 1.4,
        model:i === pos ? 'roket' : i === length ? 'planet' : 'bintang',
        size:i === pos ? 1.95 : i === length ? 1.5 : 1,
        name:i === pos ? 'Roket' : 'Pos ' + (i+1), disabled:true, tile:false,
        state:i < pos ? 'success' : undefined
      }))
      const choices = row(current().choices.map((v,i) => {
        const model = planets[(i+seed+pos)%planets.length]
        return {model, label:String(v), name:model + ' bernomor ' + v,
          state:flight?.chosen === v ? 'selected' : undefined}
      }), 5.1)
      return {items:[...route,...choices], ...(flight && {flight:{...flight}, attempts}),
        status:pos === length ? 'Roket sampai di tujuan!' :
        'Lompatan ' + (pos+1) + '/' + length + ' · ' + current().text + ' = ?'}
    },
    move(i) {
      const {answer,choices} = current()
      const chosen = choices[i]
      if (chosen !== answer) {
        flight = {chosen, answer}
        attempts++
        return chosen < answer ? moved(false,'light','Belum sampai. Bahan bakar kurang ' + (answer-chosen) + '.') :
          moved(false,'heavy','Roket melewati pos. Bahan bakar lebih ' + (chosen-answer) + '.')
      }
      flight = undefined
      attempts = 0
      pos++
      return moved(pos === length,'success',pos === length ? 'Roket tiba di tujuan!' : 'Mendarat tepat di pos!')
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
      return {items,status:built + ' dari ' + count + ' menara selesai'}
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
      const item = mission.view().items.find(obj => obj.id === id)
      if (!item || item.disabled) return failed('Ketuk benda yang masih bisa dipilih, ya.')
      const [,action,index] = /^([a-z]+)(\d+)$/.exec(id)
      const result = mission.move(Number(index), action)
      complete = !!result.done
      return result
    }
  }
}
