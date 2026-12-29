// Potret kecil tiap pembicara, dipakai kartu cerita dan peta. Dalam mode polos wajahnya hilang dan
// yang tersisa benda biasa: lentera menyala, kompas dan kapal kertas.
const gambar={
  kila:['<path d="M12 2.2a1.8 1.8 0 0 1 1.8 1.8L18 8H6l4.2-4A1.8 1.8 0 0 1 12 2.2Z" fill="#b8683f"/><path d="M7 8.6h10c1.6 2.7 1.6 6 0 9H7c-1.6-3-1.6-6.3 0-9Z" fill="#ffc463"/><path d="M7.4 18.2h9.2l.8 2.4H6.6Z" fill="#b8683f"/>',
    '<circle cx="9.8" cy="12.4" r="1.2" fill="#2a1a12"/><circle cx="14.2" cy="12.4" r="1.2" fill="#2a1a12"/><path d="M10.3 15q1.7 1.5 3.4 0" fill="none" stroke="#2a1a12" stroke-width="1" stroke-linecap="round"/>',
    '<path d="M12 9.8c2.2 2.6 2.9 3.6 2.9 4.7a2.9 2.9 0 0 1-5.8 0c0-1.1.7-2.1 2.9-4.7Z" fill="#fff6d6"/>'],
  tera:['<circle cx="12" cy="12.8" r="8.6" fill="#d9a441"/><circle cx="12" cy="12.8" r="7" fill="#fff4da"/><path d="M12 2v2.6" stroke="#2f74bd" stroke-width="2.4" stroke-linecap="round"/>',
    '<circle cx="9.6" cy="11.4" r="1.2" fill="#1d2a3c"/><circle cx="14.4" cy="11.4" r="1.2" fill="#1d2a3c"/><path d="m12 13.2 2.6 3.6L12 15.8l-2.6 1Z" fill="#e4513b"/>',
    '<path d="m12 7.6 2 5.2h-4Z" fill="#e4513b"/><path d="m12 18 2-5.2h-4Z" fill="#5d6b7c"/>'],
  lipat:['<path d="M2.5 14.5h19l-3.6 5.5H6.1Z" fill="#b9c8d6"/><path d="M12 3v10.5H5.5Z" fill="#fff4da"/><path d="M12 3v11" stroke="#8d5c34" stroke-width="1.6"/>',
    '<circle cx="16" cy="16.8" r="1" fill="#1d2a3c"/><circle cx="18.3" cy="16.3" r=".8" fill="#1d2a3c"/>',''],
  guru:['<path d="M12 6.2C9 4.2 6 4 3.5 5v13c2.5-1 5.5-.8 8.5 1.2 3-2 6-2.2 8.5-1.2V5C18 4 15 4.2 12 6.2Z" fill="#fff4da" stroke="#d9a441" stroke-width="1.4"/><path d="M12 6.2v13" stroke="#d9a441" stroke-width="1.4"/>','','']
}
export function potret(oleh,polos=false){
  const [badan,wajah,ganti]=gambar[oleh]||gambar.guru
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${badan}${polos?ganti:wajah}</svg>`
}
