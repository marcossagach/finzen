import { z } from 'zod';

export const receitaSchema = z.object({
  data: z.string().min(1),
  descricao: z.string().min(1),
  categoria: z.string().min(1),
  valor: z.coerce.number().positive(),
  conta: z.string().optional().default('Carteira'),
});

export const despesaSchema = z.object({
  data: z.string().min(1),
  descricao: z.string().min(1),
  categoria: z.string().min(1),
  valor: z.coerce.number().positive(),
  tipo: z.enum(['Fixa', 'Variavel']).default('Variavel'),
});

export const categoriaSchema = z.object({
  nome: z.string().min(1),
  tipo: z.enum(['receita', 'despesa', 'ambos']).default('despesa'),
  cor: z.string().default('#64748B'),
  icone: z.string().default('circle'),
});

export const metaSchema = z.object({
  nome: z.string().min(1),
  valorObjetivo: z.coerce.number().positive(),
  valorAtual: z.coerce.number().min(0).default(0),
  dataLimite: z.string().min(1),
});

export const orcamentoSchema = z.object({
  categoria: z.string().min(1),
  limite: z.coerce.number().positive(),
  mes: z.string().min(1), // formato YYYY-MM
});

export const notificacaoSchema = z.object({
  tipo: z.string().min(1),
  titulo: z.string().min(1),
  mensagem: z.string().min(1),
  lida: z.coerce.boolean().default(false),
});
