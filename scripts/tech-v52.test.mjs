import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import ts from 'typescript'
import {interpret} from '../src/features/tech/commerce37.ts'

test('AR/FR service requests use real destinations',()=>{
 for(const [intent,questions] of Object.entries({
  support:['الدعم','استرجاع','Annuler ma commande','service client'],
  delivery:['التوصيل','livraison'],orders:['طلباتي','mes commandes'],
  payment:['الدفع','paiement']
 }))for(const question of questions)assert.equal(interpret(question).intent,intent)
})

test('admin guard requires a matching membership, fails closed and clears timers',async()=>{
 const code=readFileSync(new URL('../src/features/admin/components/AdminProtectedRoute.tsx',import.meta.url),'utf8')
 const compiled=ts.transpileModule(code,{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText
 for(const [role,expected] of Object.entries({guest:'denied',anonymous:'denied',customer:'denied',other:'denied',admin:'allowed',error:'error'})){
  let state,fx,cleaned=false
  const api={},runtime={setInterval(){},clearInterval(){},clearTimeout(){},addEventListener(){},removeEventListener(){}}
  const hooks={useState:()=>['loading',s=>state=s],useEffect:f=>fx=f,useCallback:f=>f,useRef:current=>({current})}
  const supabase={auth:{getUser:async()=>({data:{user:role==='guest'?null:{id:'fixture',is_anonymous:role==='anonymous'}}}),
   onAuthStateChange:()=>({data:{subscription:{unsubscribe(){cleaned=true}}}})},
   from:()=>({select:()=>({eq:()=>({maybeSingle:async()=>({data:role==='admin'?{user_id:'fixture'}:role==='other'?{user_id:'other'}:null,error:role==='error'})})})})}
  const require=createRequire(import.meta.url)
  const dependencies=k=>k==='react'?hooks:k==='react/jsx-runtime'?require(k):{useLocation:()=>({}),useLanguage:()=>({language:'ar'}),supabase}
  new Function('exports','require','window','document',compiled)(api,dependencies,runtime,runtime)
  api.default()
  const dispose=fx()
  await new Promise(resolve=>setImmediate(resolve))
  assert.equal(state,expected,role)
  dispose()
  assert.equal(cleaned,true)
 }
})
