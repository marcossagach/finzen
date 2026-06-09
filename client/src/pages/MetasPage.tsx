import { useState } from 'react';
import { Plus, Target, Pencil, Trash2, CheckCircle2 } from 'lucide-react';
import { useData } from '@/context/DataContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { formatBRL, formatDate, todayISO } from '@/utils';
import { toast } from 'sonner';
import type { Meta } from '@/types';

export function MetasPage() {
  const { dashboard, saveMeta, deleteMeta } = useData();
  const metas = dashboard?.metasProgresso ?? [];

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Meta | null>(null);
  const [form, setForm] = useState({ nome: '', valorObjetivo: '', valorAtual: '', dataLimite: todayISO() });

  function openNew() {
    setEditing(null);
    setForm({ nome: '', valorObjetivo: '', valorAtual: '', dataLimite: todayISO() });
    setOpen(true);
  }
  function openEdit(m: Meta) {
    setEditing(m);
    setForm({
      nome: m.nome, valorObjetivo: String(m.valorObjetivo),
      valorAtual: String(m.valorAtual), dataLimite: m.dataLimite,
    });
    setOpen(true);
  }

  async function handleSave() {
    if (!form.nome || !form.valorObjetivo) { toast.error('Preencha nome e valor objetivo.'); return; }
    try {
      await saveMeta({
        nome: form.nome, valorObjetivo: Number(form.valorObjetivo),
        valorAtual: Number(form.valorAtual) || 0, dataLimite: form.dataLimite,
      }, editing?.id);
      toast.success(editing ? 'Meta atualizada' : 'Meta criada');
      setOpen(false);
    } catch (e) { toast.error((e as Error).message); }
  }

  async function handleDelete(id: string) {
    try { await deleteMeta(id); toast.success('Meta removida'); }
    catch (e) { toast.error((e as Error).message); }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold md:text-3xl">Metas</h1>
          <p className="text-muted-foreground">Defina objetivos e acompanhe o progresso.</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button onClick={openNew}><Plus className="h-4 w-4" /> Nova meta</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>{editing ? 'Editar meta' : 'Nova meta'}</DialogTitle></DialogHeader>
            <div className="grid gap-4">
              <div><Label>Nome</Label>
                <Input placeholder="Ex: Reserva de emergencia" value={form.nome}
                  onChange={(e) => setForm({ ...form, nome: e.target.value })} /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Valor objetivo</Label>
                  <Input type="number" placeholder="0,00" value={form.valorObjetivo}
                    onChange={(e) => setForm({ ...form, valorObjetivo: e.target.value })} /></div>
                <div><Label>Valor atual</Label>
                  <Input type="number" placeholder="0,00" value={form.valorAtual}
                    onChange={(e) => setForm({ ...form, valorAtual: e.target.value })} /></div>
              </div>
              <div><Label>Data limite</Label>
                <Input type="date" value={form.dataLimite}
                  onChange={(e) => setForm({ ...form, dataLimite: e.target.value })} /></div>
              <Button onClick={handleSave} size="lg">{editing ? 'Salvar' : 'Criar meta'}</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {metas.length === 0 ? (
        <Card><CardContent className="py-12 text-center text-muted-foreground">
          Nenhuma meta ainda. Crie sua primeira meta financeira.
        </CardContent></Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {metas.map((m) => (
            <Card key={m.id}>
              <CardHeader className="flex-row items-center justify-between space-y-0">
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5 text-primary" /> {m.nome}
                </CardTitle>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" onClick={() => openEdit(m)}><Pencil className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(m.id)}>
                    <Trash2 className="h-4 w-4 text-destructive" /></Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-end justify-between">
                  <span className="font-display text-2xl font-bold">{formatBRL(Number(m.valorAtual))}</span>
                  <span className="text-sm text-muted-foreground">de {formatBRL(Number(m.valorObjetivo))}</span>
                </div>
                <Progress value={m.percentual ?? 0} indicatorClassName={m.concluida ? 'bg-primary' : undefined} />
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{m.percentual ?? 0}% concluido</span>
                  {m.concluida ? (
                    <Badge><CheckCircle2 className="mr-1 h-3 w-3" /> Concluida</Badge>
                  ) : (
                    <span className="text-muted-foreground">
                      {(m.diasRestantes ?? 0) >= 0
                        ? `${m.diasRestantes} dias · ate ${formatDate(m.dataLimite)}`
                        : `Atrasada · ${formatDate(m.dataLimite)}`}
                    </span>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
