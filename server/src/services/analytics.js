import { readByOwner } from './sheetsDb.js';

function mesAtual() {
  return new Date().toISOString().slice(0, 7); // YYYY-MM
}

function noMes(dataStr, mes) {
  return (dataStr || '').slice(0, 7) === mes;
}

const brl = (n) =>
  n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

/** Monta todos os dados derivados para o dashboard de um usuario. */
export async function buildDashboard(ownerId) {
  const [receitas, despesas, metas, orcamentos] = await Promise.all([
    readByOwner('Receitas', ownerId),
    readByOwner('Despesas', ownerId),
    readByOwner('Metas', ownerId),
    readByOwner('Orcamentos', ownerId),
  ]);

  const mes = mesAtual();
  const num = (v) => Number(v) || 0;

  const receitasMes = receitas.filter((r) => noMes(r.data, mes));
  const despesasMes = despesas.filter((d) => noMes(d.data, mes));

  const totalReceitasMes = receitasMes.reduce((s, r) => s + num(r.valor), 0);
  const totalDespesasMes = despesasMes.reduce((s, d) => s + num(d.valor), 0);

  const totalReceitasGeral = receitas.reduce((s, r) => s + num(r.valor), 0);
  const totalDespesasGeral = despesas.reduce((s, d) => s + num(d.valor), 0);

  const saldoAtual = totalReceitasGeral - totalDespesasGeral;
  const economiaMes = totalReceitasMes - totalDespesasMes;
  const percentualEconomia =
    totalReceitasMes > 0 ? (economiaMes / totalReceitasMes) * 100 : 0;

  // Gastos por categoria (mes)
  const porCategoria = {};
  for (const d of despesasMes) {
    porCategoria[d.categoria] = (porCategoria[d.categoria] || 0) + num(d.valor);
  }
  const gastosPorCategoria = Object.entries(porCategoria)
    .map(([categoria, valor]) => ({ categoria, valor }))
    .sort((a, b) => b.valor - a.valor);

  // Evolucao dos ultimos 6 meses
  const evolucao = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    const m = d.toISOString().slice(0, 7);
    const rec = receitas.filter((r) => noMes(r.data, m)).reduce((s, r) => s + num(r.valor), 0);
    const desp = despesas.filter((x) => noMes(x.data, m)).reduce((s, x) => s + num(x.valor), 0);
    evolucao.push({
      mes: m,
      label: d.toLocaleDateString('pt-BR', { month: 'short' }),
      receitas: rec,
      despesas: desp,
      saldo: rec - desp,
    });
  }

  // Orcamentos do mes com consumo
  const orcamentoMes = orcamentos
    .filter((o) => o.mes === mes)
    .map((o) => {
      const gasto = porCategoria[o.categoria] || 0;
      const limite = num(o.limite);
      const pct = limite > 0 ? (gasto / limite) * 100 : 0;
      return { ...o, gasto, limite, percentual: Math.round(pct) };
    });

  // Metas com progresso
  const metasProgresso = metas.map((m) => {
    const objetivo = num(m.valorObjetivo);
    const atual = num(m.valorAtual);
    const pct = objetivo > 0 ? Math.min((atual / objetivo) * 100, 100) : 0;
    const restanteDias = Math.ceil(
      (new Date(m.dataLimite) - new Date()) / (1000 * 60 * 60 * 24)
    );
    return {
      ...m,
      percentual: Math.round(pct),
      concluida: atual >= objetivo,
      diasRestantes: restanteDias,
    };
  });

  const score = calcularScore({
    percentualEconomia,
    orcamentoMes,
    metasProgresso,
    saldoAtual,
    totalDespesasMes,
  });

  const alertas = gerarAlertas({ orcamentoMes, metasProgresso, evolucao });
  const insights = gerarInsights({
    evolucao,
    gastosPorCategoria,
    metasProgresso,
    economiaMes,
    percentualEconomia,
  });

  return {
    resumo: {
      saldoAtual,
      receitasMes: totalReceitasMes,
      despesasMes: totalDespesasMes,
      economiaMes,
      percentualEconomia: Math.round(percentualEconomia),
      lancamentos: receitasMes.length + despesasMes.length,
    },
    gastosPorCategoria,
    evolucao,
    orcamentoMes,
    metasProgresso,
    score,
    alertas,
    insights,
  };
}

/** Score financeiro 0-100 com base em 4 pilares. */
function calcularScore({ percentualEconomia, orcamentoMes, metasProgresso, saldoAtual }) {
  // Economia (0-30)
  const economia = Math.max(0, Math.min(30, (percentualEconomia / 30) * 30));

  // Controle de orcamento (0-30)
  let controle = 30;
  if (orcamentoMes.length) {
    const estourados = orcamentoMes.filter((o) => o.percentual > 100).length;
    controle = 30 * (1 - estourados / orcamentoMes.length);
  }

  // Metas (0-20)
  let metasPts = 10;
  if (metasProgresso.length) {
    const media =
      metasProgresso.reduce((s, m) => s + m.percentual, 0) / metasProgresso.length;
    metasPts = (media / 100) * 20;
  }

  // Reserva (0-20) - saldo positivo
  const reserva = saldoAtual > 0 ? 20 : 0;

  const total = Math.round(economia + controle + metasPts + reserva);

  let nivel = 'Iniciante';
  if (total >= 80) nivel = 'Excelente';
  else if (total >= 60) nivel = 'Bom';
  else if (total >= 40) nivel = 'Regular';
  else if (total >= 20) nivel = 'Atencao';

  return {
    pontuacao: Math.max(0, Math.min(100, total)),
    nivel,
    pilares: {
      economia: Math.round(economia),
      controle: Math.round(controle),
      metas: Math.round(metasPts),
      reserva,
    },
    recomendacoes: gerarRecomendacoes(total, percentualEconomia, saldoAtual),
  };
}

function gerarRecomendacoes(score, pctEconomia, saldo) {
  const recs = [];
  if (pctEconomia < 10) recs.push('Tente economizar ao menos 10% da sua renda mensal.');
  if (saldo < 0) recs.push('Seu saldo esta negativo. Priorize reduzir despesas variaveis.');
  if (score < 40) recs.push('Defina um orcamento por categoria para ganhar controle.');
  if (recs.length === 0) recs.push('Voce esta no caminho certo. Continue acompanhando seus gastos.');
  return recs;
}

function gerarAlertas({ orcamentoMes, metasProgresso, evolucao }) {
  const alertas = [];
  for (const o of orcamentoMes) {
    if (o.percentual >= 100) {
      alertas.push({
        nivel: 'danger',
        titulo: 'Orcamento estourado',
        mensagem: `Voce ultrapassou o limite de ${o.categoria} (${o.percentual}%).`,
      });
    } else if (o.percentual >= 80) {
      alertas.push({
        nivel: 'warning',
        titulo: 'Orcamento quase no limite',
        mensagem: `${o.categoria} ja consumiu ${o.percentual}% do orcamento.`,
      });
    }
  }
  for (const m of metasProgresso) {
    if (!m.concluida && m.diasRestantes < 0) {
      alertas.push({
        nivel: 'warning',
        titulo: 'Meta atrasada',
        mensagem: `A meta "${m.nome}" passou da data limite.`,
      });
    }
  }
  if (evolucao.length >= 2) {
    const [ant, atual] = evolucao.slice(-2);
    if (atual.receitas < ant.receitas * 0.8 && ant.receitas > 0) {
      alertas.push({
        nivel: 'warning',
        titulo: 'Queda de receita',
        mensagem: 'Suas receitas cairam em relacao ao mes anterior.',
      });
    }
    if (atual.despesas > ant.despesas * 1.2 && ant.despesas > 0) {
      alertas.push({
        nivel: 'warning',
        titulo: 'Aumento de despesas',
        mensagem: 'Suas despesas subiram bastante este mes.',
      });
    }
  }
  return alertas;
}

/** "IA" financeira baseada em regras sobre os proprios dados. */
function gerarInsights({ evolucao, gastosPorCategoria, metasProgresso, economiaMes }) {
  const insights = [];

  if (evolucao.length >= 2) {
    const [ant, atual] = evolucao.slice(-2);
    if (ant.despesas > 0) {
      const variacao = ((atual.despesas - ant.despesas) / ant.despesas) * 100;
      if (Math.abs(variacao) >= 5) {
        const dir = variacao > 0 ? 'mais' : 'menos';
        insights.push(
          `Voce gastou ${Math.abs(Math.round(variacao))}% ${dir} neste mes em relacao ao anterior.`
        );
      }
    }
  }

  if (gastosPorCategoria.length) {
    const top = gastosPorCategoria[0];
    insights.push(`Sua maior despesa do mes e ${top.categoria} (${brl(top.valor)}).`);
  }

  for (const m of metasProgresso) {
    if (!m.concluida && m.diasRestantes > 0) {
      const restante = Number(m.valorObjetivo) - Number(m.valorAtual);
      const porDia = restante / m.diasRestantes;
      if (porDia > 0) {
        insights.push(
          `Para atingir "${m.nome}" no prazo, guarde cerca de ${brl(porDia)} por dia.`
        );
      }
    }
  }

  if (economiaMes > 0) {
    insights.push(`Voce economizou ${brl(economiaMes)} este mes. Continue assim!`);
  } else if (economiaMes < 0) {
    insights.push('Suas despesas superaram as receitas este mes. Vale revisar os gastos.');
  }

  return insights.slice(0, 5);
}

/** Verifica conquistas desbloqueadas. */
export async function buildAchievements(ownerId) {
  const [receitas, despesas, metas] = await Promise.all([
    readByOwner('Receitas', ownerId),
    readByOwner('Despesas', ownerId),
    readByOwner('Metas', ownerId),
  ]);
  const totalLancamentos = receitas.length + despesas.length;
  const metasConcluidas = metas.filter(
    (m) => Number(m.valorAtual) >= Number(m.valorObjetivo)
  ).length;

  return [
    {
      id: 'primeiro-lancamento',
      titulo: 'Primeiros Passos',
      descricao: 'Registre seu primeiro lancamento',
      icone: 'sparkles',
      desbloqueada: totalLancamentos >= 1,
    },
    {
      id: 'primeira-meta',
      titulo: 'Primeira Meta Concluida',
      descricao: 'Conclua uma meta financeira',
      icone: 'target',
      desbloqueada: metasConcluidas >= 1,
    },
    {
      id: '100-lancamentos',
      titulo: '100 Lancamentos',
      descricao: 'Registre 100 lancamentos',
      icone: 'list-checks',
      desbloqueada: totalLancamentos >= 100,
      progresso: Math.min(100, Math.round((totalLancamentos / 100) * 100)),
    },
    {
      id: 'organizado',
      titulo: 'Organizado',
      descricao: 'Registre 30 lancamentos',
      icone: 'badge-check',
      desbloqueada: totalLancamentos >= 30,
      progresso: Math.min(100, Math.round((totalLancamentos / 30) * 100)),
    },
  ];
}
