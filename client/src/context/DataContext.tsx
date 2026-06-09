import { createContext, useContext, useCallback, useEffect, useState, type ReactNode } from 'react';
import { api } from '@/services/api';
import type { Receita, Despesa, Categoria, Meta, Orcamento, Dashboard, Conquista } from '@/types';

interface DataContextType {
  receitas: Receita[];
  despesas: Despesa[];
  categorias: Categoria[];
  metas: Meta[];
  orcamentos: Orcamento[];
  dashboard: Dashboard | null;
  conquistas: Conquista[];
  loading: boolean;
  refreshAll: () => Promise<void>;
  refreshDashboard: () => Promise<void>;
  // CRUD helpers — todos disparam refresh para manter UI sincronizada
  saveReceita: (r: Partial<Receita>, id?: string) => Promise<void>;
  deleteReceita: (id: string) => Promise<void>;
  saveDespesa: (d: Partial<Despesa>, id?: string) => Promise<void>;
  deleteDespesa: (id: string) => Promise<void>;
  saveCategoria: (c: Partial<Categoria>, id?: string) => Promise<void>;
  deleteCategoria: (id: string) => Promise<void>;
  saveMeta: (m: Partial<Meta>, id?: string) => Promise<void>;
  deleteMeta: (id: string) => Promise<void>;
  saveOrcamento: (o: Partial<Orcamento>, id?: string) => Promise<void>;
  deleteOrcamento: (id: string) => Promise<void>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export function DataProvider({ children }: { children: ReactNode }) {
  const [receitas, setReceitas] = useState<Receita[]>([]);
  const [despesas, setDespesas] = useState<Despesa[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [metas, setMetas] = useState<Meta[]>([]);
  const [orcamentos, setOrcamentos] = useState<Orcamento[]>([]);
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [conquistas, setConquistas] = useState<Conquista[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshDashboard = useCallback(async () => {
    const [d, c] = await Promise.all([
      api.get<Dashboard>('/insights/dashboard'),
      api.get<Conquista[]>('/insights/conquistas'),
    ]);
    setDashboard(d);
    setConquistas(c);
  }, []);

  const refreshAll = useCallback(async () => {
    setLoading(true);
    try {
      const [r, d, c, m, o] = await Promise.all([
        api.get<Receita[]>('/receitas'),
        api.get<Despesa[]>('/despesas'),
        api.get<Categoria[]>('/categorias'),
        api.get<Meta[]>('/metas'),
        api.get<Orcamento[]>('/orcamentos'),
      ]);
      setReceitas(r);
      setDespesas(d);
      setCategorias(c);
      setMetas(m);
      setOrcamentos(o);
      await refreshDashboard();
    } finally {
      setLoading(false);
    }
  }, [refreshDashboard]);

  useEffect(() => {
    refreshAll().catch(() => setLoading(false));
  }, [refreshAll]);

  // Helper que faz upsert e re-sincroniza tudo
  function makeSaver<T>(resource: string) {
    return async (payload: Partial<T>, id?: string) => {
      if (id) await api.put(`/${resource}/${id}`, payload);
      else await api.post(`/${resource}`, payload);
      await refreshAll();
    };
  }
  function makeDeleter(resource: string) {
    return async (id: string) => {
      await api.del(`/${resource}/${id}`);
      await refreshAll();
    };
  }

  const value: DataContextType = {
    receitas, despesas, categorias, metas, orcamentos, dashboard, conquistas, loading,
    refreshAll, refreshDashboard,
    saveReceita: makeSaver<Receita>('receitas'),
    deleteReceita: makeDeleter('receitas'),
    saveDespesa: makeSaver<Despesa>('despesas'),
    deleteDespesa: makeDeleter('despesas'),
    saveCategoria: makeSaver<Categoria>('categorias'),
    deleteCategoria: makeDeleter('categorias'),
    saveMeta: makeSaver<Meta>('metas'),
    deleteMeta: makeDeleter('metas'),
    saveOrcamento: makeSaver<Orcamento>('orcamentos'),
    deleteOrcamento: makeDeleter('orcamentos'),
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData deve ser usado dentro de DataProvider');
  return ctx;
}
