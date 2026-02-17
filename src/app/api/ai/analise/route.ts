import { NextRequest, NextResponse } from 'next/server'
import { getOrchestrator } from '@/lib/ai/orchestrator'
import { getSession } from '@/lib/auth'
import { db } from '@/lib/db'

// POST - Analyze budget
export async function POST(request: NextRequest) {
  try {
    const user = await getSession()
    if (!user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const body = await request.json()
    const { orcamentoId } = body

    if (!orcamentoId) {
      return NextResponse.json({ error: 'ID do orçamento é obrigatório' }, { status: 400 })
    }

    // Get budget data
    const orcamento = await db.orcamento.findUnique({
      where: { id: orcamentoId },
      include: {
        itens: {
          include: {
            composicao: {
              include: {
                itens: {
                  include: {
                    insumo: true
                  }
                }
              }
            }
          }
        }
      }
    })

    if (!orcamento) {
      return NextResponse.json({ error: 'Orçamento não encontrado' }, { status: 404 })
    }

    // Prepare data for analysis
    const budgetData = {
      obraNome: orcamento.obraNome,
      cliente: orcamento.cliente,
      custoDireto: orcamento.custoDireto,
      custoTotal: orcamento.custoTotal,
      bdiPercentual: orcamento.bdiPercentual,
      areaConstruida: orcamento.areaConstruida,
      itens: orcamento.itens.map(item => ({
        nome: item.composicao.nome,
        quantidade: item.quantidade,
        custoUnitario: item.custoUnitario,
        custoTotal: item.custoTotal,
        categoria: item.composicao.categoria
      })),
      totalItens: orcamento.itens.length,
      custoPorCategoria: orcamento.itens.reduce((acc, item) => {
        const cat = item.composicao.categoria || 'Outros'
        acc[cat] = (acc[cat] || 0) + item.custoTotal
        return acc
      }, {} as Record<string, number>)
    }

    // Get orchestrator
    const orchestrator = await getOrchestrator()

    // Analyze budget
    const analysis = await orchestrator.analyzeBudget(budgetData)

    return NextResponse.json({
      success: true,
      analysis,
      budgetData
    })
  } catch (error) {
    console.error('Budget analysis error:', error)
    return NextResponse.json({ 
      error: 'Erro ao analisar orçamento',
      details: String(error)
    }, { status: 500 })
  }
}
