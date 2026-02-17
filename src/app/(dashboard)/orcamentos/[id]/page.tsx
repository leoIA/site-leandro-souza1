'use client'

import { useEffect, useState, use } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeft,
  Save,
  Plus,
  Trash2,
  Building2,
  MapPin,
  Calendar,
  Ruler,
  Percent,
  FileText,
  User,
  DollarSign,
  Calculator,
  Download,
  MoreHorizontal,
  Edit,
  Copy,
  Sparkles,
  Bot,
  Loader2
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'

interface Orcamento {
  id: string
  obraNome: string
  cliente: string | null
  local: string | null
  status: string
  custoDireto: number
  custoTotal: number
  bdiPercentual: number
  areaConstruida: number | null
  dataInicioPrevista: string | null
  dataFimPrevista: string | null
  observacoes: string | null
  createdAt: string
  itens: OrcamentoItem[]
}

interface OrcamentoItem {
  id: string
  composicaoId: string
  quantidade: number
  custoUnitario: number
  custoTotal: number
  ordem: number
  composicao: {
    id: string
    codigo: string
    nome: string
    unidade: string
    categoria: string | null
  }
}

interface Composicao {
  id: string
  codigo: string
  nome: string
  unidade: string
  categoria: string | null
  itens: {
    insumo: {
      nome: string
      tipo: string
    }
  }[]
}

const statusColors: Record<string, string> = {
  'rascunho': 'bg-slate-100 text-slate-700',
  'em_analise': 'bg-blue-100 text-blue-700',
  'aprovado': 'bg-emerald-100 text-emerald-700',
  'reprovado': 'bg-red-100 text-red-700'
}

const statusLabels: Record<string, string> = {
  'rascunho': 'Rascunho',
  'em_analise': 'Em Análise',
  'aprovado': 'Aprovado',
  'reprovado': 'Reprovado'
}

export default function OrcamentoDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params)
  const router = useRouter()
  const [orcamento, setOrcamento] = useState<Orcamento | null>(null)
  const [loading, setLoading] = useState(true)
  const [composicoes, setComposicoes] = useState<Composicao[]>([])
  const [addItemOpen, setAddItemOpen] = useState(false)
  const [selectedComposicao, setSelectedComposicao] = useState('')
  const [quantidade, setQuantidade] = useState('1')
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null)
  const [aiLoading, setAiLoading] = useState(false)
  const [aiDialogOpen, setAiDialogOpen] = useState(false)

  useEffect(() => {
    async function fetchOrcamento() {
      try {
        const response = await fetch(`/api/orcamentos/${resolvedParams.id}`)
        if (response.ok) {
          const data = await response.json()
          setOrcamento(data)
        } else {
          router.push('/orcamentos')
        }
      } catch (error) {
        console.error('Erro ao carregar orçamento:', error)
      } finally {
        setLoading(false)
      }
    }

    async function fetchComposicoes() {
      try {
        const response = await fetch('/api/composicoes?limit=100')
        if (response.ok) {
          const data = await response.json()
          setComposicoes(data.data || [])
        }
      } catch (error) {
        console.error('Erro ao carregar composições:', error)
      }
    }

    fetchOrcamento()
    fetchComposicoes()
  }, [resolvedParams.id, router])

  async function handleAddItem() {
    if (!selectedComposicao || !quantidade) return

    try {
      const response = await fetch(`/api/orcamentos/${resolvedParams.id}/itens`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          composicaoId: selectedComposicao,
          quantidade: parseFloat(quantidade)
        })
      })

      if (response.ok) {
        // Refresh budget data
        const updatedResponse = await fetch(`/api/orcamentos/${resolvedParams.id}`)
        if (updatedResponse.ok) {
          const data = await updatedResponse.json()
          setOrcamento(data)
        }
        setAddItemOpen(false)
        setSelectedComposicao('')
        setQuantidade('1')
      }
    } catch (error) {
      console.error('Erro ao adicionar item:', error)
    }
  }

  async function handleDeleteItem(itemId: string) {
    try {
      const response = await fetch(`/api/orcamentos/${resolvedParams.id}/itens/${itemId}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        setOrcamento(prev => prev ? {
          ...prev,
          itens: prev.itens.filter(i => i.id !== itemId)
        } : null)
        // Refresh to get updated totals
        const updatedResponse = await fetch(`/api/orcamentos/${resolvedParams.id}`)
        if (updatedResponse.ok) {
          const data = await updatedResponse.json()
          setOrcamento(data)
        }
      }
    } catch (error) {
      console.error('Erro ao excluir item:', error)
    }
  }

  function formatCurrency(value: number) {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value)
  }

  function formatDate(date: string | null) {
    if (!date) return '-'
    return new Date(date).toLocaleDateString('pt-BR')
  }

  async function handleAIAnalysis() {
    if (!orcamento) return
    setAiLoading(true)
    setAiDialogOpen(true)
    try {
      const response = await fetch('/api/ai/analise', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orcamentoId: orcamento.id })
      })
      const data = await response.json()
      if (data.success) {
        setAiAnalysis(data.analysis)
      } else {
        setAiAnalysis('Erro ao analisar orçamento. Tente novamente.')
      }
    } catch (error) {
      console.error('Erro na análise IA:', error)
      setAiAnalysis('Erro ao conectar com o assistente IA.')
    } finally {
      setAiLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto"></div>
          <p className="mt-4 text-slate-600">Carregando orçamento...</p>
        </div>
      </div>
    )
  }

  if (!orcamento) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-500">Orçamento não encontrado</p>
        <Link href="/orcamentos">
          <Button variant="outline" className="mt-4">Voltar</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link href="/orcamentos">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-slate-900">{orcamento.obraNome}</h1>
              <Badge className={statusColors[orcamento.status]}>
                {statusLabels[orcamento.status]}
              </Badge>
            </div>
            <p className="text-slate-500">
              {orcamento.cliente && `${orcamento.cliente} • `}
              {orcamento.local || 'Sem local definido'}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            className="bg-gradient-to-r from-emerald-50 to-blue-50 border-emerald-200 hover:from-emerald-100 hover:to-blue-100"
            onClick={handleAIAnalysis}
          >
            <Sparkles className="h-4 w-4 mr-2 text-emerald-600" />
            Analisar com IA
          </Button>
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Exportar PDF
          </Button>
          <Link href={`/orcamentos/${orcamento.id}/editar`}>
            <Button variant="outline">
              <Edit className="h-4 w-4 mr-2" />
              Editar
            </Button>
          </Link>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Custo Direto</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">
              {formatCurrency(orcamento.custoDireto)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">BDI</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">
              {orcamento.bdiPercentual}%
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Custo Total</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-600">
              {formatCurrency(orcamento.custoTotal)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Itens</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">
              {orcamento.itens.length}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="itens">
        <TabsList>
          <TabsTrigger value="itens">Itens do Orçamento</TabsTrigger>
          <TabsTrigger value="detalhes">Detalhes da Obra</TabsTrigger>
        </TabsList>

        <TabsContent value="itens" className="mt-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Composições</CardTitle>
                <CardDescription>
                  Itens que compõem o orçamento
                </CardDescription>
              </div>
              <Button onClick={() => setAddItemOpen(true)} className="bg-emerald-600 hover:bg-emerald-700">
                <Plus className="h-4 w-4 mr-2" />
                Adicionar Item
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              {orcamento.itens.length === 0 ? (
                <div className="p-12 text-center">
                  <Calculator className="h-12 w-12 mx-auto mb-4 text-slate-300" />
                  <h3 className="text-lg font-medium text-slate-900 mb-2">
                    Nenhum item adicionado
                  </h3>
                  <p className="text-slate-500 mb-4">
                    Adicione composições para montar seu orçamento
                  </p>
                  <Button onClick={() => setAddItemOpen(true)} className="bg-emerald-600 hover:bg-emerald-700">
                    <Plus className="h-4 w-4 mr-2" />
                    Adicionar Primeiro Item
                  </Button>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-24">Código</TableHead>
                      <TableHead>Descrição</TableHead>
                      <TableHead className="w-20">Un.</TableHead>
                      <TableHead className="w-24 text-right">Qtd</TableHead>
                      <TableHead className="w-32 text-right">P. Unit.</TableHead>
                      <TableHead className="w-32 text-right">Total</TableHead>
                      <TableHead className="w-12"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {orcamento.itens.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-mono text-sm">{item.composicao.codigo}</TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium">{item.composicao.nome}</p>
                            {item.composicao.categoria && (
                              <p className="text-sm text-slate-500">{item.composicao.categoria}</p>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>{item.composicao.unidade}</TableCell>
                        <TableCell className="text-right">{item.quantidade}</TableCell>
                        <TableCell className="text-right">{formatCurrency(item.custoUnitario)}</TableCell>
                        <TableCell className="text-right font-medium">{formatCurrency(item.custoTotal)}</TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                            onClick={() => handleDeleteItem(item.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="detalhes" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Informações da Obra</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <Label className="text-slate-500">Cliente</Label>
                  <p className="font-medium">{orcamento.cliente || '-'}</p>
                </div>
                <div>
                  <Label className="text-slate-500">Local</Label>
                  <p className="font-medium">{orcamento.local || '-'}</p>
                </div>
                <div>
                  <Label className="text-slate-500">Data Início Prevista</Label>
                  <p className="font-medium">{formatDate(orcamento.dataInicioPrevista)}</p>
                </div>
                <div>
                  <Label className="text-slate-500">Data Fim Prevista</Label>
                  <p className="font-medium">{formatDate(orcamento.dataFimPrevista)}</p>
                </div>
                <div>
                  <Label className="text-slate-500">Área Construída</Label>
                  <p className="font-medium">
                    {orcamento.areaConstruida ? `${orcamento.areaConstruida} m²` : '-'}
                  </p>
                </div>
                <div>
                  <Label className="text-slate-500">Data de Criação</Label>
                  <p className="font-medium">{formatDate(orcamento.createdAt)}</p>
                </div>
                {orcamento.observacoes && (
                  <div className="md:col-span-2">
                    <Label className="text-slate-500">Observações</Label>
                    <p className="font-medium">{orcamento.observacoes}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Add Item Dialog */}
      <Dialog open={addItemOpen} onOpenChange={setAddItemOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Adicionar Composição</DialogTitle>
            <DialogDescription>
              Selecione uma composição e informe a quantidade
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Composição</Label>
              <Select value={selectedComposicao} onValueChange={setSelectedComposicao}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione uma composição" />
                </SelectTrigger>
                <SelectContent>
                  {composicoes.map((comp) => (
                    <SelectItem key={comp.id} value={comp.id}>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm">{comp.codigo}</span>
                        <span>-</span>
                        <span>{comp.nome}</span>
                        <span className="text-slate-400">({comp.unidade})</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {selectedComposicao && (
              <div className="p-4 bg-slate-50 rounded-lg">
                {(() => {
                  const comp = composicoes.find(c => c.id === selectedComposicao)
                  if (!comp) return null
                  return (
                    <div>
                      <p className="font-medium">{comp.nome}</p>
                      <p className="text-sm text-slate-500">
                        {comp.categoria} • Unidade: {comp.unidade}
                      </p>
                    </div>
                  )
                })()}
              </div>
            )}

            <div className="space-y-2">
              <Label>Quantidade</Label>
              <Input
                type="number"
                step="0.01"
                value={quantidade}
                onChange={(e) => setQuantidade(e.target.value)}
                placeholder="1"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setAddItemOpen(false)}>
              Cancelar
            </Button>
            <Button 
              onClick={handleAddItem} 
              className="bg-emerald-600 hover:bg-emerald-700"
              disabled={!selectedComposicao || !quantidade}
            >
              Adicionar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* AI Analysis Dialog */}
      <Dialog open={aiDialogOpen} onOpenChange={setAiDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Bot className="h-5 w-5 text-emerald-600" />
              Análise Inteligente do Orçamento
            </DialogTitle>
            <DialogDescription>
              Análise realizada pelo assistente de IA especializado
            </DialogDescription>
          </DialogHeader>

          <div className="py-4">
            {aiLoading ? (
              <div className="flex flex-col items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-emerald-600 mb-4" />
                <p className="text-slate-500">Analisando orçamento...</p>
              </div>
            ) : aiAnalysis ? (
              <div className="prose prose-sm max-w-none">
                <div className="whitespace-pre-wrap text-sm text-slate-700 bg-slate-50 p-4 rounded-lg">
                  {aiAnalysis}
                </div>
              </div>
            ) : null}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setAiDialogOpen(false)}>
              Fechar
            </Button>
            {!aiLoading && aiAnalysis && (
              <Button 
                onClick={handleAIAnalysis}
                className="bg-emerald-600 hover:bg-emerald-700"
              >
                <Sparkles className="h-4 w-4 mr-2" />
                Nova Análise
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
