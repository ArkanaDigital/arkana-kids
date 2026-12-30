import assert from 'node:assert/strict'
import test from 'node:test'
import {buatBenda} from '../web/petualangan/mesin/benda.mjs'
import {Color,Group,Matrix4,MeshBasicMaterial,Scene,Vector3} from '../web/petualangan/mesin/tiga.mjs'

function panggung(){
  const M={adegan:new Scene(),waktu:1,warna:x=>new Color(x),warnaBaku:()=>'#ffffff',
    bahan:()=>new MeshBasicMaterial(),bangun(){},sebelumGambar(f){M.gambar=f;return ()=>{}}}
  M.benda=buatBenda(M)
  return M
}

test('anggota mengikuti putaran kendaraan dan pilihan polos, termasuk pada pantulan',()=>{
  const M=panggung(),rak=new Group(),g=M.benda.benda({rupa:'balok'})
  M.adegan.add(rak);rak.add(g)
  M.gambar()
  const bagian=M.adegan.getObjectByName('anggota benda'),awal=new Matrix4(),akhir=new Matrix4()
  assert.ok(bagian.count>0&&bagian.layers.isEnabled(0))
  bagian.getMatrixAt(0,awal)
  rak.rotation.y=Math.PI/2
  rak.position.set(1,2,3)
  M.gambar()
  bagian.getMatrixAt(0,akhir)
  const posisi=m=>new Vector3().setFromMatrixPosition(m)
  assert.ok(posisi(akhir).distanceTo(posisi(awal).applyMatrix4(rak.matrixWorld))<1e-6)
  M.benda.anggota.aturPolos(true)
  M.gambar()
  assert.equal(bagian.visible,false)
  M.benda.anggota.aturPolos(false)
  M.gambar()
  assert.ok(bagian.visible&&bagian.count>0)
  rak.removeFromParent()
  M.gambar()
  assert.equal(bagian.count,0)
  M.benda.buang()
})

test('raut saat diangkat berubah tanpa menggeser sasaran atau berayun pada gerak terbatas',()=>{
  const M=panggung(),g=M.benda.benda({rupa:'beban',nilai:5})
  M.diam=true
  M.adegan.add(g)
  M.gambar()
  const bagian=M.adegan.getObjectByName('anggota benda')
  const susunan=()=>bagian.instanceMatrix.array.slice(0,bagian.count*16)
  const diam=susunan(),awal=g.matrixWorld.clone()
  M.benda.anggota.rasa(g,'angkat')
  M.gambar()
  const angkat=susunan()
  assert.notDeepEqual(angkat,diam)
  M.waktu+=1
  M.gambar()
  assert.deepEqual(susunan(),angkat)
  assert.ok(g.matrixWorld.equals(awal))
  M.benda.buang()
})
