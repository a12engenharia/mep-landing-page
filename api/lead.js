// Recebe as inscrições das listas de espera (MEP e Comunidade PP) e guarda cada uma
// como um arquivo privado no Vercel Blob do site. Ninguém consegue ler pelo site:
// só a página /api/inscritos, protegida por chave.
import { put, get, del } from '@vercel/blob';

const LISTAS = { mep: 'MEP', comunidade_pp: 'Comunidade PP' };
const txt = (v, n) => String(v ?? '').trim().slice(0, n);

export async function POST(request) {
  let d;
  try { d = await request.json(); } catch { return json({ ok: false }, 400); }
  if (d.site) return json({ ok: true }); // robô (campo escondido preenchido)

  const lista = LISTAS[d.lista];
  const nome = txt(d.nome, 120);
  const email = txt(d.email, 200).toLowerCase();
  if (!lista || nome.length < 2 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return json({ ok: false }, 400);
  }
  let whatsapp = String(d.whatsapp ?? '').replace(/\D/g, '').slice(0, 15);
  if (whatsapp.length === 10 || whatsapp.length === 11) whatsapp = '55' + whatsapp;

  const lead = {
    data: new Date().toISOString(),
    lista,
    nome,
    email,
    whatsapp,
    profissao: txt(d.profissao, 40),
    momento: txt(d.momento, 120),
    origem: txt(d.origem, 200),
  };
  await salvar(lead);
  return json({ ok: true });
}

async function salvar(lead, pasta = 'leads') {
  const id = lead.data.replace(/[:.]/g, '-') + '-' + Math.random().toString(36).slice(2, 8);
  const caminho = `${pasta}/${id}.json`;
  await put(caminho, JSON.stringify(lead), {
    access: 'private',
    contentType: 'application/json',
    addRandomSuffix: false,
  });
  return caminho;
}

// Autoteste: /api/lead?teste=CHAVE grava, lê e apaga uma inscrição de teste (fora da lista real).
export async function GET(request) {
  const chave = process.env.INSCRITOS_CHAVE;
  if (!chave || new URL(request.url).searchParams.get('teste') !== chave) {
    return new Response(null, { status: 405 });
  }
  const caminho = await salvar({ data: new Date().toISOString(), lista: 'teste', nome: 'Teste' }, 'teste');
  const lido = await get(caminho, { access: 'private' });
  const ok = !!lido && JSON.parse(await new Response(lido.stream).text()).nome === 'Teste';
  await del(caminho);
  return json({ ok });
}

function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
}
