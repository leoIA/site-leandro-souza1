import { NextRequest, NextResponse } from 'next/server'
import { registerUser, registerCompany, setSessionCookie } from '@/lib/auth'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { tipo, ...data } = body

    if (tipo === 'empresa') {
      // Registro de nova empresa
      if (!data.nome || !data.cnpj || !data.email || !data.adminNome || !data.adminEmail || !data.adminSenha) {
        return NextResponse.json(
          { error: 'Todos os campos obrigatórios devem ser preenchidos' },
          { status: 400 }
        )
      }

      const result = await registerCompany(data)

      if ('error' in result) {
        return NextResponse.json({ error: result.error }, { status: 400 })
      }

      await setSessionCookie(result.token)
      return NextResponse.json({ user: result.user })
    } else {
      // Registro de usuário em empresa existente
      if (!data.nome || !data.email || !data.senha) {
        return NextResponse.json(
          { error: 'Nome, email e senha são obrigatórios' },
          { status: 400 }
        )
      }

      const result = await registerUser(data)

      if (!result) {
        return NextResponse.json(
          { error: 'Email já cadastrado' },
          { status: 400 }
        )
      }

      await setSessionCookie(result.token)
      return NextResponse.json({ user: result.user })
    }
  } catch (error) {
    console.error('Register error:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}
