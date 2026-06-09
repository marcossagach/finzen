import {
  Wallet, TrendingUp, TrendingDown, PiggyBank, Receipt, Percent,
  Sparkles, AlertTriangle, AlertCircle, Lightbulb,
} from 'lucide-react';
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip,
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  BarChart, Bar, Legend,
} from 'recharts';
import { useData } from '@/context/DataContext';
import { useAuth } from '@/context/AuthContext';
import { StatCard } from '@/components/StatCard';
import { ScoreRing } from '@/components/ScoreRing';
import { TransactionDialog } from '@/components/TransactionDialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatBRL } from '@/utils';
import { Loader2 } from 'lucide-react';

const PIE_COLORS = ['#22C55E', '#3B82F6', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#14B8A6', '#6366F1', '#64748B'];

export function DashboardPage() {
  const { dashboard, loading } = useData();
  const { user } = useAuth();

  if (loading || !dashboard) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const { resumo, gastosPorCategoria, evolucao, score, alertas, insights } = dashboard;
  const primeiroNome = user?.nome?.split(' ')[0] ?? '';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold md:text-3xl">Ola, {primeiroNome} 👋</h1>
          <p className="text-muted-foreground">Aqui esta o resumo das suas financas.</p>
        </div>
        <div className="flex gap-2">
          <TransactionDialog kind="receita" />
          <TransactionDialog kind="despesa" />
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Saldo atual" value={formatBRL(resumo.saldoAtual)} icon={Wallet}
          tone={resumo.saldoAtual >= 0 ? 'primary' : 'danger'} />
        <StatCard label="Receitas do mes" value={formatBRL(resumo.receitasMes)} icon={TrendingUp} tone="secondary" />
        <StatCard label="Despesas do mes" value={formatBRL(resumo.despesasMes)} icon={TrendingDown} tone="danger" />
        <StatCard label="Economia do mes" value={formatBRL(resumo.economiaMes)} icon={PiggyBank}
          tone={resumo.economiaMes >= 0 ? 'primary' : 'warning'} />
        <StatCard label="Lancamentos" value={String(resumo.lancamentos)} icon={Receipt} tone="muted" />
        <StatCard label="% de economia" value={`${resumo.percentualEconomia}%`} icon={Percent}
          tone={resumo.percentualEconomia >= 10 ? 'primary' : 'warning'} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Score */}
        <Card className="flex flex-col items-center justify-center">
          <CardHeader className="text-center">
            <CardTitle>Saude financeira</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-4">
            <ScoreRing value={score.pontuacao} label={score.nivel} sublabel="de 100" />
            <div className="w-full space-y-2">
              {Object.entries(score.pilares).map(([k, v]) => (
                <div key={k} className="flex justify-between text-sm">
                  <span className="capitalize text-muted-foreground">{k}</span>
                  <span className="font-medium">{v} pts</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Gastos por categoria */}
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>Gastos por categoria</CardTitle></CardHeader>
          <CardContent>
            {gastosPorCategoria.length === 0 ? (
              <EmptyChart text="Registre despesas para ver a distribuicao." />
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie data={gastosPorCategoria} dataKey="valor" nameKey="categoria"
                    cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={2}>
                    {gastosPorCategoria.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v: number) => formatBRL(v)} contentStyle={tooltipStyle} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Evolucao */}
        <Card>
          <CardHeader><CardTitle>Evolucao financeira</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={evolucao}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="label" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12}
                  tickFormatter={(v) => `R$${(v / 1000).toFixed(0)}k`} />
                <Tooltip formatter={(v: number) => formatBRL(v)} contentStyle={tooltipStyle} />
                <Line type="monotone" dataKey="saldo" stroke="#22C55E" strokeWidth={3} dot={false} name="Saldo" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Receitas x Despesas */}
        <Card>
          <CardHeader><CardTitle>Receitas x Despesas</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={evolucao}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="label" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12}
                  tickFormatter={(v) => `R$${(v / 1000).toFixed(0)}k`} />
                <Tooltip formatter={(v: number) => formatBRL(v)} contentStyle={tooltipStyle} />
                <Legend />
                <Bar dataKey="receitas" fill="#3B82F6" radius={[6, 6, 0, 0]} name="Receitas" />
                <Bar dataKey="despesas" fill="#EF4444" radius={[6, 6, 0, 0]} name="Despesas" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* IA / Insights */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" /> Assistente financeiro
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {insights.length === 0 ? (
              <p className="text-sm text-muted-foreground">Registre mais lancamentos para receber dicas personalizadas.</p>
            ) : (
              insights.map((txt, i) => (
                <div key={i} className="flex gap-3 rounded-lg bg-accent p-3">
                  <Lightbulb className="h-5 w-5 shrink-0 text-warning" />
                  <p className="text-sm">{txt}</p>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Alertas */}
        <Card>
          <CardHeader><CardTitle>Alertas</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {alertas.length === 0 ? (
              <p className="text-sm text-muted-foreground">Tudo certo por aqui. Nenhum alerta no momento.</p>
            ) : (
              alertas.map((a, i) => (
                <div key={i} className="flex items-start gap-3 rounded-lg border p-3">
                  {a.nivel === 'danger'
                    ? <AlertCircle className="h-5 w-5 shrink-0 text-destructive" />
                    : <AlertTriangle className="h-5 w-5 shrink-0 text-warning" />}
                  <div>
                    <p className="text-sm font-medium">{a.titulo}</p>
                    <p className="text-sm text-muted-foreground">{a.mensagem}</p>
                  </div>
                  <Badge variant={a.nivel === 'danger' ? 'danger' : 'warning'} className="ml-auto">
                    {a.nivel === 'danger' ? 'Critico' : 'Atencao'}
                  </Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

const tooltipStyle = {
  backgroundColor: 'hsl(var(--popover))',
  border: '1px solid hsl(var(--border))',
  borderRadius: '0.75rem',
  fontSize: '13px',
};

function EmptyChart({ text }: { text: string }) {
  return <div className="flex h-[260px] items-center justify-center text-sm text-muted-foreground">{text}</div>;
}
