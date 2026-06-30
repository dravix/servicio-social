'use client'

import { cn } from '@/lib/utils'
import { apiFetch } from '@/lib/django/client'
import { Button } from '@/components/ui/button'
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useRouter } from 'next/navigation'
import { useState } from 'react'


export function ActivacionForm({ className, ...props }: React.ComponentPropsWithoutRef<'div'>) {
    const [nombre, setNombre] = useState('')
    const [apellidos, setApellidos] = useState('')
    const [matricula, setMatricula] = useState('')
    const [telefono, setTelefono] = useState('')
    const [error, setError] = useState<string | null>(null)
    const [isLoading, setIsLoading] = useState(false)
    const router = useRouter()

    const handleActivacion = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsLoading(true)
        setError(null)

        try {
            const { error: apiError } = await apiFetch('/api/auth/activate', {
                method: 'POST',
                body: JSON.stringify({
                    nombre,
                    apellidos,
                    matricula: matricula ? parseInt(matricula) : null,
                    telefono,
                }),
            })
            if (apiError) throw new Error(apiError)
            router.push('/dashboard')
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : 'Error al activar la cuenta')
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className={cn('flex flex-col gap-6', className)} {...props}>
            <Card>
                <CardHeader>
                    <CardTitle className="text-2xl">Continua con tu registro</CardTitle>
                    <CardDescription>Completa la activación de tu cuenta llenando los siguientes campos necesarios</CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleActivacion}>
                        <div className="flex flex-col gap-6">
                            <div className="grid gap-2">
                                <Label htmlFor="nombre">Nombre</Label>
                                <Input
                                    id="nombre"
                                    type="text"
                                    placeholder="Tu nombre"
                                    required
                                    value={nombre}
                                    onChange={(e) => setNombre(e.target.value)}
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="apellidos">Apellidos</Label>
                                <Input
                                    id="apellidos"
                                    type="text"
                                    placeholder="Tus apellidos"
                                    required
                                    value={apellidos}
                                    onChange={(e) => setApellidos(e.target.value)}
                                />
                            </div>
                            <div className="grid gap-2">
                                <div className="flex items-center">
                                    <Label htmlFor="matricula">Matrícula</Label>
                                </div>
                                <Input
                                    id="matricula"
                                    type="number"
                                    required
                                    value={matricula}
                                    onChange={(e) => setMatricula(e.target.value)}
                                />
                            </div>
                            <div className="grid gap-2">
                                <div className="flex items-center">
                                    <Label htmlFor="telefono">Teléfono</Label>
                                </div>
                                <Input
                                    id="telefono"
                                    type="text"
                                    required
                                    value={telefono}
                                    onChange={(e) => setTelefono(e.target.value)}
                                />
                            </div>

                            {error && <p className="text-sm text-red-500">{error}</p>}
                            <Button type="submit" className="w-full" disabled={isLoading}>
                                {isLoading ? 'Activando cuenta...' : 'Completar registro'}
                            </Button>
                        </div>
                        <div className="mt-4 text-center text-xs">
                            Si eres asesor asignaremos todos los programas donde el correo registrado corresponda con el que has usado para registrarte (independiente al de notificacion) en caso de aclaraciones puedes contactar a soporte {' '}
                            <Link href="/auth/login" className="underline underline-offset-4">
                                Contactar a soporte
                            </Link>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    )
}
