'use client'

import { useEffect, useState } from 'react'
import {
  Search,
  Plus,
  MoreHorizontal,
  Eye,
  Edit,
  Trash2,
  User,
  Mail,
  Shield,
  Calendar,
  Building2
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'

interface Usuario {
  id: string
  nome: string
  email: string
  cargo: string | null
  status: string
  ultimoAcesso: string | null
  createdAt: string
  empresa?: {
    nome: string
  }
  permissao?: {
    nome: string
  }
}

const cargoColors: Record<string, string> = {
  'Administrador': 'bg-purple-100 text-purple-700',
  'Orçamentista': 'bg-blue-100 text-blue-700',
  'Engenheiro': 'bg-amber-100 text-amber-700',
  'Financeiro': 'bg-emerald-100 text-emerald-700'
}

const permissaoLabels: Record<string, string> = {
  'ADMIN_MASTER': 'Admin Master',
  'ADMIN_EMPRESA': 'Admin Empresa',
  'ORCAMENTISTA': 'Orçamentista',
  'ENGENHEIRO': 'Engenheiro',
  'FINANCEIRO': 'Financeiro'
}

export default function AdminUsuariosPage() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [permissaoFilter, setPermissaoFilter] = useState<string>('')

  useEffect(() => {
    async function fetchUsuarios() {
      setLoading(true)
      try {
        const params = new URLSearchParams()
        params.set('limit', '50')
        if (permissaoFilter) params.set('permissao', permissaoFilter)
        if (search) params.set('search', search)

        const response = await fetch(`/api/usuarios?${params}`)
        if (response.ok) {
          const data = await response.json()
          setUsuarios(data.data || [])
        }
      } catch (error) {
        console.error('Erro ao carregar usuários:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchUsuarios()
  }, [permissaoFilter])

  function formatDate(date: string | null) {
    if (!date) return 'Nunca'
    return new Date(date).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Usuários</h1>
          <p className="text-slate-500">Gerencie os usuários da plataforma</p>
        </div>
        <Button className="bg-emerald-600 hover:bg-emerald-700">
          <Plus className="h-4 w-4 mr-2" />
          Novo Usuário
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-blue-100">
                <User className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Total de Usuários</p>
                <p className="text-2xl font-bold">{usuarios.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-emerald-100">
                <Shield className="h-6 w-6 text-emerald-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Admin Masters</p>
                <p className="text-2xl font-bold">
                  {usuarios.filter(u => u.permissao?.nome === 'ADMIN_MASTER').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-purple-100">
                <Building2 className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Admins Empresa</p>
                <p className="text-2xl font-bold">
                  {usuarios.filter(u => u.permissao?.nome === 'ADMIN_EMPRESA').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-amber-100">
                <Calendar className="h-6 w-6 text-amber-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Ativos Hoje</p>
                <p className="text-2xl font-bold">
                  {usuarios.filter(u => {
                    if (!u.ultimoAcesso) return false
                    const today = new Date().toDateString()
                    return new Date(u.ultimoAcesso).toDateString() === today
                  }).length}
                </p>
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
                placeholder="Buscar por nome ou email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={permissaoFilter} onValueChange={setPermissaoFilter}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Todas permissões" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Todas permissões</SelectItem>
                <SelectItem value="ADMIN_MASTER">Admin Master</SelectItem>
                <SelectItem value="ADMIN_EMPRESA">Admin Empresa</SelectItem>
                <SelectItem value="ORCAMENTISTA">Orçamentista</SelectItem>
                <SelectItem value="ENGENHEIRO">Engenheiro</SelectItem>
                <SelectItem value="FINANCEIRO">Financeiro</SelectItem>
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
              Carregando usuários...
            </div>
          ) : usuarios.length === 0 ? (
            <div className="p-12 text-center">
              <User className="h-12 w-12 mx-auto mb-4 text-slate-300" />
              <h3 className="text-lg font-medium text-slate-900 mb-2">
                Nenhum usuário encontrado
              </h3>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Usuário</TableHead>
                  <TableHead>Empresa</TableHead>
                  <TableHead>Permissão</TableHead>
                  <TableHead>Cargo</TableHead>
                  <TableHead>Último Acesso</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-12"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {usuarios.map((usuario) => (
                  <TableRow key={usuario.id} className="group">
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-emerald-100 flex items-center justify-center">
                          <span className="text-emerald-600 font-semibold">
                            {usuario.nome.charAt(0)}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium text-slate-900">{usuario.nome}</p>
                          <p className="text-sm text-slate-500">{usuario.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{usuario.empresa?.nome || '-'}</TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {permissaoLabels[usuario.permissao?.nome || ''] || usuario.permissao?.nome}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={cargoColors[usuario.cargo || ''] || 'bg-slate-100 text-slate-700'}>
                        {usuario.cargo || '-'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-slate-500">
                      {formatDate(usuario.ultimoAcesso)}
                    </TableCell>
                    <TableCell>
                      <Badge className={usuario.status === 'ativo' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-700'}>
                        {usuario.status === 'ativo' ? 'Ativo' : 'Inativo'}
                      </Badge>
                    </TableCell>
                    <TableCell>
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
                          <DropdownMenuItem>
                            <Eye className="h-4 w-4 mr-2" />
                            Visualizar
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Edit className="h-4 w-4 mr-2" />
                            Editar
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="text-red-600">
                            <Trash2 className="h-4 w-4 mr-2" />
                            Excluir
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
