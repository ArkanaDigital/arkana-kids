// Potongan kecil yang dipakai bersama oleh permainan bonus.
export const acak=(n,biji)=>{let s=biji*7919+13;const a=Array.from({length:n},(_,i)=>i);for(let i=n-1;i>0;i--){s=(s*48271)%2147483647;const j=s%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
/** Nomor sesi, supaya isi tiap permainan berganti saat dimainkan lagi. */
export function sesi(nama){
  let n=0
  try{const k='arkana.bonus.'+nama;n=(+localStorage.getItem(k)||0)%997;localStorage.setItem(k,n+1)}catch{}
  return n
}
export const titikJejak=(n,ya)=>`<div class="bn-jejak" aria-hidden="true">${Array.from({length:n},(_,i)=>`<i class="${i<ya?'ya':''}"></i>`).join('')}</div>`
export const aman=(atas=118,bawah=96)=>(l,t)=>t<430?{atas:62,bawah:Math.min(bawah,74)}:{atas,bawah}
