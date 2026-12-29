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
        assert.ok(item.x >= 1 && item.x <= 9 && item.y >= 1 && item.y <= 6)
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

test('Pasar accepts small-first and large-first packing and never strands a partial order', () => {
  for (const order of [1,-1]) all('pasar', mission => {
    let done = false
    for (let i = 0; !done && i < 30; i++) {
      const {items} = mission.view()
      const goals = items.filter(p => p.id.startsWith('order'))
      const choices = items.filter(p => !p.disabled).sort((a,b) => order * (Number(a.label)-Number(b.label)))
      assert.equal(new Set(goals.map(p => p.label.split('/')[1])).size, goals.length)
      for (const choice of choices) {
        const before = mission.view()
        const result = mission.tap(choice.id)
        if (!result.ok) {
          assert.ok(result.message)
          assert.deepEqual(mission.view(), before)
          continue
        }
        const first = goals.find(p => p.model === choice.model)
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
        if (choice !== matches[0]) wrong(mission, choice.id)
      }
      assert.deepEqual(mission.tap(matches[0].id), {ok:true, done:hop === hops-1})
    }
    assert.equal(route().at(-1).model, 'roket')
    finished(mission)
  })
})

test('Timbang accepts every valid subset in grams, rejects excess and lets children undo selection', () => {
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
        if (total + mass(item) > balance.left) {
          wrong(mission, item.id)
          break
        }
        const before = mission.view()
        total += mass(item)
        const result = mission.tap(item.id)
        assert.deepEqual(result, {ok:true, done:total === balance.left})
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

test('Kastel can be built in either direction without overshooting a tower', () => {
  for (const reverse of [false,true]) all('kastel', mission => {
    let done = false
    for (let step = 0; !done && step < 20; step++) {
      const {items} = mission.view()
      const heights = items.map(i => i.height)
      const choices = items.filter(i => !i.disabled)
      if (reverse) choices.reverse()
      assert.ok(choices.some(item => {
        const result = mission.tap(item.id)
        if (!result.ok) {
          assert.ok(result.message)
          assert.deepEqual(mission.view().items, items)
          return false
        }
        done = result.done
        return true
      }))
      const after = mission.view().items
      assert.ok(after.some((item,i) => item.height > heights[i]))
      after.forEach((item,i) => {
        const [current,goal] = item.label.split('/').map(Number)
        assert.ok(item.height >= heights[i] && item.height <= 1)
        assert.ok(current <= goal)
        assert.equal(item.disabled, current === goal)
      })
    }
    assert.ok(done)
    finished(mission)
  })
})
