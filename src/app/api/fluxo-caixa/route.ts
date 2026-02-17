import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'

// GET - Listar fluxo de caixa
export async function GET(request: NextRequest) {
  try {
    const user = await getSession()
    if (!user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const obraId = searchParams.get('obraId')
    const tipo = searchParams.get('tipo') // entrada, saida
    const categoria = searchParams.get('categoria')
    const status = searchParams.get('status') // previsto, realizado, cancelado
    const dataInicio = searchParams.get('dataInicio')
    const dataFim = searchParams.get('dataFim')
    const dataPrevistaInicio = searchParams.get('dataPrevistaInicio')
    const dataPrevistaFim = searchParams.get('dataPrevistaFim')

    const where: Record<string, unknown> = {}

    // Se não for admin master, filtrar por empresa através do orçamento
    if (user.permissao !== 'ADMIN_MASTER' && user.empresaId) {
      where.OR = [
        { obra: { empresaId: user.empresaId } },
        { obraId: null } // Entradas/saídas sem obra vinculada
      ]
    }

    if (obraId) {
      where.obraId = obraId
    }

    if (tipo) {
      where.tipo = tipo
    }

    if (categoria) {
      where.categoria = categoria
    }

    if (status) {
      where.status = status
    }

    // Filtro por data prevista
    if (dataPrevistaInicio || dataPrevistaFim) {
      const dataPrevistaFilter: Record<string, Date> = {}
      if (dataPrevistaInicio) dataPrevistaFilter.gte = new Date(dataPrevistaInicio)
      if (dataPrevistaFim) dataPrevistaFilter.lte = new Date(dataPrevistaFim)
      where.dataPrevista = dataPrevistaFilter
    }

    // Filtro por data realizada
    if (dataInicio || dataFim) {
      const dataRealizadaFilter: Record<string, Date> = {}
      if (dataInicio) dataRealizadaFilter.gte = new Date(dataInicio)
      if (dataFim) dataRealizadaFilter.lte = new Date(dataFim)
      where.dataRealizada = dataRealizadaFilter
    }

    const [movimentacoes, total] = await Promise.all([
      db.fluxoCaixa.findMany({
        where,
        include: {
          obra: {
            select: {
              id: true,
              obraNome: true,
              empresa: {
                select: { nome: true }
              }
            }
          },
          responsavel: {
            select: { id: true, nome: true }
          }
        },
        orderBy: [
          { dataPrevista: 'asc' },
          { createdAt: 'desc' }
        ],
        skip: (page - 1) * limit,
        take: limit
      }),
      db.fluxoCaixa.count({ where })
    ])

    // Calcular totais para resumo
    const todasMovimentacoes = await db.fluxoCaixa.findMany({
      where,
      select: {
        tipo: true,
        valorPrevisto: true,
        valorRealizado: true,
        status: true
      }
    })

    const resumo = {
      totalEntradasPrevisto: todasMovimentacoes
        .filter(m => m.tipo === 'entrada')
        .reduce((sum, m) => sum + m.valorPrevisto, 0),
      totalSaidasPrevisto: todasMovimentacoes
        .filter(m => m.tipo === 'saida')
        .reduce((sum, m) => sum + m.valorPrevisto, 0),
      totalEntradasRealizado: todasMovimentacoes
        .filter(m => m.tipo === 'entrada' && m.status === 'realizado')
        .reduce((sum, m) => sum + (m.valorRealizado || m.valorPrevisto), 0),
      totalSaidasRealizado: todasMovimentacoes
        .filter(m => m.tipo === 'saida' && m.status === 'realizado')
        .reduce((sum, m) => sum + (m.valorRealizado || m.valorPrevisto), 0),
      quantidadePrevistas: todasMovimentacoes.filter(m => m.status === 'previsto').length,
      quantidadeRealizadas: todasMovimentacoes.filter(m => m.status === 'realizado').length,
      quantidadeCanceladas: todasMovimentacoes.filter(m => m.status === 'cancelado').length
    }

    // Calcular saldo
    resumo.saldoPrevisto = resumo.totalEntradasPrevisto - resumo.totalSaidasPrevisto
    resumo.saldoRealizado = resumo.totalEntradasRealizado - resumo.totalSaidasRealizado

    return NextResponse.json({
      data: movimentacoes,
      resumo,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Error listing fluxo caixa:', error)
    return NextResponse.json({ error: 'Erro ao listar fluxo de caixa' }, { status: 500 })
  }
}

// POST - Criar movimentação de fluxo de caixa
export async function POST(request: NextRequest) {
  try {
    const user = await getSession()
    if (!user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const body = await request.json()
    const {
      obraId,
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

    if (!tipo || !categoria || !descricao || !dataPrevista) {
      return NextResponse.json({ 
        error: 'Tipo, categoria, descrição e data prevista são obrigatórios' 
      }, { status: 400 })
    }

    // Validar tipo
    if (!['entrada', 'saida'].includes(tipo)) {
      return NextResponse.json({ error: 'Tipo deve ser "entrada" ou "saida"' }, { status: 400 })
    }

    // Validar categoria
    const categoriasValidas = ['material', 'mao_obra', 'equipamento', 'servico', 'imposto', 'outros']
    if (!categoriasValidas.includes(categoria)) {
      return NextResponse.json({ 
        error: `Categoria deve ser uma das seguintes: ${categoriasValidas.join(', ')}` 
      }, { status: 400 })
    }

    // Se obraId fornecido, verificar se existe e pertence à empresa
    if (obraId) {
      const obra = await db.orcamento.findUnique({
        where: { id: obraId }
      })

      if (!obra) {
        return NextResponse.json({ error: 'Obra não encontrada' }, { status: 404 })
      }

      if (user.permissao !== 'ADMIN_MASTER' && obra.empresaId !== user.empresaId) {
        return NextResponse.json({ error: 'Não autorizado' }, { status: 403 })
      }
    }

    // Definir status automaticamente se data realizada foi informada
    let statusFinal = status || 'previsto'
    if (dataRealizada && !status) {
      statusFinal = 'realizado'
    }

    const movimentacao = await db.fluxoCaixa.create({
      data: {
        obraId: obraId || null,
        tipo,
        categoria,
        descricao,
        dataPrevista: new Date(dataPrevista),
        dataRealizada: dataRealizada ? new Date(dataRealizada) : null,
        valorPrevisto: valorPrevisto ? parseFloat(valorPrevisto) : 0,
        valorRealizado: valorRealizado ? parseFloat(valorRealizado) : null,
        status: statusFinal,
        observacoes,
        responsavelId: responsavelId || user.id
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

    return NextResponse.json(movimentacao, { status: 201 })
  } catch (error) {
    console.error('Error creating fluxo caixa:', error)
    return NextResponse.json({ error: 'Erro ao criar movimentação' }, { status: 500 })
  }
}
