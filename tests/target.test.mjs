import assert from 'node:assert/strict'
import {test} from 'node:test'
import {target} from '../web/target.mjs'
import {ucap} from '../web/ucapan.mjs'

function all(game, fn) {
  for (let grade = 0; grade <= 6; grade++) {
    for (let n = 1; n <= 5; n++) fn(target(game, grade, n), grade, n)
  }
}

function finished(mission) {
  const view = mission.view()
  assert.ok(view.items.every(i => i.disabled))
  assert.equal(mission.tap(view.items[0].id).done, true)
  assert.deepEqual(mission.view(), view)
}

function wrong(mission, id) {
  const before = mission.view()
  const result = mission.tap(id)
  assert.equal(result.ok, false)
  assert.ok(result.message?.trim())
  assert.deepEqual(mission.view(), before)
}

test('140 different missions are deterministic, independent, named and within the board', () => {
  for (const game of ['pasar','angkasa','timbang','kastel']) {
    const layouts = new Set()
    all(game, (mission, grade, n) => {
      const view = mission.view()
      assert.ok(mission.prompt.length <= 90 && mission.hint.length > 0)
      assert.ok(view.status.length <= 50)
      assert.doesNotMatch(ucap(mission.prompt), /\d|undefined|NaN/)
      assert.equal(view.items.length, new Set(view.items.map(i => i.id)).size)
      const active = view.items.filter(item => !item.disabled)
      assert.ok(active.length >= 2 && active.length <= 4)
      for (const item of view.items) {
        assert.ok(item.x >= 1 && item.x <= 9 && item.y >= 1 && item.y <= (item.model === 'minus' ? 6.35 : 6))
        assert.ok(item.size > 0 && item.name && item.model)
        assert.ok((item.label?.length ?? 0) < 9)
        assert.ok(!('answer' in item || 'correct' in item))
      }
      layouts.add(JSON.stringify([mission.prompt, view.items.map(i => i.label)]))
      wrong(mission, 'invalid')
      const copy = target(game, grade, n)
      assert.deepEqual(copy.view(), view)
      mission.tap(active[0].id)
      assert.deepEqual(copy.view(), view)
    })
    assert.equal(layouts.size, 35)
  }
  for (const args of [['no',0,1], ['pasar',7,1], ['angkasa',0,6], ['timbang',5.5,1]])
    assert.throws(() => target(...args), RangeError)
})

// Pick a pack only when the rest can be made exactly. These are the paths
// accepted by previous versions, which must still work in saved games.
function packFits(left, sizes) {
  const possible = new Set([0])
  for (let i = 0; i <= left; i++) if (possible.has(i)) {
    for (const size of sizes) possible.add(i + size)
  }
  return possible.has(left)
}

test('Pasar still accepts small-first and large-first packing without leftovers', () => {
  for (const order of [1,-1]) all('pasar', mission => {
    let done = false
    for (let i = 0; !done && i < 30; i++) {
      const {items} = mission.view()
      const goals = items.filter(p => p.id.startsWith('order'))
      const choices = items.filter(p => p.id.startsWith('pick')).sort((a,b) => order * (Number(a.label)-Number(b.label)))
      assert.equal(new Set(goals.map(p => p.label.split('/')[1])).size, goals.length)
      for (const choice of choices) {
        const first = goals.find(p => p.model === choice.model)
        const [have, target] = first.label.split('/').map(Number)
        const sizes = choices.filter(p => p.model === choice.model).map(p => Number(p.label))
        if (!packFits(target - have - Number(choice.label), sizes)) continue
        const result = mission.tap(choice.id)
        assert.ok(result.ok)
        const after = mission.view().items.find(p => p.id === first.id)
        const [picked, want] = after.label.split('/').map(Number)
        assert.equal(picked, Number(first.label.split('/')[0]) + Number(choice.label))
        assert.ok(picked <= want)
        done = result.done
        break
      }
    }
    assert.ok(done, mission.prompt)
    finished(mission)
    for (const product of mission.view().items.filter(p => p.id.startsWith('order'))) {
      const [picked, want] = product.label.split('/')
      assert.equal(picked, want)
    }
  })
})

// Parse the public exercise text independently. Never evaluate user input.
function solve(text) {
  const group = text.match(/^\(([^()]+)\)(.*)$/)
  if (group) return solve(solve(group[1]) + group[2])
  for (const [symbol,calc] of [
    [' + ',(a,b) => a + b], [' − ',(a,b) => a - b], [' × ',(a,b) => a * b],
    [' ÷ ',(a,b) => a / b], ['% dari ',(a,b) => a * b / 100],
    [' dari ',(a,b) => a * b], ['/',(a,b) => a / b]
  ]) {
    const parts = text.split(symbol)
    if (parts.length === 2) return calc(...parts.map(solve))
  }
  return Number(text.replace(',', '.'))
}

test('Angkasa offers exactly one mathematically correct choice per hop and moves the rocket', () => {
  all('angkasa', (mission,g) => {
    const route = () => mission.view().items.filter(i => i.id.startsWith('stop'))
    const hops = route().length - 1
    assert.ok(hops >= 2 && hops <= 5)
    for (let hop = 0; hop < hops; hop++) {
      assert.equal(route()[hop].model, 'roket')
      const {status, items} = mission.view()
      const text = status.split(' · ')[1].split(' = ?')[0]
      assert.ok(mission.prompt.includes(text))
      assert.ok(mission.prompt.length <= 90 && status.length <= 50)
      assert.doesNotMatch(ucap(mission.prompt), /\d|undefined|NaN|[+÷×%]/)
      const answer = solve(text)
      const choices = items.filter(item => !item.disabled)
      assert.equal(choices.length, new Set(choices.map(p => p.label)).size)
      const matches = choices.filter(item => Math.abs(Number(item.label) - answer) < 1e-8)
      assert.equal(matches.length, 1, text)
      for (const choice of choices) {
        assert.ok(Number(choice.label) >= 0 && (g > 0 || Number(choice.label) <= 5))
        const chosen = Number(choice.label)
        if (choice === matches[0]) continue
        for (const attempt of [1,2]) {
          const result = mission.tap(choice.id)
          assert.ok(result.ok && !result.done)
          assert.equal(result.tone, chosen < answer ? 'light' : 'heavy')
          assert.match(result.message, chosen < answer ? /kurang/ : /lebih/)
          const view = mission.view()
          assert.deepEqual(view.flight, {chosen,answer:Math.round(answer)})
          assert.equal(view.items.find(p => p.state === 'selected').id, choice.id)
          assert.equal(route()[hop].model,'roket')
          assert.equal(mission.guide(3).from, matches[0].id)
          assert.match(mission.guide(2).text, chosen < answer ? /lebih besar/ : /lebih kecil/)
          if (attempt === 2) assert.ok(view.attempts >= 2)
        }
      }
      const result = mission.tap(matches[0].id)
      assert.ok(result.ok)
      assert.equal(result.done,hop === hops-1)
      assert.equal(result.tone,'success')
      assert.ok(!mission.view().flight)
    }
    assert.equal(route().at(-1).model, 'roket')
    finished(mission)
  })
})

test('Timbang accepts every valid subset in grams, allows excess and lets children undo selection', () => {
  all('timbang', (initial,g,n) => {
    const {balance,items} = initial.view()
    const goal = items[0].label.split(' ')
    assert.equal(Math.round(Number(goal[0].replace(',', '.')) * (goal[1] === 'kg' ? 1000 : 1)), balance.left)
    const weights = items.filter(i => !i.disabled)
    const mass = item => Number.parseInt(item.label, 10)
    let solutions = 0
    for (let mask = 1; mask < 2 ** weights.length; mask++) {
      const mission = target('timbang',g,n)
      const subset = weights.filter((_,i) => mask & (1 << i))
      let total = 0
      for (const item of subset) {
        const before = mission.view()
        total += mass(item)
        const result = mission.tap(item.id)
        assert.ok(result.ok)
        assert.equal(result.done, total === balance.left)
        assert.equal(result.tone, total === balance.left ? 'success' : total > balance.left ? 'heavy' : 'light')
        assert.equal(mission.view().balance.right, total)
        if (result.done) {
          finished(mission)
          if (item === subset.at(-1)) solutions++
          break
        }
        assert.ok(mission.tap(item.id).ok)
        assert.deepEqual(mission.view(), before)
        mission.tap(item.id)
      }
    }
    assert.ok(solutions > 0, initial.prompt)
  })
})

function towers(mission) {
  return mission.view().items.filter(i => i.model === 'menara')
}

function levels(items) {
  return items.map(i => Number(i.label.split('/')[0]))
}

test('Kastel can be built in either direction without overshooting a tower', () => {
  for (const reverse of [false,true]) all('kastel', (mission,g) => {
    const initial = towers(mission)
    const start = levels(initial)
    const goals = initial.map(i => Number(i.label.split('/')[1]))
    const step = Number(mission.prompt.match(/naik (\d+) lantai/)[1])
    // Solve the target heights independently of the hint engine.
    let moves
    for (let k = 0; k < 5 ** start.length; k++) {
      const counts = start.map((_,i) => 1 + Math.floor(k / 5**i) % 5)
      const correct = start.every((h,i) => h + step * counts[i] +
        (g >= 4 ? counts[i-1] || 0 : 0) + (g >= 6 ? counts[i+1] || 0 : 0) === goals[i])
      if (correct) {
        assert.equal(moves,undefined)
        moves = initial.flatMap((item,i) => Array(counts[i]).fill(item.id))
      }
    }
    assert.ok(moves?.length <= 20)
    if (reverse) moves.reverse()
    moves.forEach((id,j) => {
      const before = towers(mission)
      const result = mission.tap(id)
      assert.ok(result.ok)
      assert.equal(result.done,j === moves.length-1)
      const after = towers(mission)
      assert.ok(after.some((item,i) => item.height > before[i].height))
      after.forEach((item,i) => {
        const [current,goal] = item.label.split('/').map(Number)
        assert.ok(item.height >= before[i].height && item.height <= 1)
        assert.ok(current <= goal)
        assert.equal(item.state === 'success', current === goal)
      })
    })
    finished(mission)
  })
})

function guidedFinish(mission) {
  for (let i = 0; i < 80; i++) {
    const before = mission.view()
    const steps = [1,2,3].map(n => mission.guide(n))
    for (const step of steps) {
      assert.ok(step.text && step.text.length <= 80)
      assert.doesNotMatch(ucap(step.text), /\d|undefined|NaN/)
    }
    assert.equal(new Set(steps.map(s => s.text)).size, 3)
    assert.ok(!steps[0].from && !steps[1].from)
    const {from,to} = steps[2]
    assert.ok(before.items.some(p => p.id === from && !p.disabled), from)
    if (to) assert.ok(before.items.some(p => p.id === to))
    assert.deepEqual(mission.view(),before)
    const result = mission.tap(from)
    assert.ok(result.ok && result.message)
    assert.notDeepEqual(mission.view(),before)
    if (result.done) {
      assert.equal(result.tone,'success')
      assert.equal(mission.guide(3).from,undefined)
      return finished(mission)
    }
  }
  assert.fail('Hint loop in ' + mission.prompt)
}

test('All 140 missions can be finished via progressive guidance from a fresh start', () => {
  for (const game of ['pasar','angkasa','timbang','kastel']) all(game,guidedFinish)
})

test('Pasar lets children undo individual orders and explore impossible remainders', () => {
  let stranded = 0
  all('pasar', (mission,g) => {
    const before = mission.view()
    const orders = before.items.filter(p => p.id.startsWith('order'))
    const picks = before.items.filter(p => p.id.startsWith('pick'))
    const [a,b] = orders
    const pack = o => picks.find(p => p.model === o.model).id
    wrong(mission,a.id)
    mission.tap(pack(a))
    mission.tap(pack(b))
    const afterB = mission.view()
    if (g >= 3) {
      const extra = picks.find(p => p.model === a.model && p.id !== pack(a))
      assert.ok(mission.tap(extra.id).ok)
      assert.ok(mission.tap(a.id).ok)
      assert.deepEqual(mission.view(),afterB)
    }
    assert.ok(mission.tap(a.id).ok)
    assert.equal(mission.view().items[1].label,afterB.items[1].label)
    assert.ok(mission.tap(b.id).ok)
    assert.deepEqual(mission.view(),before)
    const size = Number(picks.find(p => p.id === pack(a)).label)
    const goal = Number(a.label.split('/')[1])
    for (let total = size; total <= goal + size; total += size) {
      const result = mission.tap(pack(a))
      assert.ok(result.ok && !result.done)
      if (total > goal) {
        assert.equal(result.tone,'heavy')
        assert.equal(mission.guide(3).from,a.id)
      } else if (result.tone === 'retry') {
        stranded++
        assert.equal(mission.guide(3).from,a.id)
      }
    }
    guidedFinish(mission)
  })
  assert.ok(stranded > 0)
})

test('Kastel reversible steps apply the same neighbour effect in both directions', () => {
  all('kastel', (mission,g) => {
    const initial = mission.view()
    const start = levels(towers(mission))
    const step = Number(mission.prompt.match(/naik (\d+) lantai/)[1])
    for (const [i,item] of towers(mission).entries()) {
      const down = initial.items.find(p => p.id === 'down'+i)
      assert.equal(down.model,'minus')
      assert.equal(down.x,item.x)
      wrong(mission,down.id)
      assert.ok(mission.tap(item.id).ok)
      levels(towers(mission)).forEach((v,j) => {
        const neighbour = (g >= 4 && j === i+1) || (g >= 6 && j === i-1)
        assert.equal(v - start[j],i === j ? step : Number(neighbour))
      })
      assert.ok(mission.tap(down.id).ok)
      assert.deepEqual(mission.view(),initial)
    }
    mission.tap('pick0')
    mission.tap('pick1')
    mission.tap('down0')
    const onlySecond = mission.view()
    mission.tap('down1')
    mission.tap('pick1')
    assert.deepEqual(mission.view(),onlySecond)
  })
})

test('Pasar and Kastel allow excess with safe bounds and cannot be won by tapping the first option repeatedly', () => {
  for (const game of ['pasar','kastel']) all(game, mission => {
    for (let i = 0; i < 40; i++) {
      const item = mission.view().items.find(p => !p.disabled)
      assert.equal(mission.tap(item.id).done,false)
    }
    const first = () => mission.view().items.find(p => p.id === 'pick0')
    for (let i = 0; !first().disabled && i < 40; i++) assert.equal(mission.tap('pick0').done,false)
    assert.ok(first().disabled)
    wrong(mission,'pick0')
    if (game === 'kastel') {
      const [current,goal] = first().label.split('/').map(Number)
      assert.ok(current > goal && first().height <= 1)
      assert.equal(mission.guide(3).from,'down0')
    }
    guidedFinish(mission)
  })
})

test('Timbang guides children back from every reachable off-balance subset', () => {
  all('timbang',(initial,g,n) => {
    const picks = initial.view().items.filter(p => p.id.startsWith('pick'))
    // Explore toggles in both directions. A winning prefix ends that path,
    // but the same subset may be reachable in a different order.
    const paths = new Map([[0,[]]])
    for (const [mask,history] of paths) {
      const mission = target('timbang',g,n)
      for (const id of history) assert.ok(mission.tap(id).ok)
      const {items,balance:{left,right}} = mission.view()
      if (right === left) continue
      if (right > left) assert.ok(items.some(p => p.state === 'selected' && p.id === mission.guide(3).from))
      picks.forEach((p,i) => {
        const next = mask ^ (1 << i)
        if (!paths.has(next)) paths.set(next,[...history,p.id])
      })
      guidedFinish(mission)
    }
  })
})
