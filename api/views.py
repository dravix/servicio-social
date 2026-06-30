from rest_framework import status, generics
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView

from django.shortcuts import get_object_or_404
from django.contrib.auth.models import User

from .models import Usuario, Programa, Actividad
from .serializers import (
    CustomTokenObtainPairSerializer,
    RegisterSerializer,
    ActivacionSerializer,
    UsuarioSerializer,
    ProgramaSerializer,
    ActividadSerializer,
)
from .permissions import IsCoordinador, IsAsesorOrCoordinador, HasProfile


# ─── AUTH ────────────────────────────────────────────────────────────────────

class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer


class RegisterView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response({'detail': 'Usuario registrado. Completa tu perfil.'}, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        try:
            perfil = user.perfil
            return Response({
                'id': perfil.id,
                'email': user.email,
                'nombre': perfil.nombre,
                'apellidos': perfil.apellidos,
                'matricula': perfil.matricula,
                'telefono': perfil.telefono,
                'rol': perfil.rol,
                'has_profile': True,
            })
        except Usuario.DoesNotExist:
            return Response({
                'id': None,
                'email': user.email,
                'nombre': '',
                'apellidos': '',
                'matricula': None,
                'telefono': None,
                'rol': None,
                'has_profile': False,
            })


class ActivacionView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        if hasattr(request.user, 'perfil'):
            return Response({'detail': 'Perfil ya activado.'}, status=status.HTTP_400_BAD_REQUEST)

        serializer = ActivacionSerializer(data=request.data)
        if serializer.is_valid():
            perfil = Usuario.objects.create(
                user=request.user,
                nombre=serializer.validated_data['nombre'],
                apellidos=serializer.validated_data['apellidos'],
                matricula=serializer.validated_data.get('matricula'),
                telefono=serializer.validated_data.get('telefono', ''),
                rol='prestador',
            )
            return Response(UsuarioSerializer(perfil).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# ─── USUARIOS ─────────────────────────────────────────────────────────────────

class UsuarioListView(APIView):
    permission_classes = [IsAuthenticated, HasProfile, IsCoordinador]

    def get(self, request):
        rol = request.query_params.get('rol')
        qs = Usuario.objects.select_related('user').all()
        if rol:
            qs = qs.filter(rol=rol)
        serializer = UsuarioSerializer(qs, many=True)
        return Response(serializer.data)


class UsuarioDetailView(APIView):
    permission_classes = [IsAuthenticated, HasProfile, IsCoordinador]

    def patch(self, request, pk):
        perfil = get_object_or_404(Usuario, pk=pk)
        # Only allow changing rol
        rol = request.data.get('rol')
        if rol not in ('prestador', 'asesor', 'coordinador'):
            return Response({'rol': ['Valor inválido.']}, status=status.HTTP_400_BAD_REQUEST)
        perfil.rol = rol
        perfil.save(update_fields=['rol'])
        return Response(UsuarioSerializer(perfil).data)


# ─── PROGRAMAS ────────────────────────────────────────────────────────────────

class ProgramaListView(APIView):
    permission_classes = [IsAuthenticated, HasProfile]

    def get(self, request):
        perfil = request.user.perfil
        if perfil.rol == 'coordinador':
            qs = Programa.objects.select_related('prestador', 'asesor').all()
        elif perfil.rol == 'asesor':
            qs = Programa.objects.select_related('prestador', 'asesor').filter(asesor=perfil)
        else:
            qs = Programa.objects.select_related('prestador', 'asesor').filter(prestador=perfil)

        serializer = ProgramaSerializer(qs, many=True, context={'request': request})
        return Response(serializer.data)

    def post(self, request):
        perfil = request.user.perfil
        if perfil.rol != 'coordinador':
            return Response({'detail': 'Solo coordinadores pueden crear programas.'}, status=status.HTTP_403_FORBIDDEN)

        serializer = ProgramaSerializer(data=request.data, context={'request': request})
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ProgramaDetailView(APIView):
    permission_classes = [IsAuthenticated, HasProfile]

    def _get_programa_or_403(self, folio, perfil):
        programa = get_object_or_404(Programa, folio=folio)
        if perfil.rol == 'coordinador':
            return programa
        if perfil.rol == 'prestador' and programa.prestador == perfil:
            return programa
        if perfil.rol == 'asesor' and programa.asesor == perfil:
            return programa
        return None

    def get(self, request, folio):
        perfil = request.user.perfil
        programa = self._get_programa_or_403(folio, perfil)
        if programa is None:
            return Response({'detail': 'No tienes acceso a este programa.'}, status=status.HTTP_403_FORBIDDEN)
        serializer = ProgramaSerializer(programa, context={'request': request})
        return Response(serializer.data)

    def put(self, request, folio):
        perfil = request.user.perfil
        if perfil.rol != 'coordinador':
            return Response({'detail': 'Solo coordinadores pueden editar programas.'}, status=status.HTTP_403_FORBIDDEN)
        programa = get_object_or_404(Programa, folio=folio)
        serializer = ProgramaSerializer(programa, data=request.data, partial=True, context={'request': request})
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# ─── ACTIVIDADES ──────────────────────────────────────────────────────────────

class ActividadListView(APIView):
    permission_classes = [IsAuthenticated, HasProfile]

    def get(self, request):
        perfil = request.user.perfil
        programa_id = request.query_params.get('programa')
        if not programa_id:
            return Response({'detail': 'Parámetro "programa" requerido.'}, status=status.HTTP_400_BAD_REQUEST)

        programa = get_object_or_404(Programa, folio=programa_id)

        # Check access
        if perfil.rol == 'prestador' and programa.prestador != perfil:
            return Response({'detail': 'Sin acceso.'}, status=status.HTTP_403_FORBIDDEN)
        if perfil.rol == 'asesor' and programa.asesor != perfil:
            return Response({'detail': 'Sin acceso.'}, status=status.HTTP_403_FORBIDDEN)

        qs = Actividad.objects.filter(programa=programa).select_related('validada_por')
        serializer = ActividadSerializer(qs, many=True, context={'request': request})
        return Response(serializer.data)

    def post(self, request):
        perfil = request.user.perfil
        if perfil.rol != 'prestador':
            return Response({'detail': 'Solo prestadores pueden registrar actividades.'}, status=status.HTTP_403_FORBIDDEN)

        folio = request.data.get('programa')
        programa = get_object_or_404(Programa, folio=folio)
        if programa.prestador != perfil:
            return Response({'detail': 'Este programa no te pertenece.'}, status=status.HTTP_403_FORBIDDEN)
        if programa.estado != 'en_curso':
            return Response({'detail': 'Solo puedes registrar actividades en programas en curso.'}, status=status.HTTP_400_BAD_REQUEST)

        serializer = ActividadSerializer(data=request.data, context={'request': request})
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ActividadValidarView(APIView):
    permission_classes = [IsAuthenticated, HasProfile, IsAsesorOrCoordinador]

    def patch(self, request, pk):
        perfil = request.user.perfil
        actividad = get_object_or_404(Actividad, pk=pk)

        # Asesor can only validate activities in their assigned programs
        if perfil.rol == 'asesor' and actividad.programa.asesor != perfil:
            return Response({'detail': 'Solo puedes validar actividades de tus programas asignados.'}, status=status.HTTP_403_FORBIDDEN)

        validada = request.data.get('validada')
        comentario = request.data.get('comentario_validacion', '')

        actividad.validada = bool(validada)
        actividad.validada_por = perfil
        actividad.comentario_validacion = None if validada else (comentario or None)
        actividad.save(update_fields=['validada', 'validada_por', 'comentario_validacion'])

        serializer = ActividadSerializer(actividad, context={'request': request})
        return Response(serializer.data)
