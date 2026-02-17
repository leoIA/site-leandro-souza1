'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeft,
  Building2,
  Phone,
  Mail,
  MapPin,
  Star,
  FileText,
  Calendar,
  DollarSign,
  Edit,
  Trash2,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Loader2,
  TrendingUp
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Progress } from '@/components/ui/progress'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table'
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
import { toast } from 'sonner'

interface Cotacao {
  id: string
  dataSolicitacao: string
  dataResposta: string | null
  status: string
  valorTotal: number
  observacoes: string | null
  orcamento: {
    obraNome: string
  } | null
}

interface FornecedorDetail {
  id: string
  nomeFantasia: string
  razaoSocial: string | null
  cnpj: string | null
  contato: string | null
  email: string | null
  telefone: string | null
  endereco: string | null
  cidade: string | null
  estado: string | null
  observacoes: string | null
  status: string
  createdAt: string
  empresa: {
    nome: string
    cnpj: string | null
    email: string | null
  }
  cotacoes: Cotacao[]
  cotacoesStats: {
    total: number
    aprovadas: number
    pendentes: number
    valorTotal: number
  }
}

// Format CNPJ: 00.000.000/0000-00
function formatCNPJ(value: string | null): string {
  if (!value) return '-'
  const numbers = value.replace(/\D/g, '').slice(0, 14)
  return numbers
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1/$2')
    .replace(/(\d{4})(\d)/, '$1-$2')
}

// Format phone: (00) 00000-0000
function formatPhone(value: string | null): string {
  if (!value) return '-'
  const numbers = value.replace(/\D/g, '').slice(0, 11)
  if (numbers.length <= 10) {
    return numbers
      .replace(/^(\d{2})(\d)/, '($1) $2')
      .replace(/(\d{4})(\d)/, '$1-$2')
  }
  return numbers
    .replace(/^(\d{2})(\d)/, '($1) $2')
    .replace(/(\d{5})(\d)/, '$1-$2')
}

// Format currency
function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value)
}

// Format date
function formatDate(dateString: string | null): string {
  if (!dateString) return '-'
  return new Date(dateString).toLocaleDateString('pt-BR')
}

// Status badge styles
const statusStyles: Record<string, string> = {
  'ativo': 'bg-emerald-100 text-emerald-700',
  'inativo': 'bg-slate-100 text-slate-600'
}

const cotacaoStatusStyles: Record<string, { style: string; label: string; icon: typeof CheckCircle }> = {
  'solicitada': { style: 'bg-blue-100 text-blue-700', label: 'Solicitada', icon: Clock },
  'recebida': { style: 'bg-amber-100 text-amber-700', label: 'Recebida', icon: AlertCircle },
  'aprovada': { style: 'bg-emerald-100 text-emerald-700', label: 'Aprovada', icon: CheckCircle },
  'rejeitada': { style: 'bg-red-100 text-red-700', label: 'Rejeitada', icon: XCircle }
}

// Calculate rating based on approved cotacoes
function calculateRating(stats: { total: number; aprovadas: number; valorTotal: number }): number {
  if (stats.total === 0) return 0
  const approvalRate = stats.aprovadas / stats.total
  // Base rating on approval rate: 0% = 1 star, 100% = 5 stars
  return Math.round(1 + (approvalRate * 4))
}

export default function FornecedorDetailPage() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string
  
  const [fornecedor, setFornecedor] = useState<FornecedorDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    async function fetchFornecedor() {
      setLoading(true)
      try {
        const response = await fetch(`/api/fornecedores/${id}`)
        if (response.ok) {
          const data = await response.json()
          setFornecedor(data)
        } else {
          toast.error('Fornecedor não encontrado')
          router.push('/fornecedores')
        }
      } catch (error) {
        console.error('Erro ao carregar fornecedor:', error)
        toast.error('Erro ao carregar fornecedor')
      } finally {
        setLoading(false)
      }
    }
    
    if (id) {
      fetchFornecedor()
    }
  }, [id, router])

  const handleDelete = async () => {
    setDeleting(true)
    try {
      const response = await fetch(`/api/fornecedores/${id}`, {
        method: 'DELETE'
      })
      
      if (response.ok) {
        toast.success('Fornecedor excluído com sucesso')
        router.push('/fornecedores')
      } else {
        const error = await response.json()
        toast.error(error.error || 'Erro ao excluir fornecedor')
      }
    } catch (error) {
      console.error('Erro ao excluir fornecedor:', error)
      toast.error('Erro ao excluir fornecedor')
    } finally {
      setDeleting(false)
      setDeleteDialogOpen(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
      </div>
    )
  }

  if (!fornecedor) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <Building2 className="h-16 w-16 text-slate-300 mb-4" />
        <h2 className="text-xl font-semibold text-slate-900 mb-2">Fornecedor não encontrado</h2>
        <Button asChild>
          <Link href="/fornecedores">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Voltar para Fornecedores
          </Link>
        </Button>
      </div>
    )
  }

  const rating = calculateRating(fornecedor.cotacoesStats)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="flex items-start gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/fornecedores">
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </Button>
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-2xl font-bold text-slate-900">{fornecedor.nomeFantasia}</h1>
              <Badge className={statusStyles[fornecedor.status]}>
                {fornecedor.status === 'ativo' ? 'Ativo' : 'Inativo'}
              </Badge>
            </div>
            {fornecedor.razaoSocial && (
              <p className="text-slate-500">{fornecedor.razaoSocial}</p>
            )}
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link href={`/fornecedores/${fornecedor.id}/edit`}>
              <Edit className="h-4 w-4 mr-2" />
              Editar
            </Link>
          </Button>
          <Button 
            variant="outline" 
            className="text-red-600 hover:text-red-700 hover:bg-red-50"
            onClick={() => setDeleteDialogOpen(true)}
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Excluir
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-blue-100">
                <FileText className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Total Cotações</p>
                <p className="text-2xl font-bold">{fornecedor.cotacoesStats.total}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-emerald-100">
                <CheckCircle className="h-6 w-6 text-emerald-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Aprovadas</p>
                <p className="text-2xl font-bold">{fornecedor.cotacoesStats.aprovadas}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-amber-100">
                <Clock className="h-6 w-6 text-amber-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Pendentes</p>
                <p className="text-2xl font-bold">{fornecedor.cotacoesStats.pendentes}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-purple-100">
                <DollarSign className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Valor Total</p>
                <p className="text-2xl font-bold">{formatCurrency(fornecedor.cotacoesStats.valorTotal)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Company Info */}
        <div className="lg:col-span-1 space-y-6">
          {/* Main Info Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                Informações da Empresa
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1">
                <p className="text-sm text-slate-500">CNPJ</p>
                <p className="font-mono">{formatCNPJ(fornecedor.cnpj)}</p>
              </div>
              
              <Separator />
              
              <div className="space-y-1">
                <p className="text-sm text-slate-500">Empresa</p>
                <p>{fornecedor.empresa.nome}</p>
              </div>
              
              <div className="space-y-1">
                <p className="text-sm text-slate-500">Cadastrado em</p>
                <p className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-slate-400" />
                  {formatDate(fornecedor.createdAt)}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Contact Info Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Phone className="h-5 w-5" />
                Contato
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {fornecedor.contato && (
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-slate-100">
                    <Star className="h-4 w-4 text-slate-600" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Pessoa de Contato</p>
                    <p>{fornecedor.contato}</p>
                  </div>
                </div>
              )}
              
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-slate-100">
                  <Phone className="h-4 w-4 text-slate-600" />
                </div>
                <div>
                  <p className="text-sm text-slate-500">Telefone</p>
                  <p className="font-mono">{formatPhone(fornecedor.telefone)}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-slate-100">
                  <Mail className="h-4 w-4 text-slate-600" />
                </div>
                <div>
                  <p className="text-sm text-slate-500">E-mail</p>
                  <p>{fornecedor.email || '-'}</p>
                </div>
              </div>
              
              <Separator />
              
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-slate-100">
                  <MapPin className="h-4 w-4 text-slate-600" />
                </div>
                <div>
                  <p className="text-sm text-slate-500">Endereço</p>
                  <p>{fornecedor.endereco || '-'}</p>
                  <p>
                    {fornecedor.cidade}
                    {fornecedor.cidade && fornecedor.estado ? ' - ' : ''}
                    {fornecedor.estado}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Rating Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Avaliação
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-2">
                {fornecedor.cotacoesStats.total > 0 ? (
                  <>
                    <div className="flex">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`h-5 w-5 ${
                            star <= rating 
                              ? 'fill-amber-400 text-amber-400' 
                              : 'text-slate-300'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-lg font-semibold">{rating}/5</span>
                  </>
                ) : (
                  <span className="text-slate-500">Sem avaliações</span>
                )}
              </div>
              
              {fornecedor.cotacoesStats.total > 0 && (
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Taxa de Aprovação</span>
                    <span className="font-medium">
                      {Math.round((fornecedor.cotacoesStats.aprovadas / fornecedor.cotacoesStats.total) * 100)}%
                    </span>
                  </div>
                  <Progress 
                    value={(fornecedor.cotacoesStats.aprovadas / fornecedor.cotacoesStats.total) * 100} 
                    className="h-2"
                  />
                </div>
              )}
              
              <div className="text-sm text-slate-500">
                Baseado em {fornecedor.cotacoesStats.total} cotação(ões)
              </div>
            </CardContent>
          </Card>

          {/* Observations Card */}
          {fornecedor.observacoes && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Observações</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-slate-600 whitespace-pre-wrap">
                  {fornecedor.observacoes}
                </p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Cotacoes History */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Histórico de Cotações
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {fornecedor.cotacoes.length === 0 ? (
                <div className="p-8 text-center">
                  <FileText className="h-12 w-12 mx-auto mb-3 text-slate-300" />
                  <p className="text-slate-500">Nenhuma cotação registrada</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-slate-50">
                        <TableHead>Obra</TableHead>
                        <TableHead>Data Solicitação</TableHead>
                        <TableHead>Data Resposta</TableHead>
                        <TableHead>Valor Total</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {fornecedor.cotacoes.map((cotacao) => {
                        const statusInfo = cotacaoStatusStyles[cotacao.status] || cotacaoStatusStyles['solicitada']
                        const StatusIcon = statusInfo.icon
                        
                        return (
                          <TableRow key={cotacao.id} className="hover:bg-slate-50">
                            <TableCell>
                              {cotacao.orcamento?.obraNome || '-'}
                            </TableCell>
                            <TableCell>{formatDate(cotacao.dataSolicitacao)}</TableCell>
                            <TableCell>{formatDate(cotacao.dataResposta)}</TableCell>
                            <TableCell className="font-medium">
                              {formatCurrency(cotacao.valorTotal)}
                            </TableCell>
                            <TableCell>
                              <Badge className={statusInfo.style}>
                                <StatusIcon className="h-3 w-3 mr-1" />
                                {statusInfo.label}
                              </Badge>
                            </TableCell>
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Delete Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir Fornecedor</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir <strong>{fornecedor.nomeFantasia}</strong>?
              Esta ação não pode ser desfeita.
              <br /><br />
              <span className="text-amber-600 text-sm">
                Fornecedores com cotações vinculadas não podem ser excluídos. Inative o fornecedor em vez de excluir.
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleting}
              className="bg-red-600 hover:bg-red-700"
            >
              {deleting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
