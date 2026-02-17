import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Iniciando seed do banco de dados...')

  // ==================== PLANOS ====================
  console.log('📦 Criando planos...')
  
  const planos = await Promise.all([
    prisma.plano.upsert({
      where: { codigo: 'GRATUITO' },
      update: {},
      create: {
        nome: 'Plano Gratuito',
        codigo: 'GRATUITO',
        valorMensal: 0,
        valorAnual: 0,
        descricao: 'Ideal para começar a utilizar o sistema',
        recursosJson: JSON.stringify({
          orcamentos: 1,
          usuarios: 1,
          sinapi: 'básico',
          suporte: 'email',
          relatorios: false,
          gantt: false,
          compras: false,
          licitacoes: false
        }),
        ordem: 1,
        destaque: false,
        status: 'ativo'
      }
    }),
    prisma.plano.upsert({
      where: { codigo: 'PROFISSIONAL' },
      update: {},
      create: {
        nome: 'Plano Profissional',
        codigo: 'PROFISSIONAL',
        valorMensal: 97,
        valorAnual: 970,
        descricao: 'Perfeito para orçamentistas e pequenas construtoras',
        recursosJson: JSON.stringify({
          orcamentos: 'ilimitado',
          usuarios: 3,
          sinapi: 'completo',
          suporte: 'email+chat',
          relatorios: true,
          gantt: false,
          compras: false,
          licitacoes: false
        }),
        ordem: 2,
        destaque: true,
        status: 'ativo'
      }
    }),
    prisma.plano.upsert({
      where: { codigo: 'EMPRESA' },
      update: {},
      create: {
        nome: 'Plano Empresa',
        codigo: 'EMPRESA',
        valorMensal: 297,
        valorAnual: 2970,
        descricao: 'Completo para gestão de obras e planejamento',
        recursosJson: JSON.stringify({
          orcamentos: 'ilimitado',
          usuarios: 10,
          sinapi: 'completo',
          suporte: 'prioritario',
          relatorios: true,
          gantt: true,
          compras: true,
          licitacoes: false
        }),
        ordem: 3,
        destaque: false,
        status: 'ativo'
      }
    }),
    prisma.plano.upsert({
      where: { codigo: 'CORPORATIVO' },
      update: {},
      create: {
        nome: 'Plano Corporativo',
        codigo: 'CORPORATIVO',
        valorMensal: 597,
        valorAnual: 5970,
        descricao: 'Solução completa para grandes construtoras',
        recursosJson: JSON.stringify({
          orcamentos: 'ilimitado',
          usuarios: 'ilimitado',
          sinapi: 'completo',
          suporte: 'dedicado',
          relatorios: true,
          gantt: true,
          compras: true,
          licitacoes: true
        }),
        ordem: 4,
        destaque: false,
        status: 'ativo'
      }
    })
  ])

  console.log(`✅ ${planos.length} planos criados`)

  // ==================== PERMISSÕES ====================
  console.log('🔐 Criando permissões...')

  const permissoes = await Promise.all([
    prisma.permissao.upsert({
      where: { nome: 'ADMIN_MASTER' },
      update: {},
      create: {
        nome: 'ADMIN_MASTER',
        descricao: 'Acesso total ao sistema, incluindo gestão de empresas e planos'
      }
    }),
    prisma.permissao.upsert({
      where: { nome: 'ADMIN_EMPRESA' },
      update: {},
      create: {
        nome: 'ADMIN_EMPRESA',
        descricao: 'Administrador da empresa, gestão de usuários e configurações'
      }
    }),
    prisma.permissao.upsert({
      where: { nome: 'ORCAMENTISTA' },
      update: {},
      create: {
        nome: 'ORCAMENTISTA',
        descricao: 'Criação e edição de orçamentos e composições'
      }
    }),
    prisma.permissao.upsert({
      where: { nome: 'ENGENHEIRO' },
      update: {},
      create: {
        nome: 'ENGENHEIRO',
        descricao: 'Gestão de obras, cronogramas e diário de obras'
      }
    }),
    prisma.permissao.upsert({
      where: { nome: 'FINANCEIRO' },
      update: {},
      create: {
        nome: 'FINANCEIRO',
        descricao: 'Acesso ao fluxo de caixa e relatórios financeiros'
      }
    })
  ])

  console.log(`✅ ${permissoes.length} permissões criados`)

  // ==================== INSUMOS SINAPI ====================
  console.log('🏗️ Criando insumos SINAPI...')

  const insumosData = [
    // MATERIAIS
    { codigo: 'SINAPI-001', nome: 'Cimento Portland CP-II-F-32', unidade: 'kg', tipo: 'material', categoria: 'Aglosantes', precoMedio: 0.65, precoSinapi: 0.62 },
    { codigo: 'SINAPI-002', nome: 'Areia média para construção', unidade: 'm³', tipo: 'material', categoria: 'Agregados', precoMedio: 95.00, precoSinapi: 92.00 },
    { codigo: 'SINAPI-003', nome: 'Brita 1 (9,5 a 19 mm)', unidade: 'm³', tipo: 'material', categoria: 'Agregados', precoMedio: 115.00, precoSinapi: 110.00 },
    { codigo: 'SINAPI-004', nome: 'Cal hidratada para construção', unidade: 'kg', tipo: 'material', categoria: 'Aglosantes', precoMedio: 0.45, precoSinapi: 0.42 },
    { codigo: 'SINAPI-005', nome: 'Tijolo cerâmico 6 furos 9x14x24', unidade: 'un', tipo: 'material', categoria: 'Cerâmica', precoMedio: 0.75, precoSinapi: 0.72 },
    { codigo: 'SINAPI-006', nome: 'Tijolo cerâmico 8 furos 9x19x19', unidade: 'un', tipo: 'material', categoria: 'Cerâmica', precoMedio: 0.85, precoSinapi: 0.82 },
    { codigo: 'SINAPI-007', nome: 'Bloco de concreto 14x19x39', unidade: 'un', tipo: 'material', categoria: 'Concreto', precoMedio: 2.50, precoSinapi: 2.40 },
    { codigo: 'SINAPI-008', nome: 'Aço CA-50 8,0 mm', unidade: 'kg', tipo: 'material', categoria: 'Metálicos', precoMedio: 5.80, precoSinapi: 5.65 },
    { codigo: 'SINAPI-009', nome: 'Aço CA-50 10,0 mm', unidade: 'kg', tipo: 'material', categoria: 'Metálicos', precoMedio: 5.50, precoSinapi: 5.40 },
    { codigo: 'SINAPI-010', nome: 'Aço CA-60 5,0 mm', unidade: 'kg', tipo: 'material', categoria: 'Metálicos', precoMedio: 6.20, precoSinapi: 6.05 },
    { codigo: 'SINAPI-011', nome: 'Tela soldada Q75 4,2/4,2 mm', unidade: 'm²', tipo: 'material', categoria: 'Metálicos', precoMedio: 18.50, precoSinapi: 17.80 },
    { codigo: 'SINAPI-012', nome: 'Tinta acrílica látex branca', unidade: 'l', tipo: 'material', categoria: 'Tintas', precoMedio: 18.00, precoSinapi: 17.50 },
    { codigo: 'SINAPI-013', nome: 'Tinta esmalte sintético', unidade: 'l', tipo: 'material', categoria: 'Tintas', precoMedio: 28.00, precoSinapi: 27.00 },
    { codigo: 'SINAPI-014', nome: 'Selador acrílico', unidade: 'l', tipo: 'material', categoria: 'Tintas', precoMedio: 12.00, precoSinapi: 11.50 },
    { codigo: 'SINAPI-015', nome: 'Massa corrida PVA', unidade: 'kg', tipo: 'material', categoria: 'Tintas', precoMedio: 3.50, precoSinapi: 3.30 },
    { codigo: 'SINAPI-016', nome: 'Argamassa colante AC-II', unidade: 'kg', tipo: 'material', categoria: 'Argamassas', precoMedio: 2.80, precoSinapi: 2.70 },
    { codigo: 'SINAPI-017', nome: 'Argamassa de assentamento', unidade: 'kg', tipo: 'material', categoria: 'Argamassas', precoMedio: 0.55, precoSinapi: 0.52 },
    { codigo: 'SINAPI-018', nome: 'Rejunte para piso', unidade: 'kg', tipo: 'material', categoria: 'Argamassas', precoMedio: 4.50, precoSinapi: 4.30 },
    { codigo: 'SINAPI-019', nome: 'Emboço interno', unidade: 'm²', tipo: 'material', categoria: 'Argamassas', precoMedio: 25.00, precoSinapi: 24.00 },
    { codigo: 'SINAPI-020', nome: 'Reboco interno', unidade: 'm²', tipo: 'material', categoria: 'Argamassas', precoMedio: 22.00, precoSinapi: 21.00 },
    { codigo: 'SINAPI-021', nome: 'Cerâmica piso 45x45', unidade: 'm²', tipo: 'material', categoria: 'Revestimentos', precoMedio: 45.00, precoSinapi: 43.00 },
    { codigo: 'SINAPI-022', nome: 'Cerâmica parede 30x45', unidade: 'm²', tipo: 'material', categoria: 'Revestimentos', precoMedio: 38.00, precoSinapi: 36.00 },
    { codigo: 'SINAPI-023', nome: 'Porcelanato polido 60x60', unidade: 'm²', tipo: 'material', categoria: 'Revestimentos', precoMedio: 85.00, precoSinapi: 82.00 },
    { codigo: 'SINAPI-024', nome: 'Madeira pinus 2,5x10', unidade: 'm', tipo: 'material', categoria: 'Madeiras', precoMedio: 12.00, precoSinapi: 11.50 },
    { codigo: 'SINAPI-025', nome: 'Madeira pinus 2,5x15', unidade: 'm', tipo: 'material', categoria: 'Madeiras', precoMedio: 18.00, precoSinapi: 17.50 },
    { codigo: 'SINAPI-026', nome: 'Compensado 10mm', unidade: 'm²', tipo: 'material', categoria: 'Madeiras', precoMedio: 65.00, precoSinapi: 62.00 },
    { codigo: 'SINAPI-027', nome: 'Porta interna 80x210', unidade: 'un', tipo: 'material', categoria: 'Esquadrias', precoMedio: 350.00, precoSinapi: 340.00 },
    { codigo: 'SINAPI-028', nome: 'Fechadura cilíndrica', unidade: 'un', tipo: 'material', categoria: 'Ferragens', precoMedio: 85.00, precoSinapi: 82.00 },
    { codigo: 'SINAPI-029', nome: 'Dobradiça 3x3 polegadas', unidade: 'un', tipo: 'material', categoria: 'Ferragens', precoMedio: 12.00, precoSinapi: 11.50 },
    { codigo: 'SINAPI-030', nome: 'Tubo PVC 100mm', unidade: 'm', tipo: 'material', categoria: 'Hidráulica', precoMedio: 28.00, precoSinapi: 27.00 },
    { codigo: 'SINAPI-031', nome: 'Tubo PVC 50mm', unidade: 'm', tipo: 'material', categoria: 'Hidráulica', precoMedio: 14.00, precoSinapi: 13.50 },
    { codigo: 'SINAPI-032', nome: 'Caixa d\'água 1000L', unidade: 'un', tipo: 'material', categoria: 'Hidráulica', precoMedio: 280.00, precoSinapi: 270.00 },
    { codigo: 'SINAPI-033', nome: 'Caixa d\'água 500L', unidade: 'un', tipo: 'material', categoria: 'Hidráulica', precoMedio: 180.00, precoSinapi: 175.00 },
    { codigo: 'SINAPI-034', nome: 'Eletroduto PVC 25mm', unidade: 'm', tipo: 'material', categoria: 'Elétrica', precoMedio: 4.50, precoSinapi: 4.30 },
    { codigo: 'SINAPI-035', nome: 'Fio 2,5mm²', unidade: 'm', tipo: 'material', categoria: 'Elétrica', precoMedio: 2.80, precoSinapi: 2.70 },
    { codigo: 'SINAPI-036', nome: 'Disjuntor monopolar 20A', unidade: 'un', tipo: 'material', categoria: 'Elétrica', precoMedio: 18.00, precoSinapi: 17.50 },
    { codigo: 'SINAPI-037', nome: 'Quadro de distribuição 12 posições', unidade: 'un', tipo: 'material', categoria: 'Elétrica', precoMedio: 85.00, precoSinapi: 82.00 },
    { codigo: 'SINAPI-038', nome: 'Tomada 2P+T', unidade: 'un', tipo: 'material', categoria: 'Elétrica', precoMedio: 8.50, precoSinapi: 8.20 },
    { codigo: 'SINAPI-039', nome: 'Interruptor simples', unidade: 'un', tipo: 'material', categoria: 'Elétrica', precoMedio: 6.00, precoSinapi: 5.80 },
    { codigo: 'SINAPI-040', nome: 'Luminária de embutir LED 18W', unidade: 'un', tipo: 'material', categoria: 'Elétrica', precoMedio: 45.00, precoSinapi: 43.00 },

    // MÃO DE OBRA
    { codigo: 'SINAPI-MO001', nome: 'Pedreiro', unidade: 'h', tipo: 'mao_obra', categoria: 'Alvenaria', precoMedio: 15.50, precoSinapi: 14.80 },
    { codigo: 'SINAPI-MO002', nome: 'Servente', unidade: 'h', tipo: 'mao_obra', categoria: 'Apoio', precoMedio: 10.50, precoSinapi: 10.20 },
    { codigo: 'SINAPI-MO003', nome: 'Carpinteiro', unidade: 'h', tipo: 'mao_obra', categoria: 'Formas', precoMedio: 16.50, precoSinapi: 15.80 },
    { codigo: 'SINAPI-MO004', nome: 'Armador', unidade: 'h', tipo: 'mao_obra', categoria: 'Estrutural', precoMedio: 16.00, precoSinapi: 15.30 },
    { codigo: 'SINAPI-MO005', nome: 'Eletricista', unidade: 'h', tipo: 'mao_obra', categoria: 'Elétrica', precoMedio: 18.00, precoSinapi: 17.20 },
    { codigo: 'SINAPI-MO006', nome: 'Encanador', unidade: 'h', tipo: 'mao_obra', categoria: 'Hidráulica', precoMedio: 17.50, precoSinapi: 16.80 },
    { codigo: 'SINAPI-MO007', nome: 'Pintor', unidade: 'h', tipo: 'mao_obra', categoria: 'Acabamento', precoMedio: 14.50, precoSinapi: 13.90 },
    { codigo: 'SINAPI-MO008', nome: 'Azulejista', unidade: 'h', tipo: 'mao_obra', categoria: 'Acabamento', precoMedio: 15.00, precoSinapi: 14.40 },
    { codigo: 'SINAPI-MO009', nome: 'Mestre de obras', unidade: 'h', tipo: 'mao_obra', categoria: 'Supervisão', precoMedio: 22.00, precoSinapi: 21.00 },
    { codigo: 'SINAPI-MO010', nome: 'Engenheiro civil', unidade: 'h', tipo: 'mao_obra', categoria: 'Técnico', precoMedio: 45.00, precoSinapi: 42.00 },

    // EQUIPAMENTOS
    { codigo: 'SINAPI-EQ001', nome: 'Betoneira 400L', unidade: 'h', tipo: 'equipamento', categoria: 'Concreto', precoMedio: 12.00, precoSinapi: 11.50 },
    { codigo: 'SINAPI-EQ002', nome: 'Vibrador de imersão', unidade: 'h', tipo: 'equipamento', categoria: 'Concreto', precoMedio: 8.50, precoSinapi: 8.20 },
    { codigo: 'SINAPI-EQ003', nome: 'Guincho de coluna', unidade: 'h', tipo: 'equipamento', categoria: 'Transporte', precoMedio: 25.00, precoSinapi: 24.00 },
    { codigo: 'SINAPI-EQ004', nome: 'Serra circular', unidade: 'h', tipo: 'equipamento', categoria: 'Madeira', precoMedio: 6.50, precoSinapi: 6.20 },
    { codigo: 'SINAPI-EQ005', nome: 'Andaime metálico', unidade: 'm²/dia', tipo: 'equipamento', categoria: 'Acesso', precoMedio: 0.45, precoSinapi: 0.42 },
    { codigo: 'SINAPI-EQ006', nome: 'Gerador 30kVA', unidade: 'h', tipo: 'equipamento', categoria: 'Energia', precoMedio: 35.00, precoSinapi: 33.00 },
    { codigo: 'SINAPI-EQ007', nome: 'Compactador de solo', unidade: 'h', tipo: 'equipamento', categoria: 'Terraplanagem', precoMedio: 18.00, precoSinapi: 17.20 },
    { codigo: 'SINAPI-EQ008', nome: 'Retroescavadeira', unidade: 'h', tipo: 'equipamento', categoria: 'Terraplanagem', precoMedio: 150.00, precoSinapi: 145.00 }
  ]

  let insumosCount = 0
  for (const insumo of insumosData) {
    await prisma.insumo.upsert({
      where: { codigo: insumo.codigo },
      update: {},
      create: insumo
    })
    insumosCount++
  }

  console.log(`✅ ${insumosCount} insumos criados`)

  // ==================== COMPOSIÇÕES ====================
  console.log('📋 Criando composições...')

  const composicoesData = [
    {
      codigo: 'COMP-001',
      nome: 'Escavação manual em solo de 1a categoria',
      unidade: 'm³',
      tipo: 'servico',
      categoria: 'Terraplanagem',
      produtividade: 3.0,
      itens: [
        { insumoCodigo: 'SINAPI-MO002', coeficiente: 4.0, perda: 0 }
      ]
    },
    {
      codigo: 'COMP-002',
      nome: 'Aterro compactado manualmente',
      unidade: 'm³',
      tipo: 'servico',
      categoria: 'Terraplanagem',
      produtividade: 2.5,
      itens: [
        { insumoCodigo: 'SINAPI-MO002', coeficiente: 2.0, perda: 0 },
        { insumoCodigo: 'SINAPI-EQ007', coeficiente: 0.5, perda: 0 }
      ]
    },
    {
      codigo: 'COMP-003',
      nome: 'Lastro de concreto magro e=5cm',
      unidade: 'm²',
      tipo: 'servico',
      categoria: 'Fundação',
      produtividade: 15.0,
      itens: [
        { insumoCodigo: 'SINAPI-001', coeficiente: 10.0, perda: 5 },
        { insumoCodigo: 'SINAPI-002', coeficiente: 0.05, perda: 5 },
        { insumoCodigo: 'SINAPI-003', coeficiente: 0.055, perda: 5 },
        { insumoCodigo: 'SINAPI-MO001', coeficiente: 0.5, perda: 0 },
        { insumoCodigo: 'SINAPI-MO002', coeficiente: 0.5, perda: 0 }
      ]
    },
    {
      codigo: 'COMP-004',
      nome: 'Alvenaria de tijolo cerâmico 6 furos',
      unidade: 'm²',
      tipo: 'servico',
      categoria: 'Alvenaria',
      produtividade: 2.5,
      itens: [
        { insumoCodigo: 'SINAPI-005', coeficiente: 25.0, perda: 3 },
        { insumoCodigo: 'SINAPI-001', coeficiente: 8.0, perda: 5 },
        { insumoCodigo: 'SINAPI-002', coeficiente: 0.04, perda: 5 },
        { insumoCodigo: 'SINAPI-004', coeficiente: 2.0, perda: 5 },
        { insumoCodigo: 'SINAPI-MO001', coeficiente: 1.2, perda: 0 },
        { insumoCodigo: 'SINAPI-MO002', coeficiente: 0.6, perda: 0 }
      ]
    },
    {
      codigo: 'COMP-005',
      nome: 'Alvenaria de bloco de concreto 14x19x39',
      unidade: 'm²',
      tipo: 'servico',
      categoria: 'Alvenaria',
      produtividade: 3.0,
      itens: [
        { insumoCodigo: 'SINAPI-007', coeficiente: 12.5, perda: 3 },
        { insumoCodigo: 'SINAPI-001', coeficiente: 6.0, perda: 5 },
        { insumoCodigo: 'SINAPI-002', coeficiente: 0.03, perda: 5 },
        { insumoCodigo: 'SINAPI-MO001', coeficiente: 1.0, perda: 0 },
        { insumoCodigo: 'SINAPI-MO002', coeficiente: 0.5, perda: 0 }
      ]
    },
    {
      codigo: 'COMP-006',
      nome: 'Argamassagem de parede interna',
      unidade: 'm²',
      tipo: 'servico',
      categoria: 'Revestimento',
      produtividade: 8.0,
      itens: [
        { insumoCodigo: 'SINAPI-017', coeficiente: 12.0, perda: 5 },
        { insumoCodigo: 'SINAPI-MO001', coeficiente: 0.4, perda: 0 },
        { insumoCodigo: 'SINAPI-MO002', coeficiente: 0.2, perda: 0 }
      ]
    },
    {
      codigo: 'COMP-007',
      nome: 'Emboço interno',
      unidade: 'm²',
      tipo: 'servico',
      categoria: 'Revestimento',
      produtividade: 10.0,
      itens: [
        { insumoCodigo: 'SINAPI-019', coeficiente: 1.0, perda: 5 },
        { insumoCodigo: 'SINAPI-MO001', coeficiente: 0.3, perda: 0 },
        { insumoCodigo: 'SINAPI-MO002', coeficiente: 0.15, perda: 0 }
      ]
    },
    {
      codigo: 'COMP-008',
      nome: 'Reboco interno',
      unidade: 'm²',
      tipo: 'servico',
      categoria: 'Revestimento',
      produtividade: 12.0,
      itens: [
        { insumoCodigo: 'SINAPI-020', coeficiente: 1.0, perda: 5 },
        { insumoCodigo: 'SINAPI-MO001', coeficiente: 0.25, perda: 0 },
        { insumoCodigo: 'SINAPI-MO002', coeficiente: 0.12, perda: 0 }
      ]
    },
    {
      codigo: 'COMP-009',
      nome: 'Pintura látex em parede interna (2 demãos)',
      unidade: 'm²',
      tipo: 'servico',
      categoria: 'Pintura',
      produtividade: 25.0,
      itens: [
        { insumoCodigo: 'SINAPI-012', coeficiente: 0.35, perda: 5 },
        { insumoCodigo: 'SINAPI-014', coeficiente: 0.15, perda: 5 },
        { insumoCodigo: 'SINAPI-015', coeficiente: 0.5, perda: 5 },
        { insumoCodigo: 'SINAPI-MO007', coeficiente: 0.2, perda: 0 }
      ]
    },
    {
      codigo: 'COMP-010',
      nome: 'Assentamento de cerâmica piso 45x45',
      unidade: 'm²',
      tipo: 'servico',
      categoria: 'Revestimento',
      produtividade: 6.0,
      itens: [
        { insumoCodigo: 'SINAPI-021', coeficiente: 1.05, perda: 5 },
        { insumoCodigo: 'SINAPI-016', coeficiente: 4.0, perda: 5 },
        { insumoCodigo: 'SINAPI-018', coeficiente: 0.5, perda: 5 },
        { insumoCodigo: 'SINAPI-MO008', coeficiente: 0.8, perda: 0 },
        { insumoCodigo: 'SINAPI-MO002', coeficiente: 0.4, perda: 0 }
      ]
    },
    {
      codigo: 'COMP-011',
      nome: 'Assentamento de cerâmica parede 30x45',
      unidade: 'm²',
      tipo: 'servico',
      categoria: 'Revestimento',
      produtividade: 5.0,
      itens: [
        { insumoCodigo: 'SINAPI-022', coeficiente: 1.05, perda: 5 },
        { insumoCodigo: 'SINAPI-016', coeficiente: 4.5, perda: 5 },
        { insumoCodigo: 'SINAPI-018', coeficiente: 0.5, perda: 5 },
        { insumoCodigo: 'SINAPI-MO008', coeficiente: 1.0, perda: 0 },
        { insumoCodigo: 'SINAPI-MO002', coeficiente: 0.5, perda: 0 }
      ]
    },
    {
      codigo: 'COMP-012',
      nome: 'Concreto estrutural fck 25 MPa',
      unidade: 'm³',
      tipo: 'servico',
      categoria: 'Estrutural',
      produtividade: 3.0,
      itens: [
        { insumoCodigo: 'SINAPI-001', coeficiente: 350.0, perda: 3 },
        { insumoCodigo: 'SINAPI-002', coeficiente: 0.55, perda: 5 },
        { insumoCodigo: 'SINAPI-003', coeficiente: 0.90, perda: 5 },
        { insumoCodigo: 'SINAPI-MO001', coeficiente: 2.0, perda: 0 },
        { insumoCodigo: 'SINAPI-MO002', coeficiente: 4.0, perda: 0 },
        { insumoCodigo: 'SINAPI-EQ001', coeficiente: 1.0, perda: 0 },
        { insumoCodigo: 'SINAPI-EQ002', coeficiente: 0.5, perda: 0 }
      ]
    },
    {
      codigo: 'COMP-013',
      nome: 'Armação de aço CA-50',
      unidade: 'kg',
      tipo: 'servico',
      categoria: 'Estrutural',
      produtividade: 150.0,
      itens: [
        { insumoCodigo: 'SINAPI-008', coeficiente: 1.05, perda: 5 },
        { insumoCodigo: 'SINAPI-MO004', coeficiente: 0.015, perda: 0 }
      ]
    },
    {
      codigo: 'COMP-014',
      nome: 'Forma de madeira para vigas',
      unidade: 'm²',
      tipo: 'servico',
      categoria: 'Estrutural',
      produtividade: 6.0,
      itens: [
        { insumoCodigo: 'SINAPI-024', coeficiente: 0.15, perda: 10 },
        { insumoCodigo: 'SINAPI-026', coeficiente: 0.12, perda: 10 },
        { insumoCodigo: 'SINAPI-MO003', coeficiente: 1.5, perda: 0 },
        { insumoCodigo: 'SINAPI-MO002', coeficiente: 0.75, perda: 0 }
      ]
    },
    {
      codigo: 'COMP-015',
      nome: 'Forma de madeira para pilares',
      unidade: 'm²',
      tipo: 'servico',
      categoria: 'Estrutural',
      produtividade: 5.0,
      itens: [
        { insumoCodigo: 'SINAPI-024', coeficiente: 0.18, perda: 10 },
        { insumoCodigo: 'SINAPI-026', coeficiente: 0.15, perda: 10 },
        { insumoCodigo: 'SINAPI-MO003', coeficiente: 1.8, perda: 0 },
        { insumoCodigo: 'SINAPI-MO002', coeficiente: 0.9, perda: 0 }
      ]
    },
    {
      codigo: 'COMP-016',
      nome: 'Forma de madeira para laje',
      unidade: 'm²',
      tipo: 'servico',
      categoria: 'Estrutural',
      produtividade: 8.0,
      itens: [
        { insumoCodigo: 'SINAPI-024', coeficiente: 0.12, perda: 10 },
        { insumoCodigo: 'SINAPI-025', coeficiente: 0.08, perda: 10 },
        { insumoCodigo: 'SINAPI-026', coeficiente: 0.10, perda: 10 },
        { insumoCodigo: 'SINAPI-MO003', coeficiente: 1.2, perda: 0 },
        { insumoCodigo: 'SINAPI-MO002', coeficiente: 0.6, perda: 0 }
      ]
    },
    {
      codigo: 'COMP-017',
      nome: 'Instalação elétrica embutida',
      unidade: 'pt',
      tipo: 'servico',
      categoria: 'Instalações',
      produtividade: 8.0,
      itens: [
        { insumoCodigo: 'SINAPI-034', coeficiente: 2.0, perda: 10 },
        { insumoCodigo: 'SINAPI-035', coeficiente: 3.0, perda: 10 },
        { insumoCodigo: 'SINAPI-038', coeficiente: 1.0, perda: 3 },
        { insumoCodigo: 'SINAPI-039', coeficiente: 1.0, perda: 3 },
        { insumoCodigo: 'SINAPI-MO005', coeficiente: 0.5, perda: 0 }
      ]
    },
    {
      codigo: 'COMP-018',
      nome: 'Instalação hidráulica de água fria',
      unidade: 'pt',
      tipo: 'servico',
      categoria: 'Instalações',
      produtividade: 6.0,
      itens: [
        { insumoCodigo: 'SINAPI-031', coeficiente: 2.5, perda: 10 },
        { insumoCodigo: 'SINAPI-MO006', coeficiente: 0.8, perda: 0 }
      ]
    },
    {
      codigo: 'COMP-019',
      nome: 'Instalação de caixa d\'água 1000L',
      unidade: 'un',
      tipo: 'servico',
      categoria: 'Instalações',
      produtividade: 1.0,
      itens: [
        { insumoCodigo: 'SINAPI-032', coeficiente: 1.0, perda: 0 },
        { insumoCodigo: 'SINAPI-MO006', coeficiente: 4.0, perda: 0 },
        { insumoCodigo: 'SINAPI-MO002', coeficiente: 2.0, perda: 0 }
      ]
    },
    {
      codigo: 'COMP-020',
      nome: 'Instalação de porta interna',
      unidade: 'un',
      tipo: 'servico',
      categoria: 'Esquadrias',
      produtividade: 4.0,
      itens: [
        { insumoCodigo: 'SINAPI-027', coeficiente: 1.0, perda: 0 },
        { insumoCodigo: 'SINAPI-028', coeficiente: 1.0, perda: 0 },
        { insumoCodigo: 'SINAPI-029', coeficiente: 3.0, perda: 0 },
        { insumoCodigo: 'SINAPI-MO003', coeficiente: 1.5, perda: 0 },
        { insumoCodigo: 'SINAPI-MO002', coeficiente: 0.5, perda: 0 }
      ]
    }
  ]

  let composicoesCount = 0
  for (const comp of composicoesData) {
    const composicao = await prisma.composicao.upsert({
      where: { codigo: comp.codigo },
      update: {},
      create: {
        codigo: comp.codigo,
        nome: comp.nome,
        unidade: comp.unidade,
        tipo: comp.tipo,
        categoria: comp.categoria,
        produtividade: comp.produtividade
      }
    })

    // Criar itens da composição
    for (const item of comp.itens) {
      const insumo = await prisma.insumo.findUnique({
        where: { codigo: item.insumoCodigo }
      })

      if (insumo) {
        const custoTotal = insumo.precoMedio * item.coeficiente * (1 + item.perda / 100)

        await prisma.composicaoItem.upsert({
          where: {
            id: `${composicao.id}_${insumo.id}`
          },
          update: {
            coeficiente: item.coeficiente,
            perda: item.perda,
            custoTotal
          },
          create: {
            composicaoId: composicao.id,
            insumoId: insumo.id,
            coeficiente: item.coeficiente,
            perda: item.perda,
            custoTotal
          }
        })
      }
    }
    composicoesCount++
  }

  console.log(`✅ ${composicoesCount} composições criadas`)

  // ==================== USUÁRIO ADMIN MASTER ====================
  console.log('👤 Criando usuário admin master...')

  const senhaHash = await bcrypt.hash('admin123', 10)
  
  await prisma.usuario.upsert({
    where: { email: 'admin@construcao.com' },
    update: {},
    create: {
      nome: 'Administrador Master',
      email: 'admin@construcao.com',
      senha: senhaHash,
      cargo: 'Administrador Master',
      permissaoId: permissoes[0].id,
      status: 'ativo'
    }
  })

  console.log('✅ Usuário admin master criado')
  console.log('📧 Email: admin@construcao.com')
  console.log('🔑 Senha: admin123')

  console.log('🎉 Seed concluído com sucesso!')
}

main()
  .catch((e) => {
    console.error('❌ Erro no seed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
