-- ============================================================
-- Groupware BUAP — Servicio Social y Práctica Profesional
-- Migración 001: Schema inicial
-- Ejecutar en Supabase SQL Editor
-- ============================================================

-- Tabla de perfiles de usuario (extiende auth.users de Supabase)
CREATE TABLE IF NOT EXISTS public.usuarios (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_id     UUID UNIQUE NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  nombre      TEXT NOT NULL,
  apellidos   TEXT NOT NULL,
  matricula   BIGINT UNIQUE,
  telefono    TEXT,
  email       TEXT NOT NULL,
  rol         TEXT NOT NULL DEFAULT 'prestador'
              CHECK (rol IN ('prestador', 'asesor', 'coordinador')),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabla de programas (Servicio Social o Práctica Profesional)
CREATE TABLE IF NOT EXISTS public.programas (
  folio         TEXT PRIMARY KEY,
  programa      TEXT NOT NULL,
  tipo          TEXT NOT NULL
                CHECK (tipo IN ('servicio_social', 'practica_profesional')),
  prestador_id  UUID REFERENCES public.usuarios(id) ON DELETE SET NULL,
  asesor_id     UUID REFERENCES public.usuarios(id) ON DELETE SET NULL,
  estado        TEXT NOT NULL DEFAULT 'pendiente'
                CHECK (estado IN ('pendiente', 'en_curso', 'completado', 'validado', 'cancelado')),
  fecha_inicio  DATE,
  fecha_fin     DATE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabla de actividades (registro de horas del prestador)
CREATE TABLE IF NOT EXISTS public.actividades (
  id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  programa_id            TEXT NOT NULL REFERENCES public.programas(folio) ON DELETE CASCADE,
  titulo                 TEXT NOT NULL,
  descripcion            TEXT,
  evidencia_url          TEXT,
  fecha                  DATE NOT NULL,
  validada               BOOLEAN NOT NULL DEFAULT FALSE,
  validada_por           UUID REFERENCES public.usuarios(id) ON DELETE SET NULL,
  comentario_validacion  TEXT,
  created_at             TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Índices para queries frecuentes
CREATE INDEX IF NOT EXISTS idx_programas_prestador ON public.programas(prestador_id);
CREATE INDEX IF NOT EXISTS idx_programas_asesor    ON public.programas(asesor_id);
CREATE INDEX IF NOT EXISTS idx_actividades_programa ON public.actividades(programa_id);
CREATE INDEX IF NOT EXISTS idx_actividades_validada ON public.actividades(programa_id, validada);
CREATE INDEX IF NOT EXISTS idx_usuarios_auth_id     ON public.usuarios(auth_id);
CREATE INDEX IF NOT EXISTS idx_usuarios_rol         ON public.usuarios(rol);
