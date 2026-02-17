import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'

// GET - Buscar orçamento por ID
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

    const orcamento = await db.orcamento.findUnique({
      where: { id },
      include: {
        empresa: {
          select: { nome: true, cnpj: true }
        },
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
          },
          orderBy: { ordem: 'asc' }
        },
        cronogramas: {
          include: {
            atividades: {
              orderBy: { ordem: 'asc' }
            }
          }
        }
      }
    })

    if (!orcamento) {
      return NextResponse.json({ error: 'Orçamento não encontrado' }, { status: 404 })
    }

    // Verificar permissão
    if (user.permissao !== 'ADMIN_MASTER' && orcamento.empresaId !== user.empresaId) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 403 })
    }

    return NextResponse.json(orcamento)
  } catch (error) {
    console.error('Error fetching orcamento:', error)
    return NextResponse.json({ error: 'Erro ao buscar orçamento' }, { status: 500 })
  }
}

// PUT - Atualizar orçamento
export async function PUT(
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

    const orcamentoExistente = await db.orcamento.findUnique({
      where: { id }
    })

    if (!orcamentoExistente) {
      return NextResponse.json({ error: 'Orçamento não encontrado' }, { status: 404 })
    }

    // Verificar permissão
    if (user.permissao !== 'ADMIN_MASTER' && orcamentoExistente.empresaId !== user.empresaId) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 403 })
    }

    const {
      obraNome,
      cliente,
      local,
      dataInicioPrevista,
      dataFimPrevista,
      areaConstruida,
      tipoObra,
      bdiPercentual,
      status,
      observacoes
    } = body

    const orcamento = await db.orcamento.update({
      where: { id },
      data: {
        obraNome,
        cliente,
        local,
        dataInicioPrevista: dataInicioPrevista ? new Date(dataInicioPrevista) : null,
        dataFimPrevista: dataFimPrevista ? new Date(dataFimPrevista) : null,
        areaConstruida: areaConstruida ? parseFloat(areaConstruida) : null,
        tipoObra,
        bdiPercentual: bdiPercentual ? parseFloat(bdiPercentual) : undefined,
        status,
        observacoes
      }
    })

    return NextResponse.json(orcamento)
  } catch (error) {
    console.error('Error updating orcamento:', error)
    return NextResponse.json({ error: 'Erro ao atualizar orçamento' }, { status: 500 })
  }
}

// DELETE - Excluir orçamento
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSession()
    if (!user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const { id } = await params

    const orcamento = await db.orcamento.findUnique({
      where: { id }
    })

    if (!orcamento) {
      return NextResponse.json({ error: 'Orçamento não encontrado' }, { status: 404 })
    }

    // Verificar permissão
    if (user.permissao !== 'ADMIN_MASTER' && orcamento.empresaId !== user.empresaId) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 403 })
    }

    await db.orcamento.delete({
      where: { id }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting orcamento:', error)
    return NextResponse.json({ error: 'Erro ao excluir orçamento' }, { status: 500 })
  }
}
