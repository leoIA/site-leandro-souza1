'use client'

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeft,
  Save,
  ArrowUpRight,
  ArrowDownRight,
  Building2,
  Calendar,
  DollarSign,
  FileText,
  Loader2,
  AlertCircle
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'
import { Alert, AlertDescription } from '@/components/ui/alert'

interface Orcamento {
  id: string
  obraNome: string
}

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
}

const categoriaLabels: Record<string, string> = {
  'material': 'Material',
  'mao_obra': 'Mão de Obra',
  'equipamento': 'Equipamento',
  'servico': 'Serviço',
  'imposto': 'Imposto',
  'outros': 'Outros'
}

export default function NovaMovimentacaoPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const editId = searchParams.get('id')

  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [orcamentos, setOrcamentos] = useState<Orcamento[]>([])

  const [formData, setFormData] = useState({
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

  // Fetch orcamentos for select
  useEffect(() => {
    async function fetchOrcamentos() {
      try {
        const response = await fetch('/api/orcamentos?limit=100')
        if (response.ok) {
          const data = await response.json()
          setOrcamentos(data.data)
        }
      } catch (err) {
        console.error('Erro ao carregar orçamentos:', err)
      }
    }
    fetchOrcamentos()
  }, [])

  // Fetch existing movimentação if editing
  useEffect(() => {
    if (editId) {
      async function fetchMovimentacao() {
        setLoading(true)
        try {
          const response = await fetch(`/api/fluxo-caixa?limit=100`)
          if (response.ok) {
            const data = await response.json()
            const mov = data.data.find((m: FluxoCaixa) => m.id === editId)
            if (mov) {
              setFormData({
                tipo: mov.tipo,
                obraId: mov.obraId || '',
                categoria: mov.categoria,
                descricao: mov.descricao,
                dataPrevista: mov.dataPrevista ? new Date(mov.dataPrevista).toISOString().split('T')[0] : '',
                valorPrevisto: mov.valorPrevisto?.toString() || '',
                dataRealizada: mov.dataRealizada ? new Date(mov.dataRealizada).toISOString().split('T')[0] : '',
                valorRealizado: mov.valorRealizado?.toString() || '',
                observacoes: mov.observacoes || ''
              })
            }
          }
        } catch (err) {
          console.error('Erro ao carregar movimentação:', err)
          setError('Erro ao carregar movimentação')
        } finally {
          setLoading(false)
        }
      }
      fetchMovimentacao()
    }
  }, [editId])

  function handleChange(field: string, value: string) {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setSaving(true)

    try {
      const payload: Record<string, unknown> = {
        tipo: formData.tipo,
        categoria: formData.categoria,
        descricao: formData.descricao,
        dataPrevista: formData.dataPrevista,
        valorPrevisto: parseFloat(formData.valorPrevisto) || 0,
        observacoes: formData.observacoes || null
      }

      if (formData.obraId) {
        payload.obraId = formData.obraId
      }

      // Se tem data realizada, marcar como realizado
      if (formData.dataRealizada && formData.valorRealizado) {
        payload.dataRealizada = formData.dataRealizada
        payload.valorRealizado = parseFloat(formData.valorRealizado)
        payload.status = 'realizado'
      }

      let response
      if (editId) {
        response = await fetch(`/api/fluxo-caixa/${editId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        })
      } else {
        response = await fetch('/api/fluxo-caixa', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        })
      }

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || 'Erro ao salvar movimentação')
        return
      }

      router.push('/financeiro')
    } catch (err) {
      setError('Erro ao conectar com o servidor')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {/* Page Header */}
      <div className="flex items-center gap-4">
        <Link href="/financeiro">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {editId ? 'Editar Movimentação' : 'Nova Movimentação'}
          </h1>
          <p className="text-slate-500">
            {editId ? 'Altere os dados da movimentação' : 'Registre uma entrada ou saída no fluxo de caixa'}
          </p>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit}>
        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="space-y-6">
          {/* Tipo e Categoria */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5 text-emerald-600" />
                Tipo e Categoria
              </CardTitle>
              <CardDescription>
                Defina se é uma entrada ou saída e sua categoria
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="tipo">Tipo *</Label>
                  <Select
                    value={formData.tipo}
                    onValueChange={(value) => handleChange('tipo', value)}
                  >
                    <SelectTrigger id="tipo">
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
                  <p className="text-xs text-slate-500">
                    {formData.tipo === 'entrada' 
                      ? 'Receitas, pagamentos recebidos, medições' 
                      : 'Despesas, pagamentos a fornecedores, custos'}
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="categoria">Categoria *</Label>
                  <Select
                    value={formData.categoria}
                    onValueChange={(value) => handleChange('categoria', value)}
                  >
                    <SelectTrigger id="categoria">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(categoriaLabels).map(([value, label]) => (
                        <SelectItem key={value} value={value}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Obra e Descrição */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-emerald-600" />
                Identificação
              </CardTitle>
              <CardDescription>
                Vincule a uma obra e adicione uma descrição
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="obraId">Obra</Label>
                <Select
                  value={formData.obraId}
                  onValueChange={(value) => handleChange('obraId', value)}
                >
                  <SelectTrigger id="obraId">
                    <SelectValue placeholder="Selecione uma obra (opcional)" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Sem obra vinculada</SelectItem>
                    {orcamentos.map((orc) => (
                      <SelectItem key={orc.id} value={orc.id}>
                        <div className="flex items-center gap-2">
                          <Building2 className="h-4 w-4 text-slate-400" />
                          {orc.obraNome}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-slate-500">
                  Vincular a uma obra permite acompanhar o financeiro por projeto
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="descricao">Descrição *</Label>
                <Input
                  id="descricao"
                  placeholder="Ex: Pagamento fornecedor XYZ - Nota 12345"
                  value={formData.descricao}
                  onChange={(e) => handleChange('descricao', e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="observacoes">Observações</Label>
                <Textarea
                  id="observacoes"
                  placeholder="Observações adicionais sobre esta movimentação..."
                  value={formData.observacoes}
                  onChange={(e) => handleChange('observacoes', e.target.value)}
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          {/* Valores Previstos */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-emerald-600" />
                Previsão
              </CardTitle>
              <CardDescription>
                Data e valor previstos para esta movimentação
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="dataPrevista">Data Prevista *</Label>
                  <Input
                    id="dataPrevista"
                    type="date"
                    value={formData.dataPrevista}
                    onChange={(e) => handleChange('dataPrevista', e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="valorPrevisto">Valor Previsto (R$) *</Label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    <Input
                      id="valorPrevisto"
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="0,00"
                      value={formData.valorPrevisto}
                      onChange={(e) => handleChange('valorPrevisto', e.target.value)}
                      className="pl-10"
                      required
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Valores Realizados (Optional) */}
          <Card className="border-dashed">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5 text-slate-400" />
                Realização (Opcional)
              </CardTitle>
              <CardDescription>
                Se já foi realizado, preencha os dados abaixo
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="dataRealizada">Data Realizada</Label>
                  <Input
                    id="dataRealizada"
                    type="date"
                    value={formData.dataRealizada}
                    onChange={(e) => handleChange('dataRealizada', e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="valorRealizado">Valor Realizado (R$)</Label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    <Input
                      id="valorRealizado"
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="0,00"
                      value={formData.valorRealizado}
                      onChange={(e) => handleChange('valorRealizado', e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <p className="text-xs text-slate-500">
                    Se informado, a movimentação será marcada como "Realizada"
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Summary Card */}
          {formData.valorPrevisto && (
            <Card className={formData.tipo === 'entrada' ? 'bg-emerald-50 border-emerald-200' : 'bg-red-50 border-red-200'}>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {formData.tipo === 'entrada' ? (
                      <ArrowUpRight className="h-6 w-6 text-emerald-600" />
                    ) : (
                      <ArrowDownRight className="h-6 w-6 text-red-600" />
                    )}
                    <div>
                      <p className="text-sm text-slate-600">
                        {formData.tipo === 'entrada' ? 'Entrada prevista' : 'Saída prevista'}
                      </p>
                      <p className="text-2xl font-bold text-slate-900">
                        R$ {parseFloat(formData.valorPrevisto).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-slate-600">{categoriaLabels[formData.categoria]}</p>
                    <p className="text-sm text-slate-500">
                      {new Date(formData.dataPrevista).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end gap-4">
            <Link href="/financeiro">
              <Button variant="outline" type="button">
                Cancelar
              </Button>
            </Link>
            <Button
              type="submit"
              className="bg-emerald-600 hover:bg-emerald-700"
              disabled={saving || !formData.descricao || !formData.dataPrevista || !formData.valorPrevisto}
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Salvando...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  {editId ? 'Atualizar' : 'Criar Movimentação'}
                </>
              )}
            </Button>
          </div>
        </div>
      </form>
    </div>
  )
}
