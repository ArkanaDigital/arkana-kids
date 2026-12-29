import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
const kit = existsSync(new URL('./aplikasi/kode.mjs',import.meta.url))
const dir = kit ? './aplikasi/' : '../web/'
const {cariLembar} = await import(dir+'kode.mjs')
const baca = path => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'))
const buku = baca(dir+'buku.json')
const kunci = baca(kit?'./server/kunci.json':'../server/kunci.json')
const lembar = new Set()
const halaman = new Set()
const soal = new Set()
assert.equal(buku.levels.length, 7)
for (const level of buku.levels) {
  assert.equal(level.chapters.length, 6)
  for (const bab of level.chapters) {
    assert.equal(bab.worksheets.length, 10)
    for (const [i, code] of bab.worksheets.entries()) {
      const pg = cariLembar(buku, code)
      assert.equal(pg.id, code)
      assert.equal(pg.grade, level.grade)
      assert.equal(pg.chapter, bab.number)
      assert.equal(pg.sheet, i + 1)
      assert.equal(pg.page, 11 + pg.grade*62 + 10*(pg.chapter-1) + i)
      assert.equal(pg.answer_page, 443 + pg.grade*6 + pg.chapter-1)
      assert.deepEqual(cariLembar(buku, ' '+code.toLowerCase()+' '), pg)
      assert.ok(buku.types[pg.kind])
      assert.equal(Object.keys(kunci[code]).length,pg.questions.length)
      lembar.add(code)
      halaman.add(pg.page)
      for (const q of pg.questions) {
        assert.ok(Object.hasOwn(kunci[code], q.id))
        assert.ok(!Object.hasOwn(q, 'answer'))
        assert.ok(!Object.hasOwn(q, 'solution'))
        const a=kunci[code][q.id]
        if (pg.kind==='match') assert.ok(pg.options.includes(a))
        if (pg.kind==='choice') assert.ok(['A','B','C'].includes(a))
        if (pg.kind==='trail') {
          for (const [step, checkpoint] of Object.entries(pg.checkpoints)) {
            assert.equal(a[Number(step)-1], checkpoint)
          }
        }
        soal.add(q.id)
      }
    }
  }
}
assert.equal(soal.size, 1838)
assert.equal(lembar.size, 420)
assert.equal(halaman.size, lembar.size)
assert.equal(Object.keys(kunci).length, lembar.size)
assert.equal(Object.keys(buku.worksheets).length, lembar.size)
for (const invalid of ['JA1-S1-01-00','JA1-S5-07-01','JA1-S7-02-03','JA2-TK-01-01','https://example.com','JA1-TK-01-11',null,{}]) {
  assert.equal(cariLembar(buku, invalid),null)
}
console.log(lembar.size, 'lembar dan', soal.size, 'butir atau rangkaian lolos uji.')
