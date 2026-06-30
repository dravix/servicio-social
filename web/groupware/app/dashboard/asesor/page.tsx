import { djangoFetch } from '@/lib/django/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'

const estadoBadge = (estado: string) => {
    const map: Record<string, string> = {
        en_curso: 'bg-green-100 text-green-800',
        completado: 'bg-blue-100 text-blue-800',
        validado: 'bg-purple-100 text-purple-800',
        cancelado: 'bg-red-100 text-red-800',
        pendiente: 'bg-gray-100 text-gray-700',
    }
    return map[estado] ?? 'bg-gray-100 text-gray-700'
}

type ProgramaItem = {
    folio: string; programa: string; tipo: string; estado: string
    prestador_detail: { nombre: string; apellidos: string } | null
    actividades_count: number; actividades_pendientes: number
}

export default async function AsesorPage() {
    const { data: perfil } = await djangoFetch<{ rol: string }>('/auth/me/')
    if (!perfil) redirect('/auth/login')
    if (perfil.rol !== 'asesor') redirect('/dashboard')

    const { data: programas } = await djangoFetch<ProgramaItem[]>('/programas/')

    return (
        <div className="p-4 space-y-4">
            <h1 className="text-xl font-semibold">Programas Asignados</h1>

            {(!programas || programas.length === 0) ? (
                <div className="rounded-xl border border-dashed border-gray-200 p-8 text-center text-sm text-muted-foreground">
                    No tienes programas asignados aún.
                </div>
            ) : (
                <div className="grid gap-3">
                    {programas.map((p) => {
                        const pendientes = p.actividades_pendientes
                        const total = p.actividades_count

                        return (
                            <div key={p.folio} className="rounded-xl border border-gray-200 p-4 hover:border-gray-300 transition-colors">
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-1">
                                            <p className="font-medium">{p.programa}</p>
                                            <span className={`text-xs px-2 py-0.5 rounded-full ${estadoBadge(p.estado)}`}>
                                                {p.estado.replace('_', ' ')}
                                            </span>
                                        </div>
                                        <p className="text-xs text-muted-foreground font-mono mb-1">{p.folio}</p>
                                        <p className="text-sm text-muted-foreground">
                                            {p.prestador_detail ? `${p.prestador_detail.nombre} ${p.prestador_detail.apellidos}` : 'Sin prestador'}
                                        </p>
                                        {pendientes > 0 && (
                                            <p className="text-xs text-amber-600 mt-1">
                                                {pendientes} actividad{pendientes !== 1 ? 'es' : ''} pendiente{pendientes !== 1 ? 's' : ''} de validar
                                            </p>
                                        )}
                                        {pendientes === 0 && total > 0 && (
                                            <p className="text-xs text-green-600 mt-1">
                                                Todas las actividades validadas ({total})
                                            </p>
                                        )}
                                    </div>
                                    <Link
                                        href={`/dashboard/programas/${p.folio}`}
                                        className="text-sm text-blue-600 hover:underline shrink-0"
                                    >
                                        Ver programa →
                                    </Link>
                                </div>
                            </div>
                        )
                    })}
                </div>
            )}
        </div>
    )
}
