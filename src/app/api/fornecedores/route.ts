import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'

// GET - Listar fornecedores
export async function GET(request: NextRequest) {
  try {
    const user = await getSession()
    if (!user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const search = searchParams.get('search')
    const status = searchParams.get('status')
    const cidade = searchParams.get('cidade')
    const estado = searchParams.get('estado')

    const where: Record<string, unknown> = {}

    // Se não for admin master, filtrar por empresa
    if (user.permissao !== 'ADMIN_MASTER' && user.empresaId) {
      where.empresaId = user.empresaId
    }

    if (search) {
      where.OR = [
        { nomeFantasia: { contains: search } },
        { razaoSocial: { contains: search } },
        { cnpj: { contains: search } },
        { contato: { contains: search } },
        { email: { contains: search } }
      ]
    }

    if (status) {
      where.status = status
    }

    if (cidade) {
      where.cidade = { contains: cidade }
    }

    if (estado) {
      where.estado = estado
    }

    const [fornecedores, total] = await Promise.all([
      db.fornecedor.findMany({
        where,
        include: {
          empresa: {
            select: { nome: true }
          },
          _count: {
            select: { cotacoes: true }
          }
        },
        orderBy: { nomeFantasia: 'asc' },
        skip: (page - 1) * limit,
        take: limit
      }),
      db.fornecedor.count({ where })
    ])

    return NextResponse.json({
      data: fornecedores,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Error listing fornecedores:', error)
    return NextResponse.json({ error: 'Erro ao listar fornecedores' }, { status: 500 })
  }
}

// POST - Criar fornecedor
export async function POST(request: NextRequest) {
  try {
    const user = await getSession()
    if (!user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const body = await request.json()
    const {
      nomeFantasia,
      razaoSocial,
      cnpj,
      contato,
      email,
      telefone,
      endereco,
      cidade,
      estado,
      observacoes,
      status
    } = body

    if (!nomeFantasia) {
      return NextResponse.json({ error: 'Nome fantasia é obrigatório' }, { status: 400 })
    }

    // Validar CNPJ único se fornecido
    if (cnpj) {
      const empresaId = user.permissao === 'ADMIN_MASTER' ? body.empresaId : user.empresaId
      const existente = await db.fornecedor.findFirst({
        where: {
          cnpj,
          empresaId
        }
      })

      if (existente) {
        return NextResponse.json({ error: 'CNPJ já cadastrado para esta empresa' }, { status: 400 })
      }
    }

    const empresaId = user.permissao === 'ADMIN_MASTER' ? body.empresaId : user.empresaId
    if (!empresaId) {
      return NextResponse.json({ error: 'Usuário não está vinculado a uma empresa' }, { status: 400 })
    }

    const fornecedor = await db.fornecedor.create({
      data: {
        empresaId,
        nomeFantasia,
        razaoSocial,
        cnpj,
        contato,
        email,
        telefone,
        endereco,
        cidade,
        estado,
        observacoes,
        status: status || 'ativo'
      },
      include: {
        empresa: {
          select: { nome: true }
        }
      }
    })

    return NextResponse.json(fornecedor, { status: 201 })
  } catch (error) {
    console.error('Error creating fornecedor:', error)
    return NextResponse.json({ error: 'Erro ao criar fornecedor' }, { status: 500 })
  }
}
