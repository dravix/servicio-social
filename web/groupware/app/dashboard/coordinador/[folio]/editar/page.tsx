import { djangoFetch } from '@/lib/django/server'
import { redirect } from 'next/navigation'
import { ProgramaForm } from '@/components/programa-form'

type Usuario = { id: string; nombre: string; apellidos: string; email: string }
type Programa = {
    folio: string; programa: string; tipo: string; estado: string
    prestador: string | null; asesor: string | null
    fecha_inicio: string | null; fecha_fin: string | null
}

export default async function EditarProgramaPage({
    params,
}: {
    params: Promise<{ folio: string }>
}) {
    const { folio } = await params

    const { data: perfil } = await djangoFetch<{ rol: string }>('/auth/me/')
    if (!perfil) redirect('/auth/login')
    if (perfil.rol !== 'coordinador') redirect('/dashboard')

    const [{ data: programa }, { data: prestadores }, { data: asesores }] = await Promise.all([
        djangoFetch<Programa>(`/programas/${folio}/`),
        djangoFetch<Usuario[]>('/usuarios/?rol=prestador'),
        djangoFetch<Usuario[]>('/usuarios/?rol=asesor'),
    ])

    if (!programa) redirect('/dashboard/coordinador')

    return (
        <div className="p-4">
            <h1 className="text-xl font-semibold mb-6">Editar Programa — {folio}</h1>
            <ProgramaForm
                prestadores={prestadores ?? []}
                asesores={asesores ?? []}
                folio={folio}
                defaultValues={{
                    programa: programa.programa,
                    tipo: programa.tipo,
                    prestador_id: programa.prestador ?? '',
                    asesor_id: programa.asesor ?? '',
                    fecha_inicio: programa.fecha_inicio ?? '',
                    fecha_fin: programa.fecha_fin ?? '',
                    estado: programa.estado,
                }}
                mode="edit"
            />
        </div>
    )
}
