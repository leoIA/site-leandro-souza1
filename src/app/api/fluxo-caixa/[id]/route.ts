import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'

// PUT - Atualizar movimentação (marcar como realizado, etc)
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

    const movimentacaoExistente = await db.fluxoCaixa.findUnique({
      where: { id },
      include: { obra: true }
    })

    if (!movimentacaoExistente) {
      return NextResponse.json({ error: 'Movimentação não encontrada' }, { status: 404 })
    }

    // Verificar permissão
    if (user.permissao !== 'ADMIN_MASTER') {
      const empresaId = movimentacaoExistente.obra?.empresaId
      if (empresaId && empresaId !== user.empresaId) {
        return NextResponse.json({ error: 'Não autorizado' }, { status: 403 })
      }
    }

    const {
      tipo,
      categoria,
      descricao,
      dataPrevista,
      dataRealizada,
      valorPrevisto,
      valorRealizado,
      status,
      observacoes,
      responsavelId
    } = body

    // Validar tipo se fornecido
    if (tipo && !['entrada', 'saida'].includes(tipo)) {
      return NextResponse.json({ error: 'Tipo deve ser "entrada" ou "saida"' }, { status: 400 })
    }

    // Validar categoria se fornecida
    if (categoria) {
      const categoriasValidas = ['material', 'mao_obra', 'equipamento', 'servico', 'imposto', 'outros']
      if (!categoriasValidas.includes(categoria)) {
        return NextResponse.json({ 
          error: `Categoria deve ser uma das seguintes: ${categoriasValidas.join(', ')}` 
        }, { status: 400 })
      }
    }

    // Se marcando como realizado, definir data realizada se não informada
    let dataRealizadaFinal = dataRealizada !== undefined ? 
      (dataRealizada ? new Date(dataRealizada) : null) : 
      movimentacaoExistente.dataRealizada
    
    let statusFinal = status || movimentacaoExistente.status
    
    if (status === 'realizado' && !dataRealizadaFinal) {
      dataRealizadaFinal = new Date()
    }

    const movimentacao = await db.fluxoCaixa.update({
      where: { id },
      data: {
        tipo,
        categoria,
        descricao,
        dataPrevista: dataPrevista ? new Date(dataPrevista) : undefined,
        dataRealizada: dataRealizadaFinal,
        valorPrevisto: valorPrevisto !== undefined ? parseFloat(valorPrevisto) : undefined,
        valorRealizado: valorRealizado !== undefined ? 
          (valorRealizado ? parseFloat(valorRealizado) : null) : undefined,
        status: statusFinal,
        observacoes,
        responsavelId
      },
      include: {
        obra: {
          select: {
            id: true,
            obraNome: true
          }
        },
        responsavel: {
          select: { id: true, nome: true }
        }
      }
    })

    return NextResponse.json(movimentacao)
  } catch (error) {
    console.error('Error updating fluxo caixa:', error)
    return NextResponse.json({ error: 'Erro ao atualizar movimentação' }, { status: 500 })
  }
}

// DELETE - Excluir movimentação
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

    const movimentacao = await db.fluxoCaixa.findUnique({
      where: { id },
      include: { obra: true }
    })

    if (!movimentacao) {
      return NextResponse.json({ error: 'Movimentação não encontrada' }, { status: 404 })
    }

    // Verificar permissão
    if (user.permissao !== 'ADMIN_MASTER') {
      const empresaId = movimentacao.obra?.empresaId
      if (empresaId && empresaId !== user.empresaId) {
        return NextResponse.json({ error: 'Não autorizado' }, { status: 403 })
      }
    }

    await db.fluxoCaixa.delete({
      where: { id }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting fluxo caixa:', error)
    return NextResponse.json({ error: 'Erro ao excluir movimentação' }, { status: 500 })
  }
}
