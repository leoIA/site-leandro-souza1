import { NextRequest, NextResponse } from 'next/server'
import { getOrchestrator } from '@/lib/ai/orchestrator'
import { getSession } from '@/lib/auth'
import { db } from '@/lib/db'

// POST - Chat with AI
export async function POST(request: NextRequest) {
  try {
    const user = await getSession()
    if (!user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const body = await request.json()
    const { message, conversationId, context } = body

    if (!message) {
      return NextResponse.json({ error: 'Mensagem é obrigatória' }, { status: 400 })
    }

    // Get orchestrator
    const orchestrator = await getOrchestrator()

    // Create or get conversation
    let conversa = null
    if (conversationId) {
      conversa = await db.conversaIA.findUnique({
        where: { id: conversationId }
      })
    }

    if (!conversa) {
      conversa = await db.conversaIA.create({
        data: {
          usuarioId: user.id,
          empresaId: user.empresaId,
          tipo: context?.type || 'chat',
          contexto: context ? JSON.stringify(context) : null
        }
      })
    }

    // Save user message
    await db.mensagemIA.create({
      data: {
        conversaId: conversa.id,
        role: 'user',
        conteudo: message
      }
    })

    // Get AI response
    const result = await orchestrator.orchestrate(message, conversa.id)

    // Save AI response
    await db.mensagemIA.create({
      data: {
        conversaId: conversa.id,
        role: 'assistant',
        conteudo: result.response
      }
    })

    // Update conversation
    await db.conversaIA.update({
      where: { id: conversa.id },
      data: { updatedAt: new Date() }
    })

    return NextResponse.json({
      success: true,
      response: result.response,
      conversationId: conversa.id,
      agentsUsed: result.agentsUsed,
      metadata: result.metadata
    })
  } catch (error) {
    console.error('AI Chat error:', error)
    return NextResponse.json({ 
      error: 'Erro ao processar mensagem',
      details: String(error)
    }, { status: 500 })
  }
}

// GET - Get conversation history
export async function GET(request: NextRequest) {
  try {
    const user = await getSession()
    if (!user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const conversationId = searchParams.get('conversationId')

    if (conversationId) {
      const conversa = await db.conversaIA.findUnique({
        where: { id: conversationId },
        include: {
          mensagens: {
            orderBy: { createdAt: 'asc' }
          }
        }
      })

      return NextResponse.json({ conversa })
    }

    // List conversations
    const conversas = await db.conversaIA.findMany({
      where: {
        usuarioId: user.id
      },
      orderBy: { updatedAt: 'desc' },
      take: 20
    })

    return NextResponse.json({ conversas })
  } catch (error) {
    console.error('Get conversations error:', error)
    return NextResponse.json({ error: 'Erro ao buscar conversas' }, { status: 500 })
  }
}

// DELETE - Delete conversation
export async function DELETE(request: NextRequest) {
  try {
    const user = await getSession()
    if (!user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const conversationId = searchParams.get('conversationId')

    if (!conversationId) {
      return NextResponse.json({ error: 'ID da conversa é obrigatório' }, { status: 400 })
    }

    await db.conversaIA.delete({
      where: { id: conversationId }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Delete conversation error:', error)
    return NextResponse.json({ error: 'Erro ao excluir conversa' }, { status: 500 })
  }
}
