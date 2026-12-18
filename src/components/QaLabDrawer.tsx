import { Bug, Download, ExternalLink, RotateCcw, X } from 'lucide-react';
import type { BugItem } from '../shared/qaData.ts';

interface QaLabDrawerProps {
  open: boolean;
  onClose: () => void;
  bugs: BugItem[];
  storageMode: 'supabase' | 'local-fallback';
  loading: boolean;
  onToggleBug: (bugId: string, corrigido: boolean) => Promise<void>;
  onResetAll: () => Promise<void>;
}

export function QaLabDrawer({
  open,
  onClose,
  bugs,
  storageMode,
  loading,
  onToggleBug,
  onResetAll,
}: QaLabDrawerProps) {
  if (!open) return null;

  const fixedCount = bugs.filter((b) => b.corrigido).length;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 transition-opacity"
      role="dialog"
      aria-modal="true"
      aria-label="Painel QA Lab - Controle de Bugs"
    >
      <div className="flex h-full w-full max-w-lg flex-col border-l border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              QA Lab · Controle de Bugs
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              <span className="font-mono-tabular">{fixedCount}/{bugs.length}</span> corrigidos
              {' · '}
              <span>Banco: {storageMode === 'supabase' ? 'Supabase' : 'Local'}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-blue-600"
            aria-label="Fechar painel QA Lab"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="border-b border-slate-200 bg-slate-50 px-6 py-3">
          <p className="text-xs leading-relaxed text-slate-600">
            Caixinha <strong>desmarcada</strong> mantém o bug ativo para estudo (testes falham).
            Ao reportar e <strong>marcar</strong> a caixinha, a correção entra no ar imediatamente na tela e na API.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <a
              href="/api-docs"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:text-slate-900 whitespace-nowrap"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Swagger UI
            </a>
            <a
              href="/openapi.json"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:text-slate-900 whitespace-nowrap"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              OpenAPI (Postman)
            </a>
            <a
              href="/api/qa/test-cases.csv"
              download="Controle_de_produtos_V2.csv"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:text-slate-900 whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              Planilha QA V2 (.csv)
            </a>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-slate-200 px-6">
          {bugs.map((bug) => (
            <label
              key={bug.id}
              htmlFor={`bug-toggle-${bug.id}`}
              className="flex cursor-pointer items-start gap-3.5 py-4 transition-colors hover:bg-slate-50/70"
            >
              <input
                id={`bug-toggle-${bug.id}`}
                type="checkbox"
                checked={bug.corrigido}
                disabled={loading}
                onChange={(e) => onToggleBug(bug.id, e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono-tabular font-semibold text-slate-800">{bug.id}</span>
                  <span aria-hidden="true">·</span>
                  <span>{bug.modulo}</span>
                  <span aria-hidden="true">·</span>
                  <span>{bug.severidade}</span>
                  <span aria-hidden="true">·</span>
                  <span className={bug.corrigido ? 'font-medium text-emerald-700' : 'font-medium text-amber-700'}>
                    {bug.corrigido ? 'Corrigido' : 'Bug ativo'}
                  </span>
                </div>
                <p className="mt-1 text-sm font-medium text-slate-900">{bug.titulo}</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {bug.corrigido ? bug.comportamentoCorrigido : bug.comportamentoBug}
                </p>
              </div>
            </label>
          ))}
        </div>

        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-6 py-3.5">
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
            <Bug className="h-3.5 w-3.5" />
            Sincronizado com a API
          </span>
          <button
            type="button"
            onClick={onResetAll}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 disabled:opacity-50 whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Resetar todos os bugs
          </button>
        </div>
      </div>
    </div>
  );
}
