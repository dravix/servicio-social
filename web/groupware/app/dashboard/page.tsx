import { djangoFetch } from '@/lib/django/server'
import { Calendario } from '@/components/ui/calendario'
import { redirect } from 'next/navigation'

type Perfil = { id: string; nombre: string; apellidos: string; rol: string; has_profile: boolean }
type Programa = { folio: string; programa: string; tipo: string; estado: string }

export default async function Page() {
  const { data: perfil } = await djangoFetch<Perfil>('/auth/me/')
  if (!perfil) redirect('/auth/login')
  if (!perfil.has_profile) redirect('/auth/activacion')

  const { data: programas } = await djangoFetch<Programa[]>('/programas/')

  const estadoColor = (estado: string) => {
    switch (estado) {
      case 'en_curso': return 'bg-green-100 text-green-800'
      case 'completado': return 'bg-blue-100 text-blue-800'
      case 'validado': return 'bg-purple-100 text-purple-800'
      case 'cancelado': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-700'
    }
  }

  const recentProgramas = programas?.slice(0, 5) ?? []

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
      <div className="grid auto-rows-min gap-4 md:grid-cols-3">
        <div className="rounded-xl border-gray-200 border p-4 flex flex-col justify-center">
          <p className='font-semibold text-lg'>Bienvenido, {perfil.nombre}</p>
          <br />
          <p className="text-sm text-muted-foreground">Estas son las últimas actualizaciones de tus programas.</p>
        </div>

        <div className="rounded-xl border-gray-200 border p-4">
          <p className='font-semibold'>Programas activos</p>
          <br />
          <p className='text-3xl text-center'>{programas?.length ?? 0}</p>
          <ul className='my-4 space-y-2'>
            {recentProgramas.map((programa) => (
              <li key={programa.folio} className="text-sm rounded-md p-2 hover:bg-muted/50 bg-muted/20">
                <a href={`/dashboard/programas/${programa.folio}`} className="flex items-center justify-between gap-2">
                  <span className="truncate">{programa.programa}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full shrink-0 ${estadoColor(programa.estado)}`}>
                    {programa.estado.replace('_', ' ')}
                  </span>
                </a>
              </li>
            ))}
            {recentProgramas.length === 0 && (
              <li className="text-sm text-muted-foreground text-center py-4">
                No tienes programas registrados.
              </li>
            )}
          </ul>
        </div>

        <div className="rounded-xl border-gray-200 bg-muted/20 border p-4">
          <p className='font-semibold'>Calendario de eventos</p>
          <Calendario />
        </div>

        <div className="rounded-xl border-gray-200 border p-4">
          <p className='font-semibold'>Próximas tareas</p>
          <br />
          <p className="text-sm text-muted-foreground">No hay tareas pendientes por el momento.</p>
        </div>
      </div>
    </div>
  )
}
