import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { tracks } from '../web/misi.mjs'
import { ucap } from '../web/ucapan.mjs'

test('spoken arithmetic preserves the question and order of operations', () => {
  assert.equal(ucap('(? + 6) × 4 = 60.'), 'buka kurung berapa tambah enam tutup kurung kali empat sama dengan enam puluh.')
  assert.equal(ucap('18 ÷ 3 − 2'), 'delapan belas dibagi tiga kurang dua')
  assert.equal(ucap('Pilih tanda <, >, atau =.'), 'Pilih tanda lebih kecil dari, lebih besar dari, atau sama dengan.')
  assert.equal(ucap('Baris ke-5. Bab 4–6. Masing-masing.'), 'Baris kelima. Bab empat sampai enam. Masing-masing.')
})

test('Indonesian numbers, decimals, units, money and clocks are unambiguous', () => {
  assert.equal(ucap('Rp5.000 − Rp3.500'), 'lima ribu rupiah kurang tiga ribu lima ratus rupiah')
  assert.equal(ucap('1.000 cm³. 1 m².'), 'seribu sentimeter kubik. satu meter persegi.')
  assert.equal(ucap('12,5% = 0,125 = 1/8'), 'dua belas koma lima persen sama dengan nol koma satu dua lima sama dengan seperdelapan')
  assert.equal(ucap('0,60 dan 0,08'), 'nol koma enam nol dan nol koma nol delapan')
  assert.equal(ucap('2/6 = 1/3'), 'dua per enam sama dengan sepertiga')
  assert.equal(ucap('Mulai pukul 07.50. Tiba 08.00.'), 'Mulai pukul tujuh lewat lima puluh menit. Tiba pukul delapan tepat.')
  assert.equal(ucap('50 km/jam.'), 'lima puluh kilometer per jam.')
})

test('all workbook prompts and cube missions have readable speech text', () => {
  const book = JSON.parse(readFileSync(new URL('../web/buku.json', import.meta.url)))
  const prompts = [
    ...book.levels.flatMap(level => level.chapters.map(ch => ch.goal)),
    ...Object.values(book.worksheets).flatMap(s => [s.title, s.hint, s.instruction,
      ...s.questions.flatMap(q => [q.text, q.expression].filter(Boolean))]),
    ...tracks.flatMap(track => track.missions.flatMap(m => [m.prompt, m.hint, m.explain]))
  ]
  for (const text of prompts) {
    const spoken = ucap(text)
    assert.ok(spoken, text)
    assert.doesNotMatch(spoken, /[\d+−×÷/=<>²³%()]|undefined|NaN|\b(?:Rp|cm|km|kg|ml|m|g)\b/, text)
  }
})
