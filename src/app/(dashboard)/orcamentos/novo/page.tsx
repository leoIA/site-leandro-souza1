'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeft,
  Save,
  Building2,
  MapPin,
  Calendar,
  Ruler,
  Percent,
  FileText,
  User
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
import { AlertCircle } from 'lucide-react'

const tiposObra = [
  { value: 'residencial', label: 'Residencial' },
  { value: 'comercial', label: 'Comercial' },
  { value: 'industrial', label: 'Industrial' },
  { value: 'reforma', label: 'Reforma' },
  { value: 'infraestrutura', label: 'Infraestrutura' },
  { value: 'publica', label: 'Pública' }
]

export default function NovoOrcamentoPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  
  const [formData, setFormData] = useState({
    obraNome: '',
    cliente: '',
    local: '',
    dataInicioPrevista: '',
    dataFimPrevista: '',
    areaConstruida: '',
    tipoObra: '',
    bdiPercentual: '22.5',
    observacoes: ''
  })

  function handleChange(field: string, value: string) {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await fetch('/api/orcamentos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || 'Erro ao criar orçamento')
        return
      }

      // Redirect to the budget detail page
      router.push(`/orcamentos/${data.id}`)
    } catch (err) {
      setError('Erro ao conectar com o servidor')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {/* Page Header */}
      <div className="flex items-center gap-4">
        <Link href="/orcamentos">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Novo Orçamento</h1>
          <p className="text-slate-500">Preencha os dados da obra para criar o orçamento</p>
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
          {/* Dados da Obra */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5 text-emerald-600" />
                Dados da Obra
              </CardTitle>
              <CardDescription>
                Informações básicas sobre a obra a ser orçada
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="obraNome">Nome da Obra *</Label>
                  <Input
                    id="obraNome"
                    placeholder="Ex: Residência João Silva"
                    value={formData.obraNome}
                    onChange={(e) => handleChange('obraNome', e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="cliente">Cliente</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    <Input
                      id="cliente"
                      placeholder="Nome do cliente"
                      value={formData.cliente}
                      onChange={(e) => handleChange('cliente', e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="tipoObra">Tipo de Obra</Label>
                  <Select
                    value={formData.tipoObra}
                    onValueChange={(value) => handleChange('tipoObra', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione o tipo" />
                    </SelectTrigger>
                    <SelectContent>
                      {tiposObra.map((tipo) => (
                        <SelectItem key={tipo.value} value={tipo.value}>
                          {tipo.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="local">Local da Obra</Label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    <Input
                      id="local"
                      placeholder="Endereço completo"
                      value={formData.local}
                      onChange={(e) => handleChange('local', e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Cronograma e Métricas */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-emerald-600" />
                Cronograma e Métricas
              </CardTitle>
              <CardDescription>
                Previsões de prazo e área construída
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-3">
                <div className="space-y-2">
                  <Label htmlFor="dataInicioPrevista">Data Início Prevista</Label>
                  <Input
                    id="dataInicioPrevista"
                    type="date"
                    value={formData.dataInicioPrevista}
                    onChange={(e) => handleChange('dataInicioPrevista', e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="dataFimPrevista">Data Fim Prevista</Label>
                  <Input
                    id="dataFimPrevista"
                    type="date"
                    value={formData.dataFimPrevista}
                    onChange={(e) => handleChange('dataFimPrevista', e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="areaConstruida">Área Construída (m²)</Label>
                  <div className="relative">
                    <Ruler className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    <Input
                      id="areaConstruida"
                      type="number"
                      step="0.01"
                      placeholder="0,00"
                      value={formData.areaConstruida}
                      onChange={(e) => handleChange('areaConstruida', e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Configurações do Orçamento */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Percent className="h-5 w-5 text-emerald-600" />
                Configurações do Orçamento
              </CardTitle>
              <CardDescription>
                Parâmetros para cálculo do BDI e custos indiretos
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="bdiPercentual">BDI (%)</Label>
                  <div className="relative">
                    <Percent className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    <Input
                      id="bdiPercentual"
                      type="number"
                      step="0.1"
                      placeholder="22,5"
                      value={formData.bdiPercentual}
                      onChange={(e) => handleChange('bdiPercentual', e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <p className="text-xs text-slate-500">
                    Bonificação e Despesas Indiretas padrão: 22,5%
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="observacoes">Observações</Label>
                <Textarea
                  id="observacoes"
                  placeholder="Observações gerais sobre o orçamento..."
                  value={formData.observacoes}
                  onChange={(e) => handleChange('observacoes', e.target.value)}
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex items-center justify-end gap-4">
            <Link href="/orcamentos">
              <Button variant="outline" type="button">
                Cancelar
              </Button>
            </Link>
            <Button
              type="submit"
              className="bg-emerald-600 hover:bg-emerald-700"
              disabled={loading}
            >
              <Save className="h-4 w-4 mr-2" />
              {loading ? 'Criando...' : 'Criar Orçamento'}
            </Button>
          </div>
        </div>
      </form>
    </div>
  )
}
