from django.contrib import admin
from .models import Usuario, Programa, Actividad


@admin.register(Usuario)
class UsuarioAdmin(admin.ModelAdmin):
    list_display = ['nombre', 'apellidos', 'rol', 'matricula', 'user']
    list_filter = ['rol']
    search_fields = ['nombre', 'apellidos', 'user__email']


@admin.register(Programa)
class ProgramaAdmin(admin.ModelAdmin):
    list_display = ['folio', 'programa', 'tipo', 'estado', 'prestador', 'asesor']
    list_filter = ['tipo', 'estado']
    search_fields = ['folio', 'programa']


@admin.register(Actividad)
class ActividadAdmin(admin.ModelAdmin):
    list_display = ['titulo', 'programa', 'fecha', 'validada']
    list_filter = ['validada']
    search_fields = ['titulo', 'programa__folio']
