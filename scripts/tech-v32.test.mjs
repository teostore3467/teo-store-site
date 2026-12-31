import {test} from 'node:test'
import assert from 'node:assert/strict'
import {stageFeed} from './shein-feed.mjs'
import {previewChoices, catalogMatcher, distinctOptions} from '../src/features/tech/catalogV32.ts'
import {priceForCostV21 as price,unitCostV27} from '../src/features/tech/techPricingV21.ts'
// Isolated synthetic fixtures. No downloads, writes or supplier data.
const now=Date.now()
const auth={supplier:'SHEIN',source:'test-only',region:'test',authorization:'fixture',expires:new Date(now+60000).toISOString(),maxAgeHours:2,usdMRU:40}
const variant={sku:'fixture',color_ar:'أزرق',color_fr:'Bleu',phoneModel:'Test 1',photos:Array.from({length:5},(_,i)=>'https://example.invalid/'+i),
 imageRights:true,available:true,stock:1,currency:'USD',regularPrice:2.5,extraMRU:0,weightGrams:1,evidence:'test only'}
const product=i=>({url:'https://www.shein.com/test-only-p-'+i+'.html',name_ar:'غطاء',name_fr:'Étui',description_ar:'اختبار',description_fr:'Test',
 department_v16:'electronics',subcategory_v16:'iphone_cases',options:[{...variant,sku:'fixture-'+i}]})
const batch=(...products)=>({supplier:'SHEIN',source:auth.source,region:auth.region,asOf:new Date(now).toISOString(),products})
const run=(b,prev)=>stageFeed(b,auth,[],prev,now)
test('V27 boundaries, reserve, ceiling and manual limits',()=>{
 assert.equal(unitCostV27(1.2345,40,2),51.38)
 for(const [c,m,out] of [[100,null,180],[100,179,0],[100,430,430],[100,431,0],[6600,null,6930],[6601,null,0],[0,null,0],[250.01,null,335]])
   for(const sale of [false,true])assert.equal(price(c,sale,m),out)
})
test('restricted sources, duplicates, invalid and archived options are rejected',()=>{
 const one=product(1)
 assert.throws(()=>run({...batch(one),supplier:'Other'}))
 assert.throws(()=>stageFeed(batch(one),auth,[['1','X',true,'old']],null,now))
 assert.throws(()=>run(batch(one,one)))
 assert.throws(()=>run(batch(one,{...product(2),options:one.options})))
 assert.throws(()=>run({...batch(one),asOf:'2000-01-01'}))
 for(const patch of [{phoneModel:''},{imageRights:false},{regularPrice:null},{stock:0},{stock:-2},{extraMRU:null}])
   assert.throws(()=>run(batch({...one,options:[{...variant,...patch}]})))
})
test('snapshot replay, new price, missing SKU and out of stock never enable sales',()=>{
 const a=batch(product(1),product(2)),first=run(a)
 assert.equal(run(a,first).changes.length,0)
 const b=product(1)
 Object.assign(b.options[0],{regularPrice:3,stock:0,available:false})
 const second=run(batch(b),first)
 assert.deepEqual(second.changes.map(c=>c.action),['UPDATE_REVIEW','HOLD_MISSING'])
 assert.equal(second.rows[0].estimatedMRU,200)
 assert(second.rows.every(r=>!r.active&&!r.verified&&!r.available&&!r.preview_enabled))
})
test('10,000 distinct listings, bilingual search, grouping, price and image switching',()=>{
 const rows=run(batch(...Array.from({length:10000},(_,i)=>product(i+1)))).rows
 assert.equal(rows.length,10000)
 const data=rows.map(r=>({...r,key:r.sku,variant_group_v9:r.id,size_v9:r.size}))
 for(const q of ['etui bleu','غطاء ازرق','test ١'])assert.equal(data.filter(catalogMatcher(q)).length,10000)
 assert.equal(distinctOptions(data,x=>x.variant_group_v9).length,10000)
 const alt={...data[0],key:'other',color_fr:'Vert',color_ar:'أخضر',photos:['another'],estimatedMRU:250}
 const candidates=[data[0],{...alt,key:'diff',size_v9:'Test 2'},alt]
 const pick=previewChoices(data[0],candidates).colors[1]
 assert.deepEqual([pick.key,pick.photos[0],pick.estimatedMRU],['other','another',250])
 assert.equal(previewChoices(pick,candidates).sizes.length,2)
})
