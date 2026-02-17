import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'

// GET - Listar orçamentos
export async function GET(request: NextRequest) {
  try {
    const user = await getSession()
    if (!user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const status = searchParams.get('status')
    const search = searchParams.get('search')

    const where: any = {}
    
    // Se não for admin master, filtrar por empresa
    if (user.permissao !== 'ADMIN_MASTER' && user.empresaId) {
      where.empresaId = user.empresaId
    }

    if (status) {
      where.status = status
    }

    if (search) {
      where.OR = [
        { obraNome: { contains: search } },
        { cliente: { contains: search } }
      ]
    }

    const [orcamentos, total] = await Promise.all([
      db.orcamento.findMany({
        where,
        include: {
          empresa: {
            select: { nome: true }
          },
          _count: {
            select: { itens: true }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit
      }),
      db.orcamento.count({ where })
    ])

    return NextResponse.json({
      data: orcamentos,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Error listing orcamentos:', error)
    return NextResponse.json({ error: 'Erro ao listar orçamentos' }, { status: 500 })
  }
}

// POST - Criar orçamento
export async function POST(request: NextRequest) {
  try {
    const user = await getSession()
    if (!user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const body = await request.json()
    const {
      obraNome,
      cliente,
      local,
      dataInicioPrevista,
      dataFimPrevista,
      areaConstruida,
      tipoObra,
      bdiPercentual,
      observacoes
    } = body

    if (!obraNome) {
      return NextResponse.json({ error: 'Nome da obra é obrigatório' }, { status: 400 })
    }

    const empresaId = user.empresaId
    if (!empresaId) {
      return NextResponse.json({ error: 'Usuário não está vinculado a uma empresa' }, { status: 400 })
    }

    const orcamento = await db.orcamento.create({
      data: {
        empresaId,
        obraNome,
        cliente,
        local,
        dataInicioPrevista: dataInicioPrevista ? new Date(dataInicioPrevista) : null,
        dataFimPrevista: dataFimPrevista ? new Date(dataFimPrevista) : null,
        areaConstruida: areaConstruida ? parseFloat(areaConstruida) : null,
        tipoObra,
        bdiPercentual: bdiPercentual ? parseFloat(bdiPercentual) : 22.5,
        observacoes,
        status: 'rascunho'
      }
    })

    return NextResponse.json(orcamento, { status: 201 })
  } catch (error) {
    console.error('Error creating orcamento:', error)
    return NextResponse.json({ error: 'Erro ao criar orçamento' }, { status: 500 })
  }
}
