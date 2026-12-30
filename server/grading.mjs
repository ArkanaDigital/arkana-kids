// Grade against the worksheet's instructions. Never evaluate user expressions.
const record = x => x !== null && typeof x === 'object' && !Array.isArray(x)
const normalize = s => s.normalize('NFKC').trim().toLowerCase()
  .replace(/[−–]/g, '-').replace(/⁄/g, '/').replace(/\s+/g, ' ')
  .replace(/\s*([×/+:,%-])\s*/g, '$1')

function clock(s) {
  const m = /^(?:pukul |jam )?(\d{1,2})[.:]([0-5]\d)$/.exec(s)
  if (!m || Number(m[1]) > 23) return null
  return 60 * Number(m[1]) + Number(m[2])
}

// Indonesian periods group thousands, while a comma precedes decimals.
// Also accept a keyboard decimal point in unambiguous cases like 2.5 or 0.125.
function rational(s) {
  const fraction = /^(?:(\d+) )?(\d+)\/(\d+)$/.exec(s)
  if (fraction) {
    const [, whole, top, bottom] = fraction
    const den = BigInt(bottom)
    if (!den || (whole && BigInt(top) >= den)) return null
    return {n: BigInt(whole || '0') * den + BigInt(top), d: den, form: 'fraction'}
  }
  if (/^[1-9]\d{0,2}(?: \d{3})+(?:,\d+)?$/.test(s)) s = s.replaceAll(' ', '')
  if (/^[1-9]\d{0,2}(?:\.\d{3})+(?:,\d+)?$/.test(s)) s = s.replaceAll('.', '')
  const decimal = /^(\d+)(?:[.,](\d+))?$/.exec(s)
  if (!decimal) return null
  const [, whole, part = ''] = decimal
  return {n: BigInt(whole + part), d: 10n ** BigInt(part.length), form: 'decimal'}
}

const unitAliases = new Map([
  ['rp.', 'rp'], ['rupiah', 'rp'], ['persen', '%'],
  ['l', 'liter'], ['l/menit', 'liter/menit'], ['kilometer', 'km'], ['meter', 'm'],
  ['sentimeter', 'cm'], ['meter persegi', 'm2'], ['sentimeter persegi', 'cm2'],
  ['sentimeter kubik', 'cm3'], ['kilogram', 'kg'], ['gram', 'g'],
  ['km/j', 'km/jam'], ['km per jam', 'km/jam'],
  ['liter per menit', 'liter/menit'], ['l per menit', 'liter/menit'],
  ['keping emas','keping'], ['m persegi','m2'], ['cm persegi','cm2'], ['cm kubik','cm3']
])
const unitName = unit => unitAliases.get(unit) || unit

function measure(s) {
  const prefix = /^(?:rp\.?|idr)\s*/.exec(s)
  if (prefix) s = s.slice(prefix[0].length)
  const suffix = /(?:%|[a-z][a-z0-9 /.^]*)$/.exec(s)
  if (prefix && suffix) return null
  const unit = prefix ? 'rp' : unitName(suffix?.[0].replaceAll('^', '') ?? '')
  const value = rational(s.slice(0, suffix?.index).trim())
  return value && {...value, unit}
}

// Numeric keys can have a unit specified only in the prompt. Identical column
// headings (e.g. 'Sisa') need different units in different contexts.
const taskUnits = {
  'JA1-S1-02-05':'pensil', 'JA1-S1-03-04':'buku', 'JA1-S1-04-02':'ubin',
  'JA1-S2-03-05':'barang', 'JA1-S2-05-02':'kancing', 'JA1-S2-06-06':'cm',
  'JA1-S3-02-08':'lembar', 'JA1-S3-03-05':'kancing', 'JA1-S3-04-05':'menit',
  'JA1-S3-04-06':'rp', 'JA1-S3-04-09':'rp', 'JA1-S3-06-07':'g', 'JA1-S3-06-08':'cm',
  'JA1-S4-01-09':'m', 'JA1-S4-02-09':'barang', 'JA1-S4-03-08':'cara',
  'JA1-S4-05-04':'m2', 'JA1-S4-05-06':'m', 'JA1-S4-06-01':'pengunjung',
  'JA1-S4-06-04':'buku', 'JA1-S4-06-06':'paket',
  'JA1-S5-04-04':'m', 'JA1-S5-05-07':['cm2','cm'], 'JA1-S5-05-08':'cm3',
  'JA1-S5-06-09':'paket', 'JA1-S6-05-05':['jam','menit'], 'JA1-S6-05-08':'menit'
}
function implicitUnit(sheet, question, step) {
  const unit = taskUnits[sheet.id]
  if (unit) return Array.isArray(unit) ? unit[step] : unit
  if (sheet.kind === 'gold') return 'keping'
  if (sheet.kind === 'gap') return question.suffix.match(/^(cm|m|kg|g|menit)\b/i)?.[0]
  if (sheet.kind === 'story') {
    // A few early stories have bare numeric keys. The text names the counted item.
    return question.text.match(/\b\d+ (alas duduk|roti|gelas|biskuit|senter|lampu|kotak|baterai)\b/i)?.[1]
  }
  if (sheet.kind !== 'table') return
  const header = normalize(sheet.headers.at(-1))
  return header.match(/\(([^)]+)\)$/)?.[1] || ({
    'total cm':'cm', 'total koin':'koin', 'total petak':'petak', 'keliling':'cm',
    'kembalian':'rp', 'liter/menit':'liter/menit', 'total barang':'barang',
    'total balok':'balok', 'ubin biru':'ubin', 'belum kembali':'buku'
  })[header]
}

function scalar(answer, expected, sheet, question, step) {
  if (typeof answer !== 'string' || answer.length > 96) return false
  let input = normalize(answer)
  if (question.id === 'JA1-S1-06-10-03') input = input.replace(/ koin rp\.?\s*100$/, ' koin')
  const key = normalize(String(expected))
  if (!input) return false
  if (input === key) return true
  if (sheet.kind === 'choice' || sheet.kind === 'compare' || sheet.kind === 'sign') return false
  if (key === 'pita b') return input === 'b'
  if (/^\d{2}\.\d{2}$/.test(key)) return clock(input) === clock(key)

  if (sheet.kind === 'judge' && sheet.instruction.includes('hanya pembilang')) {
    return input === key.split('/')[0]
  }

  const wanted = measure(key)
  const got = measure(input)
  if (!wanted || !got) return false
  if (got.unit && got.unit !== (wanted.unit || implicitUnit(sheet, question, step))) return false
  if (sheet.kind === 'order' && wanted.unit === '%' && !got.unit) return false

  // Preserve a specified denominator, a selection, or an explicitly requested form.
  if (sheet.kind === 'match' && wanted.form === 'fraction') return false
  if (sheet.instruction.includes('Pakai jumlah semua petak sebagai penyebut')) return false
  if (sheet.instruction.includes('dalam bentuk desimal') && got.form !== 'decimal') return false
  if (question.text?.includes('dalam bentuk pecahan') && got.form !== 'fraction') return false
  if (wanted.form === 'fraction' &&
      /sederhana|faktor bersama terbesarnya/i.test(sheet.instruction + ' ' + sheet.hint)) {
    if (got.form !== 'fraction' || got.d !== wanted.d) return false
  }
  return got.n * wanted.d === wanted.n * got.d
}

function list(answer, expected, sheet, question) {
  return Array.isArray(answer) && answer.length === expected.length &&
    expected.every((value, i) => scalar(answer[i], value, sheet, question, i))
}

function grade(answer, expected, sheet, question) {
  if (sheet.kind === 'judge') {
    return record(answer) && answer.valid === expected.valid &&
      (expected.valid || scalar(answer.correct, expected.correct, sheet, question))
  }
  if (sheet.kind === 'fork') {
    return record(answer) && answer.selected === expected.selected &&
      list(answer.upper, expected.upper, sheet, question) &&
      list(answer.lower, expected.lower, sheet, question)
  }
  if (Array.isArray(expected)) return list(answer, expected, sheet, question)
  return scalar(answer, expected, sheet, question)
}

// Tell an empty or unfinished answer from a wrong one. Only the printed question and the
// child's own input decide this, never the key, so the extra detail cannot reveal an answer.
const written = x => typeof x === 'string' && x.length <= 96 && normalize(x) !== ''
const among = options => x => written(x) && options.some(v => normalize(String(v)) === normalize(x))
const each = (x, count, test = written) => Array.isArray(x) && x.length === count && x.every(test)

function filled(answer, sheet, q) {
  switch (sheet.kind) {
    case 'count': return among(q.options)(answer)
    case 'pick': return among([q.left, q.right])(answer)
    case 'compare': return among(['<', '=', '>'])(answer)
    case 'choice': return among(q.options.map((_, i) => 'ABC'[i]))(answer)
    case 'match': return among(sheet.options)(answer)
    case 'order': return each(answer, q.values.length, among(q.values)) &&
      new Set(answer.map(normalize)).size === answer.length
    case 'sign': return each(answer, q.options.length, (v, i) => among(q.options[i])(v))
    case 'pattern': return each(answer, q.slots)
    case 'gold': return each(answer, q.operations.length + 1)
    case 'chain': case 'bridge': return each(answer, q.operations.length)
    // The yellow posts of a trail fill themselves in. Only the other posts are the child's work.
    case 'trail': return each(answer, q.operations.length,
      (v, i) => Object.hasOwn(sheet.checkpoints ?? {}, i + 1) || written(v))
    case 'fork': return record(answer) && ['upper', 'lower'].includes(answer.selected) &&
      each(answer.upper, q.upper.length) && each(answer.lower, q.lower.length)
    case 'judge': return record(answer) &&
      (answer.valid === true || (answer.valid === false && written(answer.correct)))
    // Erasing every dot leaves a blank drawing that sends "0". Elsewhere zero is an answer.
    case 'draw': return written(answer) && normalize(answer) !== '0'
    default: return written(answer)
  }
}

export function checkWorksheet(worksheets, keys, payload) {
  if (!record(payload) || typeof payload.id !== 'string' || !record(payload.answers)) return 400
  const {id, answers} = payload
  if (!Object.hasOwn(worksheets, id)) return 404
  const sheet = worksheets[id]
  const key = keys[id]
  if (Object.keys(answers).some(qid => !Object.hasOwn(key, qid))) return 400
  const results = {}
  const empty = []
  const matched = sheet.kind === 'match' ? new Set() : null
  let correct = 0
  for (const q of sheet.questions) {
    // A numerically equivalent string is not necessarily a printed option.
    // Each option on the matching board can be connected only once.
    const answer = answers[q.id]
    let complete = filled(answer, sheet, q)
    if (matched && complete) {
      const value = normalize(answer)
      complete = !matched.has(value)
      matched.add(value)
    }
    const pass = complete && grade(answer, key[q.id], sheet, q)
    results[q.id] = pass
    if (pass) correct++
    if (!complete) empty.push(q.id)
  }
  const report = {results, correct, total: sheet.questions.length}
  // Opt in with detail:true. Everyone else keeps receiving exactly the original three fields.
  return payload.detail === true ? {...report, empty} : report
}
