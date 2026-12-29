import assert from 'node:assert/strict'
import {test} from 'node:test'
import * as THREE from '../web/vendor/papan-3d.mjs'
import {model,modelIds} from '../web/vendor/benda.mjs'
import {objects} from '../web/objek.mjs'
import {createTextureSet,grade} from '../web/lapisan.mjs'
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

test('Paint, worn surfaces and normals are reusable, with independent GPU lifetimes', () => {
  const a = createTextureSet(THREE),b = createTextureSet(THREE)
  let released = 0
  for(const key of ['map','agedMap','normalMap']) {
    const t = a[key]
    assert.equal(t.wrapS,THREE.RepeatWrapping)
    assert.equal(t.wrapT,THREE.RepeatWrapping)
    assert.equal(t.image.data.length,128*128*4)
    assert.equal(t.image.data,b[key].image.data)
    assert.notEqual(t,b[key])
    t.addEventListener('dispose',()=>released++)
  }
  assert.notDeepEqual(a.map.image.data,a.agedMap.image.data)
  const data = a.normalMap.image.data
  let slopes = 0
  for(let i=0;i<data.length;i+=4) {
    const [x,y,z] = [0,1,2].map(k=>data[i+k]/127.5-1)
    assert.ok(z>0 && Math.abs(Math.hypot(x,y,z)-1)<.01)
    if(Math.hypot(x,y)>.06) slopes++
  }
  assert.ok(slopes>1000)
  a.dispose()
  b.dispose()
  assert.equal(released,3)
})

test('Grading preserves output conversion, changes by game and shares shader code', () => {
  const material = new THREE.MeshLambertMaterial()
  const shader = {fragmentShader:'#include <colorspace_fragment>',uniforms:{}}
  const presets = new Set()
  grade(material,'pulau').onBeforeCompile(shader)
  assert.match(shader.fragmentShader,/toyGrade/)
  assert.match(shader.fragmentShader,/#include <colorspace_fragment>/)
  const initial = material.customProgramCacheKey()
  for(const id of [...games,'pulau']) {
    grade(material,id)
    presets.add(String(shader.uniforms.toyGrade.value))
    assert.equal(material.customProgramCacheKey(),initial)
  }
  assert.equal(presets.size,9)
  material.dispose()
})
