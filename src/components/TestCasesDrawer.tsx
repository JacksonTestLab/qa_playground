import { useEffect, useState } from 'react';
import { CheckSquare, Eye, EyeOff, RotateCcw, X } from 'lucide-react';
import { QA_TEST_CASES, type BugItem, type TestCaseItem } from '../shared/qaData.ts';

type TestStatus = '' | 'Passou' | 'Falhou' | 'Bloqueado';

interface TestCaseProgress {
  executed: boolean;
  actualResult: string;
  status: TestStatus;
  reportedBugId: string;
}

type ProgressMap = Record<string, TestCaseProgress>;

const STORAGE_KEY = 'qa_playground_test_cases_progress_v1';
const MODULES: TestCaseItem['modulo'][] = ['Login', 'Produtos', 'API', 'Regressão'];

function loadProgress(): ProgressMap {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as ProgressMap;
    }
  } catch {
    // Ignore storage parse errors
  }
  return {};
}

interface TestCasesDrawerProps {
  open: boolean;
  onClose: () => void;
  bugs: BugItem[];
}

export function TestCasesDrawer({ open, onClose, bugs }: TestCasesDrawerProps) {
  const [progress, setProgress] = useState<ProgressMap>(loadProgress);
  const [activeModule, setActiveModule] = useState<'Todos' | TestCaseItem['modulo']>('Todos');
  const [gabaritoConfirm, setGabaritoConfirm] = useState(false);
  const [gabaritoVisible, setGabaritoVisible] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  if (!open) return null;

  const totalCases = QA_TEST_CASES.length;
  const executedCount = QA_TEST_CASES.filter((ct) => progress[ct.id]?.executed).length;
  const percent = totalCases > 0 ? Math.round((executedCount / totalCases) * 100) : 0;

  function updateEntry(id: string, patch: Partial<TestCaseProgress>) {
    setProgress((prev) => {
      const current: TestCaseProgress = prev[id] || {
        executed: false,
        actualResult: '',
        status: '',
        reportedBugId: '',
      };
      return {
        ...prev,
        [id]: { ...current, ...patch },
      };
    });
  }

  function handleClearProgress() {
    setProgress({});
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  }

  const modulesToRender = activeModule === 'Todos' ? MODULES : [activeModule];

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/40"
      role="dialog"
      aria-modal="true"
      aria-label="Casos de Teste - Checklist de QA"
    >
      <div className="flex h-full w-full max-w-3xl flex-col border-l border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Casos de Teste
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              <span className="font-mono-tabular font-semibold text-slate-800">
                {executedCount} de {totalCases}
              </span>{' '}
              casos executados ({percent}%)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-blue-600"
            aria-label="Fechar casos de teste"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="border-b border-slate-200 bg-slate-50 px-6 py-3.5 space-y-3">
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full bg-blue-600 transition-all duration-200"
              style={{ width: `${percent}%` }}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-200/70 p-1">
              {(['Todos', ...MODULES] as const).map((mod) => (
                <button
                  key={mod}
                  type="button"
                  onClick={() => setActiveModule(mod)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                    activeModule === mod
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {mod}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {!gabaritoVisible && !gabaritoConfirm && (
                <button
                  type="button"
                  onClick={() => setGabaritoConfirm(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-500 transition-colors hover:border-slate-300 hover:text-slate-800 whitespace-nowrap"
                >
                  <Eye className="h-3.5 w-3.5" />
                  Ver gabarito
                </button>
              )}

              {gabaritoConfirm && !gabaritoVisible && (
                <div className="flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs">
                  <span className="text-amber-900">Revelar respostas?</span>
                  <button
                    type="button"
                    onClick={() => {
                      setGabaritoVisible(true);
                      setGabaritoConfirm(false);
                    }}
                    className="font-semibold text-amber-900 underline hover:text-amber-950"
                  >
                    Confirmar
                  </button>
                  <span className="text-amber-400">/</span>
                  <button
                    type="button"
                    onClick={() => setGabaritoConfirm(false)}
                    className="text-slate-600 hover:text-slate-900"
                  >
                    Cancelar
                  </button>
                </div>
              )}

              {gabaritoVisible && (
                <button
                  type="button"
                  onClick={() => setGabaritoVisible(false)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap"
                >
                  <EyeOff className="h-3.5 w-3.5" />
                  Ocultar gabarito
                </button>
              )}

              <button
                type="button"
                onClick={handleClearProgress}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Limpar progresso
              </button>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-8">
          {modulesToRender.map((mod) => {
            const items = QA_TEST_CASES.filter((ct) => ct.modulo === mod);
            const modDone = items.filter((ct) => progress[ct.id]?.executed).length;

            return (
              <section key={mod} className="space-y-4">
                <div className="flex items-baseline justify-between border-b border-slate-200 pb-2">
                  <h3 className="font-display text-base font-semibold text-slate-900">
                    Módulo: {mod}
                  </h3>
                  <span className="font-mono-tabular text-xs text-slate-500">
                    {modDone}/{items.length} executados
                  </span>
                </div>

                <div className="space-y-4">
                  {items.map((ct) => {
                    const entry: TestCaseProgress = progress[ct.id] || {
                      executed: false,
                      actualResult: '',
                      status: '',
                      reportedBugId: '',
                    };
                    const linkedBug = ct.bugId
                      ? bugs.find((b) => b.id === ct.bugId)
                      : null;

                    return (
                      <div
                        key={ct.id}
                        className="rounded-xl border border-slate-200 bg-white p-4 space-y-3"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <label
                            htmlFor={`exec-${ct.id}`}
                            className="flex cursor-pointer items-start gap-3 min-w-0 flex-1"
                          >
                            <input
                              id={`exec-${ct.id}`}
                              type="checkbox"
                              checked={entry.executed}
                              onChange={(e) =>
                                updateEntry(ct.id, { executed: e.target.checked })
                              }
                              className="mt-1 h-4 w-4 shrink-0 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                            />
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                                <span className="font-mono-tabular font-semibold text-slate-800">
                                  {ct.id}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span>{ct.tipo}</span>
                                <span aria-hidden="true">·</span>
                                <span>{ct.severidadePrioridade}</span>
                              </div>
                              <p className="mt-0.5 text-sm font-semibold text-slate-900">
                                {ct.titulo}
                              </p>
                            </div>
                          </label>

                          {entry.status && (
                            <span
                              className={`text-xs font-semibold ${
                                entry.status === 'Passou'
                                  ? 'text-emerald-700'
                                  : entry.status === 'Falhou'
                                    ? 'text-red-700'
                                    : 'text-amber-700'
                              }`}
                            >
                              {entry.status}
                            </span>
                          )}
                        </div>

                        <div className="grid grid-cols-1 gap-2 text-xs text-slate-600 sm:grid-cols-2">
                          <div>
                            <span className="font-semibold text-slate-700">Pré-condições: </span>
                            {ct.preCondicoes}
                          </div>
                          <div>
                            <span className="font-semibold text-slate-700">Massa de dados: </span>
                            <span className="font-mono-tabular">{ct.massaDados}</span>
                          </div>
                        </div>

                        <div className="text-xs text-slate-700 space-y-1">
                          <span className="font-semibold text-slate-800">Passos:</span>
                          <ol className="list-decimal pl-5 space-y-0.5 text-slate-600">
                            {ct.passos.map((passo, idx) => (
                              <li key={idx}>{passo}</li>
                            ))}
                          </ol>
                        </div>

                        <div className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-700">
                          <span className="font-semibold text-slate-800">Resultado Esperado: </span>
                          {ct.resultadoEsperado}
                        </div>

                        {gabaritoVisible && (
                          <div className="rounded-lg border border-slate-200 bg-slate-100 px-3 py-2 text-xs text-slate-700">
                            <span className="font-semibold text-slate-900">Gabarito: </span>
                            {ct.bugId ? (
                              <span>
                                Caso ligado ao{' '}
                                <strong className="font-mono-tabular">{ct.bugId}</strong>{' '}
                                ({linkedBug?.corrigido ? 'Bug marcado como corrigido — deve passar' : 'Bug ativo — deve falhar até corrigir'}).
                              </span>
                            ) : (
                              <span>Deve passar sempre (comportamento esperado OK).</span>
                            )}
                          </div>
                        )}

                        <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-12">
                          <div className="sm:col-span-6">
                            <label
                              htmlFor={`result-${ct.id}`}
                              className="block text-xs font-medium text-slate-700"
                            >
                              Resultado Obtido
                            </label>
                            <input
                              id={`result-${ct.id}`}
                              type="text"
                              value={entry.actualResult}
                              onChange={(e) =>
                                updateEntry(ct.id, { actualResult: e.target.value })
                              }
                              placeholder="Descreva o que aconteceu ao testar..."
                              className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                            />
                          </div>

                          <div className="sm:col-span-3">
                            <label
                              htmlFor={`status-${ct.id}`}
                              className="block text-xs font-medium text-slate-700"
                            >
                              Status
                            </label>
                            <select
                              id={`status-${ct.id}`}
                              value={entry.status}
                              onChange={(e) =>
                                updateEntry(ct.id, {
                                  status: e.target.value as TestStatus,
                                })
                              }
                              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                            >
                              <option value="">Pendente</option>
                              <option value="Passou">Passou</option>
                              <option value="Falhou">Falhou</option>
                              <option value="Bloqueado">Bloqueado</option>
                            </select>
                          </div>

                          <div className="sm:col-span-3">
                            <label
                              htmlFor={`bug-${ct.id}`}
                              className="block text-xs font-medium text-slate-700"
                            >
                              Bug relacionado
                            </label>
                            <input
                              id={`bug-${ct.id}`}
                              type="text"
                              value={entry.reportedBugId}
                              onChange={(e) =>
                                updateEntry(ct.id, { reportedBugId: e.target.value })
                              }
                              placeholder="Ex: BUG-02"
                              className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono-tabular text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>

        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-6 py-3">
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
            <CheckSquare className="h-3.5 w-3.5" />
            Progresso salvo localmente neste navegador
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}
