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
const moved = done => ({ok:true, done})
const slots = {2:[2.5, 7.5], 3:[1.65, 5, 8.35], 4:[1.25, 3.75, 6.25, 8.75]}

function row(objects, y, prefix = 'pick') {
  return objects.map((obj, i) => ({
    id:prefix + i, x:slots[objects.length][i], y, size:[0,0,2.55,2.35,2.05][objects.length],
    ...obj
  }))
}

// With two pack sizes per product, avoid stranding the player with a remainder
// that neither pack can supply. Accept every valid combination.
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
    orders.push({model, small, large, goal, picked:0})
  }
  const packs = shuffled(orders.flatMap(order => [order.small, order.large]
    .filter(Boolean).map(amount => ({order, amount}))), seed)
  const list = orders.map(o => o.goal + ' ' + describe(o.model)).join(', ')
  return {
    prompt:'Belanja ' + list + '. Ketuk barang di bawah.',
    hint:twoSizes
      ? 'Ada dua ukuran paket. Pilih ukuran yang bisa digabung tanpa sisa.'
      : 'Lihat pesanan di atas. Angka bertanda tambah menunjukkan isi satu paket.',
    view() {
      const goals = row(orders.map(({model, picked, goal}) => ({
        model, disabled:true, label:picked + '/' + goal,
        name:describe(model) + ', terkumpul ' + picked + ' dari ' + goal,
        state:picked === goal ? 'success' : picked ? 'selected' : undefined
      })), 1.65, 'order')
      const choices = row(packs.map(({order, amount}) => ({
        model:order.model, label:'+' + amount,
        name:'Tambah ' + amount + ' ' + describe(order.model),
        state:order.picked === order.goal ? 'muted' : undefined,
        disabled:order.picked === order.goal
      })), 5.1)
      return {items:[...goals, ...choices], status:'Terkumpul ' +
        sum(orders.map(o => o.picked)) + ' dari ' + sum(orders.map(o => o.goal)) + ' barang'}
    },
    move(i) {
      const {order, amount} = packs[i]
      const left = order.goal - order.picked - amount
      if (left < 0) return failed('Paketnya terlalu banyak. Coba pilih yang lebih kecil.')
      if (!canFill(left, order.small, order.large))
        return failed('Sisanya tidak pas dengan isi paket. Coba ukuran lain.')
      order.picked += amount
      return moved(orders.every(o => o.picked === o.goal))
    }
  }
}

// Each row contains integer results. Fractions, decimals and percentages are
// constructed from whole units, avoiding rounding during answer checks.
function equation(g, n, i) {
  const a = 2 + (i * 3 + n) % 7
  const b = 2 + (i * 5 + n * 3) % 7
  const x = 10 * a + b, y = 10 * b + a
  const add = (u,v) => [u + ' + ' + v, u + v]
  const sub = (u,v) => [u + ' − ' + v, u - v]
  const mul = (u,v) => [u + ' × ' + v, u * v]
  const div = (u,v) => [u * v + ' ÷ ' + v, u]
  const part = (u,v) => [u + '/' + v + ' dari ' + a * v, a * u]
  const percent = (p,base) => [p + '% dari ' + base, p * base / 100]
  const groups = (u,v) => ['(' + u + ' + ' + v + ') × ' + b, (u + v) * b]
  const back = (u,v) => [u * v + ' ÷ ' + u + ' + ' + a, v + a]
  const plus = (u,v) => [u + ' + ' + b + ' × ' + v, u + b * v]
  const price = (p,base) => [base + ' − ' + p + '% dari ' + base, (100 - p) * base / 100]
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
    [groups(a,b+10), back(a+b,b), [decimal((10+a)/10) + ' × 10', 10+a],
      percent(25,a*12), percent(20 + 10*i,b*10)],
    [plus(x,10+a), part(3,5+i), [decimal((25+a)/10) + ' × 20', 2*(25+a)],
      percent(15+5*i,20*b), price(10+5*i,20*a)]
  ]
  return byGrade[g][n-1]
}

function space(g,n,seed) {
  const length = Math.min(5, 2 + Math.floor(n / 2) + Number(g >= 3))
  const count = g < 2 && n < 4 ? 3 : 4
  const planets = ['planet', 'bulan', 'satelit', 'bintang']
  const questions = Array.from({length}, (_, i) => {
    const [text, answer] = equation(g,n,i)
    const step = answer >= 100 ? 10 : 1
    const distractors = shuffled([-step,step,-2*step,2*step,-3*step,3*step], seed+11*i)
      .map(d => answer+d).filter(v => v >= 0 && (g !== 0 || v <= 5)).slice(0,count-1)
    const choices = shuffled([answer,...distractors], seed * 123 + i * 19)
    return {text, answer, choices}
  })
  let pos = 0
  const current = () => questions[Math.min(pos, length-1)]
  return {
    get prompt() {
      return 'Berapa hasil ' + current().text + '? Ketuk tujuan roket dengan jawaban yang tepat.'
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
        return {model, label:String(v), name:model + ' bernomor ' + v}
      }), 5.1)
      return {items:[...route,...choices], status:pos === length ? 'Roket sampai di tujuan!' :
        'Lompatan ' + (pos+1) + '/' + length + ' · ' + current().text + ' = ?'}
    },
    move(i) {
      const {answer,choices} = current()
      if (choices[i] !== answer) return failed('Roket belum melaju. Yuk, hitung sekali lagi.')
      pos++
      return moved(pos === length)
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
  return {
    prompt:'Seimbangkan timbangan. Ketuk benda di bawah agar beratnya ' + goal + '.',
    hint:(g >= 5 ? 'Satu kilogram sama dengan seribu gram. ' : '') +
      'Gabungkan beberapa benda. Ketuk lagi untuk melepasnya.',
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
      else if (right() + weights[i] > left)
        return failed('Terlalu berat. Coba pilih benda lebih ringan atau lepas satu dulu.')
      else selected.add(i)
      return moved(right() === left)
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
  const remaining = shuffled(towers.map(i => 1 + (i + n - 1) % 3 + Math.floor((n-1) / 3)), seed)
  if (n === 5) remaining[remaining.indexOf(4)]++
  function delta(i,j) {
    if (i === j) return step
    if (adjacent === 'both' && j === i - 1) return 1
    if (adjacent !== 'none' && j === i + 1) return 1
    return 0
  }
  // Construct from a legal build. One-way effects form a triangular system,
  // two-way effects are strictly diagonally dominant, so each move count is
  // unique. Stop an extra tap early, before it makes a later goal impossible.
  const goal = towers.map(j => start[j] + sum(remaining.map((times,i) => times * delta(i,j))))
  const highest = Math.max(...goal)
  const effect = adjacent === 'both' ? ' Tetangga kiri dan kanan ikut naik 1.' :
    adjacent === 'right' ? ' Tetangga kanan ikut naik 1.' : ''
  return {
    prompt:'Ketuk menara agar naik ' + step + ' lantai.' + effect + ' Capai target!',
    hint:adjacent === 'none' ? 'Angka pertama adalah tinggi sekarang. Angka kedua adalah tinggi tujuan.' :
      'Amati dua angka di tiap menara. Sisakan ruang untuk lantai tambahan dari tetangganya.',
    view() {
      const built = towers.filter(i => heights[i] === goal[i]).length
      const items = row(towers.map(i => ({
        model:'menara', label:heights[i] + '/' + goal[i],
        name:'Menara ' + (i+1) + ', tinggi ' + heights[i] + ' dari ' + goal[i] + ' lantai',
        state:heights[i] === goal[i] ? 'success' : undefined,
        height:.25 + .75 * heights[i] / highest, disabled:heights[i] === goal[i]
      })), 5.1)
      return {items,status:built + ' dari ' + count + ' menara selesai'}
    },
    move(i) {
      if (remaining[i] === 0) return failed('Menara ini akan naik lewat tetangganya. Coba menara lain.')
      remaining[i]--
      for (const j of towers) heights[j] += delta(i,j)
      return moved(heights.every((h,j) => h === goal[j]))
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
    view() {
      const view = mission.view()
      if (complete) {
        for (const item of view.items) item.disabled = true
      }
      return view
    },
    tap(id) {
      if (complete) return {ok:true, done:true}
      const item = mission.view().items.find(obj => obj.id === id)
      if (!item || item.disabled) return failed('Ketuk benda yang masih bisa dipilih, ya.')
      const result = mission.move(Number(id.slice(4)))
      complete = !!result.done
      return result
    }
  }
}
