import { useCallback, useEffect, useState } from 'react';
import { LoginScreen } from './components/LoginScreen.tsx';
import { ProdutosScreen } from './components/ProdutosScreen.tsx';
import { QaLabDrawer } from './components/QaLabDrawer.tsx';
import { TestCasesDrawer } from './components/TestCasesDrawer.tsx';
import { INITIAL_BUGS, type BugItem } from './shared/qaData.ts';

type Screen = 'login' | 'produtos';

const TOKEN_KEY = 'qa_lab_token';

function readInitialScreen(): Screen {
  const path = window.location.pathname;
  if (path.includes('produtos')) return 'produtos';
  return 'login';
}

export default function App() {
  const [screen, setScreen] = useState<Screen>(readInitialScreen);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY));
  const [bugs, setBugs] = useState<BugItem[]>(INITIAL_BUGS);
  const [storageMode, setStorageMode] = useState<'supabase' | 'local-fallback'>('local-fallback');
  const [controleBugsOpen, setControleBugsOpen] = useState(false);
  const [testCasesOpen, setTestCasesOpen] = useState(false);
  const [qaLoading, setQaLoading] = useState(false);

  const loadBugs = useCallback(async () => {
    try {
      const res = await fetch('/api/qa/bugs');
      if (res.ok) {
        const data = (await res.json()) as {
          bugs: BugItem[];
          storage?: 'supabase' | 'local-fallback';
        };
        setBugs(data.bugs);
        if (data.storage) setStorageMode(data.storage);
      }
    } catch {
      // Keep default bug list if offline
    }
  }, []);

  useEffect(() => {
    loadBugs();
  }, [loadBugs]);

  // Enforce BUG-01 route protection when BUG-01 is marked fixed
  useEffect(() => {
    const bug01Fixed = Boolean(bugs.find((b) => b.id === 'BUG-01')?.corrigido);
    if (screen === 'produtos' && bug01Fixed) {
      if (!token) {
        setScreen('login');
        window.history.replaceState({}, '', '/');
        return;
      }
      fetch('/api/auth/session', {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => {
          if (!res.ok) {
            localStorage.removeItem(TOKEN_KEY);
            setToken(null);
            setScreen('login');
            window.history.replaceState({}, '', '/');
          }
        })
        .catch(() => {});
    }
  }, [bugs, screen, token]);

  useEffect(() => {
    const handlePopState = () => {
      setScreen(readInitialScreen());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  function handleLoginSuccess(newToken: string) {
    localStorage.setItem(TOKEN_KEY, newToken);
    setToken(newToken);
    setScreen('produtos');
    setTestCasesOpen(false);
    // Reproduces original window.open('produtos.html?teste=123', '_self') route pattern
    const bug01Fixed = Boolean(bugs.find((b) => b.id === 'BUG-01')?.corrigido);
    window.history.pushState({}, '', bug01Fixed ? '/produtos' : '/produtos.html?teste=123');
  }

  function handleVoltarLogin() {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setScreen('login');
    window.history.pushState({}, '', '/');
  }

  async function handleToggleBug(bugId: string, corrigido: boolean) {
    setQaLoading(true);
    try {
      const res = await fetch(`/api/qa/bugs/${bugId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ corrigido }),
      });
      if (res.ok) {
        setBugs((prev) =>
          prev.map((b) => (b.id === bugId ? { ...b, corrigido } : b))
        );
      }
    } finally {
      setQaLoading(false);
    }
  }

  async function handleResetAll() {
    setQaLoading(true);
    try {
      const res = await fetch('/api/qa/bugs/reset', { method: 'POST' });
      if (res.ok) {
        const data = (await res.json()) as { bugs: BugItem[] };
        setBugs(data.bugs);
      }
    } finally {
      setQaLoading(false);
    }
  }

  return (
    <>
      {screen === 'login' ? (
        <LoginScreen
          bugs={bugs}
          onLoginSuccess={handleLoginSuccess}
          onOpenControleBugs={() => setControleBugsOpen(true)}
          onOpenTestCases={() => setTestCasesOpen(true)}
        />
      ) : (
        <ProdutosScreen
          token={token}
          bugs={bugs}
          onVoltarLogin={handleVoltarLogin}
          onOpenControleBugs={() => setControleBugsOpen(true)}
        />
      )}

      <QaLabDrawer
        open={controleBugsOpen}
        onClose={() => setControleBugsOpen(false)}
        currentScreen={screen === 'login' ? 'login' : 'products'}
        bugs={bugs}
        storageMode={storageMode}
        loading={qaLoading}
        onToggleBug={handleToggleBug}
        onResetAll={handleResetAll}
      />

      <TestCasesDrawer
        open={testCasesOpen}
        onClose={() => setTestCasesOpen(false)}
        bugs={bugs}
      />
    </>
  );
}
