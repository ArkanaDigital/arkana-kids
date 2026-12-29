import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {narasiSoal} from '../web/narasi.mjs'
import {ucap} from '../web/ucapan.mjs'

const sheets = Object.values(JSON.parse(readFileSync(new URL('../web/buku.json', import.meta.url))).worksheets)
const page = n => sheets.find(sheet => sheet.page === n)
const speak = (n, index = 0) => ucap(narasiSoal(page(n), index))

test('Every question produces a spoken prompt, without IDs or unexpanded data', () => {
  assert.equal(new Set(sheets.map(s => s.kind)).size, 22)
  for (const sheet of sheets) {
    for (const [index, q] of sheet.questions.entries()) {
      const prompt = narasiSoal(sheet, index, sheet.instruction)
      assert.ok(prompt && prompt !== sheet.instruction, q.id)
      const spoken = ucap(prompt)
      assert.doesNotMatch(spoken, /JA1-|undefined|null|\[object|NaN|\d|[+×−÷=<>%/]|\.\.\./, q.id)
      if (sheet.kind === 'story') assert.ok(prompt.includes(q.text), q.id)
    }
  }
})

test('Visual prompts never recite a count or reveal the shaded fraction', () => {
  for (const sheet of sheets) {
    if (['count','draw','fill'].includes(sheet.kind) || sheet.layout === 'count_shaded') {
      for (const [index] of sheet.questions.entries()) {
        assert.doesNotMatch(narasiSoal(sheet, index), /\d/)
      }
    }
  }
  const dots = sheets.find(s => s.kind === 'dots')
  const prompt = change => narasiSoal({...dots, questions: [{start: 7, change}]}, 0)
  assert.match(prompt(2), /menambah 2 titik/)
  assert.match(prompt(-2), /Ketuk 2 titik/)
  assert.doesNotMatch(prompt(-2), /[579]/)
})

test('The current story, choice and task instructions stay together', () => {
  const story = page(34)
  const prompt = narasiSoal(story, 1, 'Ketuk Dengar soal.')
  assert.ok(prompt.includes(story.questions[1].text))
  assert.ok(!prompt.includes(story.questions[0].text))
  assert.doesNotMatch(prompt, /Ketuk Dengar soal/)
  assert.match(speak(193), /lima ribu rupiah.*dua ribu rupiah dan tiga ribu rupiah/)
  assert.match(speak(80), /terbesar.*dua, tujuh, lima, empat/)
  assert.match(speak(123, page(123).questions.findIndex(q => q.text.endsWith('...'))), /harus bagaimana\?/)
})

test('Math narration preserves operands, blanks, instructions and units', () => {
  assert.match(speak(345), /sepertiga tambah seperenam/)
  assert.match(speak(296), /setengah sama dengan tiga per enam.*pembilang/)
  assert.match(speak(244), /sepertiga tambah kotak per tiga sama dengan satu/)
  assert.match(speak(424), /pukul tujuh lewat lima belas menit tambah kotak menit sama dengan pukul delapan tepat/)
  assert.match(speak(366), /Panjang empat sentimeter.*Lebar dua sentimeter.*Tinggi dua sentimeter/)
  assert.match(speak(408), /satu banding dua.*dua puluh tujuh ubin/)
})

test('Matching has one board prompt; long paths start with just the first step', () => {
  const board = page(33)
  const instruction = 'Hubungkan hitungan di kiri ke hasilnya di kanan.'
  const prompt = narasiSoal(board, 0, instruction)
  assert.ok(prompt.startsWith(instruction))
  assert.equal(narasiSoal(board, 1, instruction), prompt)
  assert.doesNotMatch(prompt, /\d/)
  assert.match(speak(19), /satu, lalu tambah dua, lalu kurang satu/)
  assert.match(speak(20), /dua.*tambah satu/)
  assert.doesNotMatch(speak(20), /tambah dua/)
})

test('Tens and ones are described before the arrows, without supplying the answer',()=>{
  assert.match(speak(61),/satu kantong dan dua keping lepas.*sepuluh keping.*lingkaran awal.*tambah dua, lalu kurang satu/i)
  assert.match(speak(61,1),/dua kantong dan satu keping lepas.*tambah satu, lalu tambah dua/i)
  assert.match(speak(61,2),/tiga kantong tanpa keping lepas/i)
  assert.doesNotMatch(speak(61),/dua belas/)
  assert.doesNotMatch(speak(61,1),/dua puluh satu/)
})

test('The current question retains its unit, fraction role and pictogram key',()=>{
  assert.match(speak(124),/balok yang sama/)
  assert.match(speak(189),/ke sentimeter/)
  assert.match(speak(292,0),/Pembilang dari dua belas per delapan belas/)
  assert.match(speak(292,3),/Penyebut dari dua puluh per tiga puluh/)
  assert.match(speak(313),/tanda plus mewakili empat dus/)
})
