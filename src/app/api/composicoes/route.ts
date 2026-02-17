import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'

// GET - Listar composições
export async function GET(request: NextRequest) {
  try {
    const user = await getSession()
    if (!user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const search = searchParams.get('search')
    const categoria = searchParams.get('categoria')

    const where: any = {}

    if (search) {
      where.OR = [
        { nome: { contains: search } },
        { codigo: { contains: search } }
      ]
    }

    if (categoria) {
      where.categoria = categoria
    }

    const [composicoes, total] = await Promise.all([
      db.composicao.findMany({
        where,
        include: {
          itens: {
            include: {
              insumo: true
            }
          }
        },
        orderBy: { nome: 'asc' },
        skip: (page - 1) * limit,
        take: limit
      }),
      db.composicao.count({ where })
    ])

    // Calcular custo unitário para cada composição
    const composicoesComCusto = composicoes.map(comp => {
      const custoUnitario = comp.itens.reduce((total, item) => total + item.custoTotal, 0)
      return {
        ...comp,
        custoUnitario
      }
    })

    return NextResponse.json({
      data: composicoesComCusto,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Error listing composicoes:', error)
    return NextResponse.json({ error: 'Erro ao listar composições' }, { status: 500 })
  }
}

// POST - Criar composição
export async function POST(request: NextRequest) {
  try {
    const user = await getSession()
    if (!user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const body = await request.json()
    const { codigo, nome, unidade, tipo, categoria, produtividade, itens } = body

    if (!codigo || !nome || !unidade) {
      return NextResponse.json({ error: 'Código, nome e unidade são obrigatórios' }, { status: 400 })
    }

    // Verificar se código já existe
    const existente = await db.composicao.findUnique({
      where: { codigo }
    })

    if (existente) {
      return NextResponse.json({ error: 'Código já cadastrado' }, { status: 400 })
    }

    const composicao = await db.composicao.create({
      data: {
        codigo,
        nome,
        unidade,
        tipo: tipo || 'servico',
        categoria,
        produtividade: produtividade ? parseFloat(produtividade) : null
      }
    })

    // Adicionar itens se fornecidos
    if (itens && itens.length > 0) {
      for (const item of itens) {
        const insumo = await db.insumo.findUnique({
          where: { id: item.insumoId }
        })

        if (insumo) {
          const custoTotal = insumo.precoMedio * item.coeficiente * (1 + (item.perda || 0) / 100)

          await db.composicaoItem.create({
            data: {
              composicaoId: composicao.id,
              insumoId: item.insumoId,
              coeficiente: item.coeficiente,
              perda: item.perda || 0,
              custoTotal
            }
          })
        }
      }
    }

    return NextResponse.json(composicao, { status: 201 })
  } catch (error) {
    console.error('Error creating composicao:', error)
    return NextResponse.json({ error: 'Erro ao criar composição' }, { status: 500 })
  }
}
