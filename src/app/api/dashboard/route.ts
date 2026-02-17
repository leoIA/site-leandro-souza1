import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'

// GET - Dashboard KPIs e dados
export async function GET() {
  try {
    const user = await getSession()
    if (!user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    // Filtrar por empresa se não for admin master
    const empresaFilter = user.permissao === 'ADMIN_MASTER' 
      ? {} 
      : { empresaId: user.empresaId }

    // Buscar dados em paralelo
    const [
      totalOrcamentos,
      orcamentosAtivos,
      orcamentosAprovados,
      valorTotalOrcamentos,
      orcamentosPorStatus,
      orcamentosRecentes,
      custoPorCategoria,
      evolucaoMensal
    ] = await Promise.all([
      // Total de orçamentos
      db.orcamento.count({
        where: empresaFilter
      }),

      // Orçamentos ativos (não aprovados/reprovados)
      db.orcamento.count({
        where: {
          ...empresaFilter,
          status: { notIn: ['aprovado', 'reprovado'] }
        }
      }),

      // Orçamentos aprovados
      db.orcamento.count({
        where: {
          ...empresaFilter,
          status: 'aprovado'
        }
      }),

      // Valor total dos orçamentos
      db.orcamento.aggregate({
        where: empresaFilter,
        _sum: {
          custoTotal: true
        }
      }),

      // Orçamentos por status
      db.orcamento.groupBy({
        by: ['status'],
        where: empresaFilter,
        _count: {
          id: true
        }
      }),

      // Orçamentos recentes
      db.orcamento.findMany({
        where: empresaFilter,
        include: {
          empresa: {
            select: { nome: true }
          },
          _count: {
            select: { itens: true }
          }
        },
        orderBy: { createdAt: 'desc' },
        take: 5
      }),

      // Custo por categoria (baseado nas composições)
      db.orcamentoItem.groupBy({
        by: ['composicaoId'],
        where: {
          orcamento: empresaFilter
        },
        _sum: {
          custoTotal: true
        }
      }),

      // Evolução mensal (últimos 6 meses)
      db.$queryRaw`
        SELECT 
          strftime('%Y-%m', createdAt) as mes,
          COUNT(*) as quantidade,
          SUM(custoTotal) as valor
        FROM orcamentos
        WHERE empresaId ${user.permissao === 'ADMIN_MASTER' ? 'IS NOT NULL' : `= '${user.empresaId}'`}
        AND createdAt >= datetime('now', '-6 months')
        GROUP BY strftime('%Y-%m', createdAt)
        ORDER BY mes DESC
      `
    ])

    // Buscar categorias das composições
    const composicaoIds = custoPorCategoria.map(c => c.composicaoId)
    const composicoes = await db.composicao.findMany({
      where: { id: { in: composicaoIds } },
      select: { id: true, categoria: true }
    })

    // Agrupar por categoria
    const categoriaMap = new Map<string, number>()
    custoPorCategoria.forEach(item => {
      const composicao = composicoes.find(c => c.id === item.composicaoId)
      const categoria = composicao?.categoria || 'Outros'
      const valorAtual = categoriaMap.get(categoria) || 0
      categoriaMap.set(categoria, valorAtual + (item._sum.custoTotal || 0))
    })

    const dadosCustoCategoria = Array.from(categoriaMap.entries())
      .map(([categoria, valor]) => ({
        categoria,
        valor
      }))
      .sort((a, b) => b.valor - a.valor)
      .slice(0, 6)

    // Formatar dados do gráfico de status
    const dadosStatus = orcamentosPorStatus.map(item => ({
      status: formatarStatus(item.status),
      quantidade: item._count.id
    }))

    // Calcular KPIs
    const kpis = {
      totalOrcamentos,
      orcamentosAtivos,
      orcamentosAprovados,
      valorTotal: valorTotalOrcamentos._sum.custoTotal || 0,
      ticketMedio: totalOrcamentos > 0 
        ? (valorTotalOrcamentos._sum.custoTotal || 0) / totalOrcamentos 
        : 0
    }

    return NextResponse.json({
      kpis,
      graficoStatus: dadosStatus,
      graficoCategorias: dadosCustoCategoria,
      graficoEvolucao: evolucaoMensal,
      orcamentosRecentes
    })
  } catch (error) {
    console.error('Error fetching dashboard:', error)
    return NextResponse.json({ error: 'Erro ao carregar dashboard' }, { status: 500 })
  }
}

function formatarStatus(status: string): string {
  const statusMap: Record<string, string> = {
    'rascunho': 'Rascunho',
    'em_analise': 'Em Análise',
    'aprovado': 'Aprovado',
    'reprovado': 'Reprovado'
  }
  return statusMap[status] || status
}
