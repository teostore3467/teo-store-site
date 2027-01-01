import {pilot47} from './shein-pilot.mjs'
import {readFileSync, mkdirSync, writeFileSync, renameSync, existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {stageFeed} from './shein-feed.mjs'
import {reviewFeed} from './shein-review.mjs'

const root='.teo-backups/v32/'
const read=name=>JSON.parse(readFileSync(root+name,'utf8').replace(/^\uFEFF/,''))
function run(){
  const policy=read('approval.json')
  const input=readFileSync(root+'feed.json')
  const digest=createHash('sha256').update(input).digest('hex')
  if (policy.approvedDigest!==digest) throw Error('Unapproved export')
  const registry=read('registry.json')
  if (!Array.isArray(registry) || !registry.length) throw Error('Missing catalog registry')
  const prior=existsSync(root+'stage.json')?read('stage.json'):null
  const next=stageFeed(JSON.parse(input.toString('utf8')),policy,registry,prior)
  const pilot=pilot47(next,policy)
  if (prior?.digest===digest && !next.changes.length && JSON.stringify(prior.pilot)===JSON.stringify(pilot)) return console.log('Already staged')
  const folder=root+'history/'+Date.now()+'-'+process.pid
  mkdirSync(folder,{recursive:true})
  if(prior) writeFileSync(folder+'/previous.json',JSON.stringify(prior),{flag:'wx'})
  const review=reviewFeed(next,prior,registry)
  writeFileSync(folder+'/review.json',JSON.stringify(review,null,2),{flag:'wx'})
  writeFileSync(folder+'/pilot.json',JSON.stringify(pilot,null,2),{flag:'wx'})
  const state=JSON.stringify({...next,digest,review,pilot})
  writeFileSync(folder+'/snapshot.json',state,{flag:'wx'})
  writeFileSync(folder+'/pending.json',state,{flag:'wx'})
  renameSync(folder+'/pending.json',root+'stage.json')
  console.log({products:next.products,changes:next.changes.length,newListings:review.newListings,
    reviewFile:folder+'/review.json',reviewOnly:true})
}
const watch=process.argv.includes('--watch')
function check(){
  try{run()}catch(e){
    console.error('No changes applied:',e.code || (e instanceof SyntaxError?'Invalid JSON':e.message))
    if(!watch)process.exitCode=1
  }
}
check()
if(watch)setInterval(check,3600000)
