import * as Icons from 'lucide-react';
import { useData } from '@/context/DataContext';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/utils';

export function ConquistasPage() {
  const { conquistas } = useData();
  const desbloqueadas = conquistas.filter((c) => c.desbloqueada).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold md:text-3xl">Conquistas</h1>
        <p className="text-muted-foreground">
          {desbloqueadas} de {conquistas.length} desbloqueadas. Continue registrando para evoluir!
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {conquistas.map((c) => {
          const Icon = (Icons as Record<string, Icons.LucideIcon>)[toPascal(c.icone)] ?? Icons.Award;
          return (
            <Card key={c.id} className={cn(!c.desbloqueada && 'opacity-60')}>
              <CardContent className="flex flex-col items-center gap-3 p-6 text-center">
                <div className={cn(
                  'flex h-16 w-16 items-center justify-center rounded-2xl',
                  c.desbloqueada ? 'bg-primary/15 text-primary' : 'bg-muted text-muted-foreground'
                )}>
                  <Icon className="h-8 w-8" />
                </div>
                <div>
                  <p className="font-display font-semibold">{c.titulo}</p>
                  <p className="text-sm text-muted-foreground">{c.descricao}</p>
                </div>
                {!c.desbloqueada && c.progresso !== undefined && (
                  <div className="w-full space-y-1">
                    <Progress value={c.progresso} />
                    <p className="text-xs text-muted-foreground">{c.progresso}%</p>
                  </div>
                )}
                {c.desbloqueada && (
                  <span className="text-xs font-medium text-primary">Desbloqueada</span>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function toPascal(kebab: string) {
  return kebab.split('-').map((s) => s.charAt(0).toUpperCase() + s.slice(1)).join('');
}
