'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { 
  Building2, 
  Calculator, 
  BarChart3, 
  Users, 
  CheckCircle, 
  ArrowRight, 
  Phone, 
  Mail, 
  MapPin,
  Menu,
  X,
  Zap,
  Shield,
  TrendingUp,
  FileText,
  Calendar,
  HardHat
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

export default function LandingPage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const planos = [
    {
      nome: 'Plano Gratuito',
      codigo: 'GRATUITO',
      preco: 0,
      descricao: 'Ideal para começar a utilizar o sistema',
      recursos: [
        '1 orçamento por mês',
        '1 usuário',
        'Base SINAPI básica',
        'Suporte por email'
      ],
      destaque: false
    },
    {
      nome: 'Plano Profissional',
      codigo: 'PROFISSIONAL',
      preco: 97,
      descricao: 'Perfeito para orçamentistas e pequenas construtoras',
      recursos: [
        'Orçamentos ilimitados',
        '3 usuários',
        'Base SINAPI completa',
        'Relatórios em PDF',
        'Suporte prioritário'
      ],
      destaque: true
    },
    {
      nome: 'Plano Empresa',
      codigo: 'EMPRESA',
      preco: 297,
      descricao: 'Completo para gestão de obras e planejamento',
      recursos: [
        'Orçamentos ilimitados',
        '10 usuários',
        'Gráfico de Gantt',
        'Módulo de compras',
        'Fluxo de caixa',
        'Suporte dedicado'
      ],
      destaque: false
    },
    {
      nome: 'Plano Corporativo',
      codigo: 'CORPORATIVO',
      preco: 597,
      descricao: 'Solução completa para grandes construtoras',
      recursos: [
        'Tudo do plano Empresa',
        'Usuários ilimitados',
        'Módulo de licitações',
        'API de integração',
        'Treinamento presencial',
        'Consultor dedicado'
      ],
      destaque: false
    }
  ]

  const funcionalidades = [
    {
      icon: Calculator,
      titulo: 'Orçamento Preciso',
      descricao: 'Crie orçamentos detalhados com base SINAPI atualizada. Calcule BDI automaticamente e gere relatórios profissionais.'
    },
    {
      icon: Calendar,
      titulo: 'Planejamento de Obras',
      descricao: 'Elabore cronogramas físicos-financeiros com gráfico de Gantt. Acompanhe o progresso em tempo real.'
    },
    {
      icon: FileText,
      titulo: 'Diário de Obras',
      descricao: 'Registre diariamente as atividades da obra. Controle mão de obra, materiais e ocorrências.'
    },
    {
      icon: TrendingUp,
      titulo: 'Fluxo de Caixa',
      descricao: 'Controle financeiro completo com previsão de receitas e despesas. Tome decisões baseadas em dados.'
    },
    {
      icon: Users,
      titulo: 'Gestão de Equipe',
      descricao: 'Gerencie usuários e permissões. Controle o acesso às informações por função.'
    },
    {
      icon: Shield,
      titulo: 'Segurança Total',
      descricao: 'Seus dados protegidos com criptografia. Backups automáticos e recuperação de dados.'
    }
  ]

  const depoimentos = [
    {
      nome: 'Carlos Silva',
      cargo: 'Diretor - Construtora ABC',
      texto: 'O sistema revolucionou nossa forma de trabalhar. Reduzimos o tempo de elaboração de orçamentos em 60%.',
      empresa: 'Construtora ABC'
    },
    {
      nome: 'Maria Santos',
      cargo: 'Engenheira Civil',
      texto: 'A integração com SINAPI é perfeita. Agora temos confiabilidade nos nossos orçamentos.',
      empresa: 'MS Engenharia'
    },
    {
      nome: 'João Oliveira',
      cargo: 'Orçamentista',
      texto: 'Sistema intuitivo e completo. O suporte é excelente e sempre responde rapidamente.',
      empresa: 'Oliveira Construções'
    }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 bg-white/95 backdrop-blur-sm z-50 border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <Building2 className="h-8 w-8 text-emerald-600" />
              <span className="text-xl font-bold text-slate-900">ConstrutorPro</span>
            </div>

            {/* Desktop Menu */}
            <nav className="hidden md:flex items-center gap-8">
              <a href="#funcionalidades" className="text-slate-600 hover:text-emerald-600 transition-colors">
                Funcionalidades
              </a>
              <a href="#planos" className="text-slate-600 hover:text-emerald-600 transition-colors">
                Planos
              </a>
              <a href="#depoimentos" className="text-slate-600 hover:text-emerald-600 transition-colors">
                Depoimentos
              </a>
              <Link href="/login">
                <Button variant="outline" className="mr-2">Entrar</Button>
              </Link>
              <Link href="/register">
                <Button className="bg-emerald-600 hover:bg-emerald-700">
                  Começar Grátis
                </Button>
              </Link>
            </nav>

            {/* Mobile Menu Button */}
            <button 
              className="md:hidden p-2"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden bg-white border-t py-4">
            <nav className="flex flex-col gap-4 px-4">
              <a href="#funcionalidades" className="text-slate-600 hover:text-emerald-600 transition-colors">
                Funcionalidades
              </a>
              <a href="#planos" className="text-slate-600 hover:text-emerald-600 transition-colors">
                Planos
              </a>
              <a href="#depoimentos" className="text-slate-600 hover:text-emerald-600 transition-colors">
                Depoimentos
              </a>
              <div className="flex flex-col gap-2 pt-4 border-t">
                <Link href="/login">
                  <Button variant="outline" className="w-full">Entrar</Button>
                </Link>
                <Link href="/register">
                  <Button className="w-full bg-emerald-600 hover:bg-emerald-700">
                    Começar Grátis
                  </Button>
                </Link>
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-4xl mx-auto">
            <Badge className="mb-6 bg-emerald-100 text-emerald-800 hover:bg-emerald-100">
              <Zap className="h-3 w-3 mr-1" />
              Sistema completo para construtoras
            </Badge>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-slate-900 mb-6">
              Orçamento, Planejamento e{' '}
              <span className="text-emerald-600">Gestão de Obras</span>{' '}
              em um só lugar
            </h1>
            <p className="text-xl text-slate-600 mb-8 max-w-2xl mx-auto">
              Sistema SaaS completo para construtoras brasileiras. 
              Elabore orçamentos com base SINAPI, planeje obras e gerencie seu negócio de forma eficiente.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/register">
                <Button size="lg" className="bg-emerald-600 hover:bg-emerald-700 w-full sm:w-auto">
                  Começar Gratuitamente
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <a href="#funcionalidades">
                <Button size="lg" variant="outline" className="w-full sm:w-auto">
                  Conhecer Funcionalidades
                </Button>
              </a>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-16 max-w-4xl mx-auto">
            {[
              { valor: '500+', label: 'Empresas Ativas' },
              { valor: '10.000+', label: 'Orçamentos Criados' },
              { valor: 'R$ 2Bi+', label: 'Em Obras Orçadas' },
              { valor: '98%', label: 'Satisfação' }
            ].map((stat, index) => (
              <div key={index} className="text-center p-4">
                <div className="text-3xl font-bold text-emerald-600">{stat.valor}</div>
                <div className="text-slate-600">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Funcionalidades Section */}
      <section id="funcionalidades" className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-4">
              Tudo que você precisa para gerenciar obras
            </h2>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">
              Funcionalidades completas desenvolvidas especialmente para o mercado brasileiro de construção civil.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {funcionalidades.map((func, index) => (
              <Card key={index} className="border-0 shadow-lg hover:shadow-xl transition-shadow">
                <CardHeader>
                  <func.icon className="h-10 w-10 text-emerald-600 mb-2" />
                  <CardTitle>{func.titulo}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-slate-600">{func.descricao}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Planos Section */}
      <section id="planos" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-4">
              Planos para todos os tamanhos de empresa
            </h2>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">
              Escolha o plano ideal para sua construtora. Comece gratuitamente e escale conforme sua necessidade.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {planos.map((plano) => (
              <Card 
                key={plano.codigo} 
                className={`relative ${plano.destaque ? 'border-2 border-emerald-500 shadow-xl' : 'border shadow-lg'}`}
              >
                {plano.destaque && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <Badge className="bg-emerald-500 text-white">Mais Popular</Badge>
                  </div>
                )}
                <CardHeader className="text-center">
                  <CardTitle className="text-xl">{plano.nome}</CardTitle>
                  <div className="mt-4">
                    <span className="text-4xl font-bold text-slate-900">
                      {plano.preco === 0 ? 'Grátis' : `R$ ${plano.preco}`}
                    </span>
                    {plano.preco > 0 && (
                      <span className="text-slate-500">/mês</span>
                    )}
                  </div>
                  <CardDescription className="mt-2">{plano.descricao}</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {plano.recursos.map((recurso, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <CheckCircle className="h-5 w-5 text-emerald-500 flex-shrink-0 mt-0.5" />
                        <span className="text-slate-600">{recurso}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
                <CardFooter>
                  <Link href="/register" className="w-full">
                    <Button 
                      className={`w-full ${plano.destaque ? 'bg-emerald-600 hover:bg-emerald-700' : ''}`}
                      variant={plano.destaque ? 'default' : 'outline'}
                    >
                      {plano.preco === 0 ? 'Começar Grátis' : 'Escolher Plano'}
                    </Button>
                  </Link>
                </CardFooter>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Depoimentos Section */}
      <section id="depoimentos" className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-4">
              O que nossos clientes dizem
            </h2>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">
              Empresas de todo o Brasil já transformaram sua gestão com o ConstrutorPro.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {depoimentos.map((dep, index) => (
              <Card key={index} className="border-0 shadow-lg">
                <CardContent className="pt-6">
                  <p className="text-slate-600 italic mb-4">"{dep.texto}"</p>
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-full bg-emerald-100 flex items-center justify-center">
                      <span className="text-emerald-600 font-semibold text-lg">
                        {dep.nome.charAt(0)}
                      </span>
                    </div>
                    <div>
                      <div className="font-semibold text-slate-900">{dep.nome}</div>
                      <div className="text-sm text-slate-500">{dep.cargo}</div>
                      <div className="text-sm text-emerald-600">{dep.empresa}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-emerald-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Pronto para transformar sua construtora?
          </h2>
          <p className="text-xl text-emerald-100 mb-8">
            Comece gratuitamente hoje mesmo. Sem compromisso, sem cartão de crédito.
          </p>
          <Link href="/register">
            <Button size="lg" className="bg-white text-emerald-600 hover:bg-emerald-50">
              Criar Conta Gratuita
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Building2 className="h-8 w-8 text-emerald-500" />
                <span className="text-xl font-bold">ConstrutorPro</span>
              </div>
              <p className="text-slate-400">
                Sistema completo para gestão de obras da construção civil brasileira.
              </p>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Produto</h4>
              <ul className="space-y-2 text-slate-400">
                <li><a href="#funcionalidades" className="hover:text-white transition-colors">Funcionalidades</a></li>
                <li><a href="#planos" className="hover:text-white transition-colors">Planos e Preços</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Base SINAPI</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Integrações</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Empresa</h4>
              <ul className="space-y-2 text-slate-400">
                <li><a href="#" className="hover:text-white transition-colors">Sobre Nós</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Blog</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Carreiras</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Contato</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Contato</h4>
              <ul className="space-y-2 text-slate-400">
                <li className="flex items-center gap-2">
                  <Phone className="h-4 w-4" />
                  (11) 99999-9999
                </li>
                <li className="flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  contato@construtorpro.com.br
                </li>
                <li className="flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  São Paulo, SP
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-slate-800 mt-8 pt-8 text-center text-slate-400">
            <p>© 2024 ConstrutorPro. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
