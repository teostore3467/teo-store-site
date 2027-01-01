import {test} from 'node:test'
import assert from 'node:assert/strict'
import {pilot47} from './shein-pilot.mjs'
import {estimateCart,safeCheckout} from '../src/features/tech/commerce37.ts'
test('isolated pilot requires every option, freight counted only once',()=>{
 const rows=Array.from({length:12},(_,i)=>({id:String(i),sku:String(i),available:true,stock:1,weightGrams:10,extraMRU:10,costMRU:200,estimatedMRU:230,evidence:'fixture'}))
 const snapshot={rows,region:'test',asOf:'fixture'}
 const p={resaleApproval:'fixture',resaleRegion:'test',confirmations:{}}
 assert.equal(pilot47(snapshot,p).candidates.length,0)
 for(const r of rows)p.confirmations[r.sku]={listing:r.id,asOf:'fixture',evidence:'fixture',priceConfirmed:true,stockConfirmed:true,optionsConfirmed:true,shippingMRU:10,shippingIncludedInExtra:true}
 rows[0].stock=0
 rows[1].estimatedMRU=240
 const result=pilot47(snapshot,p)
 assert.equal(result.candidates.length,10)
 assert.ok(result.candidates.every(x=>!x.saleEnabled&&x.options[0].priceMRU===230))
 rows.push({...rows[2],sku:'other'})
 assert.equal(pilot47(snapshot,p).candidates.length,9)
})
test('isolated order gate never calls a provider in browse mode',()=>{
 let calls=0
 const p={active:true,price_mru:470.25,max_qty:5,stock:3}
 const submit=(q,browse)=>{if(safeCheckout([{q,p}],browse))calls++}
 assert.equal(estimateCart([{qty:2,price:p.price_mru}]),940.5)
 submit(2,true);submit(4,false);submit(-1,false)
 assert.equal(calls,0)
 submit(2,false)
 assert.equal(calls,1)
})
