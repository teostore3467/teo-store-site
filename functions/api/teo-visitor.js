// TEO Visitor Center V1 — health + opt-in analytics. No secret or raw IP in client response.
const UPSTREAM = 'https://vzozsaztpzovzjafuxcw.supabase.co/functions/v1/teo-visitor';
const HOST = 'https://teostore.com';
function json(status, body) {
  return new Response(JSON.stringify(body), {status, headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
}
async function equal(a,b) {
  const enc = new TextEncoder();
  const [x,y] = await Promise.all([a,b].map(async v=>new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(v)))));
  let diff=0; for(let i=0;i<x.length;i++) diff|=x[i]^y[i]; return diff===0;
}
function device(ua) {
  const ios = /iPhone|iPad|iPod/i.test(ua);
  const android = /Android/i.test(ua);
  const operating_system = ios?'iOS':android?'Android':/Windows/i.test(ua)?'Windows':/Macintosh|Mac OS/i.test(ua)?'macOS':/Linux/i.test(ua)?'Linux':'unknown';
  const device_type = /iPad|Tablet/i.test(ua)||(android&&!/Mobile/i.test(ua))?'tablet':/Mobile|iPhone|iPod/i.test(ua)||android?'mobile':/Windows|Macintosh|Linux/i.test(ua)?'desktop':'unknown';
  const browser = /Edg(?:e|A|iOS)?\//i.test(ua)?'Edge':/OPR\/|Opera/i.test(ua)?'Opera':/Firefox\/|FxiOS\//i.test(ua)?'Firefox':/Chrome\/|CriOS\//i.test(ua)?'Chrome':/Safari\//i.test(ua)?'Safari':'unknown';
  return {device_type,operating_system,browser};
}
function safePage(s) {
  if(typeof s!=='string') return '/other';
  if(['/', '/connexion','/inscription','/assistance'].includes(s)) return s;
  return /^\/(services-numeriques|esim)(\/[a-zA-Z0-9_-]{1,80})?$/.test(s)?s:'/other';
}
function geo(s,max) {return typeof s==='string'?s.replace(/[\u0000-\u001f\u007f]/g,'').trim().slice(0,max)||null:null;}
async function readSmall(request) {
  if(!request.body) throw Error('body');
  const r=request.body.getReader(); let size=0; const parts=[];
  try {while(true){const {done,value}=await r.read();if(done)break;size+=value.length;if(size>2048){await r.cancel();throw Error('size');}parts.push(value);}}
  finally {r.releaseLock();}
  const b=new Uint8Array(size);let pos=0;for(const p of parts){b.set(p,pos);pos+=p.length;}
  return JSON.parse(new TextDecoder().decode(b));
}
export async function onRequest({request,env}) {
  if(request.method!=='POST') return json(405,{error:'METHOD_NOT_ALLOWED'});
  const secret=env.TEO_VISITOR_SECRET;
  if(typeof secret!=='string'||secret.length<32) return json(503,{error:'BRIDGE_NOT_CONFIGURED'});
  const provided=request.headers.get('x-teo-visitor-secret')||'';
  // Preserve authenticated health check; no public recording until explicitly enabled.
  const health=provided.length>0;
  if(health && (provided.length>256||!(await equal(provided,secret)))) return json(401,{error:'UNAUTHORIZED'});
  if(!health && (new URL(request.url).origin!==HOST || request.headers.get('Origin')!==HOST || request.headers.get('Sec-Fetch-Site')!=='same-origin')) return json(401,{error:'UNAUTHORIZED'});
  if(!health && env.TEO_VISITOR_ENABLED!=='true') return json(503,{error:'RECORDING_DISABLED'});
  if(!/^application\/json(?:\s*;|$)/i.test(request.headers.get('Content-Type')||'')) return json(415,{error:'INVALID_CONTENT_TYPE'});
  let data;try{data=await readSmall(request);}catch{return json(400,{error:'INVALID_PAYLOAD'});}
  if(!data||typeof data!=='object'||Array.isArray(data)) return json(400,{error:'INVALID_PAYLOAD'});
  let payload; const headers={'Content-Type':'application/json','x-teo-visitor-secret':secret};
  if(health){if(data.action!=='health')return json(400,{error:'INVALID_ACTION'});payload={action:'health'};}
  else {
    if(data.action!=='record'||data.consent!==true||typeof data.visit_id!=='string'||!(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(data.visit_id)))return json(400,{error:'INVALID_VISIT'});
    const cf=request.cf||{};
    payload={action:'record',consent:true,visit_id:data.visit_id,...device(request.headers.get('User-Agent')||''),country:geo(cf.country,80),region:geo(cf.region,100),city:geo(cf.city,100),last_page:safePage(data.last_page),page_view:data.page_view===true};
    const token=request.headers.get('x-teo-user-token');
    if(token&&token.length<=8192&&/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(token))headers['x-teo-user-token']=token;
  }
  try {
    const upstream=await fetch(UPSTREAM,{method:'POST',redirect:'manual',headers,body:JSON.stringify(payload),signal:AbortSignal.timeout(12000)});
    if(!upstream.ok)return json(502,{error:'UPSTREAM_NOT_READY',upstream_status:upstream.status});
    const result=await upstream.json();
    if(result.success!==true||result.engine!=='TEO_VISITOR_V1'||result.status!==(health?'READY':'RECORDED'))return json(502,{error:'UNEXPECTED_UPSTREAM_RESPONSE'});
    return json(200,{success:true,bridge:'TEO_VISITOR_BRIDGE_V1',engine:result.engine,status:result.status});
  } catch{return json(502,{error:'UPSTREAM_UNAVAILABLE'});}
}
