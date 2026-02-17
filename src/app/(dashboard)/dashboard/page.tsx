'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  Calculator,
  TrendingUp,
  TrendingDown,
  DollarSign,
  FileText,
  Clock,
  CheckCircle,
  AlertTriangle,
  ArrowRight,
  Building2,
  Calendar,
  HardHat
} from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent
} from '@/components/ui/chart'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend
} from 'recharts'

interface DashboardData {
  kpis: {
    totalOrcamentos: number
    orcamentosAtivos: number
    orcamentosAprovados: number
    valorTotal: number
    ticketMedio: number
  }
  graficoStatus: Array<{
    status: string
    quantidade: number
  }>
  graficoCategorias: Array<{
    categoria: string
    valor: number
  }>
  orcamentosRecentes: Array<{
    id: string
    obraNome: string
    cliente: string | null
    status: string
    custoTotal: number
    createdAt: string
    empresa?: { nome: string }
    _count?: { itens: number }
  }>
}

const COLORS = ['#10B981', '#3B82F6', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899']

const statusColors: Record<string, string> = {
  'Rascunho': 'bg-slate-100 text-slate-700',
  'Em Análise': 'bg-blue-100 text-blue-700',
  'Aprovado': 'bg-emerald-100 text-emerald-700',
  'Reprovado': 'bg-red-100 text-red-700'
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchDashboard() {
      try {
        const response = await fetch('/api/dashboard')
        if (response.ok) {
          const result = await response.json()
          setData(result)
        }
      } catch (error) {
        console.error('Erro ao carregar dashboard:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchDashboard()
  }, [])

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader className="pb-2">
                <div className="h-4 bg-slate-200 rounded w-24"></div>
              </CardHeader>
              <CardContent>
                <div className="h-8 bg-slate-200 rounded w-16 mb-2"></div>
                <div className="h-3 bg-slate-200 rounded w-32"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value)
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    })
  }

  const kpis = [
    {
      titulo: 'Total de Orçamentos',
      valor: data?.kpis.totalOrcamentos || 0,
      descricao: 'Orçamentos criados',
      icone: FileText,
      cor: 'text-blue-600',
      bgCor: 'bg-blue-100'
    },
    {
      titulo: 'Orçamentos Ativos',
      valor: data?.kpis.orcamentosAtivos || 0,
      descricao: 'Em elaboração/análise',
      icone: Clock,
      cor: 'text-amber-600',
      bgCor: 'bg-amber-100'
    },
    {
      titulo: 'Orçamentos Aprovados',
      valor: data?.kpis.orcamentosAprovados || 0,
      descricao: 'Aprovados pelos clientes',
      icone: CheckCircle,
      cor: 'text-emerald-600',
      bgCor: 'bg-emerald-100'
    },
    {
      titulo: 'Valor Total',
      valor: formatCurrency(data?.kpis.valorTotal || 0),
      descricao: `Ticket médio: ${formatCurrency(data?.kpis.ticketMedio || 0)}`,
      icone: DollarSign,
      cor: 'text-purple-600',
      bgCor: 'bg-purple-100'
    }
  ]

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-slate-500">Visão geral dos seus orçamentos e obras</p>
        </div>
        <Link href="/orcamentos/novo">
          <Button className="bg-emerald-600 hover:bg-emerald-700">
            <Calculator className="h-4 w-4 mr-2" />
            Novo Orçamento
          </Button>
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi, index) => (
          <Card key={index} className="hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">
                {kpi.titulo}
              </CardTitle>
              <div className={`p-2 rounded-lg ${kpi.bgCor}`}>
                <kpi.icone className={`h-4 w-4 ${kpi.cor}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">
                {kpi.valor}
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {kpi.descricao}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Status Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Orçamentos por Status</CardTitle>
            <CardDescription>Distribuição dos orçamentos por situação</CardDescription>
          </CardHeader>
          <CardContent>
            {data?.graficoStatus && data.graficoStatus.length > 0 ? (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data.graficoStatus}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="quantidade"
                      nameKey="status"
                      label={({ status, percent }) => 
                        `${status} (${(percent * 100).toFixed(0)}%)`
                      }
                    >
                      {data.graficoStatus.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-64 flex items-center justify-center text-slate-500">
                <div className="text-center">
                  <FileText className="h-12 w-12 mx-auto mb-2 text-slate-300" />
                  <p>Nenhum dado disponível</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Categories Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Custos por Categoria</CardTitle>
            <CardDescription>Distribuição de custos por tipo de serviço</CardDescription>
          </CardHeader>
          <CardContent>
            {data?.graficoCategorias && data.graficoCategorias.length > 0 ? (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.graficoCategorias} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" tickFormatter={(v) => formatCurrency(v)} />
                    <YAxis type="category" dataKey="categoria" width={100} />
                    <Bar dataKey="valor" fill="#10B981" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-64 flex items-center justify-center text-slate-500">
                <div className="text-center">
                  <TrendingUp className="h-12 w-12 mx-auto mb-2 text-slate-300" />
                  <p>Nenhum dado disponível</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Budgets */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Orçamentos Recentes</CardTitle>
            <CardDescription>Últimos orçamentos criados</CardDescription>
          </div>
          <Link href="/orcamentos">
            <Button variant="outline" size="sm">
              Ver todos
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {data?.orcamentosRecentes && data.orcamentosRecentes.length > 0 ? (
            <div className="space-y-4">
              {data.orcamentosRecentes.map((orcamento) => (
                <Link
                  key={orcamento.id}
                  href={`/orcamentos/${orcamento.id}`}
                  className="flex items-center justify-between p-4 rounded-lg border hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="p-2 rounded-lg bg-emerald-100">
                      <Building2 className="h-5 w-5 text-emerald-600" />
                    </div>
                    <div>
                      <h4 className="font-medium text-slate-900">
                        {orcamento.obraNome}
                      </h4>
                      <p className="text-sm text-slate-500">
                        {orcamento.cliente || 'Sem cliente definido'}
                        {orcamento.empresa && ` • ${orcamento.empresa.nome}`}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="font-semibold text-slate-900">
                        {formatCurrency(orcamento.custoTotal)}
                      </p>
                      <p className="text-sm text-slate-500">
                        {orcamento._count?.itens || 0} itens • {formatDate(orcamento.createdAt)}
                      </p>
                    </div>
                    <Badge className={statusColors[orcamento.status === 'rascunho' ? 'Rascunho' : 
                      orcamento.status === 'em_analise' ? 'Em Análise' : 
                      orcamento.status === 'aprovado' ? 'Aprovado' : 'Reprovado']}>
                      {orcamento.status === 'rascunho' ? 'Rascunho' : 
                       orcamento.status === 'em_analise' ? 'Em Análise' : 
                       orcamento.status === 'aprovado' ? 'Aprovado' : 'Reprovado'}
                    </Badge>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Calculator className="h-12 w-12 mx-auto mb-4 text-slate-300" />
              <h3 className="text-lg font-medium text-slate-900 mb-2">
                Nenhum orçamento criado
              </h3>
              <p className="text-slate-500 mb-4">
                Comece criando seu primeiro orçamento
              </p>
              <Link href="/orcamentos/novo">
                <Button className="bg-emerald-600 hover:bg-emerald-700">
                  Criar Orçamento
                </Button>
              </Link>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-3">
        <Link href="/composicoes">
          <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-blue-100">
                  <Calculator className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900">Composições</h3>
                  <p className="text-sm text-slate-500">Gerenciar composições e insumos</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/cronogramas">
          <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-purple-100">
                  <Calendar className="h-6 w-6 text-purple-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900">Cronogramas</h3>
                  <p className="text-sm text-slate-500">Planejamento de obras</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/diario-obras">
          <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-amber-100">
                  <HardHat className="h-6 w-6 text-amber-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900">Diário de Obras</h3>
                  <p className="text-sm text-slate-500">Registro diário de atividades</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>
    </div>
  )
}
