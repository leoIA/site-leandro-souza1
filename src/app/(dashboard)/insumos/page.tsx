'use client'

import { useEffect, useState } from 'react'
import {
  Search,
  Package,
  Users,
  Wrench,
  DollarSign,
  Filter
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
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

interface Insumo {
  id: string
  codigo: string
  nome: string
  unidade: string
  tipo: string
  categoria: string | null
  precoMedio: number
  precoSinapi: number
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

export default function InsumosPage() {
  const [insumos, setInsumos] = useState<Insumo[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [tipoFilter, setTipoFilter] = useState<string>('')
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0
  })

  useEffect(() => {
    async function fetchInsumos() {
      setLoading(true)
      try {
        const params = new URLSearchParams()
        params.set('page', pagination.page.toString())
        params.set('limit', pagination.limit.toString())
        if (tipoFilter) params.set('tipo', tipoFilter)
        if (search) params.set('search', search)

        const response = await fetch(`/api/insumos?${params}`)
        if (response.ok) {
          const data = await response.json()
          setInsumos(data.data || data)
          if (data.pagination) {
            setPagination(prev => ({
              ...prev,
              total: data.pagination.total
            }))
          }
        }
      } catch (error) {
        console.error('Erro ao carregar insumos:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchInsumos()
  }, [pagination.page, tipoFilter])

  useEffect(() => {
    const timer = setTimeout(() => {
      if (search !== undefined) {
        // Refetch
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

  // Group insumos by categoria
  const categorias = new Set<string>()
  insumos.forEach(i => {
    if (i.categoria) categorias.add(i.categoria)
  })

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Insumos</h1>
          <p className="text-slate-500">Base de insumos SINAPI (materiais, mão de obra e equipamentos)</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-blue-100">
                <Package className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Materiais</p>
                <p className="text-2xl font-bold">
                  {insumos.filter(i => i.tipo === 'material').length}
                </p>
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
                <p className="text-sm text-slate-500">Mão de Obra</p>
                <p className="text-2xl font-bold">
                  {insumos.filter(i => i.tipo === 'mao_obra').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-purple-100">
                <Wrench className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Equipamentos</p>
                <p className="text-2xl font-bold">
                  {insumos.filter(i => i.tipo === 'equipamento').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-emerald-100">
                <DollarSign className="h-6 w-6 text-emerald-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Total</p>
                <p className="text-2xl font-bold">{insumos.length}</p>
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
                placeholder="Buscar por código ou descrição..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={tipoFilter} onValueChange={setTipoFilter}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Todos os tipos" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Todos os tipos</SelectItem>
                <SelectItem value="material">Material</SelectItem>
                <SelectItem value="mao_obra">Mão de Obra</SelectItem>
                <SelectItem value="equipamento">Equipamento</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-8 text-center text-slate-500">
              Carregando insumos...
            </div>
          ) : insumos.length === 0 ? (
            <div className="p-12 text-center">
              <Package className="h-12 w-12 mx-auto mb-4 text-slate-300" />
              <h3 className="text-lg font-medium text-slate-900 mb-2">
                Nenhum insumo encontrado
              </h3>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-32">Código</TableHead>
                  <TableHead>Descrição</TableHead>
                  <TableHead className="w-24">Tipo</TableHead>
                  <TableHead className="w-24">Categoria</TableHead>
                  <TableHead className="w-16 text-center">Un.</TableHead>
                  <TableHead className="w-32 text-right">Preço SINAPI</TableHead>
                  <TableHead className="w-32 text-right">Preço Médio</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {insumos.map((insumo) => {
                  const Icon = tipoIcons[insumo.tipo] || Package
                  return (
                    <TableRow key={insumo.id}>
                      <TableCell className="font-mono text-sm">
                        {insumo.codigo}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Icon className="h-4 w-4 text-slate-400" />
                          {insumo.nome}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={tipoColors[insumo.tipo]}>
                          {tipoLabels[insumo.tipo]}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-slate-500">
                        {insumo.categoria || '-'}
                      </TableCell>
                      <TableCell className="text-center">
                        {insumo.unidade}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatCurrency(insumo.precoSinapi)}
                      </TableCell>
                      <TableCell className="text-right font-medium">
                        {formatCurrency(insumo.precoMedio)}
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Footer */}
      {!loading && insumos.length > 0 && (
        <div className="text-sm text-slate-500 text-center">
          Exibindo {insumos.length} insumos • Base SINAPI atualizada
        </div>
      )}
    </div>
  )
}
