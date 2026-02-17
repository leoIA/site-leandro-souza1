#!/bin/bash

#######################################################################
#                                                                     #
#   CONSTRUTOR PRO - Script de Instalação Automatizada                #
#   Versão: 1.0.0                                                     #
#   Autor: Z.ai                                                       #
#                                                                     #
#   Este script automatiza a instalação do sistema Construtor Pro     #
#   em servidores com cPanel/Node.js ou VPS Linux.                    #
#                                                                     #
#   Uso: bash install.sh [opções]                                     #
#                                                                     #
#######################################################################

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Configurações padrão
APP_NAME="construtor-pro"
NODE_REQUIRED="18"
DEFAULT_PORT="3000"
ENV_FILE=".env"

# Flags
VERBOSE=false
SKIP_DEPS=false
SKIP_BUILD=false
SKIP_SEED=false
FORCE=false

#######################################################################
# FUNÇÕES AUXILIARES
#######################################################################

# Imprimir banner
print_banner() {
    echo -e "${CYAN}"
    echo "╔═══════════════════════════════════════════════════════════════╗"
    echo "║                                                               ║"
    echo "║              CONSTRUTOR PRO - INSTALADOR v1.0                 ║"
    echo "║                                                               ║"
    echo "║     Sistema SaaS para Orçamento e Gestão de Obras             ║"
    echo "║                                                               ║"
    echo "╚═══════════════════════════════════════════════════════════════╝"
    echo -e "${NC}"
}

# Imprimir mensagem de status
print_status() {
    local type=$1
    local message=$2
    
    case $type in
        "info")
            echo -e "${BLUE}[INFO]${NC} $message"
            ;;
        "success")
            echo -e "${GREEN}[SUCESSO]${NC} $message"
            ;;
        "warning")
            echo -e "${YELLOW}[AVISO]${NC} $message"
            ;;
        "error")
            echo -e "${RED}[ERRO]${NC} $message"
            ;;
        "step")
            echo -e "${CYAN}[ETAPA]${NC} $message"
            ;;
    esac
}

# Imprimir linha separadora
print_separator() {
    echo -e "${CYAN}═══════════════════════════════════════════════════════════════${NC}"
}

# Verificar se comando existe
command_exists() {
    command -v "$1" &> /dev/null
}

# Obter versão do Node.js
get_node_version() {
    if command_exists node; then
        node -v | cut -d 'v' -f 2 | cut -d '.' -f 1
    else
        echo "0"
    fi
}

# Gerar string aleatória
generate_random_string() {
    openssl rand -base64 32 | tr -d '/+=' | head -c 32
}

# Perguntar ao usuário
ask_user() {
    local prompt=$1
    local default=$2
    local response
    
    if [ -n "$default" ]; then
        echo -ne "${YELLOW}$prompt [$default]: ${NC}"
    else
        echo -ne "${YELLOW}$prompt: ${NC}"
    fi
    
    read -r response
    
    if [ -z "$response" ] && [ -n "$default" ]; then
        echo "$default"
    else
        echo "$response"
    fi
}

# Confirmar sim/não
confirm() {
    local prompt=$1
    local default=${2:-n}
    
    if [ "$default" = "y" ]; then
        echo -ne "${YELLOW}$prompt [S/n]: ${NC}"
    else
        echo -ne "${YELLOW}$prompt [s/N]: ${NC}"
    fi
    
    read -r response
    response=${response:-$default}
    
    case "$response" in
        [sS][iI][mM]|[sS]|[yY][eE][sS]|[yY]) return 0 ;;
        *) return 1 ;;
    esac
}

#######################################################################
# VERIFICAÇÕES DO SISTEMA
#######################################################################

check_system() {
    print_status "step" "Verificando requisitos do sistema..."
    echo ""
    
    local errors=0
    
    # Verificar Node.js
    local node_version=$(get_node_version)
    if [ "$node_version" -ge "$NODE_REQUIRED" ]; then
        print_status "success" "Node.js versão $(node -v) detectado (mínimo: v$NODE_REQUIRED)"
    else
        print_status "error" "Node.js não encontrado ou versão inferior a v$NODE_REQUIRED"
        print_status "info" "Instale Node.js com: curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash - && sudo apt install -y nodejs"
        ((errors++))
    fi
    
    # Verificar npm
    if command_exists npm; then
        print_status "success" "npm versão $(npm -v) detectado"
    else
        print_status "error" "npm não encontrado"
        ((errors++))
    fi
    
    # Verificar npx
    if command_exists npx; then
        print_status "success" "npx detectado"
    else
        print_status "warning" "npx não encontrado (será instalado com npm)"
    fi
    
    # Verificar OpenSSL
    if command_exists openssl; then
        print_status "success" "OpenSSL detectado (para gerar JWT_SECRET)"
    else
        print_status "warning" "OpenSSL não encontrado (JWT_SECRET deverá ser informado manualmente)"
    fi
    
    # Verificar espaço em disco
    local available_space=$(df -h . | awk 'NR==2 {print $4}')
    print_status "info" "Espaço disponível: $available_space"
    
    # Verificar permissões
    if [ -w "." ]; then
        print_status "success" "Permissão de escrita no diretório atual"
    else
        print_status "error" "Sem permissão de escrita no diretório atual"
        ((errors++))
    fi
    
    echo ""
    
    if [ $errors -gt 0 ]; then
        print_status "error" "Foram encontrados $errors erro(s). Corrija antes de continuar."
        return 1
    fi
    
    return 0
}

#######################################################################
# CONFIGURAÇÃO DO AMBIENTE
#######################################################################

setup_environment() {
    print_status "step" "Configurando variáveis de ambiente..."
    echo ""
    
    # Verificar se .env já existe
    if [ -f "$ENV_FILE" ] && [ "$FORCE" = false ]; then
        if confirm "Arquivo $ENV_FILE já existe. Deseja sobrescrever?" "n"; then
            cp "$ENV_FILE" "${ENV_FILE}.backup.$(date +%Y%m%d%H%M%S)"
            print_status "info" "Backup criado: ${ENV_FILE}.backup.*"
        else
            print_status "info" "Mantendo arquivo $ENV_FILE existente"
            return 0
        fi
    fi
    
    # Coletar informações
    print_status "info" "Por favor, forneça as informações de configuração:"
    echo ""
    
    # URL da aplicação
    local app_url=$(ask_user "URL da aplicação (ex: https://seudominio.com)" "http://localhost:3000")
    
    # Ambiente
    local node_env="production"
    if confirm "É ambiente de desenvolvimento?" "n"; then
        node_env="development"
    fi
    
    # JWT Secret
    local jwt_secret=""
    if command_exists openssl; then
        jwt_secret=$(generate_random_string)
        print_status "info" "JWT_SECRET gerado automaticamente"
    fi
    
    if [ -z "$jwt_secret" ]; then
        jwt_secret=$(ask_user "JWT Secret (mínimo 32 caracteres)")
    fi
    
    # Banco de dados
    local db_path=$(ask_user "Caminho do banco SQLite" "./prisma/prod.db")
    
    # Porta
    local port=$(ask_user "Porta da aplicação" "$DEFAULT_PORT")
    
    # Criar arquivo .env
    cat > "$ENV_FILE" << EOF
# ================================================
# CONSTRUTOR PRO - Configurações de Ambiente
# Gerado em: $(date)
# ================================================

# Ambiente (development/production)
NODE_ENV=$node_env

# URL base da aplicação
NEXT_PUBLIC_APP_URL=$app_url

# Porta do servidor
PORT=$port

# Banco de dados SQLite
DATABASE_URL=file:$db_path

# Chave secreta JWT (NÃO COMPARTILHAR!)
JWT_SECRET=$jwt_secret

# ================================================
# Configurações de IA (opcional - configure no painel admin)
# ================================================
# GLM_API_KEY=sua_chave_glm
# GROQ_API_KEY=sua_chave_groq
# GEMINI_API_KEY=sua_chave_gemini
EOF
    
    print_status "success" "Arquivo $ENV_FILE criado com sucesso!"
    echo ""
    print_status "warning" " guarde o JWT_SECRET em local seguro!"
}

#######################################################################
# INSTALAÇÃO DE DEPENDÊNCIAS
#######################################################################

install_dependencies() {
    print_status "step" "Instalando dependências do projeto..."
    echo ""
    
    # Verificar package.json
    if [ ! -f "package.json" ]; then
        print_status "error" "Arquivo package.json não encontrado!"
        print_status "info" "Certifique-se de estar no diretório correto do projeto"
        return 1
    fi
    
    # Instalar dependências
    print_status "info" "Executando npm install..."
    
    if [ "$VERBOSE" = true ]; then
        npm install
    else
        npm install --loglevel=error
    fi
    
    if [ $? -eq 0 ]; then
        print_status "success" "Dependências instaladas com sucesso!"
    else
        print_status "error" "Falha ao instalar dependências"
        return 1
    fi
    
    # Verificar node_modules
    if [ -d "node_modules" ]; then
        local modules_count=$(ls -1 node_modules | wc -l)
        print_status "info" "$modules_count pacotes instalados"
    fi
    
    return 0
}

#######################################################################
# CONFIGURAÇÃO DO BANCO DE DADOS
#######################################################################

setup_database() {
    print_status "step" "Configurando banco de dados..."
    echo ""
    
    # Verificar Prisma
    if [ ! -d "node_modules/.prisma" ] && [ ! -d "node_modules/@prisma" ]; then
        print_status "info" "Instalando Prisma CLI..."
        npm install prisma --save-dev --loglevel=error
    fi
    
    # Gerar cliente Prisma
    print_status "info" "Gerando cliente Prisma..."
    npx prisma generate
    
    if [ $? -ne 0 ]; then
        print_status "error" "Falha ao gerar cliente Prisma"
        return 1
    fi
    print_status "success" "Cliente Prisma gerado!"
    
    # Criar tabelas
    print_status "info" "Criando estrutura do banco de dados..."
    npx prisma db push --skip-generate
    
    if [ $? -ne 0 ]; then
        print_status "error" "Falha ao criar banco de dados"
        return 1
    fi
    print_status "success" "Banco de dados criado!"
    
    # Executar seed
    if [ "$SKIP_SEED" = false ]; then
        print_status "info" "Populando banco com dados iniciais..."
        npx prisma db seed
        
        if [ $? -eq 0 ]; then
            print_status "success" "Dados iniciais inseridos!"
        else
            print_status "warning" "Falha ao executar seed (dados iniciais)"
            print_status "info" "Você pode executar manualmente: npx prisma db seed"
        fi
    fi
    
    return 0
}

#######################################################################
# BUILD DA APLICAÇÃO
#######################################################################

build_application() {
    print_status "step" "Compilando aplicação para produção..."
    echo ""
    
    print_status "info" "Executando npm run build..."
    echo ""
    
    if [ "$VERBOSE" = true ]; then
        npm run build
    else
        npm run build 2>&1 | grep -E "(Compiled|error|warning|Route|Error)" || npm run build
    fi
    
    if [ $? -eq 0 ]; then
        print_status "success" "Build concluído com sucesso!"
        
        # Verificar pasta .next
        if [ -d ".next" ]; then
            local next_size=$(du -sh .next | cut -f1)
            print_status "info" "Pasta .next criada ($next_size)"
        fi
    else
        print_status "error" "Falha no build da aplicação"
        return 1
    fi
    
    return 0
}

#######################################################################
# CRIAÇÃO DO SERVER.JS (CPANEL)
#######################################################################

create_server_file() {
    print_status "step" "Criando arquivo de inicialização..."
    echo ""
    
    if [ -f "server.js" ] && [ "$FORCE" = false ]; then
        if ! confirm "server.js já existe. Deseja sobrescrever?" "n"; then
            print_status "info" "Mantendo server.js existente"
            return 0
        fi
    fi
    
    cat > "server.js" << 'EOF'
/**
 * Construtor Pro - Servidor de Produção
 * Arquivo de inicialização para cPanel/Node.js App
 */

const { createServer } = require('http');
const { parse } = require('url');
const next = require('next');

const dev = process.env.NODE_ENV !== 'production';
const hostname = process.env.HOSTNAME || '0.0.0.0';
const port = parseInt(process.env.PORT || '3000', 10);

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

console.log('════════════════════════════════════════════════════════');
console.log('  CONSTRUTOR PRO - Sistema de Gestão de Obras');
console.log('════════════════════════════════════════════════════════');
console.log(`  Ambiente: ${dev ? 'Desenvolvimento' : 'Produção'}`);
console.log(`  Hostname: ${hostname}`);
console.log(`  Porta: ${port}`);
console.log('════════════════════════════════════════════════════════');

app.prepare().then(() => {
    createServer(async (req, res) => {
        try {
            const parsedUrl = parse(req.url, true);
            await handle(req, res, parsedUrl);
        } catch (err) {
            console.error('Erro na requisição:', err);
            res.statusCode = 500;
            res.end('Erro interno do servidor');
        }
    }).listen(port, hostname, (err) => {
        if (err) throw err;
        console.log(`  ✓ Servidor iniciado em http://${hostname}:${port}`);
        console.log('');
    });
}).catch((err) => {
    console.error('Erro ao iniciar aplicação:', err);
    process.exit(1);
});
EOF
    
    print_status "success" "Arquivo server.js criado!"
    print_status "info" "Este arquivo é usado pelo cPanel Node.js App para iniciar a aplicação"
}

#######################################################################
# SCRIPTS DE GERENCIAMENTO
#######################################################################

create_management_scripts() {
    print_status "step" "Criando scripts de gerenciamento..."
    echo ""
    
    # Script de início
    cat > "start.sh" << 'EOF'
#!/bin/bash
# Iniciar aplicação em produção
export NODE_ENV=production
node server.js
EOF
    chmod +x start.sh
    print_status "success" "start.sh criado (iniciar aplicação)"
    
    # Script de parada
    cat > "stop.sh" << 'EOF'
#!/bin/bash
# Parar aplicação
pkill -f "node server.js" && echo "Aplicação parada" || echo "Nenhum processo encontrado"
EOF
    chmod +x stop.sh
    print_status "success" "stop.sh criado (parar aplicação)"
    
    # Script de reinício
    cat > "restart.sh" << 'EOF'
#!/bin/bash
# Reiniciar aplicação
./stop.sh
sleep 2
./start.sh
EOF
    chmod +x restart.sh
    print_status "success" "restart.sh criado (reiniciar aplicação)"
    
    # Script de status
    cat > "status.sh" << 'EOF'
#!/bin/bash
# Verificar status da aplicação
if pgrep -f "node server.js" > /dev/null; then
    PID=$(pgrep -f "node server.js")
    echo "✓ Aplicação rodando (PID: $PID)"
    echo "Porta: ${PORT:-3000}"
else
    echo "✗ Aplicação não está rodando"
fi
EOF
    chmod +x status.sh
    print_status "success" "status.sh criado (verificar status)"
    
    # Script de logs
    cat > "logs.sh" << 'EOF'
#!/bin/bash
# Ver logs da aplicação
LOG_FILE="app.log"
if [ -f "$LOG_FILE" ]; then
    tail -f "$LOG_FILE"
else
    echo "Arquivo de log não encontrado. Iniciando com output direto..."
    ./start.sh 2>&1 | tee -a "$LOG_FILE"
fi
EOF
    chmod +x logs.sh
    print_status "success" "logs.sh criado (ver logs)"
}

#######################################################################
# RESUMO FINAL
#######################################################################

print_summary() {
    echo ""
    print_separator
    echo ""
    print_status "success" "INSTALAÇÃO CONCLUÍDA COM SUCESSO!"
    echo ""
    print_separator
    echo ""
    
    echo -e "${CYAN}═══════════════════════════════════════════════════════════════${NC}"
    echo -e "${CYAN}  INFORMAÇÕES DE ACESSO${NC}"
    echo -e "${CYAN}═══════════════════════════════════════════════════════════════${NC}"
    echo ""
    echo -e "  URL:      ${GREEN}${NEXT_PUBLIC_APP_URL:-http://localhost:3000}${NC}"
    echo -e "  Email:    ${GREEN}admin@construcao.com${NC}"
    echo -e "  Senha:    ${GREEN}admin123${NC}"
    echo ""
    echo -e "${YELLOW}  ⚠ IMPORTANTE: Altere a senha após o primeiro acesso!${NC}"
    echo ""
    echo -e "${CYAN}═══════════════════════════════════════════════════════════════${NC}"
    echo -e "${CYAN}  COMANDOS ÚTEIS${NC}"
    echo -e "${CYAN}═══════════════════════════════════════════════════════════════${NC}"
    echo ""
    echo -e "  Iniciar:     ${GREEN}./start.sh${NC} ou ${GREEN}node server.js${NC}"
    echo -e "  Parar:       ${GREEN}./stop.sh${NC}"
    echo -e "  Reiniciar:   ${GREEN}./restart.sh${NC}"
    echo -e "  Status:      ${GREEN}./status.sh${NC}"
    echo -e "  Logs:        ${GREEN}./logs.sh${NC}"
    echo ""
    echo -e "${CYAN}═══════════════════════════════════════════════════════════════${NC}"
    echo -e "${CYAN}  PRÓXIMOS PASSOS${NC}"
    echo -e "${CYAN}═══════════════════════════════════════════════════════════════${NC}"
    echo ""
    echo -e "  1. Configure o domínio/apontamento no cPanel"
    echo -e "  2. Ative SSL (Let's Encrypt) no cPanel"
    echo -e "  3. Acesse a URL e faça login"
    echo -e "  4. Altere a senha do administrador"
    echo -e "  5. Configure as chaves de IA no painel admin"
    echo ""
    print_separator
}

#######################################################################
# AJUDA
#######################################################################

show_help() {
    echo ""
    echo -e "${CYAN}═══════════════════════════════════════════════════════════════${NC}"
    echo -e "${CYAN}  CONSTRUTOR PRO - Script de Instalação${NC}"
    echo -e "${CYAN}═══════════════════════════════════════════════════════════════${NC}"
    echo ""
    echo "Uso: bash install.sh [opções]"
    echo ""
    echo -e "${YELLOW}Opções:${NC}"
    echo ""
    echo "  -h, --help          Mostra esta mensagem de ajuda"
    echo "  -v, --verbose       Modo verbose (output detalhado)"
    echo "  -f, --force         Força sobrescrita de arquivos existentes"
    echo "  --skip-deps         Pula instalação de dependências"
    echo "  --skip-build        Pula o build da aplicação"
    echo "  --skip-seed         Pula a população do banco de dados"
    echo "  --check-only        Apenas verifica requisitos do sistema"
    echo "  --env-only          Apenas configura o arquivo .env"
    echo ""
    echo -e "${YELLOW}Exemplos:${NC}"
    echo ""
    echo "  # Instalação completa interativa"
    echo "  bash install.sh"
    echo ""
    echo "  # Verificar apenas requisitos"
    echo "  bash install.sh --check-only"
    echo ""
    echo "  # Instalação silenciosa (arquivos existentes são sobrescritos)"
    echo "  bash install.sh --force"
    echo ""
    echo "  # Pular build (útil para desenvolvimento)"
    echo "  bash install.sh --skip-build"
    echo ""
    echo -e "${YELLOW}Requisitos:${NC}"
    echo ""
    echo "  - Node.js 18.x ou superior"
    echo "  - npm 9.x ou superior"
    echo "  - 500MB de espaço em disco"
    echo ""
    echo -e "${YELLOW}Após instalação:${NC}"
    echo ""
    echo "  1. Execute: ./start.sh"
    echo "  2. Acesse: http://localhost:3000"
    echo "  3. Login: admin@construcao.com / admin123"
    echo ""
}

#######################################################################
# FUNÇÃO PRINCIPAL
#######################################################################

main() {
    # Processar argumentos
    while [[ $# -gt 0 ]]; do
        case $1 in
            -h|--help)
                show_help
                exit 0
                ;;
            -v|--verbose)
                VERBOSE=true
                shift
                ;;
            -f|--force)
                FORCE=true
                shift
                ;;
            --skip-deps)
                SKIP_DEPS=true
                shift
                ;;
            --skip-build)
                SKIP_BUILD=true
                shift
                ;;
            --skip-seed)
                SKIP_SEED=true
                shift
                ;;
            --check-only)
                CHECK_ONLY=true
                shift
                ;;
            --env-only)
                ENV_ONLY=true
                shift
                ;;
            *)
                print_status "error" "Opção desconhecida: $1"
                echo "Use -h ou --help para ver as opções disponíveis"
                exit 1
                ;;
        esac
    done
    
    # Banner
    print_banner
    
    # Verificar sistema
    check_system
    if [ $? -ne 0 ]; then
        exit 1
    fi
    
    # Se for apenas verificação
    if [ "$CHECK_ONLY" = true ]; then
        print_status "success" "Verificação concluída!"
        exit 0
    fi
    
    # Se for apenas configuração do .env
    if [ "$ENV_ONLY" = true ]; then
        setup_environment
        exit 0
    fi
    
    echo ""
    print_separator
    echo ""
    
    # Confirmar instalação
    if ! confirm "Deseja continuar com a instalação?" "y"; then
        print_status "info" "Instalação cancelada pelo usuário"
        exit 0
    fi
    
    echo ""
    print_separator
    
    # Configurar ambiente
    setup_environment
    if [ $? -ne 0 ]; then
        exit 1
    fi
    
    # Carregar variáveis do .env
    if [ -f "$ENV_FILE" ]; then
        export $(grep -v '^#' "$ENV_FILE" | xargs)
    fi
    
    print_separator
    
    # Instalar dependências
    if [ "$SKIP_DEPS" = false ]; then
        install_dependencies
        if [ $? -ne 0 ]; then
            exit 1
        fi
    else
        print_status "info" "Instalação de dependências ignorada"
    fi
    
    print_separator
    
    # Configurar banco de dados
    setup_database
    if [ $? -ne 0 ]; then
        exit 1
    fi
    
    print_separator
    
    # Build
    if [ "$SKIP_BUILD" = false ]; then
        build_application
        if [ $? -ne 0 ]; then
            exit 1
        fi
    else
        print_status "info" "Build ignorado"
    fi
    
    print_separator
    
    # Criar server.js
    create_server_file
    
    print_separator
    
    # Criar scripts de gerenciamento
    create_management_scripts
    
    # Resumo final
    print_summary
}

# Executar
main "$@"
