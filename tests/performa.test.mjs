import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mulaiRekam,p95} from '../web/performa.mjs'

test('p95 memakai peringkat terdekat dan tidak membuang bingkai lambat',()=>{
  assert.equal(p95([]),null)
  assert.equal(p95([300]),300)
  const data=Array.from({length:20},(_,i)=>20-i)
  assert.equal(p95(data),19)
  assert.equal(data[0],20)
  assert.equal(p95([1,2,3,800]),800)
})
test('interval UI, gambar dan waktu setelah sentuhan diukur terpisah',()=>{
  const u=mulaiRekam(100)
  u.sentuh(99)
  u.ui(101)
  u.gambar(104,100)
  u.sentuh(108)
  u.sentuh(110)
  u.ui(116)
  u.ui(132)
  u.gambar(150,200)
  assert.deepEqual(u.hasil(150),{
    ms:50,jeda:0,ketuk:2,ui:[15,16],gambar:[46],respons:[8,6],keGambar:[42,40],panggilan:[100,200]
  })
})
test('jeda tidak mencatat waktu tab tersembunyi, sentuhan basi atau selisih lintas jeda',()=>{
  const u=mulaiRekam(100)
  u.ui(102)
  u.gambar(110,55)
  u.sentuh(119)
  u.jeda(120)
  u.jeda(130)
  u.ui(140)
  u.gambar(145,155)
  u.sentuh(150)
  assert.equal(u.lama(160),20)
  u.lanjut(1120)
  u.lanjut(1121)
  u.sentuh(1123)
  u.ui(1130)
  u.gambar(1133,78)
  assert.deepEqual(u.hasil(1140),{
    ms:40,jeda:1,ketuk:2,ui:[],gambar:[],respons:[7],keGambar:[10],panggilan:[55,78]
  })
})
