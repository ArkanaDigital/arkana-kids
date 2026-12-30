// Kartu bersama untuk episode, Main bebas, jurnal dan jalur belajar.
import {aman} from './hud.mjs'
import {sumber} from './tanda-ayat.mjs'

export const rujukan=a=>`QS ${a.surah} ${a.nomorSurah}:${a.ayat}`
const buka=(href,judul)=>`<a href="${aman(href)}" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer"><u>${aman(judul)}</u></a>`
export const qari=buka('https://quran.com/reciters/174','Yasser Ad Dussary di Quran.com')

/** Seluruh ayat, satu paragraf per ayat. Nomor dan sumber tetap di luar teks Arab. */
export function ayatHtml(a){
  const awal=parseInt(a.ayat,10)
  return `<div class="pt-ayat"><p><b>${aman(rujukan(a))}</b></p>
    ${a.arab.map((teks,i)=>`<p lang="ar" dir="rtl">${aman(teks)}</p>${a.arab.length>1?`<small>Ayat ${awal+i}</small>`:''}`).join('')}
    <small>${buka(sumber.url+'#'+a.nomorSurah+':'+awal,sumber.nama)}</small></div>`
}
export const asmaHtml=a=>a?`<p class="pt-asma">Pelajari ${aman(a.latin)} bersama guru · ${buka(sumber.url+'#'+a.rujukan,'QS '+a.rujukan)}</p>`:''
const model={
  E16:'Kristal kecil yang berkelompok menandai letak rumpun rumput di tepi rel.',
  E33:'Batu dan kristal hijau di tepi kolam menandai tempat tumbuhnya lumut dan rumput.'
}
export const amatiHtml=(id,t)=>`<p>${aman(t.amati)}</p>${model[id]?`<small>${model[id]}</small>`:''}`
export const renunganHtml=t=>`<p>${aman(t.renungan)}</p>${t.tanya?`<p><b>${aman(t.tanya)}</b></p>`:''}`
// Terjemahan lama ditarik. Jangan kirim nas ke pembaca perangkat.
export const ucapanTanda=t=>[t.judul+'. '+t.amati,[t.renungan,t.tanya].filter(Boolean).join(' ')]
