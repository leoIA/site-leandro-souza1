import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'

// GET - Buscar cronograma por ID com atividades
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

    const cronograma = await db.cronograma.findUnique({
      where: { id },
      include: {
        orcamento: {
          select: {
            id: true,
            obraNome: true,
            cliente: true,
            local: true,
            dataInicioPrevista: true,
            dataFimPrevista: true,
            empresa: {
              select: { nome: true }
            }
          }
        },
        atividades: {
          orderBy: { ordem: 'asc' }
        }
      }
    })

    if (!cronograma) {
      return NextResponse.json({ error: 'Cronograma não encontrado' }, { status: 404 })
    }

    // Verificar permissão
    if (user.permissao !== 'ADMIN_MASTER' && cronograma.orcamento.empresaId !== user.empresaId) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 403 })
    }

    // Calcular estatísticas
    const totalAtividades = cronograma.atividades.length
    const concluidas = cronograma.atividades.filter(a => a.status === 'concluido').length
    const emAndamento = cronograma.atividades.filter(a => a.status === 'em_andamento').length
    const atrasadas = cronograma.atividades.filter(a => a.status === 'atrasado').length
    const pendentes = cronograma.atividades.filter(a => a.status === 'pendente').length
    const percentualGeral = totalAtividades > 0 
      ? Math.round(cronograma.atividades.reduce((sum, a) => sum + a.percentualConcluido, 0) / totalAtividades)
      : 0

    return NextResponse.json({
      ...cronograma,
      estatisticas: {
        totalAtividades,
        concluidas,
        emAndamento,
        atrasadas,
        pendentes,
        percentualGeral
      }
    })
  } catch (error) {
    console.error('Error fetching cronograma:', error)
    return NextResponse.json({ error: 'Erro ao buscar cronograma' }, { status: 500 })
  }
}

// PUT - Atualizar cronograma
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

    const cronogramaExistente = await db.cronograma.findUnique({
      where: { id },
      include: { orcamento: true }
    })

    if (!cronogramaExistente) {
      return NextResponse.json({ error: 'Cronograma não encontrado' }, { status: 404 })
    }

    // Verificar permissão
    if (user.permissao !== 'ADMIN_MASTER' && cronogramaExistente.orcamento.empresaId !== user.empresaId) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 403 })
    }

    const {
      nome,
      dataInicio,
      dataFim,
      status
    } = body

    const cronograma = await db.cronograma.update({
      where: { id },
      data: {
        nome,
        dataInicio: dataInicio ? new Date(dataInicio) : undefined,
        dataFim: dataFim ? new Date(dataFim) : null,
        status
      },
      include: {
        orcamento: {
          select: {
            id: true,
            obraNome: true
          }
        }
      }
    })

    return NextResponse.json(cronograma)
  } catch (error) {
    console.error('Error updating cronograma:', error)
    return NextResponse.json({ error: 'Erro ao atualizar cronograma' }, { status: 500 })
  }
}

// DELETE - Excluir cronograma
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

    const cronograma = await db.cronograma.findUnique({
      where: { id },
      include: { orcamento: true }
    })

    if (!cronograma) {
      return NextResponse.json({ error: 'Cronograma não encontrado' }, { status: 404 })
    }

    // Verificar permissão
    if (user.permissao !== 'ADMIN_MASTER' && cronograma.orcamento.empresaId !== user.empresaId) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 403 })
    }

    await db.cronograma.delete({
      where: { id }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting cronograma:', error)
    return NextResponse.json({ error: 'Erro ao excluir cronograma' }, { status: 500 })
  }
}
