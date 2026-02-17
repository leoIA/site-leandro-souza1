'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  ArrowDownRight,
  CreditCard,
  Wallet,
  PieChart,
  Plus,
  Search,
  Calendar,
  Filter,
  MoreHorizontal,
  CheckCircle,
  Clock,
  XCircle,
  Building2,
  Trash2,
  Edit,
  Loader2,
  BarChart3
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from '@/components/ui/alert-dialog'
import { Textarea } from '@/components/ui/textarea'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart as RechartsPie,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
  Area,
  AreaChart
} from 'recharts'

interface FluxoCaixa {
  id: string
  obraId: string | null
  tipo: string
  categoria: string
  descricao: string
  dataPrevista: string
  dataRealizada: string | null
  valorPrevisto: number
  valorRealizado: number | null
  status: string
  observacoes: string | null
  obra?: {
    id: string
    obraNome: string
  } | null
  responsavel?: {
    id: string
    nome: string
  } | null
}

interface Orcamento {
  id: string
  obraNome: string
}

interface Resumo {
  totalEntradasPrevisto: number
  totalSaidasPrevisto: number
  totalEntradasRealizado: number
  totalSaidasRealizado: number
  saldoPrevisto: number
  saldoRealizado: number
  quantidadePrevistas: number
  quantidadeRealizadas: number
  quantidadeCanceladas: number
}

const COLORS = ['#10B981', '#EF4444', '#3B82F6', '#F59E0B', '#8B5CF6', '#EC4899']

const categoriaLabels: Record<string, string> = {
  'material': 'Material',
  'mao_obra': 'Mão de Obra',
  'equipamento': 'Equipamento',
  'servico': 'Serviço',
  'imposto': 'Imposto',
  'outros': 'Outros'
}

const categoriaColors: Record<string, string> = {
  'material': 'bg-blue-100 text-blue-700',
  'mao_obra': 'bg-purple-100 text-purple-700',
  'equipamento': 'bg-amber-100 text-amber-700',
  'servico': 'bg-cyan-100 text-cyan-700',
  'imposto': 'bg-red-100 text-red-700',
  'outros': 'bg-slate-100 text-slate-700'
}

const statusColors: Record<string, string> = {
  'previsto': 'bg-amber-100 text-amber-700',
  'realizado': 'bg-emerald-100 text-emerald-700',
  'cancelado': 'bg-red-100 text-red-700'
}

const statusLabels: Record<string, string> = {
  'previsto': 'Previsto',
  'realizado': 'Realizado',
  'cancelado': 'Cancelado'
}

export default function FinanceiroPage() {
  const [loading, setLoading] = useState(true)
  const [movimentacoes, setMovimentacoes] = useState<FluxoCaixa[]>([])
  const [resumo, setResumo] = useState<Resumo | null>(null)
  const [orcamentos, setOrcamentos] = useState<Orcamento[]>([])
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0
  })

  // Filters
  const [periodo, setPeriodo] = useState('mes')
  const [tipoFilter, setTipoFilter] = useState('')
  const [obraFilter, setObraFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [search, setSearch] = useState('')

  // Dialogs
  const [novaMovimentacaoOpen, setNovaMovimentacaoOpen] = useState(false)
  const [realizarOpen, setRealizarOpen] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [selectedMovimentacao, setSelectedMovimentacao] = useState<FluxoCaixa | null>(null)
  const [saving, setSaving] = useState(false)

  // Form state
  const [formData, setFormData] = useState({
    tipo: 'entrada',
    obraId: '',
    categoria: 'material',
    descricao: '',
    dataPrevista: '',
    valorPrevisto: '',
    dataRealizada: '',
    valorRealizado: '',
    observacoes: ''
  })

  // Realizar form
  const [realizarData, setRealizarData] = useState({
    valorRealizado: '',
    dataRealizada: new Date().toISOString().split('T')[0]
  })

  async function fetchMovimentacoes() {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      params.set('page', pagination.page.toString())
      params.set('limit', pagination.limit.toString())
      if (tipoFilter) params.set('tipo', tipoFilter)
      if (obraFilter) params.set('obraId', obraFilter)
      if (statusFilter) params.set('status', statusFilter)

      // Period filter
      const hoje = new Date()
      let dataInicio: Date
      let dataFim: Date = hoje

      if (periodo === 'semana') {
        dataInicio = new Date(hoje)
        dataInicio.setDate(hoje.getDate() - 7)
      } else if (periodo === 'mes') {
        dataInicio = new Date(hoje.getFullYear(), hoje.getMonth(), 1)
      } else if (periodo === 'trimestre') {
        dataInicio = new Date(hoje)
        dataInicio.setMonth(hoje.getMonth() - 3)
      } else {
        dataInicio = new Date(hoje.getFullYear(), 0, 1)
      }

      params.set('dataPrevistaInicio', dataInicio.toISOString())
      params.set('dataPrevistaFim', dataFim.toISOString())

      const response = await fetch(`/api/fluxo-caixa?${params}`)
      if (response.ok) {
        const data = await response.json()
        setMovimentacoes(data.data)
        setResumo(data.resumo)
        setPagination(prev => ({
          ...prev,
          total: data.pagination.total,
          totalPages: data.pagination.totalPages
        }))
      }
    } catch (error) {
      console.error('Erro ao carregar fluxo de caixa:', error)
    } finally {
      setLoading(false)
    }
  }

  async function fetchOrcamentos() {
    try {
      const response = await fetch('/api/orcamentos?limit=100')
      if (response.ok) {
        const data = await response.json()
        setOrcamentos(data.data)
      }
    } catch (error) {
      console.error('Erro ao carregar orçamentos:', error)
    }
  }

  useEffect(() => {
    fetchMovimentacoes()
    fetchOrcamentos()
  }, [pagination.page, periodo, tipoFilter, obraFilter, statusFilter])

  useEffect(() => {
    const timer = setTimeout(() => {
      if (search !== undefined) {
        fetchMovimentacoes()
      }
    }, 500)
    return () => clearTimeout(timer)
  }, [search])

  function formatCurrency(value: number | null | undefined) {
    if (value === null || value === undefined) return 'R$ 0,00'
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value)
  }

  function formatDate(date: string | null) {
    if (!date) return '-'
    return new Date(date).toLocaleDateString('pt-BR')
  }

  function resetForm() {
    setFormData({
      tipo: 'entrada',
      obraId: '',
      categoria: 'material',
      descricao: '',
      dataPrevista: new Date().toISOString().split('T')[0],
      valorPrevisto: '',
      dataRealizada: '',
      valorRealizado: '',
      observacoes: ''
    })
  }

  async function handleCreateMovimentacao() {
    if (!formData.descricao || !formData.dataPrevista || !formData.valorPrevisto) {
      return
    }

    setSaving(true)
    try {
      const payload: Record<string, unknown> = {
        tipo: formData.tipo,
        categoria: formData.categoria,
        descricao: formData.descricao,
        dataPrevista: formData.dataPrevista,
        valorPrevisto: parseFloat(formData.valorPrevisto),
        observacoes: formData.observacoes || null
      }

      if (formData.obraId) {
        payload.obraId = formData.obraId
      }

      if (formData.dataRealizada && formData.valorRealizado) {
        payload.dataRealizada = formData.dataRealizada
        payload.valorRealizado = parseFloat(formData.valorRealizado)
        payload.status = 'realizado'
      }

      const response = await fetch('/api/fluxo-caixa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      if (response.ok) {
        setNovaMovimentacaoOpen(false)
        resetForm()
        fetchMovimentacoes()
      }
    } catch (error) {
      console.error('Erro ao criar movimentação:', error)
    } finally {
      setSaving(false)
    }
  }

  async function handleRealizar() {
    if (!selectedMovimentacao || !realizarData.valorRealizado) return

    setSaving(true)
    try {
      const response = await fetch(`/api/fluxo-caixa/${selectedMovimentacao.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: 'realizado',
          valorRealizado: parseFloat(realizarData.valorRealizado),
          dataRealizada: realizarData.dataRealizada
        })
      })

      if (response.ok) {
        setRealizarOpen(false)
        setSelectedMovimentacao(null)
        setRealizarData({
          valorRealizado: '',
          dataRealizada: new Date().toISOString().split('T')[0]
        })
        fetchMovimentacoes()
      }
    } catch (error) {
      console.error('Erro ao realizar movimentação:', error)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (!deleteId) return

    try {
      const response = await fetch(`/api/fluxo-caixa/${deleteId}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        setMovimentacoes(movimentacoes.filter(m => m.id !== deleteId))
        setDeleteId(null)
      }
    } catch (error) {
      console.error('Erro ao excluir movimentação:', error)
    }
  }

  function openRealizarDialog(mov: FluxoCaixa) {
    setSelectedMovimentacao(mov)
    setRealizarData({
      valorRealizado: mov.valorPrevisto.toString(),
      dataRealizada: new Date().toISOString().split('T')[0]
    })
    setRealizarOpen(true)
  }

  // Chart data preparation
  const chartDataPorCategoria = movimentacoes.reduce((acc, mov) => {
    const cat = mov.categoria
    const existing = acc.find(a => a.categoria === cat)
    if (existing) {
      existing.valor += mov.valorPrevisto
    } else {
      acc.push({ categoria: categoriaLabels[cat] || cat, valor: mov.valorPrevisto })
    }
    return acc
  }, [] as { categoria: string; valor: number }[])

  const chartDataPorTipo = [
    { name: 'Entradas', valor: resumo?.totalEntradasRealizado || 0, fill: '#10B981' },
    { name: 'Saídas', valor: resumo?.totalSaidasRealizado || 0, fill: '#EF4444' }
  ]

  // Monthly evolution data (simplified)
  const chartDataMensal = movimentacoes.reduce((acc, mov) => {
    const month = new Date(mov.dataPrevista).toLocaleDateString('pt-BR', { month: 'short' })
    const existing = acc.find(a => a.mes === month)
    if (existing) {
      if (mov.tipo === 'entrada') {
        existing.entradas += mov.valorPrevisto
      } else {
        existing.saidas += mov.valorPrevisto
      }
    } else {
      acc.push({
        mes: month,
        entradas: mov.tipo === 'entrada' ? mov.valorPrevisto : 0,
        saidas: mov.tipo === 'saida' ? mov.valorPrevisto : 0
      })
    }
    return acc
  }, [] as { mes: string; entradas: number; saidas: number }[])

  const contasVencendo = movimentacoes.filter(m => {
    if (m.status !== 'previsto') return false
    const dataPrevista = new Date(m.dataPrevista)
    const hoje = new Date()
    const diffDays = Math.ceil((dataPrevista.getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24))
    return diffDays <= 7 && diffDays >= 0
  }).length

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Financeiro</h1>
          <p className="text-slate-500">Fluxo de caixa e gestão financeira das obras</p>
        </div>
        <div className="flex gap-2">
          <Select value={periodo} onValueChange={setPeriodo}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="semana">Esta Semana</SelectItem>
              <SelectItem value="mes">Este Mês</SelectItem>
              <SelectItem value="trimestre">Este Trimestre</SelectItem>
              <SelectItem value="ano">Este Ano</SelectItem>
            </SelectContent>
          </Select>
          <Button 
            className="bg-emerald-600 hover:bg-emerald-700"
            onClick={() => {
              resetForm()
              setNovaMovimentacaoOpen(true)
            }}
          >
            <Plus className="h-4 w-4 mr-2" />
            Nova Movimentação
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Receitas (Realizado)</p>
                <p className="text-2xl font-bold text-emerald-600">
                  {formatCurrency(resumo?.totalEntradasRealizado)}
                </p>
              </div>
              <div className="p-3 rounded-lg bg-emerald-100">
                <TrendingUp className="h-6 w-6 text-emerald-600" />
              </div>
            </div>
            <p className="text-sm text-slate-500 mt-2">
              Previsto: {formatCurrency(resumo?.totalEntradasPrevisto)}
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Despesas (Realizado)</p>
                <p className="text-2xl font-bold text-red-600">
                  {formatCurrency(resumo?.totalSaidasRealizado)}
                </p>
              </div>
              <div className="p-3 rounded-lg bg-red-100">
                <TrendingDown className="h-6 w-6 text-red-600" />
              </div>
            </div>
            <p className="text-sm text-slate-500 mt-2">
              Previsto: {formatCurrency(resumo?.totalSaidasPrevisto)}
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Saldo Realizado</p>
                <p className={`text-2xl font-bold ${(resumo?.saldoRealizado || 0) >= 0 ? 'text-blue-600' : 'text-red-600'}`}>
                  {formatCurrency(resumo?.saldoRealizado)}
                </p>
              </div>
              <div className="p-3 rounded-lg bg-blue-100">
                <Wallet className="h-6 w-6 text-blue-600" />
              </div>
            </div>
            <p className="text-sm text-slate-500 mt-2">
              Previsto: {formatCurrency(resumo?.saldoPrevisto)}
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">A Vencer (7 dias)</p>
                <p className="text-2xl font-bold text-amber-600">{contasVencendo}</p>
              </div>
              <div className="p-3 rounded-lg bg-amber-100">
                <CreditCard className="h-6 w-6 text-amber-600" />
              </div>
            </div>
            <p className="text-sm text-slate-500 mt-2">
              Pendentes: {resumo?.quantidadePrevistas || 0}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Monthly Evolution Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-emerald-600" />
              Evolução Mensal
            </CardTitle>
            <CardDescription>Entradas e saídas por período</CardDescription>
          </CardHeader>
          <CardContent>
            {chartDataMensal.length > 0 ? (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartDataMensal}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="mes" />
                    <YAxis tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
                    <Tooltip formatter={(value: number) => formatCurrency(value)} />
                    <Legend />
                    <Area 
                      type="monotone" 
                      dataKey="entradas" 
                      stackId="1"
                      stroke="#10B981" 
                      fill="#10B981" 
                      fillOpacity={0.6}
                      name="Entradas"
                    />
                    <Area 
                      type="monotone" 
                      dataKey="saidas" 
                      stackId="2"
                      stroke="#EF4444" 
                      fill="#EF4444" 
                      fillOpacity={0.6}
                      name="Saídas"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-64 flex items-center justify-center text-slate-500">
                <div className="text-center">
                  <BarChart3 className="h-12 w-12 mx-auto mb-2 text-slate-300" />
                  <p>Sem dados para exibir</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Category Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChart className="h-5 w-5 text-emerald-600" />
              Por Categoria
            </CardTitle>
            <CardDescription>Distribuição por tipo de despesa/receita</CardDescription>
          </CardHeader>
          <CardContent>
            {chartDataPorCategoria.length > 0 ? (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <RechartsPie>
                    <Pie
                      data={chartDataPorCategoria}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="valor"
                      nameKey="categoria"
                      label={({ categoria, percent }) => 
                        `${categoria} (${(percent * 100).toFixed(0)}%)`
                      }
                    >
                      {chartDataPorCategoria.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: number) => formatCurrency(value)} />
                  </RechartsPie>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-64 flex items-center justify-center text-slate-500">
                <div className="text-center">
                  <PieChart className="h-12 w-12 mx-auto mb-2 text-slate-300" />
                  <p>Sem dados para exibir</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Buscar por descrição..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={tipoFilter} onValueChange={setTipoFilter}>
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue placeholder="Tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Todos</SelectItem>
                <SelectItem value="entrada">Entradas</SelectItem>
                <SelectItem value="saida">Saídas</SelectItem>
              </SelectContent>
            </Select>
            <Select value={obraFilter} onValueChange={setObraFilter}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Obra" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Todas as obras</SelectItem>
                {orcamentos.map((orc) => (
                  <SelectItem key={orc.id} value={orc.id}>
                    {orc.obraNome}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Todos</SelectItem>
                <SelectItem value="previsto">Previsto</SelectItem>
                <SelectItem value="realizado">Realizado</SelectItem>
                <SelectItem value="cancelado">Cancelado</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Movimentações Table */}
      <Card>
        <CardHeader>
          <CardTitle>Fluxo de Caixa</CardTitle>
          <CardDescription>
            Acompanhe as entradas e saídas previstas e realizadas
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-8 text-center text-slate-500">
              <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2" />
              Carregando movimentações...
            </div>
          ) : movimentacoes.length === 0 ? (
            <div className="p-12 text-center">
              <PieChart className="h-12 w-12 mx-auto mb-4 text-slate-300" />
              <h3 className="text-lg font-medium text-slate-900 mb-2">
                Nenhuma movimentação registrada
              </h3>
              <p className="text-slate-500 mb-4">
                {search || tipoFilter || obraFilter || statusFilter
                  ? 'Tente ajustar os filtros de busca'
                  : 'Comece registrando sua primeira movimentação'}
              </p>
              {!search && !tipoFilter && !obraFilter && !statusFilter && (
                <Button 
                  className="bg-emerald-600 hover:bg-emerald-700"
                  onClick={() => {
                    resetForm()
                    setNovaMovimentacaoOpen(true)
                  }}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Registrar Movimentação
                </Button>
              )}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Data</TableHead>
                  <TableHead>Descrição</TableHead>
                  <TableHead>Obra</TableHead>
                  <TableHead>Categoria</TableHead>
                  <TableHead>Valor Previsto</TableHead>
                  <TableHead>Valor Realizado</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-12"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {movimentacoes.map((mov) => (
                  <TableRow key={mov.id} className="group">
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {mov.tipo === 'entrada' ? (
                          <ArrowUpRight className="h-4 w-4 text-emerald-600" />
                        ) : (
                          <ArrowDownRight className="h-4 w-4 text-red-600" />
                        )}
                        <div>
                          <p className="font-medium">{formatDate(mov.dataPrevista)}</p>
                          {mov.dataRealizada && (
                            <p className="text-xs text-slate-500">
                              Real: {formatDate(mov.dataRealizada)}
                            </p>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <p className="font-medium text-slate-900">{mov.descricao}</p>
                      {mov.observacoes && (
                        <p className="text-xs text-slate-500 truncate max-w-48">
                          {mov.observacoes}
                        </p>
                      )}
                    </TableCell>
                    <TableCell>
                      {mov.obra ? (
                        <div className="flex items-center gap-2">
                          <Building2 className="h-4 w-4 text-slate-400" />
                          <span>{mov.obra.obraNome}</span>
                        </div>
                      ) : (
                        <span className="text-slate-400">-</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge className={categoriaColors[mov.categoria]}>
                        {categoriaLabels[mov.categoria]}
                      </Badge>
                    </TableCell>
                    <TableCell className={mov.tipo === 'entrada' ? 'text-emerald-600 font-medium' : 'text-red-600 font-medium'}>
                      {mov.tipo === 'entrada' ? '+' : '-'} {formatCurrency(mov.valorPrevisto)}
                    </TableCell>
                    <TableCell className={mov.tipo === 'entrada' ? 'text-emerald-600 font-medium' : 'text-red-600 font-medium'}>
                      {mov.valorRealizado ? (
                        <span>{mov.tipo === 'entrada' ? '+' : '-'} {formatCurrency(mov.valorRealizado)}</span>
                      ) : (
                        <span className="text-slate-400">-</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge className={statusColors[mov.status]}>
                        {mov.status === 'previsto' && <Clock className="h-3 w-3 mr-1" />}
                        {mov.status === 'realizado' && <CheckCircle className="h-3 w-3 mr-1" />}
                        {mov.status === 'cancelado' && <XCircle className="h-3 w-3 mr-1" />}
                        {statusLabels[mov.status]}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 opacity-0 group-hover:opacity-100"
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          {mov.status === 'previsto' && (
                            <DropdownMenuItem onClick={() => openRealizarDialog(mov)}>
                              <CheckCircle className="h-4 w-4 mr-2 text-emerald-600" />
                              Marcar como Realizado
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem asChild>
                            <Link href={`/financeiro/nova?id=${mov.id}`}>
                              <Edit className="h-4 w-4 mr-2" />
                              Editar
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            className="text-red-600"
                            onClick={() => setDeleteId(mov.id)}
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Excluir
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-500">
            Mostrando {((pagination.page - 1) * pagination.limit) + 1} a{' '}
            {Math.min(pagination.page * pagination.limit, pagination.total)} de{' '}
            {pagination.total} movimentações
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={pagination.page === 1}
              onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
            >
              Anterior
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={pagination.page === pagination.totalPages}
              onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
            >
              Próximo
            </Button>
          </div>
        </div>
      )}

      {/* Nova Movimentação Dialog */}
      <Dialog open={novaMovimentacaoOpen} onOpenChange={setNovaMovimentacaoOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Nova Movimentação</DialogTitle>
            <DialogDescription>
              Registre uma entrada ou saída no fluxo de caixa
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Tipo *</Label>
                <Select 
                  value={formData.tipo} 
                  onValueChange={(value) => setFormData(prev => ({ ...prev, tipo: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="entrada">
                      <div className="flex items-center gap-2">
                        <ArrowUpRight className="h-4 w-4 text-emerald-600" />
                        Entrada
                      </div>
                    </SelectItem>
                    <SelectItem value="saida">
                      <div className="flex items-center gap-2">
                        <ArrowDownRight className="h-4 w-4 text-red-600" />
                        Saída
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Categoria *</Label>
                <Select 
                  value={formData.categoria} 
                  onValueChange={(value) => setFormData(prev => ({ ...prev, categoria: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="material">Material</SelectItem>
                    <SelectItem value="mao_obra">Mão de Obra</SelectItem>
                    <SelectItem value="equipamento">Equipamento</SelectItem>
                    <SelectItem value="servico">Serviço</SelectItem>
                    <SelectItem value="imposto">Imposto</SelectItem>
                    <SelectItem value="outros">Outros</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Obra</Label>
              <Select 
                value={formData.obraId} 
                onValueChange={(value) => setFormData(prev => ({ ...prev, obraId: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione uma obra (opcional)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Sem obra vinculada</SelectItem>
                  {orcamentos.map((orc) => (
                    <SelectItem key={orc.id} value={orc.id}>
                      {orc.obraNome}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="descricao">Descrição *</Label>
              <Input
                id="descricao"
                placeholder="Ex: Pagamento fornecedor XYZ"
                value={formData.descricao}
                onChange={(e) => setFormData(prev => ({ ...prev, descricao: e.target.value }))}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="dataPrevista">Data Prevista *</Label>
                <Input
                  id="dataPrevista"
                  type="date"
                  value={formData.dataPrevista}
                  onChange={(e) => setFormData(prev => ({ ...prev, dataPrevista: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="valorPrevisto">Valor Previsto *</Label>
                <Input
                  id="valorPrevisto"
                  type="number"
                  step="0.01"
                  placeholder="0,00"
                  value={formData.valorPrevisto}
                  onChange={(e) => setFormData(prev => ({ ...prev, valorPrevisto: e.target.value }))}
                />
              </div>
            </div>

            <div className="border-t pt-4">
              <p className="text-sm text-slate-500 mb-3">
                Já foi realizado? Preencha os dados abaixo:
              </p>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="dataRealizada">Data Realizada</Label>
                  <Input
                    id="dataRealizada"
                    type="date"
                    value={formData.dataRealizada}
                    onChange={(e) => setFormData(prev => ({ ...prev, dataRealizada: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="valorRealizado">Valor Realizado</Label>
                  <Input
                    id="valorRealizado"
                    type="number"
                    step="0.01"
                    placeholder="0,00"
                    value={formData.valorRealizado}
                    onChange={(e) => setFormData(prev => ({ ...prev, valorRealizado: e.target.value }))}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="observacoes">Observações</Label>
              <Textarea
                id="observacoes"
                placeholder="Observações adicionais..."
                value={formData.observacoes}
                onChange={(e) => setFormData(prev => ({ ...prev, observacoes: e.target.value }))}
                rows={2}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setNovaMovimentacaoOpen(false)}>
              Cancelar
            </Button>
            <Button 
              className="bg-emerald-600 hover:bg-emerald-700"
              onClick={handleCreateMovimentacao}
              disabled={saving || !formData.descricao || !formData.dataPrevista || !formData.valorPrevisto}
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Salvando...
                </>
              ) : (
                'Salvar'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Realizar Dialog */}
      <Dialog open={realizarOpen} onOpenChange={setRealizarOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Marcar como Realizado</DialogTitle>
            <DialogDescription>
              Confirme os dados da realização desta movimentação
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {selectedMovimentacao && (
              <div className="bg-slate-50 rounded-lg p-4">
                <p className="font-medium">{selectedMovimentacao.descricao}</p>
                <p className="text-sm text-slate-500">
                  Valor previsto: {formatCurrency(selectedMovimentacao.valorPrevisto)}
                </p>
              </div>
            )}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="realizarData">Data Realizada *</Label>
                <Input
                  id="realizarData"
                  type="date"
                  value={realizarData.dataRealizada}
                  onChange={(e) => setRealizarData(prev => ({ ...prev, dataRealizada: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="realizarValor">Valor Realizado *</Label>
                <Input
                  id="realizarValor"
                  type="number"
                  step="0.01"
                  placeholder="0,00"
                  value={realizarData.valorRealizado}
                  onChange={(e) => setRealizarData(prev => ({ ...prev, valorRealizado: e.target.value }))}
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRealizarOpen(false)}>
              Cancelar
            </Button>
            <Button 
              className="bg-emerald-600 hover:bg-emerald-700"
              onClick={handleRealizar}
              disabled={saving || !realizarData.valorRealizado}
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Processando...
                </>
              ) : (
                <>
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Confirmar Realização
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir movimentação?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. A movimentação será permanentemente excluída.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-red-600 hover:bg-red-700"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
