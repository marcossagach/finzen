import { useState, useMemo } from 'react';
import { Search, Pencil, Trash2 } from 'lucide-react';
import { useData } from '@/context/DataContext';
import { TransactionDialog } from '@/components/TransactionDialog';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatBRL, formatDate } from '@/utils';
import { toast } from 'sonner';
import type { Receita, Despesa } from '@/types';

export function TransactionsPage({ kind }: { kind: 'receita' | 'despesa' }) {
  const data = useData();
  const list = kind === 'receita' ? data.receitas : data.despesas;
  const remove = kind === 'receita' ? data.deleteReceita : data.deleteDespesa;

  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<Receita | Despesa | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return [...list]
      .filter((t) => t.descricao.toLowerCase().includes(q) || t.categoria.toLowerCase().includes(q))
      .sort((a, b) => (a.data < b.data ? 1 : -1));
  }, [list, query]);

  const total = filtered.reduce((s, t) => s + Number(t.valor), 0);

  async function handleDelete(id: string) {
    try {
      await remove(id);
      toast.success('Lancamento removido');
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  const titulo = kind === 'receita' ? 'Receitas' : 'Despesas';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold md:text-3xl">{titulo}</h1>
          <p className="text-muted-foreground">
            {filtered.length} lancamentos · {formatBRL(total)}
          </p>
        </div>
        <TransactionDialog kind={kind} />
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input className="pl-9" placeholder="Buscar por descricao ou categoria"
          value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>

      {filtered.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            Nenhum lancamento ainda. Toque em "Nova {kind}" para comecar.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {filtered.map((t) => (
            <Card key={t.id}>
              <CardContent className="flex items-center gap-4 p-4">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate font-medium">{t.descricao}</p>
                    <Badge variant="muted">{t.categoria}</Badge>
                    {kind === 'despesa' && (
                      <Badge variant={(t as Despesa).tipo === 'Fixa' ? 'secondary' : 'default'}>
                        {(t as Despesa).tipo}
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">{formatDate(t.data)}</p>
                </div>
                <p className={kind === 'receita' ? 'font-display font-semibold text-primary' : 'font-display font-semibold text-destructive'}>
                  {kind === 'receita' ? '+' : '-'}{formatBRL(Number(t.valor))}
                </p>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon"
                    onClick={() => { setEditing(t); setDialogOpen(true); }}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(t.id)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Dialog de edicao controlado */}
      {editing && (
        <TransactionDialog
          kind={kind} editing={editing} trigger={false}
          open={dialogOpen}
          onOpenChange={(o) => { setDialogOpen(o); if (!o) setEditing(null); }}
        />
      )}
    </div>
  );
}
