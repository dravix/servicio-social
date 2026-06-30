from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Usuario, Programa, Actividad
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    """Add profile info to JWT payload."""

    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        try:
            perfil = user.perfil
            token['perfil_id'] = perfil.id
            token['rol'] = perfil.rol
            token['nombre'] = perfil.nombre
            token['apellidos'] = perfil.apellidos
            token['has_profile'] = True
        except Usuario.DoesNotExist:
            token['has_profile'] = False
            token['rol'] = None
        return token

    def validate(self, attrs):
        data = super().validate(attrs)
        try:
            perfil = self.user.perfil
            data['has_profile'] = True
            data['rol'] = perfil.rol
            data['nombre'] = perfil.nombre
            data['apellidos'] = perfil.apellidos
            data['perfil_id'] = perfil.id
        except Usuario.DoesNotExist:
            data['has_profile'] = False
        return data


class UsuarioSerializer(serializers.ModelSerializer):
    email = serializers.EmailField(source='user.email', read_only=True)

    class Meta:
        model = Usuario
        fields = ['id', 'nombre', 'apellidos', 'matricula', 'telefono', 'rol', 'email', 'created_at']
        read_only_fields = ['id', 'created_at']


class UsuarioResumenSerializer(serializers.ModelSerializer):
    """Compact serializer for nested FK references."""
    email = serializers.EmailField(source='user.email', read_only=True)

    class Meta:
        model = Usuario
        fields = ['id', 'nombre', 'apellidos', 'email']


class ProgramaSerializer(serializers.ModelSerializer):
    prestador_detail = UsuarioResumenSerializer(source='prestador', read_only=True)
    asesor_detail = UsuarioResumenSerializer(source='asesor', read_only=True)
    actividades_count = serializers.SerializerMethodField()
    actividades_pendientes = serializers.SerializerMethodField()

    class Meta:
        model = Programa
        fields = [
            'folio', 'programa', 'tipo', 'estado',
            'prestador', 'asesor',
            'prestador_detail', 'asesor_detail',
            'fecha_inicio', 'fecha_fin',
            'actividades_count', 'actividades_pendientes',
            'created_at',
        ]
        read_only_fields = ['created_at']

    def get_actividades_count(self, obj):
        return obj.actividades.count()

    def get_actividades_pendientes(self, obj):
        return obj.actividades.filter(validada=False).count()


class ActividadSerializer(serializers.ModelSerializer):
    validada_por_detail = UsuarioResumenSerializer(source='validada_por', read_only=True)
    evidencia_url = serializers.SerializerMethodField()

    class Meta:
        model = Actividad
        fields = [
            'id', 'programa', 'titulo', 'descripcion',
            'evidencia', 'evidencia_url', 'fecha',
            'validada', 'validada_por', 'validada_por_detail',
            'comentario_validacion', 'created_at',
        ]
        read_only_fields = ['id', 'created_at', 'validada', 'validada_por', 'comentario_validacion']

    def get_evidencia_url(self, obj):
        if obj.evidencia:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.evidencia.url)
            return obj.evidencia.url
        return None


class RegisterSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, min_length=8)

    def validate_email(self, value):
        if User.objects.filter(email=value).exists():
            raise serializers.ValidationError('Este correo ya está registrado.')
        return value.lower()

    def create(self, validated_data):
        email = validated_data['email']
        password = validated_data['password']
        user = User.objects.create_user(
            username=email,
            email=email,
            password=password,
        )
        return user


class ActivacionSerializer(serializers.Serializer):
    nombre = serializers.CharField(max_length=100)
    apellidos = serializers.CharField(max_length=100)
    matricula = serializers.IntegerField(required=False, allow_null=True)
    telefono = serializers.CharField(max_length=20, required=False, allow_blank=True)

    def validate_matricula(self, value):
        if value and Usuario.objects.filter(matricula=value).exists():
            raise serializers.ValidationError('Esta matrícula ya está registrada.')
        return value
