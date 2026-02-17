# 🚀 Guia de Instalação - ConstrutorPro

Sistema SaaS para Orçamento, Planejamento e Gestão de Obras da Construção Civil

---

## 📋 Requisitos do Sistema

| Requisito | Versão Mínima |
|-----------|---------------|
| Node.js | 18.x ou superior |
| npm/bun | 9.x ou superior |
| SQLite | 3.x |
| Memória RAM | 512MB mínimo |
| Espaço em disco | 1GB mínimo |

---

## 🖥️ Opção 1: VPS / Servidor Dedicado (Recomendado)

### Passo 1: Conectar ao Servidor via SSH

```bash
ssh root@seu-servidor.com
# ou
ssh usuario@ip-do-servidor
```

### Passo 2: Atualizar o Sistema

```bash
# Ubuntu/Debian
sudo apt update && sudo apt upgrade -y

# CentOS/RHEL
sudo yum update -y
```

### Passo 3: Instalar Node.js

```bash
# Ubuntu/Debian
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Verificar instalação
node --version  # deve mostrar v20.x.x
npm --version   # deve mostrar 10.x.x
```

### Passo 4: Instalar PM2 (Gerenciador de Processos)

```bash
sudo npm install -g pm2
```

### Passo 5: Criar Diretório do Projeto

```bash
sudo mkdir -p /var/www/construtor-pro
sudo chown -R $USER:$USER /var/www/construtor-pro
cd /var/www/construtor-pro
```

### Passo 6: Enviar o Projeto para o Servidor

**Opção A: Via SCP (do seu computador local)**
```bash
# No seu computador local, execute:
scp construtor-pro-final.tar.gz usuario@seu-servidor.com:/var/www/construtor-pro/
```

**Opção B: Via Git (se tiver repositório)**
```bash
cd /var/www/construtor-pro
git clone https://github.com/seu-usuario/construtor-pro.git .
```

**Opção C: Baixar e extrair diretamente no servidor**
```bash
cd /var/www/construtor-pro
# Se tiver o arquivo em uma URL
wget https://seu-dominio.com/construtor-pro-final.tar.gz
tar -xzf construtor-pro-final.tar.gz
```

### Passo 7: Instalar Dependências

```bash
cd /var/www/construtor-pro
npm install
```

### Passo 8: Configurar Variáveis de Ambiente

```bash
# Criar arquivo .env
nano .env
```

Cole o seguinte conteúdo:

```env
# Banco de Dados
DATABASE_URL="file:./db/custom.db"

# Autenticação JWT
JWT_SECRET="sua-chave-secreta-muito-segura-aqui-mude-isso-12345"

# Ambiente
NODE_ENV="production"

# URL do site (mude para seu domínio)
NEXT_PUBLIC_APP_URL="https://seu-dominio.com"
NEXT_PUBLIC_API_URL="https://seu-dominio.com/api"
```

Pressione `Ctrl+O` para salvar, `Enter` para confirmar, e `Ctrl+X` para sair.

### Passo 9: Configurar Banco de Dados

```bash
# Gerar cliente Prisma
npx prisma generate

# Executar seed para criar dados iniciais
npx tsx prisma/seed.ts

# Verificar se banco foi criado
ls -la db/
```

### Passo 10: Build do Projeto

```bash
npm run build
```

### Passo 11: Iniciar com PM2

```bash
# Criar arquivo de configuração do PM2
nano ecosystem.config.js
```

Cole o seguinte:

```javascript
module.exports = {
  apps: [{
    name: 'construtor-pro',
    script: 'npm',
    args: 'start',
    cwd: '/var/www/construtor-pro',
    instances: 1,
    autorestart: true,
    watch: false,
    max_memory_restart: '1G',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    }
  }]
}
```

Iniciar a aplicação:

```bash
pm2 start ecosystem.config.js
pm2 save
pm2 startup  # Siga as instruções que aparecerem
```

### Passo 12: Instalar e Configurar Nginx

```bash
sudo apt install nginx -y
```

Criar configuração do site:

```bash
sudo nano /etc/nginx/sites-available/construtor-pro
```

Cole o seguinte (substitua `seu-dominio.com`):

```nginx
server {
    listen 80;
    server_name seu-dominio.com www.seu-dominio.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Ativar o site:

```bash
sudo ln -s /etc/nginx/sites-available/construtor-pro /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### Passo 13: Configurar SSL (HTTPS) com Certbot

```bash
sudo apt install certbot python3-certbot-nginx -y
sudo certbot --nginx -d seu-dominio.com -d www.seu-dominio.com
```

Siga as instruções na tela para configurar o certificado SSL gratuito.

### Passo 14: Configurar Firewall

```bash
sudo ufw allow ssh
sudo ufw allow 'Nginx Full'
sudo ufw enable
```

### Passo 15: Verificar se está Funcionando

```bash
# Verificar status do PM2
pm2 status

# Verificar logs
pm2 logs construtor-pro

# Verificar Nginx
sudo systemctl status nginx

# Testar localmente
curl http://localhost:3000
```

---

## 🌐 Opção 2: Hospedagem Compartilhada (cPanel)

### Requisitos:
- Plano com suporte a Node.js
- Acesso SSH ou Terminal
- cPanel

### Passo 1: Acessar cPanel

1. Acesse `https://seu-dominio.com:2083`
2. Faça login com suas credenciais

### Passo 2: Criar Aplicação Node.js

1. No cPanel, procure por **"Setup Node.js App"**
2. Clique em **"Create Application"**
3. Preencha:
   - **Node.js version**: 20.x ou superior
   - **Application mode**: Production
   - **Application root**: `/home/usuario/construtor-pro`
   - **Application URL**: seu-dominio.com
   - **Application startup file**: `server.js` (crie depois)

### Passo 3: Enviar Arquivos

1. Use o **File Manager** do cPanel
2. Ou use FTP/SFTP:
   ```
   Servidor: seu-servidor.com
   Usuário: seu_usuario
   Senha: sua_senha
   Porta: 21 (FTP) ou 22 (SFTP)
   ```

3. Navegue até `/home/usuario/construtor-pro`
4. Envie todos os arquivos do projeto

### Passo 4: Configurar via Terminal SSH

```bash
# Conectar via SSH
ssh usuario@seu-servidor.com

# Ir para pasta do projeto
cd ~/construtor-pro

# Instalar dependências
npm install --production

# Gerar Prisma
npx prisma generate

# Executar seed
npx tsx prisma/seed.ts

# Build
npm run build
```

### Passo 5: Criar arquivo server.js

```javascript
// server.js
const { createServer } = require('http')
const { parse } = require('url')
const next = require('next')

const dev = process.env.NODE_ENV !== 'production'
const app = next({ dev })
const handle = app.getRequestHandler()

app.prepare().then(() => {
  createServer((req, res) => {
    const parsedUrl = parse(req.url, true)
    handle(req, res, parsedUrl)
  }).listen(3000, (err) => {
    if (err) throw err
    console.log('> Ready on http://localhost:3000')
  })
})
```

### Passo 6: Configurar .htaccess

Crie `/home/usuario/public_html/.htaccess`:

```apache
RewriteEngine On
RewriteRule ^$ http://127.0.0.1:3000/ [P,L]
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule ^(.*)$ http://127.0.0.1:3000/$1 [P,L]
```

### Passo 7: Reiniciar Aplicação

No cPanel, em "Setup Node.js App", clique em **Restart**.

---

## 🐳 Opção 3: Docker (Qualquer Servidor)

### Passo 1: Instalar Docker

```bash
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER
```

### Passo 2: Criar Dockerfile

Crie um arquivo `Dockerfile` na raiz do projeto:

```dockerfile
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY prisma ./prisma/
RUN npx prisma generate

COPY . .

RUN npm run build

EXPOSE 3000

CMD ["npm", "start"]
```

### Passo 3: Criar docker-compose.yml

```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - DATABASE_URL=file:/app/db/custom.db
      - JWT_SECRET=sua-chave-secreta-aqui
    volumes:
      - ./db:/app/db
    restart: unless-stopped
```

### Passo 4: Executar

```bash
docker-compose up -d --build
```

---

## ☁️ Opção 4: Vercel / Netlify (PaaS)

### Vercel:

```bash
# Instalar CLI
npm i -g vercel

# Deploy
vercel --prod
```

### Configurar banco de dados:
1. Use um serviço externo como PlanetScale, Turso ou Railway
2. Atualize `DATABASE_URL` nas variáveis de ambiente do Vercel

---

## 🔄 Comandos Úteis de Manutenção

### Verificar Logs
```bash
# PM2
pm2 logs construtor-pro

# Nginx
sudo tail -f /var/log/nginx/error.log
```

### Reiniciar Aplicação
```bash
pm2 restart construtor-pro
```

### Atualizar Projeto
```bash
cd /var/www/construtor-pro
git pull  # se usar git
npm install
npx prisma generate
npm run build
pm2 restart construtor-pro
```

### Backup do Banco de Dados
```bash
# Criar backup
cp /var/www/construtor-pro/db/custom.db /var/backups/construtor-pro-$(date +%Y%m%d).db

# Restaurar backup
cp /var/backups/construtor-pro-20240115.db /var/www/construtor-pro/db/custom.db
```

---

## ✅ Checklist de Instalação

- [ ] Node.js 18+ instalado
- [ ] Dependências instaladas (`npm install`)
- [ ] Arquivo `.env` configurado
- [ ] Prisma gerado (`npx prisma generate`)
- [ ] Seed executado (`npx tsx prisma/seed.ts`)
- [ ] Build realizado (`npm run build`)
- [ ] PM2 configurado e rodando
- [ ] Nginx configurado
- [ ] SSL/HTTPS ativo
- [ ] Firewall configurado
- [ ] Teste de acesso realizado

---

## 🆘 Suporte

### Problemas Comuns:

**Erro: "Cannot find module"**
```bash
npm install
npx prisma generate
```

**Erro: "Database locked"**
```bash
# Pare a aplicação
pm2 stop construtor-pro
# Verifique se não há processos travados
lsof db/custom.db
# Reinicie
pm2 start construtor-pro
```

**Erro: "Port 3000 already in use"**
```bash
# Encontre o processo
lsof -i :3000
# Mate o processo
kill -9 PID
# Reinicie
pm2 restart construtor-pro
```

---

## 📞 Credenciais Padrão

```
Email: admin@construcao.com
Senha: admin123

⚠️ ALTERE A SENHA APÓS PRIMEIRO ACESSO!
```
