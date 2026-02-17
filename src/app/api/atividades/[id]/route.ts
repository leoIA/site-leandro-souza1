import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'

// PUT - Atualizar atividade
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

    // Buscar atividade com relacionamentos
    const atividadeExistente = await db.atividade.findUnique({
      where: { id },
      include: {
        cronograma: {
          include: { orcamento: true }
        }
      }
    })

    if (!atividadeExistente) {
      return NextResponse.json({ error: 'Atividade não encontrada' }, { status: 404 })
    }

    // Verificar permissão
    if (user.permissao !== 'ADMIN_MASTER' && atividadeExistente.cronograma.orcamento.empresaId !== user.empresaId) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 403 })
    }

    const {
      nome,
      descricao,
      dataInicioPrevista,
      dataFimPrevista,
      dataInicioReal,
      dataFimReal,
      percentualConcluido,
      status,
      ordem
    } = body

    // Atualizar status automaticamente baseado no percentual
    let statusFinal = status
    if (percentualConcluido !== undefined) {
      const percentual = parseFloat(percentualConcluido)
      if (percentual >= 100) {
        statusFinal = 'concluido'
      } else if (percentual > 0) {
        statusFinal = 'em_andamento'
      }
    }

    const atividade = await db.atividade.update({
      where: { id },
      data: {
        nome,
        descricao,
        dataInicioPrevista: dataInicioPrevista ? new Date(dataInicioPrevista) : undefined,
        dataFimPrevista: dataFimPrevista ? new Date(dataFimPrevista) : null,
        dataInicioReal: dataInicioReal ? new Date(dataInicioReal) : null,
        dataFimReal: dataFimReal ? new Date(dataFimReal) : null,
        percentualConcluido: percentualConcluido ? parseFloat(percentualConcluido) : undefined,
        status: statusFinal,
        ordem: ordem !== undefined ? ordem : undefined
      }
    })

    return NextResponse.json(atividade)
  } catch (error) {
    console.error('Error updating atividade:', error)
    return NextResponse.json({ error: 'Erro ao atualizar atividade' }, { status: 500 })
  }
}

// DELETE - Excluir atividade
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

    // Buscar atividade com relacionamentos
    const atividade = await db.atividade.findUnique({
      where: { id },
      include: {
        cronograma: {
          include: { orcamento: true }
        }
      }
    })

    if (!atividade) {
      return NextResponse.json({ error: 'Atividade não encontrada' }, { status: 404 })
    }

    // Verificar permissão
    if (user.permissao !== 'ADMIN_MASTER' && atividade.cronograma.orcamento.empresaId !== user.empresaId) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 403 })
    }

    await db.atividade.delete({
      where: { id }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting atividade:', error)
    return NextResponse.json({ error: 'Erro ao excluir atividade' }, { status: 500 })
  }
}
