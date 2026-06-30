import { djangoFetch } from '@/lib/django/server'
import { redirect } from 'next/navigation'
import { ProgramaForm } from '@/components/programa-form'

type Usuario = { id: string; nombre: string; apellidos: string; email: string }

export default async function NuevoProgramaPage() {
    const { data: perfil } = await djangoFetch<{ rol: string }>('/auth/me/')
    if (!perfil) redirect('/auth/login')
    if (perfil.rol !== 'coordinador') redirect('/dashboard')

    const [{ data: prestadores }, { data: asesores }] = await Promise.all([
        djangoFetch<Usuario[]>('/usuarios/?rol=prestador'),
        djangoFetch<Usuario[]>('/usuarios/?rol=asesor'),
    ])

    return (
        <div className="p-4">
            <h1 className="text-xl font-semibold mb-6">Nuevo Programa</h1>
            <ProgramaForm
                prestadores={prestadores ?? []}
                asesores={asesores ?? []}
                mode="create"
            />
        </div>
    )
}
