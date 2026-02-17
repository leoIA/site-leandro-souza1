import bcrypt from 'bcryptjs'
import { cookies } from 'next/headers'
import { db } from './db'
import { SignJWT, jwtVerify } from 'jose'

const SECRET_KEY = process.env.JWT_SECRET || 'construcao-saas-secret-key-2024'
const key = new TextEncoder().encode(SECRET_KEY)

export interface SessionUser {
  id: string
  email: string
  nome: string
  cargo: string | null
  permissao: string | null
  empresaId: string | null
  empresaNome?: string | null
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10)
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash)
}

export async function createSession(user: SessionUser): Promise<string> {
  const token = await new SignJWT({ user })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(key)
  
  return token
}

export async function verifySession(token: string): Promise<SessionUser | null> {
  try {
    const { payload } = await jwtVerify(token, key)
    return payload.user as SessionUser
  } catch {
    return null
  }
}

export async function getSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get('session')?.value
  
  if (!token) return null
  
  return verifySession(token)
}

export async function setSessionCookie(token: string) {
  const cookieStore = await cookies()
  cookieStore.set('session', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7, // 7 days
    path: '/'
  })
}

export async function clearSessionCookie() {
  const cookieStore = await cookies()
  cookieStore.delete('session')
}

export async function authenticateUser(email: string, password: string): Promise<{ user: SessionUser; token: string } | null> {
  const usuario = await db.usuario.findUnique({
    where: { email },
    include: {
      permissao: true,
      empresa: true
    }
  })

  if (!usuario || usuario.status !== 'ativo') {
    return null
  }

  const isValid = await verifyPassword(password, usuario.senha)
  if (!isValid) {
    return null
  }

  // Update last access
  await db.usuario.update({
    where: { id: usuario.id },
    data: { ultimoAcesso: new Date() }
  })

  const sessionUser: SessionUser = {
    id: usuario.id,
    email: usuario.email,
    nome: usuario.nome,
    cargo: usuario.cargo,
    permissao: usuario.permissao?.nome || null,
    empresaId: usuario.empresaId,
    empresaNome: usuario.empresa?.nome
  }

  const token = await createSession(sessionUser)

  return { user: sessionUser, token }
}

export async function registerUser(data: {
  nome: string
  email: string
  senha: string
  cargo?: string
  empresaId?: string
}): Promise<{ user: SessionUser; token: string } | null> {
  const existingUser = await db.usuario.findUnique({
    where: { email: data.email }
  })

  if (existingUser) {
    return null
  }

  const hashedPassword = await hashPassword(data.senha)

  // Get default permission for new users
  const permissaoPadrao = await db.permissao.findFirst({
    where: { nome: 'ORCAMENTISTA' }
  })

  const usuario = await db.usuario.create({
    data: {
      nome: data.nome,
      email: data.email,
      senha: hashedPassword,
      cargo: data.cargo || 'Orçamentista',
      permissaoId: permissaoPadrao?.id,
      empresaId: data.empresaId,
      status: 'ativo'
    },
    include: {
      permissao: true,
      empresa: true
    }
  })

  const sessionUser: SessionUser = {
    id: usuario.id,
    email: usuario.email,
    nome: usuario.nome,
    cargo: usuario.cargo,
    permissao: usuario.permissao?.nome || null,
    empresaId: usuario.empresaId,
    empresaNome: usuario.empresa?.nome
  }

  const token = await createSession(sessionUser)

  return { user: sessionUser, token }
}

export async function registerCompany(data: {
  nome: string
  cnpj: string
  email: string
  telefone?: string
  endereco?: string
  adminNome: string
  adminEmail: string
  adminSenha: string
}): Promise<{ user: SessionUser; token: string } | { error: string }> {
  // Check if CNPJ already exists
  const existingEmpresa = await db.empresa.findUnique({
    where: { cnpj: data.cnpj }
  })

  if (existingEmpresa) {
    return { error: 'CNPJ já cadastrado' }
  }

  // Check if email already exists
  const existingUser = await db.usuario.findUnique({
    where: { email: data.adminEmail }
  })

  if (existingUser) {
    return { error: 'Email já cadastrado' }
  }

  // Get plano gratuito
  const planoGratuito = await db.plano.findFirst({
    where: { codigo: 'GRATUITO' }
  })

  // Get admin empresa permission
  const adminPermissao = await db.permissao.findFirst({
    where: { nome: 'ADMIN_EMPRESA' }
  })

  const hashedPassword = await hashPassword(data.adminSenha)

  // Create empresa and admin user in transaction
  const result = await db.$transaction(async (tx) => {
    const empresa = await tx.empresa.create({
      data: {
        nome: data.nome,
        cnpj: data.cnpj,
        email: data.email,
        telefone: data.telefone,
        endereco: data.endereco,
        planoId: planoGratuito?.id,
        status: 'ativo',
        dataExpiracao: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days
      }
    })

    const usuario = await tx.usuario.create({
      data: {
        nome: data.adminNome,
        email: data.adminEmail,
        senha: hashedPassword,
        cargo: 'Administrador',
        permissaoId: adminPermissao?.id,
        empresaId: empresa.id,
        status: 'ativo'
      },
      include: {
        permissao: true,
        empresa: true
      }
    })

    return { empresa, usuario }
  })

  const sessionUser: SessionUser = {
    id: result.usuario.id,
    email: result.usuario.email,
    nome: result.usuario.nome,
    cargo: result.usuario.cargo,
    permissao: result.usuario.permissao?.nome || null,
    empresaId: result.usuario.empresaId,
    empresaNome: result.usuario.empresa?.nome
  }

  const token = await createSession(sessionUser)

  return { user: sessionUser, token }
}
