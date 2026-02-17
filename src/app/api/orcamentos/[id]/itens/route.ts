import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'

// GET - Listar itens do orçamento
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSession()
    if (!user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const { id } = await params

    const itens = await db.orcamentoItem.findMany({
      where: { orcamentoId: id },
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
      },
      orderBy: { ordem: 'asc' }
    })

    return NextResponse.json(itens)
  } catch (error) {
    console.error('Error listing orcamento itens:', error)
    return NextResponse.json({ error: 'Erro ao listar itens' }, { status: 500 })
  }
}

// POST - Adicionar item ao orçamento
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSession()
    if (!user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const { id } = await params
    const body = await request.json()
    const { composicaoId, quantidade } = body

    if (!composicaoId || !quantidade) {
      return NextResponse.json({ error: 'Composição e quantidade são obrigatórios' }, { status: 400 })
    }

    // Buscar a composição para calcular o custo unitário
    const composicao = await db.composicao.findUnique({
      where: { id: composicaoId },
      include: {
        itens: {
          include: {
            insumo: true
          }
        }
      }
    })

    if (!composicao) {
      return NextResponse.json({ error: 'Composição não encontrada' }, { status: 404 })
    }

    // Calcular custo unitário
    const custoUnitario = composicao.itens.reduce((total, item) => {
      return total + item.custoTotal
    }, 0)

    const custoTotal = custoUnitario * parseFloat(quantidade)

    // Buscar última ordem
    const ultimoItem = await db.orcamentoItem.findFirst({
      where: { orcamentoId: id },
      orderBy: { ordem: 'desc' }
    })

    const ordem = (ultimoItem?.ordem || 0) + 1

    const item = await db.orcamentoItem.create({
      data: {
        orcamentoId: id,
        composicaoId,
        quantidade: parseFloat(quantidade),
        custoUnitario,
        custoTotal,
        ordem
      },
      include: {
        composicao: true
      }
    })

    // Atualizar totais do orçamento
    await atualizarTotaisOrcamento(id)

    return NextResponse.json(item, { status: 201 })
  } catch (error) {
    console.error('Error adding item:', error)
    return NextResponse.json({ error: 'Erro ao adicionar item' }, { status: 500 })
  }
}

// Função para atualizar os totais do orçamento
async function atualizarTotaisOrcamento(orcamentoId: string) {
  const itens = await db.orcamentoItem.findMany({
    where: { orcamentoId: orcamentoId }
  })

  const custoDireto = itens.reduce((total, item) => total + item.custoTotal, 0)
  
  const orcamento = await db.orcamento.findUnique({
    where: { id: orcamentoId }
  })

  const bdiPercentual = orcamento?.bdiPercentual || 22.5
  const custoTotal = custoDireto * (1 + bdiPercentual / 100)

  await db.orcamento.update({
    where: { id: orcamentoId },
    data: {
      custoDireto,
      custoTotal
    }
  })
}
