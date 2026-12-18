import { useState, type FormEvent } from 'react';
import { Bug, X } from 'lucide-react';
import type { BugItem } from '../shared/qaData.ts';

interface LoginScreenProps {
  bugs: BugItem[];
  onLoginSuccess: (token: string, email: string) => void;
  onOpenControleBugs: () => void;
  onOpenTestCases: () => void;
}

export function LoginScreen({
  bugs,
  onLoginSuccess,
  onOpenControleBugs,
  onOpenTestCases,
}: LoginScreenProps) {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [alerta, setAlerta] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const bug01Fixed = Boolean(bugs.find((b) => b.id === 'BUG-01')?.corrigido);
  const bug02Fixed = Boolean(bugs.find((b) => b.id === 'BUG-02')?.corrigido);
  const loginBugs = bugs.filter((b) => b.screen === 'login');
  const fixedCount = loginBugs.filter((b) => b.corrigido).length;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    const checkEmail = bug02Fixed ? email.trim() : email;
    const checkSenha = bug02Fixed ? senha.trim() : senha;

    if (!checkEmail || !checkSenha) {
      setAlerta('Informe usuário e senha, os campos não podem ser brancos.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, senha }),
      });

      const data = (await res.json()) as { token?: string; email?: string; message?: string };

      if (!res.ok || !data.token) {
        setAlerta(data.message || 'E-mail ou senha inválidos');
        return;
      }

      setAlerta(null);
      onLoginSuccess(data.token, data.email || checkEmail.toLowerCase());
    } catch {
      setAlerta('Erro ao conectar com o servidor.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-6 py-4">
          <span className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
            QA Playground
          </span>
          <nav className="hidden sm:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a
              href="/api-docs"
              target="_blank"
              rel="noreferrer"
              className="transition-colors hover:text-slate-900 whitespace-nowrap shrink-0"
            >
              Swagger API
            </a>
            <button
              type="button"
              onClick={onOpenTestCases}
              className="transition-colors hover:text-slate-900 whitespace-nowrap shrink-0"
            >
              Casos de Teste
            </button>
          </nav>
          <button
            type="button"
            onClick={onOpenControleBugs}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap shrink-0"
          >
            <Bug className="h-3.5 w-3.5 text-blue-600" />
            Controle de Bugs ({fixedCount}/{loginBugs.length})
          </button>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-6 py-12">
        <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-8">
          <form className="form-login space-y-5" onSubmit={handleSubmit} noValidate>
            <div
              className={`alert alert-danger relative rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-center text-sm text-red-700 ${
                alerta ? '' : 'esconder'
              }`}
              role="alert"
            >
              <button
                type="button"
                className="close absolute right-2.5 top-2.5 rounded p-1 text-red-500 transition-colors hover:bg-red-100 hover:text-red-800"
                onClick={() => setAlerta(null)}
                aria-label="Fechar alerta"
              >
                <X className="h-4 w-4" />
              </button>
              <span id="mensagem" className="pr-5 block">
                {alerta || 'E-mail ou senha inválidos'}
              </span>
            </div>

            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
                Login
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Acesse o painel do QA Playground.
              </p>
            </div>

            <div className="form-group space-y-1.5">
              <label htmlFor="email" className="block text-sm font-medium text-slate-700">
                E-mail
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="form-control w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                placeholder="exemplo@gmail.com"
              />
            </div>

            <div className="form-group space-y-1.5">
              <label htmlFor="senha" className="block text-sm font-medium text-slate-700">
                Senha
              </label>
              <input
                id="senha"
                type="password"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                className="form-control w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                placeholder="123456"
              />
            </div>

            <button
              id="btn-entrar"
              type="submit"
              disabled={submitting}
              className="btn btn-primary w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:opacity-50"
            >
              {submitting ? 'Entrando...' : 'Entrar'}
            </button>

            <div className="sm:hidden pt-1 text-center">
              <button
                type="button"
                onClick={onOpenTestCases}
                className="text-xs font-medium text-blue-600 hover:underline"
              >
                Abrir Casos de Teste
              </button>
            </div>

            {!bug01Fixed && (
              <p className="pt-2 text-xs text-slate-500 border-t border-slate-100">
                Credenciais expostas no código original (BUG-01):{' '}
                <span className="font-mono-tabular text-slate-700">admin@admin.com</span> /{' '}
                <span className="font-mono-tabular text-slate-700">admin@123</span>
              </p>
            )}
          </form>
        </div>
      </main>
    </div>
  );
}
