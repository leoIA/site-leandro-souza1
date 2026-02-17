import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'

// GET - Listar insumos
export async function GET(request: NextRequest) {
  try {
    const user = await getSession()
    if (!user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '50')
    const search = searchParams.get('search')
    const tipo = searchParams.get('tipo')
    const categoria = searchParams.get('categoria')

    const where: any = {}

    if (search) {
      where.OR = [
        { nome: { contains: search } },
        { codigo: { contains: search } }
      ]
    }

    if (tipo) {
      where.tipo = tipo
    }

    if (categoria) {
      where.categoria = categoria
    }

    const [insumos, total] = await Promise.all([
      db.insumo.findMany({
        where,
        orderBy: { nome: 'asc' },
        skip: (page - 1) * limit,
        take: limit
      }),
      db.insumo.count({ where })
    ])

    return NextResponse.json({
      data: insumos,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Error listing insumos:', error)
    return NextResponse.json({ error: 'Erro ao listar insumos' }, { status: 500 })
  }
}

// POST - Criar insumo
export async function POST(request: NextRequest) {
  try {
    const user = await getSession()
    if (!user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const body = await request.json()
    const { codigo, nome, unidade, tipo, categoria, precoMedio, precoSinapi } = body

    if (!codigo || !nome || !unidade || !tipo) {
      return NextResponse.json({ error: 'Código, nome, unidade e tipo são obrigatórios' }, { status: 400 })
    }

    // Verificar se código já existe
    const existente = await db.insumo.findUnique({
      where: { codigo }
    })

    if (existente) {
      return NextResponse.json({ error: 'Código já cadastrado' }, { status: 400 })
    }

    const insumo = await db.insumo.create({
      data: {
        codigo,
        nome,
        unidade,
        tipo,
        categoria,
        precoMedio: precoMedio ? parseFloat(precoMedio) : 0,
        precoSinapi: precoSinapi ? parseFloat(precoSinapi) : 0
      }
    })

    return NextResponse.json(insumo, { status: 201 })
  } catch (error) {
    console.error('Error creating insumo:', error)
    return NextResponse.json({ error: 'Erro ao criar insumo' }, { status: 500 })
  }
}
