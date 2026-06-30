'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { apiFetch } from '@/lib/django/client'
import { Button } from '@/components/ui/button'

type Props = {
    actividadId: string
    validada: boolean
    comentarioActual?: string | null
}

export function ValidacionActividad({ actividadId, validada, comentarioActual }: Props) {
    const router = useRouter()
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [comentario, setComentario] = useState(comentarioActual ?? '')
    const [showForm, setShowForm] = useState(false)

    async function validar(aprobar: boolean) {
        setIsLoading(true)
        setError(null)

        const { error: apiError } = await apiFetch(`/api/actividades/${actividadId}/validar`, {
            method: 'PATCH',
            body: JSON.stringify({
                validada: aprobar,
                comentario_validacion: aprobar ? null : (comentario || null),
            }),
        })

        if (apiError) {
            setError(apiError)
            setIsLoading(false)
            return
        }

        setShowForm(false)
        router.refresh()
        setIsLoading(false)
    }

    if (validada) {
        return (
            <div className="flex items-center gap-2">
                <span className="text-xs text-green-600 font-medium">✓ Validada</span>
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => validar(false)}
                    disabled={isLoading}
                    className="text-xs h-7"
                >
                    Rechazar
                </Button>
            </div>
        )
    }

    return (
        <div className="space-y-2">
            {!showForm ? (
                <div className="flex gap-2">
                    <Button
                        size="sm"
                        onClick={() => validar(true)}
                        disabled={isLoading}
                        className="text-xs h-7"
                    >
                        ✓ Validar
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowForm(true)}
                        disabled={isLoading}
                        className="text-xs h-7"
                    >
                        ✗ Rechazar
                    </Button>
                </div>
            ) : (
                <div className="space-y-2">
                    <textarea
                        value={comentario}
                        onChange={(e) => setComentario(e.target.value)}
                        placeholder="Explica por qué se rechaza la actividad..."
                        rows={2}
                        className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                    />
                    <div className="flex gap-2">
                        <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => validar(false)}
                            disabled={isLoading}
                            className="text-xs h-7"
                        >
                            {isLoading ? '...' : 'Confirmar rechazo'}
                        </Button>
                        <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setShowForm(false)}
                            className="text-xs h-7"
                        >
                            Cancelar
                        </Button>
                    </div>
                </div>
            )}
            {error && <p className="text-xs text-red-500">{error}</p>}
        </div>
    )
}
