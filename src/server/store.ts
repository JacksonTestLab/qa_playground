import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { INITIAL_BUGS, type BugItem, type ProdutoRecord } from '../shared/qaData.ts';

interface LocalState {
  produtos: ProdutoRecord[];
  bugs: Record<string, boolean>;
  sessions: Record<string, string>;
}

const DEFAULT_USER = {
  email: process.env.QA_DEFAULT_EMAIL || 'admin@admin.com',
  senha: process.env.QA_DEFAULT_PASSWORD || 'admin@123',
};

function getSupabaseClient(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL?.trim();
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    process.env.SUPABASE_ANON_KEY?.trim();
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

// Local fallback persistence for immediate preview / local runs without Supabase credentials
const STORE_PATH = path.resolve(process.env.VERCEL ? '/tmp' : process.cwd(), '.qa-lab-state.json');

const memoryFallback: LocalState = {
  produtos: [],
  bugs: Object.fromEntries(INITIAL_BUGS.map((b) => [b.id, false])),
  sessions: {},
};

function readLocalState(): LocalState {
  try {
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<LocalState>;
      return {
        produtos: Array.isArray(parsed.produtos) ? parsed.produtos : [],
        bugs: {
          ...Object.fromEntries(INITIAL_BUGS.map((b) => [b.id, false])),
          ...(parsed.bugs || {}),
        },
        sessions: parsed.sessions || {},
      };
    }
  } catch {
    // Fallback to in-memory store if disk read fails
  }
  return memoryFallback;
}

function writeLocalState(state: LocalState): void {
  memoryFallback.produtos = state.produtos;
  memoryFallback.bugs = state.bugs;
  memoryFallback.sessions = state.sessions;
  try {
    fs.writeFileSync(STORE_PATH, JSON.stringify(state, null, 2), 'utf-8');
  } catch {
    // Ignore read-only filesystem environments
  }
}

export function isSupabaseEnabled(): boolean {
  return getSupabaseClient() !== null;
}

export async function verifyCredentials(email: string, senha: string): Promise<boolean> {
  const sb = getSupabaseClient();
  if (sb) {
    const { data, error } = await sb
      .from('usuarios')
      .select('email, senha')
      .eq('email', email.toLowerCase())
      .maybeSingle();

    if (!error && data) {
      return data.senha === senha;
    }
  }
  return email.toLowerCase() === DEFAULT_USER.email && senha === DEFAULT_USER.senha;
}

export async function createSession(email: string): Promise<string> {
  const token = `qa_${crypto.randomBytes(20).toString('hex')}`;
  const sb = getSupabaseClient();
  if (sb) {
    await sb.from('sessoes').insert({ token, email });
    return token;
  }
  const state = readLocalState();
  state.sessions[token] = email;
  writeLocalState(state);
  return token;
}

export async function validateSession(token: string | undefined): Promise<string | null> {
  if (!token) return null;
  const sb = getSupabaseClient();
  if (sb) {
    const { data, error } = await sb
      .from('sessoes')
      .select('email')
      .eq('token', token)
      .maybeSingle();
    if (!error && data) return data.email as string;
    return null;
  }
  const state = readLocalState();
  return state.sessions[token] || null;
}

export async function deleteSession(token: string | undefined): Promise<void> {
  if (!token) return;
  const sb = getSupabaseClient();
  if (sb) {
    await sb.from('sessoes').delete().eq('token', token);
    return;
  }
  const state = readLocalState();
  delete state.sessions[token];
  writeLocalState(state);
}

export async function listBugs(): Promise<BugItem[]> {
  const sb = getSupabaseClient();
  if (sb) {
    const { data, error } = await sb.from('qa_bugs').select('id, corrigido');
    if (!error && data) {
      const map = new Map<string, boolean>(data.map((r) => [r.id as string, Boolean(r.corrigido)]));
      return INITIAL_BUGS.map((bug) => ({
        ...bug,
        corrigido: map.get(bug.id) ?? false,
      }));
    }
  }
  const state = readLocalState();
  return INITIAL_BUGS.map((bug) => ({
    ...bug,
    corrigido: Boolean(state.bugs[bug.id]),
  }));
}

export async function setBugFixed(bugId: string, corrigido: boolean): Promise<BugItem | null> {
  const exists = INITIAL_BUGS.find((b) => b.id === bugId);
  if (!exists) return null;

  const sb = getSupabaseClient();
  if (sb) {
    await sb
      .from('qa_bugs')
      .upsert(
        {
          id: exists.id,
          titulo: exists.titulo,
          modulo: exists.modulo,
          severidade: exists.severidade,
          corrigido,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'id' }
      );
    return { ...exists, corrigido };
  }

  const state = readLocalState();
  state.bugs[bugId] = corrigido;
  writeLocalState(state);
  return { ...exists, corrigido };
}

export async function resetAllBugs(): Promise<BugItem[]> {
  const sb = getSupabaseClient();
  if (sb) {
    for (const bug of INITIAL_BUGS) {
      await sb
        .from('qa_bugs')
        .upsert(
          {
            id: bug.id,
            titulo: bug.titulo,
            modulo: bug.modulo,
            severidade: bug.severidade,
            corrigido: false,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'id' }
        );
    }
    return INITIAL_BUGS.map((b) => ({ ...b, corrigido: false }));
  }

  const state = readLocalState();
  for (const bug of INITIAL_BUGS) {
    state.bugs[bug.id] = false;
  }
  writeLocalState(state);
  return INITIAL_BUGS.map((b) => ({ ...b, corrigido: false }));
}

export async function isBugFixed(bugId: string): Promise<boolean> {
  const bugs = await listBugs();
  return Boolean(bugs.find((b) => b.id === bugId)?.corrigido);
}

export async function listProdutos(): Promise<ProdutoRecord[]> {
  const sb = getSupabaseClient();
  if (sb) {
    const { data, error } = await sb
      .from('produtos')
      .select('id, codigo, nome, quantidade, valor, data_cadastro, created_at')
      .order('created_at', { ascending: true });
    if (!error && data) {
      return data.map((row) => ({
        id: String(row.id),
        codigo: String(row.codigo),
        nome: String(row.nome),
        quantidade: String(row.quantidade),
        valor: String(row.valor),
        dataCadastro: String(row.data_cadastro),
        createdAt: String(row.created_at),
      }));
    }
  }
  return readLocalState().produtos;
}

export async function createProduto(input: Omit<ProdutoRecord, 'id' | 'createdAt'>): Promise<ProdutoRecord> {
  const sb = getSupabaseClient();
  if (sb) {
    const { data, error } = await sb
      .from('produtos')
      .insert({
        codigo: input.codigo,
        nome: input.nome,
        quantidade: input.quantidade,
        valor: input.valor,
        data_cadastro: input.dataCadastro,
      })
      .select('id, codigo, nome, quantidade, valor, data_cadastro, created_at')
      .single();

    if (!error && data) {
      return {
        id: String(data.id),
        codigo: String(data.codigo),
        nome: String(data.nome),
        quantidade: String(data.quantidade),
        valor: String(data.valor),
        dataCadastro: String(data.data_cadastro),
        createdAt: String(data.created_at),
      };
    }
  }

  const state = readLocalState();
  const record: ProdutoRecord = {
    id: crypto.randomUUID(),
    codigo: input.codigo,
    nome: input.nome,
    quantidade: input.quantidade,
    valor: input.valor,
    dataCadastro: input.dataCadastro,
    createdAt: new Date().toISOString(),
  };
  state.produtos.push(record);
  writeLocalState(state);
  return record;
}

export async function updateProduto(
  id: string,
  input: Omit<ProdutoRecord, 'id' | 'createdAt'>
): Promise<ProdutoRecord | null> {
  const sb = getSupabaseClient();
  if (sb) {
    const { data, error } = await sb
      .from('produtos')
      .update({
        codigo: input.codigo,
        nome: input.nome,
        quantidade: input.quantidade,
        valor: input.valor,
        data_cadastro: input.dataCadastro,
      })
      .eq('id', id)
      .select('id, codigo, nome, quantidade, valor, data_cadastro, created_at')
      .maybeSingle();

    if (error || !data) return null;
    return {
      id: String(data.id),
      codigo: String(data.codigo),
      nome: String(data.nome),
      quantidade: String(data.quantidade),
      valor: String(data.valor),
      dataCadastro: String(data.data_cadastro),
      createdAt: String(data.created_at),
    };
  }

  const state = readLocalState();
  const idx = state.produtos.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  const updated: ProdutoRecord = {
    ...state.produtos[idx],
    codigo: input.codigo,
    nome: input.nome,
    quantidade: input.quantidade,
    valor: input.valor,
    dataCadastro: input.dataCadastro,
  };
  state.produtos[idx] = updated;
  writeLocalState(state);
  return updated;
}

export async function deleteProduto(id: string): Promise<boolean> {
  const sb = getSupabaseClient();
  if (sb) {
    const { data, error } = await sb
      .from('produtos')
      .delete()
      .eq('id', id)
      .select('id');
    return !error && Array.isArray(data) && data.length > 0;
  }

  const state = readLocalState();
  const before = state.produtos.length;
  state.produtos = state.produtos.filter((p) => p.id !== id);
  if (state.produtos.length === before) return false;
  writeLocalState(state);
  return true;
}
