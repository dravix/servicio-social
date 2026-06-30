'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'

type Props = {
    folio: string

export function ActividadForm({ folio }: Props) {
    const router = useRouter()
    const [error, setError] = useState<string | null>(null)
    const [isLoading, setIsLoading] = useState(false)
    const [fileName, setFileName] = useState<string | null>(null)

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault()
        setIsLoading(true)
        setError(null)

        const form = e.currentTarget
        const formData = new FormData(form)

        // The file input is named 'evidencia' — FormData will include it automatically
        // Add missing fields that aren't in the form directly
        formData.set('programa', folio)

        const res = await fetch('/api/actividades', {
            method: 'POST',
            body: formData,
            // Don't set Content-Type — browser sets multipart boundary automatically
        })

        const data = await res.json()

        if (!res.ok) {
            setError(data.detail ?? data.error ?? 'Error al registrar la actividad')
            setIsLoading(false)
            return
        }

        router.push(`/dashboard/programas/${folio}`)
        router.refresh()
    }

    return (
        <Card className="max-w-xl">
            <CardHeader>
                <CardTitle>Nueva Actividad</CardTitle>
                <CardDescription>
                    Registra una actividad realizada en el programa {folio}.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid gap-2">
                        <Label htmlFor="titulo">Título de la actividad</Label>
                        <Input
                            id="titulo"
                            name="titulo"
                            placeholder="Ej. Capacitación en sistemas de información"
                            required
                        />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="descripcion">Descripción (opcional)</Label>
                        <textarea
                            id="descripcion"
                            name="descripcion"
                            placeholder="Describe brevemente la actividad realizada..."
                            rows={3}
                            className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                        />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="fecha">Fecha de la actividad</Label>
                        <Input
                            id="fecha"
                            name="fecha"
                            type="date"
                            required
                        />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="evidencia">Evidencia (PDF, imagen)</Label>
                        <input
                            id="evidencia"
                            name="evidencia"
                            type="file"
                            accept=".pdf,.jpg,.jpeg,.png,.webp"
                            onChange={(e) => setFileName(e.target.files?.[0]?.name ?? null)}
                            className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm file:border-0 file:bg-transparent file:text-sm file:font-medium cursor-pointer"
                        />
                        {fileName && (
                            <p className="text-xs text-muted-foreground">Archivo seleccionado: {fileName}</p>
                        )}
                    </div>

                    {error && <p className="text-sm text-red-500">{error}</p>}

                    <div className="flex gap-3">
                        <Button type="submit" disabled={isLoading}>
                            {isLoading ? 'Guardando...' : 'Registrar actividad'}
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => router.push(`/dashboard/programas/${folio}`)}
                        >
                            Cancelar
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    )
}
