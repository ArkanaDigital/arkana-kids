import test from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { setImmediate as nextTurn } from 'node:timers/promises'
import { readImage, startScanner } from '../web/scan.mjs'
const jsQR = createRequire(import.meta.url)('../web/vendor/jsQR.js')

// Pola QR JA1-TK-01-01 dari buku. Setiap baris memuat 21 bit.
const qr = [
  2086271, 1066305, 1528925, 1531229, 1525341, 1071681, 2086271,
  7424, 718829, 1946024, 1532615, 1612022, 1396019, 7703, 2085172,
  1070243, 1526485, 1531447, 1526025, 1071313, 2082560,
]
function pixels(w, h) {
  const data = new Uint8ClampedArray(w * h * 4).fill(255)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const row = Math.floor(y * 29 / h) - 4
      const col = Math.floor(x * 29 / w) - 4
      if (col >= 0 && col < 21 && qr[row] & (1 << (20 - col))) {
        const i = 4 * (y * w + x)
        data.fill(0, i, i + 3)
      }
    }
  }
  return { data }
}

function pending() {
  let resolve
  const promise = new Promise(done => { resolve = done })
  return { resolve, promise }
}

function camera() {
  const track = new EventTarget()
  const stream = { getTracks: () => [track], stops: 0 }
  track.stop = () => stream.stops++
  return stream
}

function setup(t, overrides = {}) {
  const video = {
    videoWidth: 290, videoHeight: 290, readyState: 4,
    srcObject: null, play: async () => {},
  }
  const stream = camera()
  const sizes = []
  const document = Object.assign(new EventTarget(), {
    hidden: false,
    createElement: () => ({
      getContext: () => ({
        drawImage(img, x, y, w, h) { sizes.push([w, h]) },
        getImageData: (x, y, w, h) => pixels(w, h),
      }),
    }),
  })
  const globals = {
    document, isSecureContext: true, jsQR, BarcodeDetector: undefined,
    navigator: { mediaDevices: { getUserMedia: async () => stream } },
    ...overrides,
  }
  for (const [name, value] of Object.entries(globals)) {
    const before = Object.getOwnPropertyDescriptor(globalThis, name)
    Object.defineProperty(globalThis, name, { value, configurable: true })
    t.after(() => {
      if (before) Object.defineProperty(globalThis, name, before)
      else delete globalThis[name]
    })
  }
  const results = []
  const messages = []
  const start = () => {
    const stop = startScanner(video, value => results.push(value), text => messages.push(text))
    t.after(stop)
    return stop
  }
  return { video, stream, results, messages, sizes, start }
}

test('jsQR lokal membaca pola lembar pertama dan melepaskan kamera', async t => {
  const { start, video, results, stream } = setup(t)
  const stop = start()
  assert.equal(typeof stop, 'function')
  await nextTurn()
  assert.deepEqual(results, ['JA1-TK-01-01'])
  assert.equal(video.muted && video.playsInline, true)
  assert.equal(video.srcObject, null)
  stop()
  assert.equal(stream.stops, 1)
})

test('detektor asli diutamakan dan mengembalikan teks apa adanya', async t => {
  const raw = 'https://example.invalid/  '
  const { start, results } = setup(t, {
    BarcodeDetector: class { async detect() { return [{ rawValue: raw, format: 'qr_code' }] } },
    jsQR: undefined,
  })
  start()
  await nextTurn()
  assert.deepEqual(results, [raw])
})

test('membatalkan izin yang tertunda tidak mengganggu sesi pengganti', async t => {
  const first = pending()
  const old = camera()
  const { start, stream, results, video } = setup(t)
  let count = 0
  navigator.mediaDevices.getUserMedia = () => ++count === 1 ? first.promise : Promise.resolve(stream)
  video.readyState = 0
  const stopOld = start()
  const stopNew = start()
  stopOld()
  first.resolve(old)
  await nextTurn()
  assert.equal(old.stops, 1)
  assert.equal(stream.stops, 0)
  assert.equal(video.srcObject, stream)
  stopNew()
  assert.equal(stream.stops, 1)
  assert.deepEqual(results, [])
})

test('sesi yang ditutup tidak mengirim hasil deteksi yang terlambat', async t => {
  const detection = pending()
  const { start, results, stream } = setup(t, {
    BarcodeDetector: class { detect() { return detection.promise } },
  })
  start()
  await nextTurn()
  document.hidden = true
  document.dispatchEvent(new Event('visibilitychange'))
  detection.resolve([{ rawValue: 'JA1-S4-01-09' }])
  await nextTurn()
  assert.deepEqual(results, [])
  assert.equal(stream.stops, 1)
})

test('izin ditolak memberi petunjuk dan kamera bisa dimulai kembali', async t => {
  const { start, messages, stream, results } = setup(t)
  navigator.mediaDevices.getUserMedia = async () => { throw new DOMException('', 'NotAllowedError') }
  start()
  await nextTurn()
  assert.match(messages.at(-1), /pengaturan situs/)
  navigator.mediaDevices.getUserMedia = async () => stream
  start()
  await nextTurn()
  assert.deepEqual(results, ['JA1-TK-01-01'])
})

test('tidak ada API kamera tetap menawarkan foto dan kode teks', async t => {
  const { start, messages } = setup(t, { navigator: {} })
  start()
  await nextTurn()
  assert.match(messages.at(-1), /foto QR atau ketik kode/)
})

test('kesalahan pemutaran video menghentikan semua trek yang baru dibuka', async t => {
  const { start, video, stream, messages } = setup(t)
  video.play = async () => { throw new DOMException('', 'NotReadableError') }
  start()
  await nextTurn()
  assert.equal(stream.stops, 1)
  assert.equal(video.srcObject, null)
  assert.match(messages.at(-1), /coba lagi/)
})

test('HTTP tidak aman tidak pernah meminta akses kamera', async t => {
  const { start, messages } = setup(t, { isSecureContext: false })
  let requested = false
  navigator.mediaDevices.getUserMedia = () => { requested = true }
  start()
  await nextTurn()
  assert.equal(requested, false)
  assert.match(messages.at(-1), /HTTPS/)
})

const file = new Blob(['fixture'], { type: 'image/jpeg' })
test('foto dari perangkat diperkecil dan dibaca jsQR jika pemindai asli gagal', async t => {
  let closed = false
  const { sizes } = setup(t, {
    isSecureContext: false,
    BarcodeDetector: class { async detect() { throw new Error('unsupported') } },
    createImageBitmap: async () => ({ width: 6400, height: 3200, close() { closed = true } }),
    jsQR(data, w, h) { return { data: 'JA1-S3-05-07' } },
  })
  assert.equal(await readImage(file), 'JA1-S3-05-07')
  assert.deepEqual(sizes, [[1920, 960]])
  assert.equal(closed, true)
})

test('berkas tidak valid dan gambar tanpa QR dilaporkan dalam bahasa Indonesia', async t => {
  setup(t, {
    createImageBitmap: async () => ({ width: 800, height: 600 }),
    jsQR: () => null,
  })
  await assert.rejects(readImage(null), /Foto/)
  await assert.rejects(readImage('https://example.invalid'), /Foto/)
  await assert.rejects(readImage(new Blob(['x'], { type: 'image/svg+xml' })), /Foto/)
  await assert.rejects(readImage(file), /Kode QR belum terbaca/)
})
