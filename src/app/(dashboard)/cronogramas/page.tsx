'use client'

import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import {
  Calendar,
  Plus,
  Search,
  Building2,
  Clock,
  CheckCircle,
  AlertTriangle,
  TrendingUp,
  Filter,
  ChevronRight,
  BarChart3,
  PlayCircle,
  PauseCircle
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'

interface Orcamento {
  id: string
  obraNome: string
  cliente: string | null
}

interface Cronograma {
  id: string
  nome: string
  dataInicio: string
  dataFim: string | null
  status: string
  orcamento?: {
    id: string
    obraNome: string
    cliente: string | null
  }
  _count?: {
    atividades: number
  }
  progresso?: {
    totalAtividades: number
    concluidas: number
    percentualGeral: number
  }
}

interface Pagination {
  page: number
  limit: number
  total: number
  totalPages: number
}

const statusConfig: Record<string, { label: string; color: string; icon: React.ElementType }> = {
  'ativo': { label: 'Ativo', color: 'bg-emerald-100 text-emerald-700', icon: PlayCircle },
  'concluido': { label: 'Concluído', color: 'bg-blue-100 text-blue-700', icon: CheckCircle },
  'pausado': { label: 'Pausado', color: 'bg-amber-100 text-amber-700', icon: PauseCircle }
}

export default function CronogramasPage() {
  const [cronogramas, setCronogramas] = useState<Cronograma[]>([])
  const [orcamentos, setOrcamentos] = useState<Orcamento[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('todos')
  const [pagination, setPagination] = useState<Pagination>({ page: 1, limit: 10, total: 0, totalPages: 0 })
  const [dialogOpen, setDialogOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [newCronograma, setNewCronograma] = useState({
    orcamentoId: '',
    nome: '',
    dataInicio: '',
    dataFim: ''
  })

  const fetchCronogramas = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      params.append('page', pagination.page.toString())
      params.append('limit', pagination.limit.toString())
      if (statusFilter !== 'todos') {
        params.append('status', statusFilter)
      }

      const response = await fetch(`/api/cronogramas?${params.toString()}`)
      if (response.ok) {
        const data = await response.json()
        setCronogramas(data.data)
        setPagination(prev => ({ ...prev, total: data.pagination.total, totalPages: data.pagination.totalPages }))
      }
    } catch (error) {
      console.error('Erro ao carregar cronogramas:', error)
    } finally {
      setLoading(false)
    }
  }, [pagination.page, pagination.limit, statusFilter])

  const fetchOrcamentos = async () => {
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
    fetchCronogramas()
    fetchOrcamentos()
  }, [fetchCronogramas])

  function formatDate(date: string | Date | null) {
    if (!date) return 'Não definido'
    return new Date(date).toLocaleDateString('pt-BR')
  }

  function getStatusBadge(status: string) {
    const config = statusConfig[status] || statusConfig['ativo']
    const Icon = config.icon
    return (
      <Badge className={`${config.color} flex items-center gap-1`}>
        <Icon className="h-3 w-3" />
        {config.label}
      </Badge>
    )
  }

  function getDaysRemaining(dataFim: string | null): { days: number; status: 'success' | 'warning' | 'danger' | 'neutral' } {
    if (!dataFim) return { days: 0, status: 'neutral' }
    const today = new Date()
    const end = new Date(dataFim)
    const diffTime = end.getTime() - today.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

    if (diffDays < 0) return { days: Math.abs(diffDays), status: 'danger' }
    if (diffDays <= 7) return { days: diffDays, status: 'warning' }
    return { days: diffDays, status: 'success' }
  }

  // Calculate stats
  const stats = {
    total: pagination.total,
    ativos: cronogramas.filter(c => c.status === 'ativo').length,
    concluidos: cronogramas.filter(c => c.status === 'concluido').length,
    atrasados: cronogramas.filter(c => {
      if (c.status === 'concluido' || !c.dataFim) return false
      const end = new Date(c.dataFim)
      const progress = c.progresso?.percentualGeral || 0
      return end < new Date() && progress < 100
    }).length
  }

  // Filter by search term on client side
  const filteredCronogramas = cronogramas.filter(c =>
    c.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.orcamento?.obraNome?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.orcamento?.cliente?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  async function handleCreateCronograma() {
    if (!newCronograma.orcamentoId || !newCronograma.nome || !newCronograma.dataInicio) {
      return
    }

    setSaving(true)
    try {
      const response = await fetch('/api/cronogramas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orcamentoId: newCronograma.orcamentoId,
          nome: newCronograma.nome,
          dataInicio: newCronograma.dataInicio,
          dataFim: newCronograma.dataFim || null,
          status: 'ativo'
        })
      })

      if (response.ok) {
        setDialogOpen(false)
        setNewCronograma({ orcamentoId: '', nome: '', dataInicio: '', dataFim: '' })
        fetchCronogramas()
      }
    } catch (error) {
      console.error('Erro ao criar cronograma:', error)
    } finally {
      setSaving(false)
    }
  }

  // Mini Gantt visualization component
  function MiniGantt({ cronograma }: { cronograma: Cronograma }) {
    const progresso = cronograma.progresso?.percentualGeral || 0
    const daysRemaining = getDaysRemaining(cronograma.dataFim)
    const totalDays = cronograma.dataFim
      ? Math.ceil((new Date(cronograma.dataFim).getTime() - new Date(cronograma.dataInicio).getTime()) / (1000 * 60 * 60 * 24))
      : 0
    const elapsedDays = Math.ceil((new Date().getTime() - new Date(cronograma.dataInicio).getTime()) / (1000 * 60 * 60 * 24))
    const timeProgress = totalDays > 0 ? Math.min(100, Math.max(0, (elapsedDays / totalDays) * 100)) : 0

    return (
      <div className="mt-4 space-y-2">
        {/* Timeline bar */}
        <div className="relative h-6 bg-slate-100 rounded-md overflow-hidden">
          {/* Planned timeline */}
          <div className="absolute inset-0 flex">
            <div
              className="h-full bg-slate-200"
              style={{ width: `${Math.min(100, timeProgress)}%` }}
            />
          </div>
          {/* Actual progress */}
          <div
            className={`absolute top-0 left-0 h-full transition-all duration-300 ${
              progresso >= 100 ? 'bg-emerald-500' :
              progresso >= timeProgress ? 'bg-emerald-400' :
              'bg-amber-400'
            }`}
            style={{ width: `${progresso}%` }}
          />
          {/* Current date marker */}
          {timeProgress > 0 && timeProgress < 100 && (
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-slate-600"
              style={{ left: `${Math.min(100, timeProgress)}%` }}
            />
          )}
          {/* Percentage label */}
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-xs font-medium text-slate-700">{progresso}%</span>
          </div>
        </div>

        {/* Timeline info */}
        <div className="flex justify-between text-xs text-slate-500">
          <span>{formatDate(cronograma.dataInicio)}</span>
          {cronograma.dataFim ? (
            <span className={daysRemaining.status === 'danger' ? 'text-red-600 font-medium' : ''}>
              {formatDate(cronograma.dataFim)}
              {daysRemaining.status !== 'neutral' && (
                <span className="ml-1">
                  ({daysRemaining.status === 'danger'
                    ? `${daysRemaining.days} dias atrasado`
                    : `${daysRemaining.days} dias restantes`})
                </span>
              )}
            </span>
          ) : (
            <span>Sem data fim</span>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Cronogramas</h1>
          <p className="text-slate-500">Planejamento físico-financeiro de obras</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-emerald-600 hover:bg-emerald-700">
              <Plus className="h-4 w-4 mr-2" />
              Novo Cronograma
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Novo Cronograma</DialogTitle>
              <DialogDescription>
                Crie um novo cronograma vinculado a um orçamento existente.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="orcamento">Orçamento *</Label>
                <Select
                  value={newCronograma.orcamentoId}
                  onValueChange={(value) => setNewCronograma(prev => ({ ...prev, orcamentoId: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione um orçamento" />
                  </SelectTrigger>
                  <SelectContent>
                    {orcamentos.map((orc) => (
                      <SelectItem key={orc.id} value={orc.id}>
                        {orc.obraNome} {orc.cliente ? `- ${orc.cliente}` : ''}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="nome">Nome do Cronograma *</Label>
                <Input
                  id="nome"
                  placeholder="Ex: Cronograma Físico-Financeiro"
                  value={newCronograma.nome}
                  onChange={(e) => setNewCronograma(prev => ({ ...prev, nome: e.target.value }))}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="dataInicio">Data de Início *</Label>
                  <Input
                    id="dataInicio"
                    type="date"
                    value={newCronograma.dataInicio}
                    onChange={(e) => setNewCronograma(prev => ({ ...prev, dataInicio: e.target.value }))}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="dataFim">Data de Término</Label>
                  <Input
                    id="dataFim"
                    type="date"
                    value={newCronograma.dataFim}
                    onChange={(e) => setNewCronograma(prev => ({ ...prev, dataFim: e.target.value }))}
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)}>
                Cancelar
              </Button>
              <Button
                className="bg-emerald-600 hover:bg-emerald-700"
                onClick={handleCreateCronograma}
                disabled={saving || !newCronograma.orcamentoId || !newCronograma.nome || !newCronograma.dataInicio}
              >
                {saving ? 'Criando...' : 'Criar Cronograma'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-blue-100">
                <BarChart3 className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Total de Cronogramas</p>
                <p className="text-2xl font-bold">{stats.total}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-emerald-100">
                <PlayCircle className="h-6 w-6 text-emerald-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Ativos</p>
                <p className="text-2xl font-bold">{stats.ativos}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-purple-100">
                <CheckCircle className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Concluídos</p>
                <p className="text-2xl font-bold">{stats.concluidos}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-red-100">
                <AlertTriangle className="h-6 w-6 text-red-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Atrasados</p>
                <p className="text-2xl font-bold">{stats.atrasados}</p>
              </div>
            </div>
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
                placeholder="Buscar por nome, obra ou cliente..."
                className="pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-48">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Filtrar por status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos os Status</SelectItem>
                <SelectItem value="ativo">Ativos</SelectItem>
                <SelectItem value="pausado">Pausados</SelectItem>
                <SelectItem value="concluido">Concluídos</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Loading State */}
      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/2 mt-2" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-4 w-full mt-4" />
                <Skeleton className="h-6 w-full mt-4" />
                <Skeleton className="h-4 w-1/3 mt-4" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredCronogramas.length === 0 ? (
        /* Empty State */
        <Card>
          <CardContent className="p-12 text-center">
            <Calendar className="h-16 w-16 mx-auto mb-4 text-slate-300" />
            <h3 className="text-xl font-semibold text-slate-900 mb-2">
              Nenhum cronograma encontrado
            </h3>
            <p className="text-slate-500 mb-6 max-w-md mx-auto">
              {searchTerm || statusFilter !== 'todos'
                ? 'Tente ajustar os filtros de busca.'
                : 'Crie um cronograma vinculado a um orçamento para começar o planejamento da sua obra.'}
            </p>
            {!searchTerm && statusFilter === 'todos' && (
              <div className="flex gap-4 justify-center">
                <Link href="/orcamentos">
                  <Button variant="outline">
                    <Building2 className="h-4 w-4 mr-2" />
                    Ver Orçamentos
                  </Button>
                </Link>
                <Button
                  className="bg-emerald-600 hover:bg-emerald-700"
                  onClick={() => setDialogOpen(true)}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Criar Cronograma
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        /* Cronogramas Grid */
        <div className="grid gap-4 md:grid-cols-2">
          {filteredCronogramas.map((cronograma) => (
            <Link key={cronograma.id} href={`/cronogramas/${cronograma.id}`}>
              <Card className="hover:shadow-md transition-all hover:border-emerald-200 cursor-pointer h-full">
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-lg truncate">{cronograma.nome}</CardTitle>
                      <CardDescription className="truncate">
                        {cronograma.orcamento?.obraNome}
                        {cronograma.orcamento?.cliente && ` - ${cronograma.orcamento.cliente}`}
                      </CardDescription>
                    </div>
                    {getStatusBadge(cronograma.status)}
                  </div>
                </CardHeader>
                <CardContent>
                  {/* Stats Row */}
                  <div className="flex items-center gap-4 text-sm text-slate-500 mb-3">
                    <div className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      <span>{cronograma._count?.atividades || cronograma.progresso?.totalAtividades || 0} atividades</span>
                    </div>
                    {cronograma.progresso && (
                      <div className="flex items-center gap-1">
                        <CheckCircle className="h-4 w-4 text-emerald-500" />
                        <span>{cronograma.progresso.concluidas} concluídas</span>
                      </div>
                    )}
                  </div>

                  {/* Mini Gantt */}
                  <MiniGantt cronograma={cronograma} />

                  {/* View Details */}
                  <div className="flex items-center justify-end mt-3 text-sm text-emerald-600 font-medium">
                    Ver detalhes
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
            disabled={pagination.page === 1}
          >
            Anterior
          </Button>
          <span className="text-sm text-slate-500">
            Página {pagination.page} de {pagination.totalPages}
          </span>
          <Button
            variant="outline"
            onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
            disabled={pagination.page === pagination.totalPages}
          >
            Próxima
          </Button>
        </div>
      )}
    </div>
  )
}
