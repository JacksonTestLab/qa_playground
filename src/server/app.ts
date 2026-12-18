import express, { type Request, type Response } from 'express';
import swaggerUi from 'swagger-ui-express';
import { generateTestCasesCsv } from '../shared/qaData.ts';
import { getOpenApiSpec } from './openapi.ts';
import {
  createProduto,
  createSession,
  deleteProduto,
  deleteSession,
  isBugFixed,
  isSupabaseEnabled,
  listBugs,
  listProdutos,
  resetAllBugs,
  setBugFixed,
  updateProduto,
  validateSession,
  verifyCredentials,
} from './store.ts';

function extractToken(req: Request): string | undefined {
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) {
    return header.slice(7).trim();
  }
  return undefined;
}

function validateProdutoBusinessRules(
  body: Record<string, unknown>,
  options: { bug07Fixed: boolean; bug08Fixed: boolean }
): { ok: true; data: { codigo: string; nome: string; quantidade: string; valor: string; dataCadastro: string } } | { ok: false; status: number; message: string } {
  const rawCodigo = String(body.codigo ?? '');
  const rawNome = String(body.nome ?? '');
  const rawQuantidade = String(body.quantidade ?? '');
  const rawValor = String(body.valor ?? '');
  const rawData = String(body.dataCadastro ?? '');

  // Original Produto.modeloValido() check
  if (!rawCodigo || !rawNome || !rawQuantidade || !rawValor || !rawData) {
    return {
      ok: false,
      status: 400,
      message: 'Todos os campos são obrigatórios para o cadastro!',
    };
  }

  const codigo = options.bug08Fixed ? rawCodigo.trim() : rawCodigo;
  const nome = options.bug08Fixed ? rawNome.trim() : rawNome;
  const quantidade = options.bug08Fixed ? rawQuantidade.trim() : rawQuantidade;
  const valor = options.bug08Fixed ? rawValor.trim() : rawValor;
  const dataCadastro = options.bug08Fixed ? rawData.trim() : rawData;

  if (options.bug08Fixed && (!codigo || !nome || !quantidade || !valor || !dataCadastro)) {
    return {
      ok: false,
      status: 400,
      message: 'Os campos não podem conter apenas espaços em branco.',
    };
  }

  if (options.bug07Fixed) {
    const qtdNum = Number(quantidade);
    const valNormalized = valor.replace(',', '.');
    const valNum = Number(valNormalized);

    if (!Number.isInteger(qtdNum) || qtdNum <= 0) {
      return {
        ok: false,
        status: 400,
        message: 'Quantidade deve ser um número inteiro maior que zero.',
      };
    }

    if (Number.isNaN(valNum) || !Number.isFinite(valNum) || valNum <= 0) {
      return {
        ok: false,
        status: 400,
        message: 'Valor deve ser um número positivo maior que zero.',
      };
    }
  }

  return {
    ok: true,
    data: {
      codigo,
      nome,
      quantidade,
      valor,
      dataCadastro,
    },
  };
}

export function createApiApp(): express.Express {
  const app = express();
  app.use(express.json());

  // OpenAPI JSON spec (ready to import in Postman)
  app.get('/openapi.json', (req: Request, res: Response) => {
    const protocol = req.headers['x-forwarded-proto'] || req.protocol || 'http';
    const host = req.headers['x-forwarded-host'] || req.get('host');
    const baseUrl = host ? `${protocol}://${host}` : '';
    res.json(getOpenApiSpec(baseUrl));
  });

  // Swagger UI
  app.use(
    '/api-docs',
    swaggerUi.serve,
    swaggerUi.setup(undefined, {
      swaggerOptions: {
        url: '/openapi.json',
      },
      customSiteTitle: 'QA Lab API Docs — Swagger',
    })
  );

  // Health / storage info
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      storage: isSupabaseEnabled() ? 'supabase' : 'local-fallback',
    });
  });

  // --- AUTH ---
  app.post('/api/auth/login', async (req: Request, res: Response) => {
    const bug02Fixed = await isBugFixed('BUG-02');
    const rawEmail = String(req.body?.email ?? '');
    const rawSenha = String(req.body?.senha ?? '');

    const email = bug02Fixed ? rawEmail.trim() : rawEmail;
    const senha = bug02Fixed ? rawSenha.trim() : rawSenha;

    if (!email || !senha) {
      res.status(400).json({
        message: 'Informe usuário e senha, os campos não podem ser brancos.',
      });
      return;
    }

    const valid = await verifyCredentials(email, senha);
    if (!valid) {
      res.status(401).json({ message: 'E-mail ou senha inválidos' });
      return;
    }

    const token = await createSession(email.toLowerCase());
    res.json({ token, email: email.toLowerCase() });
  });

  app.post('/api/auth/logout', async (req: Request, res: Response) => {
    await deleteSession(extractToken(req));
    res.json({ ok: true });
  });

  app.get('/api/auth/session', async (req: Request, res: Response) => {
    const email = await validateSession(extractToken(req));
    if (!email) {
      res.status(401).json({ authenticated: false, message: 'Não autenticado' });
      return;
    }
    res.json({ authenticated: true, email });
  });

  // --- QA BUG LAB FLAGS ---
  app.get('/api/qa/bugs', async (_req: Request, res: Response) => {
    const bugs = await listBugs();
    res.json({
      bugs,
      storage: isSupabaseEnabled() ? 'supabase' : 'local-fallback',
    });
  });

  app.patch('/api/qa/bugs/:id', async (req: Request, res: Response) => {
    const { id } = req.params;
    const corrigido = Boolean(req.body?.corrigido);
    const updated = await setBugFixed(id, corrigido);
    if (!updated) {
      res.status(404).json({ message: `Bug ${id} não encontrado` });
      return;
    }
    res.json({ bug: updated });
  });

  app.post('/api/qa/bugs/reset', async (_req: Request, res: Response) => {
    const bugs = await resetAllBugs();
    res.json({ bugs });
  });

  app.get('/api/qa/test-cases.csv', (_req: Request, res: Response) => {
    const csv = generateTestCasesCsv();
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="Controle_de_produtos_V2.csv"');
    res.send(csv);
  });

  // --- PRODUTOS CRUD ---
  app.get('/api/produtos', async (req: Request, res: Response) => {
    const bug01Fixed = await isBugFixed('BUG-01');
    if (bug01Fixed) {
      const user = await validateSession(extractToken(req));
      if (!user) {
        res.status(401).json({ message: 'Acesso não autorizado. Faça login.' });
        return;
      }
    }
    const produtos = await listProdutos();
    res.json({ produtos });
  });

  app.post('/api/produtos', async (req: Request, res: Response) => {
    const [bug01Fixed, bug07Fixed, bug08Fixed] = await Promise.all([
      isBugFixed('BUG-01'),
      isBugFixed('BUG-07'),
      isBugFixed('BUG-08'),
    ]);

    if (bug01Fixed) {
      const user = await validateSession(extractToken(req));
      if (!user) {
        res.status(401).json({ message: 'Acesso não autorizado. Faça login.' });
        return;
      }
    }

    const validation = validateProdutoBusinessRules(req.body || {}, {
      bug07Fixed,
      bug08Fixed,
    });
    if (!validation.ok) {
      res.status(validation.status).json({ message: validation.message });
      return;
    }

    if (bug08Fixed) {
      const existing = await listProdutos();
      const duplicate = existing.some(
        (p) => p.codigo.trim().toLowerCase() === validation.data.codigo.toLowerCase()
      );
      if (duplicate) {
        res.status(409).json({
          message: `Já existe um produto cadastrado com o código "${validation.data.codigo}".`,
        });
        return;
      }
    }

    const produto = await createProduto(validation.data);
    res.status(201).json({ produto });
  });

  app.put('/api/produtos/:id', async (req: Request, res: Response) => {
    const [bug01Fixed, bug04Fixed, bug07Fixed, bug08Fixed] = await Promise.all([
      isBugFixed('BUG-01'),
      isBugFixed('BUG-04'),
      isBugFixed('BUG-07'),
      isBugFixed('BUG-08'),
    ]);

    if (bug01Fixed) {
      const user = await validateSession(extractToken(req));
      if (!user) {
        res.status(401).json({ message: 'Acesso não autorizado. Faça login.' });
        return;
      }
    }

    if (!bug04Fixed) {
      res.status(501).json({
        message: 'BUG-04 ativo: edição de produto não implementada.',
      });
      return;
    }

    const validation = validateProdutoBusinessRules(req.body || {}, {
      bug07Fixed,
      bug08Fixed,
    });
    if (!validation.ok) {
      res.status(validation.status).json({ message: validation.message });
      return;
    }

    if (bug08Fixed) {
      const existing = await listProdutos();
      const duplicate = existing.some(
        (p) =>
          p.id !== req.params.id &&
          p.codigo.trim().toLowerCase() === validation.data.codigo.toLowerCase()
      );
      if (duplicate) {
        res.status(409).json({
          message: `Já existe outro produto cadastrado com o código "${validation.data.codigo}".`,
        });
        return;
      }
    }

    const updated = await updateProduto(req.params.id, validation.data);
    if (!updated) {
      res.status(404).json({ message: 'Produto não encontrado.' });
      return;
    }
    res.json({ produto: updated });
  });

  app.delete('/api/produtos/:id', async (req: Request, res: Response) => {
    const [bug01Fixed, bug04Fixed] = await Promise.all([
      isBugFixed('BUG-01'),
      isBugFixed('BUG-04'),
    ]);

    if (bug01Fixed) {
      const user = await validateSession(extractToken(req));
      if (!user) {
        res.status(401).json({ message: 'Acesso não autorizado. Faça login.' });
        return;
      }
    }

    if (!bug04Fixed) {
      res.status(501).json({
        message: 'BUG-04 ativo: exclusão de produto não implementada.',
      });
      return;
    }

    const deleted = await deleteProduto(req.params.id);
    if (!deleted) {
      res.status(404).json({ message: 'Produto não encontrado.' });
      return;
    }
    res.json({ ok: true });
  });

  return app;
}
