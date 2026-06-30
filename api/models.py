from django.db import models
from django.contrib.auth.models import User


class Usuario(models.Model):
    ROL_CHOICES = [
        ('prestador', 'Prestador'),
        ('asesor', 'Asesor'),
        ('coordinador', 'Coordinador'),
    ]

    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='perfil')
    nombre = models.CharField(max_length=100)
    apellidos = models.CharField(max_length=100)
    matricula = models.BigIntegerField(unique=True, null=True, blank=True)
    telefono = models.CharField(max_length=20, null=True, blank=True)
    rol = models.CharField(max_length=20, choices=ROL_CHOICES, default='prestador')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'usuarios'
        ordering = ['apellidos', 'nombre']

    def __str__(self):
        return f'{self.nombre} {self.apellidos} ({self.rol})'


class Programa(models.Model):
    TIPO_CHOICES = [
        ('servicio_social', 'Servicio Social'),
        ('practica_profesional', 'Práctica Profesional'),
    ]
    ESTADO_CHOICES = [
        ('pendiente', 'Pendiente'),
        ('en_curso', 'En curso'),
        ('completado', 'Completado'),
        ('validado', 'Validado'),
        ('cancelado', 'Cancelado'),
    ]

    folio = models.CharField(max_length=50, primary_key=True)
    programa = models.CharField(max_length=200)
    tipo = models.CharField(max_length=30, choices=TIPO_CHOICES, default='servicio_social')
    prestador = models.ForeignKey(
        Usuario, on_delete=models.SET_NULL, null=True, blank=True,
        related_name='programas_como_prestador'
    )
    asesor = models.ForeignKey(
        Usuario, on_delete=models.SET_NULL, null=True, blank=True,
        related_name='programas_como_asesor'
    )
    estado = models.CharField(max_length=20, choices=ESTADO_CHOICES, default='pendiente')
    fecha_inicio = models.DateField(null=True, blank=True)
    fecha_fin = models.DateField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'programas'
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.folio} - {self.programa}'


class Actividad(models.Model):
    programa = models.ForeignKey(Programa, on_delete=models.CASCADE, related_name='actividades')
    titulo = models.CharField(max_length=200)
    descripcion = models.TextField(null=True, blank=True)
    evidencia = models.FileField(upload_to='evidencias/%Y/%m/', null=True, blank=True)
    fecha = models.DateField(null=True, blank=True)
    validada = models.BooleanField(default=False)
    validada_por = models.ForeignKey(
        Usuario, on_delete=models.SET_NULL, null=True, blank=True,
        related_name='actividades_validadas'
    )
    comentario_validacion = models.TextField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'actividades'
        ordering = ['-fecha', '-created_at']

    def __str__(self):
        return f'{self.titulo} ({self.programa.folio})'
