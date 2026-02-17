'use client'

import { useEffect, useState } from 'react'
import {
  CreditCard,
  Check,
  X,
  Edit,
  Star,
  Users,
  Calculator,
  Calendar,
  FileText
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'

interface Plano {
  id: string
  nome: string
  codigo: string
  valorMensal: number
  valorAnual: number
  descricao: string
  recursosJson: string
  ordem: number
  destaque: boolean
  status: string
}

interface Recursos {
  orcamentos: number | string
  usuarios: number | string
  sinapi: string
  suporte: string
  relatorios: boolean
  gantt: boolean
  compras: boolean
  licitacoes: boolean
}

export default function AdminPlanosPage() {
  const [planos, setPlanos] = useState<Plano[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchPlanos() {
      setLoading(true)
      try {
        const response = await fetch('/api/planos')
        if (response.ok) {
          const data = await response.json()
          setPlanos(data.data || data)
        }
      } catch (error) {
        console.error('Erro ao carregar planos:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchPlanos()
  }, [])

  function formatCurrency(value: number) {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value)
  }

  function parseRecursos(recursosJson: string): Recursos {
    try {
      return JSON.parse(recursosJson)
    } catch {
      return {
        orcamentos: 0,
        usuarios: 0,
        sinapi: '',
        suporte: '',
        relatorios: false,
        gantt: false,
        compras: false,
        licitacoes: false
      }
    }
  }

  const featureLabels: Record<string, { label: string; icon: typeof Calculator }> = {
    'orcamentos': { label: 'Orçamentos', icon: Calculator },
    'usuarios': { label: 'Usuários', icon: Users },
    'sinapi': { label: 'Base SINAPI', icon: FileText },
    'relatorios': { label: 'Relatórios PDF/Excel', icon: FileText },
    'gantt': { label: 'Cronograma Gantt', icon: Calendar },
    'compras': { label: 'Gestão de Compras', icon: CreditCard },
    'licitacoes': { label: 'Módulo Licitações', icon: FileText }
  }

  const suporteLabels: Record<string, string> = {
    'email': 'Suporte por email',
    'email+chat': 'Suporte email e chat',
    'prioritario': 'Suporte prioritário',
    'dedicado': 'Suporte dedicado'
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Planos e Preços</h1>
          <p className="text-slate-500">Gerencie os planos de assinatura da plataforma</p>
        </div>
      </div>

      {/* Plans Grid */}
      {loading ? (
        <div className="p-8 text-center text-slate-500">
          Carregando planos...
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {planos.map((plano) => {
            const recursos = parseRecursos(plano.recursosJson)
            return (
              <Card
                key={plano.id}
                className={`relative ${plano.destaque ? 'border-2 border-emerald-500 shadow-xl' : ''}`}
              >
                {plano.destaque && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <Badge className="bg-emerald-500 text-white">
                      <Star className="h-3 w-3 mr-1" />
                      Mais Popular
                    </Badge>
                  </div>
                )}
                <CardHeader className="text-center">
                  <CardTitle className="text-xl">{plano.nome}</CardTitle>
                  <div className="mt-4">
                    <span className="text-4xl font-bold text-slate-900">
                      {plano.valorMensal === 0 ? 'Grátis' : formatCurrency(plano.valorMensal)}
                    </span>
                    {plano.valorMensal > 0 && (
                      <span className="text-slate-500">/mês</span>
                    )}
                  </div>
                  <CardDescription className="mt-2">
                    {plano.descricao}
                  </CardDescription>
                  {plano.valorAnual > 0 && (
                    <p className="text-sm text-emerald-600 font-medium">
                      Anual: {formatCurrency(plano.valorAnual)}/ano
                    </p>
                  )}
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    <li className="flex items-center gap-2">
                      <Check className="h-5 w-5 text-emerald-500 flex-shrink-0" />
                      <span className="text-slate-600">
                        {recursos.orcamentos === 'ilimitado' 
                          ? 'Orçamentos ilimitados' 
                          : `${recursos.orcamentos} orçamento${recursos.orcamentos !== 1 ? 's' : ''}`}
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-5 w-5 text-emerald-500 flex-shrink-0" />
                      <span className="text-slate-600">
                        {recursos.usuarios === 'ilimitado'
                          ? 'Usuários ilimitados'
                          : `Até ${recursos.usuarios} usuários`}
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-5 w-5 text-emerald-500 flex-shrink-0" />
                      <span className="text-slate-600">
                        Base SINAPI {recursos.sinapi}
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-5 w-5 text-emerald-500 flex-shrink-0" />
                      <span className="text-slate-600">
                        {suporteLabels[recursos.suporte] || recursos.suporte}
                      </span>
                    </li>

                    {recursos.relatorios && (
                      <li className="flex items-center gap-2">
                        <Check className="h-5 w-5 text-emerald-500 flex-shrink-0" />
                        <span className="text-slate-600">Relatórios PDF/Excel</span>
                      </li>
                    )}
                    {recursos.gantt && (
                      <li className="flex items-center gap-2">
                        <Check className="h-5 w-5 text-emerald-500 flex-shrink-0" />
                        <span className="text-slate-600">Cronograma Gantt</span>
                      </li>
                    )}
                    {recursos.compras && (
                      <li className="flex items-center gap-2">
                        <Check className="h-5 w-5 text-emerald-500 flex-shrink-0" />
                        <span className="text-slate-600">Gestão de Compras</span>
                      </li>
                    )}
                    {recursos.licitacoes && (
                      <li className="flex items-center gap-2">
                        <Check className="h-5 w-5 text-emerald-500 flex-shrink-0" />
                        <span className="text-slate-600">Módulo Licitações</span>
                      </li>
                    )}
                  </ul>
                </CardContent>
                <CardFooter className="flex gap-2">
                  <Button variant="outline" size="sm" className="flex-1">
                    <Edit className="h-4 w-4 mr-2" />
                    Editar
                  </Button>
                  <Switch
                    checked={plano.status === 'ativo'}
                    aria-label="Ativar/Desativar plano"
                  />
                </CardFooter>
              </Card>
            )
          })}
        </div>
      )}

      {/* Additional Info */}
      <Card>
        <CardHeader>
          <CardTitle>Informações dos Planos</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="p-4 bg-slate-50 rounded-lg">
              <h4 className="font-medium mb-2">Teste Gratuito</h4>
              <p className="text-sm text-slate-600">
                Todos os planos pagos oferecem 7 dias de teste gratuito. 
                O cliente pode cancelar a qualquer momento.
              </p>
            </div>
            <div className="p-4 bg-slate-50 rounded-lg">
              <h4 className="font-medium mb-2">Desconto Anual</h4>
              <p className="text-sm text-slate-600">
                Planos anuais recebem aproximadamente 17% de desconto 
                em relação ao pagamento mensal.
              </p>
            </div>
            <div className="p-4 bg-slate-50 rounded-lg">
              <h4 className="font-medium mb-2">Upgrade/Downgrade</h4>
              <p className="text-sm text-slate-600">
                O cliente pode fazer upgrade a qualquer momento. 
                Downgrade é aplicado no próximo ciclo.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
