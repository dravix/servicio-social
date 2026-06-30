'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { apiFetch } from '@/lib/django/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'

type Usuario = {
    id: string
    nombre: string
    apellidos: string
    email: string
}

type Props = {
    prestadores: Usuario[]
    asesores: Usuario[]
    folio?: string
    defaultValues?: {
        programa?: string
        tipo?: string
        prestador_id?: string
        asesor_id?: string
        fecha_inicio?: string
        fecha_fin?: string
        estado?: string
    }
    mode?: 'create' | 'edit'
}

export function ProgramaForm({ prestadores, asesores, folio, defaultValues, mode = 'create' }: Props) {
    const router = useRouter()
    const [error, setError] = useState<string | null>(null)
    const [isLoading, setIsLoading] = useState(false)

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault()
        setIsLoading(true)
        setError(null)

        const form = e.currentTarget
        const data = new FormData(form)

        const payload = {
            folio: mode === 'create' ? (data.get('folio') as string) : folio,
            programa: data.get('programa') as string,
            tipo: data.get('tipo') as string,
            prestador: (data.get('prestador_id') as string) || null,
            asesor: (data.get('asesor_id') as string) || null,
            fecha_inicio: (data.get('fecha_inicio') as string) || null,
            fecha_fin: (data.get('fecha_fin') as string) || null,
            ...(mode === 'edit' ? { estado: data.get('estado') as string } : {}),
        }

        const { error: apiError } = mode === 'create'
            ? await apiFetch('/api/programas', { method: 'POST', body: JSON.stringify(payload) })
            : await apiFetch(`/api/programas/${folio}`, { method: 'PUT', body: JSON.stringify(payload) })

        if (apiError) {
            setError(apiError)
            setIsLoading(false)
            return
        }

        router.push('/dashboard/coordinador')
        router.refresh()
    }

    return (
        <Card className="max-w-2xl">
            <CardHeader>
                <CardTitle>{mode === 'create' ? 'Nuevo Programa' : 'Editar Programa'}</CardTitle>
                <CardDescription>
                    {mode === 'create'
                        ? 'Registra un nuevo programa de Servicio Social o Práctica Profesional.'
                        : `Edita el programa con folio ${folio}.`}
                </CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                    {mode === 'create' && (
                        <div className="grid gap-2">
                            <Label htmlFor="folio">Folio</Label>
                            <Input
                                id="folio"
                                name="folio"
                                placeholder="SS-2024-001"
                                required
                                defaultValue={defaultValues?.programa}
                            />
                            <p className="text-xs text-muted-foreground">Identificador único del programa. No se puede cambiar después.</p>
                        </div>
                    )}

                    <div className="grid gap-2">
                        <Label htmlFor="programa">Nombre del programa</Label>
                        <Input
                            id="programa"
                            name="programa"
                            placeholder="Nombre del programa o institución receptora"
                            required
                            defaultValue={defaultValues?.programa}
                        />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="tipo">Tipo</Label>
                        <select
                            id="tipo"
                            name="tipo"
                            required
                            defaultValue={defaultValues?.tipo ?? 'servicio_social'}
                            className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
                        >
                            <option value="servicio_social">Servicio Social</option>
                            <option value="practica_profesional">Práctica Profesional</option>
                        </select>
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="prestador_id">Prestador</Label>
                        <select
                            id="prestador_id"
                            name="prestador_id"
                            defaultValue={defaultValues?.prestador_id ?? ''}
                            className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
                        >
                            <option value="">— Sin asignar —</option>
                            {prestadores.map((u) => (
                                <option key={u.id} value={u.id}>
                                    {u.nombre} {u.apellidos} ({u.email})
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="asesor_id">Asesor</Label>
                        <select
                            id="asesor_id"
                            name="asesor_id"
                            defaultValue={defaultValues?.asesor_id ?? ''}
                            className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
                        >
                            <option value="">— Sin asignar —</option>
                            {asesores.map((u) => (
                                <option key={u.id} value={u.id}>
                                    {u.nombre} {u.apellidos} ({u.email})
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="grid gap-2">
                            <Label htmlFor="fecha_inicio">Fecha de inicio</Label>
                            <Input
                                id="fecha_inicio"
                                name="fecha_inicio"
                                type="date"
                                defaultValue={defaultValues?.fecha_inicio}
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="fecha_fin">Fecha de fin estimada</Label>
                            <Input
                                id="fecha_fin"
                                name="fecha_fin"
                                type="date"
                                defaultValue={defaultValues?.fecha_fin}
                            />
                        </div>
                    </div>

                    {mode === 'edit' && (
                        <div className="grid gap-2">
                            <Label htmlFor="estado">Estado</Label>
                            <select
                                id="estado"
                                name="estado"
                                defaultValue={defaultValues?.estado ?? 'pendiente'}
                                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
                            >
                                <option value="pendiente">Pendiente</option>
                                <option value="en_curso">En curso</option>
                                <option value="completado">Completado</option>
                                <option value="validado">Validado</option>
                                <option value="cancelado">Cancelado</option>
                            </select>
                        </div>
                    )}

                    {error && <p className="text-sm text-red-500">{error}</p>}

                    <div className="flex gap-3">
                        <Button type="submit" disabled={isLoading}>
                            {isLoading ? 'Guardando...' : mode === 'create' ? 'Crear programa' : 'Guardar cambios'}
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => router.push('/dashboard/coordinador')}
                        >
                            Cancelar
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    )
}
