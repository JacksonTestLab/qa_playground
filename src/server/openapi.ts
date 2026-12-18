export function getOpenApiSpec() {
  return {
    openapi: '3.0.3',
    info: {
      title: 'QA Playground API',
      version: '1.0.0',
      description:
        'API REST do QA Playground para estudos de QA (Postman, Newman, Playwright e Cypress). Os endpoints refletem em tempo real o estado das caixinhas do painel Controle de Bugs (desmarcada = bug ativo, marcada = bug corrigido).',
    },
    servers: [
      {
        url: '/',
        description: 'Ambiente atual (Local / Vercel)',
      },
    ],
    tags: [
      { name: 'Health', description: 'Diagnóstico e status da API' },
      { name: 'Auth', description: 'Autenticação e sessão de usuário' },
      { name: 'Produtos', description: 'CRUD de Produtos' },
      { name: 'Controle de Bugs', description: 'Controle das caixinhas de Bug Reportado -> Corrigido' },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'Token',
        },
      },
      schemas: {
        LoginRequest: {
          type: 'object',
          required: ['email', 'senha'],
          properties: {
            email: { type: 'string', example: 'admin@admin.com' },
            senha: { type: 'string', example: 'admin@123' },
          },
        },
        ProdutoInput: {
          type: 'object',
          required: ['codigo', 'nome', 'quantidade', 'valor', 'dataCadastro'],
          properties: {
            codigo: { type: 'string', example: 'P-100' },
            nome: { type: 'string', example: 'Teclado Mecânico' },
            quantidade: { type: 'string', example: '10' },
            valor: { type: 'string', example: '249.90' },
            dataCadastro: { type: 'string', format: 'date', example: '2026-12-18' },
          },
        },
        BugToggleInput: {
          type: 'object',
          required: ['corrigido'],
          properties: {
            corrigido: { type: 'boolean', example: true },
          },
        },
      },
    },
    paths: {
      '/api/health': {
        get: {
          tags: ['Health'],
          summary: 'Verificar saúde da API e modo de armazenamento',
          responses: {
            '200': { description: 'API operacional' },
          },
        },
      },
      '/api/auth/login': {
        post: {
          tags: ['Auth'],
          summary: 'Autenticar usuário (Login)',
          description:
            'Valida e-mail e senha. Quando BUG-02 está desmarcado, espaços em branco não recebem trim().',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/LoginRequest' },
              },
            },
          },
          responses: {
            '200': { description: 'Login realizado com sucesso (retorna token)' },
            '400': { description: 'Campos em branco' },
            '401': { description: 'E-mail ou senha inválidos' },
          },
        },
      },
      '/api/auth/logout': {
        post: {
          tags: ['Auth'],
          summary: 'Encerrar sessão (Logout)',
          security: [{ bearerAuth: [] }],
          responses: {
            '200': { description: 'Sessão encerrada' },
          },
        },
      },
      '/api/auth/session': {
        get: {
          tags: ['Auth'],
          summary: 'Verificar sessão atual',
          security: [{ bearerAuth: [] }],
          responses: {
            '200': { description: 'Sessão válida' },
            '401': { description: 'Não autenticado' },
          },
        },
      },
      '/api/produtos': {
        get: {
          tags: ['Produtos'],
          summary: 'Listar todos os produtos',
          description:
            'Com BUG-01 desmarcado, permite acesso sem token. Com BUG-01 marcado, exige Bearer Token.',
          security: [{ bearerAuth: [] }],
          responses: {
            '200': { description: 'Lista de produtos' },
            '401': { description: 'Não autorizado (quando BUG-01 está corrigido)' },
          },
        },
        post: {
          tags: ['Produtos'],
          summary: 'Cadastrar novo produto',
          description:
            'Reflete BUG-01 (auth), BUG-07 (validação numérica > 0) e BUG-08 (código único e trim).',
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ProdutoInput' },
              },
            },
          },
          responses: {
            '201': { description: 'Produto criado' },
            '400': { description: 'Dados inválidos ou obrigatórios' },
            '401': { description: 'Não autorizado (quando BUG-01 está corrigido)' },
            '409': { description: 'Código duplicado (quando BUG-08 está corrigido)' },
          },
        },
      },
      '/api/produtos/{id}': {
        put: {
          tags: ['Produtos'],
          summary: 'Atualizar produto existente',
          description: 'Com BUG-04 desmarcado retorna 501. Com BUG-04 marcado atualiza normalmente.',
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
          ],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ProdutoInput' },
              },
            },
          },
          responses: {
            '200': { description: 'Produto atualizado' },
            '400': { description: 'Dados inválidos' },
            '401': { description: 'Não autorizado (quando BUG-01 está corrigido)' },
            '404': { description: 'Produto não encontrado' },
            '501': { description: 'Funcionalidade não implementada (BUG-04 ativo)' },
          },
        },
        delete: {
          tags: ['Produtos'],
          summary: 'Excluir produto existente',
          description: 'Com BUG-04 desmarcado retorna 501. Com BUG-04 marcado remove o produto.',
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
          ],
          responses: {
            '200': { description: 'Produto excluído' },
            '401': { description: 'Não autorizado (quando BUG-01 está corrigido)' },
            '404': { description: 'Produto não encontrado' },
            '501': { description: 'Funcionalidade não implementada (BUG-04 ativo)' },
          },
        },
      },
      '/api/qa/bugs': {
        get: {
          tags: ['Controle de Bugs'],
          summary: 'Listar todos os bugs e estado das caixinhas',
          responses: {
            '200': { description: 'Lista de bugs com flag corrigido (true/false)' },
          },
        },
      },
      '/api/qa/bugs/{id}': {
        patch: {
          tags: ['Controle de Bugs'],
          summary: 'Marcar ou desmarcar a caixinha de correção de um bug',
          parameters: [
            { name: 'id', in: 'path', required: true, schema: { type: 'string', example: 'BUG-03' } },
          ],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/BugToggleInput' },
              },
            },
          },
          responses: {
            '200': { description: 'Estado do bug atualizado' },
            '404': { description: 'Bug não encontrado' },
          },
        },
      },
      '/api/qa/bugs/reset': {
        post: {
          tags: ['Controle de Bugs'],
          summary: 'Resetar todas as caixinhas para o estado inicial (todos os bugs ativos)',
          responses: {
            '200': { description: 'Todos os bugs resetados para corrigido=false' },
          },
        },
      },
    },
  };
}
