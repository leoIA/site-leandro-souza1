'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  Building2,
  LayoutDashboard,
  Calculator,
  Layers,
  Package,
  Calendar,
  FileText,
  Truck,
  DollarSign,
  Settings,
  LogOut,
  User,
  ChevronDown,
  Menu,
  X,
  Shield,
  Users,
  CreditCard,
  Bell,
  Search,
  HardHat,
  Bot,
  Sparkles
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

interface UserData {
  id: string
  nome: string
  email: string
  cargo: string | null
  permissao: string | null
  empresaId: string | null
  empresaNome?: string | null
}

const menuItems = [
  {
    titulo: 'Dashboard',
    href: '/dashboard',
    icon: LayoutDashboard
  },
  {
    titulo: 'Assistente IA',
    href: '/assistente-ia',
    icon: Bot,
    highlight: true
  },
  {
    titulo: 'Orçamentos',
    href: '/orcamentos',
    icon: Calculator
  },
  {
    titulo: 'Composições',
    href: '/composicoes',
    icon: Layers
  },
  {
    titulo: 'Insumos',
    href: '/insumos',
    icon: Package
  },
  {
    titulo: 'Cronogramas',
    href: '/cronogramas',
    icon: Calendar
  },
  {
    titulo: 'Diário de Obras',
    href: '/diario-obras',
    icon: FileText
  },
  {
    titulo: 'Fornecedores',
    href: '/fornecedores',
    icon: Truck
  },
  {
    titulo: 'Financeiro',
    href: '/financeiro',
    icon: DollarSign
  }
]

const adminMenuItems = [
  {
    titulo: 'Empresas',
    href: '/admin/empresas',
    icon: Building2
  },
  {
    titulo: 'Usuários',
    href: '/admin/usuarios',
    icon: Users
  },
  {
    titulo: 'Planos',
    href: '/admin/planos',
    icon: CreditCard
  },
  {
    titulo: 'Configurações IA',
    href: '/admin/ia',
    icon: Sparkles
  }
]

export default function DashboardLayout({
  children
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()
  const [user, setUser] = useState<UserData | null>(null)
  const [loading, setLoading] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    async function fetchUser() {
      try {
        const response = await fetch('/api/auth/me')
        if (response.ok) {
          const data = await response.json()
          setUser(data.user)
        } else {
          router.push('/login')
        }
      } catch (error) {
        router.push('/login')
      } finally {
        setLoading(false)
      }
    }
    fetchUser()
  }, [router])

  async function handleLogout() {
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
      router.push('/login')
      router.refresh()
    } catch (error) {
      console.error('Erro ao sair:', error)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto"></div>
          <p className="mt-4 text-slate-600">Carregando...</p>
        </div>
      </div>
    )
  }

  const isAdmin = user?.permissao === 'ADMIN_MASTER' || user?.permissao === 'ADMIN_EMPRESA'
  const isAdminMaster = user?.permissao === 'ADMIN_MASTER'

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Mobile Header */}
      <header className="lg:hidden fixed top-0 left-0 right-0 bg-white border-b z-50">
        <div className="flex items-center justify-between h-16 px-4">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 rounded-md hover:bg-slate-100"
          >
            {sidebarOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>

          <Link href="/dashboard" className="flex items-center gap-2">
            <Building2 className="h-7 w-7 text-emerald-600" />
            <span className="text-lg font-bold text-slate-900">ConstrutorPro</span>
          </Link>

          <Avatar className="h-8 w-8">
            <AvatarFallback className="bg-emerald-600 text-white text-sm">
              {user?.nome?.charAt(0) || 'U'}
            </AvatarFallback>
          </Avatar>
        </div>
      </header>

      {/* Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-40"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed top-0 left-0 z-50 h-full w-64 bg-white border-r transform transition-transform duration-200 lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="hidden lg:flex items-center gap-2 h-16 px-6 border-b">
            <Building2 className="h-8 w-8 text-emerald-600" />
            <span className="text-xl font-bold text-slate-900">ConstrutorPro</span>
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto py-4">
            <div className="px-3 space-y-1">
              {menuItems.map((item) => {
                const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={cn(
                      'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'text-slate-600 hover:bg-slate-100',
                      item.highlight && !isActive && 'bg-gradient-to-r from-emerald-50 to-blue-50 text-emerald-700 border border-emerald-200'
                    )}
                  >
                    <item.icon className="h-5 w-5" />
                    {item.titulo}
                    {item.highlight && (
                      <Sparkles className="h-3 w-3 ml-auto text-emerald-500" />
                    )}
                  </Link>
                )
              })}
            </div>

            {/* Admin Section */}
            {isAdmin && (
              <div className="mt-6">
                <div className="px-6 mb-2">
                  <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Administração
                  </h3>
                </div>
                <div className="px-3 space-y-1">
                  {adminMenuItems.filter(item => 
                    isAdminMaster || item.href !== '/admin/planos'
                  ).map((item) => {
                    const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setSidebarOpen(false)}
                        className={cn(
                          'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                          isActive
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'text-slate-600 hover:bg-slate-100'
                        )}
                      >
                        <item.icon className="h-5 w-5" />
                        {item.titulo}
                      </Link>
                    )
                  })}
                </div>
              </div>
            )}
          </nav>

          {/* User Section */}
          <div className="border-t p-4">
            <div className="flex items-center gap-3">
              <Avatar className="h-10 w-10">
                <AvatarFallback className="bg-emerald-600 text-white">
                  {user?.nome?.charAt(0) || 'U'}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-900 truncate">
                  {user?.nome}
                </p>
                <p className="text-xs text-slate-500 truncate">
                  {user?.cargo || user?.permissao}
                </p>
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <ChevronDown className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuLabel>Minha Conta</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>
                    <User className="h-4 w-4 mr-2" />
                    Perfil
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Settings className="h-4 w-4 mr-2" />
                    Configurações
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="text-red-600">
                    <LogOut className="h-4 w-4 mr-2" />
                    Sair
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
            {user?.empresaNome && (
              <div className="mt-3 px-2 py-1.5 bg-slate-100 rounded text-xs text-slate-600">
                {user.empresaNome}
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="lg:ml-64 min-h-screen pt-16 lg:pt-0">
        {/* Top Header */}
        <header className="hidden lg:flex items-center justify-between h-16 px-6 bg-white border-b">
          <div className="flex items-center gap-4 flex-1">
            <div className="relative max-w-md w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Buscar orçamentos, composições..."
                className="pl-10 bg-slate-50 border-0"
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="h-5 w-5 text-slate-500" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
            </Button>

            {user?.permissao === 'ADMIN_MASTER' && (
              <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
                <Shield className="h-3 w-3 mr-1" />
                Admin Master
              </Badge>
            )}
          </div>
        </header>

        {/* Page Content */}
        <div className="p-6">
          {children}
        </div>
      </main>
    </div>
  )
}
