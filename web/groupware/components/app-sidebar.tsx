"use client"

import * as React from "react"
import {
  Bird,
  BookOpen,
  ClipboardList,
  Settings2,
  ShieldCheck,
  SquareTerminal,
  Users,
} from "lucide-react"

import { NavMain } from "@/components/nav-main"
import { NavUser } from "@/components/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar"

type UserData = {
  name: string
  email: string
  rol: string
  avatar: string
}

const navByRol = (rol: string) => {
  const prestadorNav = [
    {
      title: "Mis Programas",
      url: "/dashboard/programas",
      icon: SquareTerminal,
      isActive: true,
      items: [
        { title: "Ver programas", url: "/dashboard/programas" },
        { title: "Actividades", url: "/dashboard/actividades" },
      ],
    },
  ]

  const asesorNav = [
    {
      title: "Programas Asignados",
      url: "/dashboard/asesor",
      icon: ClipboardList,
      isActive: true,
      items: [
        { title: "Mis asignaciones", url: "/dashboard/asesor" },
      ],
    },
  ]

  const coordinadorNav = [
    {
      title: "Gestión",
      url: "/dashboard/coordinador",
      icon: ShieldCheck,
      isActive: true,
      items: [
        { title: "Todos los programas", url: "/dashboard/coordinador" },
        { title: "Nuevo programa", url: "/dashboard/coordinador/nuevo-programa" },
        { title: "Usuarios", url: "/dashboard/coordinador/usuarios" },
      ],
    },
    {
      title: "Programas",
      url: "/dashboard/programas",
      icon: SquareTerminal,
      items: [
        { title: "Ver programas", url: "/dashboard/programas" },
      ],
    },
  ]

  switch (rol) {
    case 'coordinador': return coordinadorNav
    case 'asesor': return [...asesorNav, ...prestadorNav]
    default: return prestadorNav
  }
}

const rolLabel = (rol: string) => {
  switch (rol) {
    case 'coordinador': return 'Coordinador'
    case 'asesor': return 'Asesor'
    default: return 'Prestador de servicio'
  }
}

export function AppSidebar({
  user,
  ...props
}: React.ComponentProps<typeof Sidebar> & { user: UserData }) {
  const navItems = navByRol(user.rol)

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <div className="flex items-center gap-2 px-2 py-2">
          <Bird className="h-6 w-6 shrink-0" />
          <div className="grid flex-1 text-left text-sm leading-tight">
            <span className="truncate font-semibold">Groupware BUAP</span>
            <span className="truncate text-xs text-muted-foreground">{rolLabel(user.rol)}</span>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navItems} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
