import {test} from 'node:test'
import assert from 'node:assert/strict'
import {guidance,restore,resultKey,sum} from '../web/neraca.mjs'

const toys = ['lonceng','apel','susu','kado']
function* arrangements(ids=[]) {
  yield ids
  for(const id of toys) if(!ids.includes(id)) yield* arrangements([...ids,id])
}

test('Only two distinct combinations earn a star, regardless of order',()=>{
  const solutions=new Set(),totals=new Set()
  for(const ids of arrangements()) {
    const total=sum(ids)
    totals.add(total)
    assert.equal(total===5,Boolean(resultKey(ids)))
    if(resultKey(ids)) solutions.add(resultKey(ids))
    assert.deepEqual(restore({tray:ids}).tray,ids)
  }
  assert.deepEqual([...totals].sort((x,y)=>x-y),Array.from({length:11},(_,i)=>i))
  assert.deepEqual(solutions,new Set(['1+4','2+3']))
})

test('The last visual hint always suggests a possible transfer and converges to balance',()=>{
  for(const original of arrangements()) for(const stars of [[],['1+4'],['2+3']]) {
    let ids=original
    for(let i=0;i<4&&sum(ids)!==5;i++){
      const hint=guidance(ids,3,stars)
      const toy=toys.find(name=>hint.includes(name))
      assert.ok(toy,hint)
      assert.equal(ids.includes(toy),hint.includes('angkat')||hint.includes('Angkat'),hint)
      ids=ids.includes(toy)?ids.filter(t=>t!==toy):[...ids,toy]
    }
    assert.equal(sum(ids),5)
    if(!original.length)assert.ok(!stars.includes(resultKey(ids)))
  }
})

test('The experiment can recover from foreign browser data and keeps the chosen illustration mode',()=>{
  assert.deepEqual(restore({tray:['apel','apel','susu','lain'],stars:['4+1','1+4','1+4'],faces:false}),
    {tray:['apel','susu'],stars:['1+4'],faces:false})
  assert.deepEqual(restore(null),{tray:[],stars:[],faces:true})
})
