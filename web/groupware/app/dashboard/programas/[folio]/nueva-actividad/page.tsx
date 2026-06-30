import { djangoFetch } from '@/lib/django/server'
import { redirect } from 'next/navigation'
import { ActividadForm } from '@/components/actividad-form'

type Perfil = { id: string; rol: string; has_profile: boolean }
type Programa = { folio: string; estado: string }

export default async function NuevaActividadPage({
    params,
}: {
    params: Promise<{ folio: string }>
}) {
    const { folio } = await params

    const { data: perfil } = await djangoFetch<Perfil>('/auth/me/')
    if (!perfil) redirect('/auth/login')
    if (!perfil.has_profile) redirect('/auth/activacion')
    if (perfil.rol !== 'prestador') redirect(`/dashboard/programas/${folio}`)

    const { data: programa, error } = await djangoFetch<Programa>(`/programas/${folio}/`)
    if (error || !programa) redirect('/dashboard')
    if (programa.estado !== 'en_curso') redirect(`/dashboard/programas/${folio}`)

    return (
        <div className="p-4">
            <h1 className="text-xl font-semibold mb-6">Nueva Actividad</h1>
            <ActividadForm folio={folio} />
        </div>
    )
}
