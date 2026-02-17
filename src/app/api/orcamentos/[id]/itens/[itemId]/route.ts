import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'

// DELETE - Remover item do orçamento
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; itemId: string }> }
) {
  try {
    const user = await getSession()
    if (!user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const { id, itemId } = await params

    // Verificar se o item existe e pertence ao orçamento
    const item = await db.orcamentoItem.findFirst({
      where: { 
        id: itemId,
        orcamentoId: id
      },
      include: {
        orcamento: true
      }
    })

    if (!item) {
      return NextResponse.json({ error: 'Item não encontrado' }, { status: 404 })
    }

    // Verificar permissão
    if (user.permissao !== 'ADMIN_MASTER' && item.orcamento.empresaId !== user.empresaId) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 403 })
    }

    // Excluir o item
    await db.orcamentoItem.delete({
      where: { id: itemId }
    })

    // Atualizar totais do orçamento
    await atualizarTotaisOrcamento(id)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting item:', error)
    return NextResponse.json({ error: 'Erro ao excluir item' }, { status: 500 })
  }
}

// Função para atualizar os totais do orçamento
async function atualizarTotaisOrcamento(orcamentoId: string) {
  const itens = await db.orcamentoItem.findMany({
    where: { orcamentoId: orcamentoId }
  })

  const custoDireto = itens.reduce((total, item) => total + item.custoTotal, 0)
  
  const orcamento = await db.orcamento.findUnique({
    where: { id: orcamentoId }
  })

  const bdiPercentual = orcamento?.bdiPercentual || 22.5
  const custoTotal = custoDireto * (1 + bdiPercentual / 100)

  await db.orcamento.update({
    where: { id: orcamentoId },
    data: {
      custoDireto,
      custoTotal
    }
  })
}
