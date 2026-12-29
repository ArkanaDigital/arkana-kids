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
      assert.equal(result.ok, true)
      assert.equal(result.done, tile.model === 'mercusuar')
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
  assert.equal(tap(b[1], false).ok, false)
  assert.equal(p.view().items.filter(i => i.state === 'danger').length, 2)
  assert.ok(p.view().items.every(i => i.disabled))
  p.settle()
  assert.deepEqual(p.view().items, items)
  let matched = 0
  for (const ids of pairs.values()) {
    assert.equal(ids.length, 2)
    assert.deepEqual(tap(ids[0]), {ok:true, done:false})
    assert.deepEqual(tap(ids[1]), {ok:true, done:++matched === pairs.size})
  }
}

function kereta(p, tap) {
  const numeric = w => Number(w.label.replace('−', '-').replace(',', '.'))
  const wagons = p.view().items.filter(w => !w.disabled).sort((a,b) => numeric(a) - numeric(b))
  if (p.prompt.includes('dari bilangan terbesar')) wagons.reverse()
  assert.equal(new Set(wagons.map(numeric)).size, wagons.length)
  assert.equal(tap(wagons.at(-1).id).ok, false)
  for (const [i,wagon] of wagons.entries()) {
    assert.deepEqual(tap(wagon.id), {ok:true, done:i === wagons.length - 1})
    assert.equal(tap(wagon.id).ok, false)
  }
  const train = p.view().items.filter(w => w.model === 'gerbong').sort((a,b) => a.x - b.x)
  assert.deepEqual(train.map(numeric), wagons.map(numeric))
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
    assert.equal(tap(choices.find(v => v !== valid[0]).id).ok, false)
    assert.deepEqual(tap(valid[0].id), {ok:true, done:i === missing.length - 1})
    assert.equal(p.view().items[index].model, valid[0].model)
  }
}

for (const [game, solve] of Object.entries({laut,ingatan,kereta,pola})) {
  test(game + ' has 35 playable, replayable missions with non-overlapping tiles', () => {
    for (let g = 0; g <= 6; g++) for (let n = 1; n <= 5; n++) {
      const fresh = () => puzzle(game, g, n)
      const p = fresh(), history = []
      const before = p.view()
      assert.ok(p.prompt.trim() && p.prompt.length <= 90 && p.hint.trim())
      checkView(before)
      assert.equal(p.tap('nonexistent').ok, false)
      assert.deepEqual(p.view(), before)
      solve(p, (id, settle = true) => {
        const result = p.tap(id)
        if (!result.ok) assert.ok(result.message)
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
