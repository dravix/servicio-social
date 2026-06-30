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

    // Support both JSON and FormData (file uploads)
    const contentType = request.headers.get('content-type') ?? ''
    let body: BodyInit
    let headers: Record<string, string> = { Authorization: `Bearer ${token}` }

    if (contentType.includes('multipart/form-data')) {
        body = await request.formData()
        // Don't set Content-Type — fetch will set it with boundary automatically
    } else {
        body = JSON.stringify(await request.json())
        headers['Content-Type'] = 'application/json'
    }

    const res = await fetch(`${DJANGO_URL}/api/actividades/`, {
        method: 'POST',
        headers,
        body,
    })
    const data = await res.json()
    return NextResponse.json(data, { status: res.status })
}
