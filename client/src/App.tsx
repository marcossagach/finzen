import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AuthProvider } from '@/context/AuthContext';
import { DataProvider } from '@/context/DataContext';
import { ThemeProvider } from '@/hooks/useTheme';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { AppLayout } from '@/layouts/AppLayout';
import { LoginPage } from '@/pages/LoginPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { TransactionsPage } from '@/pages/TransactionsPage';
import { MetasPage } from '@/pages/MetasPage';
import { OrcamentoPage } from '@/pages/OrcamentoPage';
import { ConquistasPage } from '@/pages/ConquistasPage';

/** Casca protegida: exige login, provê dados e renderiza o layout com <Outlet/>. */
function ProtectedShell() {
  return (
    <ProtectedRoute>
      <DataProvider>
        <AppLayout />
      </DataProvider>
    </ProtectedRoute>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route element={<ProtectedShell />}>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/receitas" element={<TransactionsPage kind="receita" />} />
              <Route path="/despesas" element={<TransactionsPage kind="despesa" />} />
              <Route path="/orcamento" element={<OrcamentoPage />} />
              <Route path="/metas" element={<MetasPage />} />
              <Route path="/conquistas" element={<ConquistasPage />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
        <Toaster position="top-center" richColors />
      </AuthProvider>
    </ThemeProvider>
  );
}
