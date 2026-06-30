import { AppSidebar } from "@/components/app-sidebar"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb"
import { Separator } from "@/components/ui/separator"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { djangoFetch } from "@/lib/django/server"
import { redirect } from "next/navigation"

type Perfil = {
  id: string
  email: string
  nombre: string
  apellidos: string
  rol: string
  has_profile: boolean
}

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { data: perfil, error, status } = await djangoFetch<Perfil>('/auth/me/')

  if (error || !perfil) {
    if (status === 401) redirect('/auth/login')
    redirect('/auth/login')
  }

  if (!perfil.has_profile) {
    redirect('/auth/activacion')
  }

  const userData = {
    name: `${perfil.nombre} ${perfil.apellidos}`,
    email: perfil.email,
    rol: perfil.rol,
    avatar: '',
  }

  return (
    <SidebarProvider>
      <AppSidebar user={userData} />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
          <div className="flex items-center gap-2 px-4">
            <SidebarTrigger className="-ml-1" />
            <Separator
              orientation="vertical"
              className="mr-2 data-[orientation=vertical]:h-4"
            />
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbPage>Dashboard</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>
        </header>
        <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
