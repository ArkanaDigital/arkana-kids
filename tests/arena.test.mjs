import assert from 'node:assert/strict'
import {test} from 'node:test'
import * as THREE from '../web/vendor/papan-3d.mjs'
import {model,modelIds} from '../web/vendor/benda.mjs'
import {objects} from '../web/objek.mjs'
import {target} from '../web/target.mjs'
import {puzzle} from '../web/rute.mjs'

const games = ['laut','ingatan','kereta','pola','angkasa','kastel','timbang','pasar']

test('All 36 models appear in play and share the sprite order of the 2D fallback', () => {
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
  assert.deepEqual(seen,new Set(objects))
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
