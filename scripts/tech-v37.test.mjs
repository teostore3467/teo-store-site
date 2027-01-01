import {test} from 'node:test'
import assert from 'node:assert/strict'
import {estimateCart,inspectProduct,interpret,safeCheckout} from '../src/features/tech/commerce37.ts'
import {reviewFeed} from './shein-review.mjs'
test('bilingual shopping, prices, orders and payment intent',()=>{
 for(const [q,word] of [['أريد سروال أقل من ١٢٠٠ أوقية','سروال'],['Je cherche un pantalon moins de 1200 MRU','pantalon']]){
  const r=interpret(q)
  assert.equal(r.max,1200)
  assert.equal(r.query,word)
 }
 for(const q of ['كيف أدفع؟','Paiement'])assert.equal(interpret(q).intent,'payment')
 for(const q of ['أين طلبي؟','Suivre ma commande'])assert.equal(interpret(q).intent,'orders')
})
test('missing or invalid quantities cannot yield payable totals',()=>{
 assert.equal(estimateCart([{qty:2,price:525},{qty:1,price:640}]),1690)
 assert.equal(estimateCart([{qty:1,price:null}]),null)
 const p={active:true,price_mru:525,max_qty:5,stock:3}
 assert(!safeCheckout([{p,q:1}],true))
 assert(safeCheckout([{p,q:3}],false))
 for(const q of [4,-1,0,0.5,NaN])assert(!safeCheckout([{p,q}],false))
 assert(!safeCheckout([{p:{...p,active:false},q:1}],false))
})
test('admin rejects insufficient supplier evidence',()=>{
 const flags=inspectProduct({stock:0,images:[],size_required_v7:true,price_mru:0},undefined,false)
 assert.deepEqual(flags,['supplier','stock','weight','price','size','photos'])
})
test('supplier report counts product IDs once and holds unknown availability',()=>{
 const prior={rows:[{id:'a',sku:'one',estimatedMRU:400,available:true,stock:2}]}
 const next={rows:[{...prior.rows[0],estimatedMRU:500,stock:0,available:false},{id:'b',sku:'two'},{id:'b',sku:'three'}]}
 const r=reviewFeed(next,prior,[['a','one',false,'x']])
 assert.equal(r.newListings,1)
 assert.equal(r.remainingAfterReview,9998)
 assert.deepEqual(r.queue[0].reasons,['UNAVAILABLE','PRICE','SUPPLY'])
 assert(r.queue.every(x=>!x.automaticSale))
})
