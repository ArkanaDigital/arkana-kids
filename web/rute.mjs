// Each puzzle is deterministic so an interrupted game can replay its saved taps.
// Positions are in the same screen-space grid for 3D, keyboard and 2D play.
const themes = [
  ['apel', 'stroberi', 'semangka', 'jeruk', 'pir', 'nanas'],
  ['kapal', 'mercusuar', 'jangkar', 'payung', 'peti', 'bintang'],
  ['roket', 'planet', 'satelit', 'bulan', 'bintang', 'kristal'],
  ['tas', 'buku', 'pensil', 'bola', 'layang', 'kereta'],
  ['donat', 'kue', 'roti', 'susu', 'stroberi', 'jeruk'],
  ['mahkota', 'kunci', 'kristal', 'peti', 'menara', 'jembatan'],
  ['pensil', 'layang', 'bola', 'payung', 'gerbong', 'apel']
]
const names = {layang: 'layang-layang', peti: 'peti harta', susu: 'kotak susu'}
const describe = id => names[id] || id
const retry = message => ({ok: false, message})
const moved = (done, tone, message) => ({ok: true, done, tone, message})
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
  const visited = new Set([ship])
  const origin = ship, trail = new Map()
  const arrived = () => cells[ship] === 'L' && found === total
  const near = (i, from = ship) => Math.abs(i % cols - from % cols) + Math.abs(row(i) - row(from)) === 1

  // Plan over (cell, remaining stars). Crossing a later star or visiting
  // the harbour early is legal, but neither collects that star nor wins.
  const dock = cells.indexOf('L')
  const stars = cells.map(cell => Number(cell) ? 1 << (Number(cell) - 1) : 0)
  const adjacent = cells.map((_, from) => cells.flatMap((cell,i) => cell !== '#' && near(i,from) ? [i] : []))
  const collect = (mask,i) => !ordered || stars[i] === (mask & -mask) ? mask & ~stars[i] : mask
  let remaining = (1 << total) - 1
  function route() {
    const queue = [{at:ship, mask:remaining, steps:0}]
    const seen = new Set([ship + remaining * cells.length])
    for (const {at, mask, first, steps} of queue) {
      if (at === dock && !mask) return {first,steps}
      for (const i of adjacent[at]) {
        const next = collect(mask,i)
        const key = i + next * cells.length
        if (!seen.has(key)) {
          seen.add(key)
          queue.push({at:i, mask:next, first:first ?? i, steps:steps + 1})
        }
      }
    }
  }
  const best = route().steps
  return {
    prompt: 'Seret kapal atau ketuk petak sebelah. ' +
      (ordered ? 'Ikuti nomor bintang, lalu ke mercusuar.' : 'Ambil bintang, lalu ke mercusuar.'),
    hint: 'Kapal bisa maju satu petak ke atas, bawah, kiri, atau kanan. Hindari batu. Boleh berbalik.',
    guide(level = 1) {
      if (arrived()) return {text: 'Kapal sudah berlabuh!'}
      const goal = found === total ? 'mercusuar' : ordered ? 'bintang ' + (found + 1) : 'satu bintang'
      if (level === 1) return {text: 'Cari ' + goal + '. Bisakah kapal ke sana tanpa melewati batu?'}
      const next = route().first
      if (level === 2) return {text: visited.has(next)
        ? 'Coba kembali lewat jejak kapal. Air yang sama boleh dilewati lagi.'
        : 'Coba jalur baru ke ' + goal + '. Bergeraklah satu petak tanpa menyerong.'}
      const direction = row(next) !== row(ship) ? (next < ship ? 'atas' : 'bawah') : (next < ship ? 'kiri' : 'kanan')
      return {text: 'Gerakkan kapal satu petak ke ' + direction + '.', from: ids[ship], to: ids[next]}
    },
    view() {
      const items = cells.map((cell, i) => {
        const model = i === ship ? 'kapal' : cell === 'L' ? 'mercusuar' :
          cell === '#' ? 'batu' : Number(cell) ? 'bintang' : 'kosong'
        const label = ordered && Number(cell) ? cell : ''
        const title = model === 'kosong' ? 'Laut' : model + (label ? ' ' + label : '')
        return {
          id: ids[i], model, label, visited: visited.has(i),
          x: center(i % cols, cols, step), y: 3.5 + (row(i) - (rows - 1) / 2) * step,
          size: step * .82, name: title + ', baris ' + (row(i) + 1) + ', kolom ' + (i % cols + 1),
          state: i === ship ? 'selected' : cell === '#' ? 'muted' : undefined,
          disabled: i === ship || arrived()
        }
      })
      const ahead = route().steps
      const suffix = found === total && !arrived() ? ' · Ke mercusuar!' : ' · ' + ahead + ' lagi'
      return {items, voyage:{origin,trail:[...trail.values()],best,moves,ahead},
        status: 'Bintang ' + found + '/' + total + ' · ' + moves + ' langkah' + suffix}
    },
    tap(id) {
      const i = ids.indexOf(id)
      if (i < 0 || i === ship || arrived()) return invalid()
      if (!near(i)) return retry('Satu petak saja. Coba ke samping, atas, atau bawah.')
      if (cells[i] === '#') return retry('Ada batu di sana. Cari jalan lain, ya.')
      const segment = Math.min(ship,i) * cells.length + Math.max(ship,i)
      trail.set(segment, {from:ship, to:i, visits:(trail.get(segment)?.visits || 0) + 1})
      ship = i
      visited.add(i)
      moves++
      if (arrived()) {
        return moved(true, 'success', moves === best ? found + ' bintang dalam ' + moves + ' langkah. Pas!'
          : found + ' bintang · ' + moves + ' langkah. Coba ' + best + '?')
      }
      if (cells[i] === 'L') return moved(false, 'light', 'Kita singgah dulu. Masih ada ' + (total - found) + ' bintang di laut!')
      if (Number(cells[i]) && collect(remaining,i) === remaining)
        return moved(false, 'light', 'Bintang ' + cells[i] + ' tetap di sini. Ambil nomor ' + (found + 1) + ' dahulu.')
      remaining = collect(remaining,i)
      if (!Number(cells[i])) return {ok: true, done: false}
      cells[i] = '.'
      found++
      // Keep a short first voyage quiet. The chime and the destination in the score suffice.
      if (total === 1) return {ok: true, done: false, tone: 'success'}
      const goal = found === total ? 'Sekarang ke mercusuar!'
        : ordered ? 'Cari nomor ' + (found + 1) + '.' : 'Tinggal ' + (total - found) + ' lagi.'
      return moved(false, 'success', 'Dapat ' + found + ' bintang! ' + goal)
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
  // The boxes have no visible numbers. Name positions as the child sees them.
  const rows = layout.length === 2 ? ['atas', 'bawah'] : ['atas', 'tengah', 'bawah']
  const positions = layout.flatMap((cols, row) => Array.from({length: cols}, (_, col) => ({cols, row, col})))
  const boxes = positions.map(({cols,row,col}, i) => ({
    id: 'kotak' + i, size: step * .82,
    x: center(col, cols, step), y: 3.5 + (row - (layout.length - 1) / 2) * step
  }))
  function place(i) {
    const {cols, row, col} = positions[i]
    if (col === 0 || col === cols - 1) return (col === 0 ? 'kiri ' : 'kanan ') + rows[row]
    if (cols === 3) return rows[row] === 'tengah' ? 'tengah' : 'tengah ' + rows[row]
    return 'baris ' + rows[row] + ', kolom ' + (col + 1)
  }
  const matched = new Set(), seen = new Set()
  let first = -1, previous = -1
  const clue = i => describe(deck[i]) + ' di ' + place(i)
  return {
    prompt: 'Ketuk atau seret kotak. Ingat isinya lalu temukan dua benda yang sama!',
    hint: 'Ingat letak benda saat kotak terbuka. Buka lagi saat kamu melihat pasangannya.',
    guide(level = 1) {
      if (matched.size === deck.length) return {text: 'Semua pasangan sudah bertemu!'}
      if (level === 1) return {text: first < 0 ? 'Buka satu kotak dan ingat letak bendanya.'
        : 'Di mana lagi kamu melihat ' + describe(deck[first]) + '?'}
      // Start with a familiar object when possible.
      const i = first < 0 ? [...seen].find(j => !matched.has(j)) ?? deck.findIndex((_, j) => !matched.has(j))
        : deck.findIndex((item, j) => j !== first && item === deck[first])
      const row = rows[positions[i].row]
      if (level === 2) return {text: seen.has(i) ? 'Tadi ada ' + describe(deck[i]) + ' di baris ' + row + '. Ingat letaknya?'
        : 'Coba periksa kotak di baris ' + row + '.'}
      return {text: 'Buka kotak di ' + place(i) + ' untuk menemukan ' + describe(deck[i]) + '.', from: boxes[i].id}
    },
    view() {
      const items = boxes.map((box, i) => {
        const solved = matched.has(i)
        const open = solved || i === first
        const familiar = !open && seen.has(i)
        const stamp = familiar && (g < 2 || i === previous) ? deck[i] : undefined
        const note = stamp ? ', tanda ' + describe(stamp) : familiar ? ', pernah dibuka' : ''
        return {
          ...box, model: open ? deck[i] : 'hadiah', familiar, stamp,
          name: 'Kotak ' + (i + 1) + (open ? ', ' + describe(deck[i]) : ', tertutup' + note),
          disabled: open, state: solved ? 'success' : open ? 'selected' : undefined
        }
      })
      return {items, memory:true, status: matched.size / 2 + ' dari ' + pairs + ' pasangan · ' + seen.size + ' kotak dilihat'}
    },
    tap(id) {
      const i = boxes.findIndex(b => b.id === id)
      if (i < 0 || matched.has(i) || i === first) return invalid()
      seen.add(i)
      if (first < 0) {
        first = i
        return moved(false, 'light', 'Ada ' + clue(i) + '. Mana pasangannya?')
      }
      if (deck[i] !== deck[first]) {
        // Keep the second object open. Each comparison is a real, replayable
        // step, and an unopened box never discloses its contents.
        previous = first
        first = i
        return moved(false, 'light', 'Tadi ' + clue(previous) + '. Kini ' + describe(deck[first]) + '. Cari kembarannya!')
      }
      matched.add(first)
      matched.add(i)
      first = previous = -1
      return moved(matched.size === deck.length, 'success', 'Dua ' + describe(deck[i]) + ' jadi sepasang!')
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
  const trend = desc ? 'kecil' : 'besar'
  const misplaced = () => picked.findIndex((i, pos) => values[i] !== order[pos])
  const solved = () => picked.length === count && misplaced() < 0
  // Couplings only compare neighbours. A single trial cannot be
  // judged wrong when the rest of the train has not been built yet.
  function couplings() {
    return picked.slice(1).map((curr,i) => {
      const prev = picked[i]
      const up = values[prev] < values[curr]
      return {prev, curr, up, aligned:up !== desc}
    })
  }
  function compareHint(pos) {
    const a = order[pos], b = values[picked[pos]]
    if (a < 0 || b < 0) return 'Di garis bilangan, ' + badge(Math.min(a,b)) + ' ada di kiri ' + badge(Math.max(a,b)) + '. Mana yang lebih kecil?'
    if (!Number.isInteger(a) || !Number.isInteger(b)) {
      const align = value => value.toFixed(2).replace('.', ',')
      return 'Sejajarkan komanya. Bandingkan ' + align(a) + ' dan ' + align(b) + ' dari kiri.'
    }
    return 'Bandingkan ' + badge(a) + ' dan ' + badge(b) + '. Mana yang lebih ' + (desc ? 'besar?' : 'kecil?')
  }
  return {
    prompt: 'Seret ke rel atau ketuk gerbong, dari bilangan ' + direction + ' ke ' + (desc ? 'terkecil.' : 'terbesar.'),
    hint: g === 6 ? 'Semakin jauh ke kiri dari nol, semakin kecil bilangannya.' :
      values.some(v => !Number.isInteger(v)) ? 'Bandingkan angka satuannya, lalu persepuluhan dan perseratusannya.' :
      g === 0 ? 'Sebutkan angkanya sambil menghitung. Pilih yang ' + direction + ' dulu.' :
      'Bandingkan banyaknya digit. Kalau sama, bandingkan dari kiri.',
    guide(level = 1) {
      if (solved()) return {text: 'Semua gerbong sudah berurutan!'}
      const pos = misplaced()
      if (level === 1) return {text: 'Baca dari lokomotif. Apakah angkanya makin ' + trend + '?'}
      if (pos >= 0) {
        if (level === 2) return {text: compareHint(pos)}
        const wagon = wagons[picked[pos]]
        return {text: 'Ketuk gerbong ' + wagon.label + ' untuk melepasnya dari urutan ke-' + (pos + 1) + '.', from: wagon.id}
      }
      if (level === 2) return {text: 'Di antara gerbong yang tersisa, mana bilangan ' + direction + '?'}
      const wagon = wagons[values.indexOf(order[picked.length])]
      return {text: 'Pasang gerbong ' + wagon.label + ' di urutan ke-' + (picked.length + 1) + '.', from: wagon.id}
    },
    view() {
      const x = i => center(i, count + 1, step)
      const links = couplings(), done = solved()
      const items = [{
        id: 'mesin', model: 'kereta', x: x(0), y: 1.2, size: step * .92, name: 'Lokomotif', disabled: true
      }]
      wagons.forEach((wagon, i) => {
        const position = picked.indexOf(i)
        items.push(position < 0 ? {...wagon, attached: false} : {
          ...wagon, x: x(position + 1), y: 1.2, size: step * .86, disabled: done, attached: true,
          name: wagon.name + ', urutan ke-' + (position + 1) + (done ? '' : ', ketuk untuk melepas'),
          state: done ? 'success' : position === 0 ? undefined : links[position - 1].aligned ? 'success' : undefined
        })
      })
      const aligned = links.filter(link => link.aligned).length
      return {items, train:{links,desc}, status: links.length
        ? 'Makin ' + trend + ' · ' + aligned + '/' + (count - 1) + ' sambungan pas'
        : 'Gerbong ' + picked.length + '/' + count + ' · mulai dari yang ' + direction}
    },
    tap(id) {
      if (solved()) return invalid()
      // Use stable wagon IDs, independent of their current positions in the train.
      const swap = /^swap(\d)-(\d)$/.exec(id)
      if (swap) {
        const a = Number(swap[1]), b = Number(swap[2])
        const start = picked.indexOf(a), end = picked.indexOf(b)
        if (!wagons[a] || !wagons[b] || a === b || (start < 0 && end < 0)) return invalid()
        if (start >= 0) picked[start] = b
        if (end >= 0) picked[end] = a
      } else {
        const i = wagons.findIndex(wagon => wagon.id === id)
        if (i < 0) return invalid()
        const position = picked.indexOf(i)
        if (position < 0) picked.push(i)
        else {
          picked.splice(position, 1)
          return moved(false, 'light', 'Gerbong ' + wagons[i].label + ' dilepas. Coba susunan lain.')
        }
      }
      const size = picked.length
      const label = position => wagons[picked[position]].label
      if (size === 1) return moved(false, 'light', 'Mulai dari ' + label(0) + '. Coba sambung. Angkanya naik atau turun?')
      const breakAt = couplings().findIndex(link => !link.aligned)
      if (breakAt >= 0) {
        const turn = desc ? 'naik' : 'turun'
        return moved(false,'light', 'Dari ' + label(breakAt) + ' ke ' + label(breakAt + 1) + ' arahnya ' + turn + '. Coba tukar gerbong.')
      }
      const done = size === count
      return moved(done, 'success', label(done ? 0 : size - 2) + (done ? ' sampai ' : ' lalu ') +
        label(size - 1) + '. Makin ' + trend + '!')
    }
  }
}

// Each blank starts with a visible counterpart in a known period.
// Two rows form an editable pattern above a tray of reusable objects.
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
  const board = target.map((item, i) => holes.includes(i) ? null : item)
  const roles = target.map((_, i) => period.charCodeAt(i % period.length) - 65)
  const symbols = ['lingkaran','segitiga','persegi','bintang']
  const distinct = new Set(roles).size

  // A, B, etc. describe relationships, not particular pictures. Accept
  // every one-to-one assignment (at most 24), including a whole new motif.
  const designs = []
  function extend(models) {
    if (models.length === distinct) designs.push(roles.map(role => models[role]))
    else for (const model of objects.slice(0,options.length))
      if (!models.includes(model)) extend([...models,model])
  }
  extend([])
  function nearest() {
    let best, changes = Infinity
    for (const design of designs) {
      const cost = design.reduce((sum,model,i) => sum + Number(board[i] !== model), 0)
      if (cost < changes) {best = design; changes = cost}
    }
    return best
  }
  let selected
  function focus(design) {
    const blank = selected ?? board.findIndex(model => !model)
    return blank >= 0 ? blank : board.findIndex((model,i) => model !== design[i])
  }
  function example(i) {
    const j = roles.findIndex((role,k) => k !== i && role === roles[i] && board[k])
    if (j < 0) return 'Pilih satu benda untuk tanda ' + symbols[roles[i]] + '.'
    return 'Lihat tanda ' + symbols[roles[i]] + ' di tempat ' + (i + 1) + ' dan ' + (j + 1) + '. Apa isinya?'
  }
  function group(role) {
    const indices = roles.flatMap((r,i) => r === role ? [i] : [])
    const models = indices.map(i => board[i]).filter(Boolean)
    const conflict = new Set(models).size > 1 || board.some((model,i) => roles[i] !== role && model && models.includes(model))
    return {complete: !conflict && indices.length === models.length,conflict}
  }
  return {
    prompt: 'Tanda sama, benda sama. Seret untuk menukar atau ketuk untuk mengganti.',
    hint: 'Gunakan benda berbeda untuk tiap tanda. Boleh ganti semua benda di papan.',
    guide(level = 1) {
      const design = nearest(), i = focus(design)
      if (i < 0) return {text: 'Kelompok bendanya sudah berulang!'}
      if (level === 1) return {text: 'Lihat tandanya. Tanda yang sama perlu benda yang sama. Apa yang berulang?'}
      if (level === 2) return {text: example(i)}
      if (board[i]) return {text: 'Ketuk ' + describe(board[i]) + ' di tempat ' + (i + 1) + ' untuk melepasnya.', from: 'pola' + i}
      return {text: 'Coba isi tanda ' + symbols[roles[i]] + ' dengan ' + describe(design[i]) + '.',
        from: 'pilih' + options.indexOf(design[i]), to: 'pola' + i}
    },
    view() {
      const current = focus(nearest()), done = current < 0
      const groups = Array.from({length:distinct}, (_,i) => group(i))
      const items = board.map((model, i) => {
        const role = roles[i]
        return {
          id: 'pola' + i, x: center(i % cols, cols, cols === 4 ? 2.38 : 2.85),
          y: i < cols ? 1.18 : 3.35, size: 1.76, model: model ?? 'tanya', hole:true, disabled:!model || done, role,
          name: 'Tempat ' + (i + 1) + ', tanda ' + symbols[role] + ', ' + (model ? describe(model) : 'kosong') +
            (model && !done ? ', ketuk untuk mengganti' : ''),
          state: !model && i === current ? 'selected' : groups[role].complete ? 'success' : undefined
        }
      })
      options.forEach((model, i) => items.push({
        id: 'pilih' + i, model, name: 'Pilih ' + describe(model), disabled: done,
        x: center(i, options.length, options.length === 4 ? 2.38 : 2.85),
        y: 5.88, size: 2.05
      }))
      const count = groups.filter(group => group.complete).length
      return {items, pattern:{groups}, status:'Pola tiap ' + period.length + ' benda · ' + count + '/' + distinct + ' tanda cocok'}
    },
    tap(id) {
      const current = focus(nearest())
      if (current < 0) return invalid()
      const remove = board.findIndex((_,i) => id === 'pola' + i)
      if (remove >= 0) {
        if (!board[remove]) return invalid()
        board[remove] = null
        selected = remove
        return moved(false,'light','Coba isi tanda ' + symbols[roles[remove]] + ' dengan benda lain.')
      }
      const swap = /^tukar(\d)-(\d)$/.exec(id)
      if (swap) {
        const a = Number(swap[1]), b = Number(swap[2])
        if (!board[a] || b >= length || board[a] === board[b]) return invalid()
        ;[board[a], board[b]] = [board[b], board[a]]
        if (selected === b) selected = a
        if (focus(nearest()) < 0) return moved(true,'success','Pola buatanmu berulang!')
        return moved(false, 'light', board[a] ? 'Dua benda bertukar tempat. Apa yang berubah?' :
          'Bendanya pindah. Coba lengkapi tempat yang kosong.')
      }
      const drag = /^fill(\d)-(\d)$/.exec(id)
      const i = drag ? Number(drag[2]) : current
      const choice = drag ? Number(drag[1]) : options.findIndex((_, j) => id === 'pilih' + j)
      if (i >= length || !options[choice]) return invalid()
      if (board[i] === options[choice]) return retry('Benda ini sudah di sana. Coba pilihan lain.')
      board[i] = options[choice]
      if (i === selected) selected = undefined
      if (focus(nearest()) < 0) return moved(true,'success','Pola buatanmu berulang!')
      const shape = symbols[roles[i]]
      const other = roles.findIndex((role,j) => role !== roles[i] && board[j] === board[i])
      if (other >= 0) return moved(false,'light', 'Ada ' + describe(board[i]) + ' di tanda berbeda. Coba bedakan isinya.')
      const {complete,conflict} = group(roles[i])
      if (conflict) return moved(false,'light',example(i))
      if (complete) return moved(false,'success','Semua tanda ' + shape + ' berisi ' + describe(board[i]) + '!')
      return moved(false,'light','Tanda ' + shape + ' berisi ' + describe(board[i]) + '. Coba ulangi!')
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
