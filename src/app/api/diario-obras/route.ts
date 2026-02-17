import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'

// GET - Listar diário de obras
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
    const data = searchParams.get('data')
    const dataInicio = searchParams.get('dataInicio')
    const dataFim = searchParams.get('dataFim')
    const clima = searchParams.get('clima')

    const where: Record<string, unknown> = {}

    // Se não for admin master, filtrar por empresa através do orçamento
    if (user.permissao !== 'ADMIN_MASTER' && user.empresaId) {
      where.obra = { empresaId: user.empresaId }
    }

    if (obraId) {
      where.obraId = obraId
    }

    if (data) {
      const dataDate = new Date(data)
      where.data = dataDate
    } else if (dataInicio || dataFim) {
      const dataFilter: Record<string, Date> = {}
      if (dataInicio) dataFilter.gte = new Date(dataInicio)
      if (dataFim) dataFilter.lte = new Date(dataFim)
      where.data = dataFilter
    }

    if (clima) {
      where.clima = clima
    }

    const [diarios, total] = await Promise.all([
      db.diarioObra.findMany({
        where,
        include: {
          obra: {
            select: {
              id: true,
              obraNome: true,
              cliente: true,
              empresa: {
                select: { nome: true }
              }
            }
          },
          responsavel: {
            select: { id: true, nome: true, cargo: true }
          },
          _count: {
            select: { maoObra: true }
          }
        },
        orderBy: [
          { data: 'desc' },
          { createdAt: 'desc' }
        ],
        skip: (page - 1) * limit,
        take: limit
      }),
      db.diarioObra.count({ where })
    ])

    // Calcular totais de mão de obra para cada diário
    const diariosComTotais = await Promise.all(
      diarios.map(async (diario) => {
        const maoObra = await db.diarioMaoObra.findMany({
          where: { diarioId: diario.id }
        })
        
        const totalFuncionarios = maoObra.reduce((sum, m) => sum + m.quantidade, 0)
        const totalHoras = maoObra.reduce((sum, m) => sum + (m.quantidade * m.horasTrabalhadas), 0)

        return {
          ...diario,
          totaisMaoObra: {
            totalFuncionarios,
            totalHoras,
            quantidadeRegistros: maoObra.length
          }
        }
      })
    )

    return NextResponse.json({
      data: diariosComTotais,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Error listing diario obras:', error)
    return NextResponse.json({ error: 'Erro ao listar diário de obras' }, { status: 500 })
  }
}

// POST - Criar entrada no diário de obras
export async function POST(request: NextRequest) {
  try {
    const user = await getSession()
    if (!user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const body = await request.json()
    const {
      obraId,
      data,
      turno,
      clima,
      ocorrencias,
      observacoes,
      responsavelId,
      maoObra
    } = body

    if (!obraId || !data) {
      return NextResponse.json({ error: 'Obra e data são obrigatórios' }, { status: 400 })
    }

    // Verificar se a obra existe e pertence à empresa do usuário
    const obra = await db.orcamento.findUnique({
      where: { id: obraId }
    })

    if (!obra) {
      return NextResponse.json({ error: 'Obra não encontrada' }, { status: 404 })
    }

    if (user.permissao !== 'ADMIN_MASTER' && obra.empresaId !== user.empresaId) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 403 })
    }

    // Criar diário e mão de obra em uma transação
    const diario = await db.$transaction(async (tx) => {
      const novoDiario = await tx.diarioObra.create({
        data: {
          obraId,
          data: new Date(data),
          turno: turno || 'manha',
          clima: clima || 'bom',
          ocorrencias,
          observacoes,
          responsavelId: responsavelId || user.id
        }
      })

      // Criar registros de mão de obra se fornecidos
      if (maoObra && Array.isArray(maoObra) && maoObra.length > 0) {
        await tx.diarioMaoObra.createMany({
          data: maoObra.map((m: { funcao: string; quantidade: number; horasTrabalhadas?: number; observacoes?: string }) => ({
            diarioId: novoDiario.id,
            funcao: m.funcao,
            quantidade: m.quantidade || 0,
            horasTrabalhadas: m.horasTrabalhadas || 8,
            observacoes: m.observacoes
          }))
        })
      }

      return novoDiario
    })

    // Buscar o diário completo para retornar
    const diarioCompleto = await db.diarioObra.findUnique({
      where: { id: diario.id },
      include: {
        obra: {
          select: {
            id: true,
            obraNome: true
          }
        },
        responsavel: {
          select: { id: true, nome: true }
        },
        maoObra: true
      }
    })

    return NextResponse.json(diarioCompleto, { status: 201 })
  } catch (error) {
    console.error('Error creating diario obra:', error)
    return NextResponse.json({ error: 'Erro ao criar diário de obra' }, { status: 500 })
  }
}
