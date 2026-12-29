import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {tracks, check, observe, suggest, compare} from '../web/misi.mjs'

const book = JSON.parse(readFileSync(new URL('../web/buku.json', import.meta.url), 'utf8'))
const expected = [
  [1, 2, 3, 3+1, 3+2],
  [3+2, 4+3, 7+3, 8+6, 12+3+4],
  [2*2, 2*3, 3*3, 4*3, 15],
  [2/2, 5*2/5, 8*3/8, 6-2, 12/3+2],
  [6/3, 8*3/4, 15*2/5, 12*4/6, 16*15/24],
  [2*2*2, 3*2*2, 18, 24, 4*3*2*2],
  [10*50/100, 12*25/100, 20*35/100, 16*62.5/100, 20*75/100]
]

test('Pulau Kubus covers seven grades and links 35 tasks to the printed book', () => {
  assert.equal(tracks.length, 7)
  const prompts = new Set()
  tracks.forEach(({title, chapter, missions}, grade) => {
    assert.equal(chapter, [1,2,4,5,4,5,4][grade])
    assert.equal(missions.length, 5)
    assert.deepEqual(missions.map(m => m.target), expected[grade], title)
    const ch = book.levels[grade].chapters[chapter - 1]
    for (const m of missions) {
      const sheet = book.worksheets[ch.worksheets[m.sheet - 1]]
      assert.deepEqual([sheet.grade, sheet.chapter, sheet.sheet], [grade, chapter, m.sheet])
      assert.ok(Number.isInteger(sheet.page))
      assert.equal(m.fullRows, grade === 2)
      assert.equal(m.max > 1, grade === 5)
      assert.ok(m.cols > 0 && m.cols <= 5 && m.rows > 0 && m.rows <= 4)
      assert.ok(m.max >= 1 && m.max <= 4 && m.max * m.cols * m.rows <= 48)
      assert.equal(m.initial.length, m.cols * m.rows)
      assert.ok(m.initial.every(h => Number.isInteger(h) && h >= 0 && h <= m.max))
      assert.ok(m.initial.reduce((n, h) => n + h, 0) < m.target)
      for (const text of [m.prompt, m.hint, m.explain]) assert.ok(text.trim())
      prompts.add(m.prompt)
    }
  })
  assert.equal(prompts.size, 35)
})

test('Each task accepts valid alternative layouts and rejects both a missing and a surplus cube', () => {
  for (const {missions} of tracks) {
    for (const m of missions) {
      const cells = m.cols * m.rows
      const solution = m.max > 1
        ? Array(cells).fill(m.target / cells)
        : Array.from({length: cells}, (_, i) => Number(i < m.target))
      assert.equal(check(m, m.initial).ok, false, m.prompt)
      for (const layout of [solution, solution.slice().reverse()]) {
        const correct = check(m, Object.freeze(layout))
        assert.deepEqual(correct, {ok: true, message: m.explain}, m.prompt)
        for (const delta of [-1, 1]) {
          const changed = layout.slice()
          const i = layout.findIndex(h => h + delta >= 0 && h + delta <= m.max)
          if (i === -1) continue
          changed[i] += delta
          const retry = check(m, changed)
          assert.equal(retry.ok, false, m.prompt)
          assert.ok(retry.message && retry.message !== correct.message)
        }
      }
    }
  }
})

test('Only multiplication and volume require a particular shape', () => {
  const group = tracks[2].missions[0]
  const fraction = tracks[3].missions[3]
  const mixed = [1, 0, 1, 1, 0, 1]
  assert.match(check(group, mixed).message, /baris.*sebagian/)
  assert.equal(check(group, mixed).ok, false)
  assert.equal(check(fraction, mixed).ok, true)
  const stack = tracks[5].missions[1]
  const uneven = [1, 3, 2, 2, 2, 2]
  assert.equal(check(stack, uneven).ok, false)
  assert.match(check(stack, uneven).message, /rata/)
  assert.match(check(stack, Array(6).fill(1)).message, /pendek/)
  assert.match(check(stack, Array(6).fill(3)).message, /tinggi/)
})

test('Malformed heights cannot complete an activity', () => {
  const m = tracks[0].missions[0]
  for (const heights of [null, {}, [], [1], [0, 0, 1, 0], [2, -1, 0], [.5, .5, 0],
    [NaN, 1, 0], ['1', 0, 0], [true, 0, 0], [1, , 0]]) {
    assert.equal(check(m, heights).ok, false)
  }
})

test('One-step hints adapt to every board without modifying it or forcing a fixed layout', () => {
  for (const [grade, {missions}] of tracks.entries()) {
    for (const m of missions) {
      const n = m.initial.length
      for (const pattern of [m.initial, Array(n).fill(m.max), Array(n).fill(0),
        Array.from({length:n}, (_,i) => i % (m.max + 1))]) {
        const heights = [...pattern]
        for (let k = 0; k <= n*m.max; k++) {
          const state = Object.freeze([...heights])
          const hint = suggest(m, state)
          assert.equal(!hint, check(m,state).ok, m.prompt)
          assert.ok(observe(m, state, grade).length > 0)
          if (!hint) break
          assert.ok(k < n*m.max, 'hint loop on ' + m.prompt)
          assert.ok(hint.clue && hint.move)
          const next = heights[hint.index] + (hint.remove ? -1 : 1)
          assert.ok(next >= 0 && next <= m.max)
          heights[hint.index] = next
        }
      }
    }
  }
  assert.match(observe(tracks[6].missions[1], [1,...Array(11).fill(0)], 6), /≈ 8,3%/)
  assert.match(observe(tracks[1].missions[0], [1,0,0,0,0,0], 1), /3 − 2 = 1/)
  assert.equal(suggest(tracks[2].missions[0], [0,0,1,1,1,0]).index,5)
})

test('Rulers compare quantities, equivalent fractions and physical group shapes', () => {
  for (const [grade, {missions}] of tracks.entries()) {
    for (const m of missions) {
      const size=m.initial.length
      const target=Array.from({length:size},(_,i)=>m.max>1 ? m.target/size : Number(i<m.target))
      for (const layout of [m.initial,target,[...target].reverse(),Array(size).fill(m.max)]) {
        const state=compare(m,Object.freeze(layout),grade)
        assert.equal(state.state==='equal',check(m,layout).ok,m.prompt)
        assert.equal(state.groups.reduce((a,b)=>a+b),state.total)
        assert.equal(state.scale,size*m.max)
        assert.equal((m.target*state.goalParts/state.scale)%1,0)
      }
    }
  }
  const third=compare(tracks[4].missions[0],[1,0,0,0,0,1],4)
  assert.deepEqual([third.goal,third.actual],['1/3','2/6'])
  assert.equal(compare(tracks[6].missions[3],Array(16).fill(0),6).goal,'62,5%')
  const layers=compare(tracks[5].missions[1],[1,3,2,2,2,2],5)
  assert.equal(layers.state,'shape')
  assert.deepEqual(layers.groups,[6,5,1])
  const rows=compare(tracks[2].missions[0],[1,0,1,1,0,1],2)
  assert.equal(rows.state,'shape')
  assert.deepEqual(rows.groups,[1,2,1])
})
