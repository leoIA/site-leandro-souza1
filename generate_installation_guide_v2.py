#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Gerador de Guia de Instalação do Construtor Pro no cPanel
Inclui instruções do script de instalação automatizada
"""

from reportlab.lib.pagesizes import A4
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, PageBreak, Table, TableStyle
)
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_LEFT, TA_CENTER, TA_JUSTIFY
from reportlab.lib import colors
from reportlab.lib.units import inch, cm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfbase.pdfmetrics import registerFontFamily

# Registrar fontes
pdfmetrics.registerFont(TTFont('SimHei', '/usr/share/fonts/truetype/chinese/SimHei.ttf'))
pdfmetrics.registerFont(TTFont('Microsoft YaHei', '/usr/share/fonts/truetype/chinese/msyh.ttf'))
pdfmetrics.registerFont(TTFont('Times New Roman', '/usr/share/fonts/truetype/english/Times-New-Roman.ttf'))
pdfmetrics.registerFont(TTFont('DejaVuSans', '/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf'))

# Registrar famílias de fontes
registerFontFamily('Microsoft YaHei', normal='Microsoft YaHei', bold='Microsoft YaHei')
registerFontFamily('SimHei', normal='SimHei', bold='SimHei')
registerFontFamily('Times New Roman', normal='Times New Roman', bold='Times New Roman')

# Cores padrão
HEADER_BG = colors.HexColor('#1F4E79')
HEADER_TEXT = colors.white
ROW_EVEN = colors.white
ROW_ODD = colors.HexColor('#F5F5F5')

def create_styles():
    """Criar estilos para o documento"""
    styles = getSampleStyleSheet()
    
    # Título da capa
    styles.add(ParagraphStyle(
        name='CoverTitle',
        fontName='Microsoft YaHei',
        fontSize=36,
        leading=44,
        alignment=TA_CENTER,
        textColor=colors.HexColor('#1F4E79'),
        spaceAfter=20
    ))
    
    # Subtítulo da capa
    styles.add(ParagraphStyle(
        name='CoverSubtitle',
        fontName='SimHei',
        fontSize=18,
        leading=24,
        alignment=TA_CENTER,
        textColor=colors.HexColor('#555555'),
        spaceAfter=40
    ))
    
    # Título de seção (H1)
    styles.add(ParagraphStyle(
        name='SectionTitle',
        fontName='Microsoft YaHei',
        fontSize=20,
        leading=28,
        alignment=TA_LEFT,
        textColor=colors.HexColor('#1F4E79'),
        spaceBefore=20,
        spaceAfter=12,
        leftIndent=0
    ))
    
    # Título de subseção (H2)
    styles.add(ParagraphStyle(
        name='SubsectionTitle',
        fontName='Microsoft YaHei',
        fontSize=14,
        leading=20,
        alignment=TA_LEFT,
        textColor=colors.HexColor('#2E75B6'),
        spaceBefore=14,
        spaceAfter=8,
        leftIndent=0
    ))
    
    # Corpo do texto
    styles.add(ParagraphStyle(
        name='Body',
        fontName='SimHei',
        fontSize=11,
        leading=18,
        alignment=TA_LEFT,
        textColor=colors.black,
        spaceBefore=4,
        spaceAfter=8,
        firstLineIndent=24,
        wordWrap='CJK'
    ))
    
    # Texto sem indentação
    styles.add(ParagraphStyle(
        name='BodyTextNoIndent',
        fontName='SimHei',
        fontSize=11,
        leading=18,
        alignment=TA_LEFT,
        textColor=colors.black,
        spaceBefore=4,
        spaceAfter=8,
        wordWrap='CJK'
    ))
    
    # Código/Comando
    styles.add(ParagraphStyle(
        name='CmdCode',
        fontName='DejaVuSans',
        fontSize=9,
        leading=14,
        alignment=TA_LEFT,
        textColor=colors.HexColor('#2E75B6'),
        backColor=colors.HexColor('#F5F5F5'),
        spaceBefore=6,
        spaceAfter=6,
        leftIndent=20,
        rightIndent=20
    ))
    
    # Nota/Aviso
    styles.add(ParagraphStyle(
        name='Warning',
        fontName='SimHei',
        fontSize=10,
        leading=16,
        alignment=TA_LEFT,
        textColor=colors.HexColor('#8B4513'),
        backColor=colors.HexColor('#FFF8DC'),
        spaceBefore=8,
        spaceAfter=8,
        leftIndent=10,
        rightIndent=10,
        wordWrap='CJK'
    ))
    
    # Item de lista
    styles.add(ParagraphStyle(
        name='Item',
        fontName='SimHei',
        fontSize=11,
        leading=16,
        alignment=TA_LEFT,
        textColor=colors.black,
        spaceBefore=2,
        spaceAfter=2,
        leftIndent=30,
        wordWrap='CJK'
    ))
    
    return styles

def create_table_style():
    """Criar estilo padrão para tabelas"""
    return TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), HEADER_BG),
        ('TEXTCOLOR', (0, 0), (-1, 0), HEADER_TEXT),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('FONTNAME', (0, 0), (-1, 0), 'Microsoft YaHei'),
        ('FONTSIZE', (0, 0), (-1, 0), 11),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 10),
        ('TOPPADDING', (0, 0), (-1, 0), 10),
        ('FONTNAME', (0, 1), (-1, -1), 'SimHei'),
        ('FONTSIZE', (0, 1), (-1, -1), 10),
        ('BACKGROUND', (0, 1), (-1, -1), ROW_EVEN),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.grey),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ('LEFTPADDING', (0, 0), (-1, -1), 8),
        ('RIGHTPADDING', (0, 0), (-1, -1), 8),
        ('TOPPADDING', (0, 1), (-1, -1), 6),
        ('BOTTOMPADDING', (0, 1), (-1, -1), 6),
    ])

def build_pdf():
    """Construir o documento PDF"""
    
    output_path = '/home/z/my-project/download/guia-instalacao-cpanel.pdf'
    
    doc = SimpleDocTemplate(
        output_path,
        pagesize=A4,
        leftMargin=2*cm,
        rightMargin=2*cm,
        topMargin=2*cm,
        bottomMargin=2*cm,
        title='Guia de Instalação cPanel - Construtor Pro',
        author='Z.ai',
        creator='Z.ai',
        subject='Guia completo para instalação do sistema Construtor Pro em hospedagem cPanel'
    )
    
    styles = create_styles()
    story = []
    
    # ==========================================
    # CAPA
    # ==========================================
    story.append(Spacer(1, 80))
    story.append(Paragraph('<b>Construtor Pro</b>', styles['CoverTitle']))
    story.append(Spacer(1, 20))
    story.append(Paragraph('Guia de Instalação no cPanel', styles['CoverSubtitle']))
    story.append(Spacer(1, 40))
    story.append(Paragraph('Sistema SaaS para Orçamento, Planejamento e Gestão de Obras', styles['CoverSubtitle']))
    story.append(Spacer(1, 60))
    story.append(Paragraph('<b>Inclui Script de Instalação Automatizada</b>', styles['CoverSubtitle']))
    story.append(Spacer(1, 60))
    
    # Informações da versão
    info_data = [
        ['Versão do Documento', '1.0'],
        ['Data', 'Janeiro 2025'],
        ['Autor', 'Z.ai'],
        ['Tecnologias', 'Next.js 15, Prisma, SQLite, Node.js']
    ]
    
    info_table = Table(info_data, colWidths=[150, 250])
    info_table.setStyle(TableStyle([
        ('FONTNAME', (0, 0), (-1, -1), 'SimHei'),
        ('FONTSIZE', (0, 0), (-1, -1), 11),
        ('ALIGN', (0, 0), (0, -1), 'RIGHT'),
        ('ALIGN', (1, 0), (1, -1), 'LEFT'),
        ('TEXTCOLOR', (0, 0), (0, -1), colors.HexColor('#666666')),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 8),
        ('TOPPADDING', (0, 0), (-1, -1), 8),
    ]))
    story.append(info_table)
    
    story.append(PageBreak())
    
    # ==========================================
    # SUMÁRIO
    # ==========================================
    story.append(Paragraph('<b>Sumário</b>', styles['SectionTitle']))
    story.append(Spacer(1, 12))
    
    toc_items = [
        ('1. Requisitos do Servidor', 'Mínimo e recomendado'),
        ('2. Método Rápido: Script Automatizado', 'Instalação com um comando'),
        ('3. Método Manual: Passo a Passo', 'Instalação detalhada'),
        ('4. Upload dos Arquivos', 'Transferência via FTP/Gerenciador'),
        ('5. Executando a Instalação', 'Comandos e configurações'),
        ('6. Configuração de Domínio', 'DNS e SSL'),
        ('7. Solução de Problemas', 'Erros comuns'),
        ('8. Credenciais Padrão', 'Acesso inicial'),
        ('9. Comandos de Gerenciamento', 'Start, stop, restart'),
    ]
    
    for title, desc in toc_items:
        story.append(Paragraph(f'<b>{title}</b> - {desc}', styles['BodyTextNoIndent']))
    
    story.append(PageBreak())
    
    # ==========================================
    # 1. REQUISITOS DO SERVIDOR
    # ==========================================
    story.append(Paragraph('<b>1. Requisitos do Servidor</b>', styles['SectionTitle']))
    
    story.append(Paragraph(
        'Antes de iniciar a instalação, verifique se sua hospedagem cPanel atende aos requisitos mínimos. '
        'O Construtor Pro é uma aplicação Next.js 15 que requer suporte a Node.js para execução. '
        'A maioria das hospedagens compartilhadas modernas oferece esse recurso através do módulo "Setup Node.js App". '
        'Caso sua hospedagem não ofereça suporte a Node.js, será necessário contratar um VPS ou servidor dedicado.',
        styles['Body']
    ))
    
    story.append(Paragraph('<b>1.1 Requisitos Mínimos</b>', styles['SubsectionTitle']))
    
    min_req_data = [
        ['Componente', 'Especificação'],
        ['Node.js', 'Versão 18.x ou superior'],
        ['npm', 'Versão 9.x ou superior'],
        ['Memória RAM', '512 MB disponível'],
        ['Armazenamento', '500 MB para aplicação'],
        ['Banco de Dados', 'SQLite (incluído)'],
        ['Acesso', 'cPanel com Node.js App'],
    ]
    
    min_req_table = Table(min_req_data, colWidths=[150, 300])
    min_req_table.setStyle(create_table_style())
    story.append(Spacer(1, 10))
    story.append(min_req_table)
    story.append(Spacer(1, 18))
    
    story.append(Paragraph('<b>1.2 Requisitos Recomendados</b>', styles['SubsectionTitle']))
    
    rec_req_data = [
        ['Componente', 'Especificação'],
        ['Node.js', 'Versão 20.x LTS'],
        ['npm', 'Versão 10.x'],
        ['Memória RAM', '1 GB ou mais'],
        ['Armazenamento', '1 GB para aplicação + banco'],
        ['Processador', '2 vCPUs'],
        ['SSL', 'Certificado ativo (Let\'s Encrypt)'],
    ]
    
    rec_req_table = Table(rec_req_data, colWidths=[150, 300])
    rec_req_table.setStyle(create_table_style())
    story.append(Spacer(1, 10))
    story.append(rec_req_table)
    story.append(Spacer(1, 18))
    
    # ==========================================
    # 2. MÉTODO RÁPIDO: SCRIPT AUTOMATIZADO
    # ==========================================
    story.append(Paragraph('<b>2. Método Rápido: Script Automatizado</b>', styles['SectionTitle']))
    
    story.append(Paragraph(
        'O Construtor Pro inclui um script de instalação automatizada que simplifica todo o processo. '
        'Este método é recomendado para usuários que têm acesso SSH ao servidor ou podem usar o Terminal '
        'integrado do cPanel. O script verifica requisitos, instala dependências, configura o banco de dados '
        'e cria os arquivos necessários automaticamente.',
        styles['Body']
    ))
    
    story.append(Paragraph('<b>2.1 O que o Script Faz</b>', styles['SubsectionTitle']))
    
    script_features = [
        'Verifica se o Node.js e npm estão instalados e nas versões corretas',
        'Cria o arquivo .env com configurações interativas',
        'Gera JWT_SECRET automaticamente com OpenSSL',
        'Instala todas as dependências do projeto (npm install)',
        'Configura o banco de dados SQLite (prisma generate, db push, seed)',
        'Executa o build de produção (npm run build)',
        'Cria o arquivo server.js para cPanel',
        'Gera scripts de gerenciamento (start.sh, stop.sh, restart.sh, status.sh)',
    ]
    
    for feature in script_features:
        story.append(Paragraph(f'• {feature}', styles['Item']))
    
    story.append(Spacer(1, 12))
    
    story.append(Paragraph('<b>2.2 Como Usar o Script</b>', styles['SubsectionTitle']))
    
    story.append(Paragraph(
        'Após fazer upload dos arquivos do projeto para o servidor, acesse o Terminal do cPanel ou SSH '
        'e navegue até a pasta do projeto. Execute o script conforme mostrado abaixo:',
        styles['Body']
    ))
    
    script_basic = [
        '# Navegar até a pasta do projeto',
        'cd /home/SEU_USUARIO/construtor-pro',
        '',
        '# Dar permissão de execução ao script',
        'chmod +x install.sh',
        '',
        '# Executar instalação interativa',
        'bash install.sh',
    ]
    
    story.append(Paragraph('<br/>'.join(script_basic), styles['CmdCode']))
    
    story.append(Paragraph('<b>2.3 Opções do Script</b>', styles['SubsectionTitle']))
    
    story.append(Paragraph(
        'O script aceita diversos parâmetros para personalizar a instalação. '
        'Use estas opções para automatizar ou pular etapas específicas:',
        styles['Body']
    ))
    
    options_data = [
        ['Opção', 'Descrição'],
        ['-h, --help', 'Mostra a mensagem de ajuda com todas as opções'],
        ['-v, --verbose', 'Modo detalhado, mostra output completo dos comandos'],
        ['-f, --force', 'Sobrescreve arquivos existentes sem perguntar'],
        ['--skip-deps', 'Pula a instalação de dependências npm'],
        ['--skip-build', 'Pula o build de produção (útil para desenvolvimento)'],
        ['--skip-seed', 'Pula a população inicial do banco de dados'],
        ['--check-only', 'Apenas verifica requisitos do sistema'],
        ['--env-only', 'Apenas configura o arquivo .env'],
    ]
    
    options_table = Table(options_data, colWidths=[120, 330])
    options_table.setStyle(create_table_style())
    story.append(Spacer(1, 10))
    story.append(options_table)
    story.append(Spacer(1, 18))
    
    story.append(Paragraph('<b>2.4 Exemplos de Uso</b>', styles['SubsectionTitle']))
    
    examples = [
        '# Instalação completa interativa (recomendado)',
        'bash install.sh',
        '',
        '# Instalação silenciosa (para automação)',
        'bash install.sh --force',
        '',
        '# Apenas verificar requisitos antes de instalar',
        'bash install.sh --check-only',
        '',
        '# Instalação em ambiente de desenvolvimento',
        'bash install.sh --skip-build',
        '',
        '# Reconfigurar apenas o arquivo .env',
        'bash install.sh --env-only --force',
    ]
    
    story.append(Paragraph('<br/>'.join(examples), styles['CmdCode']))
    
    story.append(Paragraph('<b>2.5 Durante a Instalação</b>', styles['SubsectionTitle']))
    
    story.append(Paragraph(
        'O script fará algumas perguntas interativas para configurar a aplicação. '
        'Pressione Enter para aceitar o valor padrão (entre colchetes) ou digite um novo valor:',
        styles['Body']
    ))
    
    questions_data = [
        ['Pergunta', 'Valor Padrão', 'Descrição'],
        ['URL da aplicação', 'http://localhost:3000', 'Endereço onde a app será acessada'],
        ['Ambiente de desenvolvimento?', 'Não', 'Se sim, NODE_ENV=development'],
        ['JWT Secret', 'Gerado automaticamente', 'Chave de 32 caracteres para autenticação'],
        ['Caminho do banco', './prisma/prod.db', 'Local do arquivo SQLite'],
        ['Porta da aplicação', '3000', 'Porta TCP para o servidor'],
    ]
    
    questions_table = Table(questions_data, colWidths=[140, 130, 180])
    questions_table.setStyle(create_table_style())
    story.append(Spacer(1, 10))
    story.append(questions_table)
    story.append(Spacer(1, 18))
    
    story.append(Paragraph(
        '<b>Importante:</b> Para produção, informe a URL completa do seu domínio (ex: https://app.seudominio.com). '
        'O JWT_SECRET gerado automaticamente é armazenado no arquivo .env - guarde-o em local seguro!',
        styles['Warning']
    ))
    
    # ==========================================
    # 3. MÉTODO MANUAL: PASSO A PASSO
    # ==========================================
    story.append(Paragraph('<b>3. Método Manual: Passo a Passo</b>', styles['SectionTitle']))
    
    story.append(Paragraph(
        'Se preferir instalar manualmente ou se o script automatizado não funcionar em seu ambiente, '
        'siga os passos abaixo. Este método oferece mais controle sobre cada etapa do processo.',
        styles['Body']
    ))
    
    story.append(Paragraph('<b>3.1 Criar Node.js App no cPanel</b>', styles['SubsectionTitle']))
    
    cpanel_steps = [
        'Acesse o cPanel e procure por "Setup Node.js App" na seção Software',
        'Clique em "Create Application" para criar uma nova aplicação',
        'Configure: Node.js version = 20.x, Application mode = Production',
        'Defina o Application root (ex: /home/usuario/construtor-pro)',
        'Clique em "Create" para salvar a configuração',
    ]
    
    for i, step in enumerate(cpanel_steps, 1):
        story.append(Paragraph(f'<b>{i}.</b> {step}', styles['Item']))
    
    story.append(Paragraph('<b>3.2 Criar Arquivo .env Manualmente</b>', styles['SubsectionTitle']))
    
    story.append(Paragraph(
        'Crie um arquivo chamado <font name="DejaVuSans">.env</font> na raiz do projeto com o seguinte conteúdo. '
        'Substitua os valores conforme sua configuração:',
        styles['Body']
    ))
    
    env_content = [
        '# Arquivo .env - Configurações do Construtor Pro',
        'NODE_ENV=production',
        'NEXT_PUBLIC_APP_URL=https://seudominio.com',
        'PORT=3000',
        'DATABASE_URL=file:./prisma/prod.db',
        'JWT_SECRET=sua_chave_secreta_de_32_caracteres_aqui',
    ]
    
    story.append(Paragraph('<br/>'.join(env_content), styles['CmdCode']))
    
    story.append(Paragraph('<b>3.3 Executar Comandos de Instalação</b>', styles['SubsectionTitle']))
    
    manual_commands = [
        '# Acessar pasta do projeto',
        'cd /home/SEU_USUARIO/construtor-pro',
        '',
        '# Instalar dependências',
        'npm install',
        '',
        '# Gerar cliente Prisma',
        'npx prisma generate',
        '',
        '# Criar banco de dados',
        'npx prisma db push',
        '',
        '# Popular com dados iniciais',
        'npx prisma db seed',
        '',
        '# Build de produção',
        'npm run build',
    ]
    
    story.append(Paragraph('<br/>'.join(manual_commands), styles['CmdCode']))
    
    story.append(Paragraph('<b>3.4 Criar server.js para cPanel</b>', styles['SubsectionTitle']))
    
    story.append(Paragraph(
        'Crie o arquivo <font name="DejaVuSans">server.js</font> na raiz do projeto com o código abaixo. '
        'Este arquivo é necessário para que o cPanel possa iniciar a aplicação Node.js:',
        styles['Body']
    ))
    
    server_js = [
        'const { createServer } = require(\'http\');',
        'const { parse } = require(\'url\');',
        'const next = require(\'next\');',
        '',
        'const dev = process.env.NODE_ENV !== \'production\';',
        'const hostname = process.env.HOSTNAME || \'0.0.0.0\';',
        'const port = parseInt(process.env.PORT || \'3000\', 10);',
        '',
        'const app = next({ dev, hostname, port });',
        'const handle = app.getRequestHandler();',
        '',
        'app.prepare().then(() => {',
        '  createServer(async (req, res) => {',
        '    const parsedUrl = parse(req.url, true);',
        '    await handle(req, res, parsedUrl);',
        '  }).listen(port, hostname, (err) => {',
        '    if (err) throw err;',
        '    console.log(`Servidor iniciado na porta ${port}`);',
        '  });',
        '});',
    ]
    
    story.append(Paragraph('<br/>'.join(server_js), styles['CmdCode']))
    
    # ==========================================
    # 4. UPLOAD DOS ARQUIVOS
    # ==========================================
    story.append(Paragraph('<b>4. Upload dos Arquivos</b>', styles['SectionTitle']))
    
    story.append(Paragraph(
        'Independentemente do método escolhido (automatizado ou manual), você precisará enviar os arquivos '
        'do projeto para o servidor. Existem duas formas principais de fazer isso:',
        styles['Body']
    ))
    
    story.append(Paragraph('<b>4.1 Usando o Gerenciador de Arquivos do cPanel</b>', styles['SubsectionTitle']))
    
    filemanager_steps = [
        'No cPanel, clique em "File Manager" (Gerenciador de Arquivos)',
        'Navegue até a pasta definida como Application root',
        'Clique em "Upload" no menu superior',
        'Arraste todos os arquivos do projeto ou use o seletor de arquivos',
        'Aguarde a conclusão do upload',
        'Verifique se a estrutura de pastas foi mantida corretamente',
    ]
    
    for i, step in enumerate(filemanager_steps, 1):
        story.append(Paragraph(f'<b>{i}.</b> {step}', styles['Item']))
    
    story.append(Paragraph('<b>4.2 Usando FTP/SFTP</b>', styles['SubsectionTitle']))
    
    story.append(Paragraph(
        'Para transferência via FTP, use um cliente como FileZilla, WinSCP ou Cyberduck. '
        'As credenciais FTP estão disponíveis no cPanel em "FTP Accounts":',
        styles['Body']
    ))
    
    ftp_data = [
        ['Campo', 'Valor'],
        ['Host/Servidor', 'ftp.seudominio.com ou IP do servidor'],
        ['Porta', '21 (FTP) ou 22 (SFTP - recomendado)'],
        ['Usuário', 'Nome de usuário do cPanel'],
        ['Senha', 'Senha do cPanel'],
        ['Diretório remoto', 'Pasta do Application root'],
    ]
    
    ftp_table = Table(ftp_data, colWidths=[150, 300])
    ftp_table.setStyle(create_table_style())
    story.append(Spacer(1, 10))
    story.append(ftp_table)
    story.append(Spacer(1, 18))
    
    story.append(Paragraph(
        '<b>Dica:</b> Se possível, compacte os arquivos em .zip antes do upload e descompacte '
        'no servidor usando o Gerenciador de Arquivos. Isso reduz significativamente o tempo de transferência.',
        styles['Warning']
    ))
    
    # ==========================================
    # 5. EXECUTANDO A INSTALAÇÃO
    # ==========================================
    story.append(Paragraph('<b>5. Executando a Instalação</b>', styles['SectionTitle']))
    
    story.append(Paragraph(
        'Após o upload dos arquivos, acesse o Terminal do cPanel (procure por "Terminal" na seção Advanced) '
        'ou conecte-se via SSH para executar os comandos de instalação.',
        styles['Body']
    ))
    
    story.append(Paragraph('<b>5.1 Acessando o Terminal</b>', styles['SubsectionTitle']))
    
    terminal_access = [
        '# No cPanel, clique em "Terminal" na seção Advanced',
        '# Ou conecte via SSH:',
        'ssh usuario@seudominio.com',
        '',
        '# Navegue até a pasta do projeto',
        'cd /home/SEU_USUARIO/construtor-pro',
    ]
    
    story.append(Paragraph('<br/>'.join(terminal_access), styles['CmdCode']))
    
    story.append(Paragraph('<b>5.2 Executando o Script Automatizado</b>', styles['SubsectionTitle']))
    
    script_run = [
        '# Dar permissão de execução',
        'chmod +x install.sh',
        '',
        '# Executar instalação',
        'bash install.sh',
        '',
        '# O script fará perguntas interativas',
        '# Responda conforme sua configuração',
    ]
    
    story.append(Paragraph('<br/>'.join(script_run), styles['CmdCode']))
    
    story.append(Paragraph('<b>5.3 Verificando a Instalação</b>', styles['SubsectionTitle']))
    
    story.append(Paragraph(
        'Após a conclusão, verifique se tudo foi instalado corretamente:',
        styles['Body']
    ))
    
    verify_commands = [
        '# Verificar se node_modules existe',
        'ls -la node_modules | head -5',
        '',
        '# Verificar se .next foi criado (build)',
        'ls -la .next | head -5',
        '',
        '# Verificar se o banco foi criado',
        'ls -la prisma/*.db',
        '',
        '# Verificar variáveis de ambiente',
        'cat .env',
    ]
    
    story.append(Paragraph('<br/>'.join(verify_commands), styles['CmdCode']))
    
    # ==========================================
    # 6. CONFIGURAÇÃO DE DOMÍNIO E SSL
    # ==========================================
    story.append(Paragraph('<b>6. Configuração de Domínio e SSL</b>', styles['SectionTitle']))
    
    story.append(Paragraph(
        'Após a instalação, configure o domínio e habilite SSL para garantir conexões seguras. '
        'O SSL é essencial para proteger dados sensíveis como senhas e informações de usuários.',
        styles['Body']
    ))
    
    story.append(Paragraph('<b>6.1 Configurando o Domínio</b>', styles['SubsectionTitle']))
    
    domain_steps = [
        'No cPanel, acesse "Domains" ou "Subdomains"',
        'Configure o domínio apontando para a pasta da aplicação',
        'Se usando domínio principal, mova os arquivos para public_html',
        'Para subdomínios, aponte para a pasta correta do projeto',
    ]
    
    for i, step in enumerate(domain_steps, 1):
        story.append(Paragraph(f'<b>{i}.</b> {step}', styles['Item']))
    
    story.append(Paragraph('<b>6.2 Habilitando SSL (HTTPS)</b>', styles['SubsectionTitle']))
    
    ssl_steps = [
        'No cPanel, procure por "SSL/TLS Status" ou "Let\'s Encrypt"',
        'Selecione o domínio da aplicação',
        'Clique em "Run AutoSSL" para gerar certificado gratuito',
        'Aguarde a validação (geralmente alguns minutos)',
        'O certificado é renovado automaticamente a cada 90 dias',
    ]
    
    for i, step in enumerate(ssl_steps, 1):
        story.append(Paragraph(f'<b>{i}.</b> {step}', styles['Item']))
    
    story.append(Paragraph('<b>6.3 Reiniciando a Aplicação</b>', styles['SubsectionTitle']))
    
    restart_cmd = [
        '# No cPanel Node.js App, clique em "Restart"',
        '# Ou via terminal:',
        './restart.sh',
        '',
        '# Verificar status',
        './status.sh',
    ]
    
    story.append(Paragraph('<br/>'.join(restart_cmd), styles['CmdCode']))
    
    # ==========================================
    # 7. SOLUÇÃO DE PROBLEMAS
    # ==========================================
    story.append(Paragraph('<b>7. Solução de Problemas</b>', styles['SectionTitle']))
    
    story.append(Paragraph(
        'Durante a instalação ou uso, você pode encontrar alguns problemas comuns. '
        'Esta seção lista os erros mais frequentes e suas soluções.',
        styles['Body']
    ))
    
    story.append(Paragraph('<b>7.1 Erro: "Cannot find module"</b>', styles['SubsectionTitle']))
    
    story.append(Paragraph(
        'As dependências não foram instaladas. Execute <font name="DejaVuSans">npm install</font> novamente. '
        'Verifique se está na pasta correta do projeto e se o arquivo package.json existe.',
        styles['Body']
    ))
    
    story.append(Paragraph('<b>7.2 Erro: "Prisma Client could not be generated"</b>', styles['SubsectionTitle']))
    
    story.append(Paragraph(
        'Execute <font name="DejaVuSans">npx prisma generate</font> para gerar o cliente. '
        'Verifique se a versão do Node.js é 18.x ou superior. O Prisma requer versões recentes.',
        styles['Body']
    ))
    
    story.append(Paragraph('<b>7.3 Erro: "Permission denied"</b>', styles['SubsectionTitle']))
    
    permission_cmd = [
        '# Dar permissões corretas às pastas',
        'chmod -R 755 .',
        '',
        '# Dar permissão de escrita ao banco',
        'chmod 666 prisma/*.db',
    ]
    
    story.append(Paragraph('<br/>'.join(permission_cmd), styles['CmdCode']))
    
    story.append(Paragraph('<b>7.4 Erro: "Port 3000 already in use"</b>', styles['SubsectionTitle']))
    
    port_cmd = [
        '# Verificar processo na porta',
        'lsof -i :3000',
        '',
        '# Matar processo',
        'kill -9 $(lsof -t -i:3000)',
        '',
        '# Ou alterar porta no .env',
        'PORT=3001',
    ]
    
    story.append(Paragraph('<br/>'.join(port_cmd), styles['CmdCode']))
    
    story.append(Paragraph('<b>7.5 Verificando Logs</b>', styles['SubsectionTitle']))
    
    logs_cmd = [
        '# Ver logs da aplicação',
        './logs.sh',
        '',
        '# Ou verificar logs do cPanel Node.js App',
        '# Clique em "Logs" na página do Node.js App',
    ]
    
    story.append(Paragraph('<br/>'.join(logs_cmd), styles['CmdCode']))
    
    # ==========================================
    # 8. CREDENCIAIS PADRÃO
    # ==========================================
    story.append(Paragraph('<b>8. Credenciais Padrão</b>', styles['SectionTitle']))
    
    story.append(Paragraph(
        'Após a instalação, o sistema vem com um usuário administrador pré-configurado. '
        'Use estas credenciais para o primeiro acesso:',
        styles['Body']
    ))
    
    credentials_data = [
        ['Campo', 'Valor'],
        ['URL de Acesso', 'https://seudominio.com/login'],
        ['Email', 'admin@construcao.com'],
        ['Senha', 'admin123'],
        ['Nível de Acesso', 'ADMIN_MASTER (acesso total)'],
    ]
    
    credentials_table = Table(credentials_data, colWidths=[150, 300])
    credentials_table.setStyle(create_table_style())
    story.append(Spacer(1, 10))
    story.append(credentials_table)
    story.append(Spacer(1, 18))
    
    story.append(Paragraph(
        '<b>Importante:</b> Por segurança, altere a senha do administrador imediatamente após o primeiro acesso! '
        'Acesse Configurações > Usuários para criar novos usuários com diferentes níveis de permissão.',
        styles['Warning']
    ))
    
    story.append(Paragraph('<b>8.1 Dados de Exemplo Incluídos</b>', styles['SubsectionTitle']))
    
    seed_data = [
        ['Tipo de Dado', 'Quantidade', 'Descrição'],
        ['Insumos SINAPI', '58 itens', 'Materiais básicos de construção'],
        ['Composições', '20 itens', 'Serviços com insumos'],
        ['Planos de Assinatura', '4 planos', 'Free, Professional, Enterprise, Corporate'],
        ['Usuário Admin', '1 usuário', 'Acesso total ao sistema'],
    ]
    
    seed_table = Table(seed_data, colWidths=[120, 80, 250])
    seed_table.setStyle(create_table_style())
    story.append(Spacer(1, 10))
    story.append(seed_table)
    story.append(Spacer(1, 18))
    
    # ==========================================
    # 9. COMANDOS DE GERENCIAMENTO
    # ==========================================
    story.append(Paragraph('<b>9. Comandos de Gerenciamento</b>', styles['SectionTitle']))
    
    story.append(Paragraph(
        'O script de instalação cria automaticamente scripts de gerenciamento para facilitar '
        'a administração da aplicação no dia a dia. Estes scripts podem ser executados via Terminal ou SSH.',
        styles['Body']
    ))
    
    story.append(Paragraph('<b>9.1 Scripts Disponíveis</b>', styles['SubsectionTitle']))
    
    commands_data = [
        ['Script', 'Comando Alternativo', 'Descrição'],
        ['./start.sh', 'node server.js', 'Inicia a aplicação'],
        ['./stop.sh', 'pkill -f "node server"', 'Para a aplicação'],
        ['./restart.sh', './stop.sh && ./start.sh', 'Reinicia a aplicação'],
        ['./status.sh', 'pgrep -f "node server"', 'Verifica se está rodando'],
        ['./logs.sh', 'tail -f app.log', 'Exibe logs em tempo real'],
    ]
    
    commands_table = Table(commands_data, colWidths=[100, 150, 200])
    commands_table.setStyle(create_table_style())
    story.append(Spacer(1, 10))
    story.append(commands_table)
    story.append(Spacer(1, 18))
    
    story.append(Paragraph('<b>9.2 Exemplos de Uso</b>', styles['SubsectionTitle']))
    
    usage_examples = [
        '# Iniciar a aplicação',
        './start.sh',
        '',
        '# Verificar se está rodando',
        './status.sh',
        '# Output: ✓ Aplicação rodando (PID: 12345)',
        '',
        '# Ver logs em tempo real',
        './logs.sh',
        '',
        '# Reiniciar após alterações',
        './restart.sh',
    ]
    
    story.append(Paragraph('<br/>'.join(usage_examples), styles['CmdCode']))
    
    story.append(Paragraph('<b>9.3 Via cPanel Node.js App</b>', styles['SubsectionTitle']))
    
    story.append(Paragraph(
        'No cPanel, você também pode gerenciar a aplicação através da interface do Node.js App. '
        'Clique no nome da aplicação para acessar as opções de restart, logs e configurações. '
        'O cPanel reinicia automaticamente a aplicação quando variáveis de ambiente são alteradas.',
        styles['Body']
    ))
    
    # ==========================================
    # CONCLUSÃO
    # ==========================================
    story.append(Paragraph('<b>Considerações Finais</b>', styles['SectionTitle']))
    
    story.append(Paragraph(
        'Este guia cobre todos os passos necessários para instalar o Construtor Pro em uma hospedagem '
        'cPanel com suporte a Node.js. O script de instalação automatizada (install.sh) é a forma mais '
        'rápida e confiável de configurar o sistema, mas o método manual oferece mais controle.',
        styles['Body']
    ))
    
    story.append(Paragraph(
        'O sistema está pronto para uso imediato após a instalação, incluindo módulos de orçamento, '
        'cronograma, diário de obras, fornecedores, financeiro e integração com inteligência artificial '
        'multi-agente. Para suporte adicional, consulte a documentação técnica do projeto.',
        styles['Body']
    ))
    
    story.append(Spacer(1, 30))
    
    # Footer
    footer_data = [
        ['Suporte Técnico', 'documentacao@construtorpro.com.br'],
        ['Versão do Sistema', '1.0.0'],
    ]
    
    footer_table = Table(footer_data, colWidths=[150, 300])
    footer_table.setStyle(TableStyle([
        ('FONTNAME', (0, 0), (-1, -1), 'SimHei'),
        ('FONTSIZE', (0, 0), (-1, -1), 10),
        ('TEXTCOLOR', (0, 0), (-1, -1), colors.HexColor('#666666')),
        ('ALIGN', (0, 0), (0, -1), 'RIGHT'),
        ('ALIGN', (1, 0), (1, -1), 'LEFT'),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
    ]))
    story.append(footer_table)
    
    # Construir o PDF
    doc.build(story)
    
    return output_path

if __name__ == '__main__':
    output = build_pdf()
    print(f'PDF gerado com sucesso: {output}')
