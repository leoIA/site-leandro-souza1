'use client'

import { useEffect, useState } from 'react'
import {
  Search,
  Plus,
  Layers,
  Package,
  Users,
  Wrench,
  Calculator,
  ChevronDown,
  ChevronUp
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger
} from '@/components/ui/collapsible'

interface Insumo {
  id: string
  codigo: string
  nome: string
  unidade: string
  tipo: string
  precoMedio: number
}

interface ComposicaoItem {
  id: string
  coeficiente: number
  perda: number
  custoTotal: number
  insumo: Insumo
}

interface Composicao {
  id: string
  codigo: string
  nome: string
  unidade: string
  tipo: string
  categoria: string | null
  produtividade: number | null
  itens: ComposicaoItem[]
}

const tipoIcons: Record<string, typeof Package> = {
  'material': Package,
  'mao_obra': Users,
  'equipamento': Wrench
}

const tipoLabels: Record<string, string> = {
  'material': 'Material',
  'mao_obra': 'Mão de Obra',
  'equipamento': 'Equipamento'
}

const tipoColors: Record<string, string> = {
  'material': 'bg-blue-100 text-blue-700',
  'mao_obra': 'bg-amber-100 text-amber-700',
  'equipamento': 'bg-purple-100 text-purple-700'
}

export default function ComposicoesPage() {
  const [composicoes, setComposicoes] = useState<Composicao[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [categoriaFilter, setCategoriaFilter] = useState<string>('')
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [categorias, setCategorias] = useState<string[]>([])

  useEffect(() => {
    async function fetchComposicoes() {
      setLoading(true)
      try {
        const params = new URLSearchParams()
        params.set('limit', '100')
        if (categoriaFilter) params.set('categoria', categoriaFilter)
        if (search) params.set('search', search)

        const response = await fetch(`/api/composicoes?${params}`)
        if (response.ok) {
          const data = await response.json()
          setComposicoes(data.data || [])
          
          // Extract unique categories
          const cats = new Set<string>()
          data.data?.forEach((c: Composicao) => {
            if (c.categoria) cats.add(c.categoria)
          })
          setCategorias(Array.from(cats).sort())
        }
      } catch (error) {
        console.error('Erro ao carregar composições:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchComposicoes()
  }, [categoriaFilter])

  useEffect(() => {
    const timer = setTimeout(() => {
      if (search !== undefined) {
        // Refetch with search
      }
    }, 500)
    return () => clearTimeout(timer)
  }, [search])

  function formatCurrency(value: number) {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value)
  }

  function calculateCustoUnitario(composicao: Composicao): number {
    return composicao.itens.reduce((total, item) => total + item.custoTotal, 0)
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Composições</h1>
          <p className="text-slate-500">Base de composições de serviços (SINAPI)</p>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Buscar por código ou descrição..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={categoriaFilter} onValueChange={setCategoriaFilter}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Todas categorias" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Todas categorias</SelectItem>
                {categorias.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Composicoes List */}
      <div className="space-y-4">
        {loading ? (
          <div className="p-8 text-center text-slate-500">
            Carregando composições...
          </div>
        ) : composicoes.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <Layers className="h-12 w-12 mx-auto mb-4 text-slate-300" />
              <h3 className="text-lg font-medium text-slate-900 mb-2">
                Nenhuma composição encontrada
              </h3>
              <p className="text-slate-500">
                {search || categoriaFilter
                  ? 'Tente ajustar os filtros de busca'
                  : 'As composições SINAPI serão carregadas automaticamente'}
              </p>
            </CardContent>
          </Card>
        ) : (
          composicoes.map((composicao) => (
            <Collapsible
              key={composicao.id}
              open={expandedId === composicao.id}
              onOpenChange={(open) => setExpandedId(open ? composicao.id : null)}
            >
              <Card className="overflow-hidden">
                <CollapsibleTrigger asChild>
                  <CardHeader className="cursor-pointer hover:bg-slate-50 transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="p-2 rounded-lg bg-emerald-100">
                          <Calculator className="h-5 w-5 text-emerald-600" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-sm text-slate-500">
                              {composicao.codigo}
                            </span>
                            <CardTitle className="text-base">
                              {composicao.nome}
                            </CardTitle>
                          </div>
                          <div className="flex items-center gap-3 mt-1">
                            {composicao.categoria && (
                              <Badge variant="outline" className="text-xs">
                                {composicao.categoria}
                              </Badge>
                            )}
                            <span className="text-sm text-slate-500">
                              Un: {composicao.unidade}
                            </span>
                            {composicao.produtividade && (
                              <span className="text-sm text-slate-500">
                                Prod: {composicao.produtividade}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="font-semibold text-slate-900">
                            {formatCurrency(calculateCustoUnitario(composicao))}
                          </p>
                          <p className="text-sm text-slate-500">por {composicao.unidade}</p>
                        </div>
                        {expandedId === composicao.id ? (
                          <ChevronUp className="h-5 w-5 text-slate-400" />
                        ) : (
                          <ChevronDown className="h-5 w-5 text-slate-400" />
                        )}
                      </div>
                    </div>
                  </CardHeader>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <CardContent className="pt-0">
                    <div className="border rounded-lg overflow-hidden">
                      <Table>
                        <TableHeader>
                          <TableRow className="bg-slate-50">
                            <TableHead className="w-32">Código</TableHead>
                            <TableHead>Insumo</TableHead>
                            <TableHead className="w-24">Tipo</TableHead>
                            <TableHead className="w-20 text-center">Un.</TableHead>
                            <TableHead className="w-24 text-right">Coef.</TableHead>
                            <TableHead className="w-24 text-right">Perda %</TableHead>
                            <TableHead className="w-32 text-right">Custo</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {composicao.itens.map((item) => {
                            const Icon = tipoIcons[item.insumo.tipo] || Package
                            return (
                              <TableRow key={item.id}>
                                <TableCell className="font-mono text-sm">
                                  {item.insumo.codigo}
                                </TableCell>
                                <TableCell>
                                  <div className="flex items-center gap-2">
                                    <Icon className="h-4 w-4 text-slate-400" />
                                    {item.insumo.nome}
                                  </div>
                                </TableCell>
                                <TableCell>
                                  <Badge className={tipoColors[item.insumo.tipo]}>
                                    {tipoLabels[item.insumo.tipo]}
                                  </Badge>
                                </TableCell>
                                <TableCell className="text-center">
                                  {item.insumo.unidade}
                                </TableCell>
                                <TableCell className="text-right">
                                  {item.coeficiente.toFixed(4)}
                                </TableCell>
                                <TableCell className="text-right">
                                  {item.perda > 0 ? `${item.perda}%` : '-'}
                                </TableCell>
                                <TableCell className="text-right font-medium">
                                  {formatCurrency(item.custoTotal)}
                                </TableCell>
                              </TableRow>
                            )
                          })}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </CollapsibleContent>
              </Card>
            </Collapsible>
          ))
        )}
      </div>

      {/* Stats */}
      {!loading && composicoes.length > 0 && (
        <Card>
          <CardContent className="py-4">
            <div className="flex items-center justify-between text-sm text-slate-500">
              <span>{composicoes.length} composições encontradas</span>
              <span>Preços base SINAPI atualizados</span>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
