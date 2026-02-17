import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'

// GET - Listar atividades de um cronograma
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

    // Verificar se o cronograma existe e pertence à empresa do usuário
    const cronograma = await db.cronograma.findUnique({
      where: { id },
      include: { orcamento: true }
    })

    if (!cronograma) {
      return NextResponse.json({ error: 'Cronograma não encontrado' }, { status: 404 })
    }

    if (user.permissao !== 'ADMIN_MASTER' && cronograma.orcamento.empresaId !== user.empresaId) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')

    const where: Record<string, unknown> = { cronogramaId: id }

    if (status) {
      where.status = status
    }

    const atividades = await db.atividade.findMany({
      where,
      orderBy: { ordem: 'asc' }
    })

    return NextResponse.json({
      data: atividades,
      total: atividades.length
    })
  } catch (error) {
    console.error('Error listing atividades:', error)
    return NextResponse.json({ error: 'Erro ao listar atividades' }, { status: 500 })
  }
}

// POST - Criar atividade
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

    // Verificar se o cronograma existe e pertence à empresa do usuário
    const cronograma = await db.cronograma.findUnique({
      where: { id },
      include: { orcamento: true }
    })

    if (!cronograma) {
      return NextResponse.json({ error: 'Cronograma não encontrado' }, { status: 404 })
    }

    if (user.permissao !== 'ADMIN_MASTER' && cronograma.orcamento.empresaId !== user.empresaId) {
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

    if (!nome || !dataInicioPrevista) {
      return NextResponse.json({ error: 'Nome e data de início prevista são obrigatórios' }, { status: 400 })
    }

    // Se ordem não for informada, buscar a próxima
    let ordemFinal = ordem
    if (ordemFinal === undefined || ordemFinal === null) {
      const ultimaAtividade = await db.atividade.findFirst({
        where: { cronogramaId: id },
        orderBy: { ordem: 'desc' }
      })
      ordemFinal = (ultimaAtividade?.ordem || 0) + 1
    }

    const atividade = await db.atividade.create({
      data: {
        cronogramaId: id,
        nome,
        descricao,
        dataInicioPrevista: new Date(dataInicioPrevista),
        dataFimPrevista: dataFimPrevista ? new Date(dataFimPrevista) : null,
        dataInicioReal: dataInicioReal ? new Date(dataInicioReal) : null,
        dataFimReal: dataFimReal ? new Date(dataFimReal) : null,
        percentualConcluido: percentualConcluido ? parseFloat(percentualConcluido) : 0,
        status: status || 'pendente',
        ordem: ordemFinal
      }
    })

    return NextResponse.json(atividade, { status: 201 })
  } catch (error) {
    console.error('Error creating atividade:', error)
    return NextResponse.json({ error: 'Erro ao criar atividade' }, { status: 500 })
  }
}
