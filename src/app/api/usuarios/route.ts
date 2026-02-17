import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'
import { hashPassword } from '@/lib/auth'

// GET - Listar usuários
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

    const where: any = {}

    // Se não for admin master, filtrar por empresa
    if (user.permissao !== 'ADMIN_MASTER') {
      where.empresaId = user.empresaId
    }

    if (search) {
      where.OR = [
        { nome: { contains: search } },
        { email: { contains: search } }
      ]
    }

    const [usuarios, total] = await Promise.all([
      db.usuario.findMany({
        where,
        include: {
          empresa: {
            select: { nome: true }
          },
          permissao: {
            select: { nome: true, descricao: true }
          }
        },
        orderBy: { nome: 'asc' },
        skip: (page - 1) * limit,
        take: limit
      }),
      db.usuario.count({ where })
    ])

    // Remover senha do retorno
    const usuariosSemSenha = usuarios.map(({ senha, ...rest }) => rest)

    return NextResponse.json({
      data: usuariosSemSenha,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Error listing usuarios:', error)
    return NextResponse.json({ error: 'Erro ao listar usuários' }, { status: 500 })
  }
}

// POST - Criar usuário
export async function POST(request: NextRequest) {
  try {
    const user = await getSession()
    if (!user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const body = await request.json()
    const { nome, email, senha, cargo, permissaoId, empresaId } = body

    if (!nome || !email || !senha) {
      return NextResponse.json({ error: 'Nome, email e senha são obrigatórios' }, { status: 400 })
    }

    // Verificar se email já existe
    const existente = await db.usuario.findUnique({
      where: { email }
    })

    if (existente) {
      return NextResponse.json({ error: 'Email já cadastrado' }, { status: 400 })
    }

    // Definir empresa
    const empresaFinal = user.permissao === 'ADMIN_MASTER' 
      ? empresaId 
      : user.empresaId

    const senhaHash = await hashPassword(senha)

    const usuario = await db.usuario.create({
      data: {
        nome,
        email,
        senha: senhaHash,
        cargo,
        permissaoId,
        empresaId: empresaFinal,
        status: 'ativo'
      },
      include: {
        empresa: {
          select: { nome: true }
        },
        permissao: {
          select: { nome: true }
        }
      }
    })

    // Remover senha do retorno
    const { senha: _, ...usuarioSemSenha } = usuario

    return NextResponse.json(usuarioSemSenha, { status: 201 })
  } catch (error) {
    console.error('Error creating usuario:', error)
    return NextResponse.json({ error: 'Erro ao criar usuário' }, { status: 500 })
  }
}
