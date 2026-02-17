import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'

// GET - Listar cronogramas
export async function GET(request: NextRequest) {
  try {
    const user = await getSession()
    if (!user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const obraId = searchParams.get('obraId')
    const status = searchParams.get('status')

    const where: Record<string, unknown> = {}

    // Se não for admin master, filtrar por empresa através do orçamento
    if (user.permissao !== 'ADMIN_MASTER' && user.empresaId) {
      where.orcamento = { empresaId: user.empresaId }
    }

    if (obraId) {
      where.orcamentoId = obraId
    }

    if (status) {
      where.status = status
    }

    const [cronogramas, total] = await Promise.all([
      db.cronograma.findMany({
        where,
        include: {
          orcamento: {
            select: {
              id: true,
              obraNome: true,
              cliente: true,
              empresa: {
                select: { nome: true }
              }
            }
          },
          _count: {
            select: { atividades: true }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit
      }),
      db.cronograma.count({ where })
    ])

    // Calcular progresso de cada cronograma
    const cronogramasComProgresso = await Promise.all(
      cronogramas.map(async (cronograma) => {
        const atividades = await db.atividade.findMany({
          where: { cronogramaId: cronograma.id }
        })
        
        const totalAtividades = atividades.length
        const concluidas = atividades.filter(a => a.status === 'concluido').length
        const percentualGeral = totalAtividades > 0 
          ? Math.round(atividades.reduce((sum, a) => sum + a.percentualConcluido, 0) / totalAtividades)
          : 0

        return {
          ...cronograma,
          progresso: {
            totalAtividades,
            concluidas,
            percentualGeral
          }
        }
      })
    )

    return NextResponse.json({
      data: cronogramasComProgresso,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Error listing cronogramas:', error)
    return NextResponse.json({ error: 'Erro ao listar cronogramas' }, { status: 500 })
  }
}

// POST - Criar cronograma
export async function POST(request: NextRequest) {
  try {
    const user = await getSession()
    if (!user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const body = await request.json()
    const {
      orcamentoId,
      nome,
      dataInicio,
      dataFim,
      status
    } = body

    if (!orcamentoId || !nome || !dataInicio) {
      return NextResponse.json({ error: 'Orçamento, nome e data de início são obrigatórios' }, { status: 400 })
    }

    // Verificar se o orçamento existe e pertence à empresa do usuário
    const orcamento = await db.orcamento.findUnique({
      where: { id: orcamentoId }
    })

    if (!orcamento) {
      return NextResponse.json({ error: 'Orçamento não encontrado' }, { status: 404 })
    }

    if (user.permissao !== 'ADMIN_MASTER' && orcamento.empresaId !== user.empresaId) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 403 })
    }

    const cronograma = await db.cronograma.create({
      data: {
        orcamentoId,
        nome,
        dataInicio: new Date(dataInicio),
        dataFim: dataFim ? new Date(dataFim) : null,
        status: status || 'ativo'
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

    return NextResponse.json(cronograma, { status: 201 })
  } catch (error) {
    console.error('Error creating cronograma:', error)
    return NextResponse.json({ error: 'Erro ao criar cronograma' }, { status: 500 })
  }
}
