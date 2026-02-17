'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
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
  Loader2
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
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

interface Orcamento {
  id: string
  obraNome: string
  cliente: string | null
  local: string | null
}

interface MaoObraItem {
  id: string
  funcao: string
  quantidade: number
  horasTrabalhadas: number
  observacoes: string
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

export default function NovoDiarioObraPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [obras, setObras] = useState<Orcamento[]>([])
  const [loadingObras, setLoadingObras] = useState(true)

  // Form state
  const [obraId, setObraId] = useState('')
  const [data, setData] = useState<Date | undefined>(new Date())
  const [turno, setTurno] = useState('integral')
  const [clima, setClima] = useState('bom')
  const [ocorrencias, setOcorrencias] = useState('')
  const [observacoes, setObservacoes] = useState('')

  // Sections
  const [maoObra, setMaoObra] = useState<MaoObraItem[]>([])
  const [equipamentos, setEquipamentos] = useState<EquipamentoItem[]>([])
  const [fotos, setFotos] = useState<FotoItem[]>([])

  // Fetch obras
  useEffect(() => {
    async function fetchObras() {
      try {
        const response = await fetch('/api/orcamentos?limit=100')
        if (response.ok) {
          const data = await response.json()
          setObras(data.data)
        }
      } catch (error) {
        console.error('Erro ao carregar obras:', error)
      } finally {
        setLoadingObras(false)
      }
    }
    fetchObras()
  }, [])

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

  function removeMaoObra(id: string) {
    setMaoObra(maoObra.filter(item => item.id !== id))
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

  function updateEquipamento(id: string, field: keyof EquipamentoItem, value: string | number) {
    setEquipamentos(equipamentos.map(item =>
      item.id === id ? { ...item, [field]: value } : item
    ))
  }

  function removeEquipamento(id: string) {
    setEquipamentos(equipamentos.filter(item => item.id !== id))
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

  function updateFoto(id: string, field: keyof FotoItem, value: string) {
    setFotos(fotos.map(item =>
      item.id === id ? { ...item, [field]: value } : item
    ))
  }

  function removeFoto(id: string) {
    setFotos(fotos.filter(item => item.id !== id))
  }

  // Calculate totals
  const totalFuncionarios = maoObra.reduce((sum, item) => sum + item.quantidade, 0)
  const totalHoras = maoObra.reduce((sum, item) => sum + (item.quantidade * item.horasTrabalhadas), 0)

  // Submit
  async function handleSubmit() {
    if (!obraId || !data) {
      alert('Selecione uma obra e informe a data')
      return
    }

    setLoading(true)
    try {
      const response = await fetch('/api/diario-obras', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          obraId,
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
        const data = await response.json()
        router.push(`/diario-obras/${data.id}`)
      } else {
        const error = await response.json()
        alert(error.error || 'Erro ao criar registro')
      }
    } catch (error) {
      console.error('Erro ao criar registro:', error)
      alert('Erro ao criar registro')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center gap-4">
        <Link href="/diario-obras">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Novo Registro</h1>
          <p className="text-slate-500">Criar novo registro no diário de obras</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Form */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Informações Básicas
              </CardTitle>
              <CardDescription>
                Selecione a obra, data e condições do dia
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Obra */}
              <div className="space-y-2">
                <Label htmlFor="obra">Obra *</Label>
                <Select value={obraId} onValueChange={setObraId}>
                  <SelectTrigger id="obra">
                    <SelectValue placeholder="Selecione uma obra" />
                  </SelectTrigger>
                  <SelectContent>
                    {loadingObras ? (
                      <SelectItem value="loading" disabled>Carregando obras...</SelectItem>
                    ) : obras.length === 0 ? (
                      <SelectItem value="empty" disabled>Nenhuma obra cadastrada</SelectItem>
                    ) : (
                      obras.map(obra => (
                        <SelectItem key={obra.id} value={obra.id}>
                          <div>
                            <span className="font-medium">{obra.obraNome}</span>
                            {obra.cliente && (
                              <span className="text-slate-500 ml-2">- {obra.cliente}</span>
                            )}
                          </div>
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>

              {/* Data e Turno */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Data *</Label>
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
                            <span className="text-slate-400 text-xs">({option.description})</span>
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
            </CardContent>
          </Card>

          {/* Ocorrências */}
          <Card>
            <CardHeader>
              <CardTitle>Ocorrências</CardTitle>
              <CardDescription>
                Registre as atividades executadas, incidentes e observações importantes
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder="Descreva as atividades realizadas no dia, materiais utilizados, intercorrências, atrasos, visitas técnicas, etc..."
                value={ocorrencias}
                onChange={(e) => setOcorrencias(e.target.value)}
                rows={6}
                className="resize-none"
              />
              <p className="text-xs text-slate-500 mt-2">
                {ocorrencias.length} caracteres
              </p>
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
                    Registre os funcionários por função e horas trabalhadas
                  </CardDescription>
                </div>
                <Button variant="outline" size="sm" onClick={addMaoObra}>
                  <Plus className="h-4 w-4 mr-2" />
                  Adicionar
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {maoObra.length === 0 ? (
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
                          <Label>Horas Trabalhadas</Label>
                          <Input
                            type="number"
                            min="1"
                            max="24"
                            value={item.horasTrabalhadas}
                            onChange={(e) => updateMaoObra(item.id, 'horasTrabalhadas', parseFloat(e.target.value) || 0)}
                          />
                        </div>
                      </div>
                      <div className="mt-4 space-y-2">
                        <Label>Observações</Label>
                        <Input
                          placeholder="Observações adicionais..."
                          value={item.observacoes}
                          onChange={(e) => updateMaoObra(item.id, 'observacoes', e.target.value)}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Totals */}
              {maoObra.length > 0 && (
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
                    Registre os equipamentos utilizados
                  </CardDescription>
                </div>
                <Button variant="outline" size="sm" onClick={addEquipamento}>
                  <Plus className="h-4 w-4 mr-2" />
                  Adicionar
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {equipamentos.length === 0 ? (
                <div className="text-center py-8 text-slate-500">
                  <Wrench className="h-12 w-12 mx-auto mb-3 text-slate-300" />
                  <p>Nenhum equipamento registrado</p>
                  <p className="text-sm">Clique em "Adicionar" para registrar equipamentos</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {equipamentos.map((item, index) => (
                    <div key={item.id} className="p-4 rounded-lg border bg-slate-50">
                      <div className="flex items-start justify-between gap-4 mb-4">
                        <span className="text-sm font-medium text-slate-500">
                          Equipamento {index + 1}
                        </span>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-50"
                          onClick={() => removeEquipamento(item.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                      <div className="grid gap-4 sm:grid-cols-3">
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
                          <Label>Horas Utilizadas</Label>
                          <Input
                            type="number"
                            min="1"
                            max="24"
                            value={item.horasTrabalhadas}
                            onChange={(e) => updateEquipamento(item.id, 'horasTrabalhadas', parseFloat(e.target.value) || 0)}
                          />
                        </div>
                      </div>
                      <div className="mt-4 space-y-2">
                        <Label>Observações</Label>
                        <Input
                          placeholder="Observações adicionais..."
                          value={item.observacoes}
                          onChange={(e) => updateEquipamento(item.id, 'observacoes', e.target.value)}
                        />
                      </div>
                    </div>
                  ))}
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
                    Adicione links de fotos do dia
                  </CardDescription>
                </div>
                <Button variant="outline" size="sm" onClick={addFoto}>
                  <Plus className="h-4 w-4 mr-2" />
                  Adicionar
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {fotos.length === 0 ? (
                <div className="text-center py-8 text-slate-500">
                  <Camera className="h-12 w-12 mx-auto mb-3 text-slate-300" />
                  <p>Nenhuma foto adicionada</p>
                  <p className="text-sm">Clique em "Adicionar" para inserir links de fotos</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {fotos.map((item, index) => (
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
              )}
            </CardContent>
          </Card>

          {/* Observações Gerais */}
          <Card>
            <CardHeader>
              <CardTitle>Observações Gerais</CardTitle>
              <CardDescription>
                Informações adicionais sobre o registro
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder="Observações gerais sobre o dia de trabalho..."
                value={observacoes}
                onChange={(e) => setObservacoes(e.target.value)}
                rows={4}
                className="resize-none"
              />
            </CardContent>
          </Card>
        </div>

        {/* Sidebar Summary */}
        <div className="space-y-6">
          <Card className="sticky top-6">
            <CardHeader>
              <CardTitle>Resumo do Registro</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Obra selecionada */}
              <div>
                <p className="text-sm text-slate-500">Obra</p>
                <p className="font-medium">
                  {obraId
                    ? obras.find(o => o.id === obraId)?.obraNome || 'Não selecionada'
                    : 'Não selecionada'}
                </p>
              </div>

              <Separator />

              {/* Data */}
              <div>
                <p className="text-sm text-slate-500">Data</p>
                <p className="font-medium">
                  {data ? format(data, "dd 'de' MMMM 'de' yyyy", { locale: ptBR }) : 'Não definida'}
                </p>
              </div>

              <Separator />

              {/* Turno e Clima */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-slate-500">Turno</p>
                  <Badge variant="outline">
                    {turnoOptions.find(t => t.value === turno)?.label}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Clima</p>
                  <Badge variant="outline">
                    {climaOptions.find(c => c.value === clima)?.label}
                  </Badge>
                </div>
              </div>

              <Separator />

              {/* Stats */}
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-slate-500">Mão de Obra</span>
                  <span className="font-medium">{maoObra.filter(m => m.funcao).length} registros</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-slate-500">Total Funcionários</span>
                  <span className="font-medium">{totalFuncionarios}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-slate-500">Total Horas</span>
                  <span className="font-medium">{totalHoras}h</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-slate-500">Equipamentos</span>
                  <span className="font-medium">{equipamentos.filter(e => e.nome).length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-slate-500">Fotos</span>
                  <span className="font-medium">{fotos.filter(f => f.url).length}</span>
                </div>
              </div>

              <Separator />

              {/* Actions */}
              <div className="space-y-2">
                <Button
                  className="w-full bg-emerald-600 hover:bg-emerald-700"
                  onClick={handleSubmit}
                  disabled={loading || !obraId || !data}
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Salvando...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4 mr-2" />
                      Salvar Registro
                    </>
                  )}
                </Button>
                <Link href="/diario-obras" className="block">
                  <Button variant="outline" className="w-full">
                    Cancelar
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
