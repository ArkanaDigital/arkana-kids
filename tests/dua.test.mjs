import test from 'node:test'
import assert from 'node:assert/strict'
import {weights,put,weigh,restore,stepFor} from '../web/dua.mjs'

const toys=Object.keys(weights)
const sides=['tray','left','right']
const empty=()=>({left:[],right:[]})

test('Dua Piring · all 729 layouts, two distinct balances and reversible hints',()=>{
  const wins=[]
  for(let i=0;i<3**toys.length;i++){
    let state=empty()
    const totals={left:0,right:0}
    let remaining=0
    toys.forEach((id,j)=>{
      const side=sides[Math.floor(i/3**j)%3]
      if(side==='tray')remaining++
      else totals[side]+=weights[id]
      state=put(state,id,side)
    })
    const {key,...actual}=weigh(state)
    assert.deepEqual(actual,{...totals,remaining})
    assert.equal(!!key,remaining===0&&totals.left===totals.right)
    if(key){
      wins.push(key)
      assert.equal(weigh({left:state.right.slice().reverse(),right:state.left}).key,key)
      continue
    }
    for(const stars of [[],['4+7'],['1+3+7'],['4+7','1+3+7']]){
      let next=state
      for(let j=0;j<6&&!weigh(next).key;j++){
        const {id,to,from}=stepFor(next,stars)
        const changed=put(next,id,to)
        assert.notEqual(next,changed)
        assert.deepEqual(weigh(put(changed,id,from)),weigh(next))
        next=changed
      }
      const discovery=weigh(next).key
      assert.ok(discovery,'hints must reach balance from layout '+i)
      if(i===0&&stars.length===1)assert.ok(!stars.includes(discovery))
    }
  }
  assert.deepEqual(wins.sort(),['1+3+7','1+3+7','4+7','4+7'])
})

test('Dua Piring · restoration cannot duplicate toys or forge unknown combinations',()=>{
  assert.deepEqual(restore(null),{state:empty(),stars:[]})
  const restored=restore({left:['kapal','kapal','oops'],right:['kapal','kamera'],stars:['4+7','4+7','9']})
  assert.deepEqual(restored,{state:{left:['kapal'],right:['kamera']},stars:['4+7']})
  const {state}=restored
  assert.equal(put(state,'kapal','left'),state)
  assert.equal(put(state,'kamera','middle'),state)
  assert.equal(put(state,'unknown','left'),state)
  assert.deepEqual(put(state,'kamera','left'),{left:['kapal','kamera'],right:[]})
})
