/**
 * Proxy route for programa mutations from client components.
 * Reads the httpOnly access_token cookie and forwards to Django.
 */
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'

const DJANGO_URL = process.env.DJANGO_URL ?? 'http://localhost:8000'

async function getToken() {
    const cookieStore = await cookies()
    return cookieStore.get('access_token')?.value
}

export async function POST(request: NextRequest) {
    const token = await getToken()
    if (!token) return NextResponse.json({ error: 'No autenticado.' }, { status: 401 })

    const body = await request.json()
    const res = await fetch(`${DJANGO_URL}/api/programas/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(body),
    })
    const data = await res.json()
    return NextResponse.json(data, { status: res.status })
}
