// Each puzzle is deterministic so an interrupted game can replay its saved taps.
// Positions are in the same screen-space grid for 3D, keyboard and 2D play.
const themes = [
  ['apel', 'stroberi', 'semangka', 'jeruk', 'pir', 'nanas'],
  ['kapal', 'mercusuar', 'jangkar', 'payung', 'peti', 'bintang'],
  ['roket', 'planet', 'satelit', 'bulan', 'bintang', 'kristal'],
  ['tas', 'buku', 'pensil', 'bola', 'layang', 'kereta'],
  ['donat', 'kue', 'roti', 'susu', 'stroberi', 'jeruk'],
  ['mahkota', 'kunci', 'kristal', 'peti', 'menara', 'jembatan'],
  ['pohon', 'layang', 'bola', 'payung', 'gerbong', 'apel']
]
const names = {layang: 'layang-layang', peti: 'peti harta', susu: 'kotak susu'}
const describe = id => names[id] || id
const retry = message => ({ok: false, message})
const invalid = () => retry('Ketuk petak lain, ya.')
const center = (index, length, step) => 5 + (index - (length - 1) / 2) * step

function shuffled(list, seed) {
  const values = list.slice()
  for (let i = values.length - 1; i > 0; i--) {
    seed = (seed * 16807) % 2147483647
    const j = seed % (i + 1)
    ;[values[i], values[j]] = [values[j], values[i]]
  }
  return values
}

// S = ship, L = lighthouse, # = rock. Numbered routes can be completed
// without ever crossing the lighthouse or a later star before its turn.
const seas = [
  ['S1', '.L'],
  ['S.1', '#.L'],
  ['S.2', '1#L'],
  ['S.2', '.#.', '1.L'],
  ['S.1', 'L#.', '3.2'],
  ['S.1#', '.#..', '3.2L'],
  ['1.#2', '.S..', '#3.L'],
  ['S.2L', '.##.', '1..3'],
  ['1#L4', '.S..', '2#.3'],
  ['.13L', 'S##.', '2..4'],
  ['2.#4', '..3.', 'S1#L'],
  ['4.#L', '.#.3', '1S2.']
]

function voyage(g, n) {
  const level = g + n - 1 + Number(g >= 4)
  const ordered = g >= 3 && level >= 4
  const map = seas[level].slice()
  if (g & 1) map.reverse()
  const cols = map[0].length, rows = map.length
  const cells = map.flatMap(row => g & 2 ? [...row].reverse() : [...row])
  const step = rows === 3 ? 2.3 : cols === 3 ? 2.85 : 3.45
  const total = cells.filter(Number).length
  const ids = cells.map((_, i) => 'laut' + i)
  let ship = cells.indexOf('S'), found = 0, moves = 0
  const row = i => Math.floor(i / cols)
  const near = i => Math.abs(i % cols - ship % cols) + Math.abs(row(i) - row(ship)) === 1
  return {
    prompt: ordered
      ? 'Ketuk petak di sebelah kapal. Ambil bintang sesuai nomor, lalu ke mercusuar.'
      : 'Ketuk petak di sebelah kapal. Ambil semua bintang, lalu ke mercusuar.',
    hint: 'Kapal bisa maju satu petak ke atas, bawah, kiri, atau kanan. Hindari batu. Boleh berbalik.',
    view() {
      const items = cells.map((cell, i) => {
        const model = i === ship ? 'kapal' : cell === 'L' ? 'mercusuar' :
          cell === '#' ? 'batu' : Number(cell) ? 'bintang' : 'kosong'
        const label = ordered && Number(cell) ? cell : ''
        const title = model === 'kosong' ? 'Laut' : model + (label ? ' ' + label : '')
        return {
          id: ids[i], model, label,
          x: center(i % cols, cols, step), y: 3.5 + (row(i) - (rows - 1) / 2) * step,
          size: step * .82, name: title + ', baris ' + (row(i) + 1) + ', kolom ' + (i % cols + 1),
          state: i === ship ? 'selected' : cell === '#' ? 'muted' : undefined,
          disabled: i === ship || cells[ship] === 'L'
        }
      })
      return {items, status: 'Bintang ' + found + '/' + total + ' · ' + moves + ' langkah'}
    },
    tap(id) {
      const i = ids.indexOf(id)
      if (i < 0 || i === ship || cells[ship] === 'L') return invalid()
      if (!near(i)) return retry('Satu petak saja. Coba ke samping, atas, atau bawah.')
      if (cells[i] === '#') return retry('Ada batu di sana. Cari jalan lain, ya.')
      if (cells[i] === 'L' && found < total) return retry('Ambil semua bintang sebelum berlabuh.')
      if (Number(cells[i])) {
        if (ordered && Number(cells[i]) !== found + 1) return retry('Cari bintang nomor ' + (found + 1) + ' dulu.')
        cells[i] = '.'
        found++
      }
      ship = i
      moves++
      return {ok: true, done: cells[i] === 'L'}
    }
  }
}

function memory(g, n, seed) {
  const pairs = Math.min(6, 1 + n + Math.floor(g / 3))
  const objects = shuffled(themes[(g + n - 1) % themes.length], seed).slice(0, pairs)
  const deck = shuffled([...objects, ...objects], seed + 41)
  if (deck.every((model, i) => model === deck[i ^ 1])) {
    const last = deck.length - 1
    ;[deck[1], deck[last]] = [deck[last], deck[1]]
  }
  const layout = {2:[2,2], 3:[3,3], 4:[4,4], 5:[3,4,3], 6:[4,4,4]}[pairs]
  const step = [0,0,3.4,2.9,2.4,2.3,2.3][pairs]
  const boxes = layout.flatMap((cols, row) => Array.from({length: cols}, (_, col) => ({
    x: center(col, cols, step), y: 3.5 + (row - (layout.length - 1) / 2) * step
  }))).map((point, i) => ({id: 'kotak' + i, ...point, size: step * .82}))
  const matched = new Set()
  let first = -1, miss = -1
  return {
    prompt: 'Ketuk dua hadiah. Temukan semua pasangan benda yang sama.',
    hint: 'Ingat letak benda saat kotak terbuka. Buka lagi saat kamu melihat pasangannya.',
    view() {
      const items = boxes.map((box, i) => {
        const solved = matched.has(i)
        const open = solved || i === first || i === miss
        return {
          ...box, model: open ? deck[i] : 'hadiah',
          name: 'Kotak ' + (i + 1) + (open ? ', ' + describe(deck[i]) : ', tertutup'),
          disabled: open || miss >= 0,
          state: solved ? 'success' : !open ? undefined : miss >= 0 ? 'danger' : 'selected'
        }
      })
      return {items, status: matched.size / 2 + ' dari ' + pairs + ' pasangan'}
    },
    tap(id) {
      const i = boxes.findIndex(b => b.id === id)
      if (i < 0 || matched.has(i) || i === first || miss >= 0) return invalid()
      if (first < 0) {
        first = i
        return {ok: true, done: false}
      }
      if (deck[i] !== deck[first]) {
        miss = i
        return retry('Berbeda. Ingat letaknya, lalu coba lagi.')
      }
      matched.add(first)
      matched.add(i)
      first = -1
      return {ok: true, done: matched.size === deck.length}
    },
    settle() {
      if (miss >= 0) first = miss = -1
    }
  }
}

// Contrast digits, place value, then decimals and signed integers.
const numbers = [
  [[1,2,3], [2,3,4], [1,2,3,4], [3,4,5,6], [2,4,6,8,10]],
  [[4,6,8], [7,9,10,11], [11,12,15,17], [13,21,31,33,35], [39,40,42,49,50]],
  [[9,11,19], [17,18,71,81], [48,50,58,85], [8,18,28,80,88], [9,19,90,91,99,100]],
  [[49,63,76,91], [90,99,101,110], [125,152,215,251,521], [198,199,200,201,210], [309,390,903,930,939,993]],
  [[95,105,150,501], [801,810,901,910], [1090,1900,1909,1990,1999], [3,3.1,3.5,4,4.1], [0.3,0.5,0.8,1,1.2,1.4]],
  [[0.2,0.7,1,1.2], [1.2,1.4,2.1,2.4], [0.1,0.15,0.5,0.55,1], [1.01,1.1,1.11,1.2,1.21], [2,2.03,2.3,2.33,2.4,2.45]],
  [[-3,-1,0,2], [-8,-7,-3,-1], [-12,-9,-2,2,12], [-50,-15,-5,0,5,15], [-2.4,-2.1,-1,0,1.2,2.1]]
]
const badge = value => String(value).replace('.', ',').replace('-', '−')

function train(g, n, seed) {
  const order = numbers[g][n - 1].slice()
  const desc = n === 3 || n === 5
  if (desc) order.reverse()
  const values = shuffled(order, seed)
  if (values[0] === order[0]) values.push(values.shift())
  const count = values.length
  const cols = count <= 4 ? count : 3
  const step = Math.min(2.32, 8 / count)
  const wagons = values.map((value, i) => {
    const row = Math.floor(i / cols)
    const width = Math.min(cols, count - row * cols)
    return {
      id: 'gerbong' + i, label: badge(value), model: 'gerbong', name: 'Gerbong ' + badge(value),
      x: center(i % cols, width, width === 4 ? 2.45 : 2.85),
      y: count <= 4 ? 4.55 : 3.55 + row * 2.25, size: count <= 4 ? 2.2 : 1.87
    }
  })
  const picked = []
  const direction = desc ? 'terbesar' : 'terkecil'
  return {
    prompt: 'Ketuk gerbong dari bilangan ' + direction + ' ke ' + (desc ? 'terkecil.' : 'terbesar.'),
    hint: g === 6 ? 'Semakin jauh ke kiri dari nol, semakin kecil bilangannya.' :
      values.some(v => !Number.isInteger(v)) ? 'Bandingkan angka satuannya, lalu persepuluhan dan perseratusannya.' :
      g === 0 ? 'Sebutkan angkanya sambil menghitung. Pilih yang ' + direction + ' dulu.' :
      'Bandingkan banyaknya digit. Kalau sama, bandingkan dari kiri.',
    view() {
      const x = i => center(i, count + 1, step)
      const items = [{
        id: 'mesin', model: 'kereta', x: x(0), y: 1.2, size: step * .92, name: 'Lokomotif', disabled: true
      }]
      wagons.forEach(wagon => {
        const position = picked.indexOf(wagon.id)
        items.push(position < 0 ? {...wagon} : {
          ...wagon, x: x(position + 1), y: 1.2, size: step * .86, disabled: true, state: 'success'
        })
      })
      return {items, status: 'Gerbong ' + picked.length + '/' + count + ' · mulai dari yang ' + direction}
    },
    tap(id) {
      const i = wagons.findIndex(wagon => wagon.id === id)
      if (i < 0 || picked.includes(id)) return invalid()
      if (values[i] !== order[picked.length]) return retry('Masih ada bilangan yang lebih ' + (desc ? 'besar.' : 'kecil.'))
      picked.push(id)
      return {ok: true, done: picked.length === count}
    }
  }
}

// Each missing position has a visible counterpart in a known period.
// Two visual rows read from left to right, with a separate row of choices.
const patterns = [
  ['AB', 4, [3]], ['AB', 6, [4]], ['AAB', 6, [5]], ['ABC', 6, [4]],
  ['ABB', 6, [2,4]], ['ABBA', 8, [6,7]], ['ABAC', 8, [2,7]],
  ['ABC', 8, [2,4,6]], ['ABBC', 8, [0,5,7]], ['ABCD', 8, [1,4,6]],
  ['ABCA', 8, [0,2,5,7]], ['ABCD', 8, [0,2,5,7]]
]

function sequence(g, n, seed) {
  const [period, length, holes] = patterns[g + n - 1 + Number(g >= 4)]
  const objects = shuffled(themes[(g * 2 + n + 2) % themes.length], seed)
  const target = Array.from({length}, (_, i) => objects[period.charCodeAt(i % period.length) - 65])
  const options = shuffled(objects.slice(0, Math.max(new Set(period).size, g < 2 ? 2 : 3)), seed + 7)
  const cols = length / 2
  let filled = 0
  return {
    prompt: 'Ketuk benda di bawah untuk mengisi tanda tanya. Mulai dari kiri atas.',
    hint: 'Baca dari kiri ke kanan, baris atas dulu. Ulangi kelompok berisi ' + period.length + ' benda.',
    view() {
      const items = target.map((model, i) => {
        const slot = holes.indexOf(i)
        const empty = slot >= filled
        return {
          id: 'pola' + i, x: center(i % cols, cols, cols === 4 ? 2.38 : 2.85),
          y: i < cols ? 1.18 : 3.35, size: 1.76, model: empty ? 'tanya' : model, disabled: true,
          name: 'Posisi ' + (i + 1) + ', ' + (empty ? 'tanda tanya' : describe(model)),
          state: slot === filled ? 'selected' : slot >= 0 && !empty ? 'success' : undefined
        }
      })
      options.forEach((model, i) => items.push({
        id: 'pilih' + i, model, name: 'Pilih ' + describe(model), disabled: filled === holes.length,
        x: center(i, options.length, options.length === 4 ? 2.38 : 2.85),
        y: 5.88, size: 2.05
      }))
      return {items, status: 'Pola tiap ' + period.length + ' benda · ' + filled + '/' + holes.length + ' terisi'}
    },
    tap(id) {
      const i = options.findIndex((_, i) => id === 'pilih' + i)
      if (i < 0 || filled === holes.length) return invalid()
      if (options[i] !== target[holes[filled]]) return retry('Coba hitung ' + period.length + ' tempat maju atau mundur.')
      filled++
      return {ok: true, done: filled === holes.length}
    }
  }
}

const games = new Map([['laut', voyage], ['ingatan', memory], ['kereta', train], ['pola', sequence]])

export function puzzle(game, g, n) {
  if (!games.has(game) || !Number.isInteger(g) || g < 0 || g > 6 || !Number.isInteger(n) || n < 1 || n > 5) {
    throw new RangeError('Permainan atau misi tidak ditemukan')
  }
  return games.get(game)(g, n, 523 * (g + 1) + 71 * n)
}
