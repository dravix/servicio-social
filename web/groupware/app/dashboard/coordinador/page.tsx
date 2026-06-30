import { djangoFetch } from '@/lib/django/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'

const estadoColor = (estado: string) => {
    switch (estado) {
        case 'en_curso': return 'bg-green-100 text-green-800'
        case 'completado': return 'bg-blue-100 text-blue-800'
        case 'validado': return 'bg-purple-100 text-purple-800'
        case 'cancelado': return 'bg-red-100 text-red-800'
        default: return 'bg-gray-100 text-gray-700'
    }
}

const tipoLabel = (tipo: string) =>
    tipo === 'practica_profesional' ? 'Práctica Profesional' : 'Servicio Social'

type ProgramaItem = {
    folio: string
    programa: string
    tipo: string
    estado: string
    fecha_inicio: string | null
    fecha_fin: string | null
    prestador_detail: { nombre: string; apellidos: string } | null
    asesor_detail: { nombre: string; apellidos: string } | null
}

export default async function CoordinadorPage() {
    const { data: perfil } = await djangoFetch<{ rol: string; has_profile: boolean }>('/auth/me/')
    if (!perfil) redirect('/auth/login')
    if (perfil.rol !== 'coordinador') redirect('/dashboard')

    const { data: programas } = await djangoFetch<ProgramaItem[]>('/programas/')

    return (
        <div className="p-4 space-y-4">
            <div className="flex items-center justify-between">
                <h1 className="text-xl font-semibold">Gestión de Programas</h1>
                <Link
                    href="/dashboard/coordinador/nuevo-programa"
                    className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
                >
                    + Nuevo programa
                </Link>
            </div>

            <div className="rounded-xl border border-gray-200 overflow-hidden">
                <table className="w-full text-sm">
                    <thead className="bg-muted/50">
                        <tr>
                            <th className="text-left px-4 py-3 font-medium">Folio</th>
                            <th className="text-left px-4 py-3 font-medium">Programa</th>
                            <th className="text-left px-4 py-3 font-medium">Tipo</th>
                            <th className="text-left px-4 py-3 font-medium">Prestador</th>
                            <th className="text-left px-4 py-3 font-medium">Asesor</th>
                            <th className="text-left px-4 py-3 font-medium">Estado</th>
                            <th className="text-left px-4 py-3 font-medium">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {programas?.map((p) => {
                            return (
                                <tr key={p.folio} className="hover:bg-muted/20">
                                    <td className="px-4 py-3 font-mono text-xs">{p.folio}</td>
                                    <td className="px-4 py-3">{p.programa}</td>
                                    <td className="px-4 py-3 text-xs">{tipoLabel(p.tipo)}</td>
                                    <td className="px-4 py-3">
                                        {p.prestador_detail ? `${p.prestador_detail.nombre} ${p.prestador_detail.apellidos}` : <span className="text-muted-foreground">—</span>}
                                    </td>
                                    <td className="px-4 py-3">
                                        {p.asesor_detail ? `${p.asesor_detail.nombre} ${p.asesor_detail.apellidos}` : <span className="text-muted-foreground">—</span>}
                                    </td>
                                    <td className="px-4 py-3">
                                        <span className={`text-xs px-2 py-0.5 rounded-full ${estadoColor(p.estado)}`}>
                                            {p.estado.replace('_', ' ')}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3">
                                        <Link
                                            href={`/dashboard/coordinador/${p.folio}/editar`}
                                            className="text-xs text-blue-600 hover:underline"
                                        >
                                            Editar
                                        </Link>
                                    </td>
                                </tr>
                            )
                        })}
                        {(!programas || programas.length === 0) && (
                            <tr>
                                <td colSpan={7} className="px-4 py-8 text-center text-muted-foreground text-sm">
                                    No hay programas registrados. <Link href="/dashboard/coordinador/nuevo-programa" className="text-blue-600 hover:underline">Crear el primero</Link>.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    )
}
