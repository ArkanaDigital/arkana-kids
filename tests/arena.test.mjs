import assert from 'node:assert/strict'
import {test} from 'node:test'
import * as THREE from '../web/vendor/papan-3d.mjs'
import {model,modelIds} from '../web/vendor/benda.mjs'
import {objects} from '../web/objek.mjs'
import {target} from '../web/target.mjs'
import {puzzle} from '../web/rute.mjs'
import {pohon} from '../web/petualangan/mesin/perabot.mjs'
import {pohonMini} from '../web/petualangan/peta/mini.mjs'
import {gugusKristal} from '../web/petualangan/mesin/bentuk.mjs'

const games = ['laut','ingatan','kereta','pola','angkasa','kastel','timbang','pasar']

test('The 35 active models share the sprite order of the 2D fallback and never display the retired tree', () => {
  assert.deepEqual(modelIds,objects)
  assert.equal(new Set(objects).size,36)
  const seen = new Set()
  for(const [i,game] of games.entries()) for(let g=0;g<7;g++) for(let n=1;n<=5;n++) {
    const factory = i < 4 ? puzzle : target
    const {items} = factory(game,g,n).view()
    assert.ok(items.length <= 16,'Instance slot limit')
    for(const {model,id} of items) {
      if(!['kosong','tanya','minus'].includes(model)) seen.add(model)
      if(game==='ingatan') {
        const round = factory(game,g,n)
        round.tap(id)
        seen.add(round.view().items.find(p=>p.id===id).model)
      }
    }
  }
  assert.equal(seen.has('pohon'),false)
  assert.equal(seen.size,35)
  assert.deepEqual(seen,new Set(objects.filter(name=>name!=='pohon')))
  for(const name of seen) {
    const toy = model(name)
    let triangles = 0
    for(const part of toy.children) {
      const {normal,position} = part.geometry.attributes
      assert.equal(part.geometry.index,null)
      assert.equal(position.count,normal.count)
      assert.ok(position.array.every(Number.isFinite) && normal.array.every(Number.isFinite),name)
      triangles += position.count/3
      part.geometry.dispose()
      part.material.dispose()
    }
    assert.ok(triangles>0 && triangles<=1500,name)
  }
})

test('Legacy scenery slots render the same crystal cluster on the map and inside episodes', () => {
  assert.equal(pohon,gugusKristal)
  assert.equal(pohonMini,gugusKristal)
  for(const jenis of ['cemara','kurma','bundar']){
    const parts=[]
    const R={di:(_where,draw)=>draw(R),pasang:(material,shape)=>parts.push([material,shape])}
    pohon(R,{jenis})
    assert.equal(parts.length,3)
    for(const [material,shape] of parts){
      assert.equal(material,'mainan')
      assert.ok(shape.attributes.position.array.every(Number.isFinite))
      shape.dispose()
    }
  }
})
