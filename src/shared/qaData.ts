export interface BugItem {
  id: string;
  titulo: string;
  modulo: string;
  severidade: 'Crítica' | 'Alta' | 'Média' | 'Baixa';
  prioridade: 'P0' | 'P1' | 'P2' | 'P3';
  comportamentoBug: string;
  comportamentoCorrigido: string;
  corrigido: boolean;
}

export interface ProdutoRecord {
  id: string;
  codigo: string;
  nome: string;
  quantidade: string;
  valor: string;
  dataCadastro: string;
  createdAt?: string;
}

export interface TestCaseV2 {
  id: string;
  modulo: string;
  titulo: string;
  tipo: 'Funcional' | 'Negativo' | 'Valor Limite' | 'Segurança' | 'Usabilidade' | 'API';
  preCondicoes: string;
  massaDados: string;
  passos: string;
  resultadoEsperado: string;
  resultadoObtidoInicial: string;
  statusInicial: 'Passou' | 'Falhou';
  severidadePrioridade: string;
  bugRelacionado: string;
}

export const INITIAL_BUGS: BugItem[] = [
  {
    id: 'BUG-01',
    titulo: 'Bypass de autenticação na tela/API de Produtos e credenciais expostas',
    modulo: 'Login / Produtos / API',
    severidade: 'Crítica',
    prioridade: 'P0',
    comportamentoBug:
      'Acessar a tela de Produtos diretamente (ou chamar /api/produtos sem token) funciona sem login; credenciais admin@admin.com / admin@123 ficam expostas.',
    comportamentoCorrigido:
      'Tela de Produtos exige sessão autenticada (redireciona para Login) e API /api/produtos exige header Authorization Bearer válido (401 sem token).',
    corrigido: false,
  },
  {
    id: 'BUG-02',
    titulo: 'Login não aplica trim e trata espaços em branco como credencial inválida',
    modulo: 'Login / API',
    severidade: 'Média',
    prioridade: 'P2',
    comportamentoBug:
      'Digitar apenas espaços ("   ") exibe "E-mail ou senha inválidos" em vez de campo obrigatório, e " admin@admin.com " falha no login.',
    comportamentoCorrigido:
      'Aplica .trim() nos campos: espaços vazios retornam "Informe usuário e senha, os campos não podem ser brancos." e espaços nas pontas do e-mail são removidos.',
    corrigido: false,
  },
  {
    id: 'BUG-03',
    titulo: 'Botões Criar e Sair exigem duplo clique e Salvar não fecha o modal',
    modulo: 'Produtos (UI)',
    severidade: 'Crítica',
    prioridade: 'P0',
    comportamentoBug:
      '1º clique em "Criar" apenas registra o evento e não abre o modal; 1º clique em "Sair" não fecha o modal; clicar em "Salvar" mantém o modal aberto.',
    comportamentoCorrigido:
      '1 clique em "Criar" abre o modal imediatamente; 1 clique em "Sair" fecha o modal; "Salvar" com dados válidos fecha o modal automaticamente.',
    corrigido: false,
  },
  {
    id: 'BUG-04',
    titulo: 'Botões Editar e Excluir da tabela não funcionam (e PUT/DELETE retornam 501)',
    modulo: 'Produtos / API',
    severidade: 'Alta',
    prioridade: 'P1',
    comportamentoBug:
      'Clicar em "Editar" ou "Excluir" na tabela não executa nenhuma ação e os endpoints PUT/DELETE /api/produtos/:id retornam 501 Not Implemented.',
    comportamentoCorrigido:
      '"Editar" abre o modal preenchido para atualizar o item (PUT 200) e "Excluir" remove o item da tabela e do banco (DELETE 200).',
    corrigido: false,
  },
  {
    id: 'BUG-05',
    titulo: 'Link "Voltar" na barra de navegação não retorna ao Login nem encerra sessão',
    modulo: 'Produtos (UI)',
    severidade: 'Média',
    prioridade: 'P2',
    comportamentoBug:
      'O link "Voltar" aponta para "#" e mantém o usuário na tela de Controle de Produtos.',
    comportamentoCorrigido:
      'Clicar em "Voltar" encerra a sessão no servidor (logout) e redireciona o usuário para a Tela de Login.',
    corrigido: false,
  },
  {
    id: 'BUG-06',
    titulo: 'Cabeçalhos da tabela com mistura de idiomas (nome, Value, Create date)',
    modulo: 'Produtos (UI)',
    severidade: 'Baixa',
    prioridade: 'P3',
    comportamentoBug:
      'A tabela exibe cabeçalhos inconsistentes: "Código", "nome" (minúsculo), "Quantidade", "Value", "Create date".',
    comportamentoCorrigido:
      'Padroniza os cabeçalhos em português: "Código", "Nome", "Quantidade", "Valor", "Data de Cadastro".',
    corrigido: false,
  },
  {
    id: 'BUG-07',
    titulo: 'Quantidade e Valor aceitam letras, símbolos, zero e números negativos',
    modulo: 'Produtos / API',
    severidade: 'Alta',
    prioridade: 'P1',
    comportamentoBug:
      'Campos aceitam valores como "abc", "-10", "0" ou "@#$" tanto no modal quanto em POST /api/produtos.',
    comportamentoCorrigido:
      'Valida Quantidade como inteiro positivo (> 0) e Valor como número positivo (> 0), bloqueando textos/negativos na UI e retornando 400 na API.',
    corrigido: false,
  },
  {
    id: 'BUG-08',
    titulo: 'Permite cadastrar código duplicado e campos preenchidos apenas com espaços',
    modulo: 'Produtos / API',
    severidade: 'Média',
    prioridade: 'P2',
    comportamentoBug:
      'Permite salvar múltiplos produtos com o mesmo Código e aceita strings contendo apenas espaços ("   ").',
    comportamentoCorrigido:
      'Rejeita código duplicado (409 Conflict na API / alerta no modal) e rejeita campos preenchidos apenas com espaços.',
    corrigido: false,
  },
  {
    id: 'BUG-09',
    titulo: 'Botão X do alerta não fecha o aviso e X do modal não limpa os campos',
    modulo: 'Produtos (UI)',
    severidade: 'Média',
    prioridade: 'P2',
    comportamentoBug:
      'Clicar no "×" do alerta de erro dentro do modal não fecha o alerta; fechar o modal pelo "×" superior mantém campos e erro anterior ao reabrir.',
    comportamentoCorrigido:
      'Botão "×" do alerta fecha o alerta corretamente e fechar pelo "×" do modal limpa os campos e esconde qualquer alerta aberto.',
    corrigido: false,
  },
  {
    id: 'BUG-10',
    titulo: 'Produtos cadastrados na UI não permanecem visíveis após recarregar a página (F5)',
    modulo: 'Produtos (UI)',
    severidade: 'Alta',
    prioridade: 'P1',
    comportamentoBug:
      'Na interface, o cadastro apenas adiciona na tabela em memória da aba sem carregar os registros salvos ao recarregar a página.',
    comportamentoCorrigido:
      'Produtos são gravados e carregados automaticamente do banco (Supabase/API) sempre que a tela de Produtos é aberta ou recarregada.',
    corrigido: false,
  },
];

export const QA_TEST_CASES_V2: TestCaseV2[] = [
  {
    id: 'CT-001',
    modulo: 'Login',
    titulo: 'Login com credenciais válidas',
    tipo: 'Funcional',
    preCondicoes: 'Estar na Tela de Login; usuário admin@admin.com cadastrado.',
    massaDados: 'email: admin@admin.com | senha: admin@123',
    passos: '1. Preencher campo E-mail. 2. Preencher campo Senha. 3. Clicar em Entrar.',
    resultadoEsperado: 'Usuário autenticado e redirecionado para a tela Controle de Produtos.',
    resultadoObtidoInicial: 'Redireciona para Controle de Produtos com ?teste=123.',
    statusInicial: 'Passou',
    severidadePrioridade: 'Crítica / P0',
    bugRelacionado: '-',
  },
  {
    id: 'CT-002',
    modulo: 'Login',
    titulo: 'Login com campos em branco',
    tipo: 'Negativo',
    preCondicoes: 'Estar na Tela de Login.',
    massaDados: 'email: "" | senha: ""',
    passos: '1. Manter E-mail e Senha vazios. 2. Clicar em Entrar.',
    resultadoEsperado: 'Exibir alerta "Informe usuário e senha, os campos não podem ser brancos." e permanecer no Login.',
    resultadoObtidoInicial: 'Exibe alerta corretamente.',
    statusInicial: 'Passou',
    severidadePrioridade: 'Alta / P1',
    bugRelacionado: '-',
  },
  {
    id: 'CT-003',
    modulo: 'Login',
    titulo: 'Login com e-mail ou senha inválidos',
    tipo: 'Negativo',
    preCondicoes: 'Estar na Tela de Login.',
    massaDados: 'email: errado@admin.com | senha: 123',
    passos: '1. Informar e-mail ou senha incorretos. 2. Clicar em Entrar.',
    resultadoEsperado: 'Exibir alerta "E-mail ou senha inválidos" e impedir acesso.',
    resultadoObtidoInicial: 'Exibe alerta "E-mail ou senha inválidos".',
    statusInicial: 'Passou',
    severidadePrioridade: 'Alta / P1',
    bugRelacionado: '-',
  },
  {
    id: 'CT-004',
    modulo: 'Login',
    titulo: 'Login preenchido apenas com espaços em branco ou espaço nas extremidades',
    tipo: 'Negativo',
    preCondicoes: 'Estar na Tela de Login.',
    massaDados: 'Caso A: "   " / "   " | Caso B: " admin@admin.com " / "admin@123"',
    passos: '1. Inserir espaços em branco nos campos. 2. Clicar em Entrar.',
    resultadoEsperado: 'Caso A: exibir erro de campos em branco. Caso B: aplicar trim no e-mail e autenticar.',
    resultadoObtidoInicial: 'Caso A exibe "E-mail ou senha inválidos"; Caso B falha no login.',
    statusInicial: 'Falhou',
    severidadePrioridade: 'Média / P2',
    bugRelacionado: 'BUG-02',
  },
  {
    id: 'CT-005',
    modulo: 'Login / Segurança',
    titulo: 'Bloqueio de acesso direto à tela de Produtos sem autenticação',
    tipo: 'Segurança',
    preCondicoes: 'Usuário não logado (sem sessão/token ativo).',
    massaDados: 'URL direta /produtos',
    passos: '1. Abrir navegador sem efetuar login. 2. Acessar diretamente a rota /produtos.',
    resultadoEsperado: 'Sistema bloqueia o acesso e redireciona para a Tela de Login.',
    resultadoObtidoInicial: 'Tela de Produtos abre normalmente sem login.',
    statusInicial: 'Falhou',
    severidadePrioridade: 'Crítica / P0',
    bugRelacionado: 'BUG-01',
  },
  {
    id: 'CT-006',
    modulo: 'Produtos (UI)',
    titulo: 'Abertura do modal de cadastro no primeiro clique em "Criar"',
    tipo: 'Funcional',
    preCondicoes: 'Estar na tela de Controle de Produtos.',
    massaDados: 'N/A',
    passos: '1. Clicar exatamente 1 vez no botão Criar (#btn-adicionar).',
    resultadoEsperado: 'Modal #cadastro-produto abre imediatamente no 1º clique.',
    resultadoObtidoInicial: '1º clique não abre o modal; exige um 2º clique.',
    statusInicial: 'Falhou',
    severidadePrioridade: 'Crítica / P0',
    bugRelacionado: 'BUG-03',
  },
  {
    id: 'CT-007',
    modulo: 'Produtos (UI)',
    titulo: 'Fechamento do modal no primeiro clique em "Sair" e após "Salvar"',
    tipo: 'Funcional',
    preCondicoes: 'Modal #cadastro-produto aberto.',
    massaDados: 'codigo: 001, nome: Mouse, quantidade: 5, valor: 89.90, data: 2026-12-18',
    passos: '1. Clicar 1x em Sair (ou preencher e clicar 1x em Salvar).',
    resultadoEsperado: 'Modal fecha imediatamente no 1º clique e após salvar com sucesso.',
    resultadoObtidoInicial: 'Modal permanece aberto após Salvar e exige 2 cliques em Sair.',
    statusInicial: 'Falhou',
    severidadePrioridade: 'Crítica / P0',
    bugRelacionado: 'BUG-03',
  },
  {
    id: 'CT-008',
    modulo: 'Produtos (UI)',
    titulo: 'Validação de campos obrigatórios ao salvar produto vazio',
    tipo: 'Negativo',
    preCondicoes: 'Modal de produto aberto.',
    massaDados: 'Todos os campos vazios',
    passos: '1. Deixar ao menos um campo vazio. 2. Clicar em Salvar.',
    resultadoEsperado: 'Exibir alerta "Todos os campos são obrigatórios para o cadastro!" e não inserir linha.',
    resultadoObtidoInicial: 'Exibe alerta corretamente.',
    statusInicial: 'Passou',
    severidadePrioridade: 'Alta / P1',
    bugRelacionado: '-',
  },
  {
    id: 'CT-009',
    modulo: 'Produtos',
    titulo: 'Cadastro de produto com dados válidos e persistência após reload (F5)',
    tipo: 'Funcional',
    preCondicoes: 'Usuário logado na tela de Produtos.',
    massaDados: 'codigo: P-100, nome: Teclado Mecânico, quantidade: 10, valor: 250.00, data: 2026-12-18',
    passos: '1. Abrir modal e cadastrar produto válido. 2. Recarregar a página (F5).',
    resultadoEsperado: 'Produto aparece na tabela e continua listado após F5.',
    resultadoObtidoInicial: 'Produto aparece na tabela local, mas desaparece ao recarregar a página.',
    statusInicial: 'Falhou',
    severidadePrioridade: 'Alta / P1',
    bugRelacionado: 'BUG-10',
  },
  {
    id: 'CT-010',
    modulo: 'Produtos',
    titulo: 'Bloqueio de letras, símbolos, zero e negativos em Quantidade e Valor',
    tipo: 'Valor Limite',
    preCondicoes: 'Modal de produto aberto.',
    massaDados: 'quantidade: "abc" ou "-5" ou "0" | valor: "-10" ou "xyz" ou "0"',
    passos: '1. Preencher Código, Nome e Data válidos. 2. Informar letras/negativos/zero em Quantidade ou Valor. 3. Clicar em Salvar.',
    resultadoEsperado: 'Sistema rejeita os valores inválidos com mensagem clara e impede o cadastro.',
    resultadoObtidoInicial: 'Sistema permite cadastrar quantidade="abc" e valor="-10".',
    statusInicial: 'Falhou',
    severidadePrioridade: 'Alta / P1',
    bugRelacionado: 'BUG-07',
  },
  {
    id: 'CT-011',
    modulo: 'Produtos',
    titulo: 'Bloqueio de código duplicado e campos contendo apenas espaços',
    tipo: 'Negativo',
    preCondicoes: 'Produto com código P-100 já cadastrado.',
    massaDados: 'codigo: P-100 (duplicado) | nome: "   "',
    passos: '1. Tentar cadastrar novo produto com código P-100 ou com nome só de espaços. 2. Clicar em Salvar.',
    resultadoEsperado: 'Sistema impede duplicidade de código e rejeita campos com apenas espaços.',
    resultadoObtidoInicial: 'Permite múltiplos produtos com código P-100 e aceita "   ".',
    statusInicial: 'Falhou',
    severidadePrioridade: 'Média / P2',
    bugRelacionado: 'BUG-08',
  },
  {
    id: 'CT-012',
    modulo: 'Produtos',
    titulo: 'Edição de produto existente pela tabela',
    tipo: 'Funcional',
    preCondicoes: 'Existir ao menos 1 produto na tabela.',
    massaDados: 'Alterar nome para "Teclado Pro" e quantidade para 15',
    passos: '1. Clicar no botão Editar da linha do produto. 2. Alterar campos. 3. Clicar em Salvar.',
    resultadoEsperado: 'Modal abre com dados atuais e, ao salvar, atualiza a linha e o banco.',
    resultadoObtidoInicial: 'Botão Editar não executa nenhuma ação.',
    statusInicial: 'Falhou',
    severidadePrioridade: 'Alta / P1',
    bugRelacionado: 'BUG-04',
  },
  {
    id: 'CT-013',
    modulo: 'Produtos',
    titulo: 'Exclusão de produto existente pela tabela',
    tipo: 'Funcional',
    preCondicoes: 'Existir ao menos 1 produto na tabela.',
    massaDados: 'Produto selecionado na tabela',
    passos: '1. Clicar no botão Excluir da linha do produto.',
    resultadoEsperado: 'Produto é removido da tabela e do banco de dados.',
    resultadoObtidoInicial: 'Botão Excluir não executa nenhuma ação.',
    statusInicial: 'Falhou',
    severidadePrioridade: 'Alta / P1',
    bugRelacionado: 'BUG-04',
  },
  {
    id: 'CT-014',
    modulo: 'Produtos (UI)',
    titulo: 'Fechar alerta pelo botão X interno e limpar formulário ao fechar modal pelo X',
    tipo: 'Usabilidade',
    preCondicoes: 'Modal aberto com alerta de erro visível e campos parcialmente preenchidos.',
    massaDados: 'codigo: 999 (outros vazios)',
    passos: '1. Clicar em Salvar para exibir erro. 2. Clicar no X do alerta. 3. Fechar modal pelo X superior e reabrir.',
    resultadoEsperado: 'X do alerta fecha somente o alerta; reabrir modal traz campos e alertas limpos.',
    resultadoObtidoInicial: 'X do alerta não fecha o aviso e reabrir o modal mantém dados e erro anteriores.',
    statusInicial: 'Falhou',
    severidadePrioridade: 'Média / P2',
    bugRelacionado: 'BUG-09',
  },
  {
    id: 'CT-015',
    modulo: 'Produtos (UI)',
    titulo: 'Navegação do link "Voltar" e encerramento de sessão (Logout)',
    tipo: 'Funcional',
    preCondicoes: 'Usuário autenticado na tela de Produtos.',
    massaDados: 'N/A',
    passos: '1. Clicar no link Voltar na barra superior.',
    resultadoEsperado: 'Sessão encerrada e usuário redirecionado para a Tela de Login.',
    resultadoObtidoInicial: 'Link aponta para "#" e não faz logout nem redireciona.',
    statusInicial: 'Falhou',
    severidadePrioridade: 'Média / P2',
    bugRelacionado: 'BUG-05',
  },
  {
    id: 'CT-016',
    modulo: 'Produtos (UI)',
    titulo: 'Padronização de idioma e capitalização dos cabeçalhos da tabela',
    tipo: 'Usabilidade',
    preCondicoes: 'Estar na tela de Controle de Produtos.',
    massaDados: 'N/A',
    passos: '1. Inspecionar os títulos das colunas da tabela.',
    resultadoEsperado: 'Colunas padronizadas em português: Código, Nome, Quantidade, Valor, Data de Cadastro.',
    resultadoObtidoInicial: 'Exibe "Código", "nome", "Quantidade", "Value", "Create date".',
    statusInicial: 'Falhou',
    severidadePrioridade: 'Baixa / P3',
    bugRelacionado: 'BUG-06',
  },
  {
    id: 'CT-017',
    modulo: 'API REST',
    titulo: 'POST /api/auth/login retorna token Bearer com credenciais válidas',
    tipo: 'API',
    preCondicoes: 'API ativa e acessível no Postman.',
    massaDados: '{"email":"admin@admin.com","senha":"admin@123"}',
    passos: '1. Enviar POST /api/auth/login com JSON válido.',
    resultadoEsperado: 'Status 200 OK com token JWT/sessão no corpo.',
    resultadoObtidoInicial: 'Retorna 200 OK com token válido.',
    statusInicial: 'Passou',
    severidadePrioridade: 'Crítica / P0',
    bugRelacionado: '-',
  },
  {
    id: 'CT-018',
    modulo: 'API REST / Segurança',
    titulo: 'GET /api/produtos sem header Authorization deve retornar 401',
    tipo: 'API',
    preCondicoes: 'Requisição sem token Bearer no Postman.',
    massaDados: 'Sem header Authorization',
    passos: '1. Enviar GET /api/produtos sem autenticação.',
    resultadoEsperado: 'Status 401 Unauthorized.',
    resultadoObtidoInicial: 'Retorna 200 OK expondo a lista de produtos sem autenticação.',
    statusInicial: 'Falhou',
    severidadePrioridade: 'Crítica / P0',
    bugRelacionado: 'BUG-01',
  },
  {
    id: 'CT-019',
    modulo: 'API REST',
    titulo: 'POST /api/produtos deve validar tipos numéricos (> 0) e código único',
    tipo: 'API',
    preCondicoes: 'Token válido obtido no login.',
    massaDados: '{"codigo":"P-100","nome":"Teste","quantidade":"-2","valor":"abc","dataCadastro":"2026-12-18"}',
    passos: '1. Enviar POST /api/produtos com valores inválidos e depois código duplicado.',
    resultadoEsperado: 'Retornar 400 Bad Request para valores inválidos e 409 Conflict para duplicidade.',
    resultadoObtidoInicial: 'Retorna 201 Created aceitando dados inválidos e duplicados.',
    statusInicial: 'Falhou',
    severidadePrioridade: 'Alta / P1',
    bugRelacionado: 'BUG-07, BUG-08',
  },
  {
    id: 'CT-020',
    modulo: 'API REST',
    titulo: 'PUT e DELETE /api/produtos/:id devem atualizar e excluir produto',
    tipo: 'API',
    preCondicoes: 'Produto criado previamente via POST /api/produtos.',
    massaDados: 'ID do produto criado',
    passos: '1. Enviar PUT /api/produtos/:id. 2. Enviar DELETE /api/produtos/:id.',
    resultadoEsperado: 'Ambos retornam 200 OK refletindo alteração e remoção.',
    resultadoObtidoInicial: 'Retornam 501 Not Implemented.',
    statusInicial: 'Falhou',
    severidadePrioridade: 'Alta / P1',
    bugRelacionado: 'BUG-04',
  },
];

export function generateTestCasesCsv(): string {
  const headers = [
    'ID',
    'Módulo / Tela',
    'Título do Caso de Teste',
    'Tipo de Teste',
    'Pré-condições',
    'Dados de Teste (Massa)',
    'Passos para Execução',
    'Resultado Esperado',
    'Resultado Obtido (Estado Inicial)',
    'Status Inicial',
    'Severidade / Prioridade',
    'ID do Bug Relacionado',
  ];

  const escapeCsv = (val: string) => `"${String(val).replace(/"/g, '""')}"`;

  const rows = QA_TEST_CASES_V2.map((ct) =>
    [
      ct.id,
      ct.modulo,
      ct.titulo,
      ct.tipo,
      ct.preCondicoes,
      ct.massaDados,
      ct.passos,
      ct.resultadoEsperado,
      ct.resultadoObtidoInicial,
      ct.statusInicial,
      ct.severidadePrioridade,
      ct.bugRelacionado,
    ]
      .map(escapeCsv)
      .join(';')
  );

  // UTF-8 BOM + semicolon separator for clean direct opening in Portuguese Excel
  return '\uFEFF' + [headers.map(escapeCsv).join(';'), ...rows].join('\r\n');
}
