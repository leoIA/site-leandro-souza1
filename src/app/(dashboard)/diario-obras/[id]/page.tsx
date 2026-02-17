'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeft,
  Save,
  Plus,
  Trash2,
  Calendar,
  Sun,
  Cloud,
  CloudRain,
  CloudLightning,
  Users,
  Wrench,
  Camera,
  FileText,
  Loader2,
  Edit,
  Eye,
  MapPin,
  User,
  Building2,
  Clock,
  Briefcase
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Calendar as CalendarComponent } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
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
import { format } from 'date-fns'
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
    local: string | null
    empresa: { nome: string }
  }
  responsavel: {
    id: string
    nome: string
    cargo: string | null
    email: string | null
  } | null
  maoObra: MaoObraItem[]
  totaisMaoObra?: {
    totalFuncionarios: number
    totalHoras: number
    funcoes: number
  }
}

interface MaoObraItem {
  id: string
  funcao: string
  quantidade: number
  horasTrabalhadas: number
  observacoes: string | null
}

interface EquipamentoItem {
  id: string
  nome: string
  quantidade: number
  horasTrabalhadas: number
  observacoes: string
}

interface FotoItem {
  id: string
  url: string
  descricao: string
}

const turnoOptions = [
  { value: 'manha', label: 'Manhã', icon: Sun, description: '06:00 - 12:00' },
  { value: 'tarde', label: 'Tarde', icon: Sun, description: '12:00 - 18:00' },
  { value: 'noite', label: 'Noite', icon: Cloud, description: '18:00 - 00:00' },
  { value: 'integral', label: 'Integral', icon: Calendar, description: 'Horário completo' }
]

const climaOptions = [
  { value: 'bom', label: 'Bom', icon: Sun, color: 'text-amber-500' },
  { value: 'nublado', label: 'Nublado', icon: Cloud, color: 'text-slate-500' },
  { value: 'chuvoso', label: 'Chuvoso', icon: CloudRain, color: 'text-blue-500' },
  { value: 'tempestuoso', label: 'Tempestuoso', icon: CloudLightning, color: 'text-purple-500' }
]

const funcoesComuns = [
  'Pedreiro',
  'Servente',
  'Eletricista',
  'Encanador',
  'Carpinteiro',
  'Pintor',
  'Azulejista',
  'Mestre de Obras',
  'Engenheiro',
  'Técnico de Segurança',
  'Operador de Máquina',
  'Ajudante Geral'
]

const equipamentosComuns = [
  'Betoneira',
  'Compactador de Solo',
  'Guincho',
  'Gerador',
  'Serra Circular',
  'Plainadeira',
  'Martelo Perfurador',
  'Compressor de Ar',
  'Elevador de carga',
  'Grua',
  'Caminhão',
  'Retroescavadeira'
]

export default function DiarioObraDetailPage() {
  const router = useRouter()
  const params = useParams()
  const id = params.id as string

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [editMode, setEditMode] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)

  // Form state
  const [data, setData] = useState<Date | undefined>()
  const [turno, setTurno] = useState('')
  const [clima, setClima] = useState('')
  const [ocorrencias, setOcorrencias] = useState('')
  const [observacoes, setObservacoes] = useState('')

  // Sections
  const [maoObra, setMaoObra] = useState<MaoObraItem[]>([])
  const [equipamentos, setEquipamentos] = useState<EquipamentoItem[]>([])
  const [fotos, setFotos] = useState<FotoItem[]>([])

  // Original data for display
  const [diario, setDiario] = useState<DiarioObra | null>(null)

  useEffect(() => {
    async function fetchDiario() {
      try {
        const response = await fetch(`/api/diario-obras/${id}`)
        if (response.ok) {
          const data = await response.json()
          setDiario(data)

          // Set form values
          setData(new Date(data.data))
          setTurno(data.turno)
          setClima(data.clima)
          setOcorrencias(data.ocorrencias || '')
          setObservacoes(data.observacoes || '')
          setMaoObra(data.maoObra || [])
        } else {
          router.push('/diario-obras')
        }
      } catch (error) {
        console.error('Erro ao carregar diário:', error)
        router.push('/diario-obras')
      } finally {
        setLoading(false)
      }
    }

    if (id) {
      fetchDiario()
    }
  }, [id, router])

  // Mao de obra functions
  function addMaoObra() {
    setMaoObra([
      ...maoObra,
      {
        id: crypto.randomUUID(),
        funcao: '',
        quantidade: 1,
        horasTrabalhadas: 8,
        observacoes: ''
      }
    ])
  }

  function updateMaoObra(id: string, field: keyof MaoObraItem, value: string | number) {
    setMaoObra(maoObra.map(item =>
      item.id === id ? { ...item, [field]: value } : item
    ))
  }

  function removeMaoObra(maoObraId: string) {
    setMaoObra(maoObra.filter(item => item.id !== maoObraId))
  }

  // Equipamentos functions
  function addEquipamento() {
    setEquipamentos([
      ...equipamentos,
      {
        id: crypto.randomUUID(),
        nome: '',
        quantidade: 1,
        horasTrabalhadas: 8,
        observacoes: ''
      }
    ])
  }

  function updateEquipamento(equipId: string, field: keyof EquipamentoItem, value: string | number) {
    setEquipamentos(equipamentos.map(item =>
      item.id === equipId ? { ...item, [field]: value } : item
    ))
  }

  function removeEquipamento(equipId: string) {
    setEquipamentos(equipamentos.filter(item => item.id !== equipId))
  }

  // Fotos functions
  function addFoto() {
    setFotos([
      ...fotos,
      {
        id: crypto.randomUUID(),
        url: '',
        descricao: ''
      }
    ])
  }

  function updateFoto(fotoId: string, field: keyof FotoItem, value: string) {
    setFotos(fotos.map(item =>
      item.id === fotoId ? { ...item, [field]: value } : item
    ))
  }

  function removeFoto(fotoId: string) {
    setFotos(fotos.filter(item => item.id !== fotoId))
  }

  // Calculate totals
  const totalFuncionarios = maoObra.reduce((sum, item) => sum + item.quantidade, 0)
  const totalHoras = maoObra.reduce((sum, item) => sum + (item.quantidade * item.horasTrabalhadas), 0)

  // Submit
  async function handleSubmit() {
    if (!data) {
      alert('Informe a data')
      return
    }

    setSaving(true)
    try {
      const response = await fetch(`/api/diario-obras/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          data: data.toISOString(),
          turno,
          clima,
          ocorrencias,
          observacoes,
          maoObra: maoObra.map(item => ({
            funcao: item.funcao,
            quantidade: item.quantidade,
            horasTrabalhadas: item.horasTrabalhadas,
            observacoes: item.observacoes
          })).filter(item => item.funcao)
        })
      })

      if (response.ok) {
        const updatedData = await response.json()
        setDiario({ ...diario, ...updatedData, maoObra } as DiarioObra)
        setEditMode(false)
      } else {
        const error = await response.json()
        alert(error.error || 'Erro ao atualizar registro')
      }
    } catch (error) {
      console.error('Erro ao atualizar registro:', error)
      alert('Erro ao atualizar registro')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    try {
      const response = await fetch(`/api/diario-obras/${id}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        router.push('/diario-obras')
      }
    } catch (error) {
      console.error('Erro ao excluir registro:', error)
    }
  }

  function cancelEdit() {
    // Reset form to original values
    if (diario) {
      setData(new Date(diario.data))
      setTurno(diario.turno)
      setClima(diario.clima)
      setOcorrencias(diario.ocorrencias || '')
      setObservacoes(diario.observacoes || '')
      setMaoObra(diario.maoObra || [])
    }
    setEquipamentos([])
    setFotos([])
    setEditMode(false)
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-10 w-10" />
          <div className="space-y-2">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-32" />
          </div>
        </div>
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-48 w-full" />
          </div>
          <Skeleton className="h-96 w-full" />
        </div>
      </div>
    )
  }

  if (!diario) {
    return null
  }

  const ClimaIcon = climaOptions.find(c => c.value === diario.clima)?.icon || Sun

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/diario-obras">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              {editMode ? 'Editar Registro' : 'Detalhes do Registro'}
            </h1>
            <p className="text-slate-500">
              {format(new Date(diario.data), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {editMode ? (
            <>
              <Button variant="outline" onClick={cancelEdit}>
                Cancelar
              </Button>
              <Button
                className="bg-emerald-600 hover:bg-emerald-700"
                onClick={handleSubmit}
                disabled={saving}
              >
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Salvando...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    Salvar
                  </>
                )}
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" onClick={() => setEditMode(true)}>
                <Edit className="h-4 w-4 mr-2" />
                Editar
              </Button>
              <Button
                variant="outline"
                className="text-red-600 hover:text-red-700 hover:bg-red-50"
                onClick={() => setShowDeleteDialog(true)}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Excluir
              </Button>
            </>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Informações Básicas
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {editMode ? (
                <>
                  {/* Data e Turno */}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Data</Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button variant="outline" className="w-full justify-start">
                            <Calendar className="mr-2 h-4 w-4" />
                            {data ? format(data, "dd 'de' MMMM 'de' yyyy", { locale: ptBR }) : 'Selecionar data'}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <CalendarComponent
                            mode="single"
                            selected={data}
                            onSelect={setData}
                            locale={ptBR}
                          />
                        </PopoverContent>
                      </Popover>
                    </div>

                    <div className="space-y-2">
                      <Label>Turno</Label>
                      <Select value={turno} onValueChange={setTurno}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {turnoOptions.map(option => (
                            <SelectItem key={option.value} value={option.value}>
                              <div className="flex items-center gap-2">
                                <option.icon className="h-4 w-4" />
                                <span>{option.label}</span>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* Clima */}
                  <div className="space-y-2">
                    <Label>Condições Climáticas</Label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {climaOptions.map(option => {
                        const Icon = option.icon
                        return (
                          <button
                            key={option.value}
                            type="button"
                            onClick={() => setClima(option.value)}
                            className={`flex flex-col items-center gap-2 p-4 rounded-lg border transition-colors ${
                              clima === option.value
                                ? 'border-emerald-500 bg-emerald-50'
                                : 'border-slate-200 hover:border-slate-300'
                            }`}
                          >
                            <Icon className={`h-6 w-6 ${option.color}`} />
                            <span className="text-sm font-medium">{option.label}</span>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                </>
              ) : (
                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <p className="text-sm text-slate-500">Obra</p>
                    <p className="font-medium text-lg">{diario.obra.obraNome}</p>
                    {diario.obra.cliente && (
                      <p className="text-sm text-slate-500">{diario.obra.cliente}</p>
                    )}
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Turno</p>
                    <Badge variant="outline" className="mt-1">
                      {turnoOptions.find(t => t.value === diario.turno)?.label}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Clima</p>
                    <div className="flex items-center gap-2 mt-1">
                      <ClimaIcon className={`h-5 w-5 ${climaOptions.find(c => c.value === diario.clima)?.color}`} />
                      <Badge variant="outline">
                        {climaOptions.find(c => c.value === diario.clima)?.label}
                      </Badge>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Ocorrências */}
          <Card>
            <CardHeader>
              <CardTitle>Ocorrências</CardTitle>
              <CardDescription>
                Atividades executadas e eventos do dia
              </CardDescription>
            </CardHeader>
            <CardContent>
              {editMode ? (
                <Textarea
                  placeholder="Descreva as atividades realizadas..."
                  value={ocorrencias}
                  onChange={(e) => setOcorrencias(e.target.value)}
                  rows={6}
                  className="resize-none"
                />
              ) : (
                <div className="prose prose-sm max-w-none">
                  {diario.ocorrencias ? (
                    <p className="whitespace-pre-wrap text-slate-700">{diario.ocorrencias}</p>
                  ) : (
                    <p className="text-slate-400 italic">Nenhuma ocorrência registrada</p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Mão de Obra */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    Mão de Obra
                  </CardTitle>
                  <CardDescription>
                    Funcionários por função e horas trabalhadas
                  </CardDescription>
                </div>
                {editMode && (
                  <Button variant="outline" size="sm" onClick={addMaoObra}>
                    <Plus className="h-4 w-4 mr-2" />
                    Adicionar
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {editMode ? (
                maoObra.length === 0 ? (
                  <div className="text-center py-8 text-slate-500">
                    <Users className="h-12 w-12 mx-auto mb-3 text-slate-300" />
                    <p>Nenhum registro de mão de obra</p>
                    <p className="text-sm">Clique em "Adicionar" para registrar funcionários</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {maoObra.map((item, index) => (
                      <div key={item.id} className="p-4 rounded-lg border bg-slate-50">
                        <div className="flex items-start justify-between gap-4 mb-4">
                          <span className="text-sm font-medium text-slate-500">
                            Registro {index + 1}
                          </span>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-50"
                            onClick={() => removeMaoObra(item.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                        <div className="grid gap-4 sm:grid-cols-3">
                          <div className="space-y-2">
                            <Label>Função</Label>
                            <Select
                              value={item.funcao}
                              onValueChange={(value) => updateMaoObra(item.id, 'funcao', value)}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Selecione" />
                              </SelectTrigger>
                              <SelectContent>
                                {funcoesComuns.map(funcao => (
                                  <SelectItem key={funcao} value={funcao}>
                                    {funcao}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <Label>Quantidade</Label>
                            <Input
                              type="number"
                              min="1"
                              value={item.quantidade}
                              onChange={(e) => updateMaoObra(item.id, 'quantidade', parseInt(e.target.value) || 0)}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Horas</Label>
                            <Input
                              type="number"
                              min="1"
                              max="24"
                              value={item.horasTrabalhadas}
                              onChange={(e) => updateMaoObra(item.id, 'horasTrabalhadas', parseFloat(e.target.value) || 0)}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )
              ) : (
                <>
                  {diario.maoObra && diario.maoObra.length > 0 ? (
                    <div className="space-y-4">
                      <div className="overflow-x-auto">
                        <table className="w-full">
                          <thead>
                            <tr className="border-b">
                              <th className="text-left py-3 px-4 font-medium text-slate-500">Função</th>
                              <th className="text-center py-3 px-4 font-medium text-slate-500">Quantidade</th>
                              <th className="text-center py-3 px-4 font-medium text-slate-500">Horas</th>
                              <th className="text-right py-3 px-4 font-medium text-slate-500">Total Horas</th>
                            </tr>
                          </thead>
                          <tbody>
                            {diario.maoObra.map((item) => (
                              <tr key={item.id} className="border-b last:border-b-0">
                                <td className="py-3 px-4">
                                  <span className="font-medium">{item.funcao}</span>
                                </td>
                                <td className="py-3 px-4 text-center">{item.quantidade}</td>
                                <td className="py-3 px-4 text-center">{item.horasTrabalhadas}h</td>
                                <td className="py-3 px-4 text-right font-medium">
                                  {item.quantidade * item.horasTrabalhadas}h
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {/* Totals */}
                      <div className="flex gap-4 pt-4 border-t">
                        <Badge variant="secondary" className="text-sm">
                          <Users className="h-3 w-3 mr-1" />
                          {diario.totaisMaoObra?.totalFuncionarios || 0} funcionários
                        </Badge>
                        <Badge variant="secondary" className="text-sm">
                          <Clock className="h-3 w-3 mr-1" />
                          {diario.totaisMaoObra?.totalHoras || 0} horas totais
                        </Badge>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-8 text-slate-500">
                      <Users className="h-12 w-12 mx-auto mb-3 text-slate-300" />
                      <p>Nenhum registro de mão de obra</p>
                    </div>
                  )}
                </>
              )}

              {/* Totals in edit mode */}
              {editMode && maoObra.length > 0 && (
                <div className="mt-6 pt-4 border-t">
                  <div className="flex flex-wrap gap-4">
                    <Badge variant="secondary" className="text-sm">
                      Total de Funcionários: {totalFuncionarios}
                    </Badge>
                    <Badge variant="secondary" className="text-sm">
                      Total de Horas: {totalHoras}h
                    </Badge>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Equipamentos */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Wrench className="h-5 w-5" />
                    Equipamentos
                  </CardTitle>
                  <CardDescription>
                    Equipamentos utilizados no dia
                  </CardDescription>
                </div>
                {editMode && (
                  <Button variant="outline" size="sm" onClick={addEquipamento}>
                    <Plus className="h-4 w-4 mr-2" />
                    Adicionar
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {editMode ? (
                equipamentos.length === 0 ? (
                  <div className="text-center py-8 text-slate-500">
                    <Wrench className="h-12 w-12 mx-auto mb-3 text-slate-300" />
                    <p>Nenhum equipamento registrado</p>
                    <p className="text-sm">Clique em "Adicionar" para registrar equipamentos</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {equipamentos.map((item, index) => (
                      <div key={item.id} className="flex items-start gap-4 p-4 rounded-lg border bg-slate-50">
                        <div className="flex-1 grid gap-4 sm:grid-cols-3">
                          <div className="space-y-2">
                            <Label>Equipamento</Label>
                            <Select
                              value={item.nome}
                              onValueChange={(value) => updateEquipamento(item.id, 'nome', value)}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Selecione" />
                              </SelectTrigger>
                              <SelectContent>
                                {equipamentosComuns.map(eq => (
                                  <SelectItem key={eq} value={eq}>
                                    {eq}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <Label>Quantidade</Label>
                            <Input
                              type="number"
                              min="1"
                              value={item.quantidade}
                              onChange={(e) => updateEquipamento(item.id, 'quantidade', parseInt(e.target.value) || 0)}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Horas</Label>
                            <Input
                              type="number"
                              min="1"
                              max="24"
                              value={item.horasTrabalhadas}
                              onChange={(e) => updateEquipamento(item.id, 'horasTrabalhadas', parseFloat(e.target.value) || 0)}
                            />
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-50 mt-8"
                          onClick={() => removeEquipamento(item.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )
              ) : (
                <div className="text-center py-8 text-slate-500">
                  <Wrench className="h-12 w-12 mx-auto mb-3 text-slate-300" />
                  <p>Nenhum equipamento registrado</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Fotos */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Camera className="h-5 w-5" />
                    Fotos
                  </CardTitle>
                  <CardDescription>
                    Registro fotográfico do dia
                  </CardDescription>
                </div>
                {editMode && (
                  <Button variant="outline" size="sm" onClick={addFoto}>
                    <Plus className="h-4 w-4 mr-2" />
                    Adicionar
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {editMode ? (
                fotos.length === 0 ? (
                  <div className="text-center py-8 text-slate-500">
                    <Camera className="h-12 w-12 mx-auto mb-3 text-slate-300" />
                    <p>Nenhuma foto adicionada</p>
                    <p className="text-sm">Clique em "Adicionar" para inserir links de fotos</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {fotos.map((item) => (
                      <div key={item.id} className="flex items-start gap-4 p-4 rounded-lg border bg-slate-50">
                        <div className="flex-1 grid gap-4 sm:grid-cols-2">
                          <div className="space-y-2">
                            <Label>URL da Foto</Label>
                            <Input
                              type="url"
                              placeholder="https://exemplo.com/foto.jpg"
                              value={item.url}
                              onChange={(e) => updateFoto(item.id, 'url', e.target.value)}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Descrição</Label>
                            <Input
                              placeholder="Descrição da foto..."
                              value={item.descricao}
                              onChange={(e) => updateFoto(item.id, 'descricao', e.target.value)}
                            />
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-50 mt-8"
                          onClick={() => removeFoto(item.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )
              ) : (
                <div className="text-center py-8 text-slate-500">
                  <Camera className="h-12 w-12 mx-auto mb-3 text-slate-300" />
                  <p>Nenhuma foto registrada</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Observações */}
          <Card>
            <CardHeader>
              <CardTitle>Observações Gerais</CardTitle>
            </CardHeader>
            <CardContent>
              {editMode ? (
                <Textarea
                  placeholder="Observações gerais..."
                  value={observacoes}
                  onChange={(e) => setObservacoes(e.target.value)}
                  rows={4}
                  className="resize-none"
                />
              ) : (
                <div className="prose prose-sm max-w-none">
                  {diario.observacoes ? (
                    <p className="whitespace-pre-wrap text-slate-700">{diario.observacoes}</p>
                  ) : (
                    <p className="text-slate-400 italic">Nenhuma observação registrada</p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Summary Card */}
          <Card className="sticky top-6">
            <CardHeader>
              <CardTitle>Informações do Registro</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Obra */}
              <div>
                <p className="text-sm text-slate-500 flex items-center gap-1">
                  <Building2 className="h-3 w-3" />
                  Obra
                </p>
                <p className="font-medium">{diario.obra.obraNome}</p>
              </div>

              <Separator />

              {/* Cliente */}
              {diario.obra.cliente && (
                <>
                  <div>
                    <p className="text-sm text-slate-500 flex items-center gap-1">
                      <User className="h-3 w-3" />
                      Cliente
                    </p>
                    <p className="font-medium">{diario.obra.cliente}</p>
                  </div>
                  <Separator />
                </>
              )}

              {/* Local */}
              {diario.obra.local && (
                <>
                  <div>
                    <p className="text-sm text-slate-500 flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      Local
                    </p>
                    <p className="font-medium">{diario.obra.local}</p>
                  </div>
                  <Separator />
                </>
              )}

              {/* Responsável */}
              {diario.responsavel && (
                <>
                  <div>
                    <p className="text-sm text-slate-500 flex items-center gap-1">
                      <Briefcase className="h-3 w-3" />
                      Responsável
                    </p>
                    <p className="font-medium">{diario.responsavel.nome}</p>
                    {diario.responsavel.cargo && (
                      <p className="text-sm text-slate-500">{diario.responsavel.cargo}</p>
                    )}
                  </div>
                  <Separator />
                </>
              )}

              {/* Data de Criação */}
              <div>
                <p className="text-sm text-slate-500 flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  Criado em
                </p>
                <p className="font-medium">
                  {format(new Date(diario.createdAt), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
                </p>
              </div>

              <Separator />

              {/* Stats */}
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-slate-500">Mão de Obra</span>
                  <span className="font-medium">{diario.maoObra?.length || 0} funções</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-slate-500">Total Funcionários</span>
                  <span className="font-medium">{diario.totaisMaoObra?.totalFuncionarios || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-slate-500">Total Horas</span>
                  <span className="font-medium">{diario.totaisMaoObra?.totalHoras || 0}h</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Delete Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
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
