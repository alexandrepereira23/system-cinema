// prisma/seed.ts
// Seed usando chamadas HTTP à API já rodando (porta 3000)
// Execute: npx ts-node --transpile-only prisma/seed.ts

import 'dotenv/config';

const BASE = 'http://localhost:3000';

async function post(path: string, body: object, token?: string) {
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(`POST ${path} → ${res.status}: ${JSON.stringify(json)}`);
  return json;
}

async function get(path: string, token: string) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const json = await res.json();
  if (!res.ok) throw new Error(`GET ${path} → ${res.status}: ${JSON.stringify(json)}`);
  return json;
}

async function main() {
  console.log('🌱 Iniciando seed via API...\n');

  // ─── 1. Criar / logar funcionário ────────────────────────────────────────
  // Tenta registrar (ignora se já existe)
  try {
    await post('/auth/register', {
      nome: 'Administrador',
      email: 'admin@cinema.com',
      senha: '123456',
      role: 'FUNCIONARIO',
    });
    console.log('✓ Funcionário criado: admin@cinema.com / 123456');
  } catch {
    console.log('  (Funcionário admin@cinema.com já existe)');
  }

  // Tenta criar cliente de teste
  try {
    await post('/auth/register', {
      nome: 'Cliente Teste',
      email: 'cliente@cinema.com',
      senha: '123456',
      role: 'CLIENTE',
    });
    console.log('✓ Cliente criado: cliente@cinema.com / 123456');
  } catch {
    console.log('  (Cliente cliente@cinema.com já existe)');
  }

  // Login do funcionário para obter token
  const loginRes = await post('/auth/login', {
    email: 'admin@cinema.com',
    senha: '123456',
  });
  const token: string = loginRes.access_token;
  console.log('✓ Login do funcionário OK\n');

  // ─── 2. Gêneros ──────────────────────────────────────────────────────────
  const generos = ['Ação', 'Aventura', 'Drama', 'Comédia', 'Ficção Científica'];
  const generosMap: Record<string, number> = {};
  for (const nome of generos) {
    try {
      const g = await post('/generos', { nome }, token);
      generosMap[nome] = g.id;
    } catch {
      // Pode já existir — pega pela listagem
    }
  }

  // Busca gêneros existentes para garantir IDs
  const todosGeneros: any[] = await (await fetch(`${BASE}/generos`)).json();
  for (const g of todosGeneros) generosMap[g.nome] = g.id;
  console.log(`✓ Gêneros: ${Object.keys(generosMap).join(', ')}`);

  // ─── 3. Filmes ───────────────────────────────────────────────────────────
  const hoje = new Date();
  const em60 = new Date(hoje.getTime() + 60 * 24 * 60 * 60 * 1000);
  const fmtDate = (d: Date) => d.toISOString().slice(0, 10);

  const filmesData = [
    {
      titulo: 'Guardiões da Galáxia Vol. 3',
      sinopse: 'Peter Quill lidera os Guardiões em uma última missão para proteger um dos seus.',
      classificacaoEtaria: '14',
      duracao: 150,
      elenco: 'Chris Pratt, Zoe Saldana, Bradley Cooper',
      generoId: generosMap['Aventura'],
      dataInicioExibicao: fmtDate(hoje),
      dataFinalExibicao: fmtDate(em60),
    },
    {
      titulo: 'Oppenheimer',
      sinopse: 'A história do físico que desenvolveu a primeira bomba atômica.',
      classificacaoEtaria: '16',
      duracao: 180,
      elenco: 'Cillian Murphy, Emily Blunt, Matt Damon',
      generoId: generosMap['Drama'],
      dataInicioExibicao: fmtDate(hoje),
      dataFinalExibicao: fmtDate(em60),
    },
    {
      titulo: 'Missão: Impossível',
      sinopse: 'Ethan Hunt enfrenta uma IA que ameaça o mundo.',
      classificacaoEtaria: '12',
      duracao: 163,
      elenco: 'Tom Cruise, Hayley Atwell, Simon Pegg',
      generoId: generosMap['Ação'],
      dataInicioExibicao: fmtDate(hoje),
      dataFinalExibicao: fmtDate(em60),
    },
  ];

  const filmesIds: number[] = [];
  for (const f of filmesData) {
    try {
      const filme = await post('/filmes', f, token);
      filmesIds.push(filme.id);
    } catch (e: any) {
      console.log(`  (Filme "${f.titulo}" já pode existir: ${e.message})`);
    }
  }

  const todosFilmes: any[] = await (await fetch(`${BASE}/filmes`)).json();
  const filmeMap: Record<string, number> = {};
  for (const f of todosFilmes) filmeMap[f.titulo] = f.id;
  console.log(`✓ Filmes: ${todosFilmes.map((f: any) => f.titulo).join(', ')}`);

  // ─── 4. Salas com Poltronas ───────────────────────────────────────────────
  const salasData = [
    { numero: 1, capacidade: 40, poltronas: Array.from({ length: 40 }, (_, i) => i + 1) },
    { numero: 2, capacidade: 24, poltronas: Array.from({ length: 24 }, (_, i) => i + 1) },
    { numero: 3, capacidade: 16, poltronas: Array.from({ length: 16 }, (_, i) => i + 1) },
  ];

  const salaIds: Record<number, number> = {}; // numero → id
  for (const s of salasData) {
    try {
      const sala = await post('/salas', s, token);
      salaIds[s.numero] = sala.id;
      console.log(`✓ Sala ${s.numero} criada (${s.capacidade} poltronas: 1–${s.capacidade})`);
    } catch {
      console.log(`  (Sala ${s.numero} já existe)`);
    }
  }

  // Busca IDs das salas existentes
  const todasSalas: any[] = await get('/salas', token);
  for (const s of todasSalas) salaIds[s.numero] = s.id;

  // ─── 5. Sessões ───────────────────────────────────────────────────────────
  function horario(diasOffset: number, hora: number, min = 0): string {
    const d = new Date();
    d.setDate(d.getDate() + diasOffset);
    d.setHours(hora, min, 0, 0);
    return d.toISOString();
  }

  const sessoesData = [
    { horarioExibicao: horario(0, 15), filmeId: filmeMap['Guardiões da Galáxia Vol. 3'], salaId: salaIds[1], valorIngresso: 32 },
    { horarioExibicao: horario(0, 20), filmeId: filmeMap['Guardiões da Galáxia Vol. 3'], salaId: salaIds[1], valorIngresso: 38 },
    { horarioExibicao: horario(0, 17), filmeId: filmeMap['Oppenheimer'],                 salaId: salaIds[2], valorIngresso: 28 },
    { horarioExibicao: horario(1, 19, 30), filmeId: filmeMap['Oppenheimer'],             salaId: salaIds[2], valorIngresso: 34 },
    { horarioExibicao: horario(0, 21, 30), filmeId: filmeMap['Missão: Impossível'],      salaId: salaIds[3], valorIngresso: 55 },
    { horarioExibicao: horario(1, 14),  filmeId: filmeMap['Missão: Impossível'],         salaId: salaIds[1], valorIngresso: 42 },
  ];

  let sessoesOk = 0;
  for (const s of sessoesData) {
    if (!s.filmeId || !s.salaId) continue;
    try {
      await post('/sessoes', s, token);
      sessoesOk++;
    } catch (e: any) {
      console.log(`  (Sessão ignorada: ${e.message})`);
    }
  }
  console.log(`✓ ${sessoesOk} sessões criadas (hoje e amanhã)`);

  // ─── 6. Lanches & Combos ─────────────────────────────────────────────────
  const lanchesData = [
    { nome: 'Pipoca Média',       descricao: 'Pipoca salgada ou adocicada tamanho médio', tipo: 'Lanche', valorUnitario: 18 },
    { nome: 'Pipoca Grande',      descricao: 'Pipoca salgada ou adocicada tamanho grande', tipo: 'Lanche', valorUnitario: 24 },
    { nome: 'Refrigerante 500ml', descricao: 'Coca-Cola, Guaraná ou Sprite gelado',        tipo: 'Lanche', valorUnitario: 12 },
    { nome: 'Nachos com Cheddar', descricao: 'Nachos crocantes com molho de cheddar',      tipo: 'Lanche', valorUnitario: 22 },
    { nome: 'Combo Clássico',     descricao: 'Pipoca grande + 2 refrigerantes 500ml',      tipo: 'Combo',  valorUnitario: 44 },
    { nome: 'Combo Premium',      descricao: 'Pipoca grande + nachos + 2 refrigerantes',   tipo: 'Combo',  valorUnitario: 64 },
  ];

  let lanchesOk = 0;
  for (const l of lanchesData) {
    try {
      await post('/lanches', l, token);
      lanchesOk++;
    } catch {
      // já existe
    }
  }
  console.log(`✓ ${lanchesOk} lanches/combos criados`);

  console.log('\n✅ Seed concluído!\n');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('👤 admin@cinema.com    senha: 123456  (FUNCIONARIO)');
  console.log('👤 cliente@cinema.com  senha: 123456  (CLIENTE)');
  console.log('🎬 3 filmes em cartaz');
  console.log('🏛  Sala 1: poltronas 1–40  |  Sala 2: 1–24  |  Sala 3 (VIP): 1–16');
  console.log('🕐 6 sessões (hoje e amanhã)');
  console.log('🍿 6 lanches e combos');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
}

main().catch((e) => {
  console.error('\n❌ Erro no seed:', e.message);
  process.exit(1);
});
