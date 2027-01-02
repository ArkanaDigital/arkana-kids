// Satu slot per kegiatan. Matematika tetap memakai JA1 dan penyimpanan E01–E42.
export const subjects=['ipa','tauhid','bahasa','ruang']
export const gradeName=g=>g?'Kelas '+g:'PAUD / TK'
export const finals={F4:'Penjaga Observatorium',F5:'Operasi Menara Air',F6:'Konvoi Teluk Pulang'}
export const labIds=g=>['FBKE','FKBE','BFKE','BKEF','FKEB','KFBE','FKBE'][g].split('').map(k=>'S'+g+'-'+k)
// A game, N kisah nabi, H kisah sahabat, I ibadah dan akidah. T adalah Bengkel Kila, dulu di Tauhid dan sekarang bagian dari IPA. L adalah IPA lanjutan. X dan Y adalah Lab Kila, percobaan bebas. R dibuka dari Matematika.
export const activityIds=(subject,g)=>subject==='tauhid'?['A'+g,'N'+g,'H'+g,'I'+g]:subject==='bahasa'?['B'+g+'-K','B'+g+'-D']:subject==='ruang'?['R'+g]:[...labIds(g),'X'+g,'Y'+g,'L'+g,...(g>=4?['F'+g]:[]),'T'+g]
export const ids=subjects.flatMap(s=>Array.from({length:7},(_,g)=>activityIds(s,g)).flat())
export const subjectOf=id=>({A:'tauhid',N:'tauhid',H:'tauhid',I:'tauhid',B:'bahasa',R:'ruang'})[id[0]]||'ipa'
export const mapOf=id=>'#/'+subjectOf(id)+'/'+id[1]
export const canPlay=(id,done)=>ids.includes(id)&&(!id.startsWith('F')||labIds(+id[1]).every(done))

// Asal titipan ditetapkan saat kegiatan dibuka. Menamatkan kelas lain ketika
// sedang meminjam tidak mengubah titipan di tengah perjalanan.
export function bekal(id,state,done){
  const g=+id[1]
  if(!g||!'SF'.includes(id[0])||id==='F4')return
  const nama=['','Laci catatan','Nomor dua baki','Rak penyangga','Undangan observatorium','Prisma pengukur','Peta jalur air'][g]
  const punya=typeof state.punya==='boolean'?state.punya:
    g>=5?done('F'+(g-1)):labIds(g-1).every(done)
  return {nama,punya}
}

export function codeId(input){
  if(typeof input!=='string')return
  const raw=input.trim().replace(/^https:\/\/kids\.arkana\.app\/#\/jelajah\//,'').toUpperCase()
  if(ids.includes(raw))return raw
}
const prefix='arkana.jalur.v1.'
const object=x=>!!x&&typeof x==='object'&&!Array.isArray(x)
export function openRecords(storage,warn=()=>{}){
  const local=new Map()
  function read(key){
    if(local.has(key))return local.get(key)
    try{return storage?.getItem(prefix+key)}catch{return null}
  }
  function write(key,value){
    try{
      if(!storage)throw Error()
      storage.setItem(prefix+key,value)
      local.delete(key)
    }catch{local.set(key,value);warn()}
  }
  const last=subject=>{
    const id=read('last.'+subject)
    return ids.includes(id)&&subjectOf(id)===subject?id:null
  }
  function get(id){
    if(!ids.includes(id))throw RangeError('Kode kegiatan')
    const raw=read(id)
    if(raw!=null){
      try{
        const p=JSON.parse(raw)
        if(p?.v===1&&object(p.state)&&typeof p.done==='boolean'&&[0,1,2].includes(p.variant)&&
          (!p.result||object(p.result)))return p
      }catch{}
    }
    return {v:1,state:{},done:false,variant:0,damaged:raw!=null}
  }
  function save(id,state,finish=false,replay=false){
    if(!object(state))throw TypeError('Keadaan kegiatan')
    const prev=get(id)
    const next={v:1,state,done:finish||prev.done,variant:replay?(prev.variant+1)%3:prev.variant,
      result:finish?state:prev.result,complete:finish}
    write(id,JSON.stringify(next))
    write('last.'+subjectOf(id),id)
    return next
  }
  return {get,save,last,done:id=>ids.includes(id)&&get(id).done,load:id=>{const p=get(id);return p.result||p.state}}
}
