from rest_framework import permissions


class IsCoordinador(permissions.BasePermission):
    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
        try:
            return request.user.perfil.rol == 'coordinador'
        except Exception:
            return False


class IsAsesorOrCoordinador(permissions.BasePermission):
    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
        try:
            return request.user.perfil.rol in ('asesor', 'coordinador')
        except Exception:
            return False


class HasProfile(permissions.BasePermission):
    """User must have completed profile activation."""
    message = 'Debes completar tu perfil antes de continuar.'

    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
        return hasattr(request.user, 'perfil')
