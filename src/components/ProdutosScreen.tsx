import { useCallback, useEffect, useRef, useState } from 'react';
import { Bug, Plus, X } from 'lucide-react';
import type { BugItem, ProdutoRecord } from '../shared/qaData.ts';

interface ProdutosScreenProps {
  token: string | null;
  bugs: BugItem[];
  onVoltarLogin: () => void;
  onOpenQaLab: () => void;
}

export function ProdutosScreen({
  token,
  bugs,
  onVoltarLogin,
  onOpenQaLab,
}: ProdutosScreenProps) {
  const [produtos, setProdutos] = useState<ProdutoRecord[]>([]);
  const [loadingList, setLoadingList] = useState(false);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [codigo, setCodigo] = useState('');
  const [nome, setNome] = useState('');
  const [quantidade, setQuantidade] = useState('');
  const [valor, setValor] = useState('');
  const [dataCadastro, setDataCadastro] = useState('');
  const [alertaModal, setAlertaModal] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Replicates BUG-03 double-click registration behavior from original produtos.js
  const openArmedRef = useRef(false);
  const closeArmedRef = useRef(false);

  const bugFixed = useCallback(
    (id: string) => Boolean(bugs.find((b) => b.id === id)?.corrigido),
    [bugs]
  );

  const bug01Fixed = bugFixed('BUG-01');
  const bug03Fixed = bugFixed('BUG-03');
  const bug04Fixed = bugFixed('BUG-04');
  const bug05Fixed = bugFixed('BUG-05');
  const bug06Fixed = bugFixed('BUG-06');
  const bug07Fixed = bugFixed('BUG-07');
  const bug08Fixed = bugFixed('BUG-08');
  const bug09Fixed = bugFixed('BUG-09');
  const bug10Fixed = bugFixed('BUG-10');

  const fixedCount = bugs.filter((b) => b.corrigido).length;

  const fetchProdutos = useCallback(async () => {
    if (!bug10Fixed) {
      // BUG-10 active: original produtos.js does not load persisted products on mount/reload
      return;
    }

    setLoadingList(true);
    try {
      const headers: HeadersInit = {};
      if (token) headers.Authorization = `Bearer ${token}`;
      const res = await fetch('/api/produtos', { headers });
      if (res.status === 401 && bug01Fixed) {
        onVoltarLogin();
        return;
      }
      if (res.ok) {
        const data = (await res.json()) as { produtos: ProdutoRecord[] };
        setProdutos(data.produtos || []);
      }
    } finally {
      setLoadingList(false);
    }
  }, [bug01Fixed, bug10Fixed, onVoltarLogin, token]);

  useEffect(() => {
    fetchProdutos();
  }, [fetchProdutos]);

  function limparCampos() {
    setCodigo('');
    setNome('');
    setQuantidade('');
    setValor('');
    setDataCadastro('');
    setAlertaModal(null);
    setEditingId(null);
  }

  function handleCriarClick() {
    if (!bug03Fixed) {
      // Replicates BUG-03: 1st click only attaches listener; 2nd click opens modal
      if (!openArmedRef.current) {
        openArmedRef.current = true;
        return;
      }
      openArmedRef.current = false;
    }
    setEditingId(null);
    setModalOpen(true);
  }

  function handleSairClick() {
    if (!bug03Fixed) {
      // Replicates BUG-03: 1st click clears fields and registers close handler; 2nd click closes
      limparCampos();
      if (!closeArmedRef.current) {
        closeArmedRef.current = true;
        return;
      }
      closeArmedRef.current = false;
    } else {
      limparCampos();
    }
    setModalOpen(false);
  }

  function handleHeaderCloseModal() {
    if (bug09Fixed) {
      limparCampos();
    }
    setModalOpen(false);
  }

  function handleAlertClose() {
    if (!bug09Fixed) {
      // Replicates BUG-09: document.querySelector("button.close") hits modal header close, not alert close!
      return;
    }
    setAlertaModal(null);
  }

  async function handleSalvar() {
    // Original Produto.modeloValido()
    if (!codigo || !nome || !quantidade || !valor || !dataCadastro) {
      setAlertaModal('Todos os campos são obrigatórios para o cadastro!');
      return;
    }

    if (bug08Fixed && (!codigo.trim() || !nome.trim() || !quantidade.trim() || !valor.trim() || !dataCadastro.trim())) {
      setAlertaModal('Os campos não podem conter apenas espaços em branco.');
      return;
    }

    if (bug07Fixed) {
      const qtdNum = Number(quantidade.trim());
      const valNum = Number(valor.trim().replace(',', '.'));
      if (!Number.isInteger(qtdNum) || qtdNum <= 0) {
        setAlertaModal('Quantidade deve ser um número inteiro maior que zero.');
        return;
      }
      if (Number.isNaN(valNum) || !Number.isFinite(valNum) || valNum <= 0) {
        setAlertaModal('Valor deve ser um número positivo maior que zero.');
        return;
      }
    }

    if (bug08Fixed) {
      const dup = produtos.some(
        (p) =>
          p.id !== editingId &&
          p.codigo.trim().toLowerCase() === codigo.trim().toLowerCase()
      );
      if (dup) {
        setAlertaModal(`Já existe um produto cadastrado com o código "${codigo.trim()}".`);
        return;
      }
    }

    setSaving(true);
    try {
      const payload = {
        codigo: bug08Fixed ? codigo.trim() : codigo,
        nome: bug08Fixed ? nome.trim() : nome,
        quantidade: bug08Fixed ? quantidade.trim() : quantidade,
        valor: bug08Fixed ? valor.trim() : valor,
        dataCadastro: bug08Fixed ? dataCadastro.trim() : dataCadastro,
      };

      const headers: HeadersInit = { 'Content-Type': 'application/json' };
      if (token) headers.Authorization = `Bearer ${token}`;

      if (editingId && bug04Fixed) {
        const res = await fetch(`/api/produtos/${editingId}`, {
          method: 'PUT',
          headers,
          body: JSON.stringify(payload),
        });
        const data = (await res.json()) as { produto?: ProdutoRecord; message?: string };
        if (!res.ok || !data.produto) {
          setAlertaModal(data.message || 'Erro ao atualizar produto.');
          return;
        }
        setProdutos((prev) => prev.map((p) => (p.id === editingId ? data.produto! : p)));
      } else {
        const res = await fetch('/api/produtos', {
          method: 'POST',
          headers,
          body: JSON.stringify(payload),
        });
        const data = (await res.json()) as { produto?: ProdutoRecord; message?: string };
        if (!res.ok || !data.produto) {
          setAlertaModal(data.message || 'Erro ao cadastrar produto.');
          return;
        }
        setProdutos((prev) => [...prev, data.produto!]);
      }

      limparCampos();
      if (bug03Fixed) {
        setModalOpen(false);
      } else {
        // Replicates BUG-03: Salvar calls fecharModalProdutos() which only registers click handler and leaves modal open!
        closeArmedRef.current = true;
      }
    } catch {
      setAlertaModal('Erro de comunicação com o servidor.');
    } finally {
      setSaving(false);
    }
  }

  function handleEditarRow(item: ProdutoRecord) {
    if (!bug04Fixed) {
      // BUG-04 active: Edit button has no event handler in original produtos.js
      return;
    }
    setEditingId(item.id);
    setCodigo(item.codigo);
    setNome(item.nome);
    setQuantidade(item.quantidade);
    setValor(item.valor);
    setDataCadastro(item.dataCadastro);
    setAlertaModal(null);
    setModalOpen(true);
  }

  async function handleExcluirRow(id: string) {
    if (!bug04Fixed) {
      // BUG-04 active: Delete button has no event handler in original produtos.js
      return;
    }
    const headers: HeadersInit = {};
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await fetch(`/api/produtos/${id}`, {
      method: 'DELETE',
      headers,
    });
    if (res.ok) {
      setProdutos((prev) => prev.filter((p) => p.id !== id));
    }
  }

  async function handleVoltarClick(e: React.MouseEvent<HTMLAnchorElement>) {
    e.preventDefault();
    if (!bug05Fixed) {
      // BUG-05 active: href="#" does nothing
      return;
    }
    if (token) {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
    }
    onVoltarLogin();
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="border-b border-slate-200 bg-slate-900 text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-6 py-4">
          <a
            href="#produtos"
            onClick={(e) => e.preventDefault()}
            className="navbar-brand font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            Controle de produtos
          </a>

          <nav className="flex items-center gap-6 text-sm font-medium text-slate-300">
            <a
              id="link-voltar"
              href="#"
              onClick={handleVoltarClick}
              className="nav-link transition-colors hover:text-white whitespace-nowrap shrink-0"
            >
              Voltar
            </a>
            <a
              href="/api-docs"
              target="_blank"
              rel="noreferrer"
              className="hidden sm:inline transition-colors hover:text-white whitespace-nowrap shrink-0"
            >
              Swagger API
            </a>
            <a
              href="/api/qa/test-cases.csv"
              download="Controle_de_produtos_V2.csv"
              className="hidden sm:inline transition-colors hover:text-white whitespace-nowrap shrink-0"
            >
              Planilha QA
            </a>
          </nav>

          <button
            type="button"
            onClick={onOpenQaLab}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-medium text-slate-100 transition-colors hover:bg-slate-700 whitespace-nowrap shrink-0"
          >
            <Bug className="h-3.5 w-3.5 text-amber-400" />
            QA Lab ({fixedCount}/{bugs.length})
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-8">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
              Produtos Cadastrados
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Gerencie os itens do estoque ou valide cenários usando o QA Lab.
            </p>
          </div>
          <button
            id="btn-adicionar"
            type="button"
            onClick={handleCriarClick}
            className="btn btn-primary inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" />
            Criar
          </button>
        </div>

        <div className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="table table-hover w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="px-4 py-3.5">Código</th>
                  <th className="px-4 py-3.5">{bug06Fixed ? 'Nome' : 'nome'}</th>
                  <th className="px-4 py-3.5 text-right">Quantidade</th>
                  <th className="px-4 py-3.5 text-right">{bug06Fixed ? 'Valor' : 'Value'}</th>
                  <th className="px-4 py-3.5">{bug06Fixed ? 'Data de Cadastro' : 'Create date'}</th>
                  <th className="px-4 py-3.5 text-right">{bug06Fixed ? 'Ações' : ''}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {loadingList ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-sm text-slate-500">
                      Carregando produtos...
                    </td>
                  </tr>
                ) : produtos.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-sm text-slate-500">
                      Nenhum produto na tabela. Clique em <strong>Criar</strong> para adicionar.
                    </td>
                  </tr>
                ) : (
                  produtos.map((produto) => (
                    <tr key={produto.id} className="transition-colors hover:bg-slate-50">
                      <td className="px-4 py-3 font-mono-tabular font-medium text-slate-900">
                        {produto.codigo}
                      </td>
                      <td className="px-4 py-3 text-slate-800">{produto.nome}</td>
                      <td className="px-4 py-3 text-right font-mono-tabular text-slate-700">
                        {produto.quantidade}
                      </td>
                      <td className="px-4 py-3 text-right font-mono-tabular text-slate-700">
                        {produto.valor}
                      </td>
                      <td className="px-4 py-3 font-mono-tabular text-slate-600">
                        {produto.dataCadastro}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleEditarRow(produto)}
                          className="btn btn-link text-sm font-medium text-blue-600 hover:underline"
                        >
                          Editar
                        </button>
                        <span className="mx-1.5 text-slate-300">/</span>
                        <button
                          type="button"
                          onClick={() => handleExcluirRow(produto.id)}
                          className="btn btn-link text-sm font-medium text-red-600 hover:underline"
                        >
                          Excluir
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Modal #cadastro-produto */}
      <div
        id="cadastro-produto"
        className={`modal fixed inset-0 z-40 flex items-center justify-center bg-slate-950/50 px-4 ${
          modalOpen ? '' : 'hidden'
        }`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-produto-titulo"
      >
        <div className="modal-dialog w-full max-w-[700px] rounded-xl border border-slate-200 bg-white shadow-xl">
          <div className="modal-header flex items-center justify-between border-b border-slate-200 px-6 py-4">
            <h4 id="modal-produto-titulo" className="modal-title font-display text-lg font-semibold text-slate-900">
              {editingId ? 'Editar Produto' : 'Produto'}
            </h4>
            <button
              id="btn-modal-close"
              type="button"
              className="close rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
              onClick={handleHeaderCloseModal}
              aria-label="Fechar modal"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="modal-body space-y-4 px-6 py-5">
            <div
              className={`alert alert-danger relative rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-center text-sm text-red-700 ${
                alertaModal ? '' : 'esconder'
              }`}
              role="alert"
            >
              <button
                type="button"
                className="close absolute right-2.5 top-2.5 rounded p-1 text-red-500 transition-colors hover:bg-red-100 hover:text-red-800"
                onClick={handleAlertClose}
                aria-label="Fechar alerta"
              >
                <X className="h-4 w-4" />
              </button>
              <span id="mensagem" className="pr-5 block">
                {alertaModal || 'Todos os campos são obrigatórios!'}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
              <div className="sm:col-span-4 space-y-1.5">
                <label htmlFor="codigo" className="block text-sm font-medium text-slate-700">
                  Código
                </label>
                <input
                  id="codigo"
                  type="text"
                  value={codigo}
                  onChange={(e) => setCodigo(e.target.value)}
                  className="form-control w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
              </div>
              <div className="sm:col-span-8 space-y-1.5">
                <label htmlFor="nome" className="block text-sm font-medium text-slate-700">
                  Nome
                </label>
                <input
                  id="nome"
                  type="text"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  className="form-control w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
              <div className="sm:col-span-4 space-y-1.5">
                <label htmlFor="quantidade" className="block text-sm font-medium text-slate-700">
                  Quantidade
                </label>
                <input
                  id="quantidade"
                  type="text"
                  value={quantidade}
                  onChange={(e) => setQuantidade(e.target.value)}
                  className="form-control w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
              </div>
              <div className="sm:col-span-4 space-y-1.5">
                <label htmlFor="valor" className="block text-sm font-medium text-slate-700">
                  Valor
                </label>
                <input
                  id="valor"
                  type="text"
                  value={valor}
                  onChange={(e) => setValor(e.target.value)}
                  className="form-control w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
              </div>
              <div className="sm:col-span-4 space-y-1.5">
                <label htmlFor="data" className="block text-sm font-medium text-slate-700">
                  Data cadastro
                </label>
                <input
                  id="data"
                  type="date"
                  value={dataCadastro}
                  onChange={(e) => setDataCadastro(e.target.value)}
                  className="form-control w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
              </div>
            </div>
          </div>

          <div className="modal-footer flex items-center justify-end gap-2.5 border-t border-slate-200 px-6 py-4">
            <button
              id="btn-salvar"
              type="button"
              disabled={saving}
              onClick={handleSalvar}
              className="btn btn-primary rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
            >
              {saving ? 'Salvando...' : 'Salvar'}
            </button>
            <button
              id="btn-sair"
              type="button"
              onClick={handleSairClick}
              className="btn btn-light rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              Sair
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
