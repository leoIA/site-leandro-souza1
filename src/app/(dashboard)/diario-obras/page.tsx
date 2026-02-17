'use client'

import { useEffect, useState, useMemo } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  FileText,
  Plus,
  Search,
  Sun,
  Cloud,
  CloudRain,
  Users,
  Calendar,
  Camera,
  Eye,
  Edit,
  Trash2,
  MoreHorizontal,
  Grid,
  List,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  User,
  Briefcase
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Calendar as CalendarComponent } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'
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
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Skeleton } from '@/components/ui/skeleton'
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isToday, addMonths, subMonths } from 'date-fns'
import { ptBR } from 'date-fns/locale'

interface DiarioObra {
  id: string
  data: string
  turno: string
  clima: string
  ocorrencias: string | null
  observacoes: string | null
  createdAt: string
  obra: {
    id: string
    obraNome: string
    cliente: string | null
    empresa: { nome: string }
  }
  responsavel: {
    id: string
    nome: string
    cargo: string | null
  } | null
  totaisMaoObra: {
    totalFuncionarios: number
    totalHoras: number
    quantidadeRegistros: number
  }
  _count?: {
    maoObra: number
  }
}

interface Orcamento {
  id: string
  obraNome: string
  cliente: string | null
}

interface Stats {
  registrosHoje: number
  registrosMes: number
  obrasAtivas: number
  totalFotos: number
}

const climaIcons: Record<string, typeof Sun> = {
  'bom': Sun,
  'nublado': Cloud,
  'chuvoso': CloudRain,
  'tempestuoso': CloudRain
}

const climaColors: Record<string, string> = {
  'bom': 'text-amber-500 bg-amber-50',
  'nublado': 'text-slate-500 bg-slate-100',
  'chuvoso': 'text-blue-500 bg-blue-50',
  'tempestuoso': 'text-purple-500 bg-purple-50'
}

const turnoLabels: Record<string, string> = {
  'manha': 'Manhã',
  'tarde': 'Tarde',
  'noite': 'Noite',
  'integral': 'Integral'
}

const climaLabels: Record<string, string> = {
  'bom': 'Bom',
  'nublado': 'Nublado',
  'chuvoso': 'Chuvoso',
  'tempestuoso': 'Tempestuoso'
}

export default function DiarioObrasPage() {
  const router = useRouter()
  const [diarios, setDiarios] = useState<DiarioObra[]>([])
  const [obras, setObras] = useState<Orcamento[]>([])
  const [loading, setLoading] = useState(true)
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list')
  const [search, setSearch] = useState('')
  const [obraFilter, setObraFilter] = useState<string>('')
  const [climaFilter, setClimaFilter] = useState<string>('')
  const [dateFrom, setDateFrom] = useState<Date | undefined>()
  const [dateTo, setDateTo] = useState<Date | undefined>()
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [stats, setStats] = useState<Stats>({
    registrosHoje: 0,
    registrosMes: 0,
    obrasAtivas: 0,
    totalFotos: 0
  })
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0
  })

  async function fetchDiarios() {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      params.set('page', pagination.page.toString())
      params.set('limit', '100') // Get more for calendar view
      if (obraFilter) params.set('obraId', obraFilter)
      if (climaFilter) params.set('clima', climaFilter)
      if (dateFrom) params.set('dataInicio', dateFrom.toISOString())
      if (dateTo) params.set('dataFim', dateTo.toISOString())

      const response = await fetch(`/api/diario-obras?${params}`)
      if (response.ok) {
        const data = await response.json()
        setDiarios(data.data)
        setPagination(prev => ({
          ...prev,
          total: data.pagination.total,
          totalPages: data.pagination.totalPages
        }))

        // Calculate stats
        const today = new Date()
        const todayStr = today.toDateString()
        const startOfMonthDate = startOfMonth(today)
        const endOfMonthDate = endOfMonth(today)

        const registrosHoje = data.data.filter((d: DiarioObra) =>
          new Date(d.data).toDateString() === todayStr
        ).length

        const registrosMes = data.data.filter((d: DiarioObra) => {
          const date = new Date(d.data)
          return date >= startOfMonthDate && date <= endOfMonthDate
        }).length

        const obrasUnicas = new Set(data.data.map((d: DiarioObra) => d.obra.id)).size

        setStats({
          registrosHoje,
          registrosMes,
          obrasAtivas: obrasUnicas,
          totalFotos: 0 // Would need backend support
        })
      }
    } catch (error) {
      console.error('Erro ao carregar diários:', error)
    } finally {
      setLoading(false)
    }
  }

  async function fetchObras() {
    try {
      const response = await fetch('/api/orcamentos?limit=100')
      if (response.ok) {
        const data = await response.json()
        setObras(data.data)
      }
    } catch (error) {
      console.error('Erro ao carregar obras:', error)
    }
  }

  useEffect(() => {
    fetchObras()
  }, [])

  useEffect(() => {
    fetchDiarios()
  }, [obraFilter, climaFilter, dateFrom, dateTo])

  useEffect(() => {
    const timer = setTimeout(() => {
      if (search !== undefined) {
        fetchDiarios()
      }
    }, 500)
    return () => clearTimeout(timer)
  }, [search])

  async function handleDelete() {
    if (!deleteId) return

    try {
      const response = await fetch(`/api/diario-obras/${deleteId}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        setDiarios(diarios.filter(d => d.id !== deleteId))
        setDeleteId(null)
      }
    } catch (error) {
      console.error('Erro ao excluir diário:', error)
    }
  }

  function formatDate(date: string) {
    return new Date(date).toLocaleDateString('pt-BR', {
      weekday: 'long',
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    })
  }

  function formatShortDate(date: string) {
    return new Date(date).toLocaleDateString('pt-BR')
  }

  // Filter diarios by search
  const filteredDiarios = useMemo(() => {
    if (!search) return diarios
    const searchLower = search.toLowerCase()
    return diarios.filter(d =>
      d.obra.obraNome.toLowerCase().includes(searchLower) ||
      d.ocorrencias?.toLowerCase().includes(searchLower) ||
      d.obra.cliente?.toLowerCase().includes(searchLower)
    )
  }, [diarios, search])

  // Calendar days
  const calendarDays = useMemo(() => {
    const start = startOfMonth(currentMonth)
    const end = endOfMonth(currentMonth)
    return eachDayOfInterval({ start, end })
  }, [currentMonth])

  // Get diarios for a specific day
  function getDiariosForDay(day: Date) {
    return diarios.filter(d => isSameDay(new Date(d.data), day))
  }

  // Calendar view component
  const CalendarView = () => (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Calendário de Registros</CardTitle>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-sm font-medium min-w-[150px] text-center">
              {format(currentMonth, 'MMMM yyyy', { locale: ptBR })}
            </span>
            <Button
              variant="outline"
              size="icon"
              onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-7 gap-1">
          {/* Week headers */}
          {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map(day => (
            <div key={day} className="p-2 text-center text-sm font-medium text-slate-500">
              {day}
            </div>
          ))}
          {/* Empty cells for days before start of month */}
          {[...Array(calendarDays[0].getDay())].map((_, i) => (
            <div key={`empty-${i}`} className="p-2 h-24" />
          ))}
          {/* Calendar days */}
          {calendarDays.map(day => {
            const dayDiarios = getDiariosForDay(day)
            return (
              <div
                key={day.toISOString()}
                className={`p-2 h-24 border rounded-lg transition-colors ${
                  isToday(day) ? 'bg-emerald-50 border-emerald-200' : 'bg-white border-slate-200'
                } hover:border-slate-300`}
              >
                <div className={`text-sm font-medium mb-1 ${isToday(day) ? 'text-emerald-600' : ''}`}>
                  {format(day, 'd')}
                </div>
                <div className="space-y-1 max-h-16 overflow-y-auto">
                  {dayDiarios.slice(0, 2).map(d => {
                    const ClimaIcon = climaIcons[d.clima] || Sun
                    return (
                      <Link
                        key={d.id}
                        href={`/diario-obras/${d.id}`}
                        className="block text-xs p-1 rounded bg-slate-100 hover:bg-slate-200 truncate"
                      >
                        <div className="flex items-center gap-1">
                          <ClimaIcon className="h-3 w-3" />
                          <span className="truncate">{d.obra.obraNome}</span>
                        </div>
                      </Link>
                    )
                  })}
                  {dayDiarios.length > 2 && (
                    <span className="text-xs text-slate-500 pl-1">
                      +{dayDiarios.length - 2} mais
                    </span>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )

  // List view component
  const ListView = () => (
    <Card>
      <CardContent className="p-0">
        {loading ? (
          <div className="p-6 space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center gap-4">
                <Skeleton className="h-12 w-12 rounded-lg" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredDiarios.length === 0 ? (
          <div className="p-12 text-center">
            <FileText className="h-16 w-16 mx-auto mb-4 text-slate-300" />
            <h3 className="text-xl font-semibold text-slate-900 mb-2">
              Nenhum registro encontrado
            </h3>
            <p className="text-slate-500 mb-6 max-w-md mx-auto">
              {search || obraFilter || climaFilter || dateFrom || dateTo
                ? 'Tente ajustar os filtros de busca'
                : 'O diário de obras permite registrar diariamente as atividades, mão de obra, equipamentos e ocorrências do canteiro.'}
            </p>
            {!search && !obraFilter && !climaFilter && !dateFrom && !dateTo && (
              <Link href="/diario-obras/novo">
                <Button className="bg-emerald-600 hover:bg-emerald-700">
                  <Plus className="h-4 w-4 mr-2" />
                  Criar Primeiro Registro
                </Button>
              </Link>
            )}
          </div>
        ) : (
          <div className="divide-y">
            {filteredDiarios.map((diario) => {
              const ClimaIcon = climaIcons[diario.clima] || Sun
              return (
                <div key={diario.id} className="p-4 hover:bg-slate-50 group">
                  <div className="flex items-start gap-4">
                    {/* Date & Weather */}
                    <div className={`flex-shrink-0 p-3 rounded-lg ${climaColors[diario.clima] || 'bg-slate-100'}`}>
                      <ClimaIcon className="h-6 w-6" />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <Link
                            href={`/diario-obras/${diario.id}`}
                            className="font-medium text-slate-900 hover:text-emerald-600"
                          >
                            {diario.obra.obraNome}
                          </Link>
                          <p className="text-sm text-slate-500 mt-1">
                            {formatDate(diario.data)}
                          </p>
                        </div>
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
                            <DropdownMenuItem asChild>
                              <Link href={`/diario-obras/${diario.id}`}>
                                <Eye className="h-4 w-4 mr-2" />
                                Visualizar
                              </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem asChild>
                              <Link href={`/diario-obras/${diario.id}/editar`}>
                                <Edit className="h-4 w-4 mr-2" />
                                Editar
                              </Link>
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              className="text-red-600"
                              onClick={() => setDeleteId(diario.id)}
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              Excluir
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>

                      {/* Tags */}
                      <div className="flex flex-wrap items-center gap-2 mt-3">
                        <Badge variant="outline" className="text-xs">
                          <Clock className="h-3 w-3 mr-1" />
                          {turnoLabels[diario.turno] || diario.turno}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          {climaLabels[diario.clima] || diario.clima}
                        </Badge>
                        {diario.obra.cliente && (
                          <Badge variant="secondary" className="text-xs">
                            <User className="h-3 w-3 mr-1" />
                            {diario.obra.cliente}
                          </Badge>
                        )}
                      </div>

                      {/* Stats */}
                      <div className="flex items-center gap-4 mt-3 text-sm text-slate-500">
                        <span className="flex items-center gap-1">
                          <Users className="h-4 w-4" />
                          {diario.totaisMaoObra?.totalFuncionarios || 0} funcionários
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          {diario.totaisMaoObra?.totalHoras || 0}h trabalhadas
                        </span>
                        {diario.responsavel && (
                          <span className="flex items-center gap-1">
                            <Briefcase className="h-4 w-4" />
                            {diario.responsavel.nome}
                          </span>
                        )}
                      </div>

                      {/* Ocorrencias preview */}
                      {diario.ocorrencias && (
                        <p className="mt-3 text-sm text-slate-600 line-clamp-2">
                          {diario.ocorrencias}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Diário de Obras</h1>
          <p className="text-slate-500">Registro diário de atividades e ocorrências</p>
        </div>
        <Link href="/diario-obras/novo">
          <Button className="bg-emerald-600 hover:bg-emerald-700">
            <Plus className="h-4 w-4 mr-2" />
            Novo Registro
          </Button>
        </Link>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-emerald-100">
                <Calendar className="h-6 w-6 text-emerald-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Registros Hoje</p>
                <p className="text-2xl font-bold">{stats.registrosHoje}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-blue-100">
                <FileText className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Este Mês</p>
                <p className="text-2xl font-bold">{stats.registrosMes}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-amber-100">
                <Users className="h-6 w-6 text-amber-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Obras Ativas</p>
                <p className="text-2xl font-bold">{stats.obrasAtivas}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-purple-100">
                <Camera className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Total de Registros</p>
                <p className="text-2xl font-bold">{pagination.total}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Buscar por obra, cliente ou ocorrência..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={obraFilter} onValueChange={setObraFilter}>
              <SelectTrigger className="w-full lg:w-64">
                <SelectValue placeholder="Todas as obras" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Todas as obras</SelectItem>
                {obras.map(obra => (
                  <SelectItem key={obra.id} value={obra.id}>
                    {obra.obraNome}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={climaFilter} onValueChange={setClimaFilter}>
              <SelectTrigger className="w-full lg:w-40">
                <SelectValue placeholder="Clima" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Todos</SelectItem>
                <SelectItem value="bom">Bom</SelectItem>
                <SelectItem value="nublado">Nublado</SelectItem>
                <SelectItem value="chuvoso">Chuvoso</SelectItem>
                <SelectItem value="tempestuoso">Tempestuoso</SelectItem>
              </SelectContent>
            </Select>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="w-full lg:w-48 justify-start">
                  <Calendar className="mr-2 h-4 w-4" />
                  {dateFrom ? format(dateFrom, 'dd/MM/yyyy', { locale: ptBR }) : 'Data Início'}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <CalendarComponent
                  mode="single"
                  selected={dateFrom}
                  onSelect={setDateFrom}
                  locale={ptBR}
                />
              </PopoverContent>
            </Popover>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="w-full lg:w-48 justify-start">
                  <Calendar className="mr-2 h-4 w-4" />
                  {dateTo ? format(dateTo, 'dd/MM/yyyy', { locale: ptBR }) : 'Data Fim'}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <CalendarComponent
                  mode="single"
                  selected={dateTo}
                  onSelect={setDateTo}
                  locale={ptBR}
                />
              </PopoverContent>
            </Popover>
            {(obraFilter || climaFilter || dateFrom || dateTo) && (
              <Button
                variant="ghost"
                onClick={() => {
                  setObraFilter('')
                  setClimaFilter('')
                  setDateFrom(undefined)
                  setDateTo(undefined)
                }}
              >
                Limpar
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* View Toggle */}
      <div className="flex items-center justify-between">
        <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as 'list' | 'calendar')}>
          <TabsList>
            <TabsTrigger value="list" className="flex items-center gap-2">
              <List className="h-4 w-4" />
              Lista
            </TabsTrigger>
            <TabsTrigger value="calendar" className="flex items-center gap-2">
              <Grid className="h-4 w-4" />
              Calendário
            </TabsTrigger>
          </TabsList>
        </Tabs>
        <p className="text-sm text-slate-500">
          {pagination.total} registro{pagination.total !== 1 ? 's' : ''} encontrado{pagination.total !== 1 ? 's' : ''}
        </p>
      </div>

      {/* Content */}
      {viewMode === 'calendar' ? <CalendarView /> : <ListView />}

      {/* Info Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-l-4 border-l-blue-500">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Mão de Obra</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-slate-600">
              Registre a quantidade de funcionários por função,
              horas trabalhadas e produtividade.
            </p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-amber-500">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Equipamentos</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-slate-600">
              Controle os equipamentos utilizados,
              horas de operação e manutenções realizadas.
            </p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-purple-500">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Ocorrências</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-slate-600">
              Documente incidentes, atrasos, intercorrências
              e outras situações relevantes.
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Delete Dialog */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir registro do diário?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. O registro será permanentemente excluído
              junto com todos os dados de mão de obra associados.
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
