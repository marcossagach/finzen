import { useState } from 'react';
import { Plus, Trash2, Wallet } from 'lucide-react';
import { useData } from '@/context/DataContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { formatBRL, currentMonth } from '@/utils';
import { toast } from 'sonner';

export function OrcamentoPage() {
  const { dashboard, categorias, saveOrcamento, deleteOrcamento } = useData();
  const orcamentos = dashboard?.orcamentoMes ?? [];

  const [open, setOpen] = useState(false);
  const [categoria, setCategoria] = useState('');
  const [limite, setLimite] = useState('');

  async function handleSave() {
    if (!categoria || !limite) { toast.error('Escolha categoria e limite.'); return; }
    try {
      await saveOrcamento({ categoria, limite: Number(limite), mes: currentMonth() });
      toast.success('Orcamento definido');
      setOpen(false); setCategoria(''); setLimite('');
    } catch (e) { toast.error((e as Error).message); }
  }

  async function handleDelete(id: string) {
    try { await deleteOrcamento(id); toast.success('Orcamento removido'); }
    catch (e) { toast.error((e as Error).message); }
  }

  function indicatorTone(pct: number) {
    if (pct >= 100) return 'bg-destructive';
    if (pct >= 80) return 'bg-warning';
    return 'bg-primary';
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold md:text-3xl">Orcamento do mes</h1>
          <p className="text-muted-foreground">Defina limites e acompanhe o consumo automaticamente.</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="h-4 w-4" /> Novo limite</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Definir limite</DialogTitle></DialogHeader>
            <div className="grid gap-4">
              <div><Label>Categoria</Label>
                <Select value={categoria} onValueChange={setCategoria}>
                  <SelectTrigger><SelectValue placeholder="Escolha" /></SelectTrigger>
                  <SelectContent>
                    {categorias.filter((c) => c.tipo !== 'receita').map((c) => (
                      <SelectItem key={c.id} value={c.nome}>{c.nome}</SelectItem>
                    ))}
                  </SelectContent>
                </Select></div>
              <div><Label>Limite mensal</Label>
                <Input type="number" placeholder="0,00" value={limite}
                  onChange={(e) => setLimite(e.target.value)} /></div>
              <Button onClick={handleSave} size="lg">Salvar</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {orcamentos.length === 0 ? (
        <Card><CardContent className="py-12 text-center text-muted-foreground">
          Nenhum orcamento definido para este mes.
        </CardContent></Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {orcamentos.map((o) => {
            const pct = o.percentual ?? 0;
            return (
              <Card key={o.id}>
                <CardHeader className="flex-row items-center justify-between space-y-0">
                  <CardTitle className="flex items-center gap-2">
                    <Wallet className="h-5 w-5 text-secondary" /> {o.categoria}
                  </CardTitle>
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(o.id)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-end justify-between">
                    <span className="font-display text-xl font-bold">{formatBRL(o.gasto ?? 0)}</span>
                    <span className="text-sm text-muted-foreground">de {formatBRL(Number(o.limite))}</span>
                  </div>
                  <Progress value={Math.min(pct, 100)} indicatorClassName={indicatorTone(pct)} />
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">{pct}% usado</span>
                    {pct >= 100 ? <Badge variant="danger">Estourado</Badge>
                      : pct >= 80 ? <Badge variant="warning">Quase no limite</Badge>
                      : <Badge>No controle</Badge>}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
