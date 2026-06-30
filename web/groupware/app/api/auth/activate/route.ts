import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'

const DJANGO_URL = process.env.DJANGO_URL ?? 'http://localhost:8000'

export async function POST(request: NextRequest) {
    const cookieStore = await cookies()
    const token = cookieStore.get('access_token')?.value

    if (!token) {
        return NextResponse.json({ error: 'No autenticado.' }, { status: 401 })
    }

    const body = await request.json()

    const res = await fetch(`${DJANGO_URL}/api/auth/activate/`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(body),
    })

    const data = await res.json()

    if (!res.ok) {
        return NextResponse.json(data, { status: res.status })
    }

    return NextResponse.json(data, { status: 201 })
}
