// Potongan rekaman setelah pencarian kalimat utuh. Angka memakai klip
// tokoh yang sama, termasuk untuk pertanyaan dan penolakan Kila.
const tanda={'+':'tambah','−':'kurang','×':'kali','÷':'dibagi','=':'sama dengan','(':'buka kurung',')':'tutup kurung','<':'lebih kecil dari','>':'lebih besar dari','%':'persen','/':'per','–':'sampai','-':'kurang'}
const skala=[[1e9,'miliar'],[1e6,'juta'],[1000,'ribu']]
export function frasa(peran,teks,tersedia){
  const hasil=[]
  function angka(n){
    if(n>=100&&tersedia?.(String(n))){hasil.push(String(n));return}
    for(const [nilai,nama] of skala)if(n>=nilai){
      if(nilai===1000&&n<2000)hasil.push('1000')
      else{angka(Math.floor(n/nilai));hasil.push(nama)}
      n%=nilai
      if(!n)return
    }
    if(n>=100){hasil.push(String(n-n%100));n%=100;if(!n)return}
    if(peran==='kila'&&n>=20){hasil.push(String(n-n%10));n%=10;if(!n)return}
    hasil.push(String(n))
  }
  // Tanda tanya dalam persamaan adalah bilangan yang dicari, bukan akhir kalimat.
  const utuh=teks.trim().replace(/\s+/g,' ').replace(/\?(?=\s*[=+×−÷])/g,'berapa')
    .replace(/harus \.\.\.$/,'harus bagaimana?').replace(/(?: ialah)? \.\.\.$/,' berapa?')
  const daftar=utuh.split(/(?<=[.!?]) /)
  for(let i=0;i<daftar.length;i++){
    const kalimat=daftar[i]
    if(!kalimat)continue
    // Sejumlah pesan di pintu episode direkam sebagai dua kalimat utuh.
    const dua=daftar[i+1]&&kalimat+' '+daftar[i+1]
    if(dua&&tersedia?.(dua)){hasil.push(dua);i++;continue}
    if(!/\d/.test(kalimat)||tersedia?.(kalimat)){hasil.push(kalimat);continue}
    for(let kata of kalimat.split(/(ke-\d+|[23]D\b|(?:pukul )?(?:[01]?\d|2[0-3])[.:][0-5]\d\b|Rp\s*\d+(?:\.\d{3})*(?:,\d+)?|\d+\/\d+|\d+(?:\.\d{3})*(?:,\d+)?|[+−×÷=()<>%/])/gi)){
      kata=kata.replace(/^[.,!?;:·\s]+|[.,!?;:·\s]+$/g,'')
      if(!kata)continue
      const jam=kata.match(/^(?:pukul )?(\d+)[.:](\d{2})$/i)
      if(jam){
        hasil.push('pukul',String(+jam[1]))
        if(+jam[2])hasil.push('lewat',String(+jam[2]),'menit')
        else hasil.push('tepat')
        continue
      }
      const n=kata.match(/^(Rp\s*)?(\d+(?:\.\d{3})*)(?:,(\d+))?$/)
      if(n){
        if(n[3]&&tersedia?.(kata)){hasil.push(kata);continue}
        const bulat=Number(n[2].replaceAll('.',''))
        if(!Number.isSafeInteger(bulat))return []
        angka(bulat)
        if(n[3])hasil.push('koma',...n[3])
        if(n[1])hasil.push('rupiah')
      }else hasil.push(Object.hasOwn(tanda,kata)?tanda[kata]:kata)
    }
  }
  return hasil
}
