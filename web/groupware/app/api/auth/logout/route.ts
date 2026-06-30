import { NextResponse } from 'next/server'

export async function POST() {
    const response = NextResponse.json({ detail: 'Sesión cerrada.' })
    response.cookies.delete('access_token')
    response.cookies.delete('refresh_token')
    return response
}
