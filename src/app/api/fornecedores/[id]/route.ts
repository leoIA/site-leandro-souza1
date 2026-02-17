import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'

// GET - Buscar fornecedor por ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSession()
    if (!user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const { id } = await params

    const fornecedor = await db.fornecedor.findUnique({
      where: { id },
      include: {
        empresa: {
          select: { nome: true, cnpj: true, email: true }
        },
        cotacoes: {
          include: {
            orcamento: {
              select: { obraNome: true }
            }
          },
          orderBy: { createdAt: 'desc' },
          take: 10
        },
        _count: {
          select: { cotacoes: true }
        }
      }
    })

    if (!fornecedor) {
      return NextResponse.json({ error: 'Fornecedor não encontrado' }, { status: 404 })
    }

    // Verificar permissão
    if (user.permissao !== 'ADMIN_MASTER' && fornecedor.empresaId !== user.empresaId) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 403 })
    }

    // Calcular estatísticas de cotações
    const cotacoesStats = {
      total: fornecedor._count.cotacoes,
      aprovadas: fornecedor.cotacoes.filter(c => c.status === 'aprovada').length,
      pendentes: fornecedor.cotacoes.filter(c => c.status === 'solicitada' || c.status === 'recebida').length,
      valorTotal: fornecedor.cotacoes.reduce((sum, c) => sum + c.valorTotal, 0)
    }

    return NextResponse.json({
      ...fornecedor,
      cotacoesStats
    })
  } catch (error) {
    console.error('Error fetching fornecedor:', error)
    return NextResponse.json({ error: 'Erro ao buscar fornecedor' }, { status: 500 })
  }
}

// PUT - Atualizar fornecedor
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSession()
    if (!user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const { id } = await params
    const body = await request.json()

    const fornecedorExistente = await db.fornecedor.findUnique({
      where: { id }
    })

    if (!fornecedorExistente) {
      return NextResponse.json({ error: 'Fornecedor não encontrado' }, { status: 404 })
    }

    // Verificar permissão
    if (user.permissao !== 'ADMIN_MASTER' && fornecedorExistente.empresaId !== user.empresaId) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 403 })
    }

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

    // Validar CNPJ único se alterado
    if (cnpj && cnpj !== fornecedorExistente.cnpj) {
      const existente = await db.fornecedor.findFirst({
        where: {
          cnpj,
          empresaId: fornecedorExistente.empresaId,
          id: { not: id }
        }
      })

      if (existente) {
        return NextResponse.json({ error: 'CNPJ já cadastrado para outro fornecedor' }, { status: 400 })
      }
    }

    const fornecedor = await db.fornecedor.update({
      where: { id },
      data: {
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
      },
      include: {
        empresa: {
          select: { nome: true }
        }
      }
    })

    return NextResponse.json(fornecedor)
  } catch (error) {
    console.error('Error updating fornecedor:', error)
    return NextResponse.json({ error: 'Erro ao atualizar fornecedor' }, { status: 500 })
  }
}

// DELETE - Excluir fornecedor
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSession()
    if (!user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const { id } = await params

    const fornecedor = await db.fornecedor.findUnique({
      where: { id },
      include: {
        _count: {
          select: { cotacoes: true }
        }
      }
    })

    if (!fornecedor) {
      return NextResponse.json({ error: 'Fornecedor não encontrado' }, { status: 404 })
    }

    // Verificar permissão
    if (user.permissao !== 'ADMIN_MASTER' && fornecedor.empresaId !== user.empresaId) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 403 })
    }

    // Verificar se há cotações vinculadas
    if (fornecedor._count.cotacoes > 0) {
      return NextResponse.json({ 
        error: 'Não é possível excluir fornecedor com cotações vinculadas. Inative o fornecedor em vez de excluir.' 
      }, { status: 400 })
    }

    await db.fornecedor.delete({
      where: { id }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting fornecedor:', error)
    return NextResponse.json({ error: 'Erro ao excluir fornecedor' }, { status: 500 })
  }
}
