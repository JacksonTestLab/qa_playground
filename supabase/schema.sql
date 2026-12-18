-- ============================================================================
-- QA Lab: Controle de Produtos — Schema Supabase (PostgreSQL)
-- Execute este script no SQL Editor do seu projeto Supabase.
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. Tabela de Usuários para estudos de autenticação
create table if not exists public.usuarios (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  senha text not null,
  nome text not null default 'Administrador QA',
  created_at timestamptz not null default now()
);

-- Seed do usuário padrão da aplicação original (credenciais.js / credenciais.txt)
insert into public.usuarios (email, senha, nome)
values ('admin@admin.com', 'admin@123', 'Admin QA')
on conflict (email) do nothing;

-- 2. Tabela de Produtos
-- Obs: codigo e quantidade/valor ficam flexíveis (text/numeric) no banco ou validados na API
-- para permitir reproduzir os bugs originais quando o QA Lab estiver com as caixinhas desmarcadas.
create table if not exists public.produtos (
  id uuid primary key default gen_random_uuid(),
  codigo text not null,
  nome text not null,
  quantidade text not null,
  valor text not null,
  data_cadastro text not null,
  created_at timestamptz not null default now()
);

-- 3. Tabela de Controle de Bugs (Caixinhas "Bug Reportado -> Corrigido")
create table if not exists public.qa_bugs (
  id text primary key,
  titulo text not null,
  modulo text not null,
  severidade text not null,
  corrigido boolean not null default false,
  updated_at timestamptz not null default now()
);

insert into public.qa_bugs (id, titulo, modulo, severidade, corrigido) values
  ('BUG-01', 'Bypass de autenticação na tela e API de Produtos + credenciais expostas', 'Login / Produtos / API', 'Crítica', false),
  ('BUG-02', 'Login não aplica trim e trata campos com espaços como inválidos', 'Login / API', 'Média', false),
  ('BUG-03', 'Botões Criar e Sair exigem duplo clique e Salvar não fecha o modal', 'Produtos (UI)', 'Crítica', false),
  ('BUG-04', 'Botões Editar e Excluir na tabela não funcionam (e PUT/DELETE retornam 501)', 'Produtos / API', 'Alta', false),
  ('BUG-05', 'Link Voltar na barra de navegação não retorna ao Login nem encerra sessão', 'Produtos (UI)', 'Média', false),
  ('BUG-06', 'Cabeçalhos da tabela com mistura de idiomas (nome, Value, Create date)', 'Produtos (UI)', 'Baixa', false),
  ('BUG-07', 'Quantidade e Valor aceitam letras, símbolos, zero e números negativos', 'Produtos / API', 'Alta', false),
  ('BUG-08', 'Permite código duplicado e campos preenchidos apenas com espaços', 'Produtos / API', 'Média', false),
  ('BUG-09', 'Botão X do alerta não fecha o aviso e X do modal não limpa os campos', 'Produtos (UI)', 'Média', false),
  ('BUG-10', 'Produtos cadastrados na UI não recarregam após atualizar a página (F5)', 'Produtos (UI)', 'Alta', false)
on conflict (id) do nothing;

-- 4. Tabela opcional de sessões (útil em serverless Vercel)
create table if not exists public.sessoes (
  token text primary key,
  email text not null,
  created_at timestamptz not null default now()
);

-- Desabilitar RLS apenas neste laboratório de estudos se usar ANON_KEY,
-- ou mantenha SERVICE_ROLE_KEY no servidor.
alter table public.usuarios disable row level security;
alter table public.produtos disable row level security;
alter table public.qa_bugs disable row level security;
alter table public.sessoes disable row level security;
