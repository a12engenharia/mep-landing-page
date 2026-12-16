// Página privada com os inscritos das listas de espera.
// Acesso: /api/inscritos?chave=SUA_CHAVE   (a chave fica na variável INSCRITOS_CHAVE da Vercel)
// Planilha: /api/inscritos?chave=SUA_CHAVE&formato=csv  (abre no Google Planilhas ou Excel)
import { list, get } from '@vercel/blob';

export async function GET(request) {
  const url = new URL(request.url);
  const chave = process.env.INSCRITOS_CHAVE;
  if (!chave || url.searchParams.get('chave') !== chave) {
    return new Response('Acesso negado', { status: 401 });
  }

  const leads = [];
  let cursor;
  do {
    const page = await list({ prefix: 'leads/', cursor, limit: 1000 });
    cursor = page.hasMore ? page.cursor : undefined;
    const lidos = await Promise.all(page.blobs.map(async (b) => {
      const r = await get(b.pathname, { access: 'private' });
      return r ? JSON.parse(await new Response(r.stream).text()) : null;
    }));
    leads.push(...lidos.filter(Boolean));
  } while (cursor);
  leads.sort((a, b) => b.data.localeCompare(a.data));

  const filtro = url.searchParams.get('lista');
  const linhas = filtro ? leads.filter((l) => l.lista === filtro) : leads;
  const dataBR = (iso) => new Date(iso).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' });

  if (url.searchParams.get('formato') === 'csv') {
    const esc = (v) => '"' + String(v ?? '').replace(/"/g, '""').replace(/^([=+\-@])/, "'$1") + '"';
    const head = ['Data', 'Lista', 'Nome', 'E-mail', 'WhatsApp', 'Link do WhatsApp', 'Profissão', 'Momento', 'Página de origem', 'Contatado?'];
    const body = linhas.map((l) => [dataBR(l.data), l.lista, l.nome, l.email, l.whatsapp,
      l.whatsapp ? 'https://wa.me/' + l.whatsapp : '', l.profissao, l.momento, l.origem, ''].map(esc).join(','));
    return new Response('﻿' + [head.map(esc).join(','), ...body].join('\r\n'), {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="inscritos-lista-de-espera.csv"',
        'Cache-Control': 'no-store',
      },
    });
  }

  const h = (v) => String(v ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const q = (extra) => '?chave=' + encodeURIComponent(chave) + extra;
  const total = (n) => leads.filter((l) => l.lista === n).length;
  const html = `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Inscritos</title>
<style>body{font-family:-apple-system,Segoe UI,Roboto,sans-serif;margin:0;background:#F6F1E8;color:#1A1714}main{max-width:1100px;margin:0 auto;padding:28px 18px}h1{margin:0 0 6px}.bar{display:flex;flex-wrap:wrap;gap:8px;margin:16px 0}.bar a{padding:9px 14px;border-radius:999px;background:#fff;text-decoration:none;color:inherit;font-weight:600;font-size:14px;border:1.5px solid #ECE4D6}.bar a.on,.bar a.csv{background:#FF6A2B;color:#fff;border-color:#FF6A2B}table{width:100%;border-collapse:collapse;background:#fff;border-radius:14px;overflow:hidden;font-size:14px}th,td{padding:10px 12px;text-align:left;border-bottom:1px solid #ECE4D6;vertical-align:top}th{background:#14110F;color:#fff;font-size:12px;text-transform:uppercase;letter-spacing:.05em}td a{color:#1FAF6B;font-weight:700}.wrap{overflow-x:auto}</style></head>
<body><main><h1>Inscritos nas listas de espera</h1><p>${leads.length} no total · MEP: ${total('MEP')} · Comunidade PP: ${total('Comunidade PP')}</p>
<div class="bar"><a href="${q('')}" class="${filtro ? '' : 'on'}">Todos</a><a href="${q('&lista=MEP')}" class="${filtro === 'MEP' ? 'on' : ''}">MEP</a><a href="${q('&lista=' + encodeURIComponent('Comunidade PP'))}" class="${filtro === 'Comunidade PP' ? 'on' : ''}">Comunidade PP</a><a class="csv" href="${q((filtro ? '&lista=' + encodeURIComponent(filtro) : '') + '&formato=csv')}">Baixar planilha</a></div>
<div class="wrap"><table><tr><th>Data</th><th>Lista</th><th>Nome</th><th>E-mail</th><th>WhatsApp</th><th>Profissão</th><th>Momento</th></tr>
${linhas.map((l) => `<tr><td>${h(dataBR(l.data))}</td><td>${h(l.lista)}</td><td>${h(l.nome)}</td><td>${h(l.email)}</td><td>${l.whatsapp ? `<a href="https://wa.me/${h(l.whatsapp)}" target="_blank" rel="noopener">Abrir conversa</a>` : ''}</td><td>${h(l.profissao)}</td><td>${h(l.momento)}</td></tr>`).join('') || '<tr><td colspan="7">Ninguém ainda.</td></tr>'}
</table></div></main></body></html>`;
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
}
