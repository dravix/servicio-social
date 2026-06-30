import { NextRequest, NextResponse } from 'next/server'

const DJANGO_URL = process.env.DJANGO_URL ?? 'http://localhost:8000'

export async function POST(request: NextRequest) {
    const body = await request.json()

    const res = await fetch(`${DJANGO_URL}/api/auth/register/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
    })

    const data = await res.json()

    if (!res.ok) {
        return NextResponse.json(data, { status: res.status })
    }

    return NextResponse.json(data, { status: 201 })
}
