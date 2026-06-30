import { djangoFetch } from '@/lib/django/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { ValidacionActividad } from '@/components/validacion-actividad'

type Perfil = { id: string; rol: string; has_profile: boolean }
type Programa = {
    folio: string; programa: string; tipo: string; estado: string
    fecha_inicio: string | null; fecha_fin: string | null
    prestador_detail: { nombre: string; apellidos: string } | null
    asesor_detail: { nombre: string; apellidos: string } | null
}
type Actividad = {
    id: string; titulo: string; descripcion: string | null
    evidencia_url: string | null; fecha: string | null
    validada: boolean; comentario_validacion: string | null
}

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

const actividadBadge = (validada: boolean, comentario: string | null) => {
    if (validada) return 'bg-green-100 text-green-800'
    if (comentario) return 'bg-red-100 text-red-800'
    return 'bg-yellow-100 text-yellow-800'
}

const actividadLabel = (validada: boolean, comentario: string | null) => {
    if (validada) return 'Validada'
    if (comentario) return 'Rechazada'
    return 'Pendiente'
}

export default async function ProgramaDetallePage({
    params,
}: {
    params: Promise<{ folio: string }>
}) {
    const { folio } = await params

    const { data: perfil } = await djangoFetch<Perfil>('/auth/me/')
    if (!perfil) redirect('/auth/login')
    if (!perfil.has_profile) redirect('/auth/activacion')

    const { data: programa, error: programaError } = await djangoFetch<Programa>(`/programas/${folio}/`)
    if (programaError || !programa) redirect('/dashboard')

    const { data: actividades } = await djangoFetch<Actividad[]>(`/actividades/?programa=${folio}`)

    const actividadesValidadas = actividades?.filter((a) => a.validada).length ?? 0
    const puedeSubirActividad = perfil.rol === 'prestador' && programa.estado === 'en_curso'
    const puedeValidar = perfil.rol === 'asesor' || perfil.rol === 'coordinador'

    return (
        <div className="p-4 space-y-6">
            {/* Header */}
            <div className="flex items-start justify-between gap-4">
                <div>
                    <p className="text-xs text-muted-foreground font-mono mb-1">{programa.folio}</p>
                    <h1 className="text-xl font-semibold">{programa.programa}</h1>
                    <p className="text-sm text-muted-foreground">
                        {programa.tipo === 'practica_profesional' ? 'Práctica Profesional' : 'Servicio Social'}
                    </p>
                </div>
                <span className={`text-sm px-3 py-1 rounded-full shrink-0 ${estadoBadge(programa.estado)}`}>
                    {programa.estado.replace('_', ' ')}
                </span>
            </div>

            {/* Info del programa */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                    <p className="text-muted-foreground">Prestador</p>
                    <p className="font-medium">
                        {programa.prestador_detail
                            ? `${programa.prestador_detail.nombre} ${programa.prestador_detail.apellidos}`
                            : '—'}
                    </p>
                </div>
                <div>
                    <p className="text-muted-foreground">Asesor</p>
                    <p className="font-medium">
                        {programa.asesor_detail
                            ? `${programa.asesor_detail.nombre} ${programa.asesor_detail.apellidos}`
                            : '—'}
                    </p>
                </div>
                <div>
                    <p className="text-muted-foreground">Fecha inicio</p>
                    <p className="font-medium">{programa.fecha_inicio ?? '—'}</p>
                </div>
                <div>
                    <p className="text-muted-foreground">Fecha fin</p>
                    <p className="font-medium">{programa.fecha_fin ?? '—'}</p>
                </div>
            </div>

            {/* Actividades */}
            <div>
                <div className="flex items-center justify-between mb-3">
                    <h2 className="font-semibold">
                        Actividades
                        <span className="ml-2 text-sm font-normal text-muted-foreground">
                            ({actividadesValidadas} validadas / {actividades?.length ?? 0} total)
                        </span>
                    </h2>
                    {puedeSubirActividad && (
                        <Link
                            href={`/dashboard/programas/${folio}/nueva-actividad`}
                            className="inline-flex items-center gap-2 rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
                        >
                            + Nueva actividad
                        </Link>
                    )}
                </div>

                {(!actividades || actividades.length === 0) ? (
                    <div className="rounded-xl border border-dashed border-gray-200 p-8 text-center text-sm text-muted-foreground">
                        No hay actividades registradas.
                        {puedeSubirActividad && (
                            <> <Link href={`/dashboard/programas/${folio}/nueva-actividad`} className="text-blue-600 hover:underline">Registrar la primera</Link>.</>
                        )}
                    </div>
                ) : (
                    <div className="space-y-2">
                        {actividades.map((actividad) => (
                            <div key={actividad.id} className="rounded-xl border border-gray-200 p-4">
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-1">
                                            <p className="font-medium text-sm">{actividad.titulo}</p>
                                            <span className={`text-xs px-2 py-0.5 rounded-full ${actividadBadge(actividad.validada, actividad.comentario_validacion)}`}>
                                                {actividadLabel(actividad.validada, actividad.comentario_validacion)}
                                            </span>
                                        </div>
                                        <p className="text-xs text-muted-foreground mb-1">{actividad.fecha}</p>
                                        {actividad.descripcion && (
                                            <p className="text-sm text-muted-foreground">{actividad.descripcion}</p>
                                        )}
                                        {actividad.comentario_validacion && (
                                            <p className="text-xs text-red-600 mt-1">
                                                Comentario del asesor: {actividad.comentario_validacion}
                                            </p>
                                        )}
                                    </div>
                                    <div className="flex flex-col items-end gap-2 shrink-0">
                                        {actividad.evidencia_url && (
                                            <a
                                                href={actividad.evidencia_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-xs text-blue-600 hover:underline"
                                            >
                                                Ver evidencia
                                            </a>
                                        )}
                                        {puedeValidar && (
                                            <ValidacionActividad
                                                actividadId={actividad.id}
                                                validada={actividad.validada}
                                                comentarioActual={actividad.comentario_validacion}
                                            />
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}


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

const actividadBadge = (validada: boolean, comentario: string | null) => {
    if (validada) return 'bg-green-100 text-green-800'
    if (comentario) return 'bg-red-100 text-red-800'
    return 'bg-yellow-100 text-yellow-800'
}

const actividadLabel = (validada: boolean, comentario: string | null) => {
    if (validada) return 'Validada'
    if (comentario) return 'Rechazada'
    return 'Pendiente'
}

export default async function ProgramaDetallePage({
    params,
}: {
    params: Promise<{ folio: string }>
}) {
    const { folio } = await params
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) redirect('/auth/login')

    const { data: perfil } = await supabase
        .from('usuarios')
        .select('id, rol')
        .eq('auth_id', user.id)
        .single()

    if (!perfil) redirect('/auth/activacion')

    const { data: programa } = await supabase
        .from('programas')
        .select(`
      folio,
      programa,
      tipo,
      estado,
      fecha_inicio,
      fecha_fin,
      prestador:prestador_id ( nombre, apellidos ),
      asesor:asesor_id ( nombre, apellidos )
    `)
        .eq('folio', folio)
        .single()

    if (!programa) redirect('/dashboard')

    // Verificar acceso: solo el prestador dueño, el asesor asignado, o el coordinador
    if (perfil.rol !== 'coordinador') {
        const esPrestador = perfil.rol === 'prestador'
        const esAsesor = perfil.rol === 'asesor'

        if (esPrestador) {
            const { data: check } = await supabase
                .from('programas')
                .select('folio')
                .eq('folio', folio)
                .eq('prestador_id', perfil.id)
                .single()
            if (!check) redirect('/dashboard')
        }

        if (esAsesor) {
            const { data: check } = await supabase
                .from('programas')
                .select('folio')
                .eq('folio', folio)
                .eq('asesor_id', perfil.id)
                .single()
            if (!check) redirect('/dashboard')
        }
    }

    const { data: actividades } = await supabase
        .from('actividades')
        .select('id, titulo, descripcion, evidencia_url, fecha, validada, comentario_validacion')
        .eq('programa_id', folio)
        .order('fecha', { ascending: false })

    const actividadesValidadas = actividades?.filter((a) => a.validada).length ?? 0
    const prestador = programa.prestador as { nombre: string; apellidos: string } | null
    const asesor = programa.asesor as { nombre: string; apellidos: string } | null
    const puedeSubirActividad = perfil.rol === 'prestador' && programa.estado === 'en_curso'
    const puedeValidar = perfil.rol === 'asesor' || perfil.rol === 'coordinador'
                    </p >
                </div >
        <span className={`text-sm px-3 py-1 rounded-full shrink-0 ${estadoBadge(programa.estado)}`}>
            {programa.estado.replace('_', ' ')}
        </span>
            </div >

        {/* Info del programa */ }
        < div className = "grid grid-cols-2 md:grid-cols-4 gap-4 text-sm" >
                <div>
                    <p className="text-muted-foreground">Prestador</p>
                    <p className="font-medium">{prestador ? `${prestador.nombre} ${prestador.apellidos}` : '—'}</p>
                </div>
                <div>
                    <p className="text-muted-foreground">Asesor</p>
                    <p className="font-medium">{asesor ? `${asesor.nombre} ${asesor.apellidos}` : '—'}</p>
                </div>
                <div>
                    <p className="text-muted-foreground">Fecha inicio</p>
                    <p className="font-medium">{programa.fecha_inicio ?? '—'}</p>
                </div>
                <div>
                    <p className="text-muted-foreground">Fecha fin</p>
                    <p className="font-medium">{programa.fecha_fin ?? '—'}</p>
                </div>
            </div >

        {/* Actividades */ }
        < div >
        <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold">
                Actividades
                <span className="ml-2 text-sm font-normal text-muted-foreground">
                    ({actividadesValidadas} validadas / {actividades?.length ?? 0} total)
                </span>
            </h2>
            {puedeSubirActividad && (
                <Link
                    href={`/dashboard/programas/${folio}/nueva-actividad`}
                    className="inline-flex items-center gap-2 rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
                >
                    + Nueva actividad
                </Link>
            )}
        </div>

    {
        (!actividades || actividades.length === 0) ? (
            <div className="rounded-xl border border-dashed border-gray-200 p-8 text-center text-sm text-muted-foreground">
                No hay actividades registradas.
                {puedeSubirActividad && (
                    <> <Link href={`/dashboard/programas/${folio}/nueva-actividad`} className="text-blue-600 hover:underline">Registrar la primera</Link>.</>
                )}
            </div>
        ) : (
            <div className="space-y-2">
                {actividades.map((actividad) => (
                    <div key={actividad.id} className="rounded-xl border border-gray-200 p-4">
                        <div className="flex items-start justify-between gap-3">
                            <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                    <p className="font-medium text-sm">{actividad.titulo}</p>
                                    <span className={`text-xs px-2 py-0.5 rounded-full ${actividadBadge(actividad.validada, actividad.comentario_validacion)}`}>
                                        {actividadLabel(actividad.validada, actividad.comentario_validacion)}
                                    </span>
                                </div>
                                <p className="text-xs text-muted-foreground mb-1">{actividad.fecha}</p>
                                {actividad.descripcion && (
                                    <p className="text-sm text-muted-foreground">{actividad.descripcion}</p>
                                )}
                                {actividad.comentario_validacion && (
                                    <p className="text-xs text-red-600 mt-1">
                                        Comentario del asesor: {actividad.comentario_validacion}
                                    </p>
                                )}
                            </div>
                            <div className="flex flex-col items-end gap-2 shrink-0">
                                {actividad.evidencia_url && (
                                    <a
                                        href={actividad.evidencia_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-xs text-blue-600 hover:underline"
                                    >
                                        Ver evidencia
                                    </a>
                                )}
                                {puedeValidar && (
                                    <ValidacionActividad
                                        actividadId={actividad.id}
                                        validada={actividad.validada}
                                        comentarioActual={actividad.comentario_validacion}
                                        asesorId={perfil.id}
                                    />
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        )
    }
            </div >
        </div >
    )
}
