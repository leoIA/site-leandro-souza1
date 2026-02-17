/**
 * AI Service - Multi-Agent Orchestration System
 * Sistema de orquestração de múltiplos agentes de IA
 */

import ZAI from 'z-ai-web-dev-sdk'
import { db } from '../db'

// Types
export interface AIProvider {
  id: string
  nome: string
  provider: string
  modelo: string
  apiKey?: string | null
  endpoint?: string | null
  systemPrompt?: string | null
  temperatura: number
  maxTokens: number
  especialidade?: string | null
  prioridade: number
  ativo: boolean
  configsJson?: string | null
}

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system' | 'agent'
  content: string
  agentId?: string
  agentName?: string
}

export interface AgentTask {
  type: 'analise' | 'composicao' | 'validacao' | 'pesquisa' | 'orcamento'
  description: string
  input?: any
  priority: number
}

export interface OrchestrationResult {
  success: boolean
  response: string
  agentsUsed: string[]
  tasks: AgentTask[]
  metadata: {
    totalTime: number
    tokensUsed: number
    modelCalls: number
  }
}

// AI Provider configurations
const PROVIDER_CONFIGS = {
  glm: {
    name: 'GLM (Zhipu AI)',
    models: ['glm-4', 'glm-4-flash', 'glm-3-turbo'],
    free: true,
    defaultModel: 'glm-4-flash'
  },
  groq: {
    name: 'Groq',
    models: ['llama-3.3-70b-versatile', 'llama-3.1-8b-instant', 'mixtral-8x7b-32768'],
    free: true,
    defaultModel: 'llama-3.3-70b-versatile'
  },
  gemini: {
    name: 'Google Gemini',
    models: ['gemini-pro', 'gemini-1.5-flash', 'gemini-1.5-pro'],
    free: true,
    defaultModel: 'gemini-1.5-flash'
  },
  huggingface: {
    name: 'HuggingFace',
    models: ['meta-llama/Llama-3-70b-chat-hf', 'mistralai/Mixtral-8x7B-Instruct-v0.1'],
    free: true,
    defaultModel: 'meta-llama/Llama-3-70b-chat-hf'
  },
  mistral: {
    name: 'Mistral AI',
    models: ['mistral-large-latest', 'mistral-medium', 'codestral-latest'],
    free: false,
    defaultModel: 'mistral-medium'
  },
  cohere: {
    name: 'Cohere',
    models: ['command-r-plus', 'command-r', 'command'],
    free: true,
    defaultModel: 'command-r'
  }
}

// System prompts for different specialties
const SYSTEM_PROMPTS = {
  orcamento: `Você é um especialista em orçamentos de construção civil brasileira.
Sua especialidade inclui:
- Análise de composições de custos
- Cálculo de BDI (Bonificação e Despesas Indiretas)
- Utilização da base SINAPI
- Quantificação de serviços
- Análise de preços unitários
Responda sempre em português brasileiro com terminologia técnica adequada.`,

  composicao: `Você é um especialista em composições de serviços de construção civil.
Sua especialidade inclui:
- Criação de composições de custos
- Análise de produtividade
- Coeficientes de consumo
- Perdas e desperdícios
- Insumos (materiais, mão de obra, equipamentos)
Use sempre dados da base SINAPI quando disponível.`,

  analise: `Você é um analista de dados especializado em construção civil.
Sua especialidade inclui:
- Análise de viabilidade econômica
- Curva ABC de insumos
- Indicadores de desempenho
- Análise de desvios de orçamento
- Comparativos de preços
Forneça insights práticos e acionáveis.`,

  suporte: `Você é um assistente de suporte técnico do sistema ConstrutorPro.
Ajude os usuários a:
- Navegar pelo sistema
- Criar orçamentos
- Gerenciar composições
- Resolver problemas comuns
- Entender funcionalidades
Seja cordial, claro e objetivo nas respostas.`,

  geral: `Você é um assistente inteligente para o sistema ConstrutorPro de gestão de obras.
Ajude com:
- Dúvidas sobre construção civil
- Orientações sobre o sistema
- Informações técnicas
- Análises gerais
Responda sempre em português brasileiro.`
}

/**
 * Multi-Agent Orchestrator Class
 */
export class MultiAgentOrchestrator {
  private zai: Awaited<ReturnType<typeof ZAI.create>> | null = null
  private providers: AIProvider[] = []
  private conversationHistory: ChatMessage[] = []

  async initialize() {
    try {
      this.zai = await ZAI.create()
      
      // Load active AI configurations from database
      const configs = await db.configuracaoIA.findMany({
        where: { ativo: true },
        orderBy: { prioridade: 'asc' }
      })
      
      this.providers = configs.map(c => ({
        id: c.id,
        nome: c.nome,
        provider: c.provider,
        modelo: c.modelo,
        apiKey: c.apiKey,
        endpoint: c.endpoint,
        systemPrompt: c.systemPrompt,
        temperatura: c.temperatura,
        maxTokens: c.maxTokens,
        especialidade: c.especialidade,
        prioridade: c.prioridade,
        ativo: c.ativo,
        configsJson: c.configsJson
      }))

      // If no configs, use default GLM
      if (this.providers.length === 0) {
        await this.createDefaultProviders()
      }

      return true
    } catch (error) {
      console.error('Error initializing AI orchestrator:', error)
      return false
    }
  }

  private async createDefaultProviders() {
    // Create default GLM providers for different specialties
    const defaultProviders = [
      {
        nome: 'GLM - Assistente Geral',
        provider: 'glm',
        modelo: 'glm-4-flash',
        especialidade: 'geral',
        systemPrompt: SYSTEM_PROMPTS.geral,
        prioridade: 1,
        temperatura: 0.7,
        maxTokens: 4096,
        ativo: true
      },
      {
        nome: 'GLM - Especialista Orçamentos',
        provider: 'glm',
        modelo: 'glm-4',
        especialidade: 'orcamento',
        systemPrompt: SYSTEM_PROMPTS.orcamento,
        prioridade: 2,
        temperatura: 0.5,
        maxTokens: 4096,
        ativo: true
      },
      {
        nome: 'GLM - Especialista Composições',
        provider: 'glm',
        modelo: 'glm-4',
        especialidade: 'composicao',
        systemPrompt: SYSTEM_PROMPTS.composicao,
        prioridade: 2,
        temperatura: 0.5,
        maxTokens: 4096,
        ativo: true
      },
      {
        nome: 'GLM - Analista de Dados',
        provider: 'glm',
        modelo: 'glm-4',
        especialidade: 'analise',
        systemPrompt: SYSTEM_PROMPTS.analise,
        prioridade: 3,
        temperatura: 0.3,
        maxTokens: 4096,
        ativo: true
      },
      {
        nome: 'GLM - Suporte Técnico',
        provider: 'glm',
        modelo: 'glm-4-flash',
        especialidade: 'suporte',
        systemPrompt: SYSTEM_PROMPTS.suporte,
        prioridade: 4,
        temperatura: 0.8,
        maxTokens: 2048,
        ativo: true
      }
    ]

    for (const provider of defaultProviders) {
      const created = await db.configuracaoIA.create({ data: provider })
      this.providers.push({
        id: created.id,
        nome: created.nome,
        provider: created.provider,
        modelo: created.modelo,
        temperatura: created.temperatura,
        maxTokens: created.maxTokens,
        especialidade: created.especialidade,
        prioridade: created.prioridade,
        ativo: created.ativo,
        systemPrompt: created.systemPrompt
      })
    }
  }

  /**
   * Detect the type of query to route to appropriate agent
   */
  private detectQueryType(query: string): string {
    const queryLower = query.toLowerCase()
    
    // Keywords for each specialty
    const keywords = {
      orcamento: ['orçamento', 'orcamento', 'custo', 'valor', 'preço', 'preco', 'bdi', 'budget', 'total', 'direto', 'indireto'],
      composicao: ['composição', 'composicao', 'insumo', 'coeficiente', 'produtividade', 'sinapi', 'serviço', 'servico'],
      analise: ['análise', 'analise', 'viabilidade', 'indicador', 'desvio', 'comparativo', 'curva abc', 'rentabilidade'],
      suporte: ['como', 'ajuda', 'suporte', 'problema', 'erro', 'funciona', 'tutorial', 'passo']
    }

    for (const [type, words] of Object.entries(keywords)) {
      if (words.some(word => queryLower.includes(word))) {
        return type
      }
    }

    return 'geral'
  }

  /**
   * Get the best agent for a specific task
   */
  private getBestAgent(taskType: string): AIProvider | null {
    // First, try to find an agent with matching specialty
    const matching = this.providers.find(p => 
      p.especialidade === taskType && p.ativo
    )
    
    if (matching) return matching

    // Fall back to general agent
    return this.providers.find(p => 
      p.especialidade === 'geral' && p.ativo
    ) || this.providers[0]
  }

  /**
   * Call AI model (using GLM SDK)
   */
  private async callAI(
    provider: AIProvider,
    messages: ChatMessage[]
  ): Promise<{ content: string; tokens: number; time: number }> {
    const startTime = Date.now()

    try {
      if (!this.zai) {
        this.zai = await ZAI.create()
      }

      // Build messages array for API
      const apiMessages = []
      
      // Add system prompt
      if (provider.systemPrompt) {
        apiMessages.push({
          role: 'assistant' as const,
          content: provider.systemPrompt
        })
      }

      // Add conversation history
      for (const msg of messages) {
        apiMessages.push({
          role: msg.role === 'agent' ? 'assistant' as const : msg.role,
          content: msg.content
        })
      }

      const completion = await this.zai.chat.completions.create({
        messages: apiMessages,
        temperature: provider.temperatura,
        max_tokens: provider.maxTokens
      })

      const content = completion.choices[0]?.message?.content || ''
      const time = Date.now() - startTime

      return { content, tokens: content.length / 4, time }
    } catch (error) {
      console.error('Error calling AI:', error)
      throw error
    }
  }

  /**
   * Delegate task to another agent
   */
  private async delegateTask(
    task: AgentTask,
    fromAgent: AIProvider,
    context: string
  ): Promise<string> {
    const targetAgent = this.getBestAgent(task.type)
    
    if (!targetAgent) {
      throw new Error('No agent available for task')
    }

    // Create task in database
    const taskRecord = await db.tarefaIA.create({
      data: {
        delegadoPor: fromAgent.id,
        delegadoPara: targetAgent.id,
        tipo: task.type,
        descricao: task.description,
        entrada: JSON.stringify(task.input),
        prioridade: task.priority,
        status: 'em_andamento'
      }
    })

    // Execute task
    const messages: ChatMessage[] = [
      {
        role: 'system',
        content: `Tarefa delegada pelo agente ${fromAgent.nome}: ${task.description}`
      },
      {
        role: 'user',
        content: `Contexto: ${context}\n\nDados de entrada: ${JSON.stringify(task.input, null, 2)}`
      }
    ]

    const result = await this.callAI(targetAgent, messages)

    // Update task status
    await db.tarefaIA.update({
      where: { id: taskRecord.id },
      data: {
        saida: result.content,
        status: 'concluida',
        concluidaEm: new Date()
      }
    })

    return result.content
  }

  /**
   * Main orchestration method - routes and coordinates multiple agents
   */
  async orchestrate(
    userQuery: string,
    conversationId?: string
  ): Promise<OrchestrationResult> {
    const startTime = Date.now()
    const agentsUsed: string[] = []
    const tasks: AgentTask[] = []
    let totalTokens = 0

    try {
      // Detect query type
      const queryType = this.detectQueryType(userQuery)
      
      // Get best agent for initial response
      const primaryAgent = this.getBestAgent(queryType)
      
      if (!primaryAgent) {
        throw new Error('No AI agents available')
      }

      agentsUsed.push(primaryAgent.nome)

      // Build conversation context
      const messages: ChatMessage[] = [...this.conversationHistory]
      messages.push({ role: 'user', content: userQuery })

      // Get initial response from primary agent
      const primaryResult = await this.callAI(primaryAgent, messages)
      totalTokens += primaryResult.tokens

      let finalResponse = primaryResult.content

      // Check if we need to involve other agents for complex queries
      if (queryType === 'orcamento' && userQuery.toLowerCase().includes('análise')) {
        // Delegate analysis task
        const analysisAgent = this.getBestAgent('analise')
        if (analysisAgent && analysisAgent.id !== primaryAgent.id) {
          agentsUsed.push(analysisAgent.nome)
          
          const task: AgentTask = {
            type: 'analise',
            description: 'Analisar viabilidade do orçamento',
            input: { query: userQuery, initialResponse: primaryResult.content },
            priority: 2
          }
          tasks.push(task)

          const analysisResult = await this.delegateTask(task, primaryAgent, userQuery)
          
          // Combine responses
          finalResponse = `${primaryResult.content}\n\n---\n\n**📊 Análise Complementar:**\n${analysisResult}`
        }
      }

      // Update conversation history
      this.conversationHistory.push({ role: 'user', content: userQuery })
      this.conversationHistory.push({ 
        role: 'assistant', 
        content: finalResponse,
        agentId: primaryAgent.id,
        agentName: primaryAgent.nome
      })

      // Keep only last 20 messages
      if (this.conversationHistory.length > 20) {
        this.conversationHistory = this.conversationHistory.slice(-20)
      }

      // Log the interaction
      await db.logIA.create({
        data: {
          configuracaoId: primaryAgent.id,
          tipo: 'chat',
          entrada: userQuery,
          saida: finalResponse,
          tokensUsados: totalTokens,
          tempoMs: Date.now() - startTime,
          sucesso: true
        }
      })

      return {
        success: true,
        response: finalResponse,
        agentsUsed,
        tasks,
        metadata: {
          totalTime: Date.now() - startTime,
          tokensUsed: totalTokens,
          modelCalls: agentsUsed.length
        }
      }
    } catch (error) {
      console.error('Orchestration error:', error)
      
      // Log error
      await db.logIA.create({
        data: {
          tipo: 'erro',
          entrada: userQuery,
          erro: String(error),
          sucesso: false
        }
      })

      return {
        success: false,
        response: 'Desculpe, ocorreu um erro ao processar sua solicitação. Por favor, tente novamente.',
        agentsUsed,
        tasks,
        metadata: {
          totalTime: Date.now() - startTime,
          tokensUsed: totalTokens,
          modelCalls: 0
        }
      }
    }
  }

  /**
   * Generate composition from description
   */
  async generateComposition(description: string): Promise<any> {
    const agent = this.getBestAgent('composicao')
    
    if (!agent) {
      throw new Error('No composition agent available')
    }

    const messages: ChatMessage[] = [
      {
        role: 'user',
        content: `Crie uma composição de serviço para: "${description}"

Responda em formato JSON com a seguinte estrutura:
{
  "nome": "Nome do serviço",
  "unidade": "Unidade (m², m³, kg, etc)",
  "categoria": "Categoria",
  "produtividade": valor,
  "itens": [
    {
      "insumo": "Nome do insumo",
      "tipo": "material/mao_obra/equipamento",
      "coeficiente": valor,
      "unidade": "unidade"
    }
  ]
}

Use coeficientes realistas baseados em SINAPI.`
      }
    ]

    const result = await this.callAI(agent, messages)
    
    try {
      // Extract JSON from response
      const jsonMatch = result.content.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0])
      }
    } catch {
      // Return raw content if JSON parsing fails
    }
    
    return { raw: result.content }
  }

  /**
   * Analyze budget for inconsistencies
   */
  async analyzeBudget(budgetData: any): Promise<string> {
    const agent = this.getBestAgent('analise')
    
    if (!agent) {
      throw new Error('No analysis agent available')
    }

    const messages: ChatMessage[] = [
      {
        role: 'user',
        content: `Analise o seguinte orçamento e identifique:
1. Possíveis inconsistências
2. Itens com preços fora do mercado
3. Sugestões de otimização
4. Análise da curva ABC

Dados do orçamento:
${JSON.stringify(budgetData, null, 2)}`
      }
    ]

    const result = await this.callAI(agent, messages)
    return result.content
  }

  /**
   * Clear conversation history
   */
  clearHistory() {
    this.conversationHistory = []
  }

  /**
   * Get available providers
   */
  getProviders(): AIProvider[] {
    return this.providers
  }
}

// Singleton instance
let orchestratorInstance: MultiAgentOrchestrator | null = null

export async function getOrchestrator(): Promise<MultiAgentOrchestrator> {
  if (!orchestratorInstance) {
    orchestratorInstance = new MultiAgentOrchestrator()
    await orchestratorInstance.initialize()
  }
  return orchestratorInstance
}

// Export provider configs
export { PROVIDER_CONFIGS, SYSTEM_PROMPTS }
