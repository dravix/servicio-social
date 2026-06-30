-- ============================================================
-- Migración 002: Row Level Security
-- Ejecutar DESPUÉS de 001_schema_inicial.sql
-- Ejecutar ANTES de abrir el sistema a usuarios reales
-- ============================================================

-- Habilitar RLS en todas las tablas
ALTER TABLE public.usuarios    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.programas   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.actividades ENABLE ROW LEVEL SECURITY;

-- ────────────────────────────────────────────────────────────
-- TABLA: usuarios
-- ────────────────────────────────────────────────────────────

-- Cada usuario puede leer su propio perfil
CREATE POLICY "usuarios_select_own" ON public.usuarios
  FOR SELECT
  USING (auth_id = auth.uid());

-- Coordinadores pueden leer todos los perfiles (para asignación)
CREATE POLICY "usuarios_coordinador_select_all" ON public.usuarios
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.usuarios u
      WHERE u.auth_id = auth.uid() AND u.rol = 'coordinador'
    )
  );

-- Cada usuario puede actualizar su propio perfil, pero NO puede cambiar su rol
CREATE POLICY "usuarios_update_own" ON public.usuarios
  FOR UPDATE
  USING (auth_id = auth.uid())
  WITH CHECK (
    rol = (SELECT rol FROM public.usuarios WHERE auth_id = auth.uid())
  );

-- Solo coordinadores pueden cambiar roles
CREATE POLICY "usuarios_coordinador_update_rol" ON public.usuarios
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.usuarios u
      WHERE u.auth_id = auth.uid() AND u.rol = 'coordinador'
    )
  );

-- El trigger de activacion-form inserta el perfil inicial; permitir INSERT autenticado
CREATE POLICY "usuarios_insert_own" ON public.usuarios
  FOR INSERT
  WITH CHECK (auth_id = auth.uid());

-- ────────────────────────────────────────────────────────────
-- TABLA: programas
-- ────────────────────────────────────────────────────────────

-- Prestadores ven solo sus propios programas
CREATE POLICY "programas_prestador_select" ON public.programas
  FOR SELECT
  USING (
    prestador_id = (SELECT id FROM public.usuarios WHERE auth_id = auth.uid())
  );

-- Asesores ven solo programas donde están asignados
CREATE POLICY "programas_asesor_select" ON public.programas
  FOR SELECT
  USING (
    asesor_id = (SELECT id FROM public.usuarios WHERE auth_id = auth.uid())
  );

-- Coordinadores tienen acceso total a programas
CREATE POLICY "programas_coordinador_all" ON public.programas
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.usuarios u
      WHERE u.auth_id = auth.uid() AND u.rol = 'coordinador'
    )
  );

-- ────────────────────────────────────────────────────────────
-- TABLA: actividades
-- ────────────────────────────────────────────────────────────

-- Prestadores pueden leer e insertar actividades de sus programas
CREATE POLICY "actividades_prestador_all" ON public.actividades
  FOR ALL
  USING (
    programa_id IN (
      SELECT folio FROM public.programas
      WHERE prestador_id = (SELECT id FROM public.usuarios WHERE auth_id = auth.uid())
    )
  );

-- Asesores pueden leer actividades de sus programas asignados
CREATE POLICY "actividades_asesor_select" ON public.actividades
  FOR SELECT
  USING (
    programa_id IN (
      SELECT folio FROM public.programas
      WHERE asesor_id = (SELECT id FROM public.usuarios WHERE auth_id = auth.uid())
    )
  );

-- Asesores pueden actualizar actividades (validar / rechazar) de sus programas
CREATE POLICY "actividades_asesor_update" ON public.actividades
  FOR UPDATE
  USING (
    programa_id IN (
      SELECT folio FROM public.programas
      WHERE asesor_id = (SELECT id FROM public.usuarios WHERE auth_id = auth.uid())
    )
  );

-- Coordinadores tienen acceso total a actividades
CREATE POLICY "actividades_coordinador_all" ON public.actividades
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.usuarios u
      WHERE u.auth_id = auth.uid() AND u.rol = 'coordinador'
    )
  );
