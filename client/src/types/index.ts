export interface User {
  id: string;
  nome: string;
  email: string;
  avatar: string;
}

export interface Receita {
  id: string;
  data: string;
  descricao: string;
  categoria: string;
  valor: number;
  conta: string;
  criadoEm?: string;
}

export interface Despesa {
  id: string;
  data: string;
  descricao: string;
  categoria: string;
  valor: number;
  tipo: 'Fixa' | 'Variavel';
  criadoEm?: string;
}

export interface Categoria {
  id: string;
  nome: string;
  tipo: 'receita' | 'despesa' | 'ambos';
  cor: string;
  icone: string;
}

export interface Meta {
  id: string;
  nome: string;
  valorObjetivo: number;
  valorAtual: number;
  dataLimite: string;
  percentual?: number;
  concluida?: boolean;
  diasRestantes?: number;
}

export interface Orcamento {
  id: string;
  categoria: string;
  limite: number;
  mes: string;
  gasto?: number;
  percentual?: number;
}

export interface Alerta {
  nivel: 'danger' | 'warning' | 'info';
  titulo: string;
  mensagem: string;
}

export interface Score {
  pontuacao: number;
  nivel: string;
  pilares: { economia: number; controle: number; metas: number; reserva: number };
  recomendacoes: string[];
}

export interface Conquista {
  id: string;
  titulo: string;
  descricao: string;
  icone: string;
  desbloqueada: boolean;
  progresso?: number;
}

export interface Dashboard {
  resumo: {
    saldoAtual: number;
    receitasMes: number;
    despesasMes: number;
    economiaMes: number;
    percentualEconomia: number;
    lancamentos: number;
  };
  gastosPorCategoria: { categoria: string; valor: number }[];
  evolucao: { mes: string; label: string; receitas: number; despesas: number; saldo: number }[];
  orcamentoMes: Orcamento[];
  metasProgresso: Meta[];
  score: Score;
  alertas: Alerta[];
  insights: string[];
}
