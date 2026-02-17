#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Gerador de Guia de Instalação do Construtor Pro no cPanel
"""

from reportlab.lib.pagesizes import A4
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, PageBreak, Table, TableStyle,
    ListFlowable, ListItem
)
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_LEFT, TA_CENTER, TA_JUSTIFY
from reportlab.lib import colors
from reportlab.lib.units import inch, cm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfbase.pdfmetrics import registerFontFamily
import os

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
    story.append(Spacer(1, 80))
    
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
        ('2. Preparação dos Arquivos', 'Download e extração'),
        ('3. Acesso ao cPanel', 'Localização e login'),
        ('4. Configuração do Node.js', 'Setup Node.js App'),
        ('5. Upload dos Arquivos', 'Transferência via FTP/Gerenciador'),
        ('6. Configuração do Banco de Dados', 'SQLite setup'),
        ('7. Variáveis de Ambiente', 'Arquivo .env'),
        ('8. Instalação de Dependências', 'npm install'),
        ('9. Build e Inicialização', 'Build e start'),
        ('10. Configuração de Domínio', 'DNS e SSL'),
        ('11. Solução de Problemas', 'Erros comuns'),
        ('12. Credenciais Padrão', 'Acesso inicial'),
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
    
    story.append(Paragraph(
        '<b>Importante:</b> Hospedagens compartilhadas podem ter limitações de recursos que afetam '
        'o desempenho da aplicação. Para uso em produção com múltiplos usuários simultâneos, '
        'recomenda-se um VPS com pelo menos 2GB de RAM e 2 vCPUs dedicados.',
        styles['Warning']
    ))
    
    # ==========================================
    # 2. PREPARAÇÃO DOS ARQUIVOS
    # ==========================================
    story.append(Paragraph('<b>2. Preparação dos Arquivos</b>', styles['SectionTitle']))
    
    story.append(Paragraph(
        'O primeiro passo é obter os arquivos do sistema. O Construtor Pro é distribuído como um arquivo '
        'compactado contendo todo o código-fonte, dependências necessárias e configurações padrão. '
        'A preparação adequada dos arquivos antes do upload é essencial para evitar problemas durante a instalação.',
        styles['Body']
    ))
    
    story.append(Paragraph('<b>2.1 Download do Arquivo</b>', styles['SubsectionTitle']))
    
    story.append(Paragraph(
        'Faça o download do arquivo <font name="DejaVuSans">construtor-pro-final.tar.gz</font> fornecido. '
        'Este arquivo contém aproximadamente 626 KB de código-fonte compactado. '
        'Após a extração e instalação das dependências, o tamanho total será de aproximadamente 200-300 MB.',
        styles['Body']
    ))
    
    story.append(Paragraph('<b>2.2 Extração Local</b>', styles['SubsectionTitle']))
    
    story.append(Paragraph(
        'Extraia o arquivo em seu computador local antes de fazer o upload. '
        'Utilize ferramentas como 7-Zip (Windows), The Unarchiver (macOS) ou o comando tar (Linux). '
        'A extração criará uma pasta contendo toda a estrutura do projeto Next.js.',
        styles['Body']
    ))
    
    extraction_commands = [
        '# Windows (usando 7-Zip ou WinRAR)',
        '# Clique com botão direito > Extrair aqui',
        '',
        '# macOS/Linux',
        'tar -xzf construtor-pro-final.tar.gz',
        '',
        '# Isso criará a pasta "construtor-pro" com todos os arquivos'
    ]
    
    story.append(Paragraph('<br/>'.join(extraction_commands), styles['CmdCode']))
    
    story.append(Paragraph('<b>2.3 Estrutura de Pastas</b>', styles['SubsectionTitle']))
    
    story.append(Paragraph(
        'Após a extração, você verá a seguinte estrutura de diretórios. '
        'É importante manter esta estrutura intacta durante o upload para garantir o funcionamento correto da aplicação:',
        styles['Body']
    ))
    
    structure_data = [
        ['Pasta/Arquivo', 'Descrição'],
        ['prisma/', 'Schema do banco de dados e seeds'],
        ['public/', 'Arquivos estáticos (imagens, ícones)'],
        ['src/', 'Código-fonte da aplicação'],
        ['src/app/', 'Páginas e rotas (Next.js App Router)'],
        ['src/components/', 'Componentes React reutilizáveis'],
        ['src/lib/', 'Utilitários e configurações'],
        ['package.json', 'Lista de dependências npm'],
        ['next.config.js', 'Configurações do Next.js'],
        ['.env.example', 'Exemplo de variáveis de ambiente'],
    ]
    
    structure_table = Table(structure_data, colWidths=[150, 300])
    structure_table.setStyle(create_table_style())
    story.append(Spacer(1, 10))
    story.append(structure_table)
    story.append(Spacer(1, 18))
    
    # ==========================================
    # 3. ACESSO AO CPANEL
    # ==========================================
    story.append(Paragraph('<b>3. Acesso ao cPanel</b>', styles['SectionTitle']))
    
    story.append(Paragraph(
        'O cPanel é o painel de controle mais utilizado por hospedagens compartilhadas. '
        'Ele fornece uma interface gráfica para gerenciar arquivos, bancos de dados, domínios, '
        'contas de email e muito mais. O acesso ao cPanel é geralmente feito através de uma URL específica '
        'fornecida pela sua hospedagem.',
        styles['Body']
    ))
    
    story.append(Paragraph('<b>3.1 URLs de Acesso Comuns</b>', styles['SubsectionTitle']))
    
    url_examples = [
        'https://seudominio.com:2083',
        'https://seudominio.com/cpanel',
        'https://cpanel.seudominio.com',
        'https://ip-do-servidor:2083',
    ]
    
    story.append(Paragraph('<br/>'.join(url_examples), styles['CmdCode']))
    
    story.append(Paragraph(
        'Substitua "seudominio.com" pelo seu domínio real. O nome de usuário e senha são fornecidos '
        'pela sua hospedagem no email de boas-vindas ou no painel do cliente.',
        styles['Body']
    ))
    
    story.append(Paragraph('<b>3.2 Verificando Suporte a Node.js</b>', styles['SubsectionTitle']))
    
    story.append(Paragraph(
        'Após fazer login no cPanel, procure pela seção "Software" ou "Programas". '
        'Você deve encontrar um ícone chamado "Setup Node.js App" ou similar. '
        'Se não encontrar esta opção, entre em contato com o suporte da hospedagem para verificar '
        'se o Node.js está disponível em seu plano ou se é necessário fazer um upgrade.',
        styles['Body']
    ))
    
    # ==========================================
    # 4. CONFIGURAÇÃO DO NODE.JS
    # ==========================================
    story.append(Paragraph('<b>4. Configuração do Node.js</b>', styles['SectionTitle']))
    
    story.append(Paragraph(
        'A configuração do ambiente Node.js é um passo crítico para o funcionamento da aplicação. '
        'O módulo "Setup Node.js App" do cPanel permite criar um ambiente isolado com a versão específica '
        'do Node.js necessária para o Construtor Pro. Este ambiente virtual garante que a aplicação '
        'tenha acesso às bibliotecas e configurações corretas.',
        styles['Body']
    ))
    
    story.append(Paragraph('<b>4.1 Criando a Aplicação Node.js</b>', styles['SubsectionTitle']))
    
    nodejs_steps = [
        'Clique em "Setup Node.js App" na seção Software do cPanel',
        'Clique no botão "Create Application" para criar uma nova aplicação',
        'Preencha os campos conforme a tabela abaixo',
        'Clique em "Create" para finalizar a criação',
    ]
    
    for i, step in enumerate(nodejs_steps, 1):
        story.append(Paragraph(f'<b>{i}.</b> {step}', styles['Item']))
    
    story.append(Spacer(1, 12))
    
    nodejs_config_data = [
        ['Campo', 'Valor Recomendado'],
        ['Node.js version', '20.x (recomendado) ou 18.x'],
        ['Application mode', 'Production'],
        ['Application root', '/home/usuario/construtor-pro'],
        ['Application URL', 'seudominio.com (domínio principal)'],
        ['Application startup file', 'server.js (deixe vazio se não existir)'],
    ]
    
    nodejs_config_table = Table(nodejs_config_data, colWidths=[150, 300])
    nodejs_config_table.setStyle(create_table_style())
    story.append(nodejs_config_table)
    story.append(Spacer(1, 18))
    
    story.append(Paragraph(
        '<b>Nota:</b> O campo "Application root" deve apontar para a pasta onde os arquivos serão extraídos. '
        'Substitua "usuario" pelo seu nome de usuário do cPanel. Para subdomínios ou subpastas, '
        'configure o campo "Application URL" adequadamente.',
        styles['Warning']
    ))
    
    story.append(Paragraph('<b>4.2 Variáveis de Ambiente no cPanel</b>', styles['SubsectionTitle']))
    
    story.append(Paragraph(
        'Após criar a aplicação, você verá uma seção "Environment variables" na página de detalhes. '
        'Adicione as variáveis clicando em "Add Variable". As variáveis essenciais são listadas na seção 7 deste guia. '
        'É fundamental configurar estas variáveis antes de prosseguir com a instalação das dependências.',
        styles['Body']
    ))
    
    # ==========================================
    # 5. UPLOAD DOS ARQUIVOS
    # ==========================================
    story.append(Paragraph('<b>5. Upload dos Arquivos</b>', styles['SectionTitle']))
    
    story.append(Paragraph(
        'Existem duas formas principais de enviar os arquivos para o servidor: através do Gerenciador '
        'de Arquivos do cPanel ou via FTP/SFTP. Ambos os métodos são eficazes, mas para grandes quantidades '
        'de arquivos, o FTP é geralmente mais rápido e confiável. Escolha o método com o qual você está '
        'mais confortável.',
        styles['Body']
    ))
    
    story.append(Paragraph('<b>5.1 Usando o Gerenciador de Arquivos</b>', styles['SubsectionTitle']))
    
    filemanager_steps = [
        'No cPanel, clique em "File Manager" (Gerenciador de Arquivos)',
        'Navegue até a pasta definida em "Application root" (ex: /home/usuario/construtor-pro)',
        'Clique em "Upload" no menu superior',
        'Arraste os arquivos extraídos ou selecione-os através do navegador',
        'Aguarde o término do upload de todos os arquivos',
        'Verifique se a estrutura de pastas foi mantida corretamente',
    ]
    
    for i, step in enumerate(filemanager_steps, 1):
        story.append(Paragraph(f'<b>{i}.</b> {step}', styles['Item']))
    
    story.append(Paragraph('<b>5.2 Usando FTP/SFTP</b>', styles['SubsectionTitle']))
    
    story.append(Paragraph(
        'Para transferência via FTP, você precisará de um cliente FTP como FileZilla, WinSCP ou Cyberduck. '
        'As credenciais FTP podem ser encontradas no cPanel em "FTP Accounts" ou usando as mesmas credenciais '
        'de acesso ao cPanel.',
        styles['Body']
    ))
    
    ftp_config_data = [
        ['Campo', 'Valor'],
        ['Host/Servidor', 'ftp.seudominio.com ou IP do servidor'],
        ['Porta', '21 (FTP) ou 22 (SFTP)'],
        ['Usuário', 'Nome de usuário do cPanel'],
        ['Senha', 'Senha do cPanel'],
        ['Diretório remoto', '/public_html ou pasta do app'],
    ]
    
    ftp_config_table = Table(ftp_config_data, colWidths=[150, 300])
    ftp_config_table.setStyle(create_table_style())
    story.append(Spacer(1, 10))
    story.append(ftp_config_table)
    story.append(Spacer(1, 18))
    
    story.append(Paragraph(
        '<b>Dica:</b> Se possível, compacte os arquivos em formato .zip antes do upload e descompacte '
        'diretamente no servidor usando o Gerenciador de Arquivos. Isso reduz significativamente o tempo '
        'de transferência, especialmente para conexões lentas.',
        styles['Warning']
    ))
    
    # ==========================================
    # 6. CONFIGURAÇÃO DO BANCO DE DADOS
    # ==========================================
    story.append(Paragraph('<b>6. Configuração do Banco de Dados</b>', styles['SectionTitle']))
    
    story.append(Paragraph(
        'O Construtor Pro utiliza SQLite como banco de dados padrão, o que simplifica significativamente '
        'a instalação pois não requer configuração de um servidor de banco de dados separado. '
        'O SQLite armazena todos os dados em um único arquivo no sistema de arquivos, tornando-o ideal '
        'para hospedagens compartilhadas e aplicações de pequeno a médio porte.',
        styles['Body']
    ))
    
    story.append(Paragraph('<b>6.1 Vantagens do SQLite</b>', styles['SubsectionTitle']))
    
    sqlite_advantages = [
        'Não requer instalação ou configuração de servidor de banco de dados',
        'O arquivo do banco é criado automaticamente na primeira execução',
        'Backup simplificado: basta copiar o arquivo .db',
        'Ideal para hospedagens compartilhadas sem MySQL/PostgreSQL dedicado',
        'Desempenho excelente para aplicações de pequeno e médio porte',
    ]
    
    for adv in sqlite_advantages:
        story.append(Paragraph(f'• {adv}', styles['Item']))
    
    story.append(Paragraph('<b>6.2 Localização do Arquivo de Banco</b>', styles['SubsectionTitle']))
    
    story.append(Paragraph(
        'Por padrão, o Prisma criará o arquivo do banco de dados em <font name="DejaVuSans">prisma/dev.db</font> '
        'dentro da pasta da aplicação. Você pode alterar este caminho através da variável de ambiente '
        '<font name="DejaVuSans">DATABASE_URL</font>. Certifique-se de que a pasta tenha permissões de escrita.',
        styles['Body']
    ))
    
    story.append(Paragraph('<b>6.3 Migração para MySQL (Opcional)</b>', styles['SubsectionTitle']))
    
    story.append(Paragraph(
        'Se você preferir usar MySQL para maior escalabilidade, modifique o arquivo '
        '<font name="DejaVuSans">prisma/schema.prisma</font> alterando o provedor de "sqlite" para "mysql" '
        'e configure a variável DATABASE_URL com as credenciais do MySQL. '
        'O MySQL é recomendado para aplicações com alto volume de dados ou múltiplos usuários simultâneos.',
        styles['Body']
    ))
    
    # ==========================================
    # 7. VARIÁVEIS DE AMBIENTE
    # ==========================================
    story.append(Paragraph('<b>7. Variáveis de Ambiente</b>', styles['SectionTitle']))
    
    story.append(Paragraph(
        'As variáveis de ambiente são configurações sensíveis que não devem ser incluídas no código-fonte. '
        'Elas incluem senhas, chaves de API e configurações específicas do ambiente. '
        'No cPanel, você pode configurar estas variáveis diretamente na interface do Node.js App '
        'ou através de um arquivo .env na raiz do projeto.',
        styles['Body']
    ))
    
    story.append(Paragraph('<b>7.1 Variáveis Obrigatórias</b>', styles['SubsectionTitle']))
    
    env_data = [
        ['Variável', 'Valor/Descrição'],
        ['NODE_ENV', 'production'],
        ['DATABASE_URL', 'file:./prisma/prod.db'],
        ['JWT_SECRET', 'Chave secreta aleatória (32+ caracteres)'],
        ['NEXT_PUBLIC_APP_URL', 'https://seudominio.com'],
    ]
    
    env_table = Table(env_data, colWidths=[180, 270])
    env_table.setStyle(create_table_style())
    story.append(Spacer(1, 10))
    story.append(env_table)
    story.append(Spacer(1, 18))
    
    story.append(Paragraph('<b>7.2 Gerando JWT_SECRET</b>', styles['SubsectionTitle']))
    
    story.append(Paragraph(
        'O JWT_SECRET é uma chave secreta usada para assinar tokens de autenticação. '
        'Use um gerador de senhas ou o comando abaixo para criar uma chave segura:',
        styles['Body']
    ))
    
    jwt_command = [
        '# Gerar chave aleatória (Linux/macOS)',
        'openssl rand -base64 32',
        '',
        '# Ou use um gerador online como:',
        '# https://www.grc.com/passwords.htm',
    ]
    
    story.append(Paragraph('<br/>'.join(jwt_command), styles['CmdCode']))
    
    story.append(Paragraph('<b>7.3 Configurando no cPanel</b>', styles['SubsectionTitle']))
    
    cpanel_env_steps = [
        'Acesse "Setup Node.js App" no cPanel',
        'Clique no nome da sua aplicação para editar',
        'Role até a seção "Environment variables"',
        'Clique em "Add Variable" para cada variável',
        'Preencha o nome e valor da variável',
        'Clique em "Save" ao finalizar',
    ]
    
    for i, step in enumerate(cpanel_env_steps, 1):
        story.append(Paragraph(f'<b>{i}.</b> {step}', styles['Item']))
    
    story.append(Paragraph(
        '<b>Importante:</b> Após alterar as variáveis de ambiente, é necessário reiniciar a aplicação '
        'clicando no botão "Restart" na página do Node.js App no cPanel.',
        styles['Warning']
    ))
    
    # ==========================================
    # 8. INSTALAÇÃO DE DEPENDÊNCIAS
    # ==========================================
    story.append(Paragraph('<b>8. Instalação de Dependências</b>', styles['SectionTitle']))
    
    story.append(Paragraph(
        'O Construtor Pro utiliza npm (Node Package Manager) para gerenciar suas dependências. '
        'O arquivo package.json lista todas as bibliotecas necessárias, incluindo Next.js, React, '
        'Prisma e diversos componentes de interface. A instalação correta destas dependências é '
        'essencial para o funcionamento da aplicação.',
        styles['Body']
    ))
    
    story.append(Paragraph('<b>8.1 Acessando o Terminal</b>', styles['SubsectionTitle']))
    
    story.append(Paragraph(
        'No cPanel, procure pela opção "Terminal" na seção "Advanced" ou "Avançado". '
        'O terminal integrado permite executar comandos diretamente no servidor. '
        'Alternativamente, você pode usar SSH se estiver habilitado em sua hospedagem.',
        styles['Body']
    ))
    
    story.append(Paragraph('<b>8.2 Executando a Instalação</b>', styles['SubsectionTitle']))
    
    install_commands = [
        '# Navegue até a pasta da aplicação',
        'cd /home/usuario/construtor-pro',
        '',
        '# Instale as dependências',
        'npm install',
        '',
        '# Aguarde a conclusão (pode levar 2-5 minutos)',
        '# O npm criará a pasta node_modules com todas as bibliotecas',
    ]
    
    story.append(Paragraph('<br/>'.join(install_commands), styles['CmdCode']))
    
    story.append(Paragraph('<b>8.3 Inicializando o Banco de Dados</b>', styles['SubsectionTitle']))
    
    story.append(Paragraph(
        'Após instalar as dependências, execute os comandos do Prisma para criar o banco de dados '
        'e popular com os dados iniciais (usuário admin, planos de assinatura, insumos SINAPI):',
        styles['Body']
    ))
    
    prisma_commands = [
        '# Gerar o cliente Prisma',
        'npx prisma generate',
        '',
        '# Criar o banco de dados e tabelas',
        'npx prisma db push',
        '',
        '# Popular com dados iniciais (seed)',
        'npx prisma db seed',
        '',
        '# Verificar se o banco foi criado corretamente',
        'npx prisma studio',
    ]
    
    story.append(Paragraph('<br/>'.join(prisma_commands), styles['CmdCode']))
    
    story.append(Paragraph(
        '<b>Nota:</b> O comando "npx prisma studio" abre uma interface web para visualizar e editar '
        'o banco de dados. Em hospedagens compartilhadas, isso pode não funcionar devido a limitações '
        'de porta. Nesse caso, você pode verificar se o arquivo do banco foi criado em prisma/dev.db.',
        styles['Warning']
    ))
    
    # ==========================================
    # 9. BUILD E INICIALIZAÇÃO
    # ==========================================
    story.append(Paragraph('<b>9. Build e Inicialização</b>', styles['SectionTitle']))
    
    story.append(Paragraph(
        'O Next.js requer um processo de build para otimizar a aplicação para produção. '
        'Este processo compila o código TypeScript, otimiza imagens e assets, '
        'e gera os arquivos estáticos e de servidor necessários para execução eficiente.',
        styles['Body']
    ))
    
    story.append(Paragraph('<b>9.1 Executando o Build</b>', styles['SubsectionTitle']))
    
    build_commands = [
        '# Execute o build de produção',
        'npm run build',
        '',
        '# Este comando pode levar 1-3 minutos',
        '# Arquivos otimizados serão criados na pasta .next/',
    ]
    
    story.append(Paragraph('<br/>'.join(build_commands), styles['CmdCode']))
    
    story.append(Paragraph('<b>9.2 Configurando Startup File</b>', styles['SubsectionTitle']))
    
    story.append(Paragraph(
        'O cPanel Node.js App requer um arquivo de inicialização. Crie um arquivo chamado '
        '<font name="DejaVuSans">server.js</font> na raiz do projeto com o seguinte conteúdo:',
        styles['Body']
    ))
    
    server_code = [
        '// server.js - Arquivo de inicialização para cPanel',
        'const { createServer } = require(\'http\');',
        'const { parse } = require(\'url\');',
        'const next = require(\'next\');',
        '',
        'const dev = process.env.NODE_ENV !== \'production\';',
        'const hostname = process.env.HOSTNAME || \'0.0.0.0\';',
        'const port = process.env.PORT || 3000;',
        '',
        'const app = next({ dev, hostname, port });',
        'const handle = app.getRequestHandler();',
        '',
        'app.prepare().then(() => {',
        '  createServer(async (req, res) => {',
        '    const parsedUrl = parse(req.url, true);',
        '    await handle(req, res, parsedUrl);',
        '  }).listen(port, (err) => {',
        '    if (err) throw err;',
        '    console.log(`> Ready on http://${hostname}:${port}`);',
        '  });',
        '});',
    ]
    
    story.append(Paragraph('<br/>'.join(server_code), styles['CmdCode']))
    
    story.append(Paragraph('<b>9.3 Iniciando a Aplicação</b>', styles['SubsectionTitle']))
    
    story.append(Paragraph(
        'No cPanel Node.js App, a aplicação inicia automaticamente após a configuração. '
        'Clique no botão "Restart" se necessário. O cPanel usará o arquivo server.js para iniciar '
        'a aplicação na porta configurada automaticamente.',
        styles['Body']
    ))
    
    story.append(Paragraph(
        '<b>Dica:</b> Verifique os logs da aplicação clicando em "Logs" na página do Node.js App. '
        'Erros comuns incluem variáveis de ambiente faltando ou problemas de permissão em pastas.',
        styles['Warning']
    ))
    
    # ==========================================
    # 10. CONFIGURAÇÃO DE DOMÍNIO
    # ==========================================
    story.append(Paragraph('<b>10. Configuração de Domínio e SSL</b>', styles['SectionTitle']))
    
    story.append(Paragraph(
        'Após a aplicação estar funcionando, é importante configurar corretamente o domínio '
        'e habilitar SSL para garantir conexões seguras. O SSL é essencial para proteger '
        'dados sensíveis como senhas e informações de usuários.',
        styles['Body']
    ))
    
    story.append(Paragraph('<b>10.1 Configurando Domínio</b>', styles['SubsectionTitle']))
    
    domain_steps = [
        'No cPanel, acesse "Domains" ou "Subdomains"',
        'Configure o domínio ou subdomínio apontando para a pasta da aplicação',
        'Se usando o domínio principal, a aplicação deve estar em public_html',
        'Para subdomínios, crie o subdomínio apontando para a pasta correta',
    ]
    
    for i, step in enumerate(domain_steps, 1):
        story.append(Paragraph(f'<b>{i}.</b> {step}', styles['Item']))
    
    story.append(Paragraph('<b>10.2 Habilitando SSL (HTTPS)</b>', styles['SubsectionTitle']))
    
    ssl_steps = [
        'No cPanel, procure por "SSL/TLS Status" ou "Let\'s Encrypt"',
        'Selecione o domínio da aplicação',
        'Clique em "Run AutoSSL" para gerar certificado gratuito',
        'Aguarde a validação (geralmente alguns minutos)',
        'O certificado será renovado automaticamente a cada 90 dias',
    ]
    
    for i, step in enumerate(ssl_steps, 1):
        story.append(Paragraph(f'<b>{i}.</b> {step}', styles['Item']))
    
    story.append(Paragraph('<b>10.3 Forçando HTTPS</b>', styles['SubsectionTitle']))
    
    story.append(Paragraph(
        'Para redirecionar automaticamente todo tráfego HTTP para HTTPS, adicione as seguintes '
        'linhas ao arquivo <font name="DejaVuSans">.htaccess</font> na pasta raiz do domínio:',
        styles['Body']
    ))
    
    htaccess_code = [
        'RewriteEngine On',
        'RewriteCond %{HTTPS} off',
        'RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]',
    ]
    
    story.append(Paragraph('<br/>'.join(htaccess_code), styles['CmdCode']))
    
    # ==========================================
    # 11. SOLUÇÃO DE PROBLEMAS
    # ==========================================
    story.append(Paragraph('<b>11. Solução de Problemas Comuns</b>', styles['SectionTitle']))
    
    story.append(Paragraph(
        'Durante a instalação e uso, você pode encontrar alguns problemas. '
        'Esta seção lista os erros mais comuns e suas soluções.',
        styles['Body']
    ))
    
    story.append(Paragraph('<b>11.1 Erro: "Cannot find module"</b>', styles['SubsectionTitle']))
    
    story.append(Paragraph(
        'Este erro indica que as dependências não foram instaladas corretamente. '
        'Execute <font name="DejaVuSans">npm install</font> novamente e verifique se não houve erros '
        'durante o processo. Certifique-se de estar na pasta correta do projeto.',
        styles['Body']
    ))
    
    story.append(Paragraph('<b>11.2 Erro: "Prisma Client could not be generated"</b>', styles['SubsectionTitle']))
    
    story.append(Paragraph(
        'Execute <font name="DejaVuSans">npx prisma generate</font> para gerar o cliente Prisma. '
        'Se persistir, verifique se a versão do Node.js é compatível (18.x ou superior). '
        'O Prisma requer versões mais recentes do Node.js para funcionar corretamente.',
        styles['Body']
    ))
    
    story.append(Paragraph('<b>11.3 Erro: "Permission denied"</b>', styles['SubsectionTitle']))
    
    story.append(Paragraph(
        'Verifique as permissões das pastas. As pastas precisam ter permissão 755 e arquivos 644. '
        'Use o comando: <font name="DejaVuSans">chmod -R 755 .</font> na pasta do projeto. '
        'A pasta prisma e o arquivo do banco precisam de permissão de escrita.',
        styles['Body']
    ))
    
    story.append(Paragraph('<b>11.4 Erro: "JWT_SECRET is not defined"</b>', styles['SubsectionTitle']))
    
    story.append(Paragraph(
        'A variável de ambiente JWT_SECRET não foi configurada. Adicione-a nas configurações '
        'do Node.js App no cPanel ou crie um arquivo .env na raiz do projeto. '
        'A chave deve ter pelo menos 32 caracteres para segurança adequada.',
        styles['Body']
    ))
    
    story.append(Paragraph('<b>11.5 Aplicação não carrega / Erro 502/503</b>', styles['SubsectionTitle']))
    
    story.append(Paragraph(
        'A aplicação pode estar com problemas de inicialização. Verifique os logs no cPanel '
        '(Node.js App > Logs). Erros comuns incluem: banco de dados não inicializado, '
        'variáveis de ambiente faltando, ou memória insuficiente. Reinicie a aplicação '
        'após corrigir os problemas.',
        styles['Body']
    ))
    
    story.append(Paragraph('<b>11.6 Problemas de Performance</b>', styles['SubsectionTitle']))
    
    story.append(Paragraph(
        'Se a aplicação estiver lenta, verifique: (1) Recursos disponíveis no plano de hospedagem; '
        '(2) Quantidade de dados no banco de dados; (3) Logs para identificar consultas lentas. '
        'Para aplicações com maior demanda, considere migrar para um VPS ou servidor dedicado.',
        styles['Body']
    ))
    
    # ==========================================
    # 12. CREDENCIAIS PADRÃO
    # ==========================================
    story.append(Paragraph('<b>12. Credenciais Padrão</b>', styles['SectionTitle']))
    
    story.append(Paragraph(
        'Após a instalação e inicialização do banco de dados com os seeds, '
        'o sistema virá com um usuário administrador pré-configurado. '
        'Use estas credenciais para o primeiro acesso e altere a senha imediatamente após.',
        styles['Body']
    ))
    
    story.append(Paragraph('<b>12.1 Acesso Administrativo</b>', styles['SubsectionTitle']))
    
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
        '<b>Importante:</b> Por segurança, altere a senha do administrador imediatamente após o primeiro acesso. '
        'Acesse Configurações > Usuários para criar novos usuários com diferentes níveis de permissão. '
        'Remova ou desative o usuário padrão após criar seu próprio administrador.',
        styles['Warning']
    ))
    
    story.append(Paragraph('<b>12.2 Dados de Exemplo Incluídos</b>', styles['SubsectionTitle']))
    
    story.append(Paragraph(
        'O seed inicial inclui dados de demonstração para facilitar o início do uso do sistema:',
        styles['Body']
    ))
    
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
    # CONCLUSÃO
    # ==========================================
    story.append(Paragraph('<b>Considerações Finais</b>', styles['SectionTitle']))
    
    story.append(Paragraph(
        'Este guia cobre todos os passos necessários para instalar o Construtor Pro em uma hospedagem '
        'cPanel com suporte a Node.js. O sistema está pronto para uso imediato após a instalação, '
        'incluindo módulos de orçamento, cronograma, diário de obras, fornecedores, financeiro e '
        'integração com inteligência artificial multi-agente.',
        styles['Body']
    ))
    
    story.append(Paragraph(
        'Para suporte adicional, consulte a documentação técnica do projeto ou entre em contato '
        'com a equipe de desenvolvimento. Manter o sistema atualizado com as últimas versões de '
        'segurança do Node.js e das dependências é fundamental para garantir a estabilidade e '
        'segurança da aplicação.',
        styles['Body']
    ))
    
    story.append(Spacer(1, 30))
    
    # Informações de contato
    footer_data = [
        ['Suporte Técnico', 'documentacao@construtorpro.com.br'],
        ['Documentação', 'docs.construtorpro.com.br'],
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
