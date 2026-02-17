import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'

// GET - Listar planos
export async function GET() {
  try {
    const planos = await db.plano.findMany({
      where: { status: 'ativo' },
      orderBy: { ordem: 'asc' },
      include: {
        _count: {
          select: { empresas: true }
        }
      }
    })

    // Parse recursos JSON
    const planosComRecursos = planos.map(plano => ({
      ...plano,
      recursos: JSON.parse(plano.recursosJson)
    }))

    return NextResponse.json(planosComRecursos)
  } catch (error) {
    console.error('Error listing planos:', error)
    return NextResponse.json({ error: 'Erro ao listar planos' }, { status: 500 })
  }
}

// POST - Criar plano (admin master)
export async function POST(request: Request) {
  try {
    const user = await getSession()
    if (!user || user.permissao !== 'ADMIN_MASTER') {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 403 })
    }

    const body = await request.json()
    const { nome, codigo, valorMensal, valorAnual, descricao, recursos, ordem, destaque } = body

    if (!nome || !codigo) {
      return NextResponse.json({ error: 'Nome e código são obrigatórios' }, { status: 400 })
    }

    const plano = await db.plano.create({
      data: {
        nome,
        codigo,
        valorMensal: parseFloat(valorMensal) || 0,
        valorAnual: parseFloat(valorAnual) || 0,
        descricao,
        recursosJson: JSON.stringify(recursos || {}),
        ordem: ordem || 0,
        destaque: destaque || false,
        status: 'ativo'
      }
    })

    return NextResponse.json(plano, { status: 201 })
  } catch (error) {
    console.error('Error creating plano:', error)
    return NextResponse.json({ error: 'Erro ao criar plano' }, { status: 500 })
  }
}
