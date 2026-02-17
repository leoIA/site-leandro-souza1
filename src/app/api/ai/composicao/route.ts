import { NextRequest, NextResponse } from 'next/server'
import { getOrchestrator } from '@/lib/ai/orchestrator'
import { getSession } from '@/lib/auth'
import { db } from '@/lib/db'

// POST - Generate composition from description
export async function POST(request: NextRequest) {
  try {
    const user = await getSession()
    if (!user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const body = await request.json()
    const { description, saveToDb } = body

    if (!description) {
      return NextResponse.json({ error: 'Descrição é obrigatória' }, { status: 400 })
    }

    // Get orchestrator
    const orchestrator = await getOrchestrator()

    // Generate composition
    const composition = await orchestrator.generateComposition(description)

    // If requested, save to database
    if (saveToDb && composition.nome) {
      // Generate unique code
      const count = await db.composicao.count()
      const codigo = `IA-${String(count + 1).padStart(4, '0')}`

      // Create composition
      const novaComposicao = await db.composicao.create({
        data: {
          codigo,
          nome: composition.nome,
          unidade: composition.unidade || 'un',
          tipo: 'servico',
          categoria: composition.categoria || 'Gerado por IA',
          produtividade: composition.produtividade || 1
        }
      })

      // Create items if provided
      if (composition.itens && Array.isArray(composition.itens)) {
        for (const item of composition.itens) {
          // Find or create insumo
          let insumo = await db.insumo.findFirst({
            where: { nome: { contains: item.insumo } }
          })

          if (!insumo) {
            const insumoCount = await db.insumo.count()
            insumo = await db.insumo.create({
              data: {
                codigo: `IA-IN-${String(insumoCount + 1).padStart(4, '0')}`,
                nome: item.insumo,
                unidade: item.unidade || 'un',
                tipo: item.tipo || 'material',
                precoMedio: 0
              }
            })
          }

          // Create composition item
          await db.composicaoItem.create({
            data: {
              composicaoId: novaComposicao.id,
              insumoId: insumo.id,
              coeficiente: item.coeficiente || 1,
              perda: 0,
              custoTotal: 0
            }
          })
        }
      }

      return NextResponse.json({
        success: true,
        composition: novaComposicao,
        generated: composition
      })
    }

    return NextResponse.json({
      success: true,
      composition: null,
      generated: composition
    })
  } catch (error) {
    console.error('Composition generation error:', error)
    return NextResponse.json({ 
      error: 'Erro ao gerar composição',
      details: String(error)
    }, { status: 500 })
  }
}
