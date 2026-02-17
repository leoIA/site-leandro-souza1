'use client'

import { useState, useEffect, useRef } from 'react'
import {
  Bot,
  Send,
  Trash2,
  Plus,
  Sparkles,
  User,
  Copy,
  RefreshCw,
  Clock,
  Zap,
  Building2,
  Calculator,
  BarChart3,
  HelpCircle,
  ChevronDown,
  Loader2
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'

interface Message {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  createdAt: string
  agentName?: string
}

interface Conversation {
  id: string
  titulo?: string
  tipo: string
  createdAt: string
  updatedAt: string
}

const quickActions = [
  {
    icon: Calculator,
    label: 'Criar Composição',
    prompt: 'Me ajude a criar uma composição de serviço para: '
  },
  {
    icon: BarChart3,
    label: 'Analisar Orçamento',
    prompt: 'Analise meu orçamento e identifique pontos de atenção: '
  },
  {
    icon: Building2,
    label: 'Dúvidas Técnicas',
    prompt: 'Tenho uma dúvida técnica sobre construção civil: '
  },
  {
    icon: HelpCircle,
    label: 'Ajuda do Sistema',
    prompt: 'Como eu faço para '
  }
]

const specialties = [
  { id: 'geral', label: 'Assistente Geral', icon: Bot },
  { id: 'orcamento', label: 'Orçamentos', icon: Calculator },
  { id: 'composicao', label: 'Composições', icon: Sparkles },
  { id: 'analise', label: 'Análise de Dados', icon: BarChart3 },
  { id: 'suporte', label: 'Suporte', icon: HelpCircle }
]

export default function AssistenteIAPage() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [currentConversation, setCurrentConversation] = useState<string | null>(null)
  const [selectedSpecialty, setSelectedSpecialty] = useState('geral')
  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    loadConversations()
  }, [])

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  async function loadConversations() {
    try {
      const response = await fetch('/api/ai/chat')
      if (response.ok) {
        const data = await response.json()
        setConversations(data.conversas || [])
      }
    } catch (error) {
      console.error('Error loading conversations:', error)
    }
  }

  async function loadConversation(id: string) {
    try {
      const response = await fetch(`/api/ai/chat?conversationId=${id}`)
      if (response.ok) {
        const data = await response.json()
        if (data.conversa) {
          setMessages(data.conversa.mensagens.map((m: any) => ({
            id: m.id,
            role: m.role,
            content: m.conteudo,
            createdAt: m.createdAt
          })))
          setCurrentConversation(id)
        }
      }
    } catch (error) {
      console.error('Error loading conversation:', error)
    }
  }

  async function sendMessage() {
    if (!input.trim() || loading) return

    const userMessage = input.trim()
    setInput('')
    
    // Add user message to UI immediately
    setMessages(prev => [...prev, {
      id: Date.now().toString(),
      role: 'user',
      content: userMessage,
      createdAt: new Date().toISOString()
    }])

    setLoading(true)

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMessage,
          conversationId: currentConversation,
          context: { type: selectedSpecialty }
        })
      })

      const data = await response.json()

      if (data.success) {
        // Add AI response
        setMessages(prev => [...prev, {
          id: Date.now().toString(),
          role: 'assistant',
          content: data.response,
          createdAt: new Date().toISOString(),
          agentName: data.agentsUsed?.[0]
        }])

        if (!currentConversation) {
          setCurrentConversation(data.conversationId)
          loadConversations()
        }
      } else {
        throw new Error(data.error)
      }
    } catch (error) {
      console.error('Error sending message:', error)
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'system',
        content: 'Desculpe, ocorreu um erro ao processar sua mensagem. Por favor, tente novamente.',
        createdAt: new Date().toISOString()
      }])
    } finally {
      setLoading(false)
    }
  }

  async function deleteConversation(id: string) {
    try {
      await fetch(`/api/ai/chat?conversationId=${id}`, { method: 'DELETE' })
      setConversations(prev => prev.filter(c => c.id !== id))
      if (currentConversation === id) {
        setCurrentConversation(null)
        setMessages([])
      }
    } catch (error) {
      console.error('Error deleting conversation:', error)
    }
  }

  function startNewChat() {
    setCurrentConversation(null)
    setMessages([])
    setInput('')
  }

  function handleQuickAction(prompt: string) {
    setInput(prompt)
    inputRef.current?.focus()
  }

  function copyToClipboard(text: string) {
    navigator.clipboard.writeText(text)
  }

  function formatTime(date: string) {
    return new Date(date).toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div className="h-[calc(100vh-8rem)] flex gap-4">
      {/* Sidebar - Conversations */}
      <Card className="w-72 flex-shrink-0 hidden lg:flex flex-col">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Conversas</CardTitle>
            <Button variant="ghost" size="icon" onClick={startNewChat}>
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="flex-1 overflow-hidden p-0">
          <ScrollArea className="h-full">
            <div className="p-2 space-y-1">
              {conversations.length === 0 ? (
                <div className="text-center py-8 text-sm text-slate-500">
                  <Bot className="h-8 w-8 mx-auto mb-2 text-slate-300" />
                  <p>Nenhuma conversa ainda</p>
                </div>
              ) : (
                conversations.map((conv) => (
                  <div
                    key={conv.id}
                    className={cn(
                      'group flex items-center gap-2 p-2 rounded-lg cursor-pointer hover:bg-slate-100',
                      currentConversation === conv.id && 'bg-emerald-50'
                    )}
                    onClick={() => loadConversation(conv.id)}
                  >
                    <Bot className="h-4 w-4 text-slate-400" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm truncate">
                        {conv.titulo || 'Nova conversa'}
                      </p>
                      <p className="text-xs text-slate-400">
                        {new Date(conv.updatedAt).toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 opacity-0 group-hover:opacity-100"
                      onClick={(e) => {
                        e.stopPropagation()
                        deleteConversation(conv.id)
                      }}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                ))
              )}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Main Chat Area */}
      <Card className="flex-1 flex flex-col">
        {/* Header */}
        <CardHeader className="pb-2 border-b">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-emerald-100">
                <Bot className="h-5 w-5 text-emerald-600" />
              </div>
              <div>
                <CardTitle className="text-lg">Assistente IA</CardTitle>
                <CardDescription>
                  Multi-agente inteligente para construção civil
                </CardDescription>
              </div>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  {specialties.find(s => s.id === selectedSpecialty)?.label}
                  <ChevronDown className="h-4 w-4 ml-2" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                {specialties.map((s) => (
                  <DropdownMenuItem
                    key={s.id}
                    onClick={() => setSelectedSpecialty(s.id)}
                  >
                    <s.icon className="h-4 w-4 mr-2" />
                    {s.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardHeader>

        {/* Messages */}
        <CardContent className="flex-1 overflow-hidden p-0">
          <ScrollArea className="h-full" ref={scrollRef}>
            <div className="p-4 space-y-4">
              {messages.length === 0 && (
                <div className="text-center py-12">
                  <div className="inline-flex p-4 rounded-full bg-emerald-100 mb-4">
                    <Sparkles className="h-8 w-8 text-emerald-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-2">
                    Como posso ajudar?
                  </h3>
                  <p className="text-slate-500 mb-6 max-w-md mx-auto">
                    Sou um assistente inteligente especializado em construção civil.
                    Posso ajudá-lo com orçamentos, composições, análises e muito mais.
                  </p>

                  {/* Quick Actions */}
                  <div className="grid grid-cols-2 gap-2 max-w-md mx-auto">
                    {quickActions.map((action, i) => (
                      <Button
                        key={i}
                        variant="outline"
                        className="h-auto py-3 px-4 justify-start"
                        onClick={() => handleQuickAction(action.prompt)}
                      >
                        <action.icon className="h-4 w-4 mr-2 flex-shrink-0" />
                        <span className="text-sm">{action.label}</span>
                      </Button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={cn(
                    'flex gap-3',
                    msg.role === 'user' ? 'justify-end' : 'justify-start'
                  )}
                >
                  {msg.role !== 'user' && (
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="bg-emerald-100 text-emerald-600">
                        <Bot className="h-4 w-4" />
                      </AvatarFallback>
                    </Avatar>
                  )}
                  <div
                    className={cn(
                      'max-w-[80%] rounded-lg p-3',
                      msg.role === 'user'
                        ? 'bg-emerald-600 text-white'
                        : msg.role === 'system'
                        ? 'bg-amber-50 text-amber-800 border border-amber-200'
                        : 'bg-slate-100 text-slate-900'
                    )}
                  >
                    {msg.agentName && (
                      <div className="flex items-center gap-1 mb-1">
                        <Badge variant="outline" className="text-xs">
                          <Zap className="h-3 w-3 mr-1" />
                          {msg.agentName}
                        </Badge>
                      </div>
                    )}
                    <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs opacity-60">
                        {formatTime(msg.createdAt)}
                      </span>
                      {msg.role === 'assistant' && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-5 w-5 opacity-60 hover:opacity-100"
                          onClick={() => copyToClipboard(msg.content)}
                        >
                          <Copy className="h-3 w-3" />
                        </Button>
                      )}
                    </div>
                  </div>
                  {msg.role === 'user' && (
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="bg-slate-200 text-slate-600">
                        <User className="h-4 w-4" />
                      </AvatarFallback>
                    </Avatar>
                  )}
                </div>
              ))}

              {loading && (
                <div className="flex gap-3">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-emerald-100 text-emerald-600">
                      <Bot className="h-4 w-4" />
                    </AvatarFallback>
                  </Avatar>
                  <div className="bg-slate-100 rounded-lg p-3">
                    <div className="flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span className="text-sm text-slate-500">Pensando...</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>
        </CardContent>

        {/* Input */}
        <div className="p-4 border-t">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              sendMessage()
            }}
            className="flex gap-2"
          >
            <Input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Digite sua mensagem..."
              className="flex-1"
              disabled={loading}
            />
            <Button type="submit" disabled={loading || !input.trim()}>
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </Button>
          </form>
          <p className="text-xs text-slate-400 mt-2 text-center">
            Powered by GLM-4 • Multi-agent orchestration
          </p>
        </div>
      </Card>
    </div>
  )
}
