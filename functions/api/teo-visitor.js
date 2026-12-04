// TEO Visitor Center - stage 1: authenticated health check only.
// No visitor data collection. Never expose or log secrets.
const UPSTREAM = 'https://vzozsaztpzovzjafuxcw.supabase.co/functions/v1/teo-visitor';
function json(status, body) {
  return new Response(JSON.stringify(body), { status, headers: {
    'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff'
  }});
}
async function equal(a, b) {
  const enc = new TextEncoder();
  const [x, y] = await Promise.all([a,b].map(async v => new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(v)))));
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}
export async function onRequest({request, env}) {
  if (request.method !== 'POST') return json(405, {error:'METHOD_NOT_ALLOWED'});
  const secret = env.TEO_VISITOR_SECRET;
  if (typeof secret !== 'string' || secret.length < 32) return json(503, {error:'BRIDGE_NOT_CONFIGURED'});
  const provided = request.headers.get('x-teo-visitor-secret') || '';
  if (!provided || provided.length > 256 || !(await equal(provided, secret))) return json(401, {error:'UNAUTHORIZED'});
  // No client-controlled URL, headers or payload forwarded.
  try {
    const upstream = await fetch(UPSTREAM, { method:'POST', redirect:'manual',
      headers:{'Content-Type':'application/json','x-teo-visitor-secret':secret},
      body:JSON.stringify({action:'health'}), signal:AbortSignal.timeout(8000) });
    if (!upstream.ok) return json(502, {error:'UPSTREAM_NOT_READY', upstream_status:upstream.status});
    const data = await upstream.json();
    if (data.success !== true || data.engine !== 'TEO_VISITOR_V1' || data.status !== 'READY') return json(502, {error:'UNEXPECTED_UPSTREAM_RESPONSE'});
    return json(200, {success:true, bridge:'TEO_VISITOR_BRIDGE_V1', engine:data.engine, status:'READY'});
  } catch { return json(502, {error:'UPSTREAM_UNAVAILABLE'}); }
}
