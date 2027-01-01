import {test} from 'node:test'
import assert from 'node:assert/strict'
import {model38,watch42} from '../src/features/tech/monitor42.ts'
import {catalogMatcher} from '../src/features/tech/catalogV32.ts'
import {estimateCart,safeCheckout,inspectProduct} from '../src/features/tech/commerce37.ts'
test('V38 boundaries, rounding, invalid costs',()=>{
 for(const c of [0,-1,NaN,Infinity]) assert.equal(model38(c),null)
 for(const [c,n] of [[100,180],[100.01,185],[400,490],[2000,2230]])assert.equal(model38(c).price,n)
})
test('V40 multilingual search',()=>{
 assert.ok(catalogMatcher('عبايه ۱۲ bleu coeur')({name_ar:'عباية ١٢',color_fr:'Bleu',description_fr:'cœur'}))
})
test('V41 isolated cart and order gate, no payment provider',()=>{
 const p={active:true,price_mru:50,max_qty:5,minimum_qty:2,stock:4,images:[]}
 const line={p,q:2}
 assert.equal(estimateCart([{qty:2,price:50}]),100)
 assert.equal(safeCheckout([line],false),true)
 assert.equal(safeCheckout([line],true),false)
 for(const q of [0,-1,1,2.1,5,Infinity,NaN])assert.equal(safeCheckout([{p,q}],false),false)
 for(const bad of [{active:false},{stock:0},{price_mru:0},{price_mru:Infinity}]){
  assert.equal(safeCheckout([{p:{...p,...bad},q:2}],false),false)
 }
 assert.equal(safeCheckout(Array(51).fill(line),false),false)
 assert.ok(inspectProduct(p,undefined,true).includes('supplier'))
})
test('V42 missing data raises alerts',()=>{
 assert.deepEqual(watch42([{id:'a',stock:0,price_mru:10,images:[]}],[]),
 {missing:1,empty:1,photos:1,errors:1,lower:0,shown:0})
})
