'use client'

import { useEffect, useState, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  Calendar,
  ArrowLeft,
  Plus,
  Edit,
  Trash2,
  CheckCircle,
  Clock,
  AlertTriangle,
  PlayCircle,
  PauseCircle,
  Save,
  X,
  BarChart3,
  Users,
  Building2,
  MapPin,
  Settings,
  ChevronUp,
  ChevronDown
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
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
} from '@/components/ui/dialog'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

interface Atividade {
  id: string
  nome: string
  descricao: string | null
  dataInicioPrevista: string
  dataFimPrevista: string | null
  dataInicioReal: string | null
  dataFimReal: string | null
  percentualConcluido: number
  status: string
  ordem: number
  createdAt: string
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
    local: string | null
    dataInicioPrevista: string | null
    dataFimPrevista: string | null
    empresa?: {
      nome: string
    }
  }
  atividades?: Atividade[]
  estatisticas?: {
    totalAtividades: number
    concluidas: number
    emAndamento: number
    atrasadas: number
    pendentes: number
    percentualGeral: number
  }
}

const statusConfig: Record<string, { label: string; color: string; bgColor: string; borderColor: string }> = {
  'pendente': { label: 'Pendente', color: 'text-slate-600', bgColor: 'bg-slate-100', borderColor: 'border-slate-300' },
  'em_andamento': { label: 'Em Andamento', color: 'text-blue-600', bgColor: 'bg-blue-100', borderColor: 'border-blue-300' },
  'concluido': { label: 'Concluído', color: 'text-emerald-600', bgColor: 'bg-emerald-100', borderColor: 'border-emerald-300' },
  'atrasado': { label: 'Atrasado', color: 'text-red-600', bgColor: 'bg-red-100', borderColor: 'border-red-300' }
}

const cronogramaStatusConfig: Record<string, { label: string; color: string }> = {
  'ativo': { label: 'Ativo', color: 'bg-emerald-100 text-emerald-700' },
  'concluido': { label: 'Concluído', color: 'bg-blue-100 text-blue-700' },
  'pausado': { label: 'Pausado', color: 'bg-amber-100 text-amber-700' }
}

export default function CronogramaDetailPage() {
  const params = useParams()
  const router = useRouter()
  const cronogramaId = params.id as string

  const [cronograma, setCronograma] = useState<Cronograma | null>(null)
  const [loading, setLoading] = useState(true)
  const [atividadeDialog, setAtividadeDialog] = useState(false)
  const [editAtividade, setEditAtividade] = useState<Atividade | null>(null)
  const [deleteAtividade, setDeleteAtividade] = useState<Atividade | null>(null)
  const [saving, setSaving] = useState(false)

  const [formData, setFormData] = useState({
    nome: '',
    descricao: '',
    dataInicioPrevista: '',
    dataFimPrevista: '',
    dataInicioReal: '',
    dataFimReal: '',
    percentualConcluido: 0,
    status: 'pendente'
  })

  const fetchCronograma = useCallback(async () => {
    setLoading(true)
    try {
      const response = await fetch(`/api/cronogramas/${cronogramaId}`)
      if (response.ok) {
        const data = await response.json()
        setCronograma(data)
      } else {
        router.push('/cronogramas')
      }
    } catch (error) {
      console.error('Erro ao carregar cronograma:', error)
    } finally {
      setLoading(false)
    }
  }, [cronogramaId, router])

  useEffect(() => {
    fetchCronograma()
  }, [fetchCronograma])

  function formatDate(date: string | Date | null) {
    if (!date) return '-'
    return new Date(date).toLocaleDateString('pt-BR')
  }

  function formatDateShort(date: string | Date | null) {
    if (!date) return ''
    const d = new Date(date)
    return `${d.getDate().toString().padStart(2, '0')}/${(d.getMonth() + 1).toString().padStart(2, '0')}`
  }

  function openCreateDialog() {
    setEditAtividade(null)
    setFormData({
      nome: '',
      descricao: '',
      dataInicioPrevista: cronograma?.dataInicio ? cronograma.dataInicio.split('T')[0] : '',
      dataFimPrevista: '',
      dataInicioReal: '',
      dataFimReal: '',
      percentualConcluido: 0,
      status: 'pendente'
    })
    setAtividadeDialog(true)
  }

  function openEditDialog(atividade: Atividade) {
    setEditAtividade(atividade)
    setFormData({
      nome: atividade.nome,
      descricao: atividade.descricao || '',
      dataInicioPrevista: atividade.dataInicioPrevista.split('T')[0],
      dataFimPrevista: atividade.dataFimPrevista ? atividade.dataFimPrevista.split('T')[0] : '',
      dataInicioReal: atividade.dataInicioReal ? atividade.dataInicioReal.split('T')[0] : '',
      dataFimReal: atividade.dataFimReal ? atividade.dataFimReal.split('T')[0] : '',
      percentualConcluido: atividade.percentualConcluido,
      status: atividade.status
    })
    setAtividadeDialog(true)
  }

  async function handleSaveAtividade() {
    if (!formData.nome || !formData.dataInicioPrevista) return

    setSaving(true)
    try {
      if (editAtividade) {
        // Update existing
        const response = await fetch(`/api/atividades/${editAtividade.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            nome: formData.nome,
            descricao: formData.descricao || null,
            dataInicioPrevista: formData.dataInicioPrevista,
            dataFimPrevista: formData.dataFimPrevista || null,
            dataInicioReal: formData.dataInicioReal || null,
            dataFimReal: formData.dataFimReal || null,
            percentualConcluido: formData.percentualConcluido,
            status: formData.status
          })
        })

        if (response.ok) {
          fetchCronograma()
          setAtividadeDialog(false)
        }
      } else {
        // Create new
        const response = await fetch(`/api/cronogramas/${cronogramaId}/atividades`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            nome: formData.nome,
            descricao: formData.descricao || null,
            dataInicioPrevista: formData.dataInicioPrevista,
            dataFimPrevista: formData.dataFimPrevista || null,
            dataInicioReal: formData.dataInicioReal || null,
            dataFimReal: formData.dataFimReal || null,
            percentualConcluido: formData.percentualConcluido,
            status: formData.status
          })
        })

        if (response.ok) {
          fetchCronograma()
          setAtividadeDialog(false)
        }
      }
    } catch (error) {
      console.error('Erro ao salvar atividade:', error)
    } finally {
      setSaving(false)
    }
  }

  async function handleDeleteAtividade() {
    if (!deleteAtividade) return

    setSaving(true)
    try {
      const response = await fetch(`/api/atividades/${deleteAtividade.id}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        fetchCronograma()
        setDeleteAtividade(null)
      }
    } catch (error) {
      console.error('Erro ao excluir atividade:', error)
    } finally {
      setSaving(false)
    }
  }

  // Gantt Chart Component
  function GanttChart({ atividades }: { atividades: Atividade[] }) {
    if (atividades.length === 0) return null

    // Calculate timeline range
    const allDates = atividades.flatMap(a => [
      new Date(a.dataInicioPrevista),
      a.dataFimPrevista ? new Date(a.dataFimPrevista) : new Date(a.dataInicioPrevista)
    ])

    const minDate = new Date(Math.min(...allDates.map(d => d.getTime())))
    const maxDate = new Date(Math.max(...allDates.map(d => d.getTime())))

    // Add padding
    minDate.setDate(minDate.getDate() - 2)
    maxDate.setDate(maxDate.getDate() + 2)

    const totalDays = Math.ceil((maxDate.getTime() - minDate.getTime()) / (1000 * 60 * 60 * 24))
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    // Generate month headers
    const months: { label: string; start: number; width: number }[] = []
    let currentMonth = new Date(minDate)
    currentMonth.setDate(1)

    while (currentMonth <= maxDate) {
      const monthStart = new Date(currentMonth)
      const monthEnd = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0)

      const startOffset = Math.max(0, Math.ceil((monthStart.getTime() - minDate.getTime()) / (1000 * 60 * 60 * 24)))
      const endOffset = Math.min(totalDays, Math.ceil((monthEnd.getTime() - minDate.getTime()) / (1000 * 60 * 60 * 24)))

      months.push({
        label: monthStart.toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' }),
        start: (startOffset / totalDays) * 100,
        width: ((endOffset - startOffset) / totalDays) * 100
      })

      currentMonth.setMonth(currentMonth.getMonth() + 1)
    }

    function getActivityPosition(atividade: Atividade) {
      const start = new Date(atividade.dataInicioPrevista)
      const end = atividade.dataFimPrevista ? new Date(atividade.dataFimPrevista) : new Date(atividade.dataInicioPrevista)

      const startOffset = Math.ceil((start.getTime() - minDate.getTime()) / (1000 * 60 * 60 * 24))
      const duration = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1)

      return {
        left: (startOffset / totalDays) * 100,
        width: (duration / totalDays) * 100
      }
    }

    const todayPosition = ((today.getTime() - minDate.getTime()) / (1000 * 60 * 60 * 24) / totalDays) * 100

    return (
      <div className="border rounded-lg overflow-hidden">
        {/* Month Headers */}
        <div className="bg-slate-50 border-b flex h-8 relative">
          {months.map((month, i) => (
            <div
              key={i}
              className="absolute top-0 bottom-0 flex items-center justify-center text-xs font-medium text-slate-600 border-r"
              style={{
                left: `${month.start}%`,
                width: `${month.width}%`
              }}
            >
              {month.label}
            </div>
          ))}
        </div>

        {/* Gantt Rows */}
        <div className="relative">
          {/* Grid Lines */}
          <div className="absolute inset-0 flex">
            {months.map((_, i) => (
              <div
                key={i}
                className="h-full border-r border-slate-100"
                style={{ width: `${100 / months.length}%` }}
              />
            ))}
          </div>

          {/* Today Marker */}
          {todayPosition >= 0 && todayPosition <= 100 && (
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-red-400 z-10"
              style={{ left: `${todayPosition}%` }}
            />
          )}

          {/* Activities */}
          <div className="relative divide-y divide-slate-100">
            {atividades.map((atividade) => {
              const position = getActivityPosition(atividade)
              const statusStyle = statusConfig[atividade.status] || statusConfig['pendente']

              return (
                <div
                  key={atividade.id}
                  className="flex items-center hover:bg-slate-50 group"
                >
                  {/* Activity Info */}
                  <div className="w-64 min-w-64 p-3 border-r bg-white z-10">
                    <div className="flex items-center justify-between">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm text-slate-900 truncate">{atividade.nome}</p>
                        <p className="text-xs text-slate-500">
                          {formatDateShort(atividade.dataInicioPrevista)}
                          {atividade.dataFimPrevista && ` - ${formatDateShort(atividade.dataFimPrevista)}`}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => openEditDialog(atividade)}
                        >
                          <Edit className="h-3 w-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 text-red-500 hover:text-red-600"
                          onClick={() => setDeleteAtividade(atividade)}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </div>

                  {/* Gantt Bar Area */}
                  <div className="flex-1 h-12 relative px-2">
                    {/* Gantt Bar */}
                    <div
                      className={cn(
                        "absolute top-2 bottom-2 rounded-md border transition-all",
                        statusStyle.bgColor,
                        statusStyle.borderColor,
                        "flex items-center px-2"
                      )}
                      style={{
                        left: `${position.left}%`,
                        width: `${Math.max(position.width, 3)}%`
                      }}
                    >
                      {position.width > 5 && (
                        <span className="text-xs font-medium truncate" style={{ color: statusStyle.color.replace('text-', '') }}>
                          {atividade.percentualConcluido}%
                        </span>
                      )}
                    </div>

                    {/* Progress Overlay */}
                    {atividade.percentualConcluido > 0 && (
                      <div
                        className={cn(
                          "absolute top-2 bottom-2 rounded-l-md opacity-60",
                          atividade.percentualConcluido >= 100 ? "bg-emerald-500" : "bg-blue-500"
                        )}
                        style={{
                          left: `${position.left}%`,
                          width: `${(position.width * atividade.percentualConcluido) / 100}%`,
                          maxWidth: `${position.left + position.width}%`
                        }}
                      />
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Legend */}
        <div className="bg-slate-50 border-t p-3 flex flex-wrap gap-4 text-xs">
          {Object.entries(statusConfig).map(([key, value]) => (
            <div key={key} className="flex items-center gap-1.5">
              <div className={cn("w-3 h-3 rounded border", value.bgColor, value.borderColor)} />
              <span className="text-slate-600">{value.label}</span>
            </div>
          ))}
          <div className="flex items-center gap-1.5 ml-4">
            <div className="w-0.5 h-3 bg-red-400" />
            <span className="text-slate-600">Hoje</span>
          </div>
        </div>
      </div>
    )
  }

  // Progress Overview
  function ProgressOverview() {
    if (!cronograma?.estatisticas) return null

    const stats = cronograma.estatisticas

    return (
      <div className="grid gap-4 md:grid-cols-5">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-3xl font-bold text-slate-900">{stats.totalAtividades}</p>
              <p className="text-sm text-slate-500">Total</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-3xl font-bold text-slate-600">{stats.pendentes}</p>
              <p className="text-sm text-slate-500">Pendentes</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-3xl font-bold text-blue-600">{stats.emAndamento}</p>
              <p className="text-sm text-slate-500">Em Andamento</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-3xl font-bold text-emerald-600">{stats.concluidas}</p>
              <p className="text-sm text-slate-500">Concluídas</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-3xl font-bold text-red-600">{stats.atrasadas}</p>
              <p className="text-sm text-slate-500">Atrasadas</p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Loading State
  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-10 w-10" />
          <div className="flex-1">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-4 w-48 mt-2" />
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-5">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        <Skeleton className="h-96" />
      </div>
    )
  }

  if (!cronograma) return null

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.push('/cronogramas')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-slate-900">{cronograma.nome}</h1>
              <Badge className={cronogramaStatusConfig[cronograma.status]?.color || 'bg-slate-100'}>
                {cronogramaStatusConfig[cronograma.status]?.label || cronograma.status}
              </Badge>
            </div>
            <p className="text-slate-500 flex items-center gap-2 mt-1">
              <Building2 className="h-4 w-4" />
              {cronograma.orcamento?.obraNome}
              {cronograma.orcamento?.cliente && ` - ${cronograma.orcamento.cliente}`}
            </p>
          </div>
        </div>
        <Button onClick={openCreateDialog} className="bg-emerald-600 hover:bg-emerald-700">
          <Plus className="h-4 w-4 mr-2" />
          Nova Atividade
        </Button>
      </div>

      {/* Info Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-blue-100">
                <Calendar className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Período</p>
                <p className="font-medium">
                  {formatDate(cronograma.dataInicio)} - {formatDate(cronograma.dataFim)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-emerald-100">
                <BarChart3 className="h-6 w-6 text-emerald-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Progresso Geral</p>
                <p className="font-medium">{cronograma.estatisticas?.percentualGeral || 0}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-purple-100">
                <Users className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Empresa</p>
                <p className="font-medium truncate">{cronograma.orcamento?.empresa?.nome || 'N/A'}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Progress Overview */}
      <ProgressOverview />

      {/* Overall Progress Bar */}
      <Card>
        <CardContent className="pt-6">
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="font-medium text-slate-700">Progresso Total</span>
              <span className="text-slate-500">{cronograma.estatisticas?.percentualGeral || 0}%</span>
            </div>
            <Progress value={cronograma.estatisticas?.percentualGeral || 0} className="h-3" />
          </div>
        </CardContent>
      </Card>

      {/* Gantt Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Cronograma Visual (Gantt)
          </CardTitle>
          <CardDescription>
            Visualização temporal das atividades do cronograma
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {cronograma.atividades && cronograma.atividades.length > 0 ? (
            <div className="overflow-x-auto">
              <GanttChart atividades={cronograma.atividades} />
            </div>
          ) : (
            <div className="p-12 text-center">
              <Calendar className="h-16 w-16 mx-auto mb-4 text-slate-300" />
              <h3 className="text-lg font-semibold text-slate-900 mb-2">
                Nenhuma atividade cadastrada
              </h3>
              <p className="text-slate-500 mb-4">
                Adicione atividades ao cronograma para visualizar o gráfico de Gantt.
              </p>
              <Button onClick={openCreateDialog} className="bg-emerald-600 hover:bg-emerald-700">
                <Plus className="h-4 w-4 mr-2" />
                Adicionar Atividade
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Activities List */}
      {cronograma.atividades && cronograma.atividades.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Lista de Atividades</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y max-h-96 overflow-y-auto">
              {cronograma.atividades.map((atividade) => {
                const statusStyle = statusConfig[atividade.status] || statusConfig['pendente']

                return (
                  <div
                    key={atividade.id}
                    className="p-4 flex items-center gap-4 hover:bg-slate-50 group"
                  >
                    {/* Order Number */}
                    <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-sm font-medium text-slate-600">
                      {atividade.ordem}
                    </div>

                    {/* Activity Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-slate-900 truncate">{atividade.nome}</p>
                        <Badge variant="outline" className={cn("text-xs", statusStyle.color, statusStyle.bgColor)}>
                          {statusStyle.label}
                        </Badge>
                      </div>
                      {atividade.descricao && (
                        <p className="text-sm text-slate-500 truncate">{atividade.descricao}</p>
                      )}
                      <div className="flex items-center gap-4 mt-1 text-xs text-slate-500">
                        <span>
                          <Clock className="h-3 w-3 inline mr-1" />
                          {formatDate(atividade.dataInicioPrevista)}
                          {atividade.dataFimPrevista && ` - ${formatDate(atividade.dataFimPrevista)}`}
                        </span>
                      </div>
                    </div>

                    {/* Progress */}
                    <div className="w-24">
                      <div className="text-right text-sm font-medium mb-1">{atividade.percentualConcluido}%</div>
                      <Progress value={atividade.percentualConcluido} className="h-2" />
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openEditDialog(atividade)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-red-500 hover:text-red-600"
                        onClick={() => setDeleteAtividade(atividade)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Atividade Dialog */}
      <Dialog open={atividadeDialog} onOpenChange={setAtividadeDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editAtividade ? 'Editar Atividade' : 'Nova Atividade'}
            </DialogTitle>
            <DialogDescription>
              {editAtividade
                ? 'Atualize as informações da atividade.'
                : 'Preencha as informações para criar uma nova atividade.'}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="nome">Nome *</Label>
              <Input
                id="nome"
                placeholder="Ex: Fundação"
                value={formData.nome}
                onChange={(e) => setFormData(prev => ({ ...prev, nome: e.target.value }))}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="descricao">Descrição</Label>
              <Textarea
                id="descricao"
                placeholder="Descrição detalhada da atividade..."
                value={formData.descricao}
                onChange={(e) => setFormData(prev => ({ ...prev, descricao: e.target.value }))}
                rows={2}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="dataInicioPrevista">Início Previsto *</Label>
                <Input
                  id="dataInicioPrevista"
                  type="date"
                  value={formData.dataInicioPrevista}
                  onChange={(e) => setFormData(prev => ({ ...prev, dataInicioPrevista: e.target.value }))}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="dataFimPrevista">Fim Previsto</Label>
                <Input
                  id="dataFimPrevista"
                  type="date"
                  value={formData.dataFimPrevista}
                  onChange={(e) => setFormData(prev => ({ ...prev, dataFimPrevista: e.target.value }))}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="dataInicioReal">Início Real</Label>
                <Input
                  id="dataInicioReal"
                  type="date"
                  value={formData.dataInicioReal}
                  onChange={(e) => setFormData(prev => ({ ...prev, dataInicioReal: e.target.value }))}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="dataFimReal">Fim Real</Label>
                <Input
                  id="dataFimReal"
                  type="date"
                  value={formData.dataFimReal}
                  onChange={(e) => setFormData(prev => ({ ...prev, dataFimReal: e.target.value }))}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="percentualConcluido">Progresso (%)</Label>
                <Input
                  id="percentualConcluido"
                  type="number"
                  min="0"
                  max="100"
                  value={formData.percentualConcluido}
                  onChange={(e) => setFormData(prev => ({ ...prev, percentualConcluido: parseInt(e.target.value) || 0 }))}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="status">Status</Label>
                <Select
                  value={formData.status}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, status: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pendente">Pendente</SelectItem>
                    <SelectItem value="em_andamento">Em Andamento</SelectItem>
                    <SelectItem value="concluido">Concluído</SelectItem>
                    <SelectItem value="atrasado">Atrasado</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setAtividadeDialog(false)}>
              Cancelar
            </Button>
            <Button
              className="bg-emerald-600 hover:bg-emerald-700"
              onClick={handleSaveAtividade}
              disabled={saving || !formData.nome || !formData.dataInicioPrevista}
            >
              {saving ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                  Salvando...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  {editAtividade ? 'Atualizar' : 'Criar'}
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteAtividade} onOpenChange={() => setDeleteAtividade(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir Atividade</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir a atividade &quot;{deleteAtividade?.nome}&quot;?
              Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteAtividade}
              className="bg-red-600 hover:bg-red-700"
              disabled={saving}
            >
              {saving ? 'Excluindo...' : 'Excluir'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
