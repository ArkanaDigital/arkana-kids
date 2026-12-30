// Kartu bersama untuk episode, Main bebas, jurnal dan jalur belajar.
import {aman} from './hud.mjs'
import {sumber,ayat,ayatAsma} from './tanda-ayat.mjs'
import {rekaman} from './tilawah.mjs'

export const rujukan=a=>`QS ${a.surah} ${a.nomorSurah}:${a.ayat}`
const buka=(href,judul)=>`<a href="${aman(href)}" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer"><u>${aman(judul)}</u></a>`
export const qari=buka('https://quran.com/reciters/174','Yasser Ad Dussary di Quran.com')
const mp3=buka('https://mp3quran.org/eng/yasser','MP3Quran')
export const catatanSafar='Ayat 13–14 memuat bagian yang dibaca saat naik kendaraan. Doa safar berlanjut sesudahnya. Lihat '+buka('https://sunnah.com/muslim:1342','Sahih Muslim 1342')+'.'

/** Seluruh ayat, satu paragraf per ayat. Nomor dan sumber tetap di luar teks Arab. */
export function ayatHtml(a){
  const r=rekaman(a)
  const rentang=r&&String(r.awal)+(r.akhir===r.awal?'':'–'+r.akhir)
  const lengkap=r&&rentang!==a.ayat?ayat(a.surah,a.nomorSurah,rentang):a
  const awal=parseInt(lengkap.ayat,10)
  return `<div class="pt-ayat"><p><b>${aman(rujukan(a))}</b></p>
    ${lengkap!==a?`<small>Bacaan bersama ayat ${rentang} agar tidak terputus.</small>`:''}
    ${r?`<button type="button" data-tilawah="${r.file}" aria-pressed="false"><span>▶ Dengarkan ayat ${rentang}</span><span>■ Hentikan</span></button>
      <small>Yasser Al-Dosari · ${mp3}</small>`:''}
    ${lengkap.arab.map((teks,i)=>`<p lang="ar" dir="rtl">${aman(teks)}</p>${lengkap.arab.length>1?`<small>Ayat ${awal+i}</small>`:''}`).join('')}
    <small>${buka(sumber.url+'#'+a.nomorSurah+':'+parseInt(a.ayat,10),sumber.nama)}</small>
    ${a.nomorSurah===43&&a.ayat==='13–14'?'<small>'+catatanSafar+'</small>':''}</div>`
}
export function asmaHtml(a,utama){
  if(!a)return ''
  const nas=ayatAsma(a)
  const sama=utama&&rekaman(utama)===rekaman(nas)
  const judul='Pelajari '+aman(a.latin)+' bersama guru · QS '+a.rujukan
  return sama?`<p class="pt-asma">${judul}</p>`:`<details class="pt-asma"><summary>${judul}</summary>${ayatHtml(nas)}</details>`
}
const model={
  E16:'Kristal kecil yang berkelompok menandai letak rumpun rumput di tepi rel.',
  E33:'Batu dan kristal hijau di tepi kolam menandai tempat tumbuhnya lumut dan rumput.'
}
export const amatiHtml=(id,t)=>`<p>${aman(t.amati)}</p>${model[id]?`<small>${model[id]}</small>`:''}`
export const renunganHtml=t=>`<p>${aman(t.renungan)}</p>${t.tanya?`<p><b>${aman(t.tanya)}</b></p>`:''}`
// Terjemahan lama ditarik. Jangan kirim nas ke pembaca perangkat.
export const ucapanTanda=t=>[t.judul+'. '+t.amati,[t.renungan,t.tanya].filter(Boolean).join(' ')]
