'use client'

import { useEffect, useState } from 'react'
import {
  Bot,
  Plus,
  Edit,
  Trash2,
  Power,
  PowerOff,
  Settings,
  Zap,
  Clock,
  Activity,
  MessageSquare,
  Token
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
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

interface AIConfig {
  id: string
  nome: string
  provider: string
  modelo: string
  temperatura: number
  maxTokens: number
  especialidade: string | null
  prioridade: number
  ativo: boolean
  systemPrompt: string | null
  createdAt: string
}

interface Stats {
  totalCalls: number
  totalTokens: number
  avgTime: number
}

const PROVIDERS = [
  { value: 'glm', label: 'GLM (Zhipu AI)', free: true },
  { value: 'groq', label: 'Groq', free: true },
  { value: 'gemini', label: 'Google Gemini', free: true },
  { value: 'huggingface', label: 'HuggingFace', free: true },
  { value: 'mistral', label: 'Mistral AI', free: false },
  { value: 'cohere', label: 'Cohere', free: true }
]

const ESPECIALIDADES = [
  { value: 'geral', label: 'Assistente Geral' },
  { value: 'orcamento', label: 'Orçamentos' },
  { value: 'composicao', label: 'Composições' },
  { value: 'analise', label: 'Análise de Dados' },
  { value: 'suporte', label: 'Suporte Técnico' }
]

export default function AdminIAPage() {
  const [configs, setConfigs] = useState<AIConfig[]>([])
  const [stats, setStats] = useState<Stats>({ totalCalls: 0, totalTokens: 0, avgTime: 0 })
  const [loading, setLoading] = useState(true)
  const [editDialog, setEditDialog] = useState(false)
  const [selectedConfig, setSelectedConfig] = useState<AIConfig | null>(null)
  const [formData, setFormData] = useState({
    nome: '',
    provider: 'glm',
    modelo: 'glm-4-flash',
    temperatura: 0.7,
    maxTokens: 4096,
    especialidade: 'geral',
    prioridade: 5,
    systemPrompt: '',
    apiKey: ''
  })

  useEffect(() => {
    loadConfigs()
  }, [])

  async function loadConfigs() {
    setLoading(true)
    try {
      const response = await fetch('/api/configuracoes-ia')
      if (response.ok) {
        const data = await response.json()
        setConfigs(data.data || [])
        setStats(data.stats || { totalCalls: 0, totalTokens: 0, avgTime: 0 })
      }
    } catch (error) {
      console.error('Error loading configs:', error)
    } finally {
      setLoading(false)
    }
  }

  async function handleToggleActive(config: AIConfig) {
    try {
      await fetch('/api/configuracoes-ia', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: config.id,
          ativo: !config.ativo
        })
      })
      loadConfigs()
    } catch (error) {
      console.error('Error toggling config:', error)
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Tem certeza que deseja excluir esta configuração?')) return

    try {
      await fetch(`/api/configuracoes-ia?id=${id}`, { method: 'DELETE' })
      loadConfigs()
    } catch (error) {
      console.error('Error deleting config:', error)
    }
  }

  function openEditDialog(config?: AIConfig) {
    if (config) {
      setSelectedConfig(config)
      setFormData({
        nome: config.nome,
        provider: config.provider,
        modelo: config.modelo,
        temperatura: config.temperatura,
        maxTokens: config.maxTokens,
        especialidade: config.especialidade || 'geral',
        prioridade: config.prioridade,
        systemPrompt: config.systemPrompt || '',
        apiKey: ''
      })
    } else {
      setSelectedConfig(null)
      setFormData({
        nome: '',
        provider: 'glm',
        modelo: 'glm-4-flash',
        temperatura: 0.7,
        maxTokens: 4096,
        especialidade: 'geral',
        prioridade: 5,
        systemPrompt: '',
        apiKey: ''
      })
    }
    setEditDialog(true)
  }

  async function handleSave() {
    try {
      const url = '/api/configuracoes-ia'
      const method = selectedConfig ? 'PUT' : 'POST'
      const body = selectedConfig
        ? { id: selectedConfig.id, ...formData }
        : formData

      await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      })

      setEditDialog(false)
      loadConfigs()
    } catch (error) {
      console.error('Error saving config:', error)
    }
  }

  const providerLabels: Record<string, string> = {
    'glm': 'GLM',
    'groq': 'Groq',
    'gemini': 'Gemini',
    'huggingface': 'HuggingFace',
    'mistral': 'Mistral',
    'cohere': 'Cohere'
  }

  const especialidadeLabels: Record<string, string> = {
    'geral': 'Geral',
    'orcamento': 'Orçamentos',
    'composicao': 'Composições',
    'analise': 'Análise',
    'suporte': 'Suporte'
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Configurações de IA</h1>
          <p className="text-slate-500">Gerencie os agentes de IA do sistema</p>
        </div>
        <Button onClick={() => openEditDialog()} className="bg-emerald-600 hover:bg-emerald-700">
          <Plus className="h-4 w-4 mr-2" />
          Nova Configuração
        </Button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-blue-100">
                <MessageSquare className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Chamadas (30 dias)</p>
                <p className="text-2xl font-bold">{stats.totalCalls}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-emerald-100">
                <Token className="h-6 w-6 text-emerald-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Tokens Usados</p>
                <p className="text-2xl font-bold">{stats.totalTokens.toLocaleString()}</p>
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
                <p className="text-sm text-slate-500">Tempo Médio</p>
                <p className="text-2xl font-bold">{stats.avgTime}ms</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-purple-100">
                <Activity className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Agentes Ativos</p>
                <p className="text-2xl font-bold">{configs.filter(c => c.ativo).length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Configs Table */}
      <Card>
        <CardHeader>
          <CardTitle>Agentes Configurados</CardTitle>
          <CardDescription>
            Configure múltiplos agentes de IA para trabalhar em conjunto
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-8 text-center text-slate-500">
              Carregando configurações...
            </div>
          ) : configs.length === 0 ? (
            <div className="p-12 text-center">
              <Bot className="h-12 w-12 mx-auto mb-4 text-slate-300" />
              <h3 className="text-lg font-medium text-slate-900 mb-2">
                Nenhuma configuração de IA
              </h3>
              <p className="text-slate-500 mb-4">
                Crie sua primeira configuração para começar
              </p>
              <Button onClick={() => openEditDialog()} className="bg-emerald-600 hover:bg-emerald-700">
                <Plus className="h-4 w-4 mr-2" />
                Criar Configuração
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead>Provider</TableHead>
                  <TableHead>Modelo</TableHead>
                  <TableHead>Especialidade</TableHead>
                  <TableHead>Prioridade</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-24"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {configs.map((config) => (
                  <TableRow key={config.id}>
                    <TableCell className="font-medium">{config.nome}</TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {providerLabels[config.provider] || config.provider}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono text-sm">{config.modelo}</TableCell>
                    <TableCell>
                      {config.especialidade && (
                        <Badge className="bg-emerald-100 text-emerald-700">
                          {especialidadeLabels[config.especialidade] || config.especialidade}
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <span className={`w-2 h-2 rounded-full ${config.prioridade <= 2 ? 'bg-emerald-500' : config.prioridade <= 3 ? 'bg-amber-500' : 'bg-slate-300'}`} />
                        {config.prioridade}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Switch
                        checked={config.ativo}
                        onCheckedChange={() => handleToggleActive(config)}
                      />
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => openEditDialog(config)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-red-600"
                          onClick={() => handleDelete(config.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <Dialog open={editDialog} onOpenChange={setEditDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {selectedConfig ? 'Editar Configuração' : 'Nova Configuração de IA'}
            </DialogTitle>
            <DialogDescription>
              Configure um agente de IA para o sistema multi-agente
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="nome">Nome</Label>
                <Input
                  id="nome"
                  value={formData.nome}
                  onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                  placeholder="Ex: GLM - Assistente Geral"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="provider">Provider</Label>
                <Select
                  value={formData.provider}
                  onValueChange={(v) => setFormData({ ...formData, provider: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PROVIDERS.map((p) => (
                      <SelectItem key={p.value} value={p.value}>
                        {p.label}
                        {p.free && ' (Gratuito)'}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="modelo">Modelo</Label>
                <Input
                  id="modelo"
                  value={formData.modelo}
                  onChange={(e) => setFormData({ ...formData, modelo: e.target.value })}
                  placeholder="Ex: glm-4-flash"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="especialidade">Especialidade</Label>
                <Select
                  value={formData.especialidade}
                  onValueChange={(v) => setFormData({ ...formData, especialidade: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ESPECIALIDADES.map((e) => (
                      <SelectItem key={e.value} value={e.value}>
                        {e.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="temperatura">Temperatura</Label>
                <Input
                  id="temperatura"
                  type="number"
                  step="0.1"
                  min="0"
                  max="2"
                  value={formData.temperatura}
                  onChange={(e) => setFormData({ ...formData, temperatura: parseFloat(e.target.value) })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="maxTokens">Max Tokens</Label>
                <Input
                  id="maxTokens"
                  type="number"
                  value={formData.maxTokens}
                  onChange={(e) => setFormData({ ...formData, maxTokens: parseInt(e.target.value) })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="prioridade">Prioridade (1-5)</Label>
                <Input
                  id="prioridade"
                  type="number"
                  min="1"
                  max="5"
                  value={formData.prioridade}
                  onChange={(e) => setFormData({ ...formData, prioridade: parseInt(e.target.value) })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="apiKey">API Key (opcional)</Label>
                <Input
                  id="apiKey"
                  type="password"
                  value={formData.apiKey}
                  onChange={(e) => setFormData({ ...formData, apiKey: e.target.value })}
                  placeholder="Deixe vazio para usar o padrão"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="systemPrompt">System Prompt</Label>
              <Textarea
                id="systemPrompt"
                rows={4}
                value={formData.systemPrompt}
                onChange={(e) => setFormData({ ...formData, systemPrompt: e.target.value })}
                placeholder="Instruções personalizadas para o agente..."
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialog(false)}>
              Cancelar
            </Button>
            <Button onClick={handleSave} className="bg-emerald-600 hover:bg-emerald-700">
              Salvar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Info Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="border-l-4 border-l-emerald-500">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Zap className="h-5 w-5 text-emerald-600" />
              Multi-Agentes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-slate-600">
              O sistema utiliza múltiplos agentes de IA que podem trabalhar em conjunto.
              Cada agente pode ter uma especialidade diferente e delegar tarefas entre si.
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-blue-500">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Settings className="h-5 w-5 text-blue-600" />
              Providers Gratuitos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-slate-600">
              GLM, Groq, Gemini, HuggingFace e Cohere oferecem planos gratuitos.
              Configure suas próprias API keys para usar providers adicionais.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
