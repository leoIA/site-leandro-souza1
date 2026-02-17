import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'

// GET - List AI configurations
export async function GET(request: NextRequest) {
  try {
    const user = await getSession()
    if (!user || user.permissao !== 'ADMIN_MASTER') {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 403 })
    }

    const configuracoes = await db.configuracaoIA.findMany({
      orderBy: { prioridade: 'asc' }
    })

    // Get stats
    const stats = await db.logIA.aggregate({
      where: {
        createdAt: {
          gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) // Last 30 days
        }
      },
      _count: { id: true },
      _sum: { tokensUsados: true, tempoMs: true }
    })

    return NextResponse.json({
      data: configuracoes,
      stats: {
        totalCalls: stats._count.id,
        totalTokens: stats._sum.tokensUsados || 0,
        avgTime: stats._sum.tempoMs ? Math.round(stats._sum.tempoMs / stats._count.id) : 0
      }
    })
  } catch (error) {
    console.error('Error listing AI configs:', error)
    return NextResponse.json({ error: 'Erro ao listar configurações' }, { status: 500 })
  }
}

// POST - Create AI configuration
export async function POST(request: NextRequest) {
  try {
    const user = await getSession()
    if (!user || user.permissao !== 'ADMIN_MASTER') {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 403 })
    }

    const body = await request.json()
    const {
      nome,
      provider,
      modelo,
      apiKey,
      endpoint,
      systemPrompt,
      temperatura,
      maxTokens,
      especialidade,
      prioridade,
      ativo
    } = body

    if (!nome || !provider || !modelo) {
      return NextResponse.json({ error: 'Nome, provider e modelo são obrigatórios' }, { status: 400 })
    }

    const config = await db.configuracaoIA.create({
      data: {
        nome,
        provider,
        modelo,
        apiKey,
        endpoint,
        systemPrompt,
        temperatura: temperatura || 0.7,
        maxTokens: maxTokens || 4096,
        especialidade,
        prioridade: prioridade || 5,
        ativo: ativo !== false
      }
    })

    return NextResponse.json(config, { status: 201 })
  } catch (error) {
    console.error('Error creating AI config:', error)
    return NextResponse.json({ error: 'Erro ao criar configuração' }, { status: 500 })
  }
}

// PUT - Update AI configuration
export async function PUT(request: NextRequest) {
  try {
    const user = await getSession()
    if (!user || user.permissao !== 'ADMIN_MASTER') {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 403 })
    }

    const body = await request.json()
    const { id, ...data } = body

    if (!id) {
      return NextResponse.json({ error: 'ID é obrigatório' }, { status: 400 })
    }

    const config = await db.configuracaoIA.update({
      where: { id },
      data
    })

    return NextResponse.json(config)
  } catch (error) {
    console.error('Error updating AI config:', error)
    return NextResponse.json({ error: 'Erro ao atualizar configuração' }, { status: 500 })
  }
}

// DELETE - Delete AI configuration
export async function DELETE(request: NextRequest) {
  try {
    const user = await getSession()
    if (!user || user.permissao !== 'ADMIN_MASTER') {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json({ error: 'ID é obrigatório' }, { status: 400 })
    }

    await db.configuracaoIA.delete({
      where: { id }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting AI config:', error)
    return NextResponse.json({ error: 'Erro ao excluir configuração' }, { status: 500 })
  }
}
