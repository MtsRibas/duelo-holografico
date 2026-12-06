// Feedback dos jogadores (Cloudflare Pages Functions + KV "FB").
// POST: o jogo envia um feedback.  GET/PATCH/DELETE: painel do dono (cabeçalho x-painel = PAINEL_SENHA).
const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET,POST,PATCH,DELETE,OPTIONS',
  'access-control-allow-headers': 'content-type,x-painel',
  'access-control-max-age': '86400',
};
const J = (o, st = 200) => new Response(JSON.stringify(o), {
  status: st, headers: { ...CORS, 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
});
const CATS = ['bug', 'ideia', 'outro'];
const str = (v, n) => String(v ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, n);

async function sha(t) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
}
async function isAdmin(req, env) {
  const k = req.headers.get('x-painel') || '';
  if (!env.PAINEL_SENHA || k.length < 8) return false;
  const [a, b] = await Promise.all([sha(k), sha(env.PAINEL_SENHA)]);
  let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

export const onRequestOptions = () => new Response(null, { status: 204, headers: CORS });

export async function onRequestPost({ request, env }) {
  if (!env.FB) return J({ ok: false, e: 'indisponivel' }, 503);
  if ((+request.headers.get('content-length') || 0) > 8000) return J({ ok: false, e: 'grande' }, 413);
  let b; try { b = await request.json(); } catch { return J({ ok: false, e: 'json' }, 400); }
  if (b && b.hp) return J({ ok: true });                       // armadilha para robôs
  const t = str(b && b.t, 1500);
  if (t.length < 3) return J({ ok: false, e: 'curto' }, 400);
  // no máximo 1 envio por minuto por conexão (o IP não é guardado: só um resumo que expira em 60 s)
  const rk = 'rl:' + (await sha('hb:' + (request.headers.get('cf-connecting-ip') || 'x'))).slice(0, 24);
  const ck = new Request('https://rl.holobeasts.invalid/' + rk), cache = caches.default;
  if (await cache.match(ck) || await env.FB.get(rk)) return J({ ok: false, e: 'espere' }, 429);
  await cache.put(ck, new Response('1', { headers: { 'cache-control': 'max-age=60' } }));
  await env.FB.put(rk, '1', { expirationTtl: 60 });
  const cat = CATS.includes(b.cat) ? b.cat : 'outro', ts = Date.now();
  const item = { t, cat, ct: str(b.ct, 80), n: str(b.n, 24), v: str(b.v, 8), pl: str(b.pl, 16), sc: str(b.sc, 16), ts };
  const id = `fb:${String(9999999999999 - ts).padStart(13, '0')}:${crypto.randomUUID().slice(0, 8)}`; // mais novo primeiro
  await env.FB.put(id, JSON.stringify(item), { metadata: { cat, ts, lido: 0 } });
  return J({ ok: true });
}

export async function onRequestGet({ request, env }) {
  if (!env.FB) return J({ ok: false, e: 'indisponivel' }, 503);
  if (!(await isAdmin(request, env))) return J({ ok: false, e: 'senha' }, 401);
  const out = []; let cursor;
  do {
    const r = await env.FB.list({ prefix: 'fb:', cursor, limit: 1000 });
    out.push(...r.keys); cursor = r.list_complete ? null : r.cursor;
  } while (cursor && out.length < 3000);
  const items = await Promise.all(out.slice(0, 500).map(async k => {
    const v = await env.FB.get(k.name, 'json');
    return v && { id: k.name, lido: !!(k.metadata && k.metadata.lido), ...v };
  }));
  return J({ ok: true, total: out.length, items: items.filter(Boolean) });
}

export async function onRequestPatch({ request, env }) {
  if (!env.FB) return J({ ok: false, e: 'indisponivel' }, 503);
  if (!(await isAdmin(request, env))) return J({ ok: false, e: 'senha' }, 401);
  const id = new URL(request.url).searchParams.get('id') || '';
  if (!id.startsWith('fb:')) return J({ ok: false, e: 'id' }, 400);
  const r = await env.FB.getWithMetadata(id);
  if (!r.value) return J({ ok: false, e: 'nao existe' }, 404);
  const lido = new URL(request.url).searchParams.get('lido') !== '0';
  await env.FB.put(id, r.value, { metadata: { ...(r.metadata || {}), lido: lido ? 1 : 0 } });
  return J({ ok: true });
}

export async function onRequestDelete({ request, env }) {
  if (!env.FB) return J({ ok: false, e: 'indisponivel' }, 503);
  if (!(await isAdmin(request, env))) return J({ ok: false, e: 'senha' }, 401);
  const id = new URL(request.url).searchParams.get('id') || '';
  if (!id.startsWith('fb:')) return J({ ok: false, e: 'id' }, 400);
  await env.FB.delete(id);
  return J({ ok: true });
}
