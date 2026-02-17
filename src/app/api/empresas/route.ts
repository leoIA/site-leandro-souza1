import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'

// GET - Listar empresas
export async function GET(request: NextRequest) {
  try {
    const user = await getSession()
    if (!user || user.permissao !== 'ADMIN_MASTER') {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const search = searchParams.get('search')
    const status = searchParams.get('status')

    const where: any = {}

    if (search) {
      where.OR = [
        { nome: { contains: search } },
        { cnpj: { contains: search } }
      ]
    }

    if (status) {
      where.status = status
    }

    const [empresas, total] = await Promise.all([
      db.empresa.findMany({
        where,
        include: {
          plano: true,
          _count: {
            select: { usuarios: true, orcamentos: true }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit
      }),
      db.empresa.count({ where })
    ])

    return NextResponse.json({
      data: empresas,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Error listing empresas:', error)
    return NextResponse.json({ error: 'Erro ao listar empresas' }, { status: 500 })
  }
}

// POST - Criar empresa
export async function POST(request: NextRequest) {
  try {
    const user = await getSession()
    if (!user || user.permissao !== 'ADMIN_MASTER') {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 403 })
    }

    const body = await request.json()
    const { nome, cnpj, email, telefone, endereco, planoId, dataExpiracao } = body

    if (!nome || !cnpj || !email) {
      return NextResponse.json({ error: 'Nome, CNPJ e email são obrigatórios' }, { status: 400 })
    }

    // Verificar se CNPJ já existe
    const existente = await db.empresa.findUnique({
      where: { cnpj }
    })

    if (existente) {
      return NextResponse.json({ error: 'CNPJ já cadastrado' }, { status: 400 })
    }

    const empresa = await db.empresa.create({
      data: {
        nome,
        cnpj,
        email,
        telefone,
        endereco,
        planoId,
        dataExpiracao: dataExpiracao ? new Date(dataExpiracao) : null,
        status: 'ativo'
      },
      include: {
        plano: true
      }
    })

    return NextResponse.json(empresa, { status: 201 })
  } catch (error) {
    console.error('Error creating empresa:', error)
    return NextResponse.json({ error: 'Erro ao criar empresa' }, { status: 500 })
  }
}
