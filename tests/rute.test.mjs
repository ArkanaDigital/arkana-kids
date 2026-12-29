import {test} from 'node:test'
import assert from 'node:assert/strict'
import {puzzle} from '../web/rute.mjs'

function checkView({items, status}) {
  assert.ok(status.trim() && status.length <= 50)
  assert.equal(new Set(items.map(i => i.id)).size, items.length)
  for (const a of items) {
    assert.ok(a.x >= 1 && a.x <= 9 && a.y >= 1 && a.y <= 6 && a.size > 0)
    assert.ok(a.name && a.model && typeof a.id === 'string')
    assert.ok(!a.label || a.label.length <= 4)
    for (const b of items) {
      if (a === b) continue
      assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > (a.size + b.size) / 2, a.id + ' overlaps ' + b.id)
    }
  }
}

// Solve from the public view, with no access to private answers or map data.
function laut(p, tap) {
  const tiles = p.view().items
  const gap = Math.abs(tiles[1].x - tiles[0].x)
  const adjacent = (a,b) => Math.abs(Math.hypot(a.x - b.x, a.y - b.y) - gap) < 1e-6
  const boat = tiles.find(tile => tile.model === 'kapal')
  const visited = new Set([boat.id])
  assert.deepEqual(tiles.filter(t => t.visited).map(t => t.id), [boat.id])
  const far = tiles.find(tile => tile !== boat && !adjacent(boat, tile))
  assert.equal(tap(far.id).ok, false)
  let collected = 0
  while (true) {
    const {items} = p.view()
    const ship = items.find(t => t.model === 'kapal')
    const hasStars = items.some(t => t.model === 'bintang')
    const queue = [[ship]], seen = new Set([ship])
    let path
    for (const route of queue) {
      const last = route.at(-1)
      if (last.model === 'bintang' || last.model === 'mercusuar') {
        path = route.slice(1)
        break
      }
      for (const t of items) {
        if (seen.has(t) || !adjacent(last,t) || t.model === 'batu') continue
        if (hasStars && t.model === 'mercusuar') continue
        if (t.label && Number(t.label) !== collected + 1) continue
        seen.add(t)
        queue.push([...route, t])
      }
    }
    assert.ok(path, 'Every star and the finish must be reachable')
    for (const tile of path) {
      const result = tap(tile.id)
      visited.add(tile.id)
      assert.deepEqual(new Set(p.view().items.filter(t => t.visited).map(t => t.id)), visited)
      assert.equal(result.ok, true)
      assert.equal(result.done, tile.model === 'mercusuar')
      if (tile.model === 'bintang') {
        assert.equal(result.tone, 'success')
        if (result.message) assert.ok(result.message.includes((collected + 1) + ' bintang'))
      }
      if (result.done) {
        assert.equal(result.tone, 'success')
        assert.ok(result.message.includes(collected + ' bintang'))
        assert.ok(result.message.includes('langkah'))
      }
    }
    if (!hasStars) break
    assert.ok(++collected <= 4)
  }
  assert.equal(collected, tiles.filter(t => t.model === 'bintang').length)
}

function ingatan(p, tap, fresh) {
  const {items} = p.view(), pairs = new Map()
  for (const item of items) {
    assert.equal(item.model, 'hadiah')
    assert.match(item.name, /tertutup/)
    const peek = fresh()
    peek.tap(item.id)
    const {model} = peek.view().items.find(i => i.id === item.id)
    if (!pairs.has(model)) pairs.set(model, [])
    pairs.get(model).push(item.id)
  }
  const [a, b] = [...pairs.values()]
  tap(a[0])
  assert.equal(tap(a[0]).ok, false)
  const miss = tap(b[1], false)
  assert.equal(miss.ok, false)
  assert.equal(miss.message, p.guide().text)
  for (const id of [a[0], b[1]]) {
    const box = p.view().items.find(t => t.id === id)
    assert.ok(miss.message.includes(box.name.split(', ')[1]))
    assert.ok(miss.message.includes(box.y < 3.5 ? 'atas' : box.y > 3.5 ? 'bawah' : 'tengah'))
  }
  assert.equal(p.view().items.filter(i => i.state === 'danger').length, 2)
  assert.ok(p.view().items.every(i => i.disabled))
  p.settle()
  assert.deepEqual(p.view().items, items)
  let matched = 0
  for (const ids of pairs.values()) {
    assert.equal(ids.length, 2)
    const first = tap(ids[0])
    const name = p.view().items.find(t => t.id === ids[0]).name.split(', ')[1]
    assert.equal(first.ok, true)
    assert.equal(first.done, false)
    assert.equal(first.tone, 'light')
    assert.ok(first.message.includes(name))
    const pair = tap(ids[1])
    assert.equal(pair.ok, true)
    assert.equal(pair.done, ++matched === pairs.size)
    assert.equal(pair.tone, 'success')
    assert.ok(pair.message.includes(name) && pair.message.includes('sepasang'))
  }
}

function sortedWagons(p) {
  const numeric = w => Number(w.label.replace('−', '-').replace(',', '.'))
  const wagons = p.view().items.filter(w => !w.disabled).sort((a,b) => numeric(a) - numeric(b))
  if (p.prompt.includes('dari bilangan terbesar')) wagons.reverse()
  assert.equal(new Set(wagons.map(numeric)).size, wagons.length)
  return wagons
}

function kereta(p, tap) {
  const wagons = sortedWagons(p)
  for (const [i,wagon] of wagons.entries()) {
    const result = tap(wagon.id)
    assert.equal(result.ok, true)
    assert.equal(result.done, i === wagons.length - 1)
    assert.equal(result.tone, 'success')
    assert.ok(result.message.includes(wagon.label))
    if (i) {
      assert.ok(result.message.includes(wagons[result.done ? 0 : i - 1].label))
      assert.ok(result.message.toLowerCase().includes(p.prompt.includes('dari bilangan terbesar') ? 'makin kecil' : 'makin besar'))
    }
    const attached = p.view().items.find(t => t.id === wagon.id)
    assert.ok(attached.attached && attached.y < wagon.y)
    assert.equal(attached.disabled, i === wagons.length - 1)
  }
  const train = p.view().items.filter(w => w.model === 'gerbong').sort((a,b) => a.x - b.x)
  assert.deepEqual(train.map(w => w.label), wagons.map(w => w.label))
}

function pola(p, tap) {
  const {items, status} = p.view(), step = Number(status.match(/tiap (\d+)/)[1])
  const sequence = items.filter(t => t.disabled)
  const choices = items.filter(t => !t.disabled)
  const missing = sequence.filter(t => t.model === 'tanya')
  for (const [i,t] of missing.entries()) {
    const index = sequence.indexOf(t)
    const visible = sequence.filter((v,j) => v.model !== 'tanya' && j % step === index % step)
    const candidates = new Set(visible.map(v => v.model))
    assert.equal(candidates.size, 1, 'All blanks must have one visible counterpart')
    const valid = choices.filter(v => candidates.has(v.model))
    assert.equal(valid.length, 1)
    const result = tap(valid[0].id)
    assert.equal(result.ok, true)
    assert.equal(result.done, i === missing.length - 1)
    assert.equal(result.tone, 'success')
    assert.ok(result.message.includes(valid[0].name.slice('Pilih '.length)))
    assert.ok(result.message.includes(String(index + 1)))
    const counterpart = visible.find(v => Math.abs(sequence.indexOf(v) - index) === step)
    assert.ok(counterpart, 'The example must be visible exactly one period away')
    assert.ok(result.message.includes(String(sequence.indexOf(counterpart) + 1)))
    assert.equal(p.view().items[index].model, valid[0].model)
  }
}

test('The first voyage keeps the spoken instruction stable and shows the destination after the star', () => {
  const p = puzzle('laut',0,1), prompt = p.prompt
  const step = p.tap('laut1')
  assert.equal(step.tone, 'success')
  assert.equal(step.message, undefined)
  assert.equal(p.prompt, prompt)
  assert.match(p.view().status, /1\/1.*mercusuar/)
  assert.match(p.tap('laut3').message, /1 bintang dalam 2 langkah/)
})

test('Gerbong shows how to compare decimal places and locate negative numbers', () => {
  const decimal = puzzle('kereta', 5, 4), negative = puzzle('kereta', 6, 2)
  const choose = (p, label) => p.tap(p.view().items.find(t => t.label === label).id)
  assert.equal(choose(decimal, '1,1').tone, 'retry')
  assert.match(decimal.guide(2).text, /1,01 dan 1,10/)
  assert.equal(choose(negative, '−7').tone, 'retry')
  assert.match(negative.guide(2).text, /−8 ada di kiri −7/)
})

test('Gerbong can be detached, replaced and swapped even after a full out-of-order train', () => {
  for (let g = 0; g <= 6; g++) for (let n = 1; n <= 5; n++) {
    const p = puzzle('kereta', g, n), initial = p.view(), history = []
    const tap = id => {
      const result = p.tap(id)
      assert.ok(result.ok, id)
      history.push(id)
      checkView(p.view())
      return result
    }
    const swap = (a,b) => 'swap' + a.slice(7) + '-' + b.slice(7)
    const [a,b,...rest] = sortedWagons(p).map(w => w.id)
    assert.equal(p.tap(swap(a,b)).ok, false)
    const experiment = tap(b)
    assert.equal(experiment.tone, 'retry')
    for (const id of [a,b]) assert.ok(experiment.message.includes(initial.items.find(w => w.id === id).label))
    assert.equal(p.view().items.find(w => w.id === b).state, 'danger')
    const detached = tap(b)
    assert.equal(detached.done, false)
    assert.equal(detached.tone, 'light')
    assert.match(detached.message, /dilepas/)
    assert.deepEqual(p.view(), initial)
    tap(a)
    assert.equal(tap(swap(b,a)).tone, 'retry')
    for (const id of [a,...rest]) assert.equal(tap(id).done, false)
    assert.ok(p.view().items.filter(w => w.attached).every(w => !w.disabled))
    assert.equal(tap(swap(a,b)).done, true)
    assert.equal(p.tap(swap(a,b)).ok, false)
    const replay = puzzle('kereta', g, n)
    for (const id of history) replay.tap(id)
    assert.deepEqual(replay.view(), p.view())
  }
})

test('Pola accepts experiments in any hole, supports removal and replacement and locks only on success', () => {
  for (let g = 0; g <= 6; g++) for (let n = 1; n <= 5; n++) {
    const p = puzzle('pola', g, n), initial = p.view()
    const holes = initial.items.filter(t => t.hole).reverse()
    const fixed = initial.items.find(t => !t.hole && t.disabled)
    assert.equal(p.tap('fill0-' + fixed.id.slice(4)).ok, false)
    const answer = puzzle('pola', g, n)
    pola(answer, id => answer.tap(id))
    const choices = initial.items.filter(t => !t.disabled)
    const solution = [], history = []
    for (const hole of holes) {
      const i = Number(hole.id.slice(4))
      const expected = answer.view().items[i].model
      const wrong = choices.findIndex(t => t.model !== expected)
      const place = 'fill' + wrong + '-' + i
      history.push(place, hole.id, place)
      const experiment = p.tap(place)
      assert.ok(experiment.ok && !experiment.done && experiment.tone === 'retry')
      assert.ok(experiment.message.includes(String(i + 1)))
      assert.ok(experiment.message.includes(choices.find(t => t.model === expected).name.slice('Pilih '.length)))
      assert.equal(p.view().items[i].model, choices[wrong].model)
      assert.equal(p.tap(place).ok, false)
      assert.equal(p.tap(hole.id).ok, true)
      assert.equal(p.view().items[i].model, 'tanya')
      assert.equal(p.tap(place).ok, true)
      solution.push('fill' + choices.findIndex(t => t.model === expected) + '-' + i)
      checkView(p.view())
    }
    for (const [i,id] of solution.entries()) {
      const result = p.tap(id)
      assert.ok(result.ok)
      assert.equal(result.tone, 'success')
      if (!result.done) assert.match(result.message, /Cek juga tempat/)
      assert.equal(result.done, i === solution.length - 1)
    }
    assert.deepEqual(p.view(), answer.view())
    assert.equal(p.tap('fill0-' + holes[0].id.slice(4)).ok, false)
    const replay = puzzle('pola', g, n)
    for (const id of [...history,...solution]) assert.equal(replay.tap(id).ok, true)
    assert.deepEqual(replay.view(), p.view())
  }
})

test('Progressive hints are non-mutating and demonstrate legal moves to finish all 140 missions', () => {
  for (const game of ['laut','ingatan','kereta','pola']) {
    for (let g = 0; g <= 6; g++) for (let n = 1; n <= 5; n++) {
      const p = puzzle(game,g,n)
      if (game === 'kereta' || game === 'pola') {
        const choices = p.view().items.filter(t => !t.disabled)
        const wrong = choices.find(t => t.id !== p.guide(3).from)
        assert.equal(p.tap(wrong.id).tone, 'retry')
      }
      let done = false
      for (let turn = 0; turn < 40 && !done; turn++) {
        const before = p.view()
        const hints = [p.guide(), p.guide(2), p.guide(3)]
        assert.deepEqual(before, p.view())
        for (const {text} of hints) assert.ok(text.trim() && text.length <= 80, text)
        assert.equal(new Set(hints.map(h => h.text)).size, 3)
        const {from,to} = hints[2]
        assert.ok(before.items.some(t => t.id === from))
        if (to) assert.ok(before.items.some(t => t.id === to))
        const id = game === 'laut' ? to : from
        const result = p.tap(id)
        assert.equal(result.ok, true, id)
        done = result.done
        checkView(p.view())
      }
      assert.ok(done, game + ' ' + g + '/' + n)
      assert.ok(p.view().items.every(t => t.disabled))
      assert.equal(p.guide(3).from, undefined)
    }
  }
})

for (const [game, solve] of Object.entries({laut,ingatan,kereta,pola})) {
  test(game + ' has 35 playable, replayable missions with non-overlapping tiles', () => {
    for (let g = 0; g <= 6; g++) for (let n = 1; n <= 5; n++) {
      const fresh = () => puzzle(game, g, n)
      const p = fresh(), history = []
      const before = p.view()
      assert.ok(p.prompt.trim() && p.prompt.length <= 80 && p.hint.trim())
      assert.match(p.prompt, /seret/i)
      assert.match(p.prompt, /ketuk/i)
      checkView(before)
      assert.equal(p.tap('nonexistent').ok, false)
      assert.deepEqual(p.view(), before)
      solve(p, (id, settle = true) => {
        const result = p.tap(id)
        if (!result.ok) assert.ok(result.message)
        if (result.message) assert.ok(result.message.length <= (result.done ? 36 : 80), result.message)
        history.push({id, result})
        if (settle) p.settle?.()
        checkView(p.view())
        return result
      }, fresh)
      const final = p.view()
      assert.equal(history.filter(t => t.result.done).length, 1)
      assert.ok(final.items.every(t => t.disabled))
      for (const item of final.items) assert.equal(p.tap(item.id).ok, false)
      assert.deepEqual(final, p.view())
      const replay = fresh()
      assert.deepEqual(replay.view(), before)
      for (const {id, result} of history) {
        assert.deepEqual(replay.tap(id), result)
        replay.settle?.()
      }
      assert.deepEqual(replay.view(), final)
    }
  })
}
