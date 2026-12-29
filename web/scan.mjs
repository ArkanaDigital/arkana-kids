/**
 * Pemindai lokal. Hasil QR adalah teks, jangan navigasikan sebagai URL.
 * Pemanggil mencocokkan teks dengan kode buku melalui cariLembar.
 */
const sessions = new WeakMap()
const noReader = 'Pembaca QR belum tersedia. Muat ulang aplikasi atau ketik kode lembar.'
const noCode = 'Kode QR belum terbaca. Pilih foto yang lebih dekat, terang, dan memuat seluruh kode.'
const badPhoto = 'Foto tidak dapat dibuka. Coba pilih foto JPG atau PNG dari perangkat ini.'

function makeReader() {
  let native
  if (typeof globalThis.BarcodeDetector === 'function') {
    try {
      native = new globalThis.BarcodeDetector({ formats: ['qr_code'] })
    } catch {
      // Sebagian perangkat memiliki BarcodeDetector tanpa dukungan format QR.
    }
  }
  const fallback = globalThis.jsQR
  if (!native && typeof fallback !== 'function') throw new Error(noReader)

  const canvas = document.createElement('canvas')
  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (!context) throw new Error(noReader)
  let misses = 0
  return async function read(source, width, height, live = false) {
    const scale = Math.min(1, (live ? 1024 : 1920) / Math.max(width, height))
    const w = Math.max(1, Math.round(width * scale))
    const h = Math.max(1, Math.round(height * scale))
    if (canvas.width !== w) canvas.width = w
    if (canvas.height !== h) canvas.height = h
    context.drawImage(source, 0, 0, w, h)
    if (native) {
      try {
        const results = await native.detect(canvas)
        const code = results.find(r => r.rawValue && (!r.format || r.format === 'qr_code'))
        if (code) return code.rawValue
        // Coba pembaca cadangan sesekali, tanpa menyalin piksel tiap bingkai.
        if (live && ++misses % 4 !== 0) return null
      } catch {
        native = null
      }
    }
    if (typeof fallback !== 'function') {
      if (!native) throw new Error(noReader)
      return null
    }
    const pixels = context.getImageData(0, 0, w, h)
    return fallback(pixels.data, w, h, {
      inversionAttempts: live ? 'dontInvert' : 'attemptBoth',
    })?.data || null
  }
}

function cameraMessage(error) {
  switch (error?.name) {
    case 'NotAllowedError':
    case 'SecurityError':
      return 'Izinkan akses kamera di pengaturan situs, lalu coba lagi. Kamu juga bisa memilih foto.'
    case 'NotFoundError':
    case 'OverconstrainedError':
      return 'Kamera tidak ditemukan. Pilih foto QR atau ketik kode lembar.'
    case 'NotReadableError':
    case 'AbortError':
      return 'Kamera belum bisa dipakai. Tutup aplikasi lain yang memakai kamera, lalu coba lagi.'
    default:
      return 'Kamera tidak dapat dibuka. Coba lagi, pilih foto QR, atau ketik kode lembar.'
  }
}

function stopTracks(stream) {
  for (const track of stream.getTracks()) track.stop()
}

/** Mengembalikan fungsi berhenti segera, bahkan jika izin kamera masih ditunggu. */
export function startScanner(video, onRead, onStatus) {
  sessions.get(video)?.()
  let stream
  let timer
  let closed = false
  let read

  function cleanup() {
    if (closed) return
    closed = true
    clearTimeout(timer)
    sessions.delete(video)
    globalThis.document?.removeEventListener?.('visibilitychange', visibility)
    globalThis.removeEventListener?.('pagehide', cleanup)
    if (stream) {
      for (const track of stream.getTracks()) track.removeEventListener?.('ended', ended)
      stopTracks(stream)
      if (video.srcObject === stream) video.srcObject = null
      stream = null
    }
  }

  function fail(message) {
    if (closed) return
    cleanup()
    onStatus(message)
  }

  function ended() {
    fail('Kamera berhenti. Mulai pindai lagi atau pilih foto QR.')
  }

  function visibility() {
    if (document.hidden) ended()
  }

  async function tick() {
    if (closed) return
    let raw
    if (video.readyState >= 2 && video.videoWidth && video.videoHeight) {
      try {
        raw = await read(video, video.videoWidth, video.videoHeight, true)
      } catch (error) {
        fail(error?.message === noReader ? noReader :
          'Gambar kamera tidak terbaca. Coba lagi atau pilih foto QR.')
        return
      }
      if (closed) return
    }
    if (raw) {
      cleanup()
      onRead(raw)
    } else {
      timer = setTimeout(tick, 200)
    }
  }

  async function begin() {
    if (globalThis.isSecureContext === false) {
      fail('Kamera perlu HTTPS atau localhost. Pilih foto QR atau ketik kode lembar.')
      return
    }
    const devices = globalThis.navigator?.mediaDevices
    if (typeof devices?.getUserMedia !== 'function') {
      fail('Peramban ini tidak menyediakan kamera. Pilih foto QR atau ketik kode lembar.')
      return
    }
    try {
      read = makeReader()
    } catch {
      fail(noReader)
      return
    }
    onStatus('Izinkan kamera untuk memindai kode QR di buku.')
    if (closed) return
    try {
      const granted = await devices.getUserMedia({
        audio: false,
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 } },
      })
      if (closed) {
        stopTracks(granted)
        return
      }
      stream = granted
      for (const track of stream.getTracks()) track.addEventListener?.('ended', ended)
      document.addEventListener('visibilitychange', visibility)
      globalThis.addEventListener?.('pagehide', cleanup)
      if (document.hidden) return ended()
      video.playsInline = true
      video.muted = true
      video.srcObject = stream
      await video.play()
    } catch (error) {
      fail(cameraMessage(error))
      return
    }
    if (closed) return
    onStatus('Arahkan kamera ke satu kode QR. Pastikan seluruh kotak terlihat dan cukup terang.')
    void tick()
  }

  sessions.set(video, cleanup)
  void begin()
  return cleanup
}

// Blob URL hanya hidup selama penguraian foto dalam peramban.
async function openPhoto(file) {
  if (typeof globalThis.createImageBitmap === 'function') {
    try {
      return await globalThis.createImageBitmap(file)
    } catch {
      // Gunakan dekoder gambar peramban jika format belum didukung ImageBitmap.
    }
  }
  const url = URL.createObjectURL(file)
  try {
    const image = new Image()
    await new Promise((resolve, reject) => {
      image.onload = resolve
      image.onerror = reject
      image.src = url
    })
    return image
  } finally {
    URL.revokeObjectURL(url)
  }
}

/** Baca satu berkas pilihan pengguna. Tidak membuka tautan dan tidak mengunggah gambar. */
export async function readImage(file) {
  if (!(file instanceof Blob) || !file.size ||
      (file.type && !file.type.startsWith('image/')) || file.type === 'image/svg+xml') {
    throw new Error(badPhoto)
  }
  const read = makeReader()
  let image
  let raw
  try {
    image = await openPhoto(file)
    const width = image.naturalWidth || image.width
    const height = image.naturalHeight || image.height
    if (!width || !height) throw new Error(badPhoto)
    raw = await read(image, width, height)
  } catch (error) {
    throw new Error(error?.message === noReader ? noReader : badPhoto)
  } finally {
    image?.close?.()
  }
  if (!raw) throw new Error(noCode)
  return raw
}
