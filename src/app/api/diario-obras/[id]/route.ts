import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'

// GET - Buscar diário por ID com mão de obra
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

    const diario = await db.diarioObra.findUnique({
      where: { id },
      include: {
        obra: {
          select: {
            id: true,
            obraNome: true,
            cliente: true,
            local: true,
            empresa: {
              select: { nome: true }
            }
          }
        },
        responsavel: {
          select: { id: true, nome: true, cargo: true, email: true }
        },
        maoObra: {
          orderBy: { funcao: 'asc' }
        }
      }
    })

    if (!diario) {
      return NextResponse.json({ error: 'Diário não encontrado' }, { status: 404 })
    }

    // Verificar permissão
    if (user.permissao !== 'ADMIN_MASTER' && diario.obra.empresaId !== user.empresaId) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 403 })
    }

    // Calcular totais de mão de obra
    const totaisMaoObra = {
      totalFuncionarios: diario.maoObra.reduce((sum, m) => sum + m.quantidade, 0),
      totalHoras: diario.maoObra.reduce((sum, m) => sum + (m.quantidade * m.horasTrabalhadas), 0),
      funcoes: diario.maoObra.length
    }

    return NextResponse.json({
      ...diario,
      totaisMaoObra
    })
  } catch (error) {
    console.error('Error fetching diario obra:', error)
    return NextResponse.json({ error: 'Erro ao buscar diário de obra' }, { status: 500 })
  }
}

// PUT - Atualizar diário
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

    const diarioExistente = await db.diarioObra.findUnique({
      where: { id },
      include: { obra: true }
    })

    if (!diarioExistente) {
      return NextResponse.json({ error: 'Diário não encontrado' }, { status: 404 })
    }

    // Verificar permissão
    if (user.permissao !== 'ADMIN_MASTER' && diarioExistente.obra.empresaId !== user.empresaId) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 403 })
    }

    const {
      data,
      turno,
      clima,
      ocorrencias,
      observacoes,
      responsavelId,
      maoObra
    } = body

    // Atualizar diário e mão de obra em uma transação
    const diario = await db.$transaction(async (tx) => {
      const atualizado = await tx.diarioObra.update({
        where: { id },
        data: {
          data: data ? new Date(data) : undefined,
          turno,
          clima,
          ocorrencias,
          observacoes,
          responsavelId
        }
      })

      // Se mão de obra foi fornecida, atualizar
      if (maoObra !== undefined) {
        // Remover registros existentes
        await tx.diarioMaoObra.deleteMany({
          where: { diarioId: id }
        })

        // Criar novos registros
        if (Array.isArray(maoObra) && maoObra.length > 0) {
          await tx.diarioMaoObra.createMany({
            data: maoObra.map((m: { funcao: string; quantidade: number; horasTrabalhadas?: number; observacoes?: string }) => ({
              diarioId: id,
              funcao: m.funcao,
              quantidade: m.quantidade || 0,
              horasTrabalhadas: m.horasTrabalhadas || 8,
              observacoes: m.observacoes
            }))
          })
        }
      }

      return atualizado
    })

    // Buscar o diário completo para retornar
    const diarioCompleto = await db.diarioObra.findUnique({
      where: { id: diario.id },
      include: {
        obra: {
          select: {
            id: true,
            obraNome: true
          }
        },
        responsavel: {
          select: { id: true, nome: true }
        },
        maoObra: true
      }
    })

    return NextResponse.json(diarioCompleto)
  } catch (error) {
    console.error('Error updating diario obra:', error)
    return NextResponse.json({ error: 'Erro ao atualizar diário de obra' }, { status: 500 })
  }
}

// DELETE - Excluir diário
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

    const diario = await db.diarioObra.findUnique({
      where: { id },
      include: { obra: true }
    })

    if (!diario) {
      return NextResponse.json({ error: 'Diário não encontrado' }, { status: 404 })
    }

    // Verificar permissão
    if (user.permissao !== 'ADMIN_MASTER' && diario.obra.empresaId !== user.empresaId) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 403 })
    }

    // A exclusão em cascata vai remover os registros de mão de obra automaticamente
    await db.diarioObra.delete({
      where: { id }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting diario obra:', error)
    return NextResponse.json({ error: 'Erro ao excluir diário de obra' }, { status: 500 })
  }
}
