export type BugScreen = 'login' | 'products';

export interface BugItem {
  id: string;
  screen: BugScreen;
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

export interface TestCaseItem {
  id: string;
  modulo: 'Login' | 'Produtos' | 'API' | 'Regressão';
  titulo: string;
  tipo: 'Funcional' | 'Negativo' | 'Valor Limite' | 'Segurança' | 'Usabilidade' | 'API' | 'Regressão';
  preCondicoes: string;
  massaDados: string;
  passos: string[];
  resultadoEsperado: string;
  severidadePrioridade: string;
  bugId: string | null;
}

export const INITIAL_BUGS: BugItem[] = [
  {
    id: 'BUG-01',
    screen: 'login',
    titulo: 'Bypass de autenticação na tela/API de Produtos e credenciais expostas',
    modulo: 'Login / Segurança',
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
    screen: 'login',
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
    screen: 'products',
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
    screen: 'products',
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
    screen: 'products',
    titulo: 'Link "Voltar" na barra de navegação não retorna ao Login nem encerra sessão',
    modulo: 'Produtos (UI)',
    severidade: 'Média',
    prioridade: 'P2',
    comportamentoBug:
      'O link "Voltar" aponta para "#" e mantém o usuário na tela de Produtos.',
    comportamentoCorrigido:
      'Clicar em "Voltar" encerra a sessão no servidor (logout) e redireciona o usuário para a Tela de Login.',
    corrigido: false,
  },
  {
    id: 'BUG-06',
    screen: 'products',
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
    screen: 'products',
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
    screen: 'products',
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
    screen: 'products',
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
    screen: 'products',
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

export const QA_TEST_CASES: TestCaseItem[] = [
  // --- LOGIN ---
  {
    id: 'CT-001',
    modulo: 'Login',
    titulo: 'Login com credenciais válidas',
    tipo: 'Funcional',
    preCondicoes: 'Estar na Tela de Login; usuário admin@admin.com cadastrado.',
    massaDados: 'email: admin@admin.com | senha: admin@123',
    passos: [
      'Preencher o campo E-mail com "admin@admin.com".',
      'Preencher o campo Senha com "admin@123".',
      'Clicar no botão Entrar.',
    ],
    resultadoEsperado: 'Usuário é autenticado e redirecionado para a tela de Produtos.',
    severidadePrioridade: 'Crítica / P0',
    bugId: null,
  },
  {
    id: 'CT-002',
    modulo: 'Login',
    titulo: 'Login com campos em branco',
    tipo: 'Negativo',
    preCondicoes: 'Estar na Tela de Login.',
    massaDados: 'email: "" | senha: ""',
    passos: [
      'Deixar os campos E-mail e Senha vazios.',
      'Clicar no botão Entrar.',
    ],
    resultadoEsperado: 'Exibir alerta "Informe usuário e senha, os campos não podem ser brancos." e permanecer no Login.',
    severidadePrioridade: 'Alta / P1',
    bugId: null,
  },
  {
    id: 'CT-003',
    modulo: 'Login',
    titulo: 'Login com e-mail ou senha inválidos',
    tipo: 'Negativo',
    preCondicoes: 'Estar na Tela de Login.',
    massaDados: 'email: errado@admin.com | senha: 123',
    passos: [
      'Informar um e-mail ou senha incorretos.',
      'Clicar no botão Entrar.',
    ],
    resultadoEsperado: 'Exibir alerta "E-mail ou senha inválidos" e bloquear o acesso.',
    severidadePrioridade: 'Alta / P1',
    bugId: null,
  },
  {
    id: 'CT-004',
    modulo: 'Login',
    titulo: 'Login apenas com espaços ou espaço nas extremidades do e-mail',
    tipo: 'Negativo',
    preCondicoes: 'Estar na Tela de Login.',
    massaDados: 'Caso A: "   " / "   " | Caso B: " admin@admin.com " / "admin@123"',
    passos: [
      'Caso A: preencher apenas espaços nos dois campos e clicar em Entrar.',
      'Caso B: preencher " admin@admin.com " com espaços nas pontas e senha válida, depois clicar em Entrar.',
    ],
    resultadoEsperado: 'Caso A exibe erro de campos em branco; Caso B aplica trim no e-mail e realiza o login.',
    severidadePrioridade: 'Média / P2',
    bugId: 'BUG-02',
  },
  {
    id: 'CT-005',
    modulo: 'Login',
    titulo: 'Tentativa de SQL Injection simples no campo E-mail',
    tipo: 'Segurança',
    preCondicoes: 'Estar na Tela de Login.',
    massaDados: 'email: "\' OR \'1\'=\'1" | senha: "\' OR \'1\'=\'1"',
    passos: [
      'Inserir payload de SQL Injection nos campos E-mail e Senha.',
      'Clicar no botão Entrar.',
    ],
    resultadoEsperado: 'Login é rejeitado com "E-mail ou senha inválidos" sem erro 500 nem bypass.',
    severidadePrioridade: 'Crítica / P0',
    bugId: null,
  },
  {
    id: 'CT-006',
    modulo: 'Login',
    titulo: 'Login com formato de e-mail sem @',
    tipo: 'Negativo',
    preCondicoes: 'Estar na Tela de Login.',
    massaDados: 'email: "admin.com" | senha: "admin@123"',
    passos: [
      'Digitar "admin.com" (sem @) no campo E-mail.',
      'Digitar a senha e clicar em Entrar.',
    ],
    resultadoEsperado: 'Acesso negado com mensagem de credencial inválida sem quebrar a interface.',
    severidadePrioridade: 'Média / P2',
    bugId: null,
  },
  {
    id: 'CT-007',
    modulo: 'Login',
    titulo: 'Login com senha muito longa (250+ caracteres)',
    tipo: 'Valor Limite',
    preCondicoes: 'Estar na Tela de Login.',
    massaDados: 'email: admin@admin.com | senha: string de 260 caracteres "a"',
    passos: [
      'Informar o e-mail válido e colar uma senha com 260 caracteres.',
      'Clicar em Entrar.',
    ],
    resultadoEsperado: 'Aplicação responde normalmente rejeitando o login com "E-mail ou senha inválidos", sem travar.',
    severidadePrioridade: 'Baixa / P3',
    bugId: null,
  },
  {
    id: 'CT-008',
    modulo: 'Login',
    titulo: 'Múltiplas tentativas repetidas de login inválido',
    tipo: 'Segurança',
    preCondicoes: 'Estar na Tela de Login.',
    massaDados: 'email: admin@admin.com | senha: wrong (5 tentativas seguidas)',
    passos: [
      'Submeter o formulário 5 vezes seguidas com senha incorreta.',
      'Observar a resposta da tela e depois tentar login válido.',
    ],
    resultadoEsperado: 'Todas as tentativas inválidas são bloqueadas consistentemente e o sistema permanece estável.',
    severidadePrioridade: 'Média / P2',
    bugId: null,
  },
  {
    id: 'CT-009',
    modulo: 'Login',
    titulo: 'Bloqueio de acesso direto à tela de Produtos sem login',
    tipo: 'Segurança',
    preCondicoes: 'Sessão encerrada / localStorage limpo (usuário não logado).',
    massaDados: 'Acesso direto via URL /produtos.html?teste=123',
    passos: [
      'Limpar o token salvo e acessar diretamente /produtos na barra de endereços.',
      'Verificar se a tela de Produtos carrega.',
    ],
    resultadoEsperado: 'Acesso bloqueado e usuário redirecionado automaticamente para a Tela de Login.',
    severidadePrioridade: 'Crítica / P0',
    bugId: 'BUG-01',
  },
  {
    id: 'CT-010',
    modulo: 'Login',
    titulo: 'Logout pelo link "Voltar" na barra superior',
    tipo: 'Funcional',
    preCondicoes: 'Usuário autenticado na tela de Produtos.',
    massaDados: 'N/A',
    passos: [
      'Clicar no link "Voltar" na barra de navegação superior.',
      'Verificar se retorna ao Login e se o token foi removido.',
    ],
    resultadoEsperado: 'Sessão é encerrada no servidor e o usuário volta para a Tela de Login.',
    severidadePrioridade: 'Média / P2',
    bugId: 'BUG-05',
  },
  {
    id: 'CT-011',
    modulo: 'Login',
    titulo: 'Verificação de sessão expirada ou token inválido',
    tipo: 'Segurança',
    preCondicoes: 'Token inexistente ou adulterado.',
    massaDados: 'Header Authorization: Bearer token_invalido_123',
    passos: [
      'Enviar GET /api/auth/session com um token inválido ou ausente.',
      'Observar o código de retorno.',
    ],
    resultadoEsperado: 'Servidor retorna 401 Unauthorized com authenticated=false.',
    severidadePrioridade: 'Alta / P1',
    bugId: null,
  },

  // --- PRODUTOS ---
  {
    id: 'CT-012',
    modulo: 'Produtos',
    titulo: 'Abertura e fechamento do modal no primeiro clique (Criar, Sair e Salvar)',
    tipo: 'Funcional',
    preCondicoes: 'Estar na tela de Produtos.',
    massaDados: 'codigo: 001, nome: Mouse, quantidade: 5, valor: 89.90, data: 2026-12-18',
    passos: [
      'Clicar 1 única vez no botão "Criar".',
      'Clicar 1 única vez no botão "Sair" e verificar se fecha.',
      'Abrir novamente, preencher os dados e clicar 1 vez em "Salvar".',
    ],
    resultadoEsperado: 'Modal abre no 1º clique em Criar, fecha no 1º clique em Sair e fecha automaticamente após Salvar.',
    severidadePrioridade: 'Crítica / P0',
    bugId: 'BUG-03',
  },
  {
    id: 'CT-013',
    modulo: 'Produtos',
    titulo: 'Validação de campos obrigatórios vazios no modal',
    tipo: 'Negativo',
    preCondicoes: 'Modal de produto aberto.',
    massaDados: 'Todos os campos em branco',
    passos: [
      'Com o modal aberto, deixar um ou mais campos vazios.',
      'Clicar em "Salvar".',
    ],
    resultadoEsperado: 'Exibir alerta "Todos os campos são obrigatórios para o cadastro!" e não adicionar linha.',
    severidadePrioridade: 'Alta / P1',
    bugId: null,
  },
  {
    id: 'CT-014',
    modulo: 'Produtos',
    titulo: 'Cadastro válido e persistência após recarregar a página (F5)',
    tipo: 'Funcional',
    preCondicoes: 'Usuário na tela de Produtos.',
    massaDados: 'codigo: P-100, nome: Teclado Mecânico, quantidade: 10, valor: 250.00, data: 2026-12-18',
    passos: [
      'Cadastrar um produto com todos os campos válidos.',
      'Confirmar que aparece na tabela.',
      'Recarregar a página (F5).',
    ],
    resultadoEsperado: 'Produto continua listado na tabela após o recarregamento da página.',
    severidadePrioridade: 'Alta / P1',
    bugId: 'BUG-10',
  },
  {
    id: 'CT-015',
    modulo: 'Produtos',
    titulo: 'Bloqueio de letras, zero e negativos em Quantidade e Valor',
    tipo: 'Valor Limite',
    preCondicoes: 'Modal de produto aberto.',
    massaDados: 'quantidade: "abc", "-5", "0" | valor: "xyz", "-10", "0"',
    passos: [
      'Preencher Código, Nome e Data válidos.',
      'Informar "-5" ou "abc" em Quantidade, ou "-10" em Valor.',
      'Clicar em "Salvar".',
    ],
    resultadoEsperado: 'Sistema exibe erro de validação e impede o cadastro de valores não positivos ou não numéricos.',
    severidadePrioridade: 'Alta / P1',
    bugId: 'BUG-07',
  },
  {
    id: 'CT-016',
    modulo: 'Produtos',
    titulo: 'Cadastro com valores limite positivos e preço decimal válido',
    tipo: 'Valor Limite',
    preCondicoes: 'Modal de produto aberto.',
    massaDados: 'codigo: LIM-01, nome: Cabo USB, quantidade: 1, valor: 0.01, data: 2026-12-18',
    passos: [
      'Informar quantidade mínima válida (1) e valor decimal mínimo (0.01).',
      'Clicar em "Salvar".',
    ],
    resultadoEsperado: 'Produto é cadastrado com sucesso e exibido corretamente na tabela.',
    severidadePrioridade: 'Média / P2',
    bugId: null,
  },
  {
    id: 'CT-017',
    modulo: 'Produtos',
    titulo: 'Nome com caracteres especiais, emoji e tentativa de XSS (<script>)',
    tipo: 'Segurança',
    preCondicoes: 'Modal de produto aberto.',
    massaDados: 'codigo: XSS-01, nome: "Mouse 🔥 <script>alert(1)</script>", quantidade: 2, valor: 50, data: 2026-12-18',
    passos: [
      'Cadastrar produto usando caracteres especiais, emoji e tag <script> no Nome.',
      'Salvar e observar a renderização na tabela.',
    ],
    resultadoEsperado: 'Texto é exibido como texto seguro na tabela sem executar script no navegador.',
    severidadePrioridade: 'Alta / P1',
    bugId: null,
  },
  {
    id: 'CT-018',
    modulo: 'Produtos',
    titulo: 'Bloqueio de código duplicado e campos com apenas espaços',
    tipo: 'Negativo',
    preCondicoes: 'Existir produto com código "P-100" cadastrado.',
    massaDados: 'codigo: "P-100" (duplicado) | nome: "   "',
    passos: [
      'Tentar cadastrar novo produto com código "P-100".',
      'Tentar cadastrar produto com nome preenchido apenas com espaços ("   ").',
    ],
    resultadoEsperado: 'Sistema bloqueia código duplicado e rejeita campos contendo apenas espaços em branco.',
    severidadePrioridade: 'Média / P2',
    bugId: 'BUG-08',
  },
  {
    id: 'CT-019',
    modulo: 'Produtos',
    titulo: 'Edição e exclusão de produto existente pela tabela',
    tipo: 'Funcional',
    preCondicoes: 'Existir ao menos 1 produto exibido na tabela.',
    massaDados: 'Novo nome: "Teclado Pro", nova quantidade: 15',
    passos: [
      'Clicar em "Editar" na linha do produto, alterar o nome/quantidade e salvar.',
      'Em seguida, clicar em "Excluir" na linha do produto.',
    ],
    resultadoEsperado: 'Edição atualiza o registro na tabela e no banco; Exclusão remove o item da tabela e do banco.',
    severidadePrioridade: 'Alta / P1',
    bugId: 'BUG-04',
  },
  {
    id: 'CT-020',
    modulo: 'Produtos',
    titulo: 'Fechar alerta pelo botão X interno e limpar campos ao fechar modal pelo X',
    tipo: 'Usabilidade',
    preCondicoes: 'Modal aberto com alerta de erro exibido e campos parcialmente preenchidos.',
    massaDados: 'codigo: 999 (demais campos vazios)',
    passos: [
      'Clicar em "Salvar" com campos incompletos para exibir o alerta.',
      'Clicar no "×" dentro do alerta vermelho.',
      'Fechar o modal pelo "×" no canto superior direito e reabrir o modal.',
    ],
    resultadoEsperado: 'O "×" do alerta fecha apenas o alerta; ao reabrir o modal, todos os campos e alertas vêm limpos.',
    severidadePrioridade: 'Média / P2',
    bugId: 'BUG-09',
  },
  {
    id: 'CT-021',
    modulo: 'Produtos',
    titulo: 'Padronização de idioma e capitalização dos cabeçalhos da tabela',
    tipo: 'Usabilidade',
    preCondicoes: 'Estar na tela de Produtos.',
    massaDados: 'N/A',
    passos: [
      'Inspecionar os títulos das colunas da tabela de produtos.',
    ],
    resultadoEsperado: 'Cabeçalhos em português e capitalizados: Código, Nome, Quantidade, Valor, Data de Cadastro, Ações.',
    severidadePrioridade: 'Baixa / P3',
    bugId: 'BUG-06',
  },

  // --- API ---
  {
    id: 'CT-022',
    modulo: 'API',
    titulo: 'POST /api/auth/login retorna 200 com token e 400/401 com dados inválidos',
    tipo: 'API',
    preCondicoes: 'API acessível via Swagger (/api-docs) ou Postman.',
    massaDados: 'Válido: {"email":"admin@admin.com","senha":"admin@123"} | Vazio: {} | Inválido: {"email":"x","senha":"y"}',
    passos: [
      'Enviar POST /api/auth/login com credenciais válidas.',
      'Enviar com payload vazio e depois com credenciais erradas.',
    ],
    resultadoEsperado: 'Retorna 200 com token para válido, 400 para vazio e 401 para credenciais erradas.',
    severidadePrioridade: 'Crítica / P0',
    bugId: null,
  },
  {
    id: 'CT-023',
    modulo: 'API',
    titulo: 'GET /api/produtos sem header Authorization deve retornar 401',
    tipo: 'API',
    preCondicoes: 'Nenhuma autenticação enviada no header.',
    massaDados: 'Sem header Authorization',
    passos: [
      'Enviar requisição GET /api/produtos sem Bearer Token no Postman ou Swagger.',
    ],
    resultadoEsperado: 'API bloqueia a requisição retornando status 401 Unauthorized.',
    severidadePrioridade: 'Crítica / P0',
    bugId: 'BUG-01',
  },
  {
    id: 'CT-024',
    modulo: 'API',
    titulo: 'POST /api/produtos com payload válido retorna 201 Created',
    tipo: 'API',
    preCondicoes: 'Token Bearer obtido no login (se BUG-01 corrigido).',
    massaDados: '{"codigo":"API-01","nome":"Monitor","quantidade":"3","valor":"1200.00","dataCadastro":"2026-12-18"}',
    passos: [
      'Enviar POST /api/produtos com JSON completo e válido.',
      'Verificar o registro retornado e a listagem em GET /api/produtos.',
    ],
    resultadoEsperado: 'Retorna 201 Created com o objeto criado contendo seu UUID.',
    severidadePrioridade: 'Alta / P1',
    bugId: null,
  },
  {
    id: 'CT-025',
    modulo: 'API',
    titulo: 'PUT e DELETE /api/produtos/:id e tratamento de ID inexistente (404)',
    tipo: 'API',
    preCondicoes: 'Produto criado previamente via POST /api/produtos.',
    massaDados: 'ID existente do passo anterior + ID inexistente "nao-existe-999"',
    passos: [
      'Enviar PUT /api/produtos/{id} com dados atualizados.',
      'Enviar DELETE /api/produtos/{id}.',
      'Enviar DELETE /api/produtos/nao-existe-999.',
    ],
    resultadoEsperado: 'PUT e DELETE no ID existente retornam 200 OK; DELETE em ID inexistente retorna 404 Not Found.',
    severidadePrioridade: 'Alta / P1',
    bugId: 'BUG-04',
  },

  // --- REGRESSÃO ---
  {
    id: 'CT-026',
    modulo: 'Regressão',
    titulo: 'Regressão: fluxo de Login válido após correções no sistema',
    tipo: 'Regressão',
    preCondicoes: 'Bugs de Login marcados como corrigidos no painel Controle de Bugs.',
    massaDados: 'email: admin@admin.com | senha: admin@123',
    passos: [
      'Efetuar login com as credenciais válidas.',
      'Confirmar redirecionamento e carregamento da tela de Produtos.',
    ],
    resultadoEsperado: 'Fluxo principal de autenticação continua funcionando sem regressões.',
    severidadePrioridade: 'Crítica / P0',
    bugId: null,
  },
  {
    id: 'CT-027',
    modulo: 'Regressão',
    titulo: 'Regressão: listagem GET /api/produtos com token Bearer válido retorna 200',
    tipo: 'Regressão',
    preCondicoes: 'Usuário autenticado com token Bearer.',
    massaDados: 'Authorization: Bearer <token>',
    passos: [
      'Autenticar em POST /api/auth/login e copiar o token.',
      'Enviar GET /api/produtos informando o Bearer Token.',
    ],
    resultadoEsperado: 'API retorna 200 OK com a lista JSON de produtos.',
    severidadePrioridade: 'Alta / P1',
    bugId: null,
  },
  {
    id: 'CT-028',
    modulo: 'Regressão',
    titulo: 'Regressão: validação de payload incompleto em POST /api/produtos retorna 400',
    tipo: 'Regressão',
    preCondicoes: 'Token Bearer válido.',
    massaDados: '{"codigo":"REG-01"} (campos faltando)',
    passos: [
      'Enviar POST /api/produtos omitindo nome, quantidade, valor ou dataCadastro.',
    ],
    resultadoEsperado: 'API retorna 400 Bad Request com mensagem de campos obrigatórios.',
    severidadePrioridade: 'Alta / P1',
    bugId: null,
  },
];
