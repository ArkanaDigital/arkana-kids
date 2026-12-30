// Potongan HTML untuk satu tanda kebesaran Allah. Dipakai di episode, di Main bebas, dan di jurnal.
import {aman} from './hud.mjs'

export const rujukan=a=>a.nama||a.rujukan||`QS ${a.surah} ${a.nomorSurah}:${a.ayat}`
// Sebagian terjemahan sudah membawa petiknya sendiri.
const kutip=t=>/[“”]/.test(t)?t:`“${t}”`

/** Teks Arab, terjemahan, dan rujukannya selalu tampil bersama. */
export const ayatHtml=a=>`<div class="pt-ayat"><p lang="ar" dir="rtl">${aman(a.arab)}</p><p>${aman(kutip(a.arti))}</p><p><small>${aman(rujukan(a))}</small></p></div>`
export const asmaHtml=a=>a?`<p class="pt-asma"><b>${aman(a.latin)}</b>, ${aman(a.arti)}</p>`:''
export const renunganHtml=t=>`<p>${aman(t.renungan)}</p>${t.tanya?`<p><b>${aman(t.tanya)}</b></p>`:''}`
/** Tiga bagian rekaman yang sama untuk episode dan jurnal. Teks Arab tidak ikut dibacakan. */
export const ucapanTanda=t=>[t.judul+'. '+t.amati,[t.renungan,t.tanya].filter(Boolean).join(' '),t.ayat.arti]
