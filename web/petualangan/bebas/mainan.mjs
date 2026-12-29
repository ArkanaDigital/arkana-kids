// Mainan untuk dihitung dan dipasangkan. Bentuknya sama dengan gambar 2D, tetapi bahannya bahan sungguhan:
// kayu bercat yang tepinya aus, kuningan, kain layar, dan kaca jendela.
import {Group} from '../mesin/tiga.mjs'
import {perakit,uvKotak} from '../mesin/bentuk.mjs'
import {model} from '../../vendor/benda.mjs'

const emas=[0xe79519,0xffcc36],kayu=[0x884127,0xd87931,0xffb75b],langit=[0x63def4]
const berlogam=new Set(['kunci','mahkota','peti','jangkar','buku','kapal','mercusuar','satelit','tas'])
const berkayu=new Set(['peti','jembatan','kapal','pohon','payung'])
const berjendela=new Set(['kereta','gerbong','roket','satelit'])
// Cat mainan sedikit diredam supaya tetap ramah bila kena matahari dunia.
const redam=c=>{c.offsetHSL(0,-.1,-.03);return '#'+c.getHexString()}

function bahan(nama,w){
  if(berlogam.has(nama)&&emas.includes(w))return ['kuningan',{}]
  if(berkayu.has(nama)&&kayu.includes(w))return ['kayu',{}]
  if(berjendela.has(nama)&&langit.includes(w))return ['polos',{kasar:.12}]
  if(nama==='kristal')return ['polos',{kasar:.1}]
  return ['mainan',{kasar:.6}]
}

/** Satu mainan setinggi atau selebar satu satuan, berdiri di y=0 dan menghadap +z. */
export function rakitMainan(M,nama){
  const R=perakit(M,{ao:false}),g=new Group(),asal=model(nama,M.mutu.nama==='hemat'||M.mutu.nama==='kilat'?1.2:2)
  for(const c of asal.children){
    const [b,o]=bahan(nama,c.material.color.getHex())
    R.pasang(b,uvKotak(c.geometry),{warna:redam(c.material.color.clone()),bahan:o})
  }
  R.jadi(g,{nama,diam:false})
  return g
}
