# Especificación del Proyecto: Groupware de Servicio Social y Práctica Profesional

**Institución:** Benemérita Universidad Autónoma de Puebla (BUAP)  
**Versión:** 1.0  
**Fecha:** 2024-06-29  
**Rama activa:** `redo`  
**Estado:** En desarrollo activo

---

## 1. Contexto y Problema

### 1.1 Problema que resuelve

La BUAP requiere que cada estudiante cumpla con un período de Servicio Social o Práctica Profesional como requisito de titulación. El proceso actual involucra a tres actores (prestador, asesor institucional, coordinador) con flujos de comunicación y seguimiento que hoy ocurren de forma fragmentada: correo electrónico, formatos físicos y sistemas independientes sin integración.

**Dolores concretos:**
- Registro manual de prestadores, propenso a errores y pérdida de información.
- Asesores sin visibilidad centralizada de sus prestadores asignados.
- Coordinadores sin trazabilidad del estado de cada programa.
- Seguimiento de actividades y evidencias sin repositorio común.

### 1.2 Objetivo del sistema

Proveer una plataforma web unificada (Groupware) que centralice el registro, asignación, seguimiento y comunicación entre prestadores de servicio, asesores y coordinadores durante el ciclo de vida completo de un programa de Servicio Social o Práctica Profesional.

---

## 2. Actores y Roles

| Rol | Descripción | Acceso principal |
|---|---|---|
| **Prestador** | Estudiante BUAP realizando su servicio/práctica | Registro, consulta de su programa, entrega de actividades |
| **Asesor** | Docente o profesionista que supervisa a los prestadores | Visualización de programas asignados, validación de actividades |
| **Coordinador** | Personal administrativo de la unidad académica | Gestión de programas, asignación de asesores, reportes globales |

### 2.1 Matriz de permisos

| Entidad | Prestador | Asesor | Coordinador |
|---|---|---|---|
| Ver sus programas | ✅ | ✅ (solo asignados) | ✅ (todos) |
| Registrar programa | ❌ | ❌ | ✅ |
| Asignar asesor | ❌ | ❌ | ✅ |
| Subir actividades | ✅ | ❌ | ❌ |
| Validar actividades | ❌ | ✅ | ✅ |
| Generar reportes | ❌ | ❌ | ✅ |
| Administrar usuarios | ❌ | ❌ | ✅ |

---

## 3. Modelo de Datos

### 3.1 Entidades principales

```
┌─────────────────┐       ┌─────────────────┐       ┌─────────────────┐
│    usuarios     │       │    programas    │       │   actividades   │
├─────────────────┤       ├─────────────────┤       ├─────────────────┤
│ id (UUID)       │──┐    │ folio (PK)      │──┐    │ id (UUID)       │
│ auth_id (UUID)  │  │    │ programa (str)  │  │    │ programa_id     │
│ nombre (str)    │  └───▶│ tipo (enum)     │  └───▶│ titulo (str)    │
│ apellidos (str) │       │ prestador_id    │       │ descripcion     │
│ matricula (int) │       │ asesor_id       │       │ evidencia (url) │
│ telefono (str)  │       │ estado (enum)   │       │ fecha (date)    │
│ email (str)     │       │ fecha_inicio    │       │ validada (bool) │
│ rol (enum)      │       │ fecha_fin       │       │ validada_por    │
│ created_at      │       │ created_at      │       │ created_at      │
└─────────────────┘       └─────────────────┘       └─────────────────┘
```

### 3.2 Enumeraciones

**`programas.tipo`**
- `servicio_social` — Servicio Social universitario
- `practica_profesional` — Práctica Profesional

**`programas.estado`**
- `pendiente` — Registrado, sin iniciar
- `en_curso` — En ejecución activa
- `completado` — Horas cumplidas, pendiente de validación
- `validado` — Cerrado y aprobado
- `cancelado` — Dado de baja

**`usuarios.rol`**
- `prestador`
- `asesor`
- `coordinador`

---

## 4. Flujos de Usuario

### 4.1 Flujo de registro de prestador (dos pasos)

```
[Usuario nuevo]
     │
     ▼
 /auth/sign-up
 ┌────────────────────┐
 │ email              │──▶ Supabase Auth ──▶ Envío de correo de confirmación
 │ contraseña         │
 └────────────────────┘
     │
     ▼ (link en correo)
 /auth/activacion
 ┌────────────────────┐
 │ nombre             │
 │ apellidos          │──▶ INSERT usuarios ──▶ /dashboard
 │ matrícula          │
 │ teléfono           │
 └────────────────────┘
```

### 4.2 Flujo de seguimiento de programa

```
[Prestador en /dashboard]
     │
     ├──▶ Ver programas activos (lista con folio + nombre)
     │
     ├──▶ /dashboard/programas
     │         └──▶ Detalle de programa
     │                   └──▶ Subir actividad (título, descripción, evidencia)
     │
     └──▶ Calendario de eventos (/dashboard/actividades)
```

### 4.3 Flujo de validación del asesor

```
[Asesor en /dashboard]
     │
     └──▶ Ver programas asignados (filtrados por asesor_id = usuario actual)
               └──▶ Ver actividades del prestador
                         └──▶ Marcar como validada / rechazada + comentario
```

---

## 5. Arquitectura del Sistema

### 5.1 Stack tecnológico (rama `redo` — activa)

| Capa | Tecnología | Notas |
|---|---|---|
| Frontend | Next.js 14 (App Router) | React Server Components + Client Components |
| UI | shadcn/ui + Tailwind CSS | Componentes accesibles, sistema de diseño coherente |
| Auth | Supabase Auth | Email/password, magic link, JWT, sesiones |
| Base de datos | Supabase PostgreSQL | RLS habilitado por rol |
| Hosting | — | Por definir (Vercel recomendado para Next.js) |

### 5.2 Diagrama de componentes

```
Browser
  │
  ▼
Next.js (App Router)
  ├── app/auth/*          ← Registro, login, recuperación
  ├── app/dashboard/*     ← Área protegida (requiere sesión)
  │     ├── page.tsx      ← Resumen: programas activos, calendario, tareas
  │     ├── programas/    ← Lista y detalle de programas
  │     └── actividades/  ← Listado de actividades
  └── components/
        ├── activacion-form.tsx   ← Paso 2 del registro
        ├── sign-up-form.tsx      ← Paso 1 del registro
        ├── app-sidebar.tsx       ← Navegación lateral
        └── ui/*                 ← Calendario, botones, inputs

        │
        ▼ (Supabase JS SDK)
Supabase
  ├── Auth (JWT)
  └── PostgreSQL
        ├── usuarios
        ├── programas
        └── actividades
```

### 5.3 Middleware de autenticación

Todas las rutas bajo `/dashboard` verifican la sesión activa vía `supabase/middleware.ts`. Rutas no autenticadas redirigen a `/auth/login`.

---

## 6. Requisitos Funcionales

### RF-01: Registro de usuarios (dos pasos)
- El sistema debe permitir registro con correo institucional BUAP.
- Tras confirmar el correo, el usuario debe completar su perfil (nombre, apellidos, matrícula, teléfono).
- El campo matrícula debe ser numérico y único en la tabla `usuarios`.

### RF-02: Autenticación y sesiones
- Login con email/contraseña.
- Recuperación de contraseña por correo.
- Cierre de sesión explícito.
- Sesión persistente (refresh token de Supabase).

### RF-03: Gestión de programas
- Un coordinador puede registrar un nuevo programa con: folio, nombre, tipo, prestador asignado, asesor asignado, fecha de inicio y fecha estimada de fin.
- Un prestador puede ver únicamente sus propios programas.
- Un asesor puede ver únicamente los programas donde está asignado como asesor.
- El estado del programa debe avanzar secuencialmente: `pendiente → en_curso → completado → validado`.

### RF-04: Actividades y evidencias
- Un prestador puede registrar actividades dentro de su programa: título, descripción, fecha, archivo de evidencia (PDF/imagen).
- Un asesor puede validar o rechazar actividades, con comentario opcional.
- Las actividades no validadas no cuentan para el cálculo de horas.

### RF-05: Calendario de eventos
- El dashboard muestra un calendario con los eventos del programa activo del prestador.
- Un coordinador puede publicar eventos globales visibles a todos los prestadores de su unidad.

### RF-06: Notificaciones (pendiente)
- El sistema debe notificar por correo cuando:
  - Una actividad es validada o rechazada.
  - Un programa cambia de estado.
  - Se acerca la fecha de vencimiento.

---

## 7. Requisitos No Funcionales

| Categoría | Requisito |
|---|---|
| **Seguridad** | RLS en Supabase: cada rol solo puede leer/escribir sus propios datos. |
| **Seguridad** | El campo `rol` no debe ser modificable por el usuario desde el frontend. |
| **Seguridad** | Supabase Secret Key solo en el servidor (nunca expuesta al cliente). |
| **Disponibilidad** | El sistema debe estar disponible durante el horario laboral de la BUAP (L-V 8-20h). |
| **Rendimiento** | Las páginas del dashboard deben cargar en menos de 2 segundos en LAN universitaria. |
| **Accesibilidad** | Los formularios de registro deben ser navegables por teclado y compatibles con lectores de pantalla (WCAG 2.1 AA). |
| **Escalabilidad** | El sistema debe soportar al menos 500 usuarios concurrentes por período escolar. |

---

## 8. Estado Actual del Proyecto

### 8.1 Implementado y funcional

| Componente | Estado |
|---|---|
| Registro paso 1 (email + contraseña) | ✅ Funcional |
| Registro paso 2 (activación de perfil) | ✅ Funcional |
| Login / Logout | ✅ Funcional |
| Recuperación de contraseña | ✅ Funcional |
| Dashboard con lista de programas | ✅ Funcional (datos reales desde Supabase) |
| Calendario visual | ✅ Renderiza (sin datos dinámicos) |
| Middleware de protección de rutas | ✅ Funcional |
| Sidebar con navegación | ✅ Renderiza (con datos de ejemplo hardcodeados) |

### 8.2 En progreso / parcialmente implementado

| Componente | Estado | Pendiente |
|---|---|---|
| Vista de detalle de programa | 🔶 Ruta definida (`/dashboard/programa/[folio]`) | Componente no creado |
| Actividades del prestador | 🔶 Página placeholder | Lógica y formularios |
| Sidebar con datos reales del usuario | 🔶 Usa datos hardcodeados | Conectar a sesión Supabase |
| Vista de asesor | ❌ No existe | Requiere rol `asesor` y filtros |
| Vista de coordinador | ❌ No existe | CRUD de programas, asignación |

### 8.3 No implementado

| Funcionalidad | Prioridad |
|---|---|
| Gestión de roles (coordinador asigna roles) | Alta |
| Validación de actividades por asesor | Alta |
| Upload de evidencias (archivos) | Alta |
| Notificaciones por correo | Media |
| Reportes exportables (PDF/Excel) | Media |
| Panel de administración del coordinador | Alta |
| Row Level Security configurada en Supabase | Alta |

---

## 9. Dependencias Externas

| Servicio | Uso | Cuenta necesaria |
|---|---|---|
| Supabase | Auth + PostgreSQL + Storage (futuro) | Proyecto configurado |
| GitHub | Control de versiones | github.com/dravix/servicio-social |

---

## 10. Entorno de Desarrollo

```bash
# Requisitos
Node.js 20+
pnpm (o npm)

# Frontend (Next.js)
cd web/groupware
pnpm install
pnpm dev          # Inicia en http://localhost:3000

# Variables de entorno necesarias (crear .env.local en web/groupware/)
NEXT_PUBLIC_SUPABASE_URL=<url del proyecto Supabase>
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon key del proyecto Supabase>
```

> **Nota:** El backend Django en la raíz del repositorio está obsoleto y no debe usarse. Todo el desarrollo activo ocurre en `web/groupware/`.

---

## 11. Trabajo Pendiente — Backlog Prioritizado

### P1 — Bloqueantes para uso real

- [ ] **Configurar RLS en Supabase** — Sin esto, cualquier usuario puede leer datos de cualquier otro.
- [ ] **Vista de detalle de programa** — Los prestadores no pueden ver el contenido de su programa.
- [ ] **Formulario de registro de actividad** — Funcionalidad core del sistema.
- [ ] **Panel de coordinador** — Sin esto, el sistema no puede ser administrado sin acceso directo a Supabase.
- [ ] **Conectar sidebar con datos reales del usuario** — Actualmente muestra datos hardcodeados.

### P2 — Importantes para operación completa

- [ ] **Vista del asesor con filtro por asignación**
- [ ] **Validación / rechazo de actividades**
- [ ] **Upload de archivos de evidencia** (usar Supabase Storage)
- [ ] **Notificaciones por correo transaccional** (Resend o Supabase Edge Functions)

### P3 — Mejoras futuras

- [ ] **Reportes exportables por período escolar**
- [ ] **Importación masiva de programas** desde CSV (el archivo `programas.csv` ya existe)
- [ ] **Historial de estados del programa** con timestamps auditables

---

## 12. Decisiones Técnicas Relevantes

| Decisión | Alternativa descartada | Razón |
|---|---|---|
| Next.js 14 + Supabase | Django REST + React SPA | Django requería mantener dos servidores separados; Supabase simplifica auth + DB en uno. |
| App Router de Next.js | Pages Router | RSC permiten fetch en servidor sin estado extra; mejor SEO y menor JS al cliente. |
| Supabase Auth | Django contrib.auth | Evita gestión de tokens JWT manual; magic links y OAuth listos para usar. |
| shadcn/ui | Material UI / Ant Design | Componentes copiados al repo (sin dependencia en versión del proveedor); accesibles por defecto. |

---

## 13. Flujo de Autenticación — Detalle

```
Usuario         Next.js         Supabase Auth     PostgreSQL
   │                │                  │                │
   │─── POST /sign-up ──▶              │                │
   │                │─── signUp() ────▶│                │
   │                │◀── JWT token ────│                │
   │                │                  │─── Correo ──▶ [Inbox]
   │◀── redirect /sign-up-success ─────│                │
   │                │                  │                │
   │─── [click en link del correo] ───▶│                │
   │─── GET /auth/activacion ──────────│                │
   │◀── Formulario de perfil ──────────│                │
   │─── POST (nombre, apellidos...) ───│                │
   │                │─── INSERT usuarios ──────────────▶│
   │◀── redirect /dashboard ───────────│                │
   │                │                  │                │
   │─── GET /dashboard ────────────────│                │
   │                │─── getClaims() ─▶│                │
   │                │─── SELECT programas ────────────▶│
   │◀── Dashboard con datos reales ────│                │
```

---

*Generada automáticamente con análisis del repositorio. Mantener actualizada conforme avance el desarrollo.*
