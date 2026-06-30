import { NextRequest, NextResponse } from 'next/server'

const DJANGO_URL = process.env.DJANGO_URL ?? 'http://localhost:8000'

export async function POST(request: NextRequest) {
    const body = await request.json()

    const res = await fetch(`${DJANGO_URL}/api/auth/token/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
    })

    const data = await res.json()

    if (!res.ok) {
        return NextResponse.json(
            { error: data.detail ?? 'Credenciales inválidas' },
            { status: res.status }
        )
    }

    const response = NextResponse.json({
        has_profile: data.has_profile,
        rol: data.rol,
        nombre: data.nombre,
        apellidos: data.apellidos,
    })

    const isProd = process.env.NODE_ENV === 'production'

    response.cookies.set('access_token', data.access, {
        httpOnly: true,
        secure: isProd,
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 8, // 8 hours
    })

    response.cookies.set('refresh_token', data.refresh, {
        httpOnly: true,
        secure: isProd,
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 24 * 30, // 30 days
    })

    return response
}
