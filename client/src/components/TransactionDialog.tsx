import { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useData } from '@/context/DataContext';
import { todayISO } from '@/utils';
import { toast } from 'sonner';
import type { Receita, Despesa, Categoria } from '@/types';

type Kind = 'receita' | 'despesa';

interface Props {
  kind: Kind;
  editing?: Receita | Despesa | null;
  open?: boolean;
  onOpenChange?: (o: boolean) => void;
  trigger?: boolean;
}

export function TransactionDialog({ kind, editing, open, onOpenChange, trigger = true }: Props) {
  const { categorias, saveReceita, saveDespesa } = useData();
  const [internalOpen, setInternalOpen] = useState(false);
  const isOpen = open ?? internalOpen;
  const setOpen = onOpenChange ?? setInternalOpen;

  const [data, setData] = useState(todayISO());
  const [descricao, setDescricao] = useState('');
  const [categoria, setCategoria] = useState('');
  const [valor, setValor] = useState('');
  const [conta, setConta] = useState('Carteira');
  const [tipo, setTipo] = useState<'Fixa' | 'Variavel'>('Variavel');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isOpen && editing) {
      setData(editing.data);
      setDescricao(editing.descricao);
      setCategoria(editing.categoria);
      setValor(String(editing.valor));
      if (kind === 'receita') setConta((editing as Receita).conta || 'Carteira');
      if (kind === 'despesa') setTipo((editing as Despesa).tipo || 'Variavel');
    } else if (isOpen && !editing) {
      reset();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, editing, kind]);

  const cats = categorias.filter(
    (c: Categoria) => c.tipo === 'ambos' || c.tipo === kind
  );

  function reset() {
    setData(todayISO());
    setDescricao('');
    setCategoria('');
    setValor('');
    setConta('Carteira');
    setTipo('Variavel');
  }

  async function handleSubmit() {
    if (!descricao || !categoria || !valor) {
      toast.error('Preencha descricao, categoria e valor.');
      return;
    }
    setSaving(true);
    try {
      if (kind === 'receita') {
        await saveReceita({ data, descricao, categoria, valor: Number(valor), conta }, editing?.id);
      } else {
        await saveDespesa({ data, descricao, categoria, valor: Number(valor), tipo }, editing?.id);
      }
      toast.success(editing ? 'Lancamento atualizado' : 'Lancamento registrado');
      setOpen(false);
      reset();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={setOpen}>
      {trigger && (
        <DialogTrigger asChild>
          <Button>
            <Plus className="h-4 w-4" />
            Nova {kind === 'receita' ? 'receita' : 'despesa'}
          </Button>
        </DialogTrigger>
      )}
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {editing ? 'Editar' : 'Nova'} {kind === 'receita' ? 'receita' : 'despesa'}
          </DialogTitle>
        </DialogHeader>
        <div className="grid gap-4">
          <div>
            <Label>Valor</Label>
            <Input
              type="number" inputMode="decimal" step="0.01" autoFocus
              placeholder="0,00" value={valor}
              onChange={(e) => setValor(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
            />
          </div>
          <div>
            <Label>Descricao</Label>
            <Input
              placeholder={kind === 'receita' ? 'Ex: Salario' : 'Ex: Mercado'}
              value={descricao} onChange={(e) => setDescricao(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Categoria</Label>
              <Select value={categoria} onValueChange={setCategoria}>
                <SelectTrigger><SelectValue placeholder="Escolha" /></SelectTrigger>
                <SelectContent>
                  {cats.map((c) => (
                    <SelectItem key={c.id} value={c.nome}>{c.nome}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Data</Label>
              <Input type="date" value={data} onChange={(e) => setData(e.target.value)} />
            </div>
          </div>
          {kind === 'despesa' ? (
            <div>
              <Label>Tipo</Label>
              <Select value={tipo} onValueChange={(v) => setTipo(v as 'Fixa' | 'Variavel')}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Variavel">Variavel</SelectItem>
                  <SelectItem value="Fixa">Fixa</SelectItem>
                </SelectContent>
              </Select>
            </div>
          ) : (
            <div>
              <Label>Conta</Label>
              <Input value={conta} onChange={(e) => setConta(e.target.value)} />
            </div>
          )}
          <Button onClick={handleSubmit} disabled={saving} size="lg">
            {saving ? 'Salvando...' : editing ? 'Salvar alteracoes' : 'Registrar'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
